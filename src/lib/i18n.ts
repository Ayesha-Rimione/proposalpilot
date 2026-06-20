import { useEffect, useState } from "react";

export type Lang = "en" | "bn";

// ---------------- UI dictionary ----------------
export const t = {
  en: {
    appName: "ProposalPilot",
    tagline: "Grant intelligence that finds what you miss",
    signIn: "Sign in to your account",
    signUp: "Create your account",
    email: "Email",
    password: "Password",
    fullName: "Full name",
    signInBtn: "Sign in",
    signingIn: "Signing in…",
    signUpBtn: "Create account",
    signingUp: "Creating…",
    noAccount: "No account?",
    haveAccount: "Already have an account?",
    createOne: "Create one",

    // landing
    landingBadge: "AI-powered grant compliance for Bangladesh",
    landingH1Line1: "Know if your grant proposal is ready —",
    landingH1Line2: "before the deadline finds out for you.",
    landingSub:
      "Upload your RFP, let AI extract every requirement, track compliance line by line, generate a draft, and see a real readiness score — all in one workspace.",
    getStarted: "Get started free",
    logIn: "Log in",
    howItWorks: "How it works",
    howItWorksSub: "From a 90-page PDF to a ready proposal, in three steps.",
    stepLabel: "STEP",
    step1Title: "Upload",
    step1Body: "Drop in your RFP, tender, or NOFO PDF. Text-based or scanned.",
    step2Title: "Extract",
    step2Body: "AI pulls every mandatory and optional requirement with page references.",
    step3Title: "Track",
    step3Body: "Mark each requirement Met / Partial / Missing and watch your readiness score update.",
    landingComplianceTitle: "COMPLIANCE MATRIX",
    landingReadinessTitle: "READINESS SCORE",

    // nav
    dashboard: "Dashboard",
    projects: "Projects",
    deadlines: "Deadlines",
    settings: "Settings",
    newProject: "New project",
    logout: "Sign out",

    // dashboard
    yourProposals: "Your proposals",
    yourProposalsSub: "Track compliance across every grant, tender, and RFP you respond to.",
    emptyTitle: "Create your first project to get started",
    emptyBody:
      "A project bundles one grant or RFP — its requirements, compliance status, draft, and readiness score in one place.",
    sampleTag: "Sample project",

    // project header / tabs
    allProjects: "← All projects",
    overview: "Overview",
    documents: "Documents",
    requirements: "Requirements",
    compliance: "Compliance",
    proposalDraft: "Proposal Draft",
    readiness: "Readiness Score",
    activity: "Activity",

    // generic field labels
    grantValue: "Grant Value",
    deadline: "Submission Deadline",
    funder: "Funder",
    projectType: "Project Type",
    score: "Score",
    evidence: "Evidence / Notes",
    pageRef: "Page",
    category: "Category",
    required: "Required",
    mandatory: "Mandatory",
    optional: "Optional",
    yes: "Yes",
    no: "No",
    page: "Page",

    // status
    statusMet: "MET",
    statusPartial: "PARTIAL",
    statusMissing: "MISSING",
    met: "Met",
    partial: "Partial",
    missing: "Missing",
    mandatoryMissing: "Mandatory missing",
    mandatoryMissingBanner: "mandatory requirements unmet — cannot submit",

    // overview
    whatsBlocking: "What's blocking 100%",
    viewAll: "View all →",
    noBlocking: "No mandatory requirements are missing. Nice work.",
    upcomingDeadlines: "Upcoming deadlines",
    allDeadlines: "All deadlines →",
    submission: "Submission",
    noDeadline: "No deadline set.",
    manage: "Manage →",
    noDocs: "No documents yet — upload an RFP to extract requirements.",

    // readiness
    readinessLabel: "Proposal Readiness",
    outOf100: "out of 100",
    topGaps: "Top gaps",
    markAsMet: "Mark as met →",
    notScored: "Not scored",

    // requirements page
    reqFound: "requirements found",
    addRequirement: "Add requirement",
    addManualReq: "Add a manual requirement",
    requirementLabel: "Requirement",
    placeholderReq: "Applicant must provide…",
    creating: "Creating…",
    adding: "Adding…",
    noReqsYet: "No requirements yet. Upload an RFP on the Documents tab, or add one manually.",

    // compliance
    downloadPDF: "Download Compliance PDF",
    evidencePlaceholder: "Paste section or note…",

    // documents
    uploadRFP: "Upload an RFP, tender, or NOFO PDF",
    uploadSub: "We'll extract every compliance requirement in under a minute.",
    uploadBtn: "Upload document",
    processingBtn: "Processing…",
    docsHeading: "Documents",
    noDocsUpload: "No documents yet — upload your first RFP above.",
    statusComplete: "Complete",
    statusProcessing: "Processing",
    statusFailed: "Failed",
    statusPending: "Pending",

    // draft
    draftIntro:
      "Draft sections are organized by requirement category. Edit inline, or generate a starter draft with AI.",
    generateAI: "Generate with AI",
    relatedReqs: "related requirements",
    words: "words",
    catEligibility: "Eligibility Statement",
    catCompliance: "Compliance & Assurances",
    catDeliverable: "Project Deliverables & Outcomes",
    catDeadline: "Timeline & Key Dates",
    draftAddresses: "This section addresses the following requirements from the RFP:",
    draftExpand: "[Expand each point above with specifics from your organization.]",
    startDrafting: "Start drafting your",

    // deadlines page
    upcomingDeadlinesTitle: "Upcoming deadlines",
    upcomingDeadlinesSub: "Every submission window across your active projects, soonest first.",
    daysLeft: "days left",
    dayLeft: "day left",
    overdue: "Overdue",
    noDeadlinesYet: "No projects with deadlines yet.",
    due: "Due",

    // settings
    settingsTitle: "Settings",
    settingsSub: "Account and notification preferences.",
    account: "Account",
    notifications: "Notifications",
    orgName: "Organization name",
    orgPlaceholder: "BRAC, Grameen Foundation, Concern Bangladesh…",
    weeklyAlerts: "Email me weekly readiness summaries",
    deadlineAlertsLabel: "Alert me 7, 3 and 1 day before any deadline",
    save: "Save changes",
    saved: "Saved",
    language: "Language",
    languageSub: "Switch the entire interface between English and বাংলা.",

    // activity
    noActivity:
      "No activity yet. Upload a document or update a requirement status to see history here.",
    docUploaded: "Document uploaded",
    statusSetTo: "Status set to",

    // project form
    createProject: "Create a new project",
    projectName: "Project name",
    projectNamePlaceholder: "LGED Rural Infrastructure Tender 2026",
    funderPlaceholder: "Local Government Engineering Department",
    grantAmountTaka: "Grant amount (BDT ৳)",
    grantPlaceholder: "25000000",
  },
  bn: {
    appName: "প্রপোজালপাইলট",
    tagline: "গ্রান্ট ইন্টেলিজেন্স যা আপনার মিস করা বিষয় খুঁজে পায়",
    signIn: "আপনার অ্যাকাউন্টে প্রবেশ করুন",
    signUp: "অ্যাকাউন্ট তৈরি করুন",
    email: "ইমেইল",
    password: "পাসওয়ার্ড",
    fullName: "পুরো নাম",
    signInBtn: "প্রবেশ করুন",
    signingIn: "প্রবেশ করা হচ্ছে…",
    signUpBtn: "অ্যাকাউন্ট তৈরি করুন",
    signingUp: "তৈরি হচ্ছে…",
    noAccount: "অ্যাকাউন্ট নেই?",
    haveAccount: "ইতিমধ্যে অ্যাকাউন্ট আছে?",
    createOne: "একটি তৈরি করুন",

    landingBadge: "বাংলাদেশের জন্য AI-চালিত গ্রান্ট কমপ্লায়েন্স",
    landingH1Line1: "জানুন আপনার প্রস্তাবনা প্রস্তুত কিনা —",
    landingH1Line2: "ডেডলাইন আপনাকে খোঁজার আগেই।",
    landingSub:
      "আপনার RFP আপলোড করুন, AI দিয়ে প্রতিটি প্রয়োজনীয়তা বের করুন, লাইন-বাই-লাইন কমপ্লায়েন্স ট্র্যাক করুন, ড্রাফট তৈরি করুন, এবং বাস্তব প্রস্তুতি স্কোর দেখুন — সব এক জায়গায়।",
    getStarted: "বিনামূল্যে শুরু করুন",
    logIn: "প্রবেশ",
    howItWorks: "কীভাবে কাজ করে",
    howItWorksSub: "৯০ পৃষ্ঠার PDF থেকে প্রস্তুত প্রস্তাবনা পর্যন্ত — মাত্র তিন ধাপে।",
    stepLabel: "ধাপ",
    step1Title: "আপলোড করুন",
    step1Body: "আপনার RFP, টেন্ডার, বা NOFO PDF আপলোড করুন।",
    step2Title: "এক্সট্র্যাক্ট",
    step2Body: "AI প্রতিটি বাধ্যতামূলক ও ঐচ্ছিক প্রয়োজনীয়তা পৃষ্ঠা রেফারেন্সসহ বের করে।",
    step3Title: "ট্র্যাক",
    step3Body: "প্রতিটি প্রয়োজনীয়তা পূরণ/আংশিক/অনুপস্থিত হিসেবে চিহ্নিত করুন এবং প্রস্তুতি স্কোর আপডেট দেখুন।",
    landingComplianceTitle: "কমপ্লায়েন্স ম্যাট্রিক্স",
    landingReadinessTitle: "প্রস্তুতি স্কোর",

    dashboard: "ড্যাশবোর্ড",
    projects: "প্রকল্পসমূহ",
    deadlines: "ডেডলাইন",
    settings: "সেটিংস",
    newProject: "নতুন প্রকল্প",
    logout: "প্রস্থান",

    yourProposals: "আপনার প্রস্তাবনাসমূহ",
    yourProposalsSub: "প্রতিটি গ্রান্ট, টেন্ডার ও RFP-এর কমপ্লায়েন্স ট্র্যাক করুন।",
    emptyTitle: "শুরু করতে আপনার প্রথম প্রকল্প তৈরি করুন",
    emptyBody:
      "একটি প্রকল্পে একটি গ্রান্ট বা RFP-এর সব প্রয়োজনীয়তা, কমপ্লায়েন্স স্ট্যাটাস, ড্রাফট এবং প্রস্তুতি স্কোর একসাথে থাকে।",
    sampleTag: "নমুনা প্রকল্প",

    allProjects: "← সকল প্রকল্প",
    overview: "সারসংক্ষেপ",
    documents: "ডকুমেন্ট",
    requirements: "প্রয়োজনীয়তাসমূহ",
    compliance: "কমপ্লায়েন্স",
    proposalDraft: "প্রস্তাবনার খসড়া",
    readiness: "প্রস্তুতি স্কোর",
    activity: "কার্যকলাপ",

    grantValue: "গ্রান্টের পরিমাণ",
    deadline: "জমার শেষ তারিখ",
    funder: "অর্থদাতা",
    projectType: "প্রকল্পের ধরন",
    score: "স্কোর",
    evidence: "প্রমাণ / নোট",
    pageRef: "পৃষ্ঠা",
    category: "বিভাগ",
    required: "প্রয়োজনীয়",
    mandatory: "বাধ্যতামূলক",
    optional: "ঐচ্ছিক",
    yes: "হ্যাঁ",
    no: "না",
    page: "পৃষ্ঠা",

    statusMet: "মিলেছে",
    statusPartial: "আংশিক",
    statusMissing: "অনুপস্থিত",
    met: "মিলেছে",
    partial: "আংশিক",
    missing: "অনুপস্থিত",
    mandatoryMissing: "বাধ্যতামূলক অনুপস্থিত",
    mandatoryMissingBanner: "টি বাধ্যতামূলক প্রয়োজনীয়তা অপূর্ণ — জমা দেওয়া যাবে না",

    whatsBlocking: "১০০% হতে কী বাধা",
    viewAll: "সব দেখুন →",
    noBlocking: "কোনো বাধ্যতামূলক প্রয়োজনীয়তা অনুপস্থিত নেই। চমৎকার!",
    upcomingDeadlines: "আসন্ন ডেডলাইন",
    allDeadlines: "সব ডেডলাইন →",
    submission: "জমা",
    noDeadline: "কোনো ডেডলাইন নির্ধারিত নেই।",
    manage: "পরিচালনা →",
    noDocs: "এখনো কোনো ডকুমেন্ট নেই — প্রয়োজনীয়তা বের করতে RFP আপলোড করুন।",

    readinessLabel: "প্রস্তাবনার প্রস্তুতি",
    outOf100: "১০০-এর মধ্যে",
    topGaps: "প্রধান ঘাটতিসমূহ",
    markAsMet: "পূরণ হিসেবে চিহ্নিত করুন →",
    notScored: "স্কোর হয়নি",

    reqFound: "টি প্রয়োজনীয়তা পাওয়া গেছে",
    addRequirement: "প্রয়োজনীয়তা যোগ করুন",
    addManualReq: "একটি প্রয়োজনীয়তা যোগ করুন",
    requirementLabel: "প্রয়োজনীয়তা",
    placeholderReq: "আবেদনকারীকে অবশ্যই প্রদান করতে হবে…",
    creating: "তৈরি হচ্ছে…",
    adding: "যোগ করা হচ্ছে…",
    noReqsYet: "এখনো কোনো প্রয়োজনীয়তা নেই। ডকুমেন্ট ট্যাবে RFP আপলোড করুন, বা ম্যানুয়ালি যোগ করুন।",

    downloadPDF: "কমপ্লায়েন্স PDF ডাউনলোড",
    evidencePlaceholder: "সেকশন বা নোট পেস্ট করুন…",

    uploadRFP: "RFP, টেন্ডার বা NOFO PDF আপলোড করুন",
    uploadSub: "এক মিনিটেরও কম সময়ে আমরা প্রতিটি কমপ্লায়েন্স প্রয়োজনীয়তা বের করব।",
    uploadBtn: "ডকুমেন্ট আপলোড",
    processingBtn: "প্রক্রিয়াকরণ…",
    docsHeading: "ডকুমেন্টসমূহ",
    noDocsUpload: "এখনো কোনো ডকুমেন্ট নেই — উপরে আপনার প্রথম RFP আপলোড করুন।",
    statusComplete: "সম্পন্ন",
    statusProcessing: "প্রক্রিয়াকরণ",
    statusFailed: "ব্যর্থ",
    statusPending: "অপেক্ষমাণ",

    draftIntro:
      "খসড়া সেকশনগুলো প্রয়োজনীয়তার বিভাগ অনুসারে সাজানো। ইনলাইন সম্পাদনা করুন, বা AI দিয়ে শুরুর খসড়া তৈরি করুন।",
    generateAI: "AI দিয়ে তৈরি করুন",
    relatedReqs: "টি সংশ্লিষ্ট প্রয়োজনীয়তা",
    words: "শব্দ",
    catEligibility: "যোগ্যতার বিবৃতি",
    catCompliance: "কমপ্লায়েন্স ও নিশ্চয়তা",
    catDeliverable: "প্রকল্পের ডেলিভারেবল ও ফলাফল",
    catDeadline: "সময়সূচি ও মূল তারিখসমূহ",
    draftAddresses: "এই সেকশনে নিচের RFP প্রয়োজনীয়তাগুলো অন্তর্ভুক্ত:",
    draftExpand: "[উপরের প্রতিটি বিষয় আপনার সংস্থার বিস্তারিত তথ্য দিয়ে সম্প্রসারণ করুন।]",
    startDrafting: "আপনার খসড়া শুরু করুন:",

    upcomingDeadlinesTitle: "আসন্ন ডেডলাইন",
    upcomingDeadlinesSub: "আপনার সক্রিয় প্রকল্পসমূহের সব জমার তারিখ, নিকটতম প্রথমে।",
    daysLeft: "দিন বাকি",
    dayLeft: "দিন বাকি",
    overdue: "মেয়াদোত্তীর্ণ",
    noDeadlinesYet: "এখনো ডেডলাইনসহ কোনো প্রকল্প নেই।",
    due: "নির্ধারিত",

    settingsTitle: "সেটিংস",
    settingsSub: "অ্যাকাউন্ট ও নোটিফিকেশন পছন্দ।",
    account: "অ্যাকাউন্ট",
    notifications: "নোটিফিকেশন",
    orgName: "সংস্থার নাম",
    orgPlaceholder: "BRAC, গ্রামীণ ফাউন্ডেশন, কনসার্ন বাংলাদেশ…",
    weeklyAlerts: "সাপ্তাহিক প্রস্তুতি সারাংশ ইমেইল করুন",
    deadlineAlertsLabel: "প্রতিটি ডেডলাইনের ৭, ৩ ও ১ দিন আগে সতর্ক করুন",
    save: "পরিবর্তন সংরক্ষণ",
    saved: "সংরক্ষিত",
    language: "ভাষা",
    languageSub: "পুরো ইন্টারফেস ইংরেজি ও বাংলার মধ্যে পরিবর্তন করুন।",

    noActivity:
      "এখনো কোনো কার্যকলাপ নেই। একটি ডকুমেন্ট আপলোড করুন বা একটি প্রয়োজনীয়তার স্ট্যাটাস আপডেট করে ইতিহাস দেখুন।",
    docUploaded: "ডকুমেন্ট আপলোড হয়েছে",
    statusSetTo: "স্ট্যাটাস নির্ধারিত হয়েছে",

    createProject: "নতুন প্রকল্প তৈরি করুন",
    projectName: "প্রকল্পের নাম",
    projectNamePlaceholder: "LGED গ্রামীণ অবকাঠামো টেন্ডার ২০২৬",
    funderPlaceholder: "স্থানীয় সরকার প্রকৌশল অধিদপ্তর",
    grantAmountTaka: "গ্রান্টের পরিমাণ (টাকা ৳)",
    grantPlaceholder: "২,৫০,০০,০০০",
  },
};

