import { notFound } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { CourseCard } from "@/components/CourseCard";
export const dynamic = "force-dynamic";
const T: Record<string, [string, string]> = {
  bac: ["الباكالوريا", "دروس الفلسفة لتلاميذ السنة الثانية باكالوريا."],
  licence: ["الإجازة في الفلسفة", "دروس السداسيات من S1 إلى S6."],
  master: ["الماستر في الفلسفة", "مواد التخصص ومناهج البحث الفلسفي."],
};
const cls = "border border-navy/30 bg-white px-3 py-2";
export default async function Track({ params, searchParams: f }: { params: { track: string }; searchParams: Record<string, string | undefined> }) {
  const t = T[params.track]; if (!t) notFound();
  const track = params.track; const path = `/${track}`;
  const { db, user } = await currentUser();
  const { data: ds } = await db.from("disciplines").select("id,name_ar").eq("track", track);
  let q: any = db.from("courses").select("*,disciplines(name_ar)").eq("track", track).eq("status", "published");
  if (f.q) q = q.ilike("title_ar", `%${f.q.replace(/[%,]/g, "")}%`);
  if (f.level) q = q.eq("level", f.level);
  if (f.semester) q = q.eq("semester", f.semester);
  if (f.discipline) q = q.eq("discipline_id", f.discipline);
  const { data: courses } = await q.order("created_at", { ascending: false });
  const favs = new Set<string>(user ? ((await db.from("favorites").select("course_id").eq("user_id", user.id)).data ?? []).map((x: any) => x.course_id) : []);
  const levels = track === "licence" ? ["L1", "L2", "L3"] : track === "master" ? ["M1", "M2"] : [];
  return (
    <>
      <h1 className="font-ar text-4xl">{t[0]}</h1>
      <p className="mt-2">{t[1]}</p>
      <form className="mt-6 flex flex-wrap gap-2">
        <input name="q" defaultValue={f.q} placeholder="بحث في العناوين" className={cls} />
        {levels.length > 0 && <select name="level" defaultValue={f.level ?? ""} className={cls}><option value="">المستوى</option>{levels.map(l => <option key={l}>{l}</option>)}</select>}
        {track === "licence" && <select name="semester" defaultValue={f.semester ?? ""} className={cls}><option value="">السداسي</option>{["S1","S2","S3","S4","S5","S6"].map(s => <option key={s}>{s}</option>)}</select>}
        {!!ds?.length && <select name="discipline" defaultValue={f.discipline ?? ""} className={cls}><option value="">المادة</option>{ds.map(d => <option key={d.id} value={d.id}>{d.name_ar}</option>)}</select>}
        <button className="bg-navy px-5 text-ivory">تصفية</button>
      </form>
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {(courses ?? []).map((c: any) => <CourseCard key={c.id} c={c} fav={favs.has(c.id)} loggedIn={!!user} path={path} />)}
      </ul>
      {!courses?.length && <p className="mt-8">لا توجد دروس منشورة في هذا القسم بعد.</p>}
    </>);
}
