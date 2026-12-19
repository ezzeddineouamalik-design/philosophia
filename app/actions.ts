"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/auth";

async function need(path: string) {
  const r = await currentUser();
  if (!r.user) redirect(`/login?next=${encodeURIComponent(path)}`);
  return r as typeof r & { user: NonNullable<typeof r.user> };
}
const safe = (p: FormDataEntryValue | null) => { const s = String(p ?? "/"); return s.startsWith("/") && !s.startsWith("//") ? s : "/"; };

export async function toggleFavorite(fd: FormData) {
  const path = safe(fd.get("path")); const { db, user } = await need(path);
  const course_id = String(fd.get("course_id"));
  const { data } = await db.from("favorites").select("course_id").eq("user_id", user.id).eq("course_id", course_id).maybeSingle();
  const { error } = data
    ? await db.from("favorites").delete().eq("user_id", user.id).eq("course_id", course_id)
    : await db.from("favorites").insert({ user_id: user.id, course_id });
  if (error) throw new Error(error.message);
  revalidatePath(path); revalidatePath("/dashboard");
}
export async function setProgress(fd: FormData) {
  const path = safe(fd.get("path")); const { db, user } = await need(path);
  const percent = Math.max(0, Math.min(100, Number(fd.get("percent")) || 0));
  const { error } = await db.from("progress").upsert({ user_id: user.id, course_id: String(fd.get("course_id")), percent });
  if (error) throw new Error(error.message);
  revalidatePath(path); revalidatePath("/dashboard");
}
