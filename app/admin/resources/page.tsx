import { requireAdmin } from "@/lib/auth";
import { uploadResource, deleteResource } from "./actions";
export const dynamic = "force-dynamic";
const cls = "w-full border border-navy/30 bg-white px-3 py-2";
export default async function Res() {
  const { db } = await requireAdmin();
  const { data } = await db.from("resources").select("id,title,track,kind").order("created_at", { ascending: false });
  return (<>
    <h1 className="font-ar text-3xl">إدارة الملفات</h1>
    <form action={uploadResource} className="mt-6 max-w-xl space-y-3">
      <input name="title" required placeholder="العنوان" className={cls} />
      <textarea name="description" rows={2} placeholder="وصف قصير" className={cls} />
      <div className="flex gap-2">
        <select name="track" className={cls}><option value="bac">الباكالوريا</option><option value="licence">الإجازة</option><option value="master">الماستر</option></select>
        <select name="kind" className={cls}><option value="summary">ملخص</option><option value="exam">امتحان</option><option value="course">درس</option><option value="presentation">عرض</option><option value="article">مقال</option></select></div>
      <input type="file" name="file" accept="application/pdf" required className={cls} />
      <label className="flex gap-2"><input type="checkbox" name="is_premium" /> ملف متميز</label>
      <button className="bg-navy px-6 py-2 text-ivory">رفع الملف</button>
      <p className="text-sm">PDF فقط، حتى 4 ميغابايت.</p></form>
    <ul className="mt-8 divide-y divide-navy/20 border border-navy/20 bg-white">{(data ?? []).map(r => (
      <li key={r.id} className="flex items-center justify-between p-3"><span>{r.title} · {r.track} · {r.kind}</span>
        <form action={deleteResource}><input type="hidden" name="id" value={r.id} /><button className="text-red-800">حذف</button></form></li>))}</ul>
    {!data?.length && <p className="mt-4">لا توجد ملفات مرفوعة.</p>}</>);
}
