import { createFileRoute, Link, Outlet, useParams } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getProject } from "@/lib/api.functions";
import { Calendar, Building2 } from "lucide-react";
import { format } from "date-fns";
import { useLang, formatTaka, translateProjectName, translateFunder } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/projects/$id")({
  ssr: false,
  head: () => ({ meta: [{ title: "Project — ProposalPilot" }] }),
  component: ProjectLayout,
});

function ProjectLayout() {
  const { id } = useParams({ from: "/_authenticated/projects/$id" });
  const { lang, T } = useLang();
  const get = useServerFn(getProject);
  const { data, isLoading } = useQuery({
    queryKey: ["project", id],
    queryFn: () => get({ data: { id } }),
  });

  if (isLoading) return <div className="h-32 bg-muted animate-pulse rounded-lg" />;
  if (!data) return <p>—</p>;

  const { project } = data;
  const displayName = translateProjectName(project.name, lang);
  const displayFunder = project.funder ? translateFunder(project.funder, project.name, lang) : null;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Link to="/dashboard" className="text-xs hover:underline" style={{ color: "#64748B" }}>
        {T.allProjects}
      </Link>
      <div className="space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl font-bold tracking-tight">{displayName}</h1>
          <span
            className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full"
            style={{ background: "#EEF2FF", color: "#1B2B5E", fontWeight: 600 }}
          >
            {T.sampleTag}
          </span>
        </div>
        <div className="flex flex-wrap gap-5 text-sm text-muted-foreground">
          {displayFunder && (
            <span className="flex items-center gap-1.5">
              <Building2 className="h-4 w-4" /> {displayFunder}
            </span>
          )}
          {project.deadline && (
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" /> {T.due} {format(new Date(project.deadline), "MMM d, yyyy")}
            </span>
          )}
          {project.grant_amount != null && (
            <span className="flex items-center gap-1.5" style={{ fontWeight: 600, color: "#0F172A" }}>
              {formatTaka(Number(project.grant_amount), lang)}
            </span>
          )}
        </div>
      </div>
      <nav className="flex gap-1 border-b overflow-x-auto">
        {[
          { to: "/projects/$id" as const, label: T.overview },
          { to: "/projects/$id/documents" as const, label: T.documents },
          { to: "/projects/$id/requirements" as const, label: T.requirements },
          { to: "/projects/$id/compliance" as const, label: T.compliance },
          { to: "/projects/$id/draft" as const, label: T.proposalDraft },
          { to: "/projects/$id/readiness" as const, label: T.readiness },
          { to: "/projects/$id/activity" as const, label: T.activity },
        ].map((tab) => (
          <Link
            key={tab.to}
            to={tab.to}
            params={{ id }}
            activeOptions={{ exact: true }}
            className="px-4 py-2 text-sm border-b-2 border-transparent text-muted-foreground hover:text-foreground whitespace-nowrap"
            activeProps={{ className: "px-4 py-2 text-sm border-b-2 border-foreground text-foreground font-medium whitespace-nowrap" }}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
