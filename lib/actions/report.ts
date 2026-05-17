"use server";

import Groq from "groq-sdk";
import type { AISystem } from "@/lib/storage/systems";
import type { Organization } from "@/lib/storage/organization";
import type { RiskAssessmentResult } from "@/lib/actions/groq";
import type { MappingResult } from "@/lib/actions/mappings";
import type { EvidenceItem } from "@/lib/storage/evidence";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export interface AuditReport {
  id: string;
  system_id: string;
  system_name: string;
  generated_at: string;
  executive_summary: string;
  system_overview: string;
  risk_assessment_section: string;
  compliance_gap_analysis: string;
  evidence_summary: string;
  recommendations: string;
  conclusion: string;
  stats: {
    risk_tier: string;
    risk_score: number;
    total_controls: number;
    compliant: number;
    partial: number;
    non_compliant: number;
    not_applicable: number;
    evidence_count: number;
    findings_covered: number;
  };
}

export async function generateReport(
  system: AISystem,
  organization: Organization,
  assessment: RiskAssessmentResult,
  mapping: MappingResult,
  evidence: EvidenceItem[],
): Promise<AuditReport> {
  const findings = mapping.findings ?? [];
  const totalControls = findings.length;
  const compliant = findings.filter((f) => f.status === "compliant").length;
  const partial = findings.filter((f) => f.status === "partial").length;
  const nonCompliant = findings.filter((f) => f.status === "non_compliant").length;
  const notApplicable = findings.filter((f) => f.status === "not_applicable").length;
  const findingsCovered = new Set(
    evidence.map((e) => e.finding_id).filter(Boolean),
  ).size;

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.2,
      max_completion_tokens: 3000,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are a senior AI compliance auditor writing formal audit reports for management and regulators. Write in professional, formal English. Be specific and factual. Always respond with valid JSON only. No markdown, no text outside JSON.",
        },
        {
          role: "user",
          content: `Generate a formal AI compliance audit report.

=== ORGANIZATION ===
Name: ${organization.name}
Industry: ${organization.industry}
Size: ${organization.size}
Country: ${organization.country}
EU Member: ${organization.eu_member}
DPO: ${organization.dpo_name} (${organization.dpo_email})
AI Governance Owner: ${organization.ai_governance_owner}

=== AI SYSTEM ===
Name: ${system.name}
Purpose: ${system.purpose}
Department: ${system.department}
Data types: ${system.data_types}
Deployment: ${system.deployment_context}
Vendor: ${system.vendor}
Third party: ${system.is_third_party}

=== RISK ASSESSMENT ===
Risk tier: ${assessment.risk_tier}
Risk score: ${assessment.risk_score} / 100
Reasoning: ${assessment.reasoning}
Relevant articles: ${assessment.relevant_articles.join(", ")}
ISO 42001 clauses: ${assessment.iso_42001_clauses.join(", ")}

=== COMPLIANCE MAPPING STATS ===
Total controls assessed: ${totalControls}
Compliant: ${compliant}
Partial: ${partial}
Non-compliant: ${nonCompliant}
Not applicable: ${notApplicable}

=== TOP NON-COMPLIANT FINDINGS ===
${findings
  .filter((f) => f.status === "non_compliant")
  .slice(0, 8)
  .map((f) => `- ${f.control_id} (${f.framework}): ${f.gap_description}`)
  .join("\n")}

=== PARTIAL FINDINGS ===
${findings
  .filter((f) => f.status === "partial")
  .slice(0, 5)
  .map((f) => `- ${f.control_id}: ${f.gap_description}`)
  .join("\n")}

=== EVIDENCE COLLECTED ===
Total evidence items: ${evidence.length}
Types: ${[...new Set(evidence.map((e) => e.type))].join(", ")}
Findings covered by evidence: ${findingsCovered}

Return ONLY this JSON:
{
  "executive_summary": "2-3 paragraphs summarizing the audit scope, key findings, and overall compliance posture",
  "system_overview": "1-2 paragraphs describing the AI system, its purpose, and organizational context",
  "risk_assessment_section": "1-2 paragraphs explaining the risk tier classification and key risk factors",
  "compliance_gap_analysis": "2-3 paragraphs analyzing the main compliance gaps found across ISO 42001 and EU AI Act",
  "evidence_summary": "1 paragraph summarizing the evidence collected and coverage",
  "recommendations": "3-5 specific, prioritized recommendations for improving compliance",
  "conclusion": "1 paragraph concluding the audit with overall assessment"
}`,
        },
      ],
    });

    const parsed = JSON.parse(completion.choices[0].message.content!);

    return {
      id: crypto.randomUUID(),
      system_id: system.id,
      system_name: system.name,
      generated_at: new Date().toISOString(),
      ...parsed,
      stats: {
        risk_tier: assessment.risk_tier,
        risk_score: assessment.risk_score,
        total_controls: totalControls,
        compliant,
        partial,
        non_compliant: nonCompliant,
        not_applicable: notApplicable,
        evidence_count: evidence.length,
        findings_covered: findingsCovered,
      },
    };
  } catch (err) {
    throw new Error(
      "Report generation failed: " +
        (err instanceof Error ? err.message : String(err)),
    );
  }
}
