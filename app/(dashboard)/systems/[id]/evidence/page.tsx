"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Download,
  FileText,
  Image as ImageIcon,
  Link as LinkIcon,
  Paperclip,
  Plus,
  StickyNote,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ComplianceFinding, MappingResult } from "@/lib/actions/mappings";
import {
  deleteEvidence,
  deleteFileFromIDB,
  EvidenceItem,
  getEvidence,
  getFileFromIDB,
  saveEvidence,
  saveFileToIDB,
} from "@/lib/storage/evidence";
import { AISystem, SYSTEMS_KEY } from "@/lib/storage/systems";

const FINDINGS_KEY = "auditai_findings";

type SavedMapping = MappingResult & { system_id: string };

const priorityOrder: Record<ComplianceFinding["priority"], number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};
const statusOrder: Record<ComplianceFinding["status"], number> = {
  non_compliant: 0,
  partial: 1,
  compliant: 2,
  not_applicable: 3,
};

const statusStyles: Record<ComplianceFinding["status"], string> = {
  compliant: "border-success/30 bg-success/10 text-success",
  partial: "border-warning/30 bg-warning/10 text-warning",
  non_compliant: "border-danger/30 bg-danger/10 text-danger",
  not_applicable: "border-border bg-muted/10 text-muted-text",
};
const statusLabels: Record<ComplianceFinding["status"], string> = {
  compliant: "Compliant",
  partial: "Partial",
  non_compliant: "Non-compliant",
  not_applicable: "N/A",
};
const priorityStyles: Record<ComplianceFinding["priority"], string> = {
  critical: "text-danger",
  high: "text-warning",
  medium: "text-primary",
  low: "text-muted-text",
};

const typeLabels: Record<EvidenceItem["type"], string> = {
  document: "Document",
  screenshot: "Screenshot",
  link: "Link",
  note: "Note",
};

const inputCls =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-text focus:outline-none focus:ring-2 focus:ring-primary/30";

