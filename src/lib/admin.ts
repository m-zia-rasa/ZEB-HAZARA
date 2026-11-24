"use client";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
const SK = "zeb-admin";

interface Session { access_token: string; refresh_token: string; expires_at: number }

function load(): Session | null {
  try {
    const r = localStorage.getItem(SK);
    return r ? JSON.parse(r) : null;
  } catch {
    return null;
  }
}
function save(s: Session | null) {
  try {
    if (s) localStorage.setItem(SK, JSON.stringify(s));
    else localStorage.removeItem(SK);
  } catch {}
}
function toSession(d: { access_token: string; refresh_token: string; expires_at?: number; expires_in?: number }): Session {
  return { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: d.expires_at ?? Math.floor(Date.now() / 1000) + (d.expires_in ?? 3600) };
}

export const hasSession = () => !!load();

export async function login(email: string, password: string) {
  const r = await fetch(`${URL_}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!r.ok) throw new Error("login");
  save(toSession(await r.json()));
}

export function logout() {
  save(null);
}

async function token(force = false): Promise<string> {
  const s = load();
  if (!s) throw new Error("nosession");
  if (!force && s.expires_at - 60 > Date.now() / 1000) return s.access_token;
  const r = await fetch(`${URL_}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: { apikey: KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: s.refresh_token }),
  });
  if (!r.ok) {
    save(null);
    throw new Error("nosession");
  }
  const n = toSession(await r.json());
  save(n);
  return n.access_token;
}

/** REST call against PostgREST as the signed-in admin. */
export async function api<T = unknown>(path: string, init: RequestInit & { prefer?: string } = {}): Promise<T> {
  const go = async (t: string) =>
    fetch(`${URL_}/rest/v1/${path}`, {
      ...init,
      headers: { apikey: KEY, Authorization: `Bearer ${t}`, "Content-Type": "application/json", Prefer: init.prefer ?? "return=representation", ...(init.headers || {}) },
    });
  let r = await go(await token());
  if (r.status === 401) r = await go(await token(true));
  if (!r.ok) throw new Error(`api ${r.status}`);
  const text = await r.text();
  return (text ? JSON.parse(text) : null) as T;
}

export async function isAdmin(): Promise<boolean> {
  try {
    return (await api<boolean>("rpc/is_admin", { method: "POST", body: "{}" })) === true;
  } catch {
    return false;
  }
}

export async function uploadImage(file: File): Promise<string> {
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const go = async (t: string) =>
    fetch(`${URL_}/storage/v1/object/product-images/${name}`, { method: "POST", headers: { apikey: KEY, Authorization: `Bearer ${t}`, "Content-Type": file.type }, body: file });
  let r = await go(await token());
  if (r.status === 401) r = await go(await token(true));
  if (!r.ok) throw new Error("upload");
  return `${URL_}/storage/v1/object/public/product-images/${name}`;
}

/** Ask the site to refresh its cached catalogue so changes show at once. */
export async function refreshSite() {
  try {
    await fetch("/api/revalidate", { method: "POST", headers: { Authorization: `Bearer ${await token()}` } });
  } catch {}
}

/** Calls one of the site's own admin-only API routes with the admin's token. */
export async function adminFetch(path: string, body?: unknown): Promise<{ ok: boolean; [k: string]: unknown }> {
  const go = async (t: string) =>
    fetch(path, { method: "POST", headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
  let r = await go(await token());
  if (r.status === 401) r = await go(await token(true));
  return r.json().catch(() => ({ ok: false, error: `HTTP ${r.status}` }));
}
