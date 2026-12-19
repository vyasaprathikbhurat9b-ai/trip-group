// All money in the app is stored as whole numbers of paise (₹1 = 100 paise).
// This avoids the rounding bugs you get from decimals like 0.1 + 0.2.

// Turns what someone typed ("450", "450.5", "1,200.75") into paise.
// Returns null if it isn't a valid amount above zero.
export function toPaise(input) {
  const cleaned = String(input ?? "").replace(/[,\s₹]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;

  const [rupees, decimals = ""] = cleaned.split(".");
  const paise = Number(rupees) * 100 + Number(decimals.padEnd(2, "0"));

  return paise > 0 ? paise : null;
}

// Shows paise as rupees: 110000 -> "₹1,100", 11250 -> "₹112.50".
// Uses Indian digit grouping (₹1,00,000) and only shows paise when needed.
export function formatRupees(paise) {
  const negative = paise < 0;
  const abs = Math.abs(paise);
  const hasPaise = abs % 100 !== 0;
  const digits = hasPaise ? 2 : 0;

  const text = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(abs / 100);

  return `${negative ? "-" : ""}₹${text}`;
}

// Splits a total equally between `count` people, in whole paise.
// Leftover paise go to the first people, exactly like the database does.
// Example: splitEqually(100, 3) -> [34, 33, 33]
export function splitEqually(totalPaise, count) {
  if (count <= 0) return [];

  const base = Math.floor(totalPaise / count);
  const remainder = totalPaise % count;

  return Array.from(
    { length: count },
    (_, i) => base + (i < remainder ? 1 : 0),
  );
}
