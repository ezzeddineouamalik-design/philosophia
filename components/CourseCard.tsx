import Link from "next/link";
import { toggleFavorite } from "@/app/actions";
const TYPES: Record<string, string> = { lecture: "محاضرة", seminar: "ندوة", td: "أشغال موجهة", text_analysis: "تحليل نص", exam: "امتحان" };
export function CourseCard({ c, fav, loggedIn, path }: { c: any; fav: boolean; loggedIn: boolean; path: string }) {
  return (
    <li className="border border-gold/60 bg-white p-5">
      <h2 className="font-ar text-xl"><Link href={`/lessons/${c.id}`} className="underline decoration-gold">{c.title_ar}</Link></h2>
      <p className="text-sm text-navy/70">{[c.level, c.semester, c.disciplines?.name_ar, TYPES[c.course_type]].filter(Boolean).join(" – ")}</p>
      {c.summary_ar && <p className="mt-2">{c.summary_ar}</p>}
      <div className="mt-3 flex items-center gap-3 text-sm">
        {c.is_premium && <span className="border border-gold px-2">متميز</span>}
        {loggedIn ? (
          <form action={toggleFavorite}><input type="hidden" name="course_id" value={c.id} /><input type="hidden" name="path" value={path} />
            <button className="underline">{fav ? "إزالة من المفضلة" : "أضف إلى المفضلة"}</button></form>
        ) : <Link href={`/login?next=${path}`} className="underline">سجّل الدخول للحفظ</Link>}
      </div>
    </li>);
}
