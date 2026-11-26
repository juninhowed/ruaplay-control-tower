export function isValidPairingPin(pin: string) {
  return /^\d{6}$/.test(pin);
}
export function isExpiredLicense(value: string, reference = "2026-11-26") {
  const parts = value.split("/");
  const [day, month, year] = parts;
  if (!day || !month || !year || !/^\d{4}$/.test(year)) return false;
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}` < reference;
}
export function changeLeaflets(count: number, delta: number) {
  return Math.max(0, count + delta);
}
