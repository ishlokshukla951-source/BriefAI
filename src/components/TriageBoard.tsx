import { useState } from 'react';
import {
  Check,
  AlertTriangle,
  HelpCircle,
  Search,
  Quote,
  RotateCcw,
  Flag,
} from 'lucide-react';
import type {
  DecisionMap,
  HumanDecision,
  QuoteVerification,
  VerifiedAnalysisResult,
} from '../shared/types';

interface TriageBoardProps {
  analysis: VerifiedAnalysisResult;
  decisions: DecisionMap;
  onUpdateDecision: (decision: HumanDecision) => void;
  onClearDecision: (itemId: string) => void;
  onHighlightQuote: (verification: QuoteVerification, quoteText: string, label: string) => void;
  activeHighlightQuote: string | null;
}

type FilterTab = 'all' | 'confirmed' | 'unclear' | 'missing';

function getVerificationLabel(verification: QuoteVerification): {
  label: string;
  className: string;
} {
  switch (verification.status) {
    case 'exact':
      return { label: 'Exact match', className: 'text-[#34D399]' };
    case 'normalized':
      return { label: 'Normalized match', className: 'text-[#34D399]' };
    case 'partial':
      return {
        label: `Partial match (${Math.round(verification.matchRatio * 100)}%)`,
        className: 'text-[#FBBF24]',
      };
    default:
      return { label: 'Unverified quote', className: 'text-[#FF7D6E]' };
  }
}

