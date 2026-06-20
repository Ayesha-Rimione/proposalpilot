import { createFileRoute, useParams } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { listRequirements, updateCompliance } from "@/lib/api.functions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Download } from "lucide-react";
import { useLang, translateRequirement } from "@/lib/i18n";

const STATUS_COLORS: Record<string, { bg: string; fg: string }> = {
  MET: { bg: "#DCFCE7", fg: "#15803D" },
  PARTIAL: { bg: "#FEF3C7", fg: "#92400E" },
  MISSING: { bg: "#FEE2E2", fg: "#991B1B" },
};

export const Route = createFileRoute("/_authenticated/projects/$id/compliance")({
  component: CompliancePage,
});

function CompliancePage() {
  const { id } = useParams({ from: "/_authenticated/projects/$id" });
  const { lang, T } = useLang();
  const list = useServerFn(listRequirements);
  const update = useServerFn(updateCompliance);
  const queryClient = useQueryClient();

  const { data: reqs = [], isLoading } = useQuery({
    queryKey: ["requirements", id],
    queryFn: () => list({ data: { project_id: id } }),
  });

  const onChange = async (checkId: string, fields: { status?: "MET" | "PARTIAL" | "MISSING"; evidence?: string }) => {
    await update({ data: { check_id: checkId, ...fields } });
    queryClient.invalidateQueries({ queryKey: ["requirements", id] });
    queryClient.invalidateQueries({ queryKey: ["readiness", id] });
    queryClient.invalidateQueries({ queryKey: ["project", id] });
  };

  if (isLoading) return <div className="h-64 bg-muted animate-pulse rounded-lg" />;

  if (reqs.length === 0) {
    return (
      <div className="border border-dashed rounded-lg p-12 text-center text-sm" style={{ color: "#64748B" }}>
        {T.noReqsYet}
      </div>
    );
  }

  const statusLabel = (s: string) =>
    s === "MET" ? T.statusMet : s === "PARTIAL" ? T.statusPartial : T.statusMissing;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm" style={{ color: "#64748B" }}>
          {reqs.length} {T.reqFound}
        </p>
        <a
          href={`/api/projects/${id}/export-compliance`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg text-sm text-white transition-colors"
          style={{ background: "#1B2B5E", fontWeight: 500 }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "#2563EB")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "#1B2B5E")}
        >
          <Download className="h-4 w-4" /> {T.downloadPDF}
        </a>
      </div>
      <div className="rounded-lg overflow-hidden bg-white" style={{ border: "1px solid #E2E8F0" }}>
        <table className="w-full text-sm">
          <thead style={{ background: "#1B2B5E", color: "white" }}>
            <tr>
              <th className="text-left px-4 py-3 w-1/2" style={{ fontWeight: 500, fontSize: 13 }}>{T.requirements}</th>
              <th className="text-left px-4 py-3 w-40" style={{ fontWeight: 500, fontSize: 13 }}>{T.score}</th>
              <th className="text-left px-4 py-3" style={{ fontWeight: 500, fontSize: 13 }}>{T.evidence}</th>
            </tr>
          </thead>
          <tbody>
            {reqs.map((r: any) => {
              const check = r.compliance_checks?.[0];
              if (!check) return null;
              const c = STATUS_COLORS[check.status];
              return (
                <tr
                  key={r.id}
                  className="transition-colors"
                  style={{ borderTop: "1px solid #E2E8F0" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#F8FAFF")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <td className="px-4 py-3 align-top">
                    <div className="line-clamp-2" style={{ color: "#0F172A" }} title={translateRequirement(r.requirement_text, lang)}>
                      {translateRequirement(r.requirement_text, lang)}
                    </div>
                    <div className="mt-1.5 flex items-center gap-2 flex-wrap" style={{ fontSize: 11 }}>
                      <span style={{ color: "#64748B" }}>{r.category} · {T.pageRef} {r.page_reference}</span>
                      {r.is_mandatory ? (
                        <span
                          className="px-2 py-0.5 rounded-full"
                          style={{ background: "#FEF3C7", color: "#92400E", fontWeight: 500 }}
                        >
                          {T.required}
                        </span>
                      ) : (
                        <span
                          className="px-2 py-0.5 rounded-full"
                          style={{ background: "#F1F5F9", color: "#475569", fontWeight: 500 }}
                        >
                          {T.optional}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <Select
                      value={check.status}
                      onValueChange={(v) => onChange(check.id, { status: v as "MET" | "PARTIAL" | "MISSING" })}
                    >
                      <SelectTrigger
                        className="h-9 rounded-full border-0 text-xs"
                        style={{ background: c.bg, color: c.fg, fontWeight: 600, paddingLeft: 14, paddingRight: 10 }}
                      >
                        <SelectValue>{statusLabel(check.status)}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MET">{T.statusMet}</SelectItem>
                        <SelectItem value="PARTIAL">{T.statusPartial}</SelectItem>
                        <SelectItem value="MISSING">{T.statusMissing}</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <Input
                      defaultValue={check.evidence ?? ""}
                      placeholder={T.evidencePlaceholder}
                      onBlur={(e) => {
                        if (e.target.value !== (check.evidence ?? "")) {
                          onChange(check.id, { evidence: e.target.value });
                        }
                      }}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
