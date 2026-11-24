"use client";

import React, { useState } from "react";
import { Bot, Database, FlaskConical, Search } from "lucide-react";
import { adminFetch } from "@/lib/admin";
import { inputCls } from "./styles";
import ChatLogsPanel from "./ChatLogsPanel";
import KbDocsPanel from "./KbDocsPanel";

interface Hit { id: string; lang: string; title: string; score: number; sim: number }

interface EvalRow { q: string; lang: string; expect: string | null; rank: number; top: string | null; topSim: number }
interface EvalSummary {
  inScope: number; outOfScope: number; hitAt1: number; hitAt3: number; hitAt5: number;
  inScopeSim: { min: number; p10: number; median: number }; outScopeSim: { max: number; median: number };
  separable: boolean; suggestedThreshold: number; currentThreshold: number; refusedCorrectly: number; answeredCorrectly: number;
}

export default function ChatbotPanel() {
  const [ev, setEv] = useState<{ summary: EvalSummary; rows: EvalRow[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [q, setQ] = useState("");
  const [lang, setLang] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [view, setView] = useState<"tools" | "logs" | "docs">("logs");

  async function reindex() {
    setBusy(true);
    setMsg(null);
    const r = await adminFetch("/api/kb/reindex");
    setMsg(r.ok ? { ok: true, text: `ایندکس ساخته شد: ${r.documents} سند (مدل ${r.model}، ${r.dimensions} بُعد)` } : { ok: false, text: String(r.error ?? "خطا") });
    setBusy(false);
  }

  async function runEval() {
    setBusy(true);
    setMsg(null);
    setEv(null);
    const r = await adminFetch("/api/kb/eval");
    if (r.ok) setEv({ summary: r.summary as EvalSummary, rows: r.rows as EvalRow[] });
    else setMsg({ ok: false, text: String(r.error ?? "خطا") });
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

  const tabs = (
    <div className="flex gap-2">
      {([["logs", "گفتگوها"], ["docs", "اسناد"], ["tools", "ایندکس و آزمون"]] as const).map(([k, l]) => (
        <button key={k} onClick={() => setView(k)} className={`px-4 py-1.5 rounded-full text-sm font-bold border ${view === k ? "bg-gold text-bg border-gold" : "border-line text-mute hover:text-fg"}`}>{l}</button>
      ))}
    </div>
  );
  if (view === "logs") return <div className="space-y-6">{tabs}<ChatLogsPanel /></div>;
  if (view === "docs") return <div className="space-y-6">{tabs}<KbDocsPanel /></div>;

  return (
    <div className="space-y-8">
      {tabs}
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

      <section className="border border-gold/30 rounded-sm p-5 bg-bg2/40">
        <h2 className="font-extrabold mb-1 flex items-center gap-2"><FlaskConical size={18} /> آزمون کیفیت جست‌وجو</h2>
        <p className="text-sm text-mute mb-4">۴۵ پرسش (۳۵ در موضوع و ۱۰ خارج از موضوع) اجرا می‌شود و آستانهٔ «در منابع نیست» پیشنهاد می‌شود.</p>
        <button onClick={runEval} disabled={busy} className="px-6 py-2.5 rounded-sm border border-gold/60 text-goldsoft font-bold text-sm disabled:opacity-60">{busy ? "در حال کار…" : "اجرای آزمون"}</button>
        {ev && (
          <div className="mt-5 space-y-4 text-sm">
            <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-1" dir="ltr">
              <li>hit@1: <b>{ev.summary.hitAt1}/{ev.summary.inScope}</b></li>
              <li>hit@3: <b>{ev.summary.hitAt3}/{ev.summary.inScope}</b></li>
              <li>hit@5: <b>{ev.summary.hitAt5}/{ev.summary.inScope}</b></li>
              <li>in-scope sim: min {ev.summary.inScopeSim.min} · p10 {ev.summary.inScopeSim.p10} · median {ev.summary.inScopeSim.median}</li>
              <li>out-of-scope sim: max {ev.summary.outScopeSim.max} · median {ev.summary.outScopeSim.median}</li>
              <li>separable: <b>{String(ev.summary.separable)}</b> · suggested threshold <b>{ev.summary.suggestedThreshold}</b> (now {ev.summary.currentThreshold})</li>
              <li>with current threshold: answered {ev.summary.answeredCorrectly}/{ev.summary.inScope}, refused {ev.summary.refusedCorrectly}/{ev.summary.outOfScope}</li>
            </ul>
            <div className="overflow-x-auto">
              <table className="w-full text-xs" dir="ltr">
                <thead><tr className="text-mute text-left"><th className="p-1">question</th><th>expected</th><th>rank</th><th>top</th><th>sim</th></tr></thead>
                <tbody>
                  {ev.rows.map((r) => (
                    <tr key={r.q} className={`border-t border-line/50 ${r.expect ? (r.rank === 0 ? "text-crimson" : "") : "text-turq"}`}>
                      <td className="p-1" dir="auto">{r.q}</td><td>{r.expect ?? "— (refuse)"}</td><td>{r.expect ? r.rank || "miss" : ""}</td><td>{r.top}</td><td>{r.topSim}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
