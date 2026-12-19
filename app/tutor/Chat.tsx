"use client";
import { useState, useRef, useEffect } from "react";
type M = { role: "user" | "assistant"; content: string };
const MODES: [string, string][] = [
  ["شرح مفهوم", "اشرح لي مفهوم: "], ["مقارنة بين فيلسوفين", "قارن بين موقفي الفيلسوفين: "],
  ["فهم نص", "ساعدني على فهم هذا النص (ابدأ بالإشكال ثم الأطروحة):\n"], ["تدريب على الحجاج", "درّبني على بناء حجة حول: "],
  ["تقييم جوابي", "قيّم جوابي التالي من حيث الإشكال والأطروحة والحجاج:\n"]];
export default function Chat() {
  const [msgs, setMsgs] = useState<M[]>([]); const [text, setText] = useState("");
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);
  async function send(e: React.FormEvent) {
    e.preventDefault(); if (!text.trim() || busy) return;
    const next = [...msgs, { role: "user", content: text.trim() } as M]; setMsgs(next); setText(""); setBusy(true); setErr("");
    try {
      const r = await fetch("/api/tutor", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: next.slice(-20) }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "حدث خطأ.");
      setMsgs([...next, { role: "assistant", content: d.reply }]);
    } catch (x: any) { setErr(x.message); } finally { setBusy(false); }
  }
  return (
    <div className="mt-6 max-w-3xl">
      <div className="flex flex-wrap gap-2">{MODES.map(([l, p]) => <button key={l} type="button" onClick={() => setText(p)} className="border border-gold px-3 py-1 text-sm">{l}</button>)}</div>
      <div className="mt-4 min-h-[16rem] space-y-3 border border-navy/20 bg-white p-4" aria-live="polite">
        {!msgs.length && <p className="text-navy/60">اختر نوع المساعدة أو اكتب سؤالك.</p>}
        {msgs.map((m, i) => <div key={i} className={m.role === "user" ? "bg-ivory p-3" : "border-s-4 border-gold ps-3 font-ar text-lg"}><p className="whitespace-pre-wrap">{m.content}</p></div>)}
        {busy && <p className="text-navy/60">جارٍ الكتابة…</p>}<div ref={end} />
      </div>
      {err && <p role="alert" className="mt-2 text-red-800">{err}</p>}
      <form onSubmit={send} className="mt-3 flex gap-2">
        <textarea value={text} onChange={e => setText(e.target.value)} rows={3} className="flex-1 border border-navy/30 bg-white p-3" placeholder="اكتب سؤالك هنا" />
        <button disabled={busy} className="bg-navy px-6 text-ivory">إرسال</button>
      </form>
    </div>);
}
