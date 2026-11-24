/** Persian/Pashto text normalisation shared by indexing and search, so both sides match. */
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function normalizeText(input: string): string {
  return input
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ۀ/g, "ه")
    .replace(/[ً-ْٰـ]/g, "") // harakat and tatweel
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/[‌‏‎]/g, " ") // half-space and direction marks
    .replace(/[«»"'“”()\[\]{}:;,.!?؟،؛…\-–—_/\\*]/g, " ")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Words of a question as an OR query for Postgres full-text search. */
export function toOrQuery(q: string): string {
  const words = normalizeText(q)
    .split(" ")
    .filter((w) => w.length > 1);
  return Array.from(new Set(words)).slice(0, 12).join(" or ");
}