type Dict = (typeof t)["en"];

// ---------------- Hook ----------------
export function useLang(): { lang: Lang; T: Dict; setLang: (l: Lang) => void } {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") return "en";
    return (localStorage.getItem("lang") as Lang) || "en";
  });
  useEffect(() => {
    const stored = (typeof window !== "undefined" && (localStorage.getItem("lang") as Lang)) || "en";
    if (stored !== lang) setLangState(stored);
  }, []);
  const setLang = (l: Lang) => {
    localStorage.setItem("lang", l);
    setLangState(l);
    window.location.reload();
  };
  return { lang, T: t[lang], setLang };
}

// ---------------- Currency: Bangladeshi Taka ----------------
// Formats a number using Bangladeshi (lakh / crore) grouping, e.g.
// 25000000 → "2,50,00,000" or, in Bangla digits, "২,৫০,০০,০০০".
function bdGroup(n: number): string {
  const s = Math.round(Math.abs(n)).toString();
  if (s.length <= 3) return (n < 0 ? "-" : "") + s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  const grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return (n < 0 ? "-" : "") + grouped + "," + last3;
}

const BN_DIGITS: Record<string, string> = {
  "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪",
  "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯",
};
export function toBnDigits(s: string | number): string {
  return String(s).replace(/[0-9]/g, (d) => BN_DIGITS[d]);
}

