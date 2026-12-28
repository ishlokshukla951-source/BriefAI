import { useEffect, useRef, useState } from 'react';
import { Check, AlertTriangle, HelpCircle, Zap, Quote } from 'lucide-react';
import type { QuoteVerification, VerifiedAnalysisResult } from '../shared/types';

interface EvidenceMapViewProps {
  analysis: VerifiedAnalysisResult;
}

interface EvidenceEntry {
  id: string;
  kind: 'confirmed' | 'unclear' | 'missing' | 'contradiction';
  badge: string;
  title: string;
  quote: string;
  explanation: string;
  verification: QuoteVerification | null;
}

export function EvidenceMapView({ analysis }: EvidenceMapViewProps) {
  const entries: EvidenceEntry[] = [
    ...analysis.confirmed.map((c) => ({
      id: c.id,
      kind: 'confirmed' as const,
      badge: 'CONFIRMED',
      title: c.statement,
      quote: c.sourceQuote,
      explanation: c.classificationReason,
      verification: c.verification,
    })),
    ...analysis.contradictions.map((x) => ({
      id: x.id,
      kind: 'contradiction' as const,
      badge: 'CONTRADICTION',
      title: `${x.title}: ${x.description}`,
      quote: x.conflictingQuotes[0] || '',
      explanation: `Conflicting requirement detected. Resolution needed: ${x.resolutionQuestion}`,
      verification: x.verifications[0] || null,
    })),
    ...analysis.unclear.map((u) => ({
      id: u.id,
      kind: 'unclear' as const,
      badge: u.downgradedFromConfirmed ? 'DOWNGRADED · UNCLEAR' : 'UNCLEAR',
      title: u.statement,
      quote: u.sourceQuote,
      explanation: u.ambiguityReason,
      verification: u.verification,
    })),
    ...analysis.missing.map((m) => ({
      id: m.id,
      kind: 'missing' as const,
      badge: 'MISSING',
      title: m.area,
      quote: '',
      explanation: `No corresponding source evidence exists in the original message. ${m.whyItMatters}`,
      verification: null,
    })),
  ];

  const [selectedId, setSelectedId] = useState<string>(entries[0]?.id ?? '');
  const markRef = useRef<HTMLElement>(null);

  const selected = entries.find((e) => e.id === selectedId) ?? entries[0] ?? null;

  useEffect(() => {
    if (markRef.current) {
      markRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [selectedId]);

  const renderAnnotatedSource = () => {
    const source = analysis.sourceText;
    const v = selected?.verification;

    if (
      !selected ||
      selected.kind === 'missing' ||
      !v ||
      v.startIndex < 0 ||
      v.endIndex <= v.startIndex
    ) {
      return (
        <p className="whitespace-pre-wrap text-sm leading-[1.85] text-[#E2E8F0]">
          {source}
        </p>
      );
    }

    const before = source.slice(0, v.startIndex);
    const matched = source.slice(v.startIndex, v.endIndex);
    const after = source.slice(v.endIndex);

    return (
      <p className="whitespace-pre-wrap text-sm leading-[1.85] text-[#E2E8F0]">
        {before}
        <mark ref={markRef} key={selected.id} className="evidence-mark font-semibold">
          {matched}
        </mark>
        {after}
      </p>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A5AEC3]">
        <p>
          Select any extracted item on the right to trace its exact supporting evidence inside the original message.
        </p>
        <span className="font-mono tabular-nums text-[#B8F45A]">
          {analysis.verificationSummary.verifiedQuoteCount}/
          {analysis.verificationSummary.totalQuotedCount} quotes verified
        </span>
      </div>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
        {/* LEFT: Original Client Message with Highlighted Text */}
        <div className="glass-panel lg:col-span-6 rounded-2xl overflow-hidden flex flex-col min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#080E1D]/75 px-4 py-3">
            <span className="font-display text-xs font-bold text-[#F5F7FF]">
              Original Client Message
            </span>
            {selected && (
              <span className="font-mono text-[11px] text-[#7A86A0]">
                {selected.kind === 'missing'
                  ? 'No source span exists'
                  : selected.verification && selected.verification.startIndex >= 0
                  ? `Chars ${selected.verification.startIndex}–${selected.verification.endIndex} (${selected.verification.status})`
                  : 'Unverified span'}
              </span>
            )}
          </div>

          <div className="lg:max-h-[460px] lg:overflow-y-auto p-4 sm:p-5 flex-1 break-words">
            {renderAnnotatedSource()}
          </div>

          {selected && (
            <div className="border-t border-white/[0.08] bg-[#080E1D]/90 px-4 py-3.5 text-[#F5F7FF]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-mono font-semibold text-[#B8F45A]">
                  {selected.id} · {selected.badge}
                </span>
                <span className="text-[#7A86A0]">Why classified this way</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A5AEC3] break-words">
                {selected.explanation}
              </p>
            </div>
          )}
        </div>

        {/* RIGHT: Extracted Evidence Cards */}
        <div className="lg:col-span-6 space-y-2.5 lg:max-h-[580px] lg:overflow-y-auto lg:pr-1 min-w-0">
          {entries.map((entry) => {
            const active = selected?.id === entry.id;
            const styleMap = {
              confirmed: {
                icon: Check,
                label: 'text-[#34D399]',
                border: active
                  ? 'border-[#34D399]/70 ring-1 ring-[#34D399]/30 bg-[#34D399]/[0.09]'
                  : 'border-white/[0.08] bg-[#111A2E]/80 hover:border-[#34D399]/45',
              },
              unclear: {
                icon: AlertTriangle,
                label: 'text-[#FF7D6E]',
                border: active
                  ? 'border-[#FF7D6E]/70 ring-1 ring-[#FF7D6E]/30 bg-[#FF7D6E]/[0.09]'
                  : 'border-white/[0.08] bg-[#111A2E]/80 hover:border-[#FF7D6E]/45',
              },
              contradiction: {
                icon: Zap,
                label: 'text-[#FBBF24]',
                border: active
                  ? 'border-[#FBBF24]/70 ring-1 ring-[#FBBF24]/30 bg-[#FBBF24]/[0.1]'
                  : 'border-white/[0.08] bg-[#111A2E]/80 hover:border-[#FBBF24]/45',
              },
              missing: {
                icon: HelpCircle,
                label: 'text-[#C6B3FF]',
                border: active
                  ? 'border-[#8057FF]/75 ring-1 ring-[#8057FF]/35 bg-[#8057FF]/[0.11]'
                  : 'border-white/[0.08] bg-[#111A2E]/80 hover:border-[#8057FF]/45',
              },
            }[entry.kind];

            const Icon = styleMap.icon;

            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => setSelectedId(entry.id)}
                className={`w-full rounded-xl border p-4 text-left transition-all duration-150 cursor-pointer ${styleMap.border}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold ${styleMap.label}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {entry.badge}
                  </span>
                  <span className="font-mono text-[10px] text-[#7A86A0] tabular-nums">
                    {entry.id}
                  </span>
                </div>

                <p className="mt-1.5 text-sm font-semibold leading-snug text-[#F5F7FF]">
                  {entry.title}
                </p>

                {entry.quote ? (
                  <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-white/[0.06] bg-[#080E1D]/65 px-2.5 py-1.5 font-mono text-[11px] leading-relaxed text-[#E2E8F0]">
                    <Quote className="mt-0.5 h-3 w-3 shrink-0 opacity-60" />
                    <span>{entry.quote}</span>
                  </p>
                ) : (
                  <p className="mt-2 text-[11px] italic text-[#7A86A0]">
                    No supporting source evidence exists in the original message.
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
