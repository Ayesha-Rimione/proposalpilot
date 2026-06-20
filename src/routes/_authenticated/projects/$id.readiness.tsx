import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { getReadiness, listRequirements } from "@/lib/api.functions";
import { AlertTriangle } from "lucide-react";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/projects/$id/readiness")({
  component: ReadinessPage,
});

function ReadinessPage() {
  const { id } = useParams({ from: "/_authenticated/projects/$id" });
  const { T } = useLang();
  const get = useServerFn(getReadiness);
  const list = useServerFn(listRequirements);
  const { data, isLoading } = useQuery({
    queryKey: ["readiness", id],
    queryFn: () => get({ data: { project_id: id } }),
  });
  const { data: reqs = [] } = useQuery({
    queryKey: ["requirements", id],
    queryFn: () => list({ data: { project_id: id } }),
  });

  const score = data?.score ?? 0;
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let raf: number;
    const start = performance.now();
    const from = 0;
    const animate = (t: number) => {
      const p = Math.min(1, (t - start) / 1000);
      const ease = 1 - Math.pow(1 - p, 3);
      setDisplayScore(Math.round(from + (score - from) * ease));
      if (p < 1) raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  if (isLoading) return <div className="h-96 bg-muted animate-pulse rounded-lg" />;
  if (!data) return null;

  const color = score >= 75 ? "#16A34A" : score >= 50 ? "#D97706" : "#DC2626";
  const radius = 110;
  const circ = Math.PI * radius;
  const offset = circ * (1 - displayScore / 100);

  const missingMandatory = reqs.filter(
    (r: any) => r.is_mandatory && r.compliance_checks?.[0]?.status === "MISSING",
  );

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div className="text-center space-y-3">
        <p className="text-sm" style={{ color: "#64748B", fontWeight: 500 }}>{T.readinessLabel}</p>
        <svg viewBox="0 0 260 160" className="w-full max-w-md mx-auto">
          <path
            d="M 20 130 A 110 110 0 0 1 240 130"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 20 130 A 110 110 0 0 1 240 130"
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: "stroke 0.4s" }}
          />
          <text
            x="130"
            y="118"
            textAnchor="middle"
            style={{ fontSize: 48, fill: color, fontWeight: 700, fontFamily: "Inter" }}
          >
            {displayScore}
          </text>
          <text x="130" y="145" textAnchor="middle" style={{ fontSize: 12, fill: "#64748B" }}>
            {T.outOf100}
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Pill label={T.met} value={data.met} bg="#DCFCE7" fg="#15803D" />
        <Pill label={T.partial} value={data.partial} bg="#FEF3C7" fg="#92400E" />
        <Pill label={T.missing} value={data.missing} bg="#FEE2E2" fg="#991B1B" />
      </div>

      {data.mandatory_missing > 0 && (
        <div
          className="rounded-lg p-4 flex gap-3"
          style={{ background: "#FEE2E2", border: "1px solid #DC2626" }}
        >
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" style={{ color: "#DC2626" }} />
          <div className="text-sm">
            <p style={{ color: "#991B1B", fontWeight: 600 }}>
              {data.mandatory_missing} {T.mandatoryMissingBanner}
            </p>
          </div>
        </div>
      )}

      {missingMandatory.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm" style={{ fontWeight: 600, color: "#0F172A" }}>{T.topGaps}</h3>
          {missingMandatory.slice(0, 8).map((r: any) => (
            <div
              key={r.id}
              className="rounded-lg p-3 text-sm flex items-start justify-between gap-3 bg-white"
              style={{ border: "1px solid #E2E8F0" }}
            >
              <div className="line-clamp-2" style={{ color: "#0F172A" }}>{r.requirement_text}</div>
              <Link
                to="/projects/$id/compliance"
                params={{ id }}
                className="text-xs shrink-0 hover:underline"
                style={{ color: "#2563EB" }}
              >
                {T.markAsMet}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Pill({ label, value, bg, fg }: { label: string; value: number; bg: string; fg: string }) {
  return (
    <div className="rounded-lg p-4 text-center" style={{ background: bg, color: fg }}>
      <div style={{ fontSize: 28, fontWeight: 700 }}>{value}</div>
      <div className="text-xs mt-1" style={{ fontWeight: 500 }}>{label}</div>
    </div>
  );
}
