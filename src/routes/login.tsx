import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { FileText } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { LangToggle } from "@/components/lang-toggle";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => ({ meta: [{ title: "Sign in — ProposalPilot" }] }),
  component: LoginPage,
});

const gridBg: React.CSSProperties = {
  backgroundColor: "#F8FAFF",
  backgroundImage:
    "linear-gradient(#E2E8F0 1px, transparent 1px), linear-gradient(90deg, #E2E8F0 1px, transparent 1px)",
  backgroundSize: "32px 32px",
};

function LoginPage() {
  const router = useRouter();
  const { T } = useLang();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return setError(error.message);
    router.navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative" style={gridBg}>
      <div className="absolute top-4 right-4">
        <LangToggle />
      </div>
      <div
        className="w-full max-w-[420px] bg-white rounded-2xl p-12 space-y-6"
        style={{ border: "1px solid #E2E8F0", boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}
      >
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-2.5">
            <FileText className="h-7 w-7" style={{ color: "#1B2B5E" }} strokeWidth={2.25} />
            <span style={{ color: "#1B2B5E", fontWeight: 600, fontSize: 24, letterSpacing: -0.3 }}>
              {T.appName}
            </span>
          </div>
          <p className="text-sm" style={{ color: "#64748B" }}>{T.tagline}</p>
        </div>

        <p className="text-center text-sm" style={{ color: "#0F172A", fontWeight: 500 }}>{T.signIn}</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <Field label={T.email}>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3 rounded-lg outline-none transition-shadow"
              style={{ border: "1px solid #E2E8F0" }}
              onFocus={(e) => (e.currentTarget.style.boxShadow = "0 0 0 2px #2563EB")}
              onBlur={(e) => (e.currentTarget.style.boxShadow = "none")}
            />
          </Field>
          <Field label={T.password}>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-11 px-3 rounded-lg outline-none transition-shadow"
              style={{ border: "1px solid #E2E8F0" }}
              onFocus={(e) => (e.currentTarget.style.boxShadow = "0 0 0 2px #2563EB")}
              onBlur={(e) => (e.currentTarget.style.boxShadow = "none")}
            />
          </Field>
          {error && <p className="text-sm" style={{ color: "#DC2626" }}>{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-lg text-white transition-colors disabled:opacity-60"
            style={{ background: "#1B2B5E", fontWeight: 600, fontSize: 15 }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#2563EB")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#1B2B5E")}
          >
            {loading ? T.signingIn : T.signInBtn}
          </button>
        </form>

        <p className="text-center text-sm" style={{ color: "#64748B" }}>
          {T.noAccount}{" "}
          <Link
            to="/signup"
            className="hover:underline"
            style={{ color: "#2563EB", textDecoration: "none" }}
          >
            {T.createOne}
          </Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm" style={{ color: "#0F172A", fontWeight: 500 }}>{label}</span>
      {children}
    </label>
  );
}
