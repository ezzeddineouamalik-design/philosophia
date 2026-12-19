import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
export function supabase() {
  const jar = cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => jar.getAll(),
      setAll: (cs: any[]) => { try { cs.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch {} } } });
}
