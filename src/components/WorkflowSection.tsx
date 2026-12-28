import { ArrowRight } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

const STAGES = [
  {
    index: '01',
    label: 'INPUT',
    title: 'Paste an informal client request.',
    description:
      'Email threads, chat dumps, voice notes, or a single vague sentence enter the workspace unmodified.',
    accent: 'text-[#B8F45A]',
    dot: 'bg-[#B8F45A]',
    glow: 'hover:border-[#B8F45A]/35',
  },
  {
    index: '02',
    label: 'ANALYZE',
    title: 'Gemini extracts explicit information and identifies ambiguity.',
    description:
      'Server-side structured JSON generation separates facts from vague phrases, contradictions, and unstated fields.',
    accent: 'text-[#B39BFF]',
    dot: 'bg-[#8057FF]',
    glow: 'hover:border-[#8057FF]/45',
  },
  {
    index: '03',
    label: 'VERIFY',
    title: 'BriefReady maps supporting evidence, detects gaps, and checks structured output.',
    description:
      'Deterministic JavaScript validates the JSON schema and verifies every quotation against your original message.',
    accent: 'text-[#34D399]',
    dot: 'bg-[#34D399]',
    glow: 'hover:border-[#34D399]/40',
  },
  {
    index: '04',
    label: 'BUILD THE BRIEF',
    title: 'Review, edit, clarify, and export a professional project brief.',
    description:
      'Edit all 10 brief sections, prioritize client questions, track readiness checklist items, and export cleanly.',
    accent: 'text-[#7AA3FF]',
    dot: 'bg-[#477BFF]',
    glow: 'hover:border-[#477BFF]/45',
  },
];

export function WorkflowSection() {
  const { ref, visible } = useScrollReveal<HTMLElement>(0.12);

  return (
    <section
      id="how-it-works"
      ref={ref}
      className="relative overflow-x-clip border-b border-white/[0.06] bg-[#0B1224] py-16 sm:py-24 scroll-mt-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-12 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(71,123,255,0.1)_0%,transparent_70%)] blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`reveal-item flex flex-col gap-4 border-b border-white/[0.08] pb-8 sm:pb-10 lg:flex-row lg:items-end lg:justify-between ${
            visible ? 'reveal-visible' : 'reveal-pending'
          }`}
        >
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#B8F45A]">
              Clarity Before Complexity
            </p>
            <h2
              className="mt-2 font-display font-bold leading-[1.12] tracking-[-0.025em] text-[#F5F7FF]"
              style={{ fontSize: 'clamp(1.65rem, 3.2vw, 2.35rem)', textWrap: 'balance' }}
            >
              From Raw Message to Project Clarity.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#A5AEC3]">
            Four transparent stages turn fragmented stakeholder requests into verified,
            human-controlled project specifications.
          </p>
        </div>

        {/* 4-stage pipeline with animated SVG connector bar on desktop */}
        <div className="relative mt-8 sm:mt-10">
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 12"
            preserveAspectRatio="none"
            className="hidden lg:block absolute left-0 right-0 top-[9px] h-3 w-full pointer-events-none"
          >
            <line
              x1="40"
              y1="6"
              x2="960"
              y2="6"
              stroke="rgba(165, 174, 195, 0.25)"
              strokeWidth="1.5"
              className="connector-dash"
            />
          </svg>

          <div className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-4">
            {STAGES.map((stage, idx) => (
              <div
                key={stage.index}
                style={{ transitionDelay: `${idx * 70}ms` }}
                className={`reveal-item glass-panel card-interactive rounded-2xl p-5 sm:p-6 flex flex-col justify-between min-w-0 ${stage.glow} ${
                  visible ? 'reveal-visible' : 'reveal-pending'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wide ${stage.accent}`}
                    >
                      <span className={`h-2 w-2 rounded-full ${stage.dot}`} />
                      {stage.index} — {stage.label}
                    </span>
                    {idx < STAGES.length - 1 && (
                      <ArrowRight className="hidden lg:block h-3.5 w-3.5 text-[#55617A]" />
                    )}
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold leading-snug tracking-tight text-[#F5F7FF]">
                    {stage.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.65] text-[#A5AEC3]">
                    {stage.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
