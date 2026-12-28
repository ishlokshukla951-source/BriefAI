import type { VerifiedAnalysisResult } from '../shared/types';

interface ValidationArchitectureSectionProps {
  latestAnalysis: VerifiedAnalysisResult | null;
}

export function ValidationArchitectureSection({
  latestAnalysis,
}: ValidationArchitectureSectionProps) {
  const layers = [
    {
      number: 'Layer 01',
      title: 'Structured JSON Generation',
      subtitle: 'Server-side Gemini API · Strict JSON Schema',
      description:
        'Requests are processed server-side with strict schema constraints so every extracted item adheres to explicit fields instead of free-form prose.',
      metric: latestAnalysis ? 'Schema Applied' : 'Awaiting Input',
      color: 'text-[#B8F45A]',
    },
    {
      number: 'Layer 02',
      title: 'Deterministic Schema Check',
      subtitle: 'Runtime JavaScript validation',
      description:
        'Before reaching the UI, a pure validator checks required objects, array shapes, priority enums, and string fields to catch malformed responses.',
      metric: latestAnalysis
        ? latestAnalysis.schemaValidation.valid
          ? 'Passed'
          : `${latestAnalysis.schemaValidation.errors.length} Flagged`
        : 'Deterministic',
      color: 'text-[#34D399]',
    },
    {
      number: 'Layer 03',
      title: 'Source Quotation Verification',
      subtitle: 'Exact, normalized & partial span matching',
      description:
        'Every quote attached to Confirmed and Unclear items is checked directly against your original message text with character offsets surfaced in the audit log.',
      metric: latestAnalysis
        ? `${latestAnalysis.verificationSummary.verifiedQuoteCount}/${latestAnalysis.verificationSummary.totalQuotedCount} Matched`
        : 'Zero-Trust Check',
      color: 'text-[#FF7D6E]',
    },
    {
      number: 'Layer 04',
      title: 'Human Decision Control',
      subtitle: 'Review, override, resolve & export',
      description:
        'You stay in charge of scope. Flag misclassified items as unclear, pick or type decisions, lock working assumptions, and export only what you approve.',
      metric: 'Always Editable',
      color: 'text-[#B39BFF]',
    },
  ];

  return (
    <section
      id="validation"
      className="relative overflow-x-clip border-b border-white/[0.06] bg-[#0B1224] py-16 text-[#F5F7FF] sm:py-24 scroll-mt-16"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/4 top-0 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(128,87,255,0.11)_0%,transparent_70%)] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#B8F45A]">
            Deterministic Integrity Architecture
          </p>
          <h2
            className="mt-2 font-display font-bold leading-[1.12] tracking-[-0.025em] text-[#F5F7FF]"
            style={{ fontSize: 'clamp(1.65rem, 3.2vw, 2.35rem)', textWrap: 'balance' }}
          >
            Built so you can verify every claim against its source.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A5AEC3] sm:text-base">
            Language models can overstate certainty. BriefReady pairs structured generation
            with deterministic JavaScript verification and explicit human approval.
          </p>
        </div>

        <div className="mt-10 sm:mt-12 grid gap-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.08] md:grid-cols-2 lg:grid-cols-4">
          {layers.map((layer) => (
            <div
              key={layer.number}
              className="flex flex-col justify-between bg-[#111A2E] p-5 sm:p-6 min-w-0 hover:bg-[#16213A] transition-colors"
            >
              <div>
                <p className={`font-mono text-[11px] font-semibold ${layer.color}`}>
                  {layer.number}
                </p>
                <h3 className="mt-2.5 font-display text-lg font-bold tracking-tight text-[#F5F7FF]">
                  {layer.title}
                </h3>
                <p className="mt-1 text-xs text-[#7A86A0]">{layer.subtitle}</p>
                <p className="mt-4 text-sm leading-relaxed text-[#A5AEC3]">
                  {layer.description}
                </p>
              </div>
              <div className="mt-6 border-t border-white/[0.08] pt-3 font-mono text-xs tabular-nums text-[#F5F7FF]">
                {layer.metric}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
