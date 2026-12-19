"use server";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
const KEYS = ["problematic","question","thesis","concepts","arguments","analysis","discussion","synthesis"];
export async function saveAnalysis(fd: FormData) {
  const { db, user } = await currentUser();
  if (!user) redirect("/login?next=/analysis");
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  const row = { user_id: user.id, title: s("title") || "تحليل بدون عنوان", text: s("text"), updated_at: new Date().toISOString(),
    data: Object.fromEntries(KEYS.map(k => [k, s(k)])) };
  const id = s("id");
  const r = id ? await db.from("analyses").update(row).eq("id", id).eq("user_id", user.id).select("id").single()
               : await db.from("analyses").insert(row).select("id").single();
  if (r.error) throw new Error(r.error.message);
  redirect(`/analysis?id=${r.data.id}`);
}
export async function deleteAnalysis(fd: FormData) {
  const { db, user } = await currentUser();
  if (!user) redirect("/login?next=/analysis");
  await db.from("analyses").delete().eq("id", String(fd.get("id"))).eq("user_id", user.id);
  redirect("/analysis");
}
