export const EMBED_MODEL = "gemini-embedding-001";
export const EMBED_DIMS = 768;
const BASE = process.env.GEMINI_BASE_URL ?? "https://generativelanguage.googleapis.com/v1beta";

export class GeminiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

type Task = "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY";

/** Embeds texts with the Gemini API (free tier). Throws GeminiError with the API's own message. */
export async function embed(texts: string[], task: Task): Promise<number[][]> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError(500, "GEMINI_API_KEY is not set");
  const body = JSON.stringify({
    requests: texts.map((t) => ({
      model: `models/${EMBED_MODEL}`,
      content: { parts: [{ text: t }] },
      taskType: task,
      outputDimensionality: EMBED_DIMS,
    })),
  });
  let res: Response;
  let data: { error?: { message?: string }; embeddings?: unknown[] } = {};
  // the free tier allows ~100 embeddings per minute: wait the time Google asks for (a few seconds) and retry
  for (let attempt = 0; ; attempt++) {
    res = await fetch(`${BASE}/models/${EMBED_MODEL}:batchEmbedContents`, {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body,
    });
    data = await res.json().catch(() => ({}));
    if (res.status !== 429 || attempt >= 3) break;
    const m = /retry in ([\d.]+)s/i.exec(data?.error?.message ?? "");
    const wait = Math.min(15, (m ? Number(m[1]) : 5) + 1);
    await new Promise((r) => setTimeout(r, wait * 1000));
  }
  if (!res.ok) throw new GeminiError(res.status, data?.error?.message ?? `Gemini HTTP ${res.status}`);
  const out = ((data.embeddings ?? []) as { values: number[] }[]).map((e: { values: number[] }) => e.values);
  if (out.length !== texts.length) throw new GeminiError(502, "Unexpected embedding response");
  return out;
}

export const toVector = (v: number[]) => `[${v.join(",")}]`;
