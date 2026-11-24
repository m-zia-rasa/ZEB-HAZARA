import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { embed, GeminiError } from "@/lib/rag/gemini";
import { normalizeText } from "@/lib/rag/normalize";
import { retrieve, MIN_SIM } from "@/lib/rag/retrieve";
import { streamAnswer, type Turn } from "@/lib/rag/llm";
import { buildSystem, detectLang, NO_ANSWER, BUSY, type Lang } from "@/lib/rag/prompt";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const PER_MIN = Number(process.env.CHAT_PER_MIN ?? 8);
const PER_DAY = Number(process.env.CHAT_DAILY_CAP ?? 300);

function rpc<T>(fn: string, args: unknown): Promise<T | null> {
  const key = process.env.SUPABASE_PUBLISHABLE_KEY!;
  return fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null) as Promise<T | null>;
}

const BAD: Record<Lang, string> = {
  fa: "پیام نامعتبر است. پرسش را کوتاه‌تر (تا ۵۰۰ نویسه) بنویسید.",
  ps: "پیغام ناسم دی. پوښتنه لنډه (تر ۵۰۰ توریو) ولیکئ.",
  en: "Invalid message. Please ask a shorter question (up to 500 characters).",
};
const err = (code: string, status: number, lang: Lang = "fa") => NextResponse.json({ error: code, message: code === "bad_request" ? BAD[lang] : BUSY[lang] }, { status });

export async function POST(req: Request) {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY) return err("unconfigured", 503);

  const body = (await req.json().catch(() => null)) as { messages?: { role?: string; content?: string }[]; lang?: string } | null;
  const siteLang: Lang = body?.lang === "ps" || body?.lang === "en" ? body.lang : "fa";
  const turns: Turn[] = (body?.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-6)
    .map((m) => ({ role: m.role as Turn["role"], content: String(m.content).slice(0, 800) }));
  while (turns.length && turns[0].role !== "user") turns.shift();
  const last = turns[turns.length - 1];
  if (!last || last.role !== "user" || last.content.length > 500) return err("bad_request", 400, siteLang);

  const lang = detectLang(last.content, siteLang);

  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  const ipHash = createHash("sha256").update(`zeb:${ip}`).digest("hex").slice(0, 24);
  const allowed = await rpc<boolean>("chat_allow", { p_ip: ipHash, p_per_min: PER_MIN, p_per_day: PER_DAY });
  if (allowed === null) return err("unavailable", 503, lang);
  if (!allowed) return err("rate_limited", 429, lang);

  // a short follow-up ("and for kids?") is searched together with the previous question
  const prevUser = [...turns].slice(0, -1).reverse().find((t) => t.role === "user");
  const searchText = last.content.length < 25 && prevUser ? `${prevUser.content} ${last.content}` : last.content;

  let hits;
  try {
    const [v] = await embed([normalizeText(searchText)], "RETRIEVAL_QUERY");
    hits = await retrieve(searchText, lang, v, 4);
  } catch (e) {
    return err(e instanceof GeminiError && e.status === 429 ? "rate_limited" : "unavailable", e instanceof GeminiError && e.status === 429 ? 429 : 503, lang);
  }
  const relevant = hits.length > 0 && hits[0].sim >= MIN_SIM;
  const sources = relevant ? hits.filter((h) => h.sim >= MIN_SIM - 0.05).map((h) => ({ id: h.doc_id, title: h.title })) : [];

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(ctl) {
      const send = (o: unknown) => ctl.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      let answer = "";
      let model = "none";
      let answered = relevant;
      try {
        if (!relevant) {
          answer = NO_ANSWER[lang];
          send({ t: "meta", sources: [], model });
          send({ t: "delta", x: answer });
        } else {
          const ctxHits = hits.filter((h) => h.sim >= MIN_SIM - 0.05);
          const ac = new AbortController();
          send({ t: "meta", sources, model: "pending" });
          for await (const piece of streamAnswer(buildSystem(ctxHits, lang), turns, (m) => (model = m), ac.signal)) {
            answer += piece;
            send({ t: "delta", x: piece });
          }
        }
      } catch (e) {
        model = `error: ${e instanceof Error ? e.message : String(e)}`.slice(0, 900);
        console.error("[chat] answer failed:", model);
        if (!answer) {
          answer = BUSY[lang];
          answered = false;
          send({ t: "delta", x: answer });
          send({ t: "error" });
        }
      }
      const id = await rpc<number>("chat_log", { p_lang: lang, p_q: last.content, p_a: answer, p_sources: sources, p_model: model, p_answered: answered });
      send({ t: "done", id, model });
      ctl.close();
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
}
