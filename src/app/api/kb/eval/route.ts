import { NextResponse } from "next/server";
import { embed, GeminiError } from "@/lib/rag/gemini";
import { normalizeText } from "@/lib/rag/normalize";
import { retrieve, MIN_SIM } from "@/lib/rag/retrieve";
import { EVAL_SET } from "@/lib/rag/evalSet";
import { requireAdmin } from "@/lib/rag/adminAuth";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const pct = (a: number[], p: number) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0;
};

/** Admin only: runs the evaluation questions and suggests the "not in the sources" threshold. */
export async function POST(req: Request) {
  if (!(await requireAdmin(req))) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  try {
    const vecs = await embed(EVAL_SET.map((e) => normalizeText(e.q)), "RETRIEVAL_QUERY");
    const rows = [];
    for (let i = 0; i < EVAL_SET.length; i++) {
      const e = EVAL_SET[i];
      const hits = await retrieve(e.q, e.lang, vecs[i], 5);
      const rank = e.expect ? hits.findIndex((h) => h.doc_id === e.expect) + 1 : 0;
      rows.push({ q: e.q, lang: e.lang, expect: e.expect, rank, top: hits[0]?.doc_id ?? null, topSim: +(hits[0]?.sim ?? 0).toFixed(3) });
    }
    const inScope = rows.filter((r) => r.expect);
    const out = rows.filter((r) => !r.expect);
    const hit = (n: number) => inScope.filter((r) => r.rank > 0 && r.rank <= n).length;
    const inSims = inScope.map((r) => r.topSim);
    const outSims = out.map((r) => r.topSim);
    const lowIn = pct(inSims, 0.1);
    const highOut = Math.max(...outSims);
    const suggested = +((lowIn + highOut) / 2).toFixed(3);
    return NextResponse.json({
      ok: true,
      summary: {
        inScope: inScope.length, outOfScope: out.length,
        hitAt1: hit(1), hitAt3: hit(3), hitAt5: hit(5),
        inScopeSim: { min: Math.min(...inSims), p10: lowIn, median: pct(inSims, 0.5) },
        outScopeSim: { max: highOut, median: pct(outSims, 0.5) },
        separable: highOut < lowIn, suggestedThreshold: suggested, currentThreshold: MIN_SIM,
        refusedCorrectly: out.filter((r) => r.topSim < MIN_SIM).length,
        answeredCorrectly: inScope.filter((r) => r.topSim >= MIN_SIM).length,
      },
      rows,
    });
  } catch (e) {
    const msg = e instanceof GeminiError ? `Gemini ${e.status}: ${e.message}` : e instanceof Error ? e.message : "error";
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }
}
