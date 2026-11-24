import { NextResponse } from "next/server";
import { embed, toVector, GeminiError } from "@/lib/rag/gemini";
import { normalizeText, toOrQuery } from "@/lib/rag/normalize";
import { requireAdmin } from "@/lib/rag/adminAuth";

export const dynamic = "force-dynamic";

/** Admin only: runs the hybrid search so retrieval quality can be checked before the chatbot exists. */
export async function POST(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  const { q, lang } = (await req.json().catch(() => ({}))) as { q?: string; lang?: string };
  if (!q || q.length > 300) return NextResponse.json({ ok: false, error: "bad question" }, { status: 400 });
  try {
    const [v] = await embed([normalizeText(q)], "RETRIEVAL_QUERY");
    const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/kb_search`, {
      method: "POST",
      headers: { apikey: process.env.SUPABASE_PUBLISHABLE_KEY!, Authorization: admin.auth, "Content-Type": "application/json" },
      body: JSON.stringify({ q_text: toOrQuery(q), q_emb: toVector(v), q_lang: lang && ["fa", "ps", "en"].includes(lang) ? lang : null, k: 5 }),
    });
    if (!r.ok) return NextResponse.json({ ok: false, error: `database ${r.status}: ${(await r.text()).slice(0, 300)}` }, { status: 502 });
    const rows = (await r.json()) as { doc_id: string; lang: string; title: string; score: number; sim: number }[];
    return NextResponse.json({ ok: true, results: rows.map((x) => ({ id: x.doc_id, lang: x.lang, title: x.title, score: +x.score.toFixed(4), sim: +x.sim.toFixed(3) })) });
  } catch (e) {
    const msg = e instanceof GeminiError ? `Gemini ${e.status}: ${e.message}` : e instanceof Error ? e.message : "error";
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }
}
