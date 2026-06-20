import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { calculateReadiness } from "@/lib/scoring";

// ---------- Projects ----------

export const listProjects = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("projects")
      .select("id, name, funder, deadline, grant_amount, created_at")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);

    const { data: scores } = await context.supabase
      .from("readiness_scores")
      .select("project_id, score, met, partial, missing, mandatory_missing");
    const scoreMap = new Map(scores?.map((s) => [s.project_id, s]) ?? []);
    return (data ?? []).map((p) => ({ ...p, readiness: scoreMap.get(p.id) ?? null }));
  });

export const getProject = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: project, error } = await context.supabase
      .from("projects")
      .select("*")
      .eq("id", data.id)
      .single();
    if (error) throw new Error(error.message);

    const { data: documents } = await context.supabase
      .from("documents")
      .select("*")
      .eq("project_id", data.id)
      .order("created_at", { ascending: false });

    const { data: readiness } = await context.supabase
      .from("readiness_scores")
      .select("*")
      .eq("project_id", data.id)
      .maybeSingle();

    return { project, documents: documents ?? [], readiness };
  });

export const createProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: {
    name: string;
    funder?: string;
    deadline?: string;
    grant_amount?: number;
  }) =>
    z
      .object({
        name: z.string().min(1).max(200),
        funder: z.string().max(200).optional(),
        deadline: z.string().optional(),
        grant_amount: z.number().nonnegative().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: project, error } = await context.supabase
      .from("projects")
      .insert({
        user_id: context.userId,
        name: data.name,
        funder: data.funder ?? null,
        deadline: data.deadline ?? null,
        grant_amount: data.grant_amount ?? null,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return project;
  });

// ---------- Documents & Extraction ----------

export const createDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { project_id: string; file_name: string; extracted_text: string; page_count: number }) =>
    z
      .object({
        project_id: z.string().uuid(),
        file_name: z.string().min(1).max(255),
        extracted_text: z.string().min(1).max(800_000),
        page_count: z.number().int().min(1).max(2000),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    if (data.extracted_text.trim().length < 500) {
      const { data: doc } = await context.supabase
        .from("documents")
        .insert({
          project_id: data.project_id,
          file_name: data.file_name,
          page_count: data.page_count,
          processing_status: "failed",
          error_message: "PDF appears image-based — upload a text-searchable PDF.",
        })
        .select()
        .single();
      return { document: doc, ok: false };
    }

    const { data: doc, error } = await context.supabase
      .from("documents")
      .insert({
        project_id: data.project_id,
        file_name: data.file_name,
        page_count: data.page_count,
        extracted_text: data.extracted_text,
        processing_status: "processing",
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return { document: doc, ok: true };
  });

const REQUIREMENT_SYSTEM_PROMPT = `You extract compliance requirements from grant RFP / NOFO documents.
Return ONLY valid JSON. No markdown. No prose. No code fences.
Shape: { "requirements": [{ "requirement_text": string, "category": "eligibility"|"compliance"|"deliverable"|"deadline", "is_mandatory": boolean, "page_reference": string }] }
Rules:
- Extract only explicit requirements (words like "must", "shall", "required", "applicant will").
- Do NOT infer or hallucinate.
- If a specific page is visible near the requirement, include it as e.g. "p.12". Otherwise use "unspecified".
- Aim for 5-15 requirements per chunk; never fewer than 1 if the chunk has any requirement language.`;

interface RequirementJson {
  requirement_text: string;
  category: "eligibility" | "compliance" | "deliverable" | "deadline";
  is_mandatory: boolean;
  page_reference: string;
}

async function extractChunk(chunk: string, apiKey: string): Promise<RequirementJson[]> {
  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash-lite",
      messages: [
        { role: "system", content: REQUIREMENT_SYSTEM_PROMPT },
        { role: "user", content: `Extract all compliance requirements from this RFP section:\n\n${chunk}` },
      ],
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`AI gateway ${res.status}: ${body.slice(0, 200)}`);
  }
  const json = await res.json();
  const content: string = json?.choices?.[0]?.message?.content ?? "{}";
  const cleaned = content.replace(/```json\n?|\n?```/g, "").trim();
  try {
    const parsed = JSON.parse(cleaned);
    const arr = Array.isArray(parsed) ? parsed : parsed.requirements;
    if (!Array.isArray(arr)) return [];
    return arr.filter(
      (r): r is RequirementJson =>
        r &&
        typeof r.requirement_text === "string" &&
        ["eligibility", "compliance", "deliverable", "deadline"].includes(r.category),
    );
  } catch {
    return [];
  }
}

