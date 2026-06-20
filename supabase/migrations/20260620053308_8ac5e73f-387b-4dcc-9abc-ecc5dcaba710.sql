
DO $$
DECLARE
  demo_user UUID := '79969012-d6bd-43fc-89f1-74504cb5a912';
  pid UUID;
  did UUID;
  rid UUID;
BEGIN
  -- wipe demo user's existing projects (cascade through children)
  DELETE FROM public.compliance_checks WHERE project_id IN (SELECT id FROM public.projects WHERE user_id = demo_user);
  DELETE FROM public.readiness_scores WHERE project_id IN (SELECT id FROM public.projects WHERE user_id = demo_user);
  DELETE FROM public.extracted_requirements WHERE project_id IN (SELECT id FROM public.projects WHERE user_id = demo_user);
  DELETE FROM public.documents WHERE project_id IN (SELECT id FROM public.projects WHERE user_id = demo_user);
  DELETE FROM public.projects WHERE user_id = demo_user;
END $$;

-- Helper: insert one seeded project with all its data
CREATE OR REPLACE FUNCTION pg_temp.seed_project(
  p_user UUID,
  p_name TEXT,
  p_funder TEXT,
  p_deadline_days INT,
  p_amount BIGINT,
  p_doc_name TEXT,
  p_pages INT,
  reqs JSONB
) RETURNS VOID AS $$
DECLARE
  pid UUID;
  did UUID;
  rid UUID;
  r JSONB;
  earned NUMERIC := 0;
  maxw NUMERIC := 0;
  c_met INT := 0; c_partial INT := 0; c_missing INT := 0; c_mm INT := 0;
  w INT;
  st TEXT;
  ism BOOL;
BEGIN
  INSERT INTO public.projects (user_id, name, funder, deadline, grant_amount)
  VALUES (p_user, p_name, p_funder, NOW() + (p_deadline_days || ' days')::interval, p_amount)
  RETURNING id INTO pid;

  INSERT INTO public.documents (project_id, file_name, page_count, processing_status, extracted_text)
  VALUES (pid, p_doc_name, p_pages, 'complete', 'Seeded body text. ')
  RETURNING id INTO did;

  FOR r IN SELECT * FROM jsonb_array_elements(reqs) LOOP
    INSERT INTO public.extracted_requirements
      (document_id, project_id, requirement_text, category, is_mandatory, page_reference)
    VALUES (did, pid, r->>'t', r->>'c', (r->>'m')::bool, r->>'p')
    RETURNING id INTO rid;

    st := r->>'s';
    ism := (r->>'m')::bool;
    INSERT INTO public.compliance_checks (requirement_id, project_id, status, evidence)
    VALUES (rid, pid, st, r->>'e');

    w := CASE WHEN ism THEN 2 ELSE 1 END;
    maxw := maxw + w;
    IF st = 'MET' THEN earned := earned + w; c_met := c_met + 1;
    ELSIF st = 'PARTIAL' THEN earned := earned + w * 0.5; c_partial := c_partial + 1;
    ELSE c_missing := c_missing + 1; IF ism THEN c_mm := c_mm + 1; END IF;
    END IF;
  END LOOP;

  INSERT INTO public.readiness_scores
    (project_id, score, met, partial, missing, mandatory_missing)
  VALUES (pid, ROUND(earned / maxw * 100), c_met, c_partial, c_missing, c_mm);
END;
$$ LANGUAGE plpgsql;

