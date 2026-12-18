import { NextResponse } from "next/server";
import { intakeRequestSchema, MAX_INTAKE_DESCRIPTION_CHARS } from "@/features/intake/schemas";
import { runPlainEnglishIntake } from "@/features/intake/service";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import {
  ESTIMATED_INTAKE_RESERVATION_MICRO_USD,
  reserveDailyLlmBudget,
  settleDailyLlmBudget,
} from "@/lib/security/spend-guard";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_json", message: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const maxChars = Number(
    process.env.LLM_MAX_INPUT_CHARACTERS || MAX_INTAKE_DESCRIPTION_CHARS
  );
  const parsed = intakeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_error",
        message: parsed.error.issues[0]?.message ?? "Invalid description.",
      },
      { status: 400 }
    );
  }

  if (parsed.data.description.length > maxChars) {
    return NextResponse.json(
      {
        error: "input_too_long",
        message: `Description exceeds maximum length of ${maxChars} characters.`,
      },
      { status: 400 }
    );
  }

  const ip = getClientIp(request.headers);
  const rateLimit = await checkRateLimit(ip, {
    namespace: "intake",
    limit: 10,
    windowSeconds: 600,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message:
          "Too many AI intake requests from your IP. Please wait a few minutes or use the manual form.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(
            Math.max(1, rateLimit.resetAtSeconds - Math.floor(Date.now() / 1000))
          ),
        },
      }
    );
  }

  const reservation = await reserveDailyLlmBudget(
    ESTIMATED_INTAKE_RESERVATION_MICRO_USD
  );
  if (!reservation.allowed) {
    const status = reservation.reason === "cap_exceeded" ? 429 : 503;
    return NextResponse.json(
      {
        error: reservation.reason ?? "budget_exhausted",
        message:
          "Daily AI intake budget ($5/day) has been reached. Manual workload entry remains fully available below.",
      },
      { status }
    );
  }

  const result = await runPlainEnglishIntake(parsed.data.description);
  if (!result.ok) {
    // Refund unused reservation on ai_disabled or error if no tokens were spent
    await settleDailyLlmBudget(
      reservation.dateKey,
      reservation.reservedMicroUsd,
      result.code === "ai_disabled" ? 0 : 1_000
    );

    const status =
      result.code === "ai_disabled"
        ? 503
        : result.code === "timeout"
          ? 504
          : 502;
    return NextResponse.json(
      {
        error: result.code,
        message: result.message,
        fallbackToManual: true,
      },
      { status }
    );
  }

  if (typeof result.actualMicroUsd === "number") {
    await settleDailyLlmBudget(
      reservation.dateKey,
      reservation.reservedMicroUsd,
      result.actualMicroUsd
    );
  }

  return NextResponse.json(result.data, { status: 200 });
}
