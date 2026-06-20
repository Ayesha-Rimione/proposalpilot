import { createFileRoute, useParams } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getProject, listRequirements } from "@/lib/api.functions";
import { FileText, CheckCircle2, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useLang, translateRequirement } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/projects/$id/activity")({
  component: ActivityPage,
});

function ActivityPage() {
  const { id } = useParams({ from: "/_authenticated/projects/$id" });
  const { lang, T } = useLang();
  const get = useServerFn(getProject);
  const list = useServerFn(listRequirements);
  const { data } = useQuery({ queryKey: ["project", id], queryFn: () => get({ data: { id } }) });
  const { data: reqs = [] } = useQuery({
    queryKey: ["requirements", id],
    queryFn: () => list({ data: { project_id: id } }),
  });

  const statusLabel = (s: string) =>
    s === "MET" ? T.statusMet : s === "PARTIAL" ? T.statusPartial : T.statusMissing;

  const docEvents = (data?.documents ?? []).map((d: any) => ({
    id: `doc-${d.id}`,
    at: d.created_at,
    icon: <FileText className="h-4 w-4" />,
    title: `${T.docUploaded}: ${d.file_name}`,
    detail: `${d.page_count ?? "?"} ${T.page} · ${d.processing_status}`,
    color: "#1B2B5E",
  }));

  const checkEvents = (reqs as any[])
    .map((r) => {
      const c = r.compliance_checks?.[0];
      if (!c?.updated_at) return null;
      const text = translateRequirement(r.requirement_text, lang);
      return {
        id: `check-${c.id}`,
        at: c.updated_at,
        icon: <CheckCircle2 className="h-4 w-4" />,
        title: `${T.statusSetTo} ${statusLabel(c.status)}`,
        detail: text.slice(0, 100) + (text.length > 100 ? "…" : ""),
        color: c.status === "MET" ? "#15803D" : c.status === "PARTIAL" ? "#92400E" : "#991B1B",
      };
    })
    .filter(Boolean) as any[];

  const events = [...docEvents, ...checkEvents]
    .filter((e) => e.at)
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 50);

  if (events.length === 0) {
    return (
      <div className="border border-dashed rounded-lg p-12 text-center text-sm" style={{ color: "#64748B" }}>
        {T.noActivity}
      </div>
    );
  }

  return (
    <div className="space-y-3 max-w-3xl">
      {events.map((e) => (
        <div key={e.id} className="flex gap-3 p-3 rounded-lg bg-white" style={{ border: "1px solid #E2E8F0" }}>
          <div
            className="h-8 w-8 rounded-full inline-flex items-center justify-center shrink-0 text-white"
            style={{ background: e.color }}
          >
            {e.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm" style={{ color: "#0F172A", fontWeight: 500 }}>{e.title}</div>
            <div className="text-xs mt-0.5 truncate" style={{ color: "#64748B" }}>{e.detail}</div>
          </div>
          <div className="text-xs shrink-0 flex items-center gap-1" style={{ color: "#94A3B8" }}>
            <Clock className="h-3 w-3" />
            {formatDistanceToNow(new Date(e.at), { addSuffix: true })}
          </div>
        </div>
      ))}
    </div>
  );
}
