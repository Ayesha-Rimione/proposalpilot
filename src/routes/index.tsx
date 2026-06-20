import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Upload, Sparkles, ListChecks, ArrowRight, CheckCircle2 } from "lucide-react";
import { useLang, translateRequirement } from "@/lib/i18n";
import { LangToggle } from "@/components/lang-toggle";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "ProposalPilot — Grant compliance intelligence for Bangladesh" },
      {
        name: "description",
        content:
          "Upload an RFP, get every compliance requirement extracted by AI, track readiness, and never miss a mandatory section again.",
      },
      { property: "og:title", content: "ProposalPilot — Grant compliance for Bangladesh" },
      {
        property: "og:description",
        content:
          "Upload an RFP → AI extracts requirements → track compliance → see readiness — before the deadline finds you.",
      },
    ],
  }),
  component: Landing,
});

const gridBg: React.CSSProperties = {
  backgroundColor: "#F8FAFF",
  backgroundImage:
    "linear-gradient(#E2E8F0 1px, transparent 1px), linear-gradient(90deg, #E2E8F0 1px, transparent 1px)",
  backgroundSize: "32px 32px",
};

function Landing() {
  const { T } = useLang();
  return (
    <div className="min-h-screen" style={{ background: "#F8FAFF", color: "#0F172A" }}>
      <header className="h-16 px-6 md:px-10 flex items-center justify-between border-b bg-white" style={{ borderColor: "#E2E8F0" }}>
        <Link to="/" className="flex items-center gap-2.5">
          <FileText className="h-6 w-6" style={{ color: "#1B2B5E" }} strokeWidth={2.25} />
          <span style={{ color: "#1B2B5E", fontWeight: 600, fontSize: 18, letterSpacing: -0.3 }}>
            {T.appName}
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <LangToggle />
          <Link
            to="/login"
            className="h-9 px-4 inline-flex items-center text-sm rounded-lg transition-colors"
            style={{ color: "#1B2B5E", fontWeight: 500 }}
          >
            {T.logIn}
          </Link>
          <Link
            to="/signup"
            className="h-9 px-4 inline-flex items-center text-sm rounded-lg text-white transition-colors"
            style={{ background: "#1B2B5E", fontWeight: 500 }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#2563EB")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#1B2B5E")}
          >
            {T.signUpBtn}
          </Link>
        </div>
      </header>

      <section className="relative" style={gridBg}>
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-20 md:py-28 text-center space-y-6">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs"
            style={{ background: "white", border: "1px solid #E2E8F0", color: "#475569", fontWeight: 500 }}
          >
            <Sparkles className="h-3.5 w-3.5" style={{ color: "#2563EB" }} /> {T.landingBadge}
          </div>
          <h1
            className="text-4xl md:text-5xl lg:text-6xl tracking-tight max-w-4xl mx-auto"
            style={{ color: "#1B2B5E", fontWeight: 700, lineHeight: 1.1, letterSpacing: -1 }}
          >
            {T.landingH1Line1}
            <br className="hidden md:block" /> {T.landingH1Line2}
          </h1>
          <p className="text-base md:text-lg max-w-2xl mx-auto" style={{ color: "#475569" }}>
            {T.landingSub}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/signup"
              className="h-12 px-6 inline-flex items-center gap-2 rounded-lg text-white text-sm transition-colors"
              style={{ background: "#1B2B5E", fontWeight: 600, fontSize: 15 }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#2563EB")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "#1B2B5E")}
            >
              {T.getStarted} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="h-12 px-6 inline-flex items-center text-sm rounded-lg bg-white"
              style={{ color: "#1B2B5E", border: "1px solid #E2E8F0", fontWeight: 500, fontSize: 15 }}
            >
              {T.logIn}
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 md:px-10 pb-20">
        <div className="grid md:grid-cols-2 gap-6">
          <ReadinessPreview T={T} />
          <CompliancePreview T={T} />
        </div>
      </section>

      <section className="bg-white border-y" style={{ borderColor: "#E2E8F0" }}>
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-20 space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl md:text-4xl tracking-tight" style={{ color: "#1B2B5E", fontWeight: 700, letterSpacing: -0.5 }}>
              {T.howItWorks}
            </h2>
            <p style={{ color: "#475569" }}>{T.howItWorksSub}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <Step n={1} stepLabel={T.stepLabel} icon={<Upload className="h-5 w-5" />} title={T.step1Title} body={T.step1Body} />
            <Step n={2} stepLabel={T.stepLabel} icon={<Sparkles className="h-5 w-5" />} title={T.step2Title} body={T.step2Body} />
            <Step n={3} stepLabel={T.stepLabel} icon={<ListChecks className="h-5 w-5" />} title={T.step3Title} body={T.step3Body} />
          </div>
          <div className="text-center pt-4">
            <Link
              to="/signup"
              className="h-12 px-6 inline-flex items-center gap-2 rounded-lg text-white text-sm transition-colors"
              style={{ background: "#1B2B5E", fontWeight: 600, fontSize: 15 }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#2563EB")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "#1B2B5E")}
            >
              {T.getStarted} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="py-8 text-center text-xs" style={{ color: "#64748B" }}>
        © {new Date().getFullYear()} {T.appName}
      </footer>
    </div>
  );
}

function Step({ n, stepLabel, icon, title, body }: { n: number; stepLabel: string; icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-xl p-6 space-y-3" style={{ border: "1px solid #E2E8F0", background: "#F8FAFF" }}>
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-lg inline-flex items-center justify-center text-white" style={{ background: "#1B2B5E" }}>
          {icon}
        </div>
        <div className="text-xs" style={{ color: "#64748B", fontWeight: 600 }}>{stepLabel} {n}</div>
      </div>
      <h3 style={{ color: "#0F172A", fontWeight: 600, fontSize: 18 }}>{title}</h3>
      <p className="text-sm" style={{ color: "#475569" }}>{body}</p>
    </div>
  );
}

function ReadinessPreview({ T }: { T: any }) {
  const score = 74;
  const color = "#D97706";
  const radius = 110;
  const circ = Math.PI * radius;
  const offset = circ * (1 - score / 100);
  return (
    <div className="rounded-xl p-6 bg-white" style={{ border: "1px solid #E2E8F0" }}>
      <div className="text-xs mb-3" style={{ color: "#64748B", fontWeight: 600 }}>{T.landingReadinessTitle}</div>
      <svg viewBox="0 0 260 160" className="w-full max-w-xs mx-auto">
        <path d="M 20 130 A 110 110 0 0 1 240 130" fill="none" stroke="#E2E8F0" strokeWidth="12" strokeLinecap="round" />
        <path d="M 20 130 A 110 110 0 0 1 240 130" fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset} />
        <text x="130" y="118" textAnchor="middle" style={{ fontSize: 48, fill: color, fontWeight: 700 }}>{score}</text>
        <text x="130" y="145" textAnchor="middle" style={{ fontSize: 12, fill: "#64748B" }}>{T.outOf100}</text>
      </svg>
      <div className="grid grid-cols-3 gap-2 mt-2">
        <Mini label={T.met} value={18} bg="#DCFCE7" fg="#15803D" />
        <Mini label={T.partial} value={4} bg="#FEF3C7" fg="#92400E" />
        <Mini label={T.missing} value={9} bg="#FEE2E2" fg="#991B1B" />
      </div>
    </div>
  );
}

function Mini({ label, value, bg, fg }: { label: string; value: number; bg: string; fg: string }) {
  return (
    <div className="rounded-lg p-3 text-center" style={{ background: bg, color: fg }}>
      <div style={{ fontSize: 22, fontWeight: 700 }}>{value}</div>
      <div className="text-xs" style={{ fontWeight: 500 }}>{label}</div>
    </div>
  );
}

function CompliancePreview({ T }: { T: any }) {
  // Use real requirement keys so they translate via the dictionary.
  const lang = (typeof window !== "undefined" && (localStorage.getItem("lang") as "en" | "bn")) || "en";
  const items = [
    { key: "Applicant must be a Bangladesh-registered NGO with NGO Affairs Bureau (NGOAB) approval.", status: "MET" },
    { key: "Submit audited financial statements for the last 3 fiscal years.", status: "MET" },
    { key: "Mandatory gender mainstreaming plan with disaggregated targets.", status: "PARTIAL" },
    { key: "Environmental and social safeguards screening per UNDP SES policy.", status: "MISSING" },
  ];
  const colors: Record<string, { bg: string; fg: string }> = {
    MET: { bg: "#DCFCE7", fg: "#15803D" },
    PARTIAL: { bg: "#FEF3C7", fg: "#92400E" },
    MISSING: { bg: "#FEE2E2", fg: "#991B1B" },
  };
  const statusLabel = (s: string) =>
    s === "MET" ? T.statusMet : s === "PARTIAL" ? T.statusPartial : T.statusMissing;
  return (
    <div className="rounded-xl bg-white overflow-hidden" style={{ border: "1px solid #E2E8F0" }}>
      <div className="px-6 py-4" style={{ background: "#1B2B5E", color: "white" }}>
        <div className="text-xs" style={{ fontWeight: 600, opacity: 0.7 }}>{T.landingComplianceTitle}</div>
        <div style={{ fontWeight: 600 }}>UNDP Climate Resilience Grant</div>
      </div>
      <ul className="divide-y" style={{ borderColor: "#E2E8F0" }}>
        {items.map((it) => {
          const c = colors[it.status];
          return (
            <li key={it.key} className="px-6 py-3 flex items-start gap-3">
              <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" style={{ color: c.fg }} />
              <span className="text-sm flex-1" style={{ color: "#0F172A" }}>{translateRequirement(it.key, lang)}</span>
              <span
                className="text-xs px-2 py-0.5 rounded-full shrink-0"
                style={{ background: c.bg, color: c.fg, fontWeight: 600 }}
              >
                {statusLabel(it.status)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
