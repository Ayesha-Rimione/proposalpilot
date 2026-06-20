export type ComplianceStatus = "MET" | "PARTIAL" | "MISSING";

export interface ComplianceCheck {
  status: ComplianceStatus;
  is_mandatory: boolean;
}

export interface ReadinessResult {
  score: number;
  met: number;
  partial: number;
  missing: number;
  mandatory_missing: number;
}

export function calculateReadiness(checks: ComplianceCheck[]): ReadinessResult {
  let earned = 0;
  let max = 0;
  let met = 0,
    partial = 0,
    missing = 0,
    mandatory_missing = 0;

  for (const c of checks) {
    const weight = c.is_mandatory ? 2 : 1;
    max += weight;
    if (c.status === "MET") {
      earned += weight;
      met++;
    } else if (c.status === "PARTIAL") {
      earned += weight * 0.5;
      partial++;
    } else {
      missing++;
      if (c.is_mandatory) mandatory_missing++;
    }
  }

  const score = max === 0 ? 0 : Math.round((earned / max) * 100);
  return { score, met, partial, missing, mandatory_missing };
}
