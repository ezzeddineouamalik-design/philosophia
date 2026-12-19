import { currentUser } from "@/lib/auth";
export const dynamic = "force-dynamic";
const KINDS: Record<string, string> = { summary: "ملخص", exam: "امتحان", course: "درس", presentation: "عرض", article: "مقال" };
const TRACKS: Record<string, string> = { bac: "الباكالوريا", licence: "الإجازة", master: "الماستر" };
const cls = "border border-navy/30 bg-white px-3 py-2";
export default async function Library({ searchParams: f }: { searchParams: Record<string, string | undefined> }) {
  const { db } = await currentUser();
  let q: any = db.from("resources").select("id,title,kind,track,description,is_premium").not("file_path", "is", null);
  if (f.q) q = q.ilike("title", `%${f.q.replace(/[%,]/g, "")}%`);
  if (f.track) q = q.eq("track", f.track);
  if (f.kind) q = q.eq("kind", f.kind);
  const { data } = await q.order("created_at", { ascending: false });
  return (<>
    <h1 className="font-ar text-4xl">مكتبة الملفات</h1>
    <form className="mt-6 flex flex-wrap gap-2">
      <input name="q" defaultValue={f.q} placeholder="بحث في العناوين" className={cls} />
      <select name="track" defaultValue={f.track ?? ""} className={cls}><option value="">المسار</option>{Object.entries(TRACKS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      <select name="kind" defaultValue={f.kind ?? ""} className={cls}><option value="">النوع</option>{Object.entries(KINDS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      <button className="bg-navy px-5 text-ivory">تصفية</button></form>
    <ul className="mt-8 grid gap-4 md:grid-cols-2">{(data ?? []).map((r: any) => (
      <li key={r.id} className="border border-gold/60 bg-white p-5"><h2 className="font-ar text-xl">{r.title}</h2>
        <p className="text-sm text-navy/70">{[TRACKS[r.track], KINDS[r.kind]].filter(Boolean).join(" – ")}{r.is_premium && " – متميز"}</p>
        {r.description && <p className="mt-2">{r.description}</p>}
        <a href={`/library/download/${r.id}`} className="mt-3 inline-block underline">تحميل PDF</a></li>))}</ul>
    {!data?.length && <p className="mt-8">لا توجد ملفات مطابقة بعد.</p>}</>);
}
