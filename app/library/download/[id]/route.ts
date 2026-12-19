import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
export async function GET(_: Request, { params }: { params: { id: string } }) {
  const db = supabase();
  const { data: r } = await db.from("resources").select("file_path").eq("id", params.id).maybeSingle();
  if (!r?.file_path) return new NextResponse("الملف غير موجود أو مخصص للمشتركين.", { status: 404 });
  const { data, error } = await db.storage.from("resources").createSignedUrl(r.file_path, 60, { download: true });
  if (error || !data) return new NextResponse("تعذر إنشاء رابط التحميل.", { status: 500 });
  return NextResponse.redirect(data.signedUrl);
}
