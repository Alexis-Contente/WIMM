const MONTH_PATTERN = /^(\d{4})-(\d{2})$/;

export function currentMonthKey(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function monthStartDate(monthKey: string): string {
  return `${monthKey}-01`;
}

export function parseMonthKey(value: string | undefined): string {
  if (!value || !MONTH_PATTERN.test(value)) {
    return currentMonthKey();
  }
  return value;
}

export function shiftMonth(monthKey: string, delta: number): string {
  const [yearText, monthText] = monthKey.split("-");
  const date = new Date(Number(yearText), Number(monthText) - 1 + delta, 1);
  return currentMonthKey(date);
}

export function formatMonthLabel(monthKey: string): string {
  const [yearText, monthText] = monthKey.split("-");
  const date = new Date(Number(yearText), Number(monthText) - 1, 1);
  const label = new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(date);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function isMonthAllowed(monthKey: string, now = new Date()): boolean {
  const current = currentMonthKey(now);
  const earliest = shiftMonth(current, -23);
  const latest = shiftMonth(current, 12);
  return monthKey >= earliest && monthKey <= latest;
}
