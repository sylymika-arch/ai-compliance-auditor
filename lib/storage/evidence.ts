export type EvidenceRecord = {
  id: string;
  systemId: string;
  controlId: string;
  label: string;
  type: "document" | "link" | "screenshot" | "note";
  createdAt: string;
};

const KEY = "auditai.evidence";

export function listEvidence(systemId?: string): EvidenceRecord[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const records = JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as EvidenceRecord[];
    return systemId ? records.filter((record) => record.systemId === systemId) : records;
  } catch {
    return [];
  }
}