-- 1. LGED Tender (5 days)
SELECT pg_temp.seed_project(
  '79969012-d6bd-43fc-89f1-74504cb5a912',
  'LGED Rural Infrastructure Tender 2026',
  'Local Government Engineering Department (LGED)',
  5, 325000000,
  'LGED-Tender-RIIP-2026-Notice.pdf', 64,
  $j$[
  {"t":"Bidder must be enlisted with LGED as a Class-A or Class-B civil works contractor.","c":"eligibility","m":true,"p":"p.6","s":"MET","e":"Class-A enlistment certificate dated 12 Jan 2024."},
  {"t":"Bidder shall submit a valid Tax Identification Number (TIN) certificate.","c":"eligibility","m":true,"p":"p.7","s":"MET","e":"TIN 412-099-5571 attached."},
  {"t":"Bidder shall submit a valid VAT registration (BIN) certificate.","c":"eligibility","m":true,"p":"p.7","s":"MET","e":"BIN 000123456-0101."},
  {"t":"Bidder must furnish bank solvency certificate not older than 6 months from a scheduled bank in Bangladesh.","c":"eligibility","m":true,"p":"p.8","s":"MET","e":"Sonali Bank Ltd, Motijheel — 14 May 2026."},
  {"t":"Bidder shall demonstrate completion of at least 3 similar rural road or culvert works in the last 5 years.","c":"eligibility","m":true,"p":"p.9","s":"PARTIAL","e":"2 of 3 documented; collecting completion certificate for Tangail-Madhupur road."},
  {"t":"Bid security of 2% of quoted price shall accompany the bid as a bank guarantee or pay order.","c":"compliance","m":true,"p":"p.18","s":"MET","e":"BG #SB/2026/00412 issued by Sonali Bank."},
  {"t":"Bidder shall submit detailed work schedule with monthly milestones for the 18-month project period.","c":"deliverable","m":true,"p":"p.22","s":"MET"},
  {"t":"Bidder must comply with PPR-2008 e-GP submission requirements via the CPTU portal.","c":"compliance","m":true,"p":"p.24","s":"MET"},
  {"t":"Provide list of key personnel: site engineer, surveyor, safety officer, with CVs.","c":"deliverable","m":true,"p":"p.28","s":"MISSING"},
  {"t":"Provide list of owned and leased equipment (rollers, mixers, vibrators) with proof.","c":"deliverable","m":false,"p":"p.30","s":"MET"},
  {"t":"Quality assurance plan in line with Bangladesh Standards for rural roads.","c":"compliance","m":false,"p":"p.34","s":"PARTIAL","e":"Draft QA plan v1 circulated for internal review."},
  {"t":"Environmental management plan addressing soil, drainage and labour safety.","c":"compliance","m":false,"p":"p.36","s":"MISSING"},
  {"t":"Tender submission deadline: 26 July 2026, 12:00 noon at LGED Bhaban, Agargaon.","c":"deadline","m":true,"p":"p.4","s":"MET"},
  {"t":"Bid opening will be conducted publicly on the same day at 12:30 PM.","c":"deadline","m":false,"p":"p.4","s":"MET"},
  {"t":"Performance security of 10% of contract value within 14 days of award.","c":"compliance","m":true,"p":"p.41","s":"MISSING"}
  ]$j$::jsonb
);

-- 2. UNDP Grant (45 days)
SELECT pg_temp.seed_project(
  '79969012-d6bd-43fc-89f1-74504cb5a912',
  'UNDP Climate Resilience Grant — Coastal Bangladesh',
  'United Nations Development Programme (UNDP)',
  45, 48000000,
  'UNDP-CRG-Coastal-BD-CallForProposals.pdf', 92,
  $j$[
  {"t":"Applicant must be a Bangladesh-registered NGO with NGO Affairs Bureau (NGOAB) approval.","c":"eligibility","m":true,"p":"p.11","s":"MET","e":"NGOAB Reg #2789 — renewed 2025."},
  {"t":"Applicant must demonstrate at least 5 years of climate adaptation work in coastal districts.","c":"eligibility","m":true,"p":"p.12","s":"MET"},
  {"t":"Submit audited financial statements for the last 3 fiscal years.","c":"eligibility","m":true,"p":"p.13","s":"MET","e":"FY 2023, 2024, 2025 — Hoda Vasi Chowdhury."},
  {"t":"Project must target Khulna, Satkhira, or Bagerhat districts.","c":"eligibility","m":true,"p":"p.15","s":"MET"},
  {"t":"Provide a detailed logframe with SMART outcome indicators.","c":"deliverable","m":true,"p":"p.27","s":"PARTIAL","e":"Outcome 1 and 2 complete; outcome 3 still being defined."},
  {"t":"Budget narrative must follow UNDP cost categories with admin cap of 7%.","c":"compliance","m":true,"p":"p.34","s":"MET"},
  {"t":"Mandatory gender mainstreaming plan with disaggregated targets.","c":"compliance","m":true,"p":"p.41","s":"PARTIAL"},
  {"t":"Environmental and social safeguards screening per UNDP SES policy.","c":"compliance","m":true,"p":"p.46","s":"MISSING"},
  {"t":"Sustainability and exit strategy covering 24 months post-project.","c":"deliverable","m":true,"p":"p.52","s":"MET"},
  {"t":"MoU with at least one local government partner (Union Parishad or Upazila).","c":"deliverable","m":true,"p":"p.55","s":"MET","e":"MoU with Koyra Upazila Parishad signed 02 Apr 2026."},
  {"t":"Provide community consultation report from each target upazila.","c":"deliverable","m":false,"p":"p.58","s":"MET"},
  {"t":"Letters of support from at least two community-based organizations.","c":"deliverable","m":false,"p":"p.61","s":"MET"},
  {"t":"Risk register with mitigation actions for climate, security, COVID-like risks.","c":"compliance","m":false,"p":"p.65","s":"PARTIAL"},
  {"t":"Concept note due 15 August 2026; full proposal upon invitation.","c":"deadline","m":true,"p":"p.5","s":"MET"},
  {"t":"Quarterly progress reports to UNDP Country Office (Dhaka).","c":"deadline","m":false,"p":"p.72","s":"MET"},
  {"t":"Final evaluation by an independent third party within 90 days of project end.","c":"deadline","m":false,"p":"p.78","s":"MISSING"},
  {"t":"Beneficiary list (minimum 5,000 households) with disaggregated demographics.","c":"deliverable","m":true,"p":"p.49","s":"MET"},
  {"t":"Procurement plan complying with UNDP POPP procurement principles.","c":"compliance","m":false,"p":"p.69","s":"MISSING"}
  ]$j$::jsonb
);

