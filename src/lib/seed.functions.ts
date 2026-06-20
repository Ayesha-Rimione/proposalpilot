import { createServerFn } from "@tanstack/react-start";

// Bangladeshi demo seed. Creates / refreshes the demo user with 4 realistic
// projects: an LGED tender, a UNDP climate grant, a Grameenphone CSR
// initiative, and an SME Foundation women entrepreneur grant. Idempotent —
// wipes the demo user's existing projects and re-inserts.
export const seedDemo = createServerFn({ method: "POST" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const email = "sarah@proposalpilot.demo";
  const password = "Demo1234!";

  // 1. ensure user
  let userId: string | undefined;
  const { data: existing } = await supabaseAdmin.auth.admin.listUsers();
  const found = existing.users.find((u) => u.email === email);
  if (found) {
    userId = found.id;
  } else {
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: "Farah Rahman" },
    });
    if (error) throw new Error(`createUser: ${error.message}`);
    userId = created.user.id;
  }

  // 2. wipe demo user's prior projects (cascades through fk in schema)
  const { data: prior } = await supabaseAdmin.from("projects").select("id").eq("user_id", userId);
  const priorIds = (prior ?? []).map((p) => p.id);
  if (priorIds.length > 0) {
    await supabaseAdmin.from("compliance_checks").delete().in("project_id", priorIds);
    await supabaseAdmin.from("readiness_scores").delete().in("project_id", priorIds);
    await supabaseAdmin.from("extracted_requirements").delete().in("project_id", priorIds);
    await supabaseAdmin.from("documents").delete().in("project_id", priorIds);
    await supabaseAdmin.from("projects").delete().in("id", priorIds);
  }

  const today = new Date();
  const inDays = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    return d.toISOString();
  };

  type Req = {
    requirement_text: string;
    category: "eligibility" | "compliance" | "deliverable" | "deadline";
    is_mandatory: boolean;
    page_reference: string;
    // status pre-assigned to make readiness numbers realistic
    status: "MET" | "PARTIAL" | "MISSING";
    evidence?: string;
  };

  type Seed = {
    name: string;
    funder: string;
    deadline: string;
    grant_amount: number;
    doc: { file_name: string; page_count: number };
    draft_progress: number; // 0..1
    requirements: Req[];
  };

  const projects: Seed[] = [
    // 1. LGED Tender — at risk, due in 5 days
    {
      name: "LGED Rural Infrastructure Tender 2026",
      funder: "Local Government Engineering Department (LGED)",
      deadline: inDays(5),
      grant_amount: 32_50_00_000, // ৳32.5 crore
      doc: { file_name: "LGED-Tender-RIIP-2026-Notice.pdf", page_count: 64 },
      draft_progress: 0.45,
      requirements: [
        { requirement_text: "Bidder must be enlisted with LGED as a Class-A or Class-B civil works contractor.", category: "eligibility", is_mandatory: true, page_reference: "p.6", status: "MET", evidence: "Class-A enlistment certificate dated 12 Jan 2024." },
        { requirement_text: "Bidder shall submit a valid Tax Identification Number (TIN) certificate.", category: "eligibility", is_mandatory: true, page_reference: "p.7", status: "MET", evidence: "TIN 412-099-5571 attached." },
        { requirement_text: "Bidder shall submit a valid VAT registration (BIN) certificate.", category: "eligibility", is_mandatory: true, page_reference: "p.7", status: "MET", evidence: "BIN 000123456-0101." },
        { requirement_text: "Bidder must furnish bank solvency certificate not older than 6 months from a scheduled bank in Bangladesh.", category: "eligibility", is_mandatory: true, page_reference: "p.8", status: "MET", evidence: "Sonali Bank Ltd, Motijheel — 14 May 2026." },
        { requirement_text: "Bidder shall demonstrate completion of at least 3 similar rural road or culvert works in the last 5 years.", category: "eligibility", is_mandatory: true, page_reference: "p.9", status: "PARTIAL", evidence: "2 of 3 documented; collecting completion certificate for Tangail-Madhupur road." },
        { requirement_text: "Bid security of 2% of quoted price shall accompany the bid as a bank guarantee or pay order.", category: "compliance", is_mandatory: true, page_reference: "p.18", status: "MET", evidence: "BG #SB/2026/00412 issued by Sonali Bank." },
        { requirement_text: "Bidder shall submit detailed work schedule with monthly milestones for the 18-month project period.", category: "deliverable", is_mandatory: true, page_reference: "p.22", status: "MET" },
        { requirement_text: "Bidder must comply with PPR-2008 e-GP submission requirements via the CPTU portal.", category: "compliance", is_mandatory: true, page_reference: "p.24", status: "MET" },
        { requirement_text: "Provide list of key personnel: site engineer, surveyor, safety officer, with CVs.", category: "deliverable", is_mandatory: true, page_reference: "p.28", status: "MISSING" },
        { requirement_text: "Provide list of owned and leased equipment (rollers, mixers, vibrators) with proof.", category: "deliverable", is_mandatory: false, page_reference: "p.30", status: "MET" },
        { requirement_text: "Quality assurance plan in line with Bangladesh Standards for rural roads.", category: "compliance", is_mandatory: false, page_reference: "p.34", status: "PARTIAL", evidence: "Draft QA plan v1 circulated for internal review." },
        { requirement_text: "Environmental management plan addressing soil, drainage and labour safety.", category: "compliance", is_mandatory: false, page_reference: "p.36", status: "MISSING" },
        { requirement_text: "Tender submission deadline: 26 July 2026, 12:00 noon at LGED Bhaban, Agargaon.", category: "deadline", is_mandatory: true, page_reference: "p.4", status: "MET" },
        { requirement_text: "Bid opening will be conducted publicly on the same day at 12:30 PM.", category: "deadline", is_mandatory: false, page_reference: "p.4", status: "MET" },
        { requirement_text: "Performance security of 10% of contract value within 14 days of award.", category: "compliance", is_mandatory: true, page_reference: "p.41", status: "MISSING" },
      ],
    },

    // 2. UNDP grant — comfortable, in 45 days
    {
      name: "UNDP Climate Resilience Grant — Coastal Bangladesh",
      funder: "United Nations Development Programme (UNDP)",
      deadline: inDays(45),
      grant_amount: 4_80_00_000, // ৳4.8 crore
      doc: { file_name: "UNDP-CRG-Coastal-BD-CallForProposals.pdf", page_count: 92 },
      draft_progress: 0.30,
      requirements: [
        { requirement_text: "Applicant must be a Bangladesh-registered NGO with NGO Affairs Bureau (NGOAB) approval.", category: "eligibility", is_mandatory: true, page_reference: "p.11", status: "MET", evidence: "NGOAB Reg #2789 — renewed 2025." },
        { requirement_text: "Applicant must demonstrate at least 5 years of climate adaptation work in coastal districts.", category: "eligibility", is_mandatory: true, page_reference: "p.12", status: "MET" },
        { requirement_text: "Submit audited financial statements for the last 3 fiscal years.", category: "eligibility", is_mandatory: true, page_reference: "p.13", status: "MET", evidence: "FY 2023, 2024, 2025 — Hoda Vasi Chowdhury." },
        { requirement_text: "Project must target Khulna, Satkhira, or Bagerhat districts.", category: "eligibility", is_mandatory: true, page_reference: "p.15", status: "MET" },
        { requirement_text: "Provide a detailed logframe with SMART outcome indicators.", category: "deliverable", is_mandatory: true, page_reference: "p.27", status: "PARTIAL", evidence: "Outcome 1 and 2 complete; outcome 3 still being defined." },
        { requirement_text: "Budget narrative must follow UNDP cost categories with admin cap of 7%.", category: "compliance", is_mandatory: true, page_reference: "p.34", status: "MET" },
        { requirement_text: "Mandatory gender mainstreaming plan with disaggregated targets.", category: "compliance", is_mandatory: true, page_reference: "p.41", status: "PARTIAL" },
        { requirement_text: "Environmental and social safeguards screening per UNDP SES policy.", category: "compliance", is_mandatory: true, page_reference: "p.46", status: "MISSING" },
        { requirement_text: "Sustainability and exit strategy covering 24 months post-project.", category: "deliverable", is_mandatory: true, page_reference: "p.52", status: "MET" },
        { requirement_text: "MoU with at least one local government partner (Union Parishad or Upazila).", category: "deliverable", is_mandatory: true, page_reference: "p.55", status: "MET", evidence: "MoU with Koyra Upazila Parishad signed 02 Apr 2026." },
        { requirement_text: "Provide community consultation report from each target upazila.", category: "deliverable", is_mandatory: false, page_reference: "p.58", status: "MET" },
        { requirement_text: "Letters of support from at least two community-based organizations.", category: "deliverable", is_mandatory: false, page_reference: "p.61", status: "MET" },
        { requirement_text: "Risk register with mitigation actions for climate, security, COVID-like risks.", category: "compliance", is_mandatory: false, page_reference: "p.65", status: "PARTIAL" },
        { requirement_text: "Concept note due 15 August 2026; full proposal upon invitation.", category: "deadline", is_mandatory: true, page_reference: "p.5", status: "MET" },
        { requirement_text: "Quarterly progress reports to UNDP Country Office (Dhaka).", category: "deadline", is_mandatory: false, page_reference: "p.72", status: "MET" },
        { requirement_text: "Final evaluation by an independent third party within 90 days of project end.", category: "deadline", is_mandatory: false, page_reference: "p.78", status: "MISSING" },
        { requirement_text: "Beneficiary list (minimum 5,000 households) with disaggregated demographics.", category: "deliverable", is_mandatory: true, page_reference: "p.49", status: "MET" },
        { requirement_text: "Procurement plan complying with UNDP POPP procurement principles.", category: "compliance", is_mandatory: false, page_reference: "p.69", status: "MISSING" },
      ],
    },

    // 3. Grameenphone CSR — moderately urgent
    {
      name: "Grameenphone Digital Literacy Initiative — CSR 2026",
      funder: "Grameenphone Ltd.",
      deadline: inDays(14),
      grant_amount: 75_00_000, // ৳75 lakh
      doc: { file_name: "GP-CSR-DLI-2026-Guidelines.pdf", page_count: 28 },
      draft_progress: 0.65,
      requirements: [
        { requirement_text: "Applicant organization must be registered in Bangladesh for at least 3 years.", category: "eligibility", is_mandatory: true, page_reference: "p.5", status: "MET" },
        { requirement_text: "Project focus must be digital literacy for youth (ages 15–24).", category: "eligibility", is_mandatory: true, page_reference: "p.6", status: "MET" },
        { requirement_text: "Project must reach a minimum of 2,000 direct beneficiaries.", category: "eligibility", is_mandatory: true, page_reference: "p.7", status: "MET", evidence: "3,200 beneficiaries across Rangpur and Dinajpur." },
        { requirement_text: "Provide 12-month implementation plan with monthly milestones.", category: "deliverable", is_mandatory: true, page_reference: "p.11", status: "MET" },
        { requirement_text: "Provide proposed curriculum aligned with national ICT competency framework.", category: "deliverable", is_mandatory: true, page_reference: "p.13", status: "PARTIAL" },
        { requirement_text: "Branding plan to acknowledge Grameenphone as sole sponsor.", category: "compliance", is_mandatory: true, page_reference: "p.16", status: "MET" },
        { requirement_text: "Detailed budget with maximum 15% administrative overhead.", category: "compliance", is_mandatory: true, page_reference: "p.18", status: "MET" },
        { requirement_text: "Monitoring and evaluation framework with pre/post assessment.", category: "deliverable", is_mandatory: true, page_reference: "p.20", status: "PARTIAL" },
        { requirement_text: "Letters from two local educational institution partners.", category: "deliverable", is_mandatory: false, page_reference: "p.22", status: "MET" },
        { requirement_text: "Bank account in applicant organization's name (no personal accounts).", category: "compliance", is_mandatory: true, page_reference: "p.24", status: "MET" },
        { requirement_text: "Mid-term and final narrative + financial reports.", category: "deliverable", is_mandatory: false, page_reference: "p.25", status: "MET" },
        { requirement_text: "Concept note submission deadline: 30 June 2026, 5:00 PM.", category: "deadline", is_mandatory: true, page_reference: "p.3", status: "MET" },
        { requirement_text: "Selected applicants invited to pitch on 18 July 2026.", category: "deadline", is_mandatory: false, page_reference: "p.3", status: "MET" },
        { requirement_text: "Project must complete within 12 months of contract signing.", category: "deadline", is_mandatory: true, page_reference: "p.4", status: "MISSING" },
      ],
    },

    // 4. SME Foundation — long horizon
    {
      name: "SME Foundation Women Entrepreneur Grant",
      funder: "SME Foundation Bangladesh",
      deadline: inDays(72),
      grant_amount: 25_00_000, // ৳25 lakh
      doc: { file_name: "SMEF-WEG-2026-Application-Guidelines.pdf", page_count: 18 },
      draft_progress: 0.15,
      requirements: [
        { requirement_text: "Applicant must be a woman entrepreneur registered with SME Foundation.", category: "eligibility", is_mandatory: true, page_reference: "p.3", status: "MET" },
        { requirement_text: "Enterprise must have been operational for at least 18 months.", category: "eligibility", is_mandatory: true, page_reference: "p.3", status: "MET" },
        { requirement_text: "Annual turnover between ৳5,00,000 and ৳3,00,00,000.", category: "eligibility", is_mandatory: true, page_reference: "p.4", status: "MET" },
        { requirement_text: "Submit trade license valid for the current year.", category: "compliance", is_mandatory: true, page_reference: "p.6", status: "MET" },
        { requirement_text: "Provide TIN certificate and bank statement for last 12 months.", category: "compliance", is_mandatory: true, page_reference: "p.6", status: "PARTIAL" },
        { requirement_text: "Business plan with use-of-funds breakdown and 24-month projections.", category: "deliverable", is_mandatory: true, page_reference: "p.8", status: "MISSING" },
        { requirement_text: "Identify at least 5 new jobs to be created with grant funds.", category: "deliverable", is_mandatory: true, page_reference: "p.9", status: "MISSING" },
        { requirement_text: "Photographs of business premises and current operations.", category: "deliverable", is_mandatory: false, page_reference: "p.11", status: "MET" },
        { requirement_text: "Reference letters from two existing customers or suppliers.", category: "deliverable", is_mandatory: false, page_reference: "p.12", status: "MISSING" },
        { requirement_text: "Attendance at SME Foundation orientation workshop.", category: "compliance", is_mandatory: true, page_reference: "p.13", status: "MISSING" },
        { requirement_text: "Application submission deadline: 31 August 2026.", category: "deadline", is_mandatory: true, page_reference: "p.2", status: "MET" },
        { requirement_text: "Disbursement in two tranches: 60% on award, 40% on mid-term review.", category: "deadline", is_mandatory: false, page_reference: "p.15", status: "MET" },
      ],
    },
  ];

  const createdProjects: { id: string; name: string; score: number }[] = [];

  for (const seed of projects) {
    const { data: project, error: pErr } = await supabaseAdmin
      .from("projects")
      .insert({
        user_id: userId,
        name: seed.name,
        funder: seed.funder,
        deadline: seed.deadline,
        grant_amount: seed.grant_amount,
      })
      .select()
      .single();
    if (pErr) throw new Error(`project ${seed.name}: ${pErr.message}`);

    const { data: doc } = await supabaseAdmin
      .from("documents")
      .insert({
        project_id: project.id,
        file_name: seed.doc.file_name,
        page_count: seed.doc.page_count,
        processing_status: "complete",
        extracted_text: `Seeded ${seed.doc.file_name} body text. `.repeat(40),
      })
      .select()
      .single();

    const { data: insertedReqs } = await supabaseAdmin
      .from("extracted_requirements")
      .insert(
        seed.requirements.map((r) => ({
          document_id: doc!.id,
          project_id: project.id,
          requirement_text: r.requirement_text,
          category: r.category,
          is_mandatory: r.is_mandatory,
          page_reference: r.page_reference,
        })),
      )
      .select("id");

    const checks = (insertedReqs ?? []).map((r, idx) => ({
      requirement_id: r.id,
      project_id: project.id,
      status: seed.requirements[idx].status,
      evidence: seed.requirements[idx].evidence ?? null,
    }));
    await supabaseAdmin.from("compliance_checks").insert(checks);

    // readiness
    let earned = 0, max = 0, met = 0, partial = 0, missing = 0, mm = 0;
    for (let i = 0; i < seed.requirements.length; i++) {
      const r = seed.requirements[i];
      const w = r.is_mandatory ? 2 : 1;
      max += w;
      if (r.status === "MET") { earned += w; met++; }
      else if (r.status === "PARTIAL") { earned += w * 0.5; partial++; }
      else { missing++; if (r.is_mandatory) mm++; }
    }
    const score = Math.round((earned / max) * 100);
    await supabaseAdmin.from("readiness_scores").insert({
      project_id: project.id,
      score,
      met,
      partial,
      missing,
      mandatory_missing: mm,
    });

    createdProjects.push({ id: project.id, name: seed.name, score });
  }

  return { ok: true, email, password, projects: createdProjects };
});
