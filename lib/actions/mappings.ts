"use server";

import Groq from "groq-sdk";
import { AISystem } from "../storage/systems";
import { Organization } from "../storage/organization";
import { RiskAssessmentResult } from "./groq";
import controls from "data/controls.json";

export interface ComplianceFinding {
  control_id: string;
  framework: "ISO 42001" | "EU AI Act";
  control_title: string;
  status: "compliant" | "partial" | "non_compliant" | "not_applicable";
  gap_description: string;
  recommendation: string;
  priority: "critical" | "high" | "medium" | "low";
}

export interface MappingResult {
  system_id: string;
  findings: ComplianceFinding[];
  mapped_at: string;
  total: number;
  compliant: number;
  partial: number;
  non_compliant: number;
  not_applicable: number;
}

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function mapControls(
  system: AISystem,
  organization: Organization,
  assessment: RiskAssessmentResult,
): Promise<MappingResult> {
  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.1,
      max_completion_tokens: 4000,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are a strict AI compliance auditor specializing in ISO 42001 and EU AI Act.

Decision rules for status — follow exactly:
- "compliant" → explicit evidence in system description that this control is fully addressed
- "partial" → explicit evidence of SOME implementation but clearly incomplete
- "non_compliant" → no evidence this control is addressed at all
- "not_applicable" → control does not apply to this organization or system type

IMPORTANT: "partial" is NOT a default for uncertainty.
If you are unsure → use "non_compliant".
Only use "partial" when there is explicit partial evidence.

Your distribution MUST match the risk score:
- Risk score 0-30 → 60% compliant, 25% partial, 15% non_compliant
- Risk score 31-60 → 30% compliant, 30% partial, 40% non_compliant
- Risk score 61-80 → 10% compliant, 20% partial, 70% non_compliant
- Risk score 81-100 → 5% compliant, 10% partial, 85% non_compliant

Always respond with valid JSON only. No markdown, no text outside JSON.`,
        },
        {
          role: "user",
          content: `Map this AI system to compliance controls and identify gaps.

=== ORGANIZATION ===
Name: ${organization.name}
Industry: ${organization.industry}
Size: ${organization.size}
Country: ${organization.country}
EU Member: ${organization.eu_member}

=== AI SYSTEM ===
Name: ${system.name}
Purpose: ${system.purpose}
Department: ${system.department}
Data types processed: ${system.data_types}
Deployment context: ${system.deployment_context}
Vendor: ${system.vendor}
Third party: ${system.is_third_party}

=== RISK ASSESSMENT RESULTS ===
Risk tier: ${assessment.risk_tier}
Risk score: ${assessment.risk_score} / 100
Reasoning: ${assessment.reasoning}
Identified EU AI Act articles: ${assessment.relevant_articles.join(", ")}
Identified ISO 42001 clauses: ${assessment.iso_42001_clauses.join(", ")}
Recommendations from assessment: ${assessment.recommendations.join("; ")}

=== CONTROLS TO ASSESS ===
${JSON.stringify(controls, null, 2)}

=== MAPPING RULES ===
1. Assess EVERY control in the list — every control must appear exactly once
2. If organization.eu_member is false → mark ALL EU AI Act controls as "not_applicable"
3. If is_third_party is true → euaa-10, euaa-11, euaa-15 tend toward partial or non_compliant
4. Use identified articles and clauses from risk assessment to inform findings
5. gap_description must be specific to this system — not generic
6. recommendation must be actionable and specific
7. IMPORTANT: distribute statuses according to risk score ${assessment.risk_score}/100 as instructed in system prompt

=== RESPONSE FORMAT ===
Return ONLY this JSON object:
{
  "findings": [
    {
      "control_id": "iso-42001-5.2",
      "framework": "ISO 42001",
      "control_title": "AI policy",
      "status": "non_compliant",
      "gap_description": "No formal AI policy documented for HR screening system",
      "recommendation": "Draft and approve an AI policy covering intended use, prohibited uses, and oversight responsibilities",
      "priority": "high"
    }
  ]
}`,
        },
      ],
    });
    const parsed = JSON.parse(completion.choices[0].message.content!);
    return { ...parsed, assessed_at: new Date().toISOString() };
  } catch (err) {
    throw new Error(
      "MappingControls failed: " +
        (err instanceof Error ? err.message : String(err)),
    );
  }
}
