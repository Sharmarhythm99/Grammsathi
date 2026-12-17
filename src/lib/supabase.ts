import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!, anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
export function serverClient() {
  const c = cookies();
  return createServerClient(url, anon, { cookies: { getAll: () => c.getAll(), setAll: (l) => { try { l.forEach(({ name, value, options }) => c.set(name, value, options)); } catch {} } } });
}
export const adminClient = () => createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!); // server only
export async function requireAdmin() {
  const sb = serverClient(); const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data } = await sb.from("user_roles").select("role").eq("user_id", user.id).maybeSingle();
  return data?.role === "admin" ? user : null;
}
