export function formatNumber(v: number, dec: number, group: boolean): string {
  const s = v.toFixed(dec);
  if (!group) return s;
  const [i, f] = s.split('.');
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f ? '.' + f : '');
}
