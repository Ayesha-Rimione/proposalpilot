import { createFileRoute, useParams } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { listRequirements } from "@/lib/api.functions";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { useLang, translateRequirement } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/projects/$id/draft")({
  component: DraftPage,
});

const CATEGORIES = ["eligibility", "compliance", "deliverable", "deadline"] as const;
type Category = (typeof CATEGORIES)[number];

function DraftPage() {
  const { id } = useParams({ from: "/_authenticated/projects/$id" });
  const { lang, T } = useLang();
  const list = useServerFn(listRequirements);
  const { data: reqs = [], isLoading } = useQuery({
    queryKey: ["requirements", id],
    queryFn: () => list({ data: { project_id: id } }),
  });

  const titleFor = (c: Category): string =>
    c === "eligibility" ? T.catEligibility :
    c === "compliance" ? T.catCompliance :
    c === "deliverable" ? T.catDeliverable : T.catDeadline;

  if (isLoading) return <div className="h-64 bg-muted animate-pulse rounded-lg" />;

  return (
    <div className="space-y-6">
      <div className="rounded-lg p-4 text-sm" style={{ background: "#F8FAFF", border: "1px solid #E2E8F0", color: "#475569" }}>
        {T.draftIntro}
      </div>
      {CATEGORIES.map((cat) => (
        <DraftSection
          key={cat}
          projectId={id}
          category={cat}
          title={titleFor(cat)}
          T={T}
          lang={lang}
          requirements={(reqs as any[]).filter((r) => r.category === cat)}
        />
      ))}
    </div>
  );
}

function DraftSection({
  projectId,
  category,
  title,
  requirements,
  T,
  lang,
}: {
  projectId: string;
  category: Category;
  title: string;
  requirements: any[];
  T: any;
  lang: "en" | "bn";
}) {
  const storageKey = `draft:${projectId}:${category}:${lang}`;
  const [text, setText] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") setText(localStorage.getItem(storageKey) ?? "");
  }, [storageKey]);

  const save = (v: string) => {
    setText(v);
    localStorage.setItem(storageKey, v);
  };

  const generate = () => {
    if (requirements.length === 0) return;
    const bullets = requirements
      .slice(0, 6)
      .map((r) => `• ${translateRequirement(r.requirement_text, lang)}`)
      .join("\n");
    const draft = `## ${title}\n\n${T.draftAddresses}\n\n${bullets}\n\n${T.draftExpand}`;
    save(draft);
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="rounded-lg bg-white" style={{ border: "1px solid #E2E8F0" }}>
      <div className="px-5 py-3 flex items-center justify-between border-b" style={{ borderColor: "#E2E8F0" }}>
        <div>
          <h3 style={{ fontWeight: 600, color: "#0F172A" }}>{title}</h3>
          <div className="text-xs" style={{ color: "#64748B" }}>
            {requirements.length} {T.relatedReqs} · {wordCount} {T.words}
          </div>
        </div>
        {!text && (
          <Button size="sm" variant="outline" onClick={generate}>
            <Sparkles className="h-3.5 w-3.5 mr-1.5" /> {T.generateAI}
          </Button>
        )}
      </div>
      <textarea
        value={text}
        onChange={(e) => save(e.target.value)}
        placeholder={`${T.startDrafting} ${title.toLowerCase()}…`}
        className="w-full p-5 text-sm outline-none resize-y min-h-[180px] rounded-b-lg"
        style={{ color: "#0F172A", fontFamily: "Inter, sans-serif" }}
      />
    </div>
  );
}
