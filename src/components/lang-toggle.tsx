import { useLang } from "@/lib/i18n";

export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="inline-flex items-center rounded-full bg-[#F1F5F9] p-1 text-[13px] font-medium">
      <button
        type="button"
        onClick={() => lang !== "en" && setLang("en")}
        className={`px-3 py-1 rounded-full transition-colors ${
          lang === "en" ? "bg-[#1B2B5E] text-white" : "text-[#64748B]"
        }`}
      >
        English
      </button>
      <button
        type="button"
        onClick={() => lang !== "bn" && setLang("bn")}
        className={`px-3 py-1 rounded-full transition-colors ${
          lang === "bn" ? "bg-[#1B2B5E] text-white" : "text-[#64748B]"
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}
