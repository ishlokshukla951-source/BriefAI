import { useEffect, useState } from 'react';
import { Copy, Check, RefreshCw, Mail } from 'lucide-react';
import type { DecisionMap, VerifiedAnalysisResult } from '../shared/types';
import { buildDeterministicFollowUp } from '../shared/briefBuilder';

interface FollowUpComposerProps {
  analysis: VerifiedAnalysisResult;
  decisions: DecisionMap;
}

const TONES = ['Professional & Concise', 'Warm & Collaborative', 'Direct & Executive'];

export function FollowUpComposer({ analysis, decisions }: FollowUpComposerProps) {
  const [draft, setDraft] = useState(() => buildDeterministicFollowUp(analysis, decisions));
  const [tone, setTone] = useState(TONES[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setDraft(buildDeterministicFollowUp(analysis, decisions));
  }, [analysis.id, analysis, decisions]);

  const handlePolishWithAI = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch('/api/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysis, decisions, tone }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not generate follow-up message.');
      }
      if (typeof data.draft === 'string' && data.draft.trim()) {
        setDraft(data.draft.trim());
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate AI follow-up.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
          <label htmlFor="followup-tone" className="text-xs font-medium text-[#A5AEC3]">
            Tone
          </label>
          <select
            id="followup-tone"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="glass-input min-h-[44px] sm:min-h-[36px] w-full sm:w-auto rounded-lg px-3 py-1.5 text-xs"
          >
            {TONES.map((t) => (
              <option key={t} value={t} className="bg-[#111A2E] text-[#F5F7FF]">
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePolishWithAI}
            disabled={isGenerating}
            className="btn-electric inline-flex min-h-[44px] sm:min-h-[36px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            {isGenerating ? 'Drafting...' : 'Polish with AI'}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] sm:min-h-[36px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111A2E] px-3 py-1.5 text-xs font-medium text-[#F5F7FF] hover:border-white/25 hover:bg-[#16213A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#34D399]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? 'Copied' : 'Copy Email'}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-[#FF7D6E]/40 bg-[#FF7D6E]/10 px-3.5 py-2.5 text-xs text-[#FFD2CC]"
        >
          {error}
        </div>
      )}

      <div className="glass-panel rounded-xl overflow-hidden">
        <div className="flex items-center gap-2 border-b border-white/[0.08] bg-[#080E1D]/75 px-4 py-2.5 text-xs font-medium text-[#A5AEC3]">
          <Mail className="h-3.5 w-3.5 text-[#B39BFF]" />
          Editable Clarification Draft
        </div>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-label="Follow-up email draft"
          rows={14}
          className="w-full resize-y bg-[#080E1D]/40 p-4 font-sans text-sm leading-relaxed text-[#F5F7FF] focus:outline-none"
        />
      </div>

      <p className="text-xs text-[#7A86A0]">
        Automatically includes every open unclear item and unanswered missing decision. Items you resolve in the Triage Board are removed from the list.
      </p>
    </div>
  );
}
