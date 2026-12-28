import { useState } from 'react';
import { Copy, Check, Download, RotateCcw, Printer, FileJson } from 'lucide-react';
import {
  BRIEF_SECTION_DEFINITIONS,
  type ChecklistItem,
  type ClarificationQuestion,
  type DecisionMap,
  type EditableBriefSections,
  type VerifiedAnalysisResult,
} from '../shared/types';
import {
  buildEditedMarkdownBrief,
  buildEditedPlainTextBrief,
  buildJsonExport,
} from '../shared/briefBuilder';
import { RippleButton } from './RippleButton';

interface EditableBriefViewProps {
  analysis: VerifiedAnalysisResult;
  briefSections: EditableBriefSections;
  onChangeSection: (key: keyof EditableBriefSections, value: string) => void;
  onResetBrief: () => void;
  isDirty: boolean;
  decisions: DecisionMap;
  checklist: ChecklistItem[];
  questions: ClarificationQuestion[];
  onNotify: (text: string, variant?: 'success' | 'error' | 'info') => void;
}

function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function EditableBriefView({
  analysis,
  briefSections,
  onChangeSection,
  onResetBrief,
  isDirty,
  decisions,
  checklist,
  questions,
  onNotify,
}: EditableBriefViewProps) {
  const [copied, setCopied] = useState(false);

  const slug =
    analysis.projectSummary.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'project-brief';

  const handleCopy = async () => {
    try {
      const md = buildEditedMarkdownBrief(analysis, briefSections, decisions, checklist);
      await navigator.clipboard.writeText(md);
      setCopied(true);
      onNotify('Copied full edited brief to clipboard.', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Could not access clipboard. Use Download instead.', 'error');
    }
  };

  const handleDownloadTxt = () => {
    const txt = buildEditedPlainTextBrief(analysis, briefSections, decisions, checklist);
    downloadFile(`${slug}.txt`, txt, 'text/plain;charset=utf-8');
    onNotify(`Downloaded ${slug}.txt`, 'success');
  };

  const handleDownloadMd = () => {
    const md = buildEditedMarkdownBrief(analysis, briefSections, decisions, checklist);
    downloadFile(`${slug}.md`, md, 'text/markdown;charset=utf-8');
    onNotify(`Downloaded ${slug}.md`, 'success');
  };

  const handleDownloadJson = () => {
    const json = JSON.stringify(
      buildJsonExport(analysis, decisions, briefSections, checklist, questions),
      null,
      2
    );
    downloadFile(`${slug}.json`, json, 'application/json;charset=utf-8');
    onNotify(`Downloaded ${slug}.json`, 'success');
  };

  return (
    <div className="space-y-4">
      {/* Header & Export Toolbar */}
      <div className="no-print flex flex-col gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-[#F5F7FF]">
            Your Structured Project Brief
          </h3>
          <p className="text-xs text-[#A5AEC3]">
            {isDirty ? (
              <span className="font-semibold text-[#FF7D6E]">
                Unsaved edits active — exports use your latest changes.
              </span>
            ) : (
              'Every section is editable. Unresolved details remain marked [To be confirmed].'
            )}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <RippleButton
            type="button"
            onClick={handleCopy}
            className="col-span-2 sm:col-span-1 inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111A2E] px-3 py-1.5 text-xs font-medium text-[#F5F7FF] hover:border-[#B8F45A]/45 hover:bg-[#16213A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <Check className="check-pop h-3.5 w-3.5 text-[#34D399]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? 'Copied' : 'Copy Full Brief'}
          </RippleButton>

          <RippleButton
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111A2E] px-3 py-1.5 text-xs font-medium text-[#F5F7FF] hover:border-white/25 hover:bg-[#16213A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            TXT
          </RippleButton>

          <RippleButton
            type="button"
            onClick={handleDownloadMd}
            className="inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111A2E] px-3 py-1.5 text-xs font-medium text-[#F5F7FF] hover:border-white/25 hover:bg-[#16213A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Markdown
          </RippleButton>

          <RippleButton
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111A2E] px-3 py-1.5 text-xs font-medium text-[#F5F7FF] hover:border-white/25 hover:bg-[#16213A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer whitespace-nowrap"
          >
            <FileJson className="h-3.5 w-3.5" />
            JSON
          </RippleButton>

          <RippleButton
            type="button"
            onClick={() => window.print()}
            className="btn-electric inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </RippleButton>

          <button
            type="button"
            disabled={!isDirty}
            onClick={onResetBrief}
            className="col-span-2 sm:col-span-1 inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#A5AEC3] hover:text-[#F5F7FF] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Document Sheet with 10 Editable Sections */}
      <article className="print-only-brief glass-panel rounded-2xl p-4 sm:p-8 space-y-5 sm:space-y-6">
        <div className="border-b border-white/[0.08] pb-4">
          <p className="font-mono text-[11px] text-[#B8F45A]">
            {analysis.projectSummary.deliverableType}
          </p>
          <h4 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#F5F7FF]">
            {analysis.projectSummary.title}
          </h4>
        </div>

        <div className="space-y-5">
          {BRIEF_SECTION_DEFINITIONS.map((sec) => {
            const value = briefSections[sec.key];
            const isTbc = value.trim() === '[To be confirmed]';

            return (
              <div key={sec.key} className="space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <label
                    htmlFor={`brief-section-${sec.key}`}
                    className="font-display text-sm font-bold text-[#F5F7FF]"
                  >
                    <span className="font-mono text-xs font-medium text-[#B8F45A] mr-2">
                      {sec.number}.
                    </span>
                    {sec.label}
                  </label>
                  <span className="text-[11px] text-[#7A86A0]">{sec.hint}</span>
                </div>

                <textarea
                  id={`brief-section-${sec.key}`}
                  value={value}
                  onChange={(e) => onChangeSection(sec.key, e.target.value)}
                  rows={Math.min(7, Math.max(2, value.split('\n').length + 1))}
                  className={`glass-input w-full resize-y rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
                    isTbc
                      ? 'border-[#8057FF]/45 bg-[#8057FF]/[0.12] text-[#D8CCFF]'
                      : ''
                  }`}
                />
              </div>
            );
          })}
        </div>

        <p className="border-t border-white/[0.08] pt-4 text-[11px] text-[#7A86A0]">
          AI-generated requirements must be reviewed and verified before sharing the final project brief.
        </p>
      </article>
    </div>
  );
}
