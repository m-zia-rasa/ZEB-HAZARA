"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ImagePlus, Pencil, Plus, Trash2, X } from "lucide-react";
import { api, refreshSite, uploadImage } from "@/lib/admin";
import type { ColorOpt, Product } from "@/lib/products";
import GarmentArt from "../GarmentArt";
import { inputCls } from "./styles";

const CATS = [["women", "زنانه"], ["men", "مردانه"], ["kids", "طفلانه"], ["crafts", "صنایع دستی"]];
const KINDS = [["dress", "پیراهن"], ["tunic", "پیراهن‌تنبان"], ["vest", "واسکت"], ["shawl", "چادر"], ["hat", "کلاه"], ["rug", "قالینچه"], ["necklace", "گردن‌بند"], ["cushion", "کوسن"], ["frame", "قاب"]];
const nf = (n: number) => new Intl.NumberFormat("fa-AF").format(n);

const blank = (): Product => ({
  slug: "", category: "women", kind: "dress", name_fa: "", name_ps: "", name_en: "", desc_fa: "", desc_ps: "", desc_en: "",
  price_afn: 0, sizes: ["S", "M", "L", "XL"], colors: [{ fa: "سرخ", ps: "سور", en: "Crimson", hex: "#8e1f2f" }], accent: "#8e1f2f",
  image_url: null, image_credit: null, images: [], model_images: [], featured: false, in_stock: true, sort: 100,
});
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function Thumb({ p }: { p: Product }) {
  // eslint-disable-next-line @next/next/no-img-element
  return p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-cover" /> : <GarmentArt kind={p.kind} color={p.accent} className="w-full h-full" />;
}

