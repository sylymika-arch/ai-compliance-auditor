export type FindingRecord = {
  id: string;
  systemId: string;
  title: string;
  severity: "low" | "medium" | "high";
  status: "open" | "in-progress" | "closed";
  updatedAt: string;
};

const KEY = "auditai.findings";

export function listFindings(): FindingRecord[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as FindingRecord[];
  } catch {
    return [];
  }
}
