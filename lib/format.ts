export function formatMoney(n: number): string {
  return n.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

export function formatNumber(n: number, digits = 1): string {
  return n.toLocaleString(undefined, {
    maximumFractionDigits: digits,
  });
}
