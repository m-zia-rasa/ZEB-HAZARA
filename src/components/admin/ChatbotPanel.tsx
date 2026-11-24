"use client";

import React, { useState } from "react";
import { Bot, Database, Search } from "lucide-react";
import { adminFetch } from "@/lib/admin";
import { inputCls } from "./styles";

interface Hit { id: string; lang: string; title: string; score: number; sim: number }

export default function ChatbotPanel() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [q, setQ] = useState("");
  const [lang, setLang] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null);

  async function reindex() {
    setBusy(true);
    setMsg(null);
    const r = await adminFetch("/api/kb/reindex");
    setMsg(r.ok ? { ok: true, text: `ایندکس ساخته شد: ${r.documents} سند (مدل ${r.model}، ${r.dimensions} بُعد)` } : { ok: false, text: String(r.error ?? "خطا") });
    setBusy(false);
  }

  async function test(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    setBusy(true);
    setHits(null);
    setMsg(null);
    const r = await adminFetch("/api/kb/search", { q, lang: lang || undefined });
    if (r.ok) setHits(r.results as Hit[]);
    else setMsg({ ok: false, text: String(r.error ?? "خطا") });
    setBusy(false);
  }

  return (
    <div className="space-y-8">
      <section className="border border-gold/30 rounded-sm p-5 bg-bg2/40">
        <h2 className="font-extrabold mb-1 flex items-center gap-2"><Database size={18} /> ایندکس پایگاه دانش</h2>
        <p className="text-sm text-mute mb-4">اسناد پوشهٔ kb خوانده می‌شود، با Gemini بردار گرفته می‌شود و در دیتابیس ذخیره می‌شود. بعد از هر تغییر در اسناد یک بار اجرا کنید.</p>
        <button onClick={reindex} disabled={busy} className="px-6 py-2.5 rounded-sm bg-gold text-bg font-bold text-sm disabled:opacity-60 flex items-center gap-2">
          <Bot size={16} /> {busy ? "در حال کار…" : "ساخت ایندکس"}
        </button>
        {msg && <p role="status" className={`mt-4 text-sm ${msg.ok ? "text-goldsoft" : "text-crimson"}`} dir="auto">{msg.text}</p>}
      </section>

      <section className="border border-gold/30 rounded-sm p-5 bg-bg2/40">
        <h2 className="font-extrabold mb-1 flex items-center gap-2"><Search size={18} /> آزمایش جست‌وجو</h2>
        <p className="text-sm text-mute mb-4">یک پرسش بنویسید تا ۵ سند برتر را ببینید.</p>
        <form onSubmit={test} className="flex flex-wrap gap-3">
          <input className={`${inputCls} flex-1 min-w-60`} dir="auto" value={q} onChange={(e) => setQ(e.target.value)} placeholder="مثلاً: لباس را چطور بشویم؟" maxLength={300} />
          <select className={`${inputCls} w-28`} value={lang} onChange={(e) => setLang(e.target.value)} aria-label="زبان">
            <option value="">همه</option><option value="fa">دری</option><option value="ps">پشتو</option><option value="en">English</option>
          </select>
          <button disabled={busy} className="px-6 py-2.5 rounded-sm border border-gold/60 text-goldsoft font-bold text-sm disabled:opacity-60">جست‌وجو</button>
        </form>
        {hits && (
          <ol className="mt-4 space-y-1.5 text-sm">
            {hits.length === 0 && <li className="text-mute">نتیجه‌ای نبود.</li>}
            {hits.map((h, i) => (
              <li key={h.id + h.lang} className="flex gap-3 items-baseline">
                <span className="text-mute w-5">{i + 1}</span>
                <span className="font-bold" dir="auto">{h.title}</span>
                <span className="text-xs text-mute" dir="ltr">{h.id}.{h.lang} · sim {h.sim} · rrf {h.score}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