export function formatTaka(n: number | null | undefined, lang: Lang = "en"): string {
  if (n == null || isNaN(Number(n))) return "—";
  const grouped = bdGroup(Number(n));
  return lang === "bn" ? `৳${toBnDigits(grouped)}` : `৳${grouped}`;
}

// ---------------- Demo project & requirement Bangla lookup ----------------
// Source of truth: English name stored in DB. UI calls translate*() to get
// a Bangla version when lang==="bn", otherwise falls back to the English.
export const PROJECT_TRANSLATIONS: Record<string, { name_bn: string; funder_bn: string }> = {
  "LGED Rural Infrastructure Tender 2026": {
    name_bn: "এলজিইডি গ্রামীণ অবকাঠামো টেন্ডার ২০২৬",
    funder_bn: "স্থানীয় সরকার প্রকৌশল অধিদপ্তর (এলজিইডি)",
  },
  "UNDP Climate Resilience Grant — Coastal Bangladesh": {
    name_bn: "ইউএনডিপি জলবায়ু সহনশীলতা গ্রান্ট — উপকূলীয় বাংলাদেশ",
    funder_bn: "জাতিসংঘ উন্নয়ন কর্মসূচি (ইউএনডিপি)",
  },
  "Grameenphone Digital Literacy Initiative — CSR 2026": {
    name_bn: "গ্রামীণফোন ডিজিটাল সাক্ষরতা উদ্যোগ — সিএসআর ২০২৬",
    funder_bn: "গ্রামীণফোন লিমিটেড",
  },
  "SME Foundation Women Entrepreneur Grant": {
    name_bn: "এসএমই ফাউন্ডেশন নারী উদ্যোক্তা গ্রান্ট",
    funder_bn: "এসএমই ফাউন্ডেশন বাংলাদেশ",
  },
};

