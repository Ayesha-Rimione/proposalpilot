import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getProject, listRequirements } from "@/lib/api.functions";
import { differenceInDays, format } from "date-fns";
import { AlertTriangle, Calendar, FileText } from "lucide-react";
import { scoringBand } from "@/lib/scoring-band";
import { useLang, formatTaka, translateRequirement } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/projects/$id/")({
  component: ProjectOverview,
});

function ProjectOverview() {
  const { id } = useParams({ from: "/_authenticated/projects/$id" });
  const { lang, T } = useLang();
  const get = useServerFn(getProject);
  const list = useServerFn(listRequirements);
  const { data, isLoading } = useQuery({ queryKey: ["project", id], queryFn: () => get({ data: { id } }) });
  const { data: reqs = [] } = useQuery({
    queryKey: ["requirements", id],
    queryFn: () => list({ data: { project_id: id } }),
  });

  if (isLoading || !data) return <div className="h-64 bg-muted animate-pulse rounded-lg" />;

  const { project, documents, readiness } = data as any;
  const score: number | null = readiness?.score ?? null;
  const met = readiness?.met ?? 0;
  const partial = readiness?.partial ?? 0;
  const missing = readiness?.missing ?? 0;
  const band = scoringBand(score);

  const daysLeft = project.deadline ? differenceInDays(new Date(project.deadline), new Date()) : null;
  const blocking = (reqs as any[])
    .filter((r) => r.is_mandatory && r.compliance_checks?.[0]?.status === "MISSING")
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Stat
          label={T.grantValue}
          value={formatTaka(project.grant_amount, lang)}
        />
        <Stat
          label={T.deadline}
          icon={<Calendar className="h-4 w-4" />}
          value={project.deadline ? format(new Date(project.deadline), "MMM d, yyyy") : "—"}
          sub={daysLeft !== null ? `${daysLeft} ${daysLeft === 1 ? T.dayLeft : T.daysLeft}` : undefined}
          urgent={daysLeft !== null && daysLeft < 7}
        />
        <div className="rounded-lg p-4 bg-white space-y-2" style={{ border: "1px solid #E2E8F0" }}>
          <div className="text-[11px] uppercase tracking-wide" style={{ color: "#64748B", fontWeight: 600 }}>
            {T.readiness}
          </div>
          <div className="flex items-baseline gap-2">
            <span style={{ fontSize: 28, fontWeight: 700, color: band.fg }}>
              {score === null ? "—" : score}
            </span>
            <span className="text-xs" style={{ color: "#64748B" }}>/100</span>
            <span
              className="ml-auto text-xs px-2 py-0.5 rounded-full"
              style={{ background: band.bg, color: band.fg, fontWeight: 600 }}
            >
              {band.label}
            </span>
          </div>
          <div className="flex gap-3 text-xs pt-1" style={{ color: "#475569" }}>
            <span><span style={{ color: "#15803D", fontWeight: 600 }}>{met}</span> {T.met}</span>
            <span><span style={{ color: "#92400E", fontWeight: 600 }}>{partial}</span> {T.partial}</span>
            <span><span style={{ color: "#991B1B", fontWeight: 600 }}>{missing}</span> {T.missing}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg bg-white p-5 space-y-3" style={{ border: "1px solid #E2E8F0" }}>
          <div className="flex items-center justify-between">
            <h3 style={{ fontWeight: 600, color: "#0F172A" }}>{T.whatsBlocking}</h3>
            <Link to="/projects/$id/compliance" params={{ id }} className="text-xs hover:underline" style={{ color: "#2563EB" }}>
              {T.viewAll}
            </Link>
          </div>
          {blocking.length === 0 ? (
            <p className="text-sm" style={{ color: "#64748B" }}>{T.noBlocking}</p>
          ) : (
            <ul className="space-y-2">
              {blocking.map((r) => (
                <li key={r.id} className="flex gap-2 text-sm">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "#DC2626" }} />
                  <span style={{ color: "#0F172A" }} className="line-clamp-2">
                    {translateRequirement(r.requirement_text, lang)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-lg bg-white p-5 space-y-3" style={{ border: "1px solid #E2E8F0" }}>
          <div className="flex items-center justify-between">
            <h3 style={{ fontWeight: 600, color: "#0F172A" }}>{T.upcomingDeadlines}</h3>
            <Link to="/deadlines" className="text-xs hover:underline" style={{ color: "#2563EB" }}>
              {T.allDeadlines}
            </Link>
          </div>
          {project.deadline ? (
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4" style={{ color: "#64748B" }} />
              <span style={{ color: "#0F172A" }}>
                {T.submission}: {format(new Date(project.deadline), "MMM d, yyyy")}
              </span>
              {daysLeft !== null && (
                <span
                  className="ml-auto text-xs px-2 py-0.5 rounded-full"
                  style={{
                    background: daysLeft < 7 ? "#FEE2E2" : "#DCFCE7",
                    color: daysLeft < 7 ? "#991B1B" : "#15803D",
                    fontWeight: 600,
                  }}
                >
                  {daysLeft < 0 ? T.overdue : `${daysLeft}d`}
                </span>
              )}
            </div>
          ) : (
            <p className="text-sm" style={{ color: "#64748B" }}>{T.noDeadline}</p>
          )}
        </div>
      </div>

      <div className="rounded-lg bg-white p-5 space-y-3" style={{ border: "1px solid #E2E8F0" }}>
        <div className="flex items-center justify-between">
          <h3 style={{ fontWeight: 600, color: "#0F172A" }}>{T.documents}</h3>
          <Link to="/projects/$id/documents" params={{ id }} className="text-xs hover:underline" style={{ color: "#2563EB" }}>
            {T.manage}
          </Link>
        </div>
        {documents.length === 0 ? (
          <Link
            to="/projects/$id/documents"
            params={{ id }}
            className="block border border-dashed rounded-lg p-6 text-center text-sm hover:bg-[#F8FAFF]"
            style={{ borderColor: "#CBD5E1", color: "#475569" }}
          >
            <FileText className="h-6 w-6 mx-auto mb-2" style={{ color: "#94A3B8" }} />
            {T.noDocs}
          </Link>
        ) : (
          <ul className="space-y-1.5">
            {documents.slice(0, 3).map((d: any) => (
              <li key={d.id} className="flex items-center gap-2 text-sm">
                <FileText className="h-4 w-4" style={{ color: "#64748B" }} />
                <span className="truncate" style={{ color: "#0F172A" }}>{d.file_name}</span>
                <span className="ml-auto text-xs" style={{ color: "#64748B" }}>{d.processing_status}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  icon,
  sub,
  urgent,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  sub?: string;
  urgent?: boolean;
}) {
  return (
    <div className="rounded-lg p-4 bg-white space-y-2" style={{ border: "1px solid #E2E8F0" }}>
      <div className="text-[11px] uppercase tracking-wide flex items-center gap-1.5" style={{ color: "#64748B", fontWeight: 600 }}>
        {icon && <span style={{ color: "#94A3B8" }}>{icon}</span>}
        {label}
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: urgent ? "#DC2626" : "#0F172A" }}>{value}</div>
      {sub && <div className="text-xs" style={{ color: urgent ? "#DC2626" : "#64748B" }}>{sub}</div>}
    </div>
  );
}
