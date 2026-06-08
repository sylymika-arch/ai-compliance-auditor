"use server";

import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

interface AISystem {
  id: string;
  name: string;
  purpose: string;
  department: string;
  data_types: string;
  deployment_context: string;
  vendor: string;
  is_third_party: boolean;
}

interface Organization {
  id: string;
  name: string;
  industry: string;
  size: string;
  country: string;
  eu_member: boolean;
  dpo_name: string;
  dpo_email: string;
  ai_governance_owner: string;
}

export interface IdentifiedRisk {
  title: string;
  severity: "critical" | "high" | "medium" | "low";
  category: string;
  description: string;
  mitigation: string;
}

export interface RiskAssessmentResult {
  risk_tier: "unacceptable" | "high" | "limited" | "minimal";
  risk_score: number;
  reasoning: string;
  relevant_articles: string[];
  recommendations: string[];
  iso_42001_clauses: string[];
  identified_risks: IdentifiedRisk[];
  assessed_at: string;
}

export async function assessRisk(
  system: AISystem,
  organization: Organization,
): Promise<RiskAssessmentResult> {
  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      temperature: 0.1,
      max_completion_tokens: 1500,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are an expert AI compliance auditor specializing in ISO 42001 and EU AI Act. Always respond with valid JSON only. No markdown, no extra text outside JSON.",
        },
        {
          role: "user",
          content: `Assess the risk tier for this AI system under EU AI Act and ISO 42001.

Organization:
- Name: ${organization.name}
- Industry: ${organization.industry}
- Size: ${organization.size}
- Country: ${organization.country}
- EU Member: ${organization.eu_member}

AI System:
- Name: ${system.name}
- Purpose: ${system.purpose}
- Department: ${system.department}
- Data types processed: ${system.data_types}
- Deployment context: ${system.deployment_context}
- Vendor: ${system.vendor}
- Third party: ${system.is_third_party}

Return ONLY this JSON:
{
  "risk_tier": "unacceptable" | "high" | "limited" | "minimal",
  "risk_score": number between 0 and 100,
  "reasoning": "2-3 sentences explaining the risk tier decision",
  "relevant_articles": ["EU AI Act Article X", "Annex III item Y"],
  "recommendations": ["recommendation 1", "recommendation 2", "recommendation 3"],
  "iso_42001_clauses": ["ISO 42001 clause X.X", "clause Y.Y"],
  "identified_risks": [
    {
      "title": "Short risk title",
      "severity": "critical" | "high" | "medium" | "low",
      "category": "Data Privacy" | "Human Oversight" | "Transparency" | "Fairness & Bias" | "Security & Robustness" | "Regulatory Compliance",
      "description": "1-2 sentences explaining why this is a risk for this specific system",
      "mitigation": "One actionable step to mitigate this risk"
    }
  ]
}

Rules for identified_risks:
- Minimum 5, maximum 10 risks
- Must be specific to this system — not generic
- At least 1 critical if risk_score > 70
- At least 2 high if risk_score > 50
- Order by severity: critical first, then high, medium, low
- Each risk must be unique — no duplicates`,
        },
      ],
    });

    const parsed = JSON.parse(completion.choices[0].message.content!);
    return { ...parsed, assessed_at: new Date().toISOString() };
  } catch (err) {
    throw new Error(
      "Assessment failed: " +
        (err instanceof Error ? err.message : String(err)),
    );
  }
}
