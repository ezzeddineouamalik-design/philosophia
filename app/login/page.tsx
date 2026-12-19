"use client";
import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

function Form() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const router = useRouter(); const next = useSearchParams().get("next") ?? "/";
  const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg("");
    const f = new FormData(e.currentTarget); const email = String(f.get("email")); const password = String(f.get("password"));
    const { data, error } = mode === "in"
      ? await sb.auth.signInWithPassword({ email, password })
      : await sb.auth.signUp({ email, password, options: { data: { full_name: String(f.get("name") ?? "") } } });
    setBusy(false);
    if (error) return setMsg(error.message);
    if (!data.session) return setMsg("تم إنشاء الحساب. افتح الرسالة المرسلة إلى بريدك لتأكيده ثم سجّل الدخول.");
    router.push(next); router.refresh();
  }
  const cls = "w-full border border-navy/30 bg-white px-3 py-2";
  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4">
      <h1 className="font-ar text-3xl">{mode === "in" ? "تسجيل الدخول" : "إنشاء حساب"}</h1>
      {mode === "up" && <input name="name" required placeholder="الاسم الكامل" className={cls} />}
      <input name="email" type="email" required placeholder="البريد الإلكتروني" className={cls} dir="ltr" />
      <input name="password" type="password" required minLength={8} placeholder="كلمة المرور (8 أحرف على الأقل)" className={cls} dir="ltr" />
      <button disabled={busy} className="w-full bg-navy py-2 text-ivory">{mode === "in" ? "دخول" : "إنشاء الحساب"}</button>
      {msg && <p role="alert" className="text-sm">{msg}</p>}
      <button type="button" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }} className="text-sm underline">
        {mode === "in" ? "ليس لدي حساب" : "لدي حساب بالفعل"}</button>
    </form>);
}
export default function Login() { return <Suspense><Form /></Suspense>; }
