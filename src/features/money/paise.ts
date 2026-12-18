export function moneyAmountError(value?: string) {
  try {
    toPaise(value ?? "");
  } catch (reason) {
    return reason instanceof Error ? reason.message : "Enter a valid amount.";
  }
}

export function toPaise(value: string) {
  const normalized = value.trim();
  if (!/^\d{1,13}(\.\d{1,2})?$/.test(normalized))
    throw new Error("Enter rupees with up to two decimal places.");
  const [rupees, fraction = ""] = normalized.split(".");
  const amount = BigInt(rupees!) * 100n + BigInt(fraction.padEnd(2, "0"));
  if (amount === 0n) throw new Error("Enter an amount greater than zero.");
  return amount.toString();
}

export function rupees(value: string | null | undefined) {
  if (value == null) return "—";
  const amount = BigInt(value);
  const absolute = amount < 0n ? -amount : amount;
  const fraction = (absolute % 100n).toString().padStart(2, "0");
  const whole = (absolute / 100n).toString().replace(/\B(?=(\d{2})+\d$)/g, ",");
  return `${amount < 0n ? "−" : ""}₹${whole}${fraction === "00" ? "" : `.${fraction}`}`;
}
