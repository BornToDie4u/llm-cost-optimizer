import Decimal from "decimal.js";

Decimal.set({
  precision: 20,
  rounding: Decimal.ROUND_HALF_UP,
});

export function toDecimal(value: Decimal.Value): Decimal {
  return new Decimal(value);
}

export function formatUsd(value: Decimal.Value, fractionDigits = 2): string {
  return toDecimal(value).toFixed(fractionDigits);
}

export function clampNonNegative(value: Decimal.Value): Decimal {
  const d = toDecimal(value);
  return d.isNegative() ? new Decimal(0) : d;
}