function TypeIcon({
  type,
  className,
}: {
  type: EvidenceItem["type"];
  className?: string;
}) {
  const cls = className ?? "h-4 w-4";
  switch (type) {
    case "document":
      return <FileText className={cls} />;
    case "screenshot":
      return <ImageIcon className={cls} />;
    case "link":
      return <LinkIcon className={cls} />;
    case "note":
      return <StickyNote className={cls} />;
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function EvidencePage({ params }: { params: { id: string } }) {
  const [system, setSystem] = useState<AISystem | null>(null);
  const [findings, setFindings] = useState<ComplianceFinding[]>([]);
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);

  // form state
  const [formTitle, setFormTitle] = useState("");
  const [formType, setFormType] = useState<EvidenceItem["type"]>("document");
  const [formFile, setFormFile] = useState<File | null>(null);
  const [formUrl, setFormUrl] = useState("");
  const [formNote, setFormNote] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const systems = JSON.parse(
      window.localStorage.getItem(SYSTEMS_KEY) ?? "[]",
    ) as AISystem[];
    setSystem(systems.find((s) => s.id === params.id) ?? null);

    const allMappings = JSON.parse(
      window.localStorage.getItem(FINDINGS_KEY) ?? "[]",
    ) as SavedMapping[];
    const mapping = allMappings.find((m) => m.system_id === params.id);
    setFindings(mapping?.findings ?? []);

    setEvidence(getEvidence(params.id));
  }, [params.id]);

  function resetForm() {
    setFormTitle("");
    setFormType("document");
    setFormFile(null);
    setFormUrl("");
    setFormNote("");
    setSelectedFindingId(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  useEffect(() => {
    if (showAddForm) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [showAddForm]);

  function openAddForm(findingId?: string) {
    resetForm();
    setSelectedFindingId(findingId ?? null);
    setShowAddForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formTitle.trim()) return;
    setSubmitting(true);
    try {
      const id = crypto.randomUUID();
      const item: EvidenceItem = {
        id,
        system_id: params.id,
        finding_id: selectedFindingId,
        title: formTitle.trim(),
        type: formType,
        uploaded_at: new Date().toISOString(),
        ...(formFile && { file_name: formFile.name, file_size: formFile.size }),
        ...(formUrl.trim() && { url: formUrl.trim() }),
        ...(formNote.trim() && { note: formNote.trim() }),
      };
      if (formFile) {
        const base64 = await fileToBase64(formFile);
        await saveFileToIDB(id, base64);
      }
      saveEvidence(item);
      setEvidence(getEvidence(params.id));
      resetForm();
      setShowAddForm(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(item: EvidenceItem) {
    deleteEvidence(item.id);
    if (item.type === "document" || item.type === "screenshot") {
      await deleteFileFromIDB(item.id);
    }
    setEvidence(getEvidence(params.id));
  }

  async function handleDownload(item: EvidenceItem) {
    const base64 = await getFileFromIDB(item.id);
    if (!base64) return;
    const a = document.createElement("a");
    a.href = base64;
    a.download = item.file_name ?? item.title;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  const sortedFindings = [...findings].sort((a, b) => {
    const byStatus = statusOrder[a.status] - statusOrder[b.status];
    return byStatus !== 0
      ? byStatus
      : priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  const evidenceByFinding = (controlId: string) =>
    evidence.filter((e) => e.finding_id === controlId);
  const generalEvidence = evidence.filter((e) => e.finding_id === null);

  const coveredCount = new Set(
    evidence.filter((e) => e.finding_id).map((e) => e.finding_id),
  ).size;
  const coverage =
    findings.length > 0
      ? Math.round((coveredCount / findings.length) * 100)
      : 0;

  if (!system) return null;

  if (findings.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader system={system} />
        <Card className="bg-surface">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <AlertTriangle className="h-10 w-10 text-warning" />
            <div className="space-y-1">
              <h2 className="font-semibold">Compliance mapping required</h2>
              <p className="text-sm text-muted-text">
                Run compliance mapping before collecting evidence.
              </p>
            </div>
            <Button asChild>
              <Link href={`/systems/${params.id}/mapping`}>
                Go to Compliance Mapping
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <PageHeader system={system} />
        <Button onClick={() => openAddForm()} className="shrink-0">
          <Plus className="mr-1.5 h-4 w-4" />
          Add Evidence
        </Button>
      </div>

      {/* Add Evidence form */}
      {showAddForm && (
        <div ref={formRef}>
        <Card className="border-primary/30 bg-surface">
          <CardHeader>
            <CardTitle>Add Evidence</CardTitle>
            {selectedFindingId && (
              <CardDescription>
                Linked to:{" "}
                <span className="font-mono text-primary">
                  {selectedFindingId}
                </span>
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Finding select */}
              <div className="space-y-1.5">
                <label className="font-mono text-xs uppercase tracking-[0.16em] text-primary">
                  Link to finding
                </label>
                <select
                  className={inputCls}
                  value={selectedFindingId ?? ""}
                  onChange={(e) => setSelectedFindingId(e.target.value || null)}
                >
                  <option value="">General (not linked)</option>
                  {findings.map((f) => (
                    <option key={f.control_id} value={f.control_id}>
                      {f.control_id} — {f.control_title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Evidence type */}
              <div className="space-y-1.5">
                <label className="font-mono text-xs uppercase tracking-[0.16em] text-primary">
                  Evidence type
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(["document", "screenshot", "link", "note"] as const).map(
                    (t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setFormType(t)}
                        className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-xs transition ${
                          formType === t
                            ? "border-primary/50 bg-primary/10 text-primary"
                            : "border-border text-muted-text hover:border-primary/30 hover:text-foreground"
                        }`}
                      >
                        <TypeIcon type={t} className="h-5 w-5" />
                        {typeLabels[t]}
                      </button>
                    ),
                  )}
                </div>
              </div>

              {/* Title */}
              <div className="space-y-1.5">
                <label className="font-mono text-xs uppercase tracking-[0.16em] text-primary">
                  Title <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. AI Policy Document v2"
                  className={inputCls}
                />
              </div>

              {/* Conditional fields */}
              {(formType === "document" || formType === "screenshot") && (
                <div className="space-y-1.5">
                  <label className="font-mono text-xs uppercase tracking-[0.16em] text-primary">
                    File
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.docx"
                    onChange={(e) => setFormFile(e.target.files?.[0] ?? null)}
                    className="w-full text-sm text-muted-text file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-primary"
                  />
                  {formFile && (
                    <p className="text-xs text-muted-text">
                      {formFile.name} · {formatBytes(formFile.size)}
                    </p>
                  )}
                </div>
              )}

              {formType === "link" && (
                <div className="space-y-1.5">
                  <label className="font-mono text-xs uppercase tracking-[0.16em] text-primary">
                    URL
                  </label>
                  <input
                    type="url"
                    value={formUrl}
                    onChange={(e) => setFormUrl(e.target.value)}
                    placeholder="https://..."
                    className={inputCls}
                  />
                </div>
              )}

              {formType === "note" && (
                <div className="space-y-1.5">
                  <label className="font-mono text-xs uppercase tracking-[0.16em] text-primary">
                    Note
                  </label>
                  <textarea
                    value={formNote}
                    onChange={(e) => setFormNote(e.target.value)}
                    placeholder="Add reviewer notes, observations..."
                    rows={4}
                    className={`${inputCls} resize-none`}
                  />
                </div>
              )}

              {/* Additional notes (all types) */}
              {formType !== "note" && (
                <div className="space-y-1.5">
                  <label className="font-mono text-xs uppercase tracking-[0.16em] text-primary">
                    Additional notes{" "}
                    <span className="normal-case text-muted-text">
                      (optional)
                    </span>
                  </label>
                  <textarea
                    value={formNote}
                    onChange={(e) => setFormNote(e.target.value)}
                    placeholder="Add any additional context..."
                    rows={3}
                    className={`${inputCls} resize-none`}
                  />
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <Button
                  type="submit"
                  disabled={submitting || !formTitle.trim()}
                >
                  {submitting ? "Saving..." : "Save Evidence"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    resetForm();
                    setShowAddForm(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-surface">
          <CardContent className="pt-6">
            <p className="font-mono text-xs uppercase text-muted-text">
              Total evidence
            </p>
            <p className="text-2xl font-bold text-foreground">
              {evidence.length}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-surface">
          <CardContent className="pt-6">
            <p className="font-mono text-xs uppercase text-muted-text">
              Findings covered
            </p>
            <p className="text-2xl font-bold text-foreground">
              {coveredCount}{" "}
              <span className="text-base font-normal text-muted-text">
                / {findings.length}
              </span>
            </p>
          </CardContent>
        </Card>
        <Card className="bg-surface">
          <CardContent className="pt-6">
            <p className="font-mono text-xs uppercase text-muted-text">
              Coverage
            </p>
            <p className="text-2xl font-bold text-primary">{coverage}%</p>
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-border">
              <div
                className="h-1.5 rounded-full bg-primary transition-all"
                style={{ width: `${coverage}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Findings list */}
      <div className="space-y-3">
        {sortedFindings.map((finding) => {
          const items = evidenceByFinding(finding.control_id);
          const covered = items.length > 0;
          return (
            <div
              key={finding.control_id}
              className={`space-y-3 rounded-xl border p-4 transition-colors ${
                covered
                  ? "border-success/40 bg-success/5"
                  : "border-border bg-surface"
              }`}
            >
              {/* Finding header */}
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-mono text-xs text-primary">
                      {finding.control_id}
                    </p>
                    {covered && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-1.5 py-0.5 font-mono text-xs text-success">
                        <CheckCircle2 className="h-3 w-3" />
                        {items.length}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-foreground">
                    {finding.control_title}
                  </p>
                  <p className="mt-1 text-xs text-muted-text">
                    {finding.gap_description}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <Badge className={statusStyles[finding.status]}>
                    {statusLabels[finding.status]}
                  </Badge>
                  <Badge
                    className={`border border-border bg-transparent text-xs ${priorityStyles[finding.priority]}`}
                  >
                    {finding.priority}
                  </Badge>
                </div>
              </div>

              {/* Evidence items */}
              {items.length > 0 ? (
                <div className="space-y-2 border-l border-border pl-4">
                  {items.map((item) => (
                    <EvidenceRow
                      key={item.id}
                      item={item}
                      onDelete={handleDelete}
                      onDownload={handleDownload}
                    />
                  ))}
                </div>
              ) : (
                <p className="pl-4 text-xs italic text-muted-text">
                  No evidence attached
                </p>
              )}

              <Button
                size="sm"
                variant="outline"
                onClick={() => openAddForm(finding.control_id)}
              >
                <Paperclip className="mr-1.5 h-3.5 w-3.5" />
                <Link href="#evidence-form">Attach Evidence</Link>
              </Button>
            </div>
          );
        })}
      </div>

      {/* General evidence */}
      {generalEvidence.length > 0 && (
        <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-primary">
            General Evidence
          </p>
          <div className="space-y-2 border-l border-border pl-4">
            {generalEvidence.map((item) => (
              <EvidenceRow
                key={item.id}
                item={item}
                onDelete={handleDelete}
                onDownload={handleDownload}
              />
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      {evidence.length > 0 && (
        <div className="flex justify-end">
          <Button asChild>
            <Link href={`/systems/${params.id}/report`}>
              Proceed to Audit Report
              <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}

function PageHeader({ system }: { system: AISystem }) {
  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
        System workspace
      </p>
      <h1 className="mt-2 text-2xl font-semibold">{system.name}</h1>
      <p className="mt-1 text-sm text-muted-text">Evidence Collection</p>
    </div>
  );
}

function EvidenceRow({
  item,
  onDelete,
  onDownload,
}: {
  item: EvidenceItem;
  onDelete: (item: EvidenceItem) => void;
  onDownload: (item: EvidenceItem) => void;
}) {
  const hasFile = item.type === "document" || item.type === "screenshot";

  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <div className="flex min-w-0 items-center gap-2 text-muted-text">
        <TypeIcon type={item.type} className="h-4 w-4 shrink-0" />
        <span className="truncate font-medium text-foreground">
          {item.title}
        </span>
        {item.file_name && (
          <span className="hidden truncate text-xs sm:inline">
            {item.file_name}
            {item.file_size ? ` · ${formatBytes(item.file_size)}` : ""}
          </span>
        )}
        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden truncate text-xs text-primary underline sm:inline"
          >
            {item.url}
          </a>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1 text-xs text-muted-text">
        <span className="hidden sm:inline">{formatDate(item.uploaded_at)}</span>
        {hasFile && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            onClick={() => onDownload(item)}
            title="Download"
          >
            <Download className="h-3.5 w-3.5" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-muted-text hover:text-danger"
          onClick={() => onDelete(item)}
          title="Delete"
        >
          <XCircle className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
