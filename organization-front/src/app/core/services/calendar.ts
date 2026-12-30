import { Service } from '@angular/core';

/** `en-CA` formata como `AAAA-MM-DD`. */
const SAO_PAULO = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' });

const SAO_PAULO_TIME = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'America/Sao_Paulo',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Soma meses a um `AAAA-MM`. */
export function addMonths(month: string, step: number): string {
  const date = new Date(`${month}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + step);
  return date.toISOString().slice(0, 7);
}

@Service()
export class CalendarService {
  today(): string {
    return SAO_PAULO.format(new Date());
  }

  /** Hora atual em São Paulo, `HH:mm`. */
  timeNow(): string {
    return SAO_PAULO_TIME.format(new Date());
  }
}
