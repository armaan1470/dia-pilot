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

/**
 * What a pager shows: every page when there are few, otherwise the first, the last and the ones
 * around the current page, with null for a gap. Always five slots, so buttons stay in place.
 */
export function pageSlots(current: number, pageCount: number): (number | null)[] {
  if (pageCount <= 5) return Array.from({ length: pageCount }, (_, index) => index + 1);
  if (current <= 3) return [1, 2, 3, null, pageCount];
  if (current >= pageCount - 2) return [1, null, pageCount - 2, pageCount - 1, pageCount];
  return [1, null, current, null, pageCount];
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
