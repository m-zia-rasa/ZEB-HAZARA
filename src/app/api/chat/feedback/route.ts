import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Thumbs up/down for an answer (only within an hour of the answer, enforced in the database). */
export async function POST(req: Request) {
  const { id, value } = (await req.json().catch(() => ({}))) as { id?: number; value?: number };
  if (!Number.isInteger(id) || (value !== 1 && value !== -1)) return NextResponse.json({ ok: false }, { status: 400 });
  const key = process.env.SUPABASE_PUBLISHABLE_KEY!;
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/chat_feedback`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_id: id, p_val: value }),
  }).catch(() => null);
  return NextResponse.json({ ok: !!r?.ok });
}
