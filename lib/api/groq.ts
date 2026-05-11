export type GroqAuditRequest = {
  prompt: string;
  systemId: string;
  framework: "iso42001" | "eu-ai-act" | "combined";
};

export async function runGroqAssessment(payload: GroqAuditRequest) {
  const response = await fetch("/api/groq", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Groq proxy request failed.");
  }

  return response.json();
}
