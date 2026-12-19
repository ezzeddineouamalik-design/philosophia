import { requireAdmin } from "@/lib/auth";
import { saveCourse } from "../../actions";
export const dynamic = "force-dynamic";
const cls = "w-full border border-navy/30 bg-white px-3 py-2";
export default async function Edit({ params }: { params: { id: string } }) {
  const { db } = await requireAdmin();
  const { data: ds } = await db.from("disciplines").select("id,name_ar,track");
  const c: any = params.id === "new" ? null : (await db.from("courses").select("*").eq("id", params.id).single()).data;
  const b = c?.body ?? {};
  const Area = ({ n, l }: { n: string; l: string }) => (
    <label className="block">{l}<textarea name={n} defaultValue={b[n] ?? ""} rows={5} className={cls} /></label>);
  return (
    <form action={saveCourse} className="mx-auto max-w-3xl space-y-4">
      <h1 className="font-ar text-3xl">{c ? "تعديل الدرس" : "درس جديد"}</h1>
      <input type="hidden" name="id" value={c?.id ?? ""} />
      <label className="block">العنوان<input name="title_ar" required defaultValue={c?.title_ar} className={cls} /></label>
      <label className="block">ملخص قصير<textarea name="summary_ar" defaultValue={c?.summary_ar ?? ""} rows={2} className={cls} /></label>
      <div className="grid gap-3 md:grid-cols-3">
        <label>المسار<select name="track" defaultValue={c?.track ?? "bac"} className={cls}>
          <option value="bac">الباكالوريا</option><option value="licence">الإجازة</option><option value="master">الماستر</option></select></label>
        <label>المستوى<select name="level" defaultValue={c?.level ?? ""} className={cls}><option value="">—</option>
          {["L1","L2","L3","M1","M2"].map(x => <option key={x}>{x}</option>)}</select></label>
        <label>السداسي<select name="semester" defaultValue={c?.semester ?? ""} className={cls}><option value="">—</option>
          {["S1","S2","S3","S4","S5","S6"].map(x => <option key={x}>{x}</option>)}</select></label>
        <label>المادة<select name="discipline_id" defaultValue={c?.discipline_id ?? ""} className={cls}><option value="">—</option>
          {(ds ?? []).map(d => <option key={d.id} value={d.id}>{d.name_ar}</option>)}</select></label>
        <label>النوع<select name="course_type" defaultValue={c?.course_type ?? "lecture"} className={cls}>
          <option value="lecture">محاضرة</option><option value="seminar">ندوة</option><option value="td">أشغال موجهة</option>
          <option value="text_analysis">تحليل نص</option><option value="exam">امتحان</option></select></label>
        <label>الجامعة (اختياري)<input name="university" defaultValue={c?.university ?? ""} className={cls} /></label>
      </div>
      <Area n="intro" l="تقديم عام" /><Area n="objectives" l="أهداف التعلم" /><Area n="axes" l="المحاور الأساسية" />
      <Area n="concepts" l="المفاهيم" /><Area n="texts" l="النصوص والتحليل" /><Area n="summary" l="الملخص" />
      <p className="text-sm">افصل الفقرات بسطر فارغ. لا تُدخل مراجع أو اقتباسات لم تتحقق منها.</p>
      <label className="flex items-center gap-2"><input type="checkbox" name="is_premium" defaultChecked={c?.is_premium} /> محتوى متميز</label>
      <label className="block">الحالة<select name="status" defaultValue={c?.status ?? "draft"} className={cls}>
        <option value="draft">مسودة</option><option value="published">منشور</option></select></label>
      <button className="bg-navy px-6 py-2 text-ivory">حفظ</button>
    </form>);
}