export default function ProductsPanel() {
  const [rows, setRows] = useState<Product[] | null>(null);
  const [edit, setEdit] = useState<{ row: Product; isNew: boolean } | null>(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    try {
      setRows(await api<Product[]>("products?select=*&order=sort"));
    } catch {
      setErr("بارگذاری محصولات انجام نشد.");
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function quick(r: Product, patch: Partial<Product>) {
    setRows((rs) => rs && rs.map((x) => (x.slug === r.slug ? { ...x, ...patch } : x)));
    try {
      await api(`products?slug=eq.${encodeURIComponent(r.slug)}`, { method: "PATCH", body: JSON.stringify(patch), prefer: "return=minimal" });
      await refreshSite();
    } catch {
      setErr("ذخیره نشد.");
      load();
    }
  }

  if (!rows) return <p className="text-mute">{err || "در حال بارگذاری…"}</p>;
  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-extrabold text-lg">محصولات <span className="text-mute text-sm">({nf(rows.length)})</span></h2>
        <button onClick={() => setEdit({ row: blank(), isNew: true })} className="flex items-center gap-2 px-4 py-2 bg-gold text-bg font-bold text-sm rounded-sm"><Plus size={16} /> محصول جدید</button>
      </div>
      {err && <p role="alert" className="text-sm text-crimson mb-3">{err}</p>}
      {msg && <p className="text-sm text-goldsoft mb-3">{msg}</p>}
      <ul className="grid sm:grid-cols-2 gap-3">
        {rows.map((r) => (
          <li key={r.slug} className="flex gap-3 border border-line rounded-sm p-3 bg-bg2/30">
            <div className="w-16 h-20 shrink-0 border border-gold/25 rounded-sm overflow-hidden p-1"><Thumb p={r} /></div>
            <div className="flex-1 min-w-0">
              <p className="font-bold line-clamp-1">{r.name_fa}</p>
              <p className="text-xs text-mute">{CATS.find((c) => c[0] === r.category)?.[1]} · {nf(r.price_afn)} افغانی</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs">
                <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={r.in_stock !== false} onChange={(e) => quick(r, { in_stock: e.target.checked })} /> موجود</label>
                <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={r.featured} onChange={(e) => quick(r, { featured: e.target.checked })} /> ویژه</label>
              </div>
            </div>
            <button onClick={() => setEdit({ row: JSON.parse(JSON.stringify(r)), isNew: false })} className="self-start text-mute hover:text-gold" aria-label="ویرایش"><Pencil size={16} /></button>
          </li>
        ))}
      </ul>
      {edit && (
        <ProductForm
          init={edit.row}
          isNew={edit.isNew}
          onClose={() => setEdit(null)}
          onSaved={async (m) => {
            setEdit(null);
            setMsg(m);
            await load();
            await refreshSite();
            setTimeout(() => setMsg(""), 4000);
          }}
        />
      )}
    </div>
  );
}

function L({ t, children }: { t: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs font-bold text-mute">
      {t}
      <div className="mt-1 text-fg font-normal">{children}</div>
    </label>
  );
}

function ProductForm({ init, isNew, onClose, onSaved }: { init: Product; isNew: boolean; onClose: () => void; onSaved: (m: string) => void }) {
  const [p, setP] = useState<Product>(init);
  const [sizes, setSizes] = useState(init.sizes.join("، "));
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [up, setUp] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }));
  const setColor = (i: number, patch: Partial<ColorOpt>) => set("colors", p.colors.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  async function pickImage(f: File | undefined) {
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return setErr("فقط JPG، PNG یا WebP.");
    if (f.size > 3 * 1024 * 1024) return setErr("حجم عکس باید کمتر از ۳ مگابایت باشد.");
    setErr("");
    setUp(true);
    try {
      set("image_url", await uploadImage(f));
    } catch {
      setErr("بارگذاری عکس انجام نشد.");
    }
    setUp(false);
  }

  async function addPhoto(key: "images" | "model_images", f: File | undefined) {
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return setErr("فقط JPG، PNG یا WebP.");
    if (f.size > 3 * 1024 * 1024) return setErr("حجم عکس باید کمتر از ۳ مگابایت باشد.");
    setErr("");
    setUp(true);
    try {
      const url = await uploadImage(f);
      set(key, [...(p[key] ?? []), url]);
    } catch {
      setErr("بارگذاری عکس انجام نشد.");
    }
    setUp(false);
  }

  const photoList = (key: "images" | "model_images", title: string) => (
    <div className="space-y-2">
      <p className="text-sm font-bold text-mute">{title}</p>
      <div className="flex flex-wrap gap-2">
        {(p[key] ?? []).map((u, i) => (
          <div key={u + i} className="relative w-16 h-20 border border-gold/30 rounded-sm overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt="" className="w-full h-full object-cover" />
            <button type="button" aria-label="حذف" onClick={() => set(key, (p[key] ?? []).filter((_, j) => j !== i))} className="absolute top-0 end-0 bg-bg/80 text-crimson px-1 text-sm leading-none">×</button>
          </div>
        ))}
        <label className="w-16 h-20 border border-dashed border-gold/50 rounded-sm flex items-center justify-center text-goldsoft cursor-pointer hover:bg-gold/10">
          <ImagePlus size={18} />
          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { addPhoto(key, e.target.files?.[0]); e.target.value = ""; }} />
        </label>
      </div>
    </div>
  );

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const sz = sizes.split(/[,،]/).map((s) => s.trim()).filter(Boolean);
    const slug = isNew ? slugify(p.slug || p.name_en) : p.slug;
    if (!slug) return setErr("نام انگلیسی (یا شناسه) لازم است.");
    if (!p.name_fa || !p.name_ps || !p.name_en) return setErr("نام محصول را به هر سه زبان بنویسید.");
    if (!p.desc_fa || !p.desc_ps || !p.desc_en) return setErr("توضیح محصول را به هر سه زبان بنویسید.");
    if (!Number.isFinite(p.price_afn) || p.price_afn < 0) return setErr("قیمت درست نیست.");
    if (sz.length === 0) return setErr("حداقل یک سایز لازم است.");
    if (p.colors.length === 0 || p.colors.some((c) => !c.fa || !c.ps || !c.en)) return setErr("هر رنگ باید نام سه‌زبانه داشته باشد.");
    setErr("");
    setBusy(true);
    const body = {
      slug, category: p.category, kind: p.kind, name_fa: p.name_fa, name_ps: p.name_ps, name_en: p.name_en,
      desc_fa: p.desc_fa, desc_ps: p.desc_ps, desc_en: p.desc_en, price_afn: Math.round(p.price_afn), sizes: sz, colors: p.colors,
      accent: p.accent, images: p.images ?? [], model_images: p.model_images ?? [], image_url: p.image_url || null, image_credit: p.image_credit || null, featured: p.featured,
      in_stock: p.in_stock !== false, sort: Math.round(p.sort),
    };
    try {
      if (isNew) await api("products", { method: "POST", body: JSON.stringify(body), prefer: "return=minimal" });
      else await api(`products?slug=eq.${encodeURIComponent(p.slug)}`, { method: "PATCH", body: JSON.stringify(body), prefer: "return=minimal" });
      onSaved(isNew ? "محصول افزوده شد." : "تغییرات ذخیره شد.");
    } catch {
      setErr(isNew ? "ذخیره نشد؛ شاید شناسهٔ تکراری باشد." : "ذخیره نشد.");
      setBusy(false);
    }
  }

  async function del() {
    setBusy(true);
    try {
      await api(`products?slug=eq.${encodeURIComponent(p.slug)}`, { method: "DELETE", prefer: "return=minimal" });
      onSaved("محصول حذف شد.");
    } catch {
      setErr("حذف انجام نشد.");
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm overflow-y-auto" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form onSubmit={save} className="bg-bg border border-gold/40 rounded-sm max-w-3xl mx-auto my-6 p-5 sm:p-7 space-y-5" role="dialog" aria-label={isNew ? "محصول جدید" : "ویرایش محصول"}>
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-lg gold-text">{isNew ? "محصول جدید" : "ویرایش محصول"}</h2>
          <button type="button" onClick={onClose} aria-label="بستن" className="text-mute hover:text-fg"><X size={20} /></button>
        </div>

        <div className="flex gap-4 items-start">
          <div className="w-28 h-36 shrink-0 border border-gold/30 rounded-sm overflow-hidden p-1 bg-bg2/40"><Thumb p={p} /></div>
          <div className="flex-1 space-y-2">
            <label className="inline-flex items-center gap-2 px-4 py-2 border border-gold/50 rounded-sm text-sm font-bold text-goldsoft cursor-pointer hover:bg-gold/10">
              <ImagePlus size={16} /> {up ? "در حال بارگذاری…" : "انتخاب عکس"}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => pickImage(e.target.files?.[0])} />
            </label>
            {p.image_url && <button type="button" onClick={() => set("image_url", null)} className="block text-xs text-mute hover:text-crimson">حذف عکس (نمایش طرح پیش‌فرض)</button>}
            <input className={inputCls} dir="ltr" placeholder="یا نشانی عکس (https://…)" value={p.image_url ?? ""} onChange={(e) => set("image_url", e.target.value || null)} />
            <input className={inputCls} placeholder="منبع / نام عکاس (اختیاری)" value={p.image_credit ?? ""} onChange={(e) => set("image_credit", e.target.value || null)} />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {photoList("images", "عکس‌های بیشتر (زاویه‌های دیگر)")}
          {photoList("model_images", "عکس روی مدل (در گالری مدل‌ها نمایش داده می‌شود)")}
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <L t="نام (دری)"><input className={inputCls} value={p.name_fa} onChange={(e) => set("name_fa", e.target.value)} /></L>
          <L t="نام (پشتو)"><input className={inputCls} value={p.name_ps} onChange={(e) => set("name_ps", e.target.value)} /></L>
          <L t="Name (English)"><input className={inputCls} dir="ltr" value={p.name_en} onChange={(e) => set("name_en", e.target.value)} /></L>
          <L t="توضیح (دری)"><textarea rows={3} className={inputCls} value={p.desc_fa} onChange={(e) => set("desc_fa", e.target.value)} /></L>
          <L t="توضیح (پشتو)"><textarea rows={3} className={inputCls} value={p.desc_ps} onChange={(e) => set("desc_ps", e.target.value)} /></L>
          <L t="Description (English)"><textarea rows={3} className={inputCls} dir="ltr" value={p.desc_en} onChange={(e) => set("desc_en", e.target.value)} /></L>
        </div>

        <div className="grid sm:grid-cols-4 gap-3">
          <L t="دسته"><select className={inputCls} value={p.category} onChange={(e) => set("category", e.target.value as Product["category"])}>{CATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></L>
          <L t="نوع (طرح پیش‌فرض)"><select className={inputCls} value={p.kind} onChange={(e) => set("kind", e.target.value as Product["kind"])}>{KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></L>
          <L t="قیمت (افغانی)"><input className={inputCls} dir="ltr" type="number" min={0} value={p.price_afn} onChange={(e) => set("price_afn", Number(e.target.value))} /></L>
          <L t="ترتیب نمایش"><input className={inputCls} dir="ltr" type="number" value={p.sort} onChange={(e) => set("sort", Number(e.target.value))} /></L>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <L t="سایزها (با کاما جدا کنید)"><input className={inputCls} value={sizes} onChange={(e) => setSizes(e.target.value)} /></L>
          {isNew && <L t="شناسهٔ لینک (انگلیسی، اختیاری)"><input className={inputCls} dir="ltr" placeholder={slugify(p.name_en) || "women-new-dress"} value={p.slug} onChange={(e) => set("slug", e.target.value)} /></L>}
        </div>

        <div>
          <p className="text-xs font-bold text-mute mb-2">رنگ‌ها</p>
          <div className="space-y-2">
            {p.colors.map((c, i) => (
              <div key={i} className="flex flex-wrap gap-2 items-center">
                <input type="color" value={c.hex} onChange={(e) => { setColor(i, { hex: e.target.value }); if (i === 0) set("accent", e.target.value); }} className="w-10 h-9 bg-transparent border border-line rounded-sm" aria-label="رنگ" />
                <input className={`${inputCls} flex-1 min-w-[90px]`} placeholder="دری" value={c.fa} onChange={(e) => setColor(i, { fa: e.target.value })} />
                <input className={`${inputCls} flex-1 min-w-[90px]`} placeholder="پشتو" value={c.ps} onChange={(e) => setColor(i, { ps: e.target.value })} />
                <input className={`${inputCls} flex-1 min-w-[90px]`} dir="ltr" placeholder="English" value={c.en} onChange={(e) => setColor(i, { en: e.target.value })} />
                <button type="button" disabled={p.colors.length < 2} onClick={() => set("colors", p.colors.filter((_, j) => j !== i))} className="text-mute hover:text-crimson disabled:opacity-30" aria-label="حذف رنگ"><X size={16} /></button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => set("colors", [...p.colors, { fa: "", ps: "", en: "", hex: "#c9a227" }])} className="mt-2 text-xs text-goldsoft hover:underline">+ افزودن رنگ</button>
        </div>

        <div className="flex gap-6 text-sm">
          <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={p.in_stock !== false} onChange={(e) => set("in_stock", e.target.checked)} /> موجود</label>
          <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={p.featured} onChange={(e) => set("featured", e.target.checked)} /> نمایش در صفحهٔ اول</label>
        </div>

        {err && <p role="alert" className="text-sm text-crimson">{err}</p>}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-line/60">
          <button disabled={busy || up} className="px-8 py-2.5 bg-gold text-bg font-bold text-sm rounded-sm disabled:opacity-60">{busy ? "در حال ذخیره…" : "ذخیره"}</button>
          <button type="button" onClick={onClose} className="text-sm text-mute hover:text-fg">انصراف</button>
          {!isNew &&
            (confirmDel ? (
              <span className="me-auto flex items-center gap-3 text-xs">
                حذف این محصول؟
                <button type="button" onClick={del} className="px-3 py-1 bg-crimson text-white rounded-sm font-bold">بله، حذف</button>
                <button type="button" onClick={() => setConfirmDel(false)} className="text-mute">نه</button>
              </span>
            ) : (
              <button type="button" onClick={() => setConfirmDel(true)} className="me-auto text-xs text-mute hover:text-crimson flex items-center gap-1"><Trash2 size={14} /> حذف محصول</button>
            ))}
        </div>
      </form>
    </div>
  );
}
