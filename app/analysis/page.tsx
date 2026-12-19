import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { saveAnalysis, deleteAnalysis } from "./actions";
import Feedback from "./Feedback";
export const dynamic = "force-dynamic";
const F: [string, string, string][] = [
  ["problematic", "الإشكال", "ما المشكلة التي ينطلق منها النص؟ ما التوتر أو التعارض الذي يعالجه؟"],
  ["question", "السؤال المركزي", "صُغ الإشكال في سؤال واحد دقيق."],
  ["thesis", "الأطروحة", "ما الموقف الذي يدافع عنه صاحب النص؟ صغه بأسلوبك دون نسخ."],
  ["concepts", "المفاهيم والعلاقات", "استخرج المفاهيم المفاتيح وحدد العلاقة بينها: تضاد أو تلازم أو سببية."],
  ["arguments", "الحجاج", "كيف يدعم الكاتب أطروحته؟ حدد الحجج والأمثلة ونوع الاستدلال."],
  ["analysis", "التحليل", "اشرح الأطروحة وحججها بربط الأفكار بعضها ببعض."],
  ["discussion", "المناقشة", "ما قيمة الأطروحة وحدودها؟ ما الاعتراضات الممكنة ومواقف الفلاسفة الآخرين؟"],
  ["synthesis", "التركيب", "خلاصة جوابك عن السؤال المركزي."]];
const cls = "w-full border border-navy/30 bg-white px-3 py-2";
export default async function Analysis({ searchParams }: { searchParams: { id?: string } }) {
  const { db, user } = await currentUser();
  if (!user) redirect("/login?next=/analysis");
  const { data: list } = await db.from("analyses").select("id,title").eq("user_id", user.id).order("updated_at", { ascending: false });
  const a: any = searchParams.id ? (await db.from("analyses").select("*").eq("id", searchParams.id).eq("user_id", user.id).maybeSingle()).data : null;
  const d = a?.data ?? {};
  const summary = a ? "العنوان: " + a.title + "\nالنص:\n" + a.text + "\n\n" + F.filter(([k]) => d[k]).map(([k, l]) => l + ": " + d[k]).join("\n") : "";
  return (
    <div className="grid gap-8 md:grid-cols-[1fr_16rem]">
      <form action={saveAnalysis} className="space-y-4 md:order-1">
        <h1 className="font-ar text-4xl">فضاء تحليل النصوص</h1>
        <p>انسخ النص، ثم أجب عن كل مرحلة بأسلوبك. الإرشادات تحت كل عنوان منهجية عامة للتحليل.</p>
        <input type="hidden" name="id" value={a?.id ?? ""} />
        <label className="block">عنوان التحليل<input name="title" defaultValue={a?.title} className={cls} /></label>
        <label className="block">النص الفلسفي<textarea name="text" rows={8} defaultValue={a?.text ?? ""} className={cls + " font-ar text-lg"} /></label>
        {F.map(([k, l, h]) => <label key={k} className="block"><b>{l}</b><span className="block text-sm text-navy/70">{h}</span>
          <textarea name={k} rows={4} defaultValue={d[k] ?? ""} className={cls} /></label>)}
        <button className="bg-navy px-6 py-2 text-ivory">حفظ التحليل</button>
        {a && <Feedback analysis={summary} />}
      </form>
      <aside className="md:order-2"><h2 className="font-ar text-2xl">تحليلاتي</h2>
        <Link href="/analysis" className="underline">تحليل جديد</Link>
        <ul className="mt-3 space-y-2">{(list ?? []).map(x => <li key={x.id} className="flex items-center justify-between gap-2">
          <Link href={`/analysis?id=${x.id}`} className="underline decoration-gold">{x.title}</Link>
          <form action={deleteAnalysis}><input type="hidden" name="id" value={x.id} /><button className="text-sm text-red-800">حذف</button></form></li>)}</ul>
        {!list?.length && <p className="mt-3 text-sm">لا توجد تحليلات محفوظة.</p>}</aside>
    </div>);
}
