import Link from "next/link";
import { supabase } from "@/lib/supabase";
export const dynamic = "force-dynamic";
type P = { searchParams: Record<string, string | undefined> };
const LEVELS = ["L1","L2","L3","M1","M2"], SEMS = ["S1","S2","S3","S4","S5","S6"];
const TYPES: Record<string,string> = { lecture:"محاضرة", seminar:"ندوة", td:"أشغال موجهة", text_analysis:"تحليل نص", exam:"امتحان" };

export default async function University({ searchParams: f }: P) {
  const db = supabase();
  const { data: disciplines } = await db.from("disciplines").select("id,name_ar").in("track", ["licence","master"]);
  const { data: philosophers } = await db.from("philosophers").select("id,name_ar");
  const { data: topics } = await db.from("topics").select("id,name_ar");

  let sel = "id,title_ar,summary_ar,level,semester,course_type,is_premium,disciplines(name_ar)";
  if (f.philosopher) sel += ",course_philosophers!inner(philosopher_id)";
  if (f.topic) sel += ",course_topics!inner(topic_id)";
  let q: any = db.from("courses").select(sel).in("track", ["licence","master"]).eq("status","published");
  if (f.level) q = q.eq("level", f.level);
  if (f.semester) q = q.eq("semester", f.semester);
  if (f.discipline) q = q.eq("discipline_id", f.discipline);
  if (f.type) q = q.eq("course_type", f.type);
  if (f.philosopher) q = q.eq("course_philosophers.philosopher_id", f.philosopher);
  if (f.topic) q = q.eq("course_topics.topic_id", f.topic);
  if (f.q) q = q.ilike("title_ar", `%${f.q.replace(/[%,]/g, "")}%`);
  const { data: courses } = await q.order("created_at", { ascending: false });

  const Sel = ({ name, opts }: { name: string; opts: [string, string][] }) => (
    <select name={name} defaultValue={f[name] ?? ""} className="border border-navy/30 bg-white px-3 py-2">
      <option value="">{{level:"المستوى",semester:"السداسي",discipline:"المادة",philosopher:"الفيلسوف",topic:"الموضوع",type:"نوع الدرس"}[name]}</option>
      {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>);

  return (
    <>
      <h1 className="font-ar text-4xl">الفلسفة الجامعية</h1>
      <p className="mt-2 max-w-2xl">دروس الإجازة والماستر. يختلف التوزيع بين الجامعات المغربية، لذلك يُدخل المشرف المحتوى حسب كل مؤسسة.</p>
      <form className="mt-6 flex flex-wrap gap-2">
        <input name="q" defaultValue={f.q} placeholder="بحث في العناوين" className="border border-navy/30 bg-white px-3 py-2" />
        <Sel name="level" opts={LEVELS.map(l => [l, l])} />
        <Sel name="semester" opts={SEMS.map(s => [s, s])} />
        <Sel name="discipline" opts={(disciplines ?? []).map(d => [String(d.id), d.name_ar])} />
        <Sel name="philosopher" opts={(philosophers ?? []).map(d => [String(d.id), d.name_ar])} />
        <Sel name="topic" opts={(topics ?? []).map(d => [String(d.id), d.name_ar])} />
        <Sel name="type" opts={Object.entries(TYPES)} />
        <button className="bg-navy px-5 text-ivory">تصفية</button>
      </form>
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {(courses ?? []).map((c: any) => (
          <li key={c.id} className="border border-gold/60 bg-white p-5">
            <h2 className="font-ar text-xl"><Link href={`/lessons/${c.id}`} className="underline decoration-gold">{c.title_ar}</Link></h2>
            <p className="text-sm text-navy/70">{[c.level, c.semester, c.disciplines?.name_ar, TYPES[c.course_type]].filter(Boolean).join(" – ")}</p>
            <p className="mt-2">{c.summary_ar}</p>
            {c.is_premium && <span className="mt-2 inline-block border border-gold px-2 text-sm">متميز</span>}
          </li>))}
      </ul>
      {!courses?.length && <p className="mt-8">لا توجد دروس مطابقة بعد. أضف دروسًا من لوحة الإدارة أو غيّر عوامل التصفية.</p>}
    </>);
}
