import { embed, toVector } from "./gemini";
import { normalizeText, toOrQuery } from "./normalize";

export interface Hit {
  doc_id: string;
  lang: string;
  title: string;
  category: string;
  body: string;
  score: number;
  sim: number;
}

/** Below this cosine similarity the best document is treated as "not in the sources". Tuned by /api/kb/eval. */
export const MIN_SIM = 0.62;

/**
 * Hybrid retrieval: Gemini embedding + full-text, fused by RRF inside the database.
 * Searches all languages, then keeps one document per topic, preferring the question's language.
 */
export async function retrieve(question: string, lang: "fa" | "ps" | "en" | null, vector?: number[], k = 5): Promise<Hit[]> {
  const v = vector ?? (await embed([normalizeText(question)], "RETRIEVAL_QUERY"))[0];
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/kb_search`, {
    method: "POST",
    headers: { apikey: process.env.SUPABASE_PUBLISHABLE_KEY!, Authorization: `Bearer ${process.env.SUPABASE_PUBLISHABLE_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ q_text: toOrQuery(question), q_emb: toVector(v), q_lang: null, k: k * 3 }),
  });
  if (!r.ok) throw new Error(`database ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const rows = (await r.json()) as Hit[];
  const best = new Map<string, Hit>();
  for (const h of rows) {
    const cur = best.get(h.doc_id);
    if (!cur || (h.lang === lang && cur.lang !== lang) || (h.lang === cur.lang && h.score > cur.score)) best.set(h.doc_id, h);
  }
  // keep the original (fused) order of first appearance
  const order = Array.from(new Set(rows.map((h) => h.doc_id)));
  return order.map((id) => best.get(id)!).slice(0, k);
}
