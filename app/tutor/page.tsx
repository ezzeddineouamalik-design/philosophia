import Chat from "./Chat";

export default function Tutor() {
  return (
    <>
      <h1 className="font-ar text-4xl">المدرس الذكي</h1>
      <p className="mt-4">
        اسألني لفهم المفاهيم والنصوص والتدرب على الحجاج.
        قد أخطئ، تحقق من المراجع والاقتباسات قبل اعتمادها.
      </p>
      <Chat />
    </>
  );
}