-- 3. Grameenphone CSR (14 days)
SELECT pg_temp.seed_project(
  '79969012-d6bd-43fc-89f1-74504cb5a912',
  'Grameenphone Digital Literacy Initiative — CSR 2026',
  'Grameenphone Ltd.',
  14, 7500000,
  'GP-CSR-DLI-2026-Guidelines.pdf', 28,
  $j$[
  {"t":"Applicant organization must be registered in Bangladesh for at least 3 years.","c":"eligibility","m":true,"p":"p.5","s":"MET"},
  {"t":"Project focus must be digital literacy for youth (ages 15–24).","c":"eligibility","m":true,"p":"p.6","s":"MET"},
  {"t":"Project must reach a minimum of 2,000 direct beneficiaries.","c":"eligibility","m":true,"p":"p.7","s":"MET","e":"3,200 beneficiaries across Rangpur and Dinajpur."},
  {"t":"Provide 12-month implementation plan with monthly milestones.","c":"deliverable","m":true,"p":"p.11","s":"MET"},
  {"t":"Provide proposed curriculum aligned with national ICT competency framework.","c":"deliverable","m":true,"p":"p.13","s":"PARTIAL"},
  {"t":"Branding plan to acknowledge Grameenphone as sole sponsor.","c":"compliance","m":true,"p":"p.16","s":"MET"},
  {"t":"Detailed budget with maximum 15% administrative overhead.","c":"compliance","m":true,"p":"p.18","s":"MET"},
  {"t":"Monitoring and evaluation framework with pre/post assessment.","c":"deliverable","m":true,"p":"p.20","s":"PARTIAL"},
  {"t":"Letters from two local educational institution partners.","c":"deliverable","m":false,"p":"p.22","s":"MET"},
  {"t":"Bank account in applicant organization's name (no personal accounts).","c":"compliance","m":true,"p":"p.24","s":"MET"},
  {"t":"Mid-term and final narrative + financial reports.","c":"deliverable","m":false,"p":"p.25","s":"MET"},
  {"t":"Concept note submission deadline: 30 June 2026, 5:00 PM.","c":"deadline","m":true,"p":"p.3","s":"MET"},
  {"t":"Selected applicants invited to pitch on 18 July 2026.","c":"deadline","m":false,"p":"p.3","s":"MET"},
  {"t":"Project must complete within 12 months of contract signing.","c":"deadline","m":true,"p":"p.4","s":"MISSING"}
  ]$j$::jsonb
);

-- 4. SME Foundation (72 days)
SELECT pg_temp.seed_project(
  '79969012-d6bd-43fc-89f1-74504cb5a912',
  'SME Foundation Women Entrepreneur Grant',
  'SME Foundation Bangladesh',
  72, 2500000,
  'SMEF-WEG-2026-Application-Guidelines.pdf', 18,
  $j$[
  {"t":"Applicant must be a woman entrepreneur registered with SME Foundation.","c":"eligibility","m":true,"p":"p.3","s":"MET"},
  {"t":"Enterprise must have been operational for at least 18 months.","c":"eligibility","m":true,"p":"p.3","s":"MET"},
  {"t":"Annual turnover between ৳5,00,000 and ৳3,00,00,000.","c":"eligibility","m":true,"p":"p.4","s":"MET"},
  {"t":"Submit trade license valid for the current year.","c":"compliance","m":true,"p":"p.6","s":"MET"},
  {"t":"Provide TIN certificate and bank statement for last 12 months.","c":"compliance","m":true,"p":"p.6","s":"PARTIAL"},
  {"t":"Business plan with use-of-funds breakdown and 24-month projections.","c":"deliverable","m":true,"p":"p.8","s":"MISSING"},
  {"t":"Identify at least 5 new jobs to be created with grant funds.","c":"deliverable","m":true,"p":"p.9","s":"MISSING"},
  {"t":"Photographs of business premises and current operations.","c":"deliverable","m":false,"p":"p.11","s":"MET"},
  {"t":"Reference letters from two existing customers or suppliers.","c":"deliverable","m":false,"p":"p.12","s":"MISSING"},
  {"t":"Attendance at SME Foundation orientation workshop.","c":"compliance","m":true,"p":"p.13","s":"MISSING"},
  {"t":"Application submission deadline: 31 August 2026.","c":"deadline","m":true,"p":"p.2","s":"MET"},
  {"t":"Disbursement in two tranches: 60% on award, 40% on mid-term review.","c":"deadline","m":false,"p":"p.15","s":"MET"}
  ]$j$::jsonb
);
