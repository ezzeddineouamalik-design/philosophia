"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

export async function saveCourse(fd: FormData) {
  const { db } = await requireAdmin();
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  const row = {
    track: s("track"), level: s("level") || null, semester: s("semester") || null,
    discipline_id: s("discipline_id") ? Number(s("discipline_id")) : null,
    course_type: s("course_type"), title_ar: s("title_ar"), summary_ar: s("summary_ar") || null,
    university: s("university") || null, is_premium: fd.get("is_premium") === "on", status: s("status"),
    body: { intro: s("intro"), objectives: s("objectives"), axes: s("axes"), concepts: s("concepts"), texts: s("texts"), summary: s("summary") },
  };
  const id = s("id");
  const { error } = id ? await db.from("courses").update(row).eq("id", id) : await db.from("courses").insert(row);
  if (error) throw new Error(error.message);
  revalidatePath("/admin"); revalidatePath("/university");
  redirect("/admin");
}
export async function setStatus(fd: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("courses").update({ status: String(fd.get("status")) }).eq("id", String(fd.get("id")));
  if (error) throw new Error(error.message);
  revalidatePath("/admin"); revalidatePath("/university");
}
export async function deleteCourse(fd: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("courses").delete().eq("id", String(fd.get("id")));
  if (error) throw new Error(error.message);
  revalidatePath("/admin"); revalidatePath("/university");
}
