import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import Chat from "./Chat";
export default async function Tutor() {
  const { user } = await currentUser();
  if (!user) redirect("/login?next=/tutor");
  return <><h1 className="font-ar text-4xl">المدرّس الذكي</h1>
    <p className="mt-2 max-w-2xl">يساعدك على فهم المفاهيم والنصوص والتدرب على الحجاج. قد يخطئ، فتحقق من المراجع والاقتباسات قبل اعتمادها. المحادثة لا تُحفظ.</p>
    <Chat /></>;
}
