/** Streaming chat completions: Gemini first (free tier), Groq as the free fallback. */
export interface Turn {
  role: "user" | "assistant";
  content: string;
}

const GEMINI = process.env.GEMINI_BASE_URL ?? "https://generativelanguage.googleapis.com/v1beta";
const GROQ = process.env.GROQ_BASE_URL ?? "https://api.groq.com/openai/v1";
export const GEMINI_MODEL = process.env.GEMINI_CHAT_MODEL ?? "gemini-2.5-flash";
export const GROQ_MODEL = process.env.GROQ_CHAT_MODEL ?? "llama-3.3-70b-versatile";

/** Reads a server-sent-events body and yields each `data:` payload. */
async function* sseData(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i: number;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).replace(/\r$/, "");
      buf = buf.slice(i + 1);
      if (line.startsWith("data:")) yield line.slice(5).trim();
    }
  }
  if (buf.startsWith("data:")) yield buf.slice(5).trim();
}

async function* gemini(system: string, turns: Turn[], signal: AbortSignal): AsyncGenerator<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("no gemini key");
  const res = await fetch(`${GEMINI}/models/${GEMINI_MODEL}:streamGenerateContent?alt=sse`, {
    method: "POST",
    signal,
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: turns.map((t) => ({ role: t.role === "user" ? "user" : "model", parts: [{ text: t.content }] })),
      generationConfig: { temperature: 0.3, maxOutputTokens: 700, thinkingConfig: { thinkingBudget: 0 } },
    }),
  });
  if (!res.ok || !res.body) throw new Error(`gemini ${res.status} ${(await res.text().catch(() => "")).slice(0, 160)}`);
  for await (const d of sseData(res.body)) {
    try {
      const parts = JSON.parse(d)?.candidates?.[0]?.content?.parts ?? [];
      for (const p of parts) if (p.text) yield p.text as string;
    } catch {}
  }
}

async function* groq(system: string, turns: Turn[], signal: AbortSignal): AsyncGenerator<string> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("no groq key");
  const res = await fetch(`${GROQ}/chat/completions`, {
    method: "POST",
    signal,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: GROQ_MODEL,
      stream: true,
      temperature: 0.3,
      max_tokens: 700,
      messages: [{ role: "system", content: system }, ...turns],
    }),
  });
  if (!res.ok || !res.body) throw new Error(`groq ${res.status} ${(await res.text().catch(() => "")).slice(0, 160)}`);
  for await (const d of sseData(res.body)) {
    if (d === "[DONE]") break;
    try {
      const t = JSON.parse(d)?.choices?.[0]?.delta?.content;
      if (t) yield t as string;
    } catch {}
  }
}

/**
 * Streams an answer. A provider that fails before producing any text is skipped;
 * `onModel` tells the caller which one is answering.
 */
export async function* streamAnswer(system: string, turns: Turn[], onModel: (m: string) => void, signal: AbortSignal): AsyncGenerator<string> {
  const providers: [string, typeof gemini][] = [
    [GEMINI_MODEL, gemini],
    [`groq:${GROQ_MODEL}`, groq],
  ];
  const errs: string[] = [];
  let lastErr: unknown;
  for (const [name, run] of providers) {
    let started = false;
    try {
      for await (const t of run(system, turns, signal)) {
        if (!started) {
          started = true;
          onModel(name);
        }
        yield t;
      }
      if (started) return;
      errs.push(`${name}: no text`);
      lastErr = new Error(errs.join(" | "));
    } catch (e) {
      if (started) throw e; // already streaming: cannot switch provider mid-answer
      errs.push(`${name}: ${e instanceof Error ? e.message : String(e)}`);
      lastErr = new Error(errs.join(" | "));
    }
  }
  throw lastErr ?? new Error("no provider");
}
