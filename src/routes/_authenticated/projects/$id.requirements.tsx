import { createFileRoute, useParams } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { addManualRequirement, listRequirements, updateCompliance } from "@/lib/api.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { useLang, translateRequirement } from "@/lib/i18n";

const CATEGORY_STYLES: Record<string, string> = {
  eligibility: "bg-blue-100 text-blue-800",
  compliance: "bg-purple-100 text-purple-800",
  deliverable: "bg-teal-100 text-teal-800",
  deadline: "bg-amber-100 text-amber-800",
};

const STATUS_COLORS: Record<string, { bg: string; fg: string }> = {
  MET: { bg: "#DCFCE7", fg: "#15803D" },
  PARTIAL: { bg: "#FEF3C7", fg: "#92400E" },
  MISSING: { bg: "#FEE2E2", fg: "#991B1B" },
};

export const Route = createFileRoute("/_authenticated/projects/$id/requirements")({
  component: RequirementsPage,
});

function RequirementsPage() {
  const { id } = useParams({ from: "/_authenticated/projects/$id" });
  const { lang, T } = useLang();
  const list = useServerFn(listRequirements);
  const update = useServerFn(updateCompliance);
  const queryClient = useQueryClient();
  const { data: reqs = [], isLoading } = useQuery({
    queryKey: ["requirements", id],
    queryFn: () => list({ data: { project_id: id } }),
    refetchInterval: (q) => ((q.state.data?.length ?? 0) === 0 ? 3000 : false),
  });

  const mandatoryCount = (reqs as any[]).filter((r) => r.is_mandatory).length;

  const onStatusChange = async (checkId: string, status: "MET" | "PARTIAL" | "MISSING") => {
    await update({ data: { check_id: checkId, status } });
    queryClient.invalidateQueries({ queryKey: ["requirements", id] });
    queryClient.invalidateQueries({ queryKey: ["readiness", id] });
    queryClient.invalidateQueries({ queryKey: ["project", id] });
  };

  const statusLabel = (s: string) =>
    s === "MET" ? T.statusMet : s === "PARTIAL" ? T.statusPartial : T.statusMissing;

  if (isLoading) return <div className="h-64 bg-muted animate-pulse rounded-lg" />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm" style={{ color: "#64748B" }}>
          {(reqs as any[]).length} {T.reqFound} ({mandatoryCount} {T.mandatory})
        </p>
        <AddRequirementDialog projectId={id} T={T} onAdded={() => {
          queryClient.invalidateQueries({ queryKey: ["requirements", id] });
          queryClient.invalidateQueries({ queryKey: ["readiness", id] });
          queryClient.invalidateQueries({ queryKey: ["project", id] });
        }} />
      </div>

      {(reqs as any[]).length === 0 ? (
        <div className="border border-dashed rounded-lg p-12 text-center text-sm" style={{ color: "#64748B" }}>
          {T.noReqsYet}
        </div>
      ) : (
        <div className="rounded-lg overflow-hidden bg-white" style={{ border: "1px solid #E2E8F0" }}>
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs" style={{ color: "#64748B" }}>
              <tr>
                <th className="text-left px-3 py-2 w-10">#</th>
                <th className="text-left px-3 py-2">{T.requirementLabel}</th>
                <th className="text-left px-3 py-2">{T.category}</th>
                <th className="text-left px-3 py-2">{T.mandatory}</th>
                <th className="text-left px-3 py-2">{T.page}</th>
                <th className="text-left px-3 py-2 w-40">{T.score}</th>
              </tr>
            </thead>
            <tbody>
              {(reqs as any[]).map((r, i) => {
                const check = r.compliance_checks?.[0];
                const status: "MET" | "PARTIAL" | "MISSING" = check?.status ?? "MISSING";
                const c = STATUS_COLORS[status];
                const text = translateRequirement(r.requirement_text, lang);
                return (
                  <tr key={r.id} className="border-t hover:bg-muted/30">
                    <td className="px-3 py-2" style={{ color: "#64748B" }}>{i + 1}</td>
                    <td className="px-3 py-2 max-w-md">
                      <div title={text} className="line-clamp-2">{text}</div>
                    </td>
                    <td className="px-3 py-2">
                      <span className={`text-xs px-2 py-0.5 rounded ${CATEGORY_STYLES[r.category] ?? "bg-muted"}`}>
                        {r.category}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-xs">{r.is_mandatory ? T.yes : T.no}</td>
                    <td className="px-3 py-2 text-xs" style={{ color: "#64748B" }}>{r.page_reference}</td>
                    <td className="px-3 py-2">
                      {check ? (
                        <Select value={status} onValueChange={(v) => onStatusChange(check.id, v as any)}>
                          <SelectTrigger
                            className="h-8 rounded-full border-0 text-xs"
                            style={{ background: c.bg, color: c.fg, fontWeight: 600 }}
                          >
                            <SelectValue>{statusLabel(status)}</SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="MET">{T.statusMet}</SelectItem>
                            <SelectItem value="PARTIAL">{T.statusPartial}</SelectItem>
                            <SelectItem value="MISSING">{T.statusMissing}</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <span className="text-xs" style={{ color: "#64748B" }}>—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AddRequirementDialog({ projectId, onAdded, T }: { projectId: string; onAdded: () => void; T: any }) {
  const add = useServerFn(addManualRequirement);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [category, setCategory] = useState<"eligibility" | "compliance" | "deliverable" | "deadline">("compliance");
  const [mandatory, setMandatory] = useState(true);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await add({
        data: { project_id: projectId, requirement_text: text, category, is_mandatory: mandatory },
      });
      setOpen(false);
      setText("");
      setCategory("compliance");
      setMandatory(true);
      onAdded();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Plus className="h-4 w-4 mr-1.5" /> {T.addRequirement}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{T.addManualReq}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="req-text">{T.requirementLabel}</Label>
            <Input id="req-text" required value={text} onChange={(e) => setText(e.target.value)} placeholder={T.placeholderReq} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>{T.category}</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="eligibility">eligibility</SelectItem>
                  <SelectItem value="compliance">compliance</SelectItem>
                  <SelectItem value="deliverable">deliverable</SelectItem>
                  <SelectItem value="deadline">deadline</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{T.mandatory}?</Label>
              <Select value={mandatory ? "yes" : "no"} onValueChange={(v) => setMandatory(v === "yes")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">{T.yes}</SelectItem>
                  <SelectItem value="no">{T.no}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? T.adding : T.addRequirement}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
