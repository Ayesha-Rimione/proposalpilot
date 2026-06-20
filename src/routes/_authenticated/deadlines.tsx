import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { listProjects } from "@/lib/api.functions";
import { Calendar, AlertTriangle } from "lucide-react";
import { differenceInDays, format } from "date-fns";
import { useLang, translateProjectName, translateFunder } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/deadlines")({
  ssr: false,
  head: () => ({ meta: [{ title: "Deadlines — ProposalPilot" }] }),
  component: DeadlinesPage,
});

function DeadlinesPage() {
  const { lang, T } = useLang();
  const list = useServerFn(listProjects);
  const { data: projects = [], isLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: () => list(),
  });

  const withDeadlines = (projects as any[])
    .filter((p) => p.deadline)
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "#0F172A" }}>{T.upcomingDeadlinesTitle}</h1>
        <p className="text-sm" style={{ color: "#64748B" }}>{T.upcomingDeadlinesSub}</p>
      </div>

      {isLoading ? (
        <div className="h-32 rounded-lg bg-muted animate-pulse" />
      ) : withDeadlines.length === 0 ? (
        <div className="border border-dashed rounded-lg p-12 text-center space-y-2" style={{ borderColor: "#E2E8F0" }}>
          <Calendar className="h-10 w-10 mx-auto" style={{ color: "#94A3B8" }} />
          <p className="text-sm" style={{ color: "#64748B" }}>{T.noDeadlinesYet}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {withDeadlines.map((p) => {
            const days = differenceInDays(new Date(p.deadline), new Date());
            const labelDays = `${days} ${days === 1 ? T.dayLeft : T.daysLeft}`;
            const band =
              days < 3
                ? { bg: "#FEE2E2", fg: "#991B1B", label: days < 0 ? T.overdue : labelDays }
                : days <= 7
                  ? { bg: "#FEF3C7", fg: "#92400E", label: labelDays }
                  : { bg: "#DCFCE7", fg: "#15803D", label: labelDays };
            return (
              <Link
                key={p.id}
                to="/projects/$id"
                params={{ id: p.id }}
                className="flex items-center justify-between gap-4 p-4 rounded-lg bg-white transition-colors hover:bg-[#F8FAFF]"
                style={{ border: "1px solid #E2E8F0" }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {days < 3 ? (
                    <AlertTriangle className="h-5 w-5 shrink-0" style={{ color: "#DC2626" }} />
                  ) : (
                    <Calendar className="h-5 w-5 shrink-0" style={{ color: "#64748B" }} />
                  )}
                  <div className="min-w-0">
                    <div className="font-medium truncate" style={{ color: "#0F172A" }}>
                      {translateProjectName(p.name, lang)}
                    </div>
                    <div className="text-xs" style={{ color: "#64748B" }}>
                      {translateFunder(p.funder, p.name, lang)} · {T.due} {format(new Date(p.deadline), "MMM d, yyyy")}
                    </div>
                  </div>
                </div>
                <span
                  className="shrink-0 text-xs px-2.5 py-1 rounded-full"
                  style={{ background: band.bg, color: band.fg, fontWeight: 600 }}
                >
                  {band.label}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
