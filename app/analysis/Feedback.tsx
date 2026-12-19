"use client";
import { useState } from "react";
export default function Feedback({ analysis }: { analysis: string }) {
  const [out, setOut] = useState(""); const [busy, setBusy] = useState(false);
  async function ask() {
    setBusy(true); setOut("");
    const r = await fetch("/api/tutor", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "قيّم تحليلي لهذا النص الفلسفي: أبرز نقاط القوة، ثم أي خلل في الإشكال أو الأطروحة أو الحجاج أو المناقشة، دون أن تكتب التحليل مكاني.\n\n" + analysis }] }) });
    const d = await r.json(); setOut(r.ok ? d.reply : d.error ?? "حدث خطأ."); setBusy(false);
  }
  return <div className="mt-4"><button type="button" onClick={ask} disabled={busy} className="border border-gold px-4 py-2">{busy ? "جارٍ التقييم…" : "اطلب تقييم المدرّس لتحليلك المحفوظ"}</button>
    {out && <p className="mt-3 whitespace-pre-wrap border-s-4 border-gold ps-3 font-ar text-lg">{out}</p>}</div>;
}
