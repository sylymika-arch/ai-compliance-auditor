import { openDB } from "idb";

export interface EvidenceItem {
  id: string;
  system_id: string;
  finding_id: string | null;
  title: string;
  type: "document" | "screenshot" | "link" | "note";
  file_name?: string;
  file_size?: number;
  url?: string;
  note?: string;
  uploaded_at: string;
}

export const EVIDENCE_KEY = "auditai_evidence";

// ── localStorage CRUD ──────────────────────────────────────────────

function readAll(): EvidenceItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(
      window.localStorage.getItem(EVIDENCE_KEY) ?? "[]",
    ) as EvidenceItem[];
  } catch {
    return [];
  }
}

export function getEvidence(system_id: string): EvidenceItem[] {
  return readAll().filter((item) => item.system_id === system_id);
}

export function saveEvidence(item: EvidenceItem): void {
  if (typeof window === "undefined") return;
  const all = readAll();
  const idx = all.findIndex((e) => e.id === item.id);
  if (idx >= 0) {
    all[idx] = item;
  } else {
    all.push(item);
  }
  window.localStorage.setItem(EVIDENCE_KEY, JSON.stringify(all));
}

export function deleteEvidence(id: string): void {
  if (typeof window === "undefined") return;
  const all = readAll().filter((e) => e.id !== id);
  window.localStorage.setItem(EVIDENCE_KEY, JSON.stringify(all));
}

// ── IndexedDB file storage ─────────────────────────────────────────

async function getDB() {
  return openDB("auditai-db", 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("evidence-files")) {
        db.createObjectStore("evidence-files");
      }
    },
  });
}

export async function saveFileToIDB(id: string, base64: string): Promise<void> {
  const db = await getDB();
  await db.put("evidence-files", base64, id);
}

export async function getFileFromIDB(id: string): Promise<string | null> {
  const db = await getDB();
  return (await db.get("evidence-files", id)) ?? null;
}

export async function deleteFileFromIDB(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("evidence-files", id);
}
