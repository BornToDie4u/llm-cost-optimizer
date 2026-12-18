import { describe, expect, it } from "vitest";
import { clampNonNegative, formatUsd, toDecimal } from "@/lib/money/decimal";

describe("decimal money helpers", () => {
  it("avoids binary floating-point drift when summing USD amounts", () => {
    const sum = toDecimal("0.1").plus("0.2");
    expect(formatUsd(sum)).toBe("0.30");
  });

  it("clamps negative money values to zero", () => {
    expect(formatUsd(clampNonNegative("-12.34"))).toBe("0.00");
  });
});
