import { getDb } from "@/lib/db";

/**
 * Hard daily spend cap: $5.00 USD = 5,000,000 micro-USD.
 * Resets daily at 00:00:00 UTC.
 */
export const DEFAULT_DAILY_CAP_MICRO_USD = 5_000_000;
export const ESTIMATED_INTAKE_RESERVATION_MICRO_USD = 10_000; // $0.01 conservative max per intake call

export interface SpendReservationResult {
  allowed: boolean;
  dateKey: string;
  reservedMicroUsd: number;
  remainingMicroUsd: number;
  reason?: "cap_exceeded" | "ledger_unavailable";
}

export interface SpendLedgerStore {
  reserve(
    dateKey: string,
    amountMicroUsd: number,
    capMicroUsd: number
  ): Promise<{ allowed: boolean; totalAfterMicroUsd: number }>;
  settle(
    dateKey: string,
    reservedMicroUsd: number,
    actualMicroUsd: number
  ): Promise<void>;
}

export function getUtcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getDailyCapMicroUsd(): number {
  const raw = process.env.LLM_DAILY_SPEND_CAP_USD;
  if (!raw) return DEFAULT_DAILY_CAP_MICRO_USD;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_DAILY_CAP_MICRO_USD;
  }
  return Math.min(DEFAULT_DAILY_CAP_MICRO_USD, Math.round(parsed * 1_000_000));
}

export class InMemorySpendLedgerStore implements SpendLedgerStore {
  private totals = new Map<string, number>();

  async reserve(
    dateKey: string,
    amountMicroUsd: number,
    capMicroUsd: number
  ): Promise<{ allowed: boolean; totalAfterMicroUsd: number }> {
    const current = this.totals.get(dateKey) ?? 0;
    if (current + amountMicroUsd > capMicroUsd) {
      return { allowed: false, totalAfterMicroUsd: current };
    }
    const next = current + amountMicroUsd;
    this.totals.set(dateKey, next);
    return { allowed: true, totalAfterMicroUsd: next };
  }

  async settle(
    dateKey: string,
    reservedMicroUsd: number,
    actualMicroUsd: number
  ): Promise<void> {
    const current = this.totals.get(dateKey) ?? 0;
    const adjusted = Math.max(0, current - reservedMicroUsd + actualMicroUsd);
    this.totals.set(dateKey, adjusted);
  }
}

class UpstashSpendLedgerStore implements SpendLedgerStore {
  constructor(
    private readonly url: string,
    private readonly token: string
  ) {}

  async reserve(
    dateKey: string,
    amountMicroUsd: number,
    capMicroUsd: number
  ): Promise<{ allowed: boolean; totalAfterMicroUsd: number }> {
    const key = `llm_spend:${dateKey}`;
    const lua = `
      local current = tonumber(redis.call("GET", KEYS[1]) or "0")
      local add = tonumber(ARGV[1])
      local cap = tonumber(ARGV[2])
      if current + add > cap then
        return {0, current}
      end
      local nextVal = redis.call("INCRBY", KEYS[1], add)
      redis.call("EXPIRE", KEYS[1], 172800, "NX")
      return {1, nextVal}
    `;

    const res = await fetch(`${this.url}/eval`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        script: lua,
        keys: [key],
        args: [String(amountMicroUsd), String(capMicroUsd)],
      }),
    });

    if (!res.ok) {
      throw new Error(`Upstash spend reserve failed with status ${res.status}`);
    }

    const data = (await res.json()) as { result?: [number, number] };
    const allowed = data.result?.[0] === 1;
    const totalAfterMicroUsd = Number(data.result?.[1] ?? 0);
    return { allowed, totalAfterMicroUsd };
  }

  async settle(
    dateKey: string,
    reservedMicroUsd: number,
    actualMicroUsd: number
  ): Promise<void> {
    const delta = actualMicroUsd - reservedMicroUsd;
    if (delta === 0) return;
    const key = `llm_spend:${dateKey}`;
    await fetch(`${this.url}/incrby/${encodeURIComponent(key)}/${delta}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.token}`,
      },
    });
  }
}

