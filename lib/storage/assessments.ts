import type { RiskAssessmentResult } from "@/lib/actions/groq";

export type AssessmentRecord = RiskAssessmentResult & {
  system_id: string;
  system_name: string;
};

export const ASSESSMENTS_KEY = "auditai_assessments";

function read() {
  if (typeof window === "undefined") {
    return [] as AssessmentRecord[];
  }

  try {
    return JSON.parse(
      window.localStorage.getItem(ASSESSMENTS_KEY) ?? "[]",
    ) as AssessmentRecord[];
  } catch {
    return [];
  }
}

export function listAssessments(systemId?: string) {
  const rows = read();
  return systemId ? rows.filter((row) => row.system_id === systemId) : rows;
}

export function getAssessment(systemId: string) {
  const matches = read().filter((row) => row.system_id === systemId);

  if (matches.length === 0) {
    return null;
  }

  return matches.sort(
    (left, right) =>
      new Date(right.assessed_at).getTime() -
      new Date(left.assessed_at).getTime(),
  )[0];
}

export function saveAssessment(record: AssessmentRecord) {
  if (typeof window === "undefined") {
    return record;
  }
  console.log(record);
  const rows = read();
  const nextRows = [...rows, record];
  window.localStorage.setItem(ASSESSMENTS_KEY, JSON.stringify(nextRows));
  return record;
}
