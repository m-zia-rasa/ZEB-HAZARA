import { createHmac } from "node:crypto";

// Sends a signed "order.created" webhook to the separate AI-Automation service.
// Rules: it never throws, never waits longer than 3 seconds, and does nothing when the
// two environment variables are not set. A broken automation must never break an order.

export interface AutomationOrder {
  code: string;
  total: number;
  city: string;
  language: string;
  name: string;
  phone: string;
  items: {
    product_name: string;
    color: string;
    size: string;
    qty: number;
    unit_price_afn: number;
  }[];
}

/** 0799123456 -> 0799•••456. Only a masked number leaves the shop. */
export function maskPhone(phone: string): string {
  return phone.length >= 8 ? `${phone.slice(0, 4)}•••${phone.slice(-3)}` : "•••";
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0]?.slice(0, 30) ?? "";
}

/** The full address and the full phone number are deliberately NOT included. */
export function buildOrderEvent(order: AutomationOrder) {
  return {
    event_id: order.code,
    type: "order.created",
    data: {
      code: order.code,
      total_afn: order.total,
      city: order.city,
      language: order.language,
      customer: { first_name: firstName(order.name), phone_masked: maskPhone(order.phone) },
      items: order.items.map((i) => ({
        product: i.product_name,
        color: i.color,
        size: i.size,
        qty: i.qty,
        unit_price_afn: i.unit_price_afn,
      })),
    },
  };
}

export function signWebhook(secret: string, timestamp: string, body: string): string {
  return `v1=${createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex")}`;
}

export async function sendOrderWebhook(order: AutomationOrder, fetchImpl: typeof fetch = fetch): Promise<void> {
  try {
    const url = process.env.AUTOMATION_WEBHOOK_URL;
    const secret = process.env.AUTOMATION_WEBHOOK_SECRET;
    if (!url || !secret) return;
    if (!url.startsWith("https://") && !url.startsWith("http://localhost")) return;

    const body = JSON.stringify(buildOrderEvent(order));
    const timestamp = String(Math.floor(Date.now() / 1000));
    const response = await fetchImpl(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-rasa-timestamp": timestamp,
        "x-rasa-signature": signWebhook(secret, timestamp, body),
      },
      body,
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    });
    if (!response.ok) console.warn(`automation webhook answered ${response.status}`);
  } catch (error) {
    console.warn("automation webhook failed:", error instanceof Error ? error.name : "error");
  }
}
