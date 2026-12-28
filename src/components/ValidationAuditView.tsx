import { useState } from 'react';
import { CheckCircle2, AlertCircle, ChevronDown, ChevronRight } from 'lucide-react';
import type { QuoteVerification, VerifiedAnalysisResult } from '../shared/types';

interface ValidationAuditViewProps {
  analysis: VerifiedAnalysisResult;
  onHighlightQuote: (verification: QuoteVerification, quoteText: string, label: string) => void;
}

export function ValidationAuditView({
  analysis,
  onHighlightQuote,
}: ValidationAuditViewProps) {
  const [showRawJson, setShowRawJson] = useState(false);
  const { schemaValidation, verificationSummary } = analysis;

  const auditRows = [
    ...analysis.confirmed.map((item) => ({
      id: item.id,
      kind: 'Confirmed',
      quote: item.sourceQuote,
      verification: item.verification,
    })),
    ...analysis.unclear.map((item) => ({
      id: item.id,
      kind: 'Unclear',
      quote: item.sourceQuote,
      verification: item.verification,
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Schema Validation Summary */}
      <div className="glass-panel rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2">
            {schemaValidation.valid ? (
              <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
            ) : (
              <AlertCircle className="h-4 w-4 text-[#FF7D6E]" />
            )}
            <h4 className="font-display text-sm font-bold text-[#F5F7FF]">
              JSON Schema Validation
            </h4>
          </div>
          <span
            className={`font-mono text-xs font-semibold ${
              schemaValidation.valid ? 'text-[#34D399]' : 'text-[#FF7D6E]'
            }`}
          >
            {schemaValidation.valid ? 'Passed' : `${schemaValidation.errors.length} issue(s)`}
          </span>
        </div>

        <p className="mt-2 text-xs text-[#A5AEC3]">
          Checked structural fields: {schemaValidation.checkedFields.join(', ')}.
        </p>

        {analysis.retriedForRepair && (
          <p className="mt-2 rounded-lg border border-[#FBBF24]/35 bg-[#FBBF24]/10 px-3 py-2 text-xs text-[#FDE68A]">
            A controlled single repair retry ran automatically to recover valid structured JSON before rendering.
          </p>
        )}

        {!schemaValidation.valid && (
          <ul className="mt-3 space-y-1 rounded-lg border border-[#FF7D6E]/35 bg-[#FF7D6E]/10 p-3 text-xs text-[#FFD2CC]">
            {schemaValidation.errors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Verification Counts Row */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5 sm:gap-3">
        <div className="glass-panel flex flex-col justify-between rounded-xl p-3.5">
          <p className="text-xs whitespace-nowrap text-[#7A86A0]">Exact</p>
          <p className="mt-1 font-display text-xl font-bold tabular-nums text-[#34D399]">
            {verificationSummary.exactMatchCount}
          </p>
        </div>
        <div className="glass-panel flex flex-col justify-between rounded-xl p-3.5">
          <p className="text-xs whitespace-nowrap text-[#7A86A0]">Normalized</p>
          <p className="mt-1 font-display text-xl font-bold tabular-nums text-[#F5F7FF]">
            {verificationSummary.normalizedMatchCount}
          </p>
        </div>
        <div className="glass-panel flex flex-col justify-between rounded-xl p-3.5">
          <p className="text-xs whitespace-nowrap text-[#7A86A0]">Partial</p>
          <p className="mt-1 font-display text-xl font-bold tabular-nums text-[#FBBF24]">
            {verificationSummary.partialMatchCount}
          </p>
        </div>
        <div className="glass-panel flex flex-col justify-between rounded-xl p-3.5">
          <p className="text-xs whitespace-nowrap text-[#7A86A0]">Unverified</p>
          <p className="mt-1 font-display text-xl font-bold tabular-nums text-[#FF7D6E]">
            {verificationSummary.unverifiedCount}
          </p>
        </div>
        <div className="glass-panel flex flex-col justify-between rounded-xl p-3.5 col-span-2 sm:col-span-1">
          <p className="text-xs whitespace-nowrap text-[#7A86A0]">Downgraded</p>
          <p className="mt-1 font-display text-xl font-bold tabular-nums text-[#B39BFF]">
            {verificationSummary.downgradedCount}
          </p>
        </div>
      </div>

      {/* Source Quotation Audit Log (Cards on mobile, table on sm+) */}
      <div className="glass-panel overflow-hidden rounded-xl">
        <div className="border-b border-white/[0.08] px-4 py-3">
          <h4 className="font-display text-sm font-bold text-[#F5F7FF]">
            Source Quotation Verification Log
          </h4>
          <p className="mt-0.5 text-xs text-[#A5AEC3]">
            Tap any matched quotation to highlight its exact position in the source message.
          </p>
        </div>

        {/* Mobile card layout */}
        <div className="divide-y divide-white/[0.06] sm:hidden">
          {auditRows.map((row) => {
            const statusColor =
              row.verification.status === 'exact' || row.verification.status === 'normalized'
                ? 'text-[#34D399]'
                : row.verification.status === 'partial'
                ? 'text-[#FBBF24]'
                : 'text-[#FF7D6E]';
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => onHighlightQuote(row.verification, row.quote, row.id)}
                className="block w-full px-4 py-3.5 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#F5F7FF] tabular-nums">
                    {row.id}
                  </span>
                  <span className={`font-medium capitalize ${statusColor}`}>
                    {row.verification.status}
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-[#A5AEC3] break-words">
                  {row.quote || '(No quotation provided)'}
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#7A86A0] tabular-nums">
                  Offset:{' '}
                  {row.verification.startIndex >= 0
                    ? `${row.verification.startIndex}–${row.verification.endIndex}`
                    : '—'}
                </p>
              </button>
            );
          })}
        </div>

        {/* Desktop / tablet table layout */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#080E1D]/75 text-[#A5AEC3]">
                <th className="px-4 py-2.5 font-medium">ID</th>
                <th className="px-4 py-2.5 font-medium">Extracted Quote</th>
                <th className="px-4 py-2.5 font-medium whitespace-nowrap">Offset</th>
                <th className="px-4 py-2.5 font-medium text-right whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {auditRows.map((row) => {
                const statusColor =
                  row.verification.status === 'exact' || row.verification.status === 'normalized'
                    ? 'text-[#34D399]'
                    : row.verification.status === 'partial'
                    ? 'text-[#FBBF24]'
                    : 'text-[#FF7D6E]';

                return (
                  <tr key={row.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="px-4 py-2.5 font-mono font-medium text-[#F5F7FF] whitespace-nowrap align-top tabular-nums">
                      {row.id}
                    </td>
                    <td className="px-4 py-2.5 align-top">
                      <button
                        type="button"
                        onClick={() => onHighlightQuote(row.verification, row.quote, row.id)}
                        className="text-left font-mono text-[11px] leading-relaxed text-[#A5AEC3] hover:text-[#B8F45A] transition-colors cursor-pointer break-words"
                      >
                        {row.quote || '(No quotation provided)'}
                      </button>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-[#7A86A0] whitespace-nowrap align-top tabular-nums">
                      {row.verification.startIndex >= 0
                        ? `${row.verification.startIndex}–${row.verification.endIndex}`
                        : '—'}
                    </td>
                    <td
                      className={`px-4 py-2.5 text-right font-medium capitalize whitespace-nowrap align-top tabular-nums ${statusColor}`}
                    >
                      {row.verification.status}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Expandable Raw JSON */}
      <div className="glass-panel rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowRawJson((prev) => !prev)}
          aria-expanded={showRawJson}
          className="flex min-h-[44px] w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-[#F5F7FF] hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] transition-colors cursor-pointer"
        >
          <span>Inspect Verified Structured JSON</span>
          {showRawJson ? (
            <ChevronDown className="h-4 w-4 text-[#A5AEC3]" />
          ) : (
            <ChevronRight className="h-4 w-4 text-[#A5AEC3]" />
          )}
        </button>
        {showRawJson && (
          <pre className="max-h-80 overflow-auto border-t border-white/[0.08] bg-[#060B17] p-4 font-mono text-[11px] leading-relaxed text-[#E2E8F0]">
            {JSON.stringify(
              {
                projectSummary: analysis.projectSummary,
                schemaValidation: analysis.schemaValidation,
                verificationSummary: analysis.verificationSummary,
                retriedForRepair: Boolean(analysis.retriedForRepair),
                confirmed: analysis.confirmed,
                unclear: analysis.unclear,
                missing: analysis.missing,
                contradictions: analysis.contradictions,
                clarificationQuestions: analysis.clarificationQuestions,
                editableBrief: analysis.editableBrief,
                checklist: analysis.checklist,
              },
              null,
              2
            )}
          </pre>
        )}
      </div>
    </div>
  );
}
