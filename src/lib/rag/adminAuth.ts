/** Confirms the bearer token belongs to a shop admin (same check as /api/revalidate). */
export async function requireAdmin(req: Request): Promise<{ auth: string } | null> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  const auth = req.headers.get("authorization");
  if (!url || !key || !auth) return null;
  try {
    const r = await fetch(`${url}/rest/v1/rpc/is_admin`, { method: "POST", headers: { apikey: key, Authorization: auth, "Content-Type": "application/json" }, body: "{}" });
    if (!r.ok || (await r.json()) !== true) return null;
    return { auth };
  } catch {
    return null;
  }
}
