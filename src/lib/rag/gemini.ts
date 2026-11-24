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
  const res = await fetch(`${BASE}/models/${EMBED_MODEL}:batchEmbedContents`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      requests: texts.map((t) => ({
        model: `models/${EMBED_MODEL}`,
        content: { parts: [{ text: t }] },
        taskType: task,
        outputDimensionality: EMBED_DIMS,
      })),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new GeminiError(res.status, data?.error?.message ?? `Gemini HTTP ${res.status}`);
  const out = (data.embeddings ?? []).map((e: { values: number[] }) => e.values);
  if (out.length !== texts.length) throw new GeminiError(502, "Unexpected embedding response");
  return out;
}

export const toVector = (v: number[]) => `[${v.join(",")}]`;
