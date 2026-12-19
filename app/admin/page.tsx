import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { setStatus, deleteCourse } from "./actions";
export const dynamic = "force-dynamic";
export default async function Admin() {
  const { db } = await requireAdmin();
  const { data: courses } = await db.from("courses").select("id,title_ar,track,level,semester,status,is_premium").order("created_at", { ascending: false });
  const { count } = await db.from("profiles").select("id", { count: "exact", head: true });
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-ar text-3xl">لوحة الإدارة</h1>
        <Link href="/admin/resources" className="underline">إدارة الملفات</Link>
        <Link href="/admin/courses/new" className="bg-navy px-4 py-2 text-ivory">درس جديد</Link>
      </div>
      <p className="mt-2 text-sm">عدد الدروس: {courses?.length ?? 0} · عدد المستخدمين: {count ?? 0}</p>
      <ul className="mt-6 divide-y divide-navy/20 border border-navy/20 bg-white">
        {(courses ?? []).map(c => (
          <li key={c.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <b>{c.title_ar}</b>
              <div className="text-sm text-navy/70">{[c.track, c.level, c.semester].filter(Boolean).join(" – ")} · {c.status === "published" ? "منشور" : "مسودة"}{c.is_premium && " · متميز"}</div>
            </div>
            <Link href={`/lessons/${c.id}`} className="underline">معاينة</Link>
            <Link href={`/admin/courses/${c.id}`} className="underline">تعديل</Link>
            <form action={setStatus}>
              <input type="hidden" name="id" value={c.id} />
              <input type="hidden" name="status" value={c.status === "published" ? "draft" : "published"} />
              <button className="border border-gold px-3 py-1">{c.status === "published" ? "إلغاء النشر" : "نشر"}</button>
            </form>
            <details><summary className="cursor-pointer text-red-800">حذف</summary>
              <form action={deleteCourse}><input type="hidden" name="id" value={c.id} />
                <button className="mt-1 bg-red-800 px-3 py-1 text-white">تأكيد الحذف النهائي</button></form></details>
          </li>))}
      </ul>
      {!courses?.length && <p className="mt-6">لا توجد دروس بعد. اضغط «درس جديد» لإضافة أول درس.</p>}
    </>);
}
