"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bot, LogOut, Package, ShoppingBag } from "lucide-react";
import { hasSession, isAdmin, login, logout } from "@/lib/admin";
import OrdersPanel from "./OrdersPanel";
import ProductsPanel from "./ProductsPanel";
import ChatbotPanel from "./ChatbotPanel";
import { inputCls } from "./styles";

export default function AdminClient() {
  const [state, setState] = useState<"loading" | "out" | "in">("loading");
  const [tab, setTab] = useState<"orders" | "products" | "chatbot">("orders");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const check = useCallback(async () => {
    if (!hasSession()) return setState("out");
    setState((await isAdmin()) ? "in" : "out");
  }, []);
  useEffect(() => {
    check();
  }, [check]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      await login(email.trim(), pw);
      if (await isAdmin()) setState("in");
      else {
        logout();
        setErr("این حساب دسترسی مدیر ندارد.");
      }
    } catch {
      setErr("ایمیل یا گذرواژه درست نیست.");
    }
    setBusy(false);
  }

  if (state === "loading") return <div dir="rtl" className="min-h-screen" />;

  if (state === "out")
    return (
      <main dir="rtl" className="min-h-screen flex items-center justify-center px-4">
        <form onSubmit={submit} className="w-full max-w-sm border border-gold/40 rounded-sm p-7 bg-bg2/50 space-y-4">
          <div className="text-center mb-2">
            <h1 className="text-2xl font-extrabold gold-text">زیب هزارگی</h1>
            <p className="text-sm text-mute mt-1">ورود به پنل مدیریت</p>
          </div>
          <label className="block text-sm font-bold">
            ایمیل
            <input className={`${inputCls} mt-1.5`} dir="ltr" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="block text-sm font-bold">
            گذرواژه
            <input className={`${inputCls} mt-1.5`} dir="ltr" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} required />
          </label>
          {err && <p role="alert" className="text-sm text-crimson">{err}</p>}
          <button disabled={busy} className="w-full py-3 rounded-sm bg-gold text-bg font-bold text-sm disabled:opacity-60">
            {busy ? "در حال ورود…" : "ورود"}
          </button>
          <Link href="/" className="block text-center text-xs text-mute hover:text-gold">بازگشت به فروشگاه</Link>
        </form>
      </main>
    );

  return (
    <div dir="rtl" className="min-h-screen">
      <header className="sticky top-0 z-30 bg-bg/90 backdrop-blur border-b border-gold/30">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-3">
          <span className="font-extrabold gold-text">پنل مدیریت</span>
          <nav className="flex gap-1 me-auto ms-4">
            {([["orders", "سفارش‌ها", ShoppingBag], ["products", "محصولات", Package], ["chatbot", "چت‌بات", Bot]] as const).map(([k, label, Icon]) => (
              <button key={k} onClick={() => setTab(k)} className={`px-4 py-1.5 rounded-sm text-sm font-bold flex items-center gap-2 ${tab === k ? "bg-gold text-bg" : "text-mute hover:text-fg"}`}>
                <Icon size={15} /> {label}
              </button>
            ))}
          </nav>
          <Link href="/" className="text-xs text-mute hover:text-gold">مشاهدهٔ فروشگاه</Link>
          <button onClick={() => { logout(); setState("out"); }} className="text-mute hover:text-crimson" aria-label="خروج" title="خروج">
            <LogOut size={18} />
          </button>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-8">{tab === "orders" ? <OrdersPanel /> : tab === "products" ? <ProductsPanel /> : <ChatbotPanel />}</main>
    </div>
  );
}
