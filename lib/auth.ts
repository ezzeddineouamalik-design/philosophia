import { redirect } from "next/navigation";
import { supabase } from "./supabase";

export async function currentUser() {
  const db = supabase();

  const {
    data: { user },
  } = await db.auth.getUser();

  if (!user) {
    return { db, user: null, profile: null };
  }

  const { data: profile } = await db
    .from("profiles")
    .select("role, plan, full_name")
    .eq("id", user.id)
    .single();

  return { db, user, profile };
}

export async function requireAdmin() {
  const r = await currentUser();

  if (!r.user) {
    redirect("/login?next=/admin");
  }

  if (r.profile?.role !== "admin") {
    redirect("/");
  }

  return r;
}