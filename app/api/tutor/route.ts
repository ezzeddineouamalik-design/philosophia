import { supabase } from "@/lib/supabase";
const SYSTEM = `أنت مدرّس فلسفة لطلبة مغاربة (الباكالوريا والجامعة). أجب بالعربية الفصحى الواضحة.
ميّز بين المعلومة الموثقة والمثال التوضيحي. لا تختلق مراجع أو اقتباسات أو مقتضيات رسمية للبرنامج؛ إذا لم تتأكد فاذكر ذلك.
عند تقييم جواب الطالب: أبرز نقاط القوة ثم الإشكال والأطروحة والحجاج والمناقشة.`;

export async function POST(req: Request) {
  const { data: { user } } = await supabase().auth.getUser();
  if (!user) return Response.json({ error: "سجّل الدخول لاستعمال المدرّس الذكي." }, { status: 401 });
  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ error: "المدرّس الذكي غير مفعّل: لم يُضبط مفتاح الخادم." }, { status: 503 });
  const { messages } = await req.json();
  if (!Array.isArray(messages) || messages.length > 20) return Response.json({ error: "طلب غير صالح." }, { status: 400 });
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: process.env.AI_MODEL ?? "claude-sonnet-4-6", max_tokens: 1000, system: SYSTEM,
      messages: messages.map((m: any) => ({ role: m.role === "assistant" ? "assistant" : "user", content: String(m.content).slice(0, 4000) })) }),
  });
  const d = await r.json();
  if (!r.ok) return Response.json({ error: "تعذر الحصول على جواب الآن." }, { status: 502 });
  return Response.json({ reply: d.content?.map((b: any) => b.text ?? "").join("") });
}
