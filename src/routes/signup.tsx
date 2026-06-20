import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileText } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { LangToggle } from "@/components/lang-toggle";

export const Route = createFileRoute("/signup")({
  ssr: false,
  head: () => ({ meta: [{ title: "Sign up — ProposalPilot" }] }),
  component: SignupPage,
});

function SignupPage() {
  const router = useRouter();
  const { T } = useLang();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: window.location.origin,
      },
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative" style={{ background: "#F8FAFF" }}>
      <div className="absolute top-4 right-4">
        <LangToggle />
      </div>
      <div
        className="w-full max-w-[420px] bg-white rounded-2xl p-10 space-y-5"
        style={{ border: "1px solid #E2E8F0", boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}
      >
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2.5">
            <FileText className="h-7 w-7" style={{ color: "#1B2B5E" }} strokeWidth={2.25} />
            <span style={{ color: "#1B2B5E", fontWeight: 600, fontSize: 22, letterSpacing: -0.3 }}>
              {T.appName}
            </span>
          </div>
          <p className="text-sm" style={{ color: "#64748B" }}>{T.signUp}</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">{T.fullName}</Label>
            <Input id="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">{T.email}</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">{T.password}</Label>
            <Input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-sm" style={{ color: "#DC2626" }}>{error}</p>}
          <Button type="submit" disabled={loading} className="w-full h-11" style={{ background: "#1B2B5E" }}>
            {loading ? T.signingUp : T.signUpBtn}
          </Button>
        </form>
        <p className="text-center text-sm" style={{ color: "#64748B" }}>
          {T.haveAccount}{" "}
          <Link to="/login" style={{ color: "#2563EB" }}>{T.signInBtn}</Link>
        </p>
      </div>
    </div>
  );
}
