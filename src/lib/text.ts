export interface CalendarDate {
  y: number;
  m: number;
  d: number;
}

const MONTHS = [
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
];

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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

export function monthYear(date: CalendarDate, short = false): string {
  const names = short ? MONTHS_SHORT : MONTHS;
  return `${names[date.m - 1]} ${date.y}`;
}

export function fullDate(date: CalendarDate): string {
  return `${MONTHS[date.m - 1]} ${date.d}, ${date.y}`;
}

export function isoDate(date: CalendarDate): string {
  const month = String(date.m).padStart(2, '0');
  const day = String(date.d).padStart(2, '0');
  return `${date.y}-${month}-${day}`;
}

export function shortMonth(date: CalendarDate): string {
  return MONTHS_SHORT[date.m - 1] ?? '';
}
