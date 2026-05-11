export type AssessmentRecord = {
  id: string;
  systemId: string;
  model: string;
  status: "draft" | "reviewed" | "approved";
  summary: string;
  updatedAt: string;
};

const KEY = "auditai.assessments";

function read() {
  if (typeof window === "undefined") {
    return [] as AssessmentRecord[];
  }

  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as AssessmentRecord[];
  } catch {
    return [];
  }
}

export function listAssessments(systemId?: string) {
  const rows = read();
  return systemId ? rows.filter((row) => row.systemId === systemId) : rows;
}
