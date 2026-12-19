import Link from "next/link";
export default function Home() {
  return (
    <section className="py-12">
      <h1 className="font-ar text-4xl leading-snug md:text-6xl">الفلسفة ليست حفظ الأجوبة،<br />بل تعلم بناء الأسئلة.</h1>
      <form action="/university" className="mt-8 flex max-w-xl gap-2">
        <input name="q" placeholder="ابحث عن درس أو مفهوم أو فيلسوف" className="flex-1 border border-navy/30 bg-white px-4 py-3" />
        <button className="bg-navy px-6 text-ivory">بحث</button>
      </form>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <Link href="/bac" className="border border-gold p-6"><h2 className="font-ar text-2xl">الباكالوريا</h2>
          <p>دروس مرتبة حسب المحاور مع الملخصات.</p></Link>
        <Link href="/tutor" className="border border-gold p-6"><h2 className="font-ar text-2xl">المدرّس الذكي</h2>
          <p>اسأل عن مفهوم أو قارن بين فيلسوفين.</p></Link>
        <Link href="/university" className="border border-gold p-6"><h2 className="font-ar text-2xl">الفلسفة الجامعية</h2>
          <p>الإجازة (S1–S6) والماستر، مع تصفية حسب المستوى والسداسي والمادة والفيلسوف.</p></Link>
      </div>
    </section>);
}
