import Link from "next/link";
import { notFound } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { toggleFavorite, setProgress } from "@/app/actions";
export const dynamic = "force-dynamic";
const SECTIONS: [string, string][] = [["intro","تقديم عام"],["objectives","أهداف التعلم"],["axes","المحاور الأساسية"],["concepts","المفاهيم"],["texts","النصوص والتحليل"],["summary","الملخص"]];
export default async function Lesson({ params }: { params: { id: string } }) {
  const { db, user, profile } = await currentUser();
  const { data: c }: any = await db.from("courses").select("*,disciplines(name_ar)").eq("id", params.id).maybeSingle();
  if (!c) notFound();
  const { data: refs } = await db.from("bibliography").select("citation").eq("course_id", c.id).eq("verified", true);
  const fav = user ? !!(await db.from("favorites").select("course_id").eq("user_id", user.id).eq("course_id", params.id).maybeSingle()).data : false;
  const pr = user ? (await db.from("progress").select("percent").eq("user_id", user.id).eq("course_id", params.id).maybeSingle()).data : null;
  const done = (pr?.percent ?? 0) >= 100; const here = `/lessons/${params.id}`;
  const locked = c.is_premium && profile?.role !== "admin" && profile?.plan !== "premium";
  return (
    <article className="mx-auto max-w-2xl">
      <p className="text-sm text-navy/70">{[c.level, c.semester, c.disciplines?.name_ar, c.university].filter(Boolean).join(" – ")}{c.status === "draft" && " · مسودة"}</p>
      <h1 className="mt-2 font-ar text-4xl leading-snug">{c.title_ar}</h1>
      {c.summary_ar && <p className="mt-4 text-lg text-navy/80">{c.summary_ar}</p>}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {user ? (<>
          <form action={toggleFavorite}><input type="hidden" name="course_id" value={c.id} /><input type="hidden" name="path" value={here} />
            <button className="border border-gold px-3 py-1">{fav ? "إزالة من المفضلة" : "أضف إلى المفضلة"}</button></form>
          <form action={setProgress}><input type="hidden" name="course_id" value={c.id} /><input type="hidden" name="path" value={here} />
            <input type="hidden" name="percent" value={done ? 0 : 100} />
            <button className="border border-gold px-3 py-1">{done ? "إعادة الدرس" : "أنهيت الدرس"}</button></form>
        </>) : <Link href={`/login?next=${here}`} className="underline">سجّل الدخول لحفظ الدرس ومتابعة تقدمك</Link>}
      </div>
      {locked ? <p className="mt-8 border border-gold p-4">هذا الدرس للمشتركين. الاشتراك غير متاح بعد.</p> :
        SECTIONS.filter(([k]) => c.body?.[k]).map(([k, label]) => (
          <section key={k} className="mt-10">
            <h2 className="border-b border-gold/60 pb-1 font-ar text-2xl">{label}</h2>
            {String(c.body[k]).split(/\n\s*\n/).map((p, i) => <p key={i} className="mt-4 font-ar text-xl leading-loose">{p}</p>)}
          </section>))}
      {!locked && !!refs?.length && <section className="mt-10"><h2 className="border-b border-gold/60 pb-1 font-ar text-2xl">المراجع</h2>
        <ul className="mt-3 list-disc ps-5">{refs.map((r, i) => <li key={i}>{r.citation}</li>)}</ul></section>}
      <Link href="/university" className="mt-12 inline-block underline">العودة إلى الدروس</Link>
    </article>);
}
