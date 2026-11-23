"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import GarmentArt from "./GarmentArt";

const toEn = (v: string) =>
  v.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[\s\-()]/g, "");

function Field({ label, opt, optLabel, error, children }: { label: string; opt?: boolean; optLabel: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-bold">{label}{opt && <span className="text-mute font-normal"> ({optLabel})</span>}</span>
      <div className="mt-1.5">{children}</div>
      {error && <span className="text-xs text-crimson mt-1 block">{error}</span>}
    </label>
  );
}

export default function CheckoutClient() {
  const { t, language } = useLanguage();
  const { lines, subtotal, clear } = useCart();
  const router = useRouter();
  const [f, setF] = useState({ name: "", phone: "", city: "", address: "", note: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [srv, setSrv] = useState("");

  const nm = (l: (typeof lines)[number]) => (language === "fa" ? l.name_fa : language === "ps" ? l.name_ps : l.name_en);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = t.cart.errName;
    if (!/^\+?[0-9]{7,15}$/.test(toEn(f.phone))) er.phone = t.cart.errPhone;
    if (f.city.trim().length < 2) er.city = t.cart.errCity;
    if (f.address.trim().length < 5) er.address = t.cart.errAddress;
    setErr(er);
    setSrv("");
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, language, lines: lines.map((l) => ({ slug: l.slug, color: l.color.hex, size: l.size, qty: l.qty })) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "server");
      try {
        localStorage.setItem("zeb-last-order", JSON.stringify({ code: data.code, total: data.total, saved: data.saved, name: f.name.trim(), lines }));
      } catch {}
      clear();
      router.push("/order/success");
    } catch {
      setSrv(t.cart.errServer);
      setBusy(false);
    }
  }

  if (lines.length === 0) {
    return (
      <section className="pt-36 pb-24 px-4 text-center">
        <p className="text-mute mb-6">{t.cart.empty}</p>
        <Link href="/shop" className="px-7 py-3 rounded-sm bg-gold text-bg font-bold text-sm">{t.cart.emptyCta}</Link>
      </section>
    );
  }

  const inp = "w-full bg-bg2/60 border border-line focus:border-gold outline-none rounded-sm px-4 py-3 text-fg placeholder:text-mute/60 transition-colors";
  return (
    <section className="pt-32 pb-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold gold-text mb-10">{t.cart.checkoutTitle}</h1>
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-10 items-start">
          <form onSubmit={submit} noValidate className="space-y-5">
            <Field label={t.cart.name} optLabel={t.cart.optional} error={err.name}><input className={inp} value={f.name} onChange={set("name")} autoComplete="name" maxLength={80} /></Field>
            <Field label={t.cart.phone} optLabel={t.cart.optional} error={err.phone}><input className={inp} dir="ltr" inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" maxLength={30} placeholder="+93 7X XXX XXXX" /></Field>
            <Field label={t.cart.city} optLabel={t.cart.optional} error={err.city}><input className={inp} value={f.city} onChange={set("city")} autoComplete="address-level2" maxLength={60} /></Field>
            <Field label={t.cart.address} optLabel={t.cart.optional} error={err.address}><textarea className={inp} rows={3} value={f.address} onChange={set("address")} maxLength={300} /></Field>
            <Field label={t.cart.note} optLabel={t.cart.optional} error={err.note} opt><textarea className={inp} rows={2} value={f.note} onChange={set("note")} maxLength={300} /></Field>
            <div className="border border-gold/30 rounded-sm p-4 text-sm">
              <p className="font-bold mb-1">{t.cart.payment}</p>
              <p className="text-mute">{t.cart.cod}</p>
            </div>
            <p className="text-xs text-mute leading-relaxed">{t.cart.demoNote}</p>
            {srv && <p className="text-sm text-crimson" role="alert">{srv}</p>}
            <button disabled={busy} className="w-full sm:w-auto px-10 py-3.5 rounded-sm bg-crimson text-white font-bold hover:brightness-125 disabled:opacity-60 transition-all">
              {busy ? t.cart.placing : t.cart.place}
            </button>
          </form>

          <aside className="border border-gold/30 rounded-sm p-5 bg-bg2/40 lg:sticky lg:top-28">
            <h2 className="font-extrabold mb-4">{t.cart.summary}</h2>
            <ul className="divide-y divide-line/60">
              {lines.map((l) => (
                <li key={l.key} className="flex gap-3 py-3">
                  <div className="w-12 h-14 shrink-0 border border-gold/25 rounded-sm p-1"><GarmentArt kind={l.kind} color={l.color.hex} className="w-full h-full" /></div>
                  <div className="flex-1 min-w-0 text-sm">
                    <p className="font-bold line-clamp-1">{nm(l)}</p>
                    <p className="text-xs text-mute">{l.color[language]} · {l.size} · ×{l.qty}</p>
                  </div>
                  <span className="text-sm font-bold tabular-nums">{formatPrice(l.price * l.qty, language)}</span>
                </li>
              ))}
            </ul>
            <div className="flex justify-between font-extrabold text-lg pt-4 border-t border-gold/30 mt-2">
              <span>{t.cart.total}</span>
              <span className="text-goldsoft tabular-nums">{formatPrice(subtotal, language)} {t.shop.currency}</span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
