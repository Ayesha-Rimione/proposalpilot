import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { listProjects, createProject } from "@/lib/api.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { FileText, Plus, Calendar, AlertTriangle, Info, Sparkles } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { useLang, formatTaka, translateProjectName, translateFunder } from "@/lib/i18n";
import { scoringBand, SCORING_LEGEND } from "@/lib/scoring-band";

export const Route = createFileRoute("/_authenticated/dashboard")({
  ssr: false,
  head: () => ({ meta: [{ title: "Dashboard — ProposalPilot" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { lang, T } = useLang();
  const list = useServerFn(listProjects);
  const { data: projects = [], isLoading, refetch } = useQuery({
    queryKey: ["projects"],
    queryFn: () => list(),
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "#0F172A" }}>{T.yourProposals}</h1>
          <p className="text-sm" style={{ color: "#64748B" }}>{T.yourProposalsSub}</p>
        </div>
        <NewProjectDialog onCreated={() => refetch()} T={T} />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div
          className="rounded-xl p-12 text-center space-y-4 bg-white"
          style={{ border: "1px dashed #CBD5E1" }}
        >
          <div
            className="h-12 w-12 rounded-full mx-auto inline-flex items-center justify-center"
            style={{ background: "#F1F5F9" }}
          >
            <Sparkles className="h-6 w-6" style={{ color: "#1B2B5E" }} />
          </div>
          <div>
            <h3 style={{ color: "#0F172A", fontWeight: 600, fontSize: 18 }}>{T.emptyTitle}</h3>
            <p className="text-sm mt-1.5 max-w-md mx-auto" style={{ color: "#64748B" }}>
              {T.emptyBody}
            </p>
          </div>
          <NewProjectDialog onCreated={() => refetch()} T={T} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((p: any) => (
            <ProjectCard key={p.id} project={p} T={T} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project: p, T, lang }: { project: any; T: any; lang: "en" | "bn" }) {
  const daysLeft = p.deadline ? differenceInDays(new Date(p.deadline), new Date()) : null;
  const urgent = daysLeft !== null && daysLeft >= 0 && daysLeft < 7;
  const r = p.readiness;
  const score: number | null = r?.score ?? null;
  const met = r?.met ?? 0;
  const partial = r?.partial ?? 0;
  const missing = r?.missing ?? 0;
  const total = met + partial + missing;

  const band = scoringBand(score);
  const badge = { bg: band.bg, fg: band.fg, label: band.label };

  const displayName = translateProjectName(p.name, lang);
  const displayFunder = p.funder ? translateFunder(p.funder, p.name, lang) : null;


  return (
    <Link
      to="/projects/$id"
      params={{ id: p.id }}
      className="block rounded-lg p-5 bg-white space-y-4 transition-all hover:shadow-md"
      style={{ border: "1px solid #E2E8F0" }}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold leading-snug" style={{ color: "#0F172A" }}>
          {displayName}
        </h3>
        <div className="flex items-center gap-1.5 shrink-0">
          <div
            className="text-xs font-semibold px-2.5 py-1 rounded-full text-center"
            style={{ background: badge.bg, color: badge.fg, minWidth: 64 }}
          >
            <div style={{ fontSize: 13, lineHeight: 1.1 }}>{score === null ? "--" : score}</div>
            <div style={{ fontSize: 9, fontWeight: 500, marginTop: 1 }}>{badge.label}</div>
          </div>
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                  className="p-1 rounded-full hover:bg-muted"
                  aria-label="readiness"
                >
                  <Info className="h-3.5 w-3.5" style={{ color: "#94A3B8" }} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="left" className="text-xs">
                <ul className="space-y-1">
                  {SCORING_LEGEND.map((l) => (
                    <li key={l.label} className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded" style={{ background: l.bg, color: l.fg, fontWeight: 600 }}>
                        {l.range}
                      </span>
                      <span>{l.label}</span>
                    </li>
                  ))}
                </ul>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {displayFunder && (
        <p className="text-sm" style={{ color: "#475569" }}>
          {displayFunder}
        </p>
      )}

      <div className="grid grid-cols-3 gap-3">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-wide" style={{ color: "#64748B" }}>
            {T.grantValue}
          </div>
          <div className="text-sm font-semibold mt-0.5" style={{ color: "#0F172A" }}>
            {formatTaka(p.grant_amount, lang)}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-medium uppercase tracking-wide" style={{ color: "#64748B" }}>
            {T.deadline}
          </div>
          <div
            className="text-sm font-semibold mt-0.5 flex items-center gap-1"
            style={{ color: urgent ? "#DC2626" : "#0F172A" }}
          >
            {urgent ? (
              <AlertTriangle className="h-3.5 w-3.5" />
            ) : (
              <Calendar className="h-3.5 w-3.5" style={{ color: "#64748B" }} />
            )}
            {p.deadline ? format(new Date(p.deadline), "MMM d, yyyy") : "—"}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-medium uppercase tracking-wide" style={{ color: "#64748B" }}>
            {T.readiness}
          </div>
          <div className="text-sm font-semibold mt-0.5" style={{ color: "#0F172A" }}>
            {score === null ? "—" : `${score}/100`}
          </div>
        </div>
      </div>

      {total > 0 && (
        <div className="space-y-1.5">
          <div className="flex w-full overflow-hidden" style={{ height: 6, borderRadius: 3 }}>
            <div style={{ width: `${(met / total) * 100}%`, background: "#16A34A" }} />
            <div style={{ width: `${(partial / total) * 100}%`, background: "#D97706" }} />
            <div style={{ width: `${(missing / total) * 100}%`, background: "#DC2626" }} />
          </div>
          <div className="flex items-center gap-3 text-[11px]" style={{ color: "#475569" }}>
            <span><span style={{ color: "#15803D", fontWeight: 600 }}>{met}</span> {T.statusMet}</span>
            <span><span style={{ color: "#92400E", fontWeight: 600 }}>{partial}</span> {T.statusPartial}</span>
            <span><span style={{ color: "#991B1B", fontWeight: 600 }}>{missing}</span> {T.statusMissing}</span>
          </div>
        </div>
      )}
    </Link>
  );
}

function NewProjectDialog({ onCreated, T }: { onCreated: () => void; T: any }) {
  const create = useServerFn(createProject);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [funder, setFunder] = useState("");
  const [deadline, setDeadline] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const project = await create({
        data: {
          name,
          funder: funder || undefined,
          deadline: deadline ? new Date(deadline).toISOString() : undefined,
          grant_amount: amount ? Number(amount) : undefined,
        },
      });
      setOpen(false);
      onCreated();
      navigate({ to: "/projects/$id", params: { id: project.id } });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          {T.newProject}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{T.createProject}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">{T.projectName}</Label>
            <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder={T.projectNamePlaceholder} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="funder">{T.funder}</Label>
            <Input id="funder" value={funder} onChange={(e) => setFunder(e.target.value)} placeholder={T.funderPlaceholder} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="deadline">{T.deadline}</Label>
              <Input id="deadline" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">{T.grantAmountTaka}</Label>
              <Input id="amount" type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="25000000" />
            </div>
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? T.creating : T.createProject}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
