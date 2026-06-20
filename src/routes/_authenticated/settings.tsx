import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLang } from "@/lib/i18n";
import { LangToggle } from "@/components/lang-toggle";

export const Route = createFileRoute("/_authenticated/settings")({
  ssr: false,
  head: () => ({ meta: [{ title: "Settings — ProposalPilot" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = Route.useRouteContext();
  const { T } = useLang();
  const [org, setOrg] = useState(() =>
    (typeof window !== "undefined" && localStorage.getItem("org_name")) || "",
  );
  const [emailAlerts, setEmailAlerts] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem("notif_email") !== "off" : true,
  );
  const [deadlineAlerts, setDeadlineAlerts] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem("notif_deadline") !== "off" : true,
  );
  const [saved, setSaved] = useState(false);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("org_name", org);
    localStorage.setItem("notif_email", emailAlerts ? "on" : "off");
    localStorage.setItem("notif_deadline", deadlineAlerts ? "on" : "off");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "#0F172A" }}>{T.settingsTitle}</h1>
        <p className="text-sm" style={{ color: "#64748B" }}>{T.settingsSub}</p>
      </div>

      <form onSubmit={save} className="rounded-lg bg-white p-6 space-y-5" style={{ border: "1px solid #E2E8F0" }}>
        <Section title={T.account}>
          <Field label={T.email}>
            <Input value={user.email ?? ""} readOnly className="bg-muted/40" />
          </Field>
          <Field label={T.orgName}>
            <Input value={org} onChange={(e) => setOrg(e.target.value)} placeholder={T.orgPlaceholder} />
          </Field>
        </Section>

        <Section title={T.language}>
          <p className="text-xs" style={{ color: "#64748B" }}>{T.languageSub}</p>
          <LangToggle />
        </Section>

        <Section title={T.notifications}>
          <Toggle checked={emailAlerts} onChange={setEmailAlerts} label={T.weeklyAlerts} />
          <Toggle checked={deadlineAlerts} onChange={setDeadlineAlerts} label={T.deadlineAlertsLabel} />
        </Section>

        <div className="flex items-center justify-between pt-2">
          {saved ? <span className="text-sm" style={{ color: "#15803D" }}>{T.saved}</span> : <span />}
          <Button type="submit">{T.save}</Button>
        </div>
      </form>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="text-xs uppercase tracking-wide" style={{ color: "#64748B", fontWeight: 600 }}>{title}</div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm" style={{ color: "#0F172A" }}>{label}</Label>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (b: boolean) => void; label: string }) {
  return (
    <label className="flex items-start gap-3 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 rounded"
        style={{ accentColor: "#1B2B5E" }}
      />
      <span className="text-sm" style={{ color: "#0F172A" }}>{label}</span>
    </label>
  );
}
