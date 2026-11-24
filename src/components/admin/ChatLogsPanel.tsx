"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ThumbsDown, ThumbsUp, RefreshCw } from "lucide-react";
import { api } from "@/lib/admin";

interface Log {
  id: number;
  created_at: string;
  lang: string;
  question: string;
  answer: string;
  sources: { id: string; title: string }[] | null;
  model: string | null;
  answered: boolean;
  feedback: number | null;
}

const FILTERS = [
  ["all", "همه"],
  ["unanswered", "بی‌پاسخ / خطا"],
  ["down", "👎 مفید نبود"],
  ["up", "👍 مفید بود"],
] as const;

export default function ChatLogsPanel() {
  const [logs, setLogs] = useState<Log[] | null>(null);
  const [f, setF] = useState<(typeof FILTERS)[number][0]>("all");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    setErr("");
    try {
      setLogs(await api<Log[]>("chat_logs?select=*&order=id.desc&limit=200"));
    } catch {
      setErr("خواندن گزارش گفتگوها ممکن نشد.");
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const shown = (logs ?? []).filter((l) => (f === "all" ? true : f === "unanswered" ? !l.answered : f === "down" ? l.feedback === -1 : l.feedback === 1));
  const total = logs?.length ?? 0;
  const answered = logs?.filter((l) => l.answered).length ?? 0;
  const up = logs?.filter((l) => l.feedback === 1).length ?? 0;
  const down = logs?.filter((l) => l.feedback === -1).length ?? 0;

  return (
    <section className="border border-gold/30 rounded-sm p-5 bg-bg2/40">
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <h2 className="font-extrabold">گزارش گفتگوها</h2>
        <span className="text-xs text-mute">{total} گفتگوی آخر · پاسخ‌داده‌شده {answered} · 👍 {up} · 👎 {down}</span>
        <button onClick={load} className="me-auto text-mute hover:text-gold" aria-label="تازه‌سازی" title="تازه‌سازی"><RefreshCw size={16} /></button>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {FILTERS.map(([k, label]) => (
          <button key={k} onClick={() => setF(k)} className={`px-3 py-1 rounded-full text-xs font-bold border ${f === k ? "bg-gold text-bg border-gold" : "border-line text-mute hover:text-fg"}`}>{label}</button>
        ))}
      </div>
      {err && <p className="text-crimson text-sm">{err}</p>}
      {logs && shown.length === 0 && <p className="text-mute text-sm">موردی نیست.</p>}
      <ul className="space-y-3">
        {shown.map((l) => (
          <li key={l.id} className="border border-line rounded-sm p-3 text-sm">
            <div className="flex flex-wrap gap-x-3 text-[11px] text-mute mb-1.5" dir="ltr">
              <span>#{l.id}</span>
              <span>{new Date(l.created_at).toLocaleString("fa-IR")}</span>
              <span>{l.lang}</span>
              {l.feedback === 1 && <ThumbsUp size={13} className="text-goldsoft" />}
              {l.feedback === -1 && <ThumbsDown size={13} className="text-crimson" />}
              {!l.answered && <span className="text-crimson">بی‌پاسخ</span>}
            </div>
            <p className="font-bold mb-1" dir="auto">{l.question}</p>
            <p className="text-mute leading-7" dir="auto">{l.answer}</p>
            {!!l.sources?.length && <p className="text-[11px] text-mute mt-1.5" dir="auto">منابع: {l.sources.map((s) => s.title).join(" · ")}</p>}
            {l.model?.startsWith("error") && <p className="text-[11px] text-crimson mt-1.5 break-words" dir="ltr">{l.model}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
