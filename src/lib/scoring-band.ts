export type Band = { label: string; bg: string; fg: string; desc: string };

export function scoringBand(score: number | null | undefined): Band {
  if (score == null) return { label: "Not scored", bg: "#F1F5F9", fg: "#475569", desc: "Upload an RFP to score" };
  if (score >= 80) return { label: "Ready", bg: "#DCFCE7", fg: "#15803D", desc: "80–100 · Ready to submit" };
  if (score >= 60) return { label: "At risk", bg: "#FEF3C7", fg: "#92400E", desc: "60–79 · At risk" };
  return { label: "Needs work", bg: "#FEE2E2", fg: "#991B1B", desc: "0–59 · Needs work" };
}

export const SCORING_LEGEND = [
  { range: "80–100", label: "Ready", fg: "#15803D", bg: "#DCFCE7" },
  { range: "60–79", label: "At risk", fg: "#92400E", bg: "#FEF3C7" },
  { range: "0–59", label: "Needs work", fg: "#991B1B", bg: "#FEE2E2" },
];