class PostgresSpendLedgerStore implements SpendLedgerStore {
  async reserve(
    dateKey: string,
    amountMicroUsd: number,
    capMicroUsd: number
  ): Promise<{ allowed: boolean; totalAfterMicroUsd: number }> {
    const db = getDb();
    return db.$transaction(async (tx) => {
      await tx.dailySpendLedger.upsert({
        where: { dateKey },
        create: { dateKey, spentMicroUsd: BigInt(0), requestCount: 0 },
        update: {},
      });

      const updated = await tx.$queryRaw<Array<{ spentMicroUsd: bigint }>>`
        UPDATE "DailySpendLedger"
        SET "spentMicroUsd" = "spentMicroUsd" + ${BigInt(amountMicroUsd)},
            "requestCount" = "requestCount" + 1,
            "updatedAt" = NOW()
        WHERE "dateKey" = ${dateKey}
          AND "spentMicroUsd" + ${BigInt(amountMicroUsd)} <= ${BigInt(capMicroUsd)}
        RETURNING "spentMicroUsd"
      `;

      if (updated.length === 0) {
        const row = await tx.dailySpendLedger.findUnique({
          where: { dateKey },
          select: { spentMicroUsd: true },
        });
        return {
          allowed: false,
          totalAfterMicroUsd: Number(row?.spentMicroUsd ?? 0),
        };
      }

      return {
        allowed: true,
        totalAfterMicroUsd: Number(updated[0]!.spentMicroUsd),
      };
    });
  }

  async settle(
    dateKey: string,
    reservedMicroUsd: number,
    actualMicroUsd: number
  ): Promise<void> {
    const delta = actualMicroUsd - reservedMicroUsd;
    if (delta === 0) return;
    const db = getDb();
    await db.$executeRaw`
      UPDATE "DailySpendLedger"
      SET "spentMicroUsd" = GREATEST(0, "spentMicroUsd" + ${BigInt(delta)}),
          "updatedAt" = NOW()
      WHERE "dateKey" = ${dateKey}
    `;
  }
}

const devMemoryStore = new InMemorySpendLedgerStore();

export function resolveSpendLedgerStore(): SpendLedgerStore | null {
  if (
    process.env.UPSTASH_REDIS_REST_URL &&
    process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    return new UpstashSpendLedgerStore(
      process.env.UPSTASH_REDIS_REST_URL,
      process.env.UPSTASH_REDIS_REST_TOKEN
    );
  }
  if (process.env.DATABASE_URL) {
    return new PostgresSpendLedgerStore();
  }
  if (process.env.NODE_ENV !== "production") {
    return devMemoryStore;
  }
  // Fail closed in production when no shared atomic ledger is configured
  return null;
}

export async function reserveDailyLlmBudget(
  estimatedMicroUsd = ESTIMATED_INTAKE_RESERVATION_MICRO_USD,
  storeOverride?: SpendLedgerStore | null
): Promise<SpendReservationResult> {
  const dateKey = getUtcDateKey();
  const capMicroUsd = getDailyCapMicroUsd();
  const store =
    storeOverride !== undefined ? storeOverride : resolveSpendLedgerStore();

  if (!store) {
    return {
      allowed: false,
      dateKey,
      reservedMicroUsd: 0,
      remainingMicroUsd: 0,
      reason: "ledger_unavailable",
    };
  }

  try {
    const result = await store.reserve(dateKey, estimatedMicroUsd, capMicroUsd);
    if (!result.allowed) {
      return {
        allowed: false,
        dateKey,
        reservedMicroUsd: 0,
        remainingMicroUsd: Math.max(0, capMicroUsd - result.totalAfterMicroUsd),
        reason: "cap_exceeded",
      };
    }

    return {
      allowed: true,
      dateKey,
      reservedMicroUsd: estimatedMicroUsd,
      remainingMicroUsd: Math.max(0, capMicroUsd - result.totalAfterMicroUsd),
    };
  } catch {
    // Fail closed if the spend ledger errors
    return {
      allowed: false,
      dateKey,
      reservedMicroUsd: 0,
      remainingMicroUsd: 0,
      reason: "ledger_unavailable",
    };
  }
}

export async function settleDailyLlmBudget(
  dateKey: string,
  reservedMicroUsd: number,
  actualMicroUsd: number,
  storeOverride?: SpendLedgerStore | null
): Promise<void> {
  const store =
    storeOverride !== undefined ? storeOverride : resolveSpendLedgerStore();
  if (!store) return;
  try {
    await store.settle(dateKey, reservedMicroUsd, actualMicroUsd);
  } catch {
    // Best-effort settlement; reservation already protected the cap
  }
}
