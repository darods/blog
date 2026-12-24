import type { Locale } from '../i18n';

export interface CalendarDate {
  y: number;
  m: number;
  d: number;
}

const MONTHS: Record<Locale, string[]> = {
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  es: [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ],
};

const MONTHS_SHORT: Record<Locale, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
};

export function cleanText(value: string | undefined): string {
  if (!value) return '';
  return value.replace(/\s+/g, ' ').trim();
}

export function plainText(markdown: string | undefined): string {
  if (!markdown) return '';
  let text = markdown.replace(/\r\n/g, '\n');
  text = text.replace(/^import\s.+;?\s*$/gm, '');
  text = text.replace(/<[A-Z][A-Za-z]*\b[^>]*\/>/g, '');
  text = text.replace(/!\[[^\]]*]\([^)]*\)/g, '');
  text = text.replace(/\[([^\]]+)]\([^)]*\)/g, '$1');
  text = text.replace(/^#{1,6}\s+/gm, '');
  text = text.replace(/`([^`]+)`/g, '$1');
  text = text.replace(/\*\*([^*]+)\*\*/g, '$1');
  text = text.replace(/\*([^*]+)\*/g, '$1');
  text = text.replace(/__([^_]+)__/g, '$1');
  text = text.replace(/_([^_]+)_/g, '$1');
  text = text.replace(/"([^"]*)"/g, '“$1”');
  text = text.replace(/(\w)'(\w)/g, '$1’$2');
  return cleanText(text);
}

/** Hugo's `truncate`: keep whole words that fit in `length` runes, then append " …". */
export function hugoTruncate(value: string, length: number): string {
  const ellipsis = ' …';
  const runes = [...value];
  if (runes.length <= length) return value;

  let lastWordIndex = 0;
  let lastNonSpace = 0;
  let currentLen = 0;

  for (let index = 0; index < runes.length; index++) {
    const rune = runes[index] ?? '';
    currentLen++;
    if (/\s/u.test(rune)) {
      lastWordIndex = lastNonSpace;
    } else {
      lastNonSpace = index + 1;
    }
    if (currentLen > length) {
      const end = lastWordIndex === 0 ? index : lastWordIndex;
      return runes.slice(0, end).join('') + ellipsis;
    }
  }
  return value;
}

export function monthYear(date: CalendarDate, locale: Locale = 'en', short = false): string {
  const names = short ? MONTHS_SHORT[locale] : MONTHS[locale];
  return `${names[date.m - 1]} ${date.y}`;
}

export function fullDate(date: CalendarDate, locale: Locale = 'en'): string {
  if (locale === 'es') return `${date.d} de ${MONTHS.es[date.m - 1]} de ${date.y}`;
  return `${MONTHS.en[date.m - 1]} ${date.d}, ${date.y}`;
}

export function isoDate(date: CalendarDate): string {
  const month = String(date.m).padStart(2, '0');
  const day = String(date.d).padStart(2, '0');
  return `${date.y}-${month}-${day}`;
}

export function shortMonth(date: CalendarDate, locale: Locale = 'en'): string {
  return MONTHS_SHORT[locale][date.m - 1] ?? '';
}
