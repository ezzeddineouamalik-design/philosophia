import "./globals.css";
import Link from "next/link";
import { currentUser } from "@/lib/auth";
export const metadata = { title: "فلسفة | PHILOSOPHIA", description: "منصة رقمية لتعلم الفلسفة المغربية" };
export default async function Root({ children }: { children: React.ReactNode }) {
  const { user, profile } = await currentUser();
  return (
    <html lang="ar" dir="rtl">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;600&display=swap" /></head>
      <body>
        <header className="bg-navy text-ivory">
          <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-5 py-4">
            <Link href="/" className="font-ar text-2xl text-gold">فلسفة</Link>
            <Link href="/bac">الباكالوريا</Link>
            <Link href="/licence">الإجازة</Link>
            <Link href="/master">الماستر</Link>
            <Link href="/university">الفلسفة الجامعية</Link>
            <Link href="/tutor">المدرّس الذكي</Link>
            <Link href="/analysis">تحليل النصوص</Link>
            <Link href="/library">المكتبة</Link>
            {user && <Link href="/dashboard">لوحتي</Link>}
            {profile?.role === "admin" && <Link href="/admin">لوحة الإدارة</Link>}
            <span className="me-auto" />
            {user ? (
              <form action="/auth/signout" method="post"><button>خروج</button></form>
            ) : <Link href="/login">دخول / تسجيل</Link>}
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-5 py-10">{children}</main>
        <footer className="border-t border-gold/40 py-6 text-center text-sm">© PHILOSOPHIA</footer>
      </body>
    </html>);
}
