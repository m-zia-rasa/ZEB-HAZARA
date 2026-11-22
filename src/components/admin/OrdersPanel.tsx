"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ChevronDown, RefreshCw, Trash2 } from "lucide-react";
import { api } from "@/lib/admin";

interface Item { id: string; product_name: string; color: string; size: string; qty: number; unit_price_afn: number }
interface Order {
  id: string; code: string; customer_name: string; phone: string; city: string; address: string; note: string | null;
  status: string; total_afn: number; created_at: string; order_items: Item[];
}

const STATUS: Record<string, { label: string; cls: string }> = {
  new: { label: "جدید", cls: "border-gold text-goldsoft" },
  confirmed: { label: "تأیید شده", cls: "border-turq text-turq" },
  shipped: { label: "ارسال شده", cls: "border-fg/50 text-fg" },
  delivered: { label: "تحویل شده", cls: "border-emerald-500 text-emerald-400" },
  cancelled: { label: "لغو شده", cls: "border-crimson text-crimson" },
};
const nf = (n: number) => new Intl.NumberFormat("fa-AF").format(n);
const df = (s: string) => new Date(s).toLocaleString("fa-AF", { dateStyle: "medium", timeStyle: "short" });

export default function OrdersPanel() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    setErr("");
    try {
      setOrders(await api<Order[]>("orders?select=*,order_items(*)&order=created_at.desc&limit=200"));
    } catch {
      setErr("بارگذاری سفارش‌ها انجام نشد.");
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(id: string, status: string) {
    setOrders((os) => os && os.map((o) => (o.id === id ? { ...o, status } : o)));
    try {
      await api(`orders?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ status }), prefer: "return=minimal" });
    } catch {
      setErr("تغییر وضعیت ذخیره نشد.");
      load();
    }
  }
  async function del(id: string) {
    try {
      await api(`orders?id=eq.${id}`, { method: "DELETE", prefer: "return=minimal" });
      setOrders((os) => os && os.filter((o) => o.id !== id));
    } catch {
      setErr("حذف انجام نشد.");
    }
    setConfirmDel(null);
  }

  if (!orders) return <p className="text-mute">{err || "در حال بارگذاری…"}</p>;
  const shown = filter === "all" ? orders : orders.filter((o) => o.status === filter);
  const revenue = orders.filter((o) => o.status !== "cancelled").reduce((n, o) => n + o.total_afn, 0);
  const stats: [string, string][] = [
    ["همهٔ سفارش‌ها", nf(orders.length)],
    ["جدید", nf(orders.filter((o) => o.status === "new").length)],
    ["جمع فروش (نمونه)", `${nf(revenue)} افغانی`],
    ["تحویل شده", nf(orders.filter((o) => o.status === "delivered").length)],
  ];

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {stats.map(([a, b]) => (
          <div key={a} className="border border-gold/30 rounded-sm p-4 bg-bg2/40">
            <p className="text-xs text-mute">{a}</p>
            <p className="text-lg font-extrabold text-goldsoft mt-1">{b}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {[["all", "همه"], ...Object.entries(STATUS).map(([k, v]) => [k, v.label])].map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} className={`px-3 py-1 text-xs rounded-full border ${filter === k ? "bg-gold text-bg border-gold font-bold" : "border-line text-mute hover:text-fg"}`}>{l}</button>
        ))}
        <button onClick={load} className="me-auto text-mute hover:text-gold" aria-label="تازه‌سازی"><RefreshCw size={16} /></button>
      </div>
      {err && <p role="alert" className="text-sm text-crimson mb-3">{err}</p>}
      {shown.length === 0 && <p className="text-mute py-10 text-center">سفارشی وجود ندارد.</p>}
      <ul className="space-y-3">
        {shown.map((o) => (
          <li key={o.id} className="border border-line rounded-sm bg-bg2/30">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
              <button onClick={() => setOpen(open === o.id ? null : o.id)} className="flex items-center gap-3 text-start flex-1 min-w-[200px]" aria-expanded={open === o.id}>
                <ChevronDown size={16} className={`transition-transform ${open === o.id ? "rotate-180" : ""}`} />
                <span>
                  <span dir="ltr" className="font-extrabold tracking-widest text-goldsoft">{o.code}</span>
                  <span className="block text-xs text-mute">{o.customer_name} · {o.city} · {df(o.created_at)}</span>
                </span>
              </button>
              <span className="font-bold tabular-nums">{nf(o.total_afn)} افغانی</span>
              <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)} className={`bg-bg border rounded-sm px-2 py-1 text-xs font-bold ${STATUS[o.status]?.cls}`} aria-label="وضعیت">
                {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            {open === o.id && (
              <div className="border-t border-line/60 p-4 grid md:grid-cols-2 gap-5 text-sm">
                <div className="space-y-1.5">
                  <p><span className="text-mute">نام: </span>{o.customer_name}</p>
                  <p><span className="text-mute">تلفن: </span><span dir="ltr">{o.phone}</span></p>
                  <p><span className="text-mute">شهر: </span>{o.city}</p>
                  <p><span className="text-mute">نشانی: </span>{o.address}</p>
                  {o.note && <p><span className="text-mute">توضیحات: </span>{o.note}</p>}
                  {confirmDel === o.id ? (
                    <p className="pt-2 flex items-center gap-3 text-xs">
                      حذف این سفارش؟
                      <button onClick={() => del(o.id)} className="px-3 py-1 bg-crimson text-white rounded-sm font-bold">بله، حذف</button>
                      <button onClick={() => setConfirmDel(null)} className="text-mute hover:text-fg">انصراف</button>
                    </p>
                  ) : (
                    <button onClick={() => setConfirmDel(o.id)} className="pt-2 text-xs text-mute hover:text-crimson flex items-center gap-1"><Trash2 size={13} /> حذف سفارش</button>
                  )}
                </div>
                <ul className="divide-y divide-line/50">
                  {o.order_items.map((i) => (
                    <li key={i.id} className="flex justify-between gap-3 py-2">
                      <span>{i.product_name} <span className="text-mute text-xs">· {i.color} · {i.size} · ×{i.qty}</span></span>
                      <span className="tabular-nums">{nf(i.unit_price_afn * i.qty)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
