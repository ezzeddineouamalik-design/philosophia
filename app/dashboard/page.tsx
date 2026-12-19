import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function Dashboard() {
  const { db, user, profile } = await currentUser();
  if (!user) redirect("/login?next=/dashboard");
  const { data: favs } = await db.from("favorites").select("courses(id,title_ar,track,level)").eq("user_id", user.id);
  const { data: prog } = await db.from("progress").select("percent,courses(id,title_ar,track)").eq("user_id", user.id).order("percent", { ascending: false });
  const done = (prog ?? []).filter((p: any) => p.percent >= 100).length;
  const row = (c: any) => c && <Link href={`/lessons/${c.id}`} className="underline decoration-gold">{c.title_ar}</Link>;
  return (
    <>
      <h1 className="font-ar text-4xl">لوحتي{profile?.full_name ? `، ${profile.full_name}` : ""}</h1>
      <p className="mt-2">دروس منتهية: {done} · دروس مفضلة: {favs?.length ?? 0}</p>
      <section className="mt-8"><h2 className="font-ar text-2xl">التقدم</h2>
        <ul className="mt-3 space-y-3">{(prog ?? []).map((p: any) => (
          <li key={p.courses?.id} className="border border-navy/20 bg-white p-3">{row(p.courses)}
            <div className="mt-2 h-2 bg-navy/10"><div className="h-2 bg-gold" style={{ width: `${p.percent}%` }} /></div>
            <span className="text-sm">{p.percent}%</span></li>))}</ul>
        {!prog?.length && <p className="mt-3">لم تبدأ أي درس بعد. افتح درسًا واضغط «أنهيت الدرس» عند إتمامه.</p>}
      </section>
      <section className="mt-8"><h2 className="font-ar text-2xl">المفضلة</h2>
        <ul className="mt-3 list-disc ps-5">{(favs ?? []).map((f: any) => <li key={f.courses?.id}>{row(f.courses)}</li>)}</ul>
        {!favs?.length && <p className="mt-3">لا توجد دروس مفضلة. اضغط «أضف إلى المفضلة» في أي درس.</p>}
      </section>
    </>);
}