export function translateProjectName(name: string, lang: Lang): string {
  if (lang === "bn") return PROJECT_TRANSLATIONS[name]?.name_bn ?? name;
  return name;
}
export function translateFunder(name: string | null | undefined, projectName: string, lang: Lang): string {
  if (!name) return "—";
  if (lang === "bn") return PROJECT_TRANSLATIONS[projectName]?.funder_bn ?? name;
  return name;
}

// Requirement text translations keyed by exact English text.
export const REQUIREMENT_TRANSLATIONS: Record<string, string> = {
  // --- LGED Tender ---
  "Bidder must be enlisted with LGED as a Class-A or Class-B civil works contractor.":
    "দরদাতাকে এলজিইডিতে শ্রেণী-ক বা শ্রেণী-খ পুরকৌশল ঠিকাদার হিসেবে তালিকাভুক্ত থাকতে হবে।",
  "Bidder shall submit a valid Tax Identification Number (TIN) certificate.":
    "দরদাতাকে বৈধ কর সনাক্তকরণ নম্বর (TIN) সনদপত্র জমা দিতে হবে।",
  "Bidder shall submit a valid VAT registration (BIN) certificate.":
    "দরদাতাকে বৈধ ভ্যাট নিবন্ধন (BIN) সনদ জমা দিতে হবে।",
  "Bidder must furnish bank solvency certificate not older than 6 months from a scheduled bank in Bangladesh.":
    "দরদাতাকে বাংলাদেশের একটি তফসিলি ব্যাংক থেকে ৬ মাসের বেশি পুরনো নয় এমন ব্যাংক সচ্ছলতা সনদ দাখিল করতে হবে।",
  "Bidder shall demonstrate completion of at least 3 similar rural road or culvert works in the last 5 years.":
    "দরদাতাকে গত ৫ বছরে অন্তত ৩টি অনুরূপ গ্রামীণ সড়ক বা কালভার্ট কাজ সম্পন্ন করার প্রমাণ দিতে হবে।",
  "Bid security of 2% of quoted price shall accompany the bid as a bank guarantee or pay order.":
    "দরপত্রের সাথে দরের ২% হারে দরপত্র জামানত ব্যাংক গ্যারান্টি বা পে-অর্ডার আকারে জমা দিতে হবে।",
  "Bidder shall submit detailed work schedule with monthly milestones for the 18-month project period.":
    "দরদাতাকে ১৮ মাসের প্রকল্পকালের জন্য মাসিক মাইলফলকসহ বিস্তারিত কর্মসূচি জমা দিতে হবে।",
  "Bidder must comply with PPR-2008 e-GP submission requirements via the CPTU portal.":
    "দরদাতাকে সিপিটিইউ পোর্টালের মাধ্যমে PPR-২০০৮ ই-জিপি জমাদানের শর্ত মেনে চলতে হবে।",
  "Provide list of key personnel: site engineer, surveyor, safety officer, with CVs.":
    "মূল কর্মীদের তালিকা প্রদান করুন: সাইট ইঞ্জিনিয়ার, সার্ভেয়ার, সেফটি অফিসার, জীবনবৃত্তান্তসহ।",
  "Provide list of owned and leased equipment (rollers, mixers, vibrators) with proof.":
    "মালিকানাধীন ও ভাড়া করা যন্ত্রপাতির তালিকা প্রমাণসহ প্রদান করুন (রোলার, মিক্সার, ভাইব্রেটর)।",
  "Quality assurance plan in line with Bangladesh Standards for rural roads.":
    "গ্রামীণ সড়কের জন্য বাংলাদেশ মান অনুযায়ী গুণগতমান নিশ্চয়তা পরিকল্পনা।",
  "Environmental management plan addressing soil, drainage and labour safety.":
    "মাটি, নিকাশ ও শ্রমিক নিরাপত্তা বিষয়ক পরিবেশ ব্যবস্থাপনা পরিকল্পনা।",
  "Tender submission deadline: 26 July 2026, 12:00 noon at LGED Bhaban, Agargaon.":
    "টেন্ডার জমার শেষ সময়: ২৬ জুলাই ২০২৬, দুপুর ১২:০০, এলজিইডি ভবন, আগারগাঁও।",
  "Bid opening will be conducted publicly on the same day at 12:30 PM.":
    "একই দিনে দুপুর ১২:৩০টায় প্রকাশ্যে দরপত্র উন্মুক্ত করা হবে।",
  "Performance security of 10% of contract value within 14 days of award.":
    "চুক্তি প্রদানের ১৪ দিনের মধ্যে চুক্তিমূল্যের ১০% হারে কার্য সম্পাদন জামানত।",

  // --- UNDP ---
  "Applicant must be a Bangladesh-registered NGO with NGO Affairs Bureau (NGOAB) approval.":
    "আবেদনকারীকে এনজিও বিষয়ক ব্যুরো (NGOAB) অনুমোদিত বাংলাদেশে নিবন্ধিত এনজিও হতে হবে।",
  "Applicant must demonstrate at least 5 years of climate adaptation work in coastal districts.":
    "আবেদনকারীকে উপকূলীয় জেলাসমূহে অন্তত ৫ বছরের জলবায়ু অভিযোজন কাজের অভিজ্ঞতা থাকতে হবে।",
  "Submit audited financial statements for the last 3 fiscal years.":
    "গত ৩ অর্থবছরের নিরীক্ষিত আর্থিক বিবরণী জমা দিন।",
  "Project must target Khulna, Satkhira, or Bagerhat districts.":
    "প্রকল্পের লক্ষ্য হতে হবে খুলনা, সাতক্ষীরা বা বাগেরহাট জেলা।",
  "Provide a detailed logframe with SMART outcome indicators.":
    "SMART ফলাফল সূচকসহ বিস্তারিত লগফ্রেম প্রদান করুন।",
  "Budget narrative must follow UNDP cost categories with admin cap of 7%.":
    "বাজেট বিবরণী ইউএনডিপি ব্যয় শ্রেণি অনুসরণ করতে হবে, প্রশাসনিক ব্যয় সর্বোচ্চ ৭%।",
  "Mandatory gender mainstreaming plan with disaggregated targets.":
    "বিচ্ছিন্ন লক্ষ্যসহ বাধ্যতামূলক জেন্ডার মেইনস্ট্রিমিং পরিকল্পনা।",
  "Environmental and social safeguards screening per UNDP SES policy.":
    "ইউএনডিপি SES নীতিমালা অনুযায়ী পরিবেশগত ও সামাজিক সুরক্ষা স্ক্রিনিং।",
  "Sustainability and exit strategy covering 24 months post-project.":
    "প্রকল্প-পরবর্তী ২৪ মাস কভার করা টেকসই ও প্রস্থান কৌশল।",
  "MoU with at least one local government partner (Union Parishad or Upazila).":
    "অন্তত একটি স্থানীয় সরকার অংশীদারের (ইউনিয়ন পরিষদ বা উপজেলা) সাথে সমঝোতা স্মারক।",
  "Provide community consultation report from each target upazila.":
    "প্রতিটি লক্ষ্য উপজেলা থেকে কমিউনিটি পরামর্শ প্রতিবেদন প্রদান করুন।",
  "Letters of support from at least two community-based organizations.":
    "অন্তত দুটি কমিউনিটি-ভিত্তিক সংস্থা থেকে সমর্থনপত্র।",
  "Risk register with mitigation actions for climate, security, COVID-like risks.":
    "জলবায়ু, নিরাপত্তা ও কোভিড-জাতীয় ঝুঁকির প্রশমন পদক্ষেপসহ ঝুঁকি রেজিস্টার।",
  "Concept note due 15 August 2026; full proposal upon invitation.":
    "কনসেপ্ট নোট ১৫ আগস্ট ২০২৬; পূর্ণ প্রস্তাবনা আমন্ত্রণসাপেক্ষে।",
  "Quarterly progress reports to UNDP Country Office (Dhaka).":
    "ইউএনডিপি কান্ট্রি অফিস (ঢাকা)-এ ত্রৈমাসিক অগ্রগতি প্রতিবেদন।",
  "Final evaluation by an independent third party within 90 days of project end.":
    "প্রকল্প শেষ হওয়ার ৯০ দিনের মধ্যে একটি স্বাধীন তৃতীয় পক্ষ কর্তৃক চূড়ান্ত মূল্যায়ন।",
  "Beneficiary list (minimum 5,000 households) with disaggregated demographics.":
    "বিচ্ছিন্ন জনমিতিসহ উপকারভোগী তালিকা (ন্যূনতম ৫,০০০ পরিবার)।",
  "Procurement plan complying with UNDP POPP procurement principles.":
    "ইউএনডিপি POPP ক্রয় নীতিমালা অনুযায়ী ক্রয় পরিকল্পনা।",

  // --- Grameenphone CSR ---
  "Applicant organization must be registered in Bangladesh for at least 3 years.":
    "আবেদনকারী সংস্থাকে বাংলাদেশে ন্যূনতম ৩ বছর নিবন্ধিত থাকতে হবে।",
  "Project focus must be digital literacy for youth (ages 15–24).":
    "প্রকল্পের মূল ফোকাস হতে হবে যুবদের (১৫–২৪ বছর) ডিজিটাল সাক্ষরতা।",
  "Project must reach a minimum of 2,000 direct beneficiaries.":
    "প্রকল্পের ন্যূনতম ২,০০০ সরাসরি উপকারভোগী থাকতে হবে।",
  "Provide 12-month implementation plan with monthly milestones.":
    "মাসিক মাইলফলকসহ ১২ মাসের বাস্তবায়ন পরিকল্পনা প্রদান করুন।",
  "Provide proposed curriculum aligned with national ICT competency framework.":
    "জাতীয় আইসিটি দক্ষতা কাঠামোর সাথে সংগতিপূর্ণ প্রস্তাবিত কারিকুলাম প্রদান করুন।",
  "Branding plan to acknowledge Grameenphone as sole sponsor.":
    "একমাত্র স্পনসর হিসেবে গ্রামীণফোনকে স্বীকৃতি দেওয়ার ব্র্যান্ডিং পরিকল্পনা।",
  "Detailed budget with maximum 15% administrative overhead.":
    "সর্বোচ্চ ১৫% প্রশাসনিক ব্যয়সহ বিস্তারিত বাজেট।",
  "Monitoring and evaluation framework with pre/post assessment.":
    "প্রি/পোস্ট মূল্যায়নসহ পর্যবেক্ষণ ও মূল্যায়ন কাঠামো।",
  "Letters from two local educational institution partners.":
    "দুটি স্থানীয় শিক্ষা প্রতিষ্ঠান অংশীদারের সমর্থনপত্র।",
  "Bank account in applicant organization's name (no personal accounts).":
    "আবেদনকারী সংস্থার নামে ব্যাংক হিসাব (ব্যক্তিগত অ্যাকাউন্ট নয়)।",
  "Mid-term and final narrative + financial reports.":
    "মধ্যবর্তী ও চূড়ান্ত বিবরণী + আর্থিক প্রতিবেদন।",
  "Concept note submission deadline: 30 June 2026, 5:00 PM.":
    "কনসেপ্ট নোট জমার শেষ সময়: ৩০ জুন ২০২৬, বিকাল ৫:০০।",
  "Selected applicants invited to pitch on 18 July 2026.":
    "নির্বাচিত আবেদনকারীদের ১৮ জুলাই ২০২৬ তারিখে পিচ করতে আমন্ত্রণ জানানো হবে।",
  "Project must complete within 12 months of contract signing.":
    "চুক্তি স্বাক্ষরের ১২ মাসের মধ্যে প্রকল্প সম্পন্ন করতে হবে।",

  // --- SME Foundation ---
  "Applicant must be a woman entrepreneur registered with SME Foundation.":
    "আবেদনকারীকে এসএমই ফাউন্ডেশনে নিবন্ধিত একজন নারী উদ্যোক্তা হতে হবে।",
  "Enterprise must have been operational for at least 18 months.":
    "প্রতিষ্ঠানটি অন্তত ১৮ মাস ধরে চালু থাকতে হবে।",
  "Annual turnover between ৳5,00,000 and ৳3,00,00,000.":
    "বার্ষিক টার্নওভার ৳৫,০০,০০০ থেকে ৳৩,০০,০০,০০০ এর মধ্যে।",
  "Submit trade license valid for the current year.":
    "চলতি বছরের জন্য বৈধ ট্রেড লাইসেন্স জমা দিন।",
  "Provide TIN certificate and bank statement for last 12 months.":
    "TIN সনদ ও গত ১২ মাসের ব্যাংক বিবরণী প্রদান করুন।",
  "Business plan with use-of-funds breakdown and 24-month projections.":
    "তহবিল ব্যবহার বিভাজন ও ২৪ মাসের প্রক্ষেপণসহ ব্যবসায়িক পরিকল্পনা।",
  "Identify at least 5 new jobs to be created with grant funds.":
    "গ্রান্ট তহবিল দিয়ে ন্যূনতম ৫টি নতুন কর্মসংস্থান সৃষ্টির পরিকল্পনা চিহ্নিত করুন।",
  "Photographs of business premises and current operations.":
    "ব্যবসা প্রাঙ্গণ ও বর্তমান কার্যক্রমের ছবি।",
  "Reference letters from two existing customers or suppliers.":
    "দুটি বিদ্যমান গ্রাহক বা সরবরাহকারীর কাছ থেকে রেফারেন্স পত্র।",
  "Attendance at SME Foundation orientation workshop.":
    "এসএমই ফাউন্ডেশন ওরিয়েন্টেশন কর্মশালায় উপস্থিতি।",
  "Application submission deadline: 31 August 2026.":
    "আবেদন জমার শেষ তারিখ: ৩১ আগস্ট ২০২৬।",
  "Disbursement in two tranches: 60% on award, 40% on mid-term review.":
    "দুই কিস্তিতে অর্থ ছাড়: পুরস্কারে ৬০%, মধ্যবর্তী পর্যালোচনায় ৪০%।",
};

export function translateRequirement(text: string, lang: Lang): string {
  if (lang === "bn") return REQUIREMENT_TRANSLATIONS[text] ?? text;
  return text;
}