export function TriageBoard({
  analysis,
  decisions,
  onUpdateDecision,
  onClearDecision,
  onHighlightQuote,
  activeHighlightQuote,
}: TriageBoardProps) {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [draftInputs, setDraftInputs] = useState<Record<string, string>>({});
  const [flaggingId, setFlaggingId] = useState<string | null>(null);
  const [flagNote, setFlagNote] = useState('');

  const q = searchQuery.trim().toLowerCase();

  const matchesSearch = (...fields: string[]) => {
    if (!q) return true;
    return fields.some((f) => f.toLowerCase().includes(q));
  };

  const confirmedItems = analysis.confirmed.filter((item) =>
    matchesSearch(item.id, item.category, item.statement, item.sourceQuote, item.acceptanceCriteria)
  );
  const unclearItems = analysis.unclear.filter((item) =>
    matchesSearch(
      item.id,
      item.category,
      item.statement,
      item.sourceQuote,
      item.ambiguityReason,
      item.clarificationQuestion
    )
  );
  const missingItems = analysis.missing.filter((item) =>
    matchesSearch(item.id, item.category, item.area, item.gapDescription, item.suggestedQuestion)
  );

  const showConfirmed = filter === 'all' || filter === 'confirmed';
  const showUnclear = filter === 'all' || filter === 'unclear';
  const showMissing = filter === 'all' || filter === 'missing';

  const totalVisible =
    (showConfirmed ? confirmedItems.length : 0) +
    (showUnclear ? unclearItems.length : 0) +
    (showMissing ? missingItems.length : 0);

  const setDraft = (id: string, value: string) => {
    setDraftInputs((prev) => ({ ...prev, [id]: value }));
  };

  const nowIso = () => new Date().toISOString();

  return (
    <div className="space-y-6">
      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter requirement items"
          className="grid grid-cols-2 sm:inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#080E1D]/75 p-1"
        >
          {(
            [
              {
                id: 'all',
                label: `All (${analysis.confirmed.length + analysis.unclear.length + analysis.missing.length})`,
              },
              { id: 'confirmed', label: `Confirmed (${analysis.confirmed.length})` },
              { id: 'unclear', label: `Unclear (${analysis.unclear.length})` },
              { id: 'missing', label: `Missing (${analysis.missing.length})` },
            ] as Array<{ id: FilterTab; label: string }>
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[38px] sm:min-h-[32px] rounded-lg px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap text-center tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer ${
                  active
                    ? 'bg-[#16213A] text-[#F5F7FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                    : 'text-[#A5AEC3] hover:text-[#F5F7FF]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-44 shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7A86A0]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter items..."
            aria-label="Filter extracted items"
            className="glass-input min-h-[42px] sm:min-h-[36px] w-full rounded-lg py-1.5 pl-9 pr-3 text-xs"
          />
        </div>
      </div>

      {totalVisible === 0 && analysis.contradictions.length === 0 && (
        <div className="glass-panel rounded-xl px-6 py-10 text-center">
          <p className="text-sm font-medium text-[#F5F7FF]">No items match this filter.</p>
          <p className="mt-1 text-xs text-[#7A86A0]">
            Clear your search query or switch to another category tab.
          </p>
        </div>
      )}

      {/* CONTRADICTIONS BANNER (when detected) */}
      {filter === 'all' && analysis.contradictions.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between border-b border-[#FBBF24]/30 pb-2">
            <h4 className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#F5F7FF]">
              <span className="warn-subtle inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#FBBF24]/18 text-[#FBBF24]">
                <AlertTriangle className="h-3.5 w-3.5" />
              </span>
              Detected Contradictions
            </h4>
            <span className="text-xs font-medium text-[#FBBF24] tabular-nums">
              {analysis.contradictions.length} conflict
              {analysis.contradictions.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="space-y-2.5">
            {analysis.contradictions.map((conflict) => (
              <article
                key={conflict.id}
                className="rounded-xl border border-[#FBBF24]/35 bg-[#FBBF24]/[0.08] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#FBBF24] tabular-nums">
                    {conflict.id} · {conflict.severity} severity
                  </span>
                  <span className="font-medium text-[#FDE68A]">Requires client resolution</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#F5F7FF]">{conflict.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#E5E7EB]">
                  {conflict.description}
                </p>
                {conflict.conflictingQuotes.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {conflict.conflictingQuotes.map((qText, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() =>
                          onHighlightQuote(
                            conflict.verifications[i] || {
                              status: 'unverified',
                              matchRatio: 0,
                              startIndex: -1,
                              endIndex: -1,
                              matchedText: '',
                            },
                            qText,
                            conflict.id
                          )
                        }
                        className="rounded-md border border-[#FBBF24]/35 bg-[#080E1D]/75 px-2.5 py-1 font-mono text-[11px] text-[#FDE68A] hover:border-[#FBBF24] cursor-pointer"
                      >
                        &ldquo;{qText}&rdquo;
                      </button>
                    ))}
                  </div>
                )}
                <p className="mt-2.5 text-xs font-medium text-[#F5F7FF]">
                  Resolution question: {conflict.resolutionQuestion}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* CONFIRMED SECTION */}
      {showConfirmed && confirmedItems.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
            <h4 className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#F5F7FF]">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#34D399]/18 text-[#34D399]">
                <Check className="h-3.5 w-3.5" />
              </span>
              Confirmed Requirements
            </h4>
            <span className="text-xs text-[#7A86A0] tabular-nums">
              {confirmedItems.length} item{confirmedItems.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="space-y-3">
            {confirmedItems.map((item) => {
              const override = decisions[item.id];
              const isFlagged = override?.status === 'flagged_unclear';
              const vMeta = getVerificationLabel(item.verification);
              const isSelected =
                activeHighlightQuote === item.sourceQuote && Boolean(item.sourceQuote);

              return (
                <article
                  key={item.id}
                  className={`rounded-xl border p-4 transition-colors ${
                    isFlagged
                      ? 'border-[#FF7D6E]/45 bg-[#FF7D6E]/[0.08]'
                      : isSelected
                      ? 'border-[#34D399]/65 bg-[#34D399]/[0.07] ring-1 ring-[#34D399]/25'
                      : 'border-white/[0.08] bg-[#111A2E]/85'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7A86A0]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono font-semibold text-[#F5F7FF] tabular-nums">
                        {item.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#A5AEC3]">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.priority} priority</span>
                      {isFlagged && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#FF7D6E]">Flagged unclear</span>
                        </>
                      )}
                    </div>

                    {!isFlagged ? (
                      <button
                        type="button"
                        onClick={() => {
                          setFlaggingId(flaggingId === item.id ? null : item.id);
                          setFlagNote('');
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#A5AEC3] hover:text-[#FF7D6E] transition-colors cursor-pointer"
                      >
                        <Flag className="h-3 w-3" />
                        Flag unclear
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onClearDecision(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#A5AEC3] hover:text-[#F5F7FF] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Restore confirmed
                      </button>
                    )}
                  </div>

                  <p className="mt-2 text-sm font-semibold leading-snug text-[#F5F7FF]">
                    {item.statement}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A5AEC3]">
                    <span className="font-medium text-[#F5F7FF]">Acceptance: </span>
                    {item.acceptanceCriteria}
                  </p>

                  {isFlagged && override?.resolutionText && (
                    <p className="mt-2 rounded-lg border border-[#FF7D6E]/30 bg-[#080E1D]/60 px-3 py-2 text-xs text-[#FFD2CC]">
                      Reviewer note: {override.resolutionText}
                    </p>
                  )}

                  {flaggingId === item.id && (
                    <div className="mt-3 flex flex-col gap-2 border-t border-white/[0.08] pt-3 sm:flex-row">
                      <input
                        type="text"
                        value={flagNote}
                        onChange={(e) => setFlagNote(e.target.value)}
                        placeholder="Why does this need clarification?"
                        className="glass-input min-h-[42px] sm:min-h-[36px] flex-1 rounded-lg px-3 py-1.5 text-xs"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateDecision({
                              itemId: item.id,
                              itemType: 'confirmed_override',
                              status: 'flagged_unclear',
                              resolutionText: flagNote.trim() || 'Marked for client confirmation.',
                              updatedAt: nowIso(),
                            });
                            setFlaggingId(null);
                            setFlagNote('');
                          }}
                          className="btn-electric min-h-[42px] sm:min-h-[36px] flex-1 sm:flex-none rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Confirm Flag
                        </button>
                        <button
                          type="button"
                          onClick={() => setFlaggingId(null)}
                          className="min-h-[42px] sm:min-h-[36px] rounded-lg px-3 py-1.5 text-xs text-[#A5AEC3] hover:text-[#F5F7FF] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {item.sourceQuote && (
                    <button
                      type="button"
                      onClick={() => onHighlightQuote(item.verification, item.sourceQuote, item.id)}
                      className="mt-3 flex w-full items-start justify-between gap-3 rounded-lg border border-white/[0.06] bg-[#080E1D]/70 px-3 py-2 text-left transition-colors hover:border-[#34D399]/35 hover:bg-[#0D1629] cursor-pointer"
                    >
                      <span className="flex items-start gap-2 font-mono text-[11px] leading-relaxed text-[#E2E8F0]">
                        <Quote className="mt-0.5 h-3 w-3 shrink-0 text-[#34D399]" />
                        <span>{item.sourceQuote}</span>
                      </span>
                      <span
                        className={`shrink-0 text-[11px] font-medium whitespace-nowrap ${vMeta.className}`}
                      >
                        {vMeta.label}
                      </span>
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* UNCLEAR SECTION */}
      {showUnclear && unclearItems.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
            <h4 className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#F5F7FF]">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#FF7D6E]/18 text-[#FF7D6E]">
                <AlertTriangle className="h-3.5 w-3.5" />
              </span>
              Unclear Items Requiring Clarification
            </h4>
            <span className="text-xs text-[#7A86A0] tabular-nums">
              {unclearItems.length} item{unclearItems.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="space-y-3">
            {unclearItems.map((item) => {
              const decision = decisions[item.id];
              const isResolved = decision?.status === 'resolved';
              const vMeta = getVerificationLabel(item.verification);
              const draft = draftInputs[item.id] ?? '';

              return (
                <article
                  key={item.id}
                  className={`rounded-xl border p-4 transition-colors ${
                    isResolved
                      ? 'border-[#34D399]/40 bg-[#34D399]/[0.07]'
                      : 'border-white/[0.08] bg-[#111A2E]/85'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7A86A0]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono font-semibold text-[#F5F7FF] tabular-nums">
                        {item.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#A5AEC3]">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-medium ${
                          isResolved ? 'text-[#34D399]' : 'text-[#FF7D6E]'
                        }`}
                      >
                        {isResolved ? 'Resolved' : 'Needs answer'}
                      </span>
                      {item.downgradedFromConfirmed && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[11px] font-medium text-[#B39BFF]">
                            Downgraded from Confirmed
                          </span>
                        </>
                      )}
                    </div>

                    {isResolved && (
                      <button
                        type="button"
                        onClick={() => onClearDecision(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#A5AEC3] hover:text-[#F5F7FF] cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Reopen
                      </button>
                    )}
                  </div>

                  <p className="mt-2 text-sm font-semibold leading-snug text-[#F5F7FF]">
                    {item.statement}
                  </p>
                  <p className="mt-1 text-xs text-[#A5AEC3]">{item.ambiguityReason}</p>
                  <p className="mt-2 text-xs font-medium text-[#F5F7FF]">
                    Question: {item.clarificationQuestion}
                  </p>

                  {item.sourceQuote && (
                    <button
                      type="button"
                      onClick={() => onHighlightQuote(item.verification, item.sourceQuote, item.id)}
                      className="mt-2.5 flex w-full items-start justify-between gap-3 rounded-lg border border-white/[0.06] bg-[#080E1D]/70 px-3 py-2 text-left transition-colors hover:border-[#FF7D6E]/40 hover:bg-[#0D1629] cursor-pointer"
                    >
                      <span className="flex items-start gap-2 font-mono text-[11px] leading-relaxed text-[#E2E8F0]">
                        <Quote className="mt-0.5 h-3 w-3 shrink-0 text-[#FF7D6E]" />
                        <span>{item.sourceQuote}</span>
                      </span>
                      <span
                        className={`shrink-0 text-[11px] font-medium whitespace-nowrap ${vMeta.className}`}
                      >
                        {vMeta.label}
                      </span>
                    </button>
                  )}

                  {isResolved ? (
                    <div className="mt-3 rounded-lg border border-[#34D399]/30 bg-[#080E1D]/65 px-3 py-2.5 text-xs text-[#F5F7FF]">
                      <span className="font-semibold text-[#34D399]">Confirmed decision: </span>
                      {decision.resolutionText}
                    </div>
                  ) : (
                    <div className="mt-3 space-y-2.5 border-t border-white/[0.08] pt-3">
                      {item.proposedOptions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {item.proposedOptions.map((option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() =>
                                onUpdateDecision({
                                  itemId: item.id,
                                  itemType: 'unclear',
                                  status: 'resolved',
                                  resolutionText: option,
                                  updatedAt: nowIso(),
                                })
                              }
                              className="rounded-lg border border-white/[0.1] bg-[#080E1D]/70 px-2.5 py-1 text-xs font-medium text-[#A5AEC3] hover:border-[#B8F45A]/50 hover:bg-[#16213A] hover:text-[#F5F7FF] transition-colors cursor-pointer"
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={draft}
                          onChange={(e) => setDraft(item.id, e.target.value)}
                          placeholder="Or type a custom decision..."
                          aria-label={`Custom decision for ${item.id}`}
                          className="glass-input min-h-[42px] sm:min-h-[36px] flex-1 rounded-lg px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          disabled={!draft.trim()}
                          onClick={() => {
                            if (!draft.trim()) return;
                            onUpdateDecision({
                              itemId: item.id,
                              itemType: 'unclear',
                              status: 'resolved',
                              resolutionText: draft.trim(),
                              updatedAt: nowIso(),
                            });
                            setDraft(item.id, '');
                          }}
                          className="btn-electric min-h-[42px] sm:min-h-[36px] w-full sm:w-auto rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                        >
                          Confirm Decision
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* MISSING SECTION */}
      {showMissing && missingItems.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
            <h4 className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#F5F7FF]">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#8057FF]/22 text-[#C6B3FF]">
                <HelpCircle className="h-3.5 w-3.5" />
              </span>
              Missing Project Decisions
            </h4>
            <span className="text-xs text-[#7A86A0] tabular-nums">
              {missingItems.length} item{missingItems.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="space-y-3">
            {missingItems.map((item) => {
              const decision = decisions[item.id];
              const isAddressed =
                decision?.status === 'resolved' || decision?.status === 'assumed';
              const draft = draftInputs[item.id] ?? '';

              return (
                <article
                  key={item.id}
                  className={`rounded-xl border p-4 transition-colors ${
                    isAddressed
                      ? 'border-[#8057FF]/45 bg-[#8057FF]/[0.09]'
                      : 'border-white/[0.08] bg-[#111A2E]/85'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7A86A0]">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-semibold text-[#F5F7FF] tabular-nums">
                        {item.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#A5AEC3]">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-medium ${
                          isAddressed ? 'text-[#C6B3FF]' : 'text-[#B39BFF]'
                        }`}
                      >
                        {decision?.status === 'resolved'
                          ? 'Decision recorded'
                          : decision?.status === 'assumed'
                          ? 'Assumption locked'
                          : 'Unanswered gap'}
                      </span>
                    </div>

                    {isAddressed && (
                      <button
                        type="button"
                        onClick={() => onClearDecision(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#A5AEC3] hover:text-[#F5F7FF] cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Reopen
                      </button>
                    )}
                  </div>

                  <p className="mt-2 text-sm font-semibold leading-snug text-[#F5F7FF]">
                    {item.area}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#A5AEC3]">
                    {item.gapDescription}
                  </p>
                  <p className="mt-1.5 text-xs text-[#A5AEC3]">
                    <span className="font-medium text-[#F5F7FF]">Why it matters: </span>
                    {item.whyItMatters}
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-[#F5F7FF]">
                    Suggested question: {item.suggestedQuestion}
                  </p>

                  {isAddressed ? (
                    <div className="mt-3 rounded-lg border border-[#8057FF]/35 bg-[#080E1D]/65 px-3 py-2.5 text-xs text-[#F5F7FF]">
                      <span className="font-semibold text-[#C6B3FF]">
                        {decision.status === 'resolved' ? 'Final decision: ' : 'Working assumption: '}
                      </span>
                      {decision.resolutionText}
                    </div>
                  ) : (
                    <div className="mt-3 space-y-2.5 border-t border-white/[0.08] pt-3">
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={draft}
                          onChange={(e) => setDraft(item.id, e.target.value)}
                          placeholder="Enter confirmed answer..."
                          aria-label={`Answer for ${item.area}`}
                          className="glass-input min-h-[42px] sm:min-h-[36px] flex-1 rounded-lg px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          disabled={!draft.trim()}
                          onClick={() => {
                            if (!draft.trim()) return;
                            onUpdateDecision({
                              itemId: item.id,
                              itemType: 'missing',
                              status: 'resolved',
                              resolutionText: draft.trim(),
                              updatedAt: nowIso(),
                            });
                            setDraft(item.id, '');
                          }}
                          className="btn-electric min-h-[42px] sm:min-h-[36px] w-full sm:w-auto rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                        >
                          Save Answer
                        </button>
                      </div>

                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs">
                        <span className="text-[#7A86A0] break-words">
                          Default assumption:{' '}
                          <span className="text-[#E2E8F0]">{item.defaultAssumption}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDecision({
                              itemId: item.id,
                              itemType: 'missing',
                              status: 'assumed',
                              resolutionText: item.defaultAssumption,
                              updatedAt: nowIso(),
                            })
                          }
                          className="self-start sm:self-auto min-h-[36px] font-medium text-[#C6B3FF] hover:text-[#F5F7FF] hover:underline cursor-pointer whitespace-nowrap"
                        >
                          Lock Assumption
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
