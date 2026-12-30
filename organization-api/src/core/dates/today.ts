/** `en-CA` formata como `AAAA-MM-DD`, o mesmo do `CalendarService` do front. */
const SAO_PAULO = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
});

export function today(): string {
  return SAO_PAULO.format(new Date());
}
