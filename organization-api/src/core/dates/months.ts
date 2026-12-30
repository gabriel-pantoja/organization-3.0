/** Soma meses a um `AAAA-MM`. */
export function addMonths(month: string, step: number): string {
  const [year, number] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number - 1 + step, 1))
    .toISOString()
    .slice(0, 7);
}

/** Primeiro e último dia de um mês `AAAA-MM`. */
export function daysOf(month: string): [string, string] {
  const [year, number] = month.split('-').map(Number);
  const last = new Date(Date.UTC(year, number, 0)).toISOString().slice(0, 10);
  return [`${month}-01`, last];
}
