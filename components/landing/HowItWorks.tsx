const steps = [
  "Inventory AI systems",
  "Assess risks",
  "Map controls",
  "Collect evidence",
  "Generate reports",
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-7xl px-6 py-24">
      <div className="max-w-2xl space-y-4">
        <p className="font-mono text-xs tracking-[0.3em] text-primary">
          PROCESS
        </p>
        <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Structured workflows for every audit cycle
        </h2>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-5">
        {steps.map((step, index) => (
          <div key={step} className="relative">
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="font-mono text-sm text-primary">0{index + 1}</p>
              <p className="mt-3 font-medium text-foreground">{step}</p>
            </div>
            {index < steps.length - 1 ? (
              <div className="absolute left-[calc(100%)] top-1/2 hidden h-px w-6 -translate-y-1/2 border-t border-border lg:block" />
            ) : null}
          </div>
        ))}
      </div>

      <div
        id="frameworks"
        className="mt-12 rounded-2xl border border-border bg-surface/70 p-6"
      >
        <p className="font-mono text-xs tracking-[0.24em] text-primary">
          FRAMEWORK COVERAGE
        </p>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-text">
          AuditAI is designed for dual-framework workstreams, combining AI
          management system controls from ISO 42001 with practical obligations
          and risk framing from the EU AI Act.
        </p>
      </div>
    </section>
  );
}
