import { useState } from 'react';
import { Copy, Check, Download, ChevronDown } from 'lucide-react';
import type { ClarificationQuestion, QuestionPriority } from '../shared/types';
import { buildQuestionsTextExport } from '../shared/briefBuilder';
import { RippleButton } from './RippleButton';

interface ClarificationQuestionsViewProps {
  projectTitle: string;
  questions: ClarificationQuestion[];
  onEditQuestion: (id: string, text: string) => void;
  onNotify: (text: string, variant?: 'success' | 'error' | 'info') => void;
}

const PRIORITY_META: Record<QuestionPriority, { label: string; color: string; bg: string }> = {
  HIGH: {
    label: 'High Priority',
    color: 'text-[#FF7D6E]',
    bg: 'bg-[#FF7D6E]/[0.07] border-[#FF7D6E]/30',
  },
  MEDIUM: {
    label: 'Medium Priority',
    color: 'text-[#FBBF24]',
    bg: 'bg-[#FBBF24]/[0.07] border-[#FBBF24]/28',
  },
  LOW: {
    label: 'Low Priority',
    color: 'text-[#7AA3FF]',
    bg: 'bg-[#477BFF]/[0.08] border-[#477BFF]/28',
  },
};

export function ClarificationQuestionsView({
  projectTitle,
  questions,
  onEditQuestion,
  onNotify,
}: ClarificationQuestionsViewProps) {
  const [filter, setFilter] = useState<'ALL' | QuestionPriority>('ALL');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visible =
    filter === 'ALL' ? questions : questions.filter((q) => q.priority === filter);

  const toggleOpen = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyOne = async (q: ClarificationQuestion) => {
    try {
      await navigator.clipboard.writeText(q.question);
      setCopiedId(q.id);
      onNotify(`Copied question ${q.id}`, 'success');
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      onNotify('Clipboard unavailable.', 'error');
    }
  };

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(buildQuestionsTextExport(projectTitle, visible));
      onNotify(`Copied ${visible.length} clarification questions.`, 'success');
    } catch {
      onNotify('Clipboard unavailable.', 'error');
    }
  };

  const handleExport = () => {
    const content = buildQuestionsTextExport(projectTitle, questions);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'clarification-questions.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('Downloaded clarification-questions.txt', 'success');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter questions by priority"
          className="grid grid-cols-2 sm:inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#080E1D]/75 p-1"
        >
          {(['ALL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((level) => {
            const count =
              level === 'ALL'
                ? questions.length
                : questions.filter((q) => q.priority === level).length;
            const active = filter === level;
            return (
              <button
                key={level}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(level)}
                className={`min-h-[38px] sm:min-h-[32px] rounded-lg px-3 py-1.5 text-xs font-medium tabular-nums whitespace-nowrap text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer ${
                  active
                    ? 'bg-[#16213A] text-[#F5F7FF]'
                    : 'text-[#A5AEC3] hover:text-[#F5F7FF]'
                }`}
              >
                {level === 'ALL' ? 'All' : level} ({count})
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <RippleButton
            type="button"
            onClick={handleCopyAll}
            className="inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111A2E] px-3 py-1.5 text-xs font-medium text-[#F5F7FF] hover:border-white/25 hover:bg-[#16213A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer whitespace-nowrap"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy All
          </RippleButton>
          <RippleButton
            type="button"
            onClick={handleExport}
            className="btn-electric inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Export List
          </RippleButton>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="glass-panel rounded-xl p-8 text-center text-xs text-[#A5AEC3]">
          No questions at this priority level.
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((q) => {
            const meta = PRIORITY_META[q.priority];
            const isOpen = Boolean(openIds[q.id]);

            return (
              <div
                key={q.id}
                className={`rounded-xl border p-4 transition-colors ${meta.bg}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                    <span className="font-mono font-semibold text-[#F5F7FF] tabular-nums">
                      {q.id}
                    </span>
                    <span className={`font-semibold ${meta.color}`}>{meta.label}</span>
                    <span aria-hidden="true" className="text-[#55617A]">
                      ·
                    </span>
                    <span className="text-[#A5AEC3] break-words">{q.relatedField}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopyOne(q)}
                      aria-label={`Copy question ${q.id}`}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#F5F7FF] hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer"
                    >
                      {copiedId === q.id ? (
                        <Check className="check-pop h-3.5 w-3.5 text-[#34D399]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedId === q.id ? 'Copied' : 'Copy'}
                    </button>

                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleOpen(q.id)}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#A5AEC3] hover:bg-white/[0.08] hover:text-[#F5F7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer"
                    >
                      Why
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <textarea
                  value={q.question}
                  onChange={(e) => onEditQuestion(q.id, e.target.value)}
                  aria-label={`Edit question ${q.id}`}
                  rows={2}
                  className="glass-input mt-2.5 w-full resize-y rounded-lg px-3 py-2 text-sm"
                />

                <div className="accordion-body" data-open={isOpen ? 'true' : 'false'}>
                  <div className="accordion-inner">
                    <p className="mt-2.5 border-t border-white/[0.09] pt-2.5 text-xs leading-relaxed text-[#E2E8F0]">
                      <span className="font-semibold text-[#F5F7FF]">Reason it matters: </span>
                      {q.reason}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
