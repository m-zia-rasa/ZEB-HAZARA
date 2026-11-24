import { NextResponse } from "next/server";
import { loadKb } from "@/lib/rag/kb";
import { normalizeText } from "@/lib/rag/normalize";
import { embed, toVector, EMBED_MODEL, EMBED_DIMS, GeminiError } from "@/lib/rag/gemini";
import { requireAdmin } from "@/lib/rag/adminAuth";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Admin only: reads /kb, embeds every document with Gemini and stores it in Supabase (kb_chunks). */
export async function POST(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY!;
  try {
    const docs = await loadKb();
    const rows: Record<string, unknown>[] = [];
    const BATCH = 20;
    for (let i = 0; i < docs.length; i += BATCH) {
      const part = docs.slice(i, i + BATCH);
      const vecs = await embed(part.map((d) => `${d.title}\n${normalizeText(d.body)}`), "RETRIEVAL_DOCUMENT");
      part.forEach((d, j) =>
        rows.push({ doc_id: d.doc_id, lang: d.lang, title: d.title, category: d.category, tags: d.tags, body: d.body, body_norm: normalizeText(d.body), embedding: toVector(vecs[j]), updated_at: new Date().toISOString() })
      );
      if (i + BATCH < docs.length) await sleep(1200);
    }
    const r = await fetch(`${url}/rest/v1/kb_chunks?on_conflict=doc_id,lang`, {
      method: "POST",
      headers: { apikey: key, Authorization: admin.auth, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(rows),
    });
    if (!r.ok) return NextResponse.json({ ok: false, error: `database ${r.status}: ${(await r.text()).slice(0, 300)}` }, { status: 502 });
    return NextResponse.json({ ok: true, documents: rows.length, model: EMBED_MODEL, dimensions: EMBED_DIMS });
  } catch (e) {
    const msg = e instanceof GeminiError ? `Gemini ${e.status}: ${e.message}` : e instanceof Error ? e.message : "error";
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }
}
