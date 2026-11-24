import { NextResponse } from "next/server";
import { GeminiError } from "@/lib/rag/gemini";
import { retrieve } from "@/lib/rag/retrieve";
import { requireAdmin } from "@/lib/rag/adminAuth";

export const dynamic = "force-dynamic";

/** Admin only: runs the hybrid search so retrieval quality can be checked. */
export async function POST(req: Request) {
  if (!(await requireAdmin(req))) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  const { q, lang } = (await req.json().catch(() => ({}))) as { q?: string; lang?: string };
  if (!q || q.length > 300) return NextResponse.json({ ok: false, error: "bad question" }, { status: 400 });
  try {
    const l = lang === "fa" || lang === "ps" || lang === "en" ? lang : null;
    const rows = await retrieve(q, l, undefined, 5);
    return NextResponse.json({ ok: true, results: rows.map((x) => ({ id: x.doc_id, lang: x.lang, title: x.title, score: +x.score.toFixed(4), sim: +x.sim.toFixed(3) })) });
  } catch (e) {
    const msg = e instanceof GeminiError ? `Gemini ${e.status}: ${e.message}` : e instanceof Error ? e.message : "error";
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }
}