export const extractRequirements = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { document_id: string }) =>
    z.object({ document_id: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("LOVABLE_API_KEY missing");

    const { data: doc, error } = await context.supabase
      .from("documents")
      .select("id, project_id, extracted_text, processing_status")
      .eq("id", data.document_id)
      .single();
    if (error || !doc) throw new Error("Document not found");
    if (!doc.extracted_text) throw new Error("No extracted text on document");

    // Chunk to ~48k chars (≈12k tokens), max 6 chunks for cost control.
    const CHUNK_SIZE = 48_000;
    const chunks: string[] = [];
    for (let i = 0; i < doc.extracted_text.length && chunks.length < 6; i += CHUNK_SIZE) {
      chunks.push(doc.extracted_text.slice(i, i + CHUNK_SIZE));
    }

    try {
      const allReqs: RequirementJson[] = [];
      for (const chunk of chunks) {
        const reqs = await extractChunk(chunk, apiKey);
        allReqs.push(...reqs);
      }

      if (allReqs.length === 0) {
        await context.supabase
          .from("documents")
          .update({
            processing_status: "failed",
            error_message: "AI returned no requirements — try a different PDF.",
          })
          .eq("id", doc.id);
        return { ok: false, count: 0 };
      }

      const reqRows = allReqs.map((r) => ({
        document_id: doc.id,
        project_id: doc.project_id,
        requirement_text: r.requirement_text.slice(0, 2000),
        category: r.category,
        is_mandatory: !!r.is_mandatory,
        page_reference: r.page_reference?.slice(0, 50) ?? "unspecified",
      }));

      const { data: inserted, error: insertErr } = await context.supabase
        .from("extracted_requirements")
        .insert(reqRows)
        .select("id");
      if (insertErr) throw new Error(insertErr.message);

      const checkRows = (inserted ?? []).map((r) => ({
        requirement_id: r.id,
        project_id: doc.project_id,
        status: "MISSING" as const,
      }));
      await context.supabase.from("compliance_checks").insert(checkRows);

      await context.supabase
        .from("documents")
        .update({ processing_status: "complete", error_message: null })
        .eq("id", doc.id);

      // Initial readiness score
      await recalcReadiness(context.supabase, doc.project_id);

      return { ok: true, count: inserted?.length ?? 0 };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      await context.supabase
        .from("documents")
        .update({ processing_status: "failed", error_message: msg.slice(0, 500) })
        .eq("id", doc.id);
      throw e;
    }
  });

// ---------- Requirements / Compliance ----------

export const listRequirements = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { project_id: string }) =>
    z.object({ project_id: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: reqs, error } = await context.supabase
      .from("extracted_requirements")
      .select("*, compliance_checks(id, status, evidence, updated_at)")
      .eq("project_id", data.project_id)
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return reqs ?? [];
  });

export const addManualRequirement = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: {
    project_id: string;
    requirement_text: string;
    category: "eligibility" | "compliance" | "deliverable" | "deadline";
    is_mandatory: boolean;
  }) =>
    z
      .object({
        project_id: z.string().uuid(),
        requirement_text: z.string().min(3).max(2000),
        category: z.enum(["eligibility", "compliance", "deliverable", "deadline"]),
        is_mandatory: z.boolean(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: req, error } = await context.supabase
      .from("extracted_requirements")
      .insert({
        project_id: data.project_id,
        document_id: null,
        requirement_text: data.requirement_text,
        category: data.category,
        is_mandatory: data.is_mandatory,
        page_reference: "manual",
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    await context.supabase
      .from("compliance_checks")
      .insert({ requirement_id: req.id, project_id: data.project_id, status: "MISSING" });
    await recalcReadiness(context.supabase, data.project_id);
    return { ok: true };
  });

export const updateCompliance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { check_id: string; status?: "MET" | "PARTIAL" | "MISSING"; evidence?: string }) =>
    z
      .object({
        check_id: z.string().uuid(),
        status: z.enum(["MET", "PARTIAL", "MISSING"]).optional(),
        evidence: z.string().max(2000).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const update: { updated_at: string; status?: "MET" | "PARTIAL" | "MISSING"; evidence?: string } = {
      updated_at: new Date().toISOString(),
    };
    if (data.status) update.status = data.status;
    if (data.evidence !== undefined) update.evidence = data.evidence;

    const { data: updated, error } = await context.supabase
      .from("compliance_checks")
      .update(update)
      .eq("id", data.check_id)
      .select("project_id")
      .single();
    if (error) throw new Error(error.message);

    const score = await recalcReadiness(context.supabase, updated.project_id);
    return { ok: true, ...score };
  });

// ---------- Readiness ----------

async function recalcReadiness(supabase: any, projectId: string) {
  const { data: rows } = await supabase
    .from("compliance_checks")
    .select("status, extracted_requirements!inner(is_mandatory)")
    .eq("project_id", projectId);

  const checks =
    rows?.map((r: any) => ({
      status: r.status as "MET" | "PARTIAL" | "MISSING",
      is_mandatory: r.extracted_requirements.is_mandatory as boolean,
    })) ?? [];

  const result = calculateReadiness(checks);
  await supabase.from("readiness_scores").upsert({
    project_id: projectId,
    score: result.score,
    met: result.met,
    partial: result.partial,
    missing: result.missing,
    mandatory_missing: result.mandatory_missing,
    calculated_at: new Date().toISOString(),
  });
  return result;
}

export const getReadiness = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { project_id: string }) =>
    z.object({ project_id: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    return recalcReadiness(context.supabase, data.project_id);
  });
