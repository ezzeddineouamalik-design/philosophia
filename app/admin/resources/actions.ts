"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
export async function uploadResource(fd: FormData) {
  const { db } = await requireAdmin();
  const file = fd.get("file") as File;
  if (!file?.size || file.type !== "application/pdf") throw new Error("اختر ملف PDF.");
  if (file.size > 4 * 1024 * 1024) throw new Error("الحد الأقصى 4 ميغابايت.");
  const path = `${crypto.randomUUID()}.pdf`;
  const up = await db.storage.from("resources").upload(path, file, { contentType: "application/pdf" });
  if (up.error) throw new Error(up.error.message);
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  const { error } = await db.from("resources").insert({ title: s("title"), kind: s("kind"), track: s("track"), description: s("description") || null,
    is_premium: fd.get("is_premium") === "on", file_path: path });
  if (error) { await db.storage.from("resources").remove([path]); throw new Error(error.message); }
  revalidatePath("/library"); revalidatePath("/admin/resources");
}
export async function deleteResource(fd: FormData) {
  const { db } = await requireAdmin();
  const id = String(fd.get("id"));
  const { data: r } = await db.from("resources").select("file_path").eq("id", id).single();
  if (r?.file_path) await db.storage.from("resources").remove([r.file_path]);
  await db.from("resources").delete().eq("id", id);
  revalidatePath("/library"); revalidatePath("/admin/resources");
}
