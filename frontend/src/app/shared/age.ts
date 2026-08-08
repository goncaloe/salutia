export function age(birthDateIso: string | null, today: Date = new Date()): number | null {
  if (!birthDateIso) return null;
  const d = new Date(birthDateIso);
  if (isNaN(d.getTime())) return null;
  let years = today.getFullYear() - d.getFullYear();
  const m = today.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < d.getDate())) years--;
  return years;
}
