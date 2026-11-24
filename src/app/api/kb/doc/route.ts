import { NextResponse } from "next/server";
import { embed, toVector, GeminiError } from "@/lib/rag/gemini";
import { normalizeText } from "@/lib/rag/normalize";
import { requireAdmin } from "@/lib/rag/adminAuth";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Admin only: saves ONE document (new or edited): embeds it and upserts it into kb_chunks. */
export async function POST(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  const d = (await req.json().catch(() => null)) as { doc_id?: string; lang?: string; title?: string; category?: string; tags?: string[]; body?: string } | null;
  const doc_id = d?.doc_id?.trim().toLowerCase() ?? "";
  const lang = d?.lang ?? "";
  const title = d?.title?.trim() ?? "";
  const body = d?.body?.trim() ?? "";
  if (!/^[a-z0-9-]{2,60}$/.test(doc_id) || !["fa", "ps", "en"].includes(lang) || !title || title.length > 200 || body.length < 20 || body.length > 6000)
    return NextResponse.json({ ok: false, error: "شناسه (انگلیسی، با خط تیره)، زبان، عنوان و متن (۲۰ تا ۶۰۰۰ نویسه) را درست پر کنید." }, { status: 400 });
  try {
    const [v] = await embed([`${title}\n${normalizeText(body)}`], "RETRIEVAL_DOCUMENT");
    const row = { doc_id, lang, title, category: d?.category?.trim() || "general", tags: d?.tags ?? [], body, body_norm: normalizeText(body), embedding: toVector(v), updated_at: new Date().toISOString() };
    const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/kb_chunks?on_conflict=doc_id,lang`, {
      method: "POST",
      headers: { apikey: process.env.SUPABASE_PUBLISHABLE_KEY!, Authorization: admin.auth, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify([row]),
    });
    if (!r.ok) return NextResponse.json({ ok: false, error: `database ${r.status}: ${(await r.text()).slice(0, 200)}` }, { status: 502 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof GeminiError ? `Gemini ${e.status}: ${e.message}` : e instanceof Error ? e.message : "error" }, { status: 502 });
  }
}
