"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api, adminFetch } from "@/lib/admin";
import { inputCls } from "./styles";

interface Row { doc_id: string; lang: string; title: string; category: string; tags: string[] | null; body?: string; updated_at: string }
const EMPTY: Row = { doc_id: "", lang: "fa", title: "", category: "general", tags: [], body: "", updated_at: "" };

export default function KbDocsPanel() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [cur, setCur] = useState<Row | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    try {
      setRows(await api<Row[]>("kb_chunks?select=doc_id,lang,title,category,updated_at&order=doc_id.asc,lang.asc"));
    } catch {
      setMsg({ ok: false, text: "خواندن اسناد ممکن نشد." });
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function open(r: Row) {
    setMsg(null);
    setBusy(true);
    try {
      const [full] = await api<Row[]>(`kb_chunks?select=doc_id,lang,title,category,tags,body,updated_at&doc_id=eq.${encodeURIComponent(r.doc_id)}&lang=eq.${r.lang}`);
      setCur(full);
      setIsNew(false);
    } catch {
      setMsg({ ok: false, text: "باز کردن سند ممکن نشد." });
    }
    setBusy(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!cur) return;
    setBusy(true);
    setMsg(null);
    const r = await adminFetch("/api/kb/doc", { ...cur, tags: cur.tags ?? [] });
    setMsg(r.ok ? { ok: true, text: "ذخیره شد و ایندکس همین سند به‌روز شد." } : { ok: false, text: String(r.error ?? "خطا") });
    if (r.ok) {
      setIsNew(false);
      load();
    }
    setBusy(false);
  }

  async function remove() {
    if (!cur || isNew || !confirm("این سند حذف شود؟")) return;
    setBusy(true);
    try {
      await api(`kb_chunks?doc_id=eq.${encodeURIComponent(cur.doc_id)}&lang=eq.${cur.lang}`, { method: "DELETE", prefer: "return=minimal" });
      setCur(null);
      setMsg({ ok: true, text: "حذف شد." });
      load();
    } catch {
      setMsg({ ok: false, text: "حذف ممکن نشد." });
    }
    setBusy(false);
  }

  const set = (k: keyof Row, v: string) => setCur((c) => (c ? { ...c, [k]: k === "tags" ? v.split(/[,،]\s*/).filter(Boolean) : v } : c));
  const list = (rows ?? []).filter((r) => !q || (r.title + r.doc_id).toLowerCase().includes(q.toLowerCase()));

  return (
    <section className="border border-gold/30 rounded-sm p-5 bg-bg2/40">
      <div className="flex flex-wrap items-center gap-3 mb-1">
        <h2 className="font-extrabold">اسناد پایگاه دانش</h2>
        <span className="text-xs text-mute">{rows?.length ?? 0} سند</span>
        <button onClick={() => { setCur({ ...EMPTY }); setIsNew(true); setMsg(null); }} className="me-auto px-4 py-1.5 rounded-sm border border-gold/60 text-goldsoft text-sm font-bold flex items-center gap-1.5"><Plus size={14} /> سند تازه</button>
      </div>
      <p className="text-xs text-mute mb-4">با ذخیره، فقط همان سند دوباره بردار می‌گیرد. توجه: «ساخت ایندکس» اسناد پوشهٔ kb را دوباره می‌نویسد و ویرایش‌های همان اسناد را برمی‌گرداند.</p>
      {msg && <p role="status" className={`mb-3 text-sm ${msg.ok ? "text-goldsoft" : "text-crimson"}`} dir="auto">{msg.text}</p>}
      <div className="grid lg:grid-cols-[320px_1fr] gap-5">
        <div>
          <input className={`${inputCls} mb-2`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="جست‌وجوی سند…" dir="auto" />
          <ul className="max-h-[520px] overflow-y-auto border border-line rounded-sm divide-y divide-line/60">
            {list.map((r) => (
              <li key={r.doc_id + r.lang}>
                <button onClick={() => open(r)} className={`w-full text-start px-3 py-2 text-sm hover:bg-gold/10 ${cur && !isNew && cur.doc_id === r.doc_id && cur.lang === r.lang ? "bg-gold/15" : ""}`}>
                  <span className="block font-bold truncate" dir="auto">{r.title}</span>
                  <span className="text-[11px] text-mute" dir="ltr">{r.doc_id}.{r.lang}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {cur ? (
          <form onSubmit={save} className="space-y-3">
            <div className="grid sm:grid-cols-3 gap-3">
              <label className="text-xs text-mute">شناسه (انگلیسی)<input className={inputCls} dir="ltr" value={cur.doc_id} onChange={(e) => set("doc_id", e.target.value)} disabled={!isNew} required /></label>
              <label className="text-xs text-mute">زبان<select className={inputCls} value={cur.lang} onChange={(e) => set("lang", e.target.value)} disabled={!isNew}><option value="fa">دری</option><option value="ps">پشتو</option><option value="en">English</option></select></label>
              <label className="text-xs text-mute">دسته<input className={inputCls} dir="ltr" value={cur.category} onChange={(e) => set("category", e.target.value)} /></label>
            </div>
            <label className="block text-xs text-mute">عنوان<input className={inputCls} dir="auto" value={cur.title} onChange={(e) => set("title", e.target.value)} required maxLength={200} /></label>
            <label className="block text-xs text-mute">برچسب‌ها (با کاما)<input className={inputCls} dir="auto" value={(cur.tags ?? []).join("، ")} onChange={(e) => set("tags", e.target.value)} /></label>
            <label className="block text-xs text-mute">متن سند<textarea className={`${inputCls} min-h-64 leading-7`} dir="auto" value={cur.body ?? ""} onChange={(e) => set("body", e.target.value)} required maxLength={6000} /></label>
            <div className="flex gap-3">
              <button disabled={busy} className="px-6 py-2.5 rounded-sm bg-gold text-bg font-bold text-sm disabled:opacity-60">{busy ? "در حال ذخیره…" : "ذخیره و به‌روزرسانی ایندکس"}</button>
              {!isNew && <button type="button" onClick={remove} disabled={busy} className="px-4 py-2.5 rounded-sm border border-crimson/60 text-crimson text-sm flex items-center gap-1.5"><Trash2 size={14} /> حذف</button>}
            </div>
          </form>
        ) : (
          <p className="text-mute text-sm self-center">یک سند را از فهرست انتخاب کنید یا سند تازه بسازید.</p>
        )}
      </div>
    </section>
  );
}
