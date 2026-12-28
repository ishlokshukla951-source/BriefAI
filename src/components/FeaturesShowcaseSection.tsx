import { useState, type PointerEvent } from 'react';
import {
  FileText,
  BookmarkCheck,
  Layers,
  GitBranch,
  AlertCircle,
  HelpCircle,
  ListChecks,
  Edit3,
  Copy,
  ShieldCheck,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { RippleButton } from './RippleButton';

interface FeaturesShowcaseSectionProps {
  onStartAnalyzing: () => void;
}

const FEATURES = [
  {
    icon: MessageSquare,
    title: 'Single Request Input',
    description: 'Paste one raw client message at a time without clutter or account setup.',
    span: 'lg:col-span-4',
    tone: 'glass',
  },
  {
    icon: BookmarkCheck,
    title: 'Original Message Preservation',
    description: 'Your exact client message stays intact side-by-side throughout analysis and editing.',
    span: 'lg:col-span-4',
    tone: 'glass',
  },
  {
    icon: ShieldCheck,
    title: 'AI Requirement Extraction',
    description: 'Server-side Gemini parses explicit requests into structured JSON validated by schema.',
    span: 'lg:col-span-4',
    tone: 'purple',
  },
  {
    icon: Layers,
    title: 'Three-Tier Classification',
    description: 'Cleanly separates Confirmed (emerald), Unclear (coral), and Missing (purple) with accessible labels.',
    span: 'lg:col-span-6',
    tone: 'glass',
  },
  {
    icon: GitBranch,
    title: 'Interactive Evidence Mapping',
    description: 'Click any extracted item to highlight its exact verbatim span inside the original message. Unverified claims are never shown as Confirmed.',
    span: 'lg:col-span-6',
    tone: 'blue',
  },
  {
    icon: AlertCircle,
    title: 'Vague Phrase & Contradiction Detection',
    description: 'Flags hedged language ("ASAP", "modern", "all important features") and surfaces direct conflicts side-by-side.',
    span: 'lg:col-span-4',
    tone: 'glass',
  },
  {
    icon: HelpCircle,
    title: 'Missing Information Detection',
    description: 'Identifies omitted decisions such as budget, page counts, content ownership, and approval flow.',
    span: 'lg:col-span-4',
    tone: 'glass',
  },
  {
    icon: FileText,
    title: 'Priority Questions',
    description: 'Ranks client questions by HIGH, MEDIUM, and LOW priority with reasons and inline editing.',
    span: 'lg:col-span-4',
    tone: 'glass',
  },
  {
    icon: Edit3,
    title: 'Editable 10-Section Project Brief',
    description: 'Document-style editing across all 10 sections with "[To be confirmed]" placeholders and live unsaved indicators.',
    span: 'lg:col-span-5',
    tone: 'glass',
  },
  {
    icon: ListChecks,
    title: 'Project Readiness Checklist',
    description: 'Track all 11 items across Purpose, Scope, Content, Timeline, and Completion with human review states.',
    span: 'lg:col-span-4',
    tone: 'glass',
  },
  {
    icon: Copy,
    title: 'Copy & Export',
    description: 'Export the latest human-edited brief as plain text (.txt), Markdown (.md), JSON, or printable PDF.',
    span: 'lg:col-span-3',
    tone: 'lime',
  },
] as const;

function FeatureCard({
  feature,
  visible,
  delay,
}: {
  feature: (typeof FEATURES)[number];
  visible: boolean;
  delay: number;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const Icon = feature.icon;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 4, ry: x * 4 });
  };

  const isLime = feature.tone === 'lime';
  const isPurple = feature.tone === 'purple';
  const isBlue = feature.tone === 'blue';

  const cardClasses = isLime
    ? 'border-[#B8F45A] bg-[#B8F45A] text-[#080E1D] shadow-[0_18px_40px_-20px_rgba(184,244,90,0.45)]'
    : isPurple
    ? 'border-[#8057FF]/35 bg-gradient-to-br from-[#8057FF]/22 via-[#111A2E] to-[#111A2E] text-[#F5F7FF]'
    : isBlue
    ? 'border-[#477BFF]/35 bg-gradient-to-br from-[#477BFF]/20 via-[#111A2E] to-[#111A2E] text-[#F5F7FF]'
    : 'glass-panel text-[#F5F7FF]';

  const iconClasses = isLime
    ? 'bg-[#080E1D]/12 text-[#080E1D]'
    : isPurple
    ? 'bg-[#8057FF]/20 text-[#C6B3FF]'
    : isBlue
    ? 'bg-[#477BFF]/20 text-[#7AA3FF]'
    : 'bg-white/[0.06] text-[#B8F45A]';

  return (
    <div
      onPointerMove={onMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        transitionDelay: `${delay}ms`,
        transform:
          tilt.rx !== 0 || tilt.ry !== 0
            ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-3px)`
            : undefined,
      }}
      className={`reveal-item card-interactive rounded-2xl border p-5 sm:p-6 flex flex-col justify-between min-w-0 ${feature.span} ${cardClasses} ${
        visible ? 'reveal-visible' : 'reveal-pending'
      }`}
    >
      <div>
        <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${iconClasses}`}>
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="mt-4 font-display text-base sm:text-lg font-bold tracking-tight break-words">
          {feature.title}
        </h3>
        <p
          className={`mt-2 text-sm leading-relaxed break-words ${
            isLime ? 'text-[#0E1729]' : 'text-[#A5AEC3]'
          }`}
        >
          {feature.description}
        </p>
      </div>
    </div>
  );
}

export function FeaturesShowcaseSection({ onStartAnalyzing }: FeaturesShowcaseSectionProps) {
  const { ref, visible } = useScrollReveal<HTMLElement>(0.1);

  return (
    <section
      id="features"
      ref={ref}
      className="relative overflow-x-clip bg-[#080E1D] py-16 sm:py-24 scroll-mt-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-[radial-gradient(circle,rgba(184,244,90,0.08)_0%,transparent_70%)] blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#B39BFF]">
              Round 2 Capabilities
            </p>
            <h2
              className="mt-2 font-display font-bold leading-[1.12] tracking-[-0.025em] text-[#F5F7FF]"
              style={{ fontSize: 'clamp(1.65rem, 3.2vw, 2.35rem)', textWrap: 'balance' }}
            >
              Every safeguard required to move from vague request to reliable brief.
            </h2>
          </div>

          <RippleButton
            type="button"
            onClick={onStartAnalyzing}
            className="btn-electric inline-flex min-h-[48px] w-full sm:w-auto self-start lg:self-auto items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer whitespace-nowrap"
          >
            Open Live Workspace
            <ArrowRight className="arrow-slide h-4 w-4" />
          </RippleButton>
        </div>

        <div className="mt-8 sm:mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-12">
          {FEATURES.map((feature, idx) => (
            <FeatureCard
              key={feature.title}
              feature={feature}
              visible={visible}
              delay={Math.min(idx * 40, 280)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
