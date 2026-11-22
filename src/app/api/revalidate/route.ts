import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

/** Clears the cached catalogue. Only a signed-in shop admin may call it. */
export async function POST(req: Request) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  const auth = req.headers.get("authorization");
  if (!url || !key || !auth) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    const r = await fetch(`${url}/rest/v1/rpc/is_admin`, { method: "POST", headers: { apikey: key, Authorization: auth, "Content-Type": "application/json" }, body: "{}" });
    if (!r.ok || (await r.json()) !== true) return NextResponse.json({ ok: false }, { status: 403 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
