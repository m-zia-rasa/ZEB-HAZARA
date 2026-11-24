import { promises as fs } from "fs";
import path from "path";

export interface KbDoc {
  doc_id: string;
  lang: "fa" | "ps" | "en";
  title: string;
  category: string;
  tags: string[];
  body: string;
}

/** Reads the markdown documents in /kb (bundled with the server function). */
export async function loadKb(): Promise<KbDoc[]> {
  const dir = path.join(process.cwd(), "kb");
  const files = (await fs.readdir(dir)).filter((f) => /\.(fa|ps|en)\.md$/.test(f));
  const docs: KbDoc[] = [];
  for (const f of files) {
    const raw = await fs.readFile(path.join(dir, f), "utf-8");
    const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!m) continue;
    const meta: Record<string, string> = {};
    for (const line of m[1].split("\n")) {
      const i = line.indexOf(": ");
      if (i > 0) meta[line.slice(0, i)] = line.slice(i + 2);
    }
    docs.push({
      doc_id: meta.id,
      lang: meta.lang as KbDoc["lang"],
      title: meta.title,
      category: meta.category,
      tags: (meta.tags ?? "").replace(/^\[|\]$/g, "").split(",").map((t) => t.trim()).filter(Boolean),
      body: m[2].trim(),
    });
  }
  return docs.sort((a, b) => a.doc_id.localeCompare(b.doc_id) || a.lang.localeCompare(b.lang));
}
