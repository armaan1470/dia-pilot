export const PAGE_SIZE = 10;

export interface Page<T> {
  items: T[];
  page: number;
  pageCount: number;
  from: number;
  to: number;
  total: number;
}

/** One page of a list. A page number past the end shows the last page. */
export function paginate<T>(all: T[], requested: number): Page<T> {
  const pageCount = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, requested), pageCount);
  const start = (page - 1) * PAGE_SIZE;
  const items = all.slice(start, start + PAGE_SIZE);
  return {
    items,
    page,
    pageCount,
    from: items.length ? start + 1 : 0,
    to: start + items.length,
    total: all.length,
  };
}

/** Ignores case, Arabic vowel marks, and letters that are often typed in more than one way. */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .trim();
}

export function matchesSearch(search: string, texts: (string | null)[]): boolean {
  const term = normalize(search);
  return !term || texts.some((text) => text && normalize(text).includes(term));
}
