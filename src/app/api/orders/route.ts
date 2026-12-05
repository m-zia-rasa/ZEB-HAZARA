import { NextResponse, after } from "next/server";
import { sendOrderWebhook } from "@/lib/automation";
import { getProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

const URL_ = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY;

function code() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "ZH-";
  for (let i = 0; i < 6; i++)
    s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

const faDigits = "۰۱۲۳۴۵۶۷۸۹";
const arDigits = "٠١٢٣٤٥٦٧٨٩";
function normPhone(v: string) {
  return v
    .replace(/[۰-۹]/g, (d) => String(faDigits.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arDigits.indexOf(d)))
    .replace(/[\s\-()]/g, "");
}

interface InLine {
  slug?: unknown;
  color?: unknown;
  size?: unknown;
  qty?: unknown;
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }
  const str = (v: unknown, max: number) =>
    typeof v === "string" ? v.trim().slice(0, max) : "";
  const name = str(body.name, 80);
  const phone = normPhone(str(body.phone, 30));
  const city = str(body.city, 60);
  const address = str(body.address, 300);
  const note = str(body.note, 300);
  const language = ["fa", "ps", "en"].includes(body.language as string)
    ? (body.language as string)
    : "fa";

  if (name.length < 2)
    return NextResponse.json({ error: "name" }, { status: 400 });
  if (!/^\+?[0-9]{7,15}$/.test(phone))
    return NextResponse.json({ error: "phone" }, { status: 400 });
  if (city.length < 2)
    return NextResponse.json({ error: "city" }, { status: 400 });
  if (address.length < 5)
    return NextResponse.json({ error: "address" }, { status: 400 });

  const rawLines = Array.isArray(body.lines) ? (body.lines as InLine[]) : [];
  if (rawLines.length < 1 || rawLines.length > 20)
    return NextResponse.json({ error: "lines" }, { status: 400 });

  const products = await getProducts();
  const items: {
    product_slug: string;
    product_name: string;
    color: string;
    size: string;
    qty: number;
    unit_price_afn: number;
  }[] = [];
  for (const l of rawLines) {
    const p = products.find((x) => x.slug === l.slug);
    const qty = Number(l.qty);
    const c = p?.colors.find((x) => x.hex === l.color);
    if (
      !p ||
      !c ||
      p.in_stock === false ||
      typeof l.size !== "string" ||
      !p.sizes.includes(l.size) ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > 10
    ) {
      return NextResponse.json({ error: "lines" }, { status: 400 });
    }
    items.push({
      product_slug: p.slug,
      product_name: p.name_en,
      color: c.en,
      size: l.size,
      qty,
      unit_price_afn: p.price_afn,
    });
  }
  const total = items.reduce((n, i) => n + i.qty * i.unit_price_afn, 0);

  // Demo mode: no database configured, accept without saving.
  if (!URL_ || !KEY)
    return NextResponse.json({ code: code(), total, saved: false });

  const headers = {
    apikey: KEY,
    Authorization: `Bearer ${KEY}`,
    "Content-Type": "application/json",
    Prefer: "return=minimal",
  };
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const id = crypto.randomUUID();
      const orderCode = code();
      const r1 = await fetch(`${URL_}/rest/v1/orders`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          id,
          code: orderCode,
          customer_name: name,
          phone,
          city,
          address,
          note: note || null,
          total_afn: total,
          language,
        }),
      });
      if (r1.status === 409) continue; // code collision, retry
      if (!r1.ok)
        return NextResponse.json({ error: "server" }, { status: 502 });
      const r2 = await fetch(`${URL_}/rest/v1/order_items`, {
        method: "POST",
        headers,
        body: JSON.stringify(items.map((i) => ({ ...i, order_id: id }))),
      });
      if (!r2.ok)
        return NextResponse.json({ error: "server" }, { status: 502 });
      // Tell the separate AI-Automation service about the new order. This runs after the
      // answer is sent, never throws, and never changes what the customer gets back.
      try {
        after(() =>
          sendOrderWebhook({
            code: orderCode,
            total,
            city,
            language,
            name,
            phone,
            items,
          }),
        );
      } catch {
        // ignore: the order is already saved
      }
      return NextResponse.json({ code: orderCode, total, saved: true });
    }
  } catch {
    return NextResponse.json({ error: "server" }, { status: 502 });
  }
  return NextResponse.json({ error: "server" }, { status: 502 });
}
