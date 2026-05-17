import type { AuditReport } from "@/lib/actions/report";

export const REPORTS_KEY = "auditai_reports";

export type ReportRecord = AuditReport;

function readAll(): ReportRecord[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(
      window.localStorage.getItem(REPORTS_KEY) ?? "[]",
    ) as ReportRecord[];
  } catch {
    return [];
  }
}

export function getReports(): ReportRecord[] {
  return readAll();
}

export function saveReport(report: ReportRecord): void {
  if (typeof window === "undefined") return;
  const filtered = readAll().filter((r) => r.system_id !== report.system_id);
  window.localStorage.setItem(
    REPORTS_KEY,
    JSON.stringify([...filtered, report]),
  );
}

export function getReportBySystemId(system_id: string): ReportRecord | null {
  return readAll().find((r) => r.system_id === system_id) ?? null;
}
