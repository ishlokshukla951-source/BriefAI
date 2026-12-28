import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowRight,
  Upload,
  Trash2,
  Check,
  AlertTriangle,
  HelpCircle,
  Loader2,
  ShieldAlert,
  Play,
  RotateCcw,
  PanelLeftClose,
  PanelLeftOpen,
  LayoutDashboard,
  GitBranch,
  FileText,
  MessageSquareMore,
  ListChecks,
  Mail,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { DEMO_REQUEST_TEXT, PROJECT_TYPES, SAMPLE_SCENARIOS } from '../shared/samples';
import type {
  ChecklistItem,
  ChecklistStatus,
  ClarificationQuestion,
  DecisionMap,
  EditableBriefSections,
  HumanDecision,
  QuoteVerification,
  VerifiedAnalysisResult,
} from '../shared/types';
import { computeReadinessMetrics } from '../shared/validation';
import { TriageBoard } from './TriageBoard';
import { EvidenceMapView } from './EvidenceMapView';
import { EditableBriefView } from './EditableBriefView';
import { ClarificationQuestionsView } from './ClarificationQuestionsView';
import { ReadinessChecklistView } from './ReadinessChecklistView';
import { FollowUpComposer } from './FollowUpComposer';
import { ValidationAuditView } from './ValidationAuditView';
import { RippleButton } from './RippleButton';

type OutputTab = 'triage' | 'evidence' | 'brief' | 'questions' | 'checklist' | 'followup' | 'audit';

interface AnalysisWorkspaceProps {
  onAnalysisChange?: (analysis: VerifiedAnalysisResult | null) => void;
  onNotify: (text: string, variant?: 'success' | 'error' | 'info') => void;
}

const PIPELINE_STEPS = [
  'Input validated locally (format and length)',
  'Extracting requirements & detecting gaps via server-side Gemini',
  'Validating strict JSON Schema contract',
  'Verifying source quotations & applying anti-hallucination guard',
];

const TAB_ITEMS: Array<{
  id: OutputTab;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'triage', label: 'Overview', shortLabel: 'Overview', icon: LayoutDashboard },
  { id: 'evidence', label: 'Evidence Map', shortLabel: 'Evidence', icon: GitBranch },
  { id: 'brief', label: 'Editable Brief', shortLabel: 'Brief', icon: FileText },
  { id: 'questions', label: 'Questions', shortLabel: 'Questions', icon: MessageSquareMore },
  { id: 'checklist', label: 'Checklist', shortLabel: 'Checklist', icon: ListChecks },
  { id: 'followup', label: 'Follow-Up', shortLabel: 'Follow-Up', icon: Mail },
  { id: 'audit', label: 'Validation', shortLabel: 'Validation', icon: ShieldCheck },
];

export function AnalysisWorkspace({ onAnalysisChange, onNotify }: AnalysisWorkspaceProps) {
  const [rawText, setRawText] = useState('');
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<VerifiedAnalysisResult | null>(null);
  const [decisions, setDecisions] = useState<DecisionMap>({});
  const [briefDraft, setBriefDraft] = useState<EditableBriefSections | null>(null);
  const [briefDirty, setBriefDirty] = useState(false);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [questions, setQuestions] = useState<ClarificationQuestion[]>([]);
  const [activeTab, setActiveTab] = useState<OutputTab>('triage');
  const [activeHighlightQuote, setActiveHighlightQuote] = useState<string | null>(null);
  const [sampleNotice, setSampleNotice] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onAnalysisChange?.(analysis);
  }, [analysis, onAnalysisChange]);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileDrawerOpen]);

  const metrics = useMemo(
    () => (analysis ? computeReadinessMetrics(analysis, decisions) : null),
    [analysis, decisions]
  );

  const wordCount = useMemo(
    () => rawText.trim().split(/\s+/).filter(Boolean).length,
    [rawText]
  );

  const activeTabMeta = TAB_ITEMS.find((t) => t.id === activeTab) ?? TAB_ITEMS[0];

  const handleLoadDemo = () => {
    setRawText(DEMO_REQUEST_TEXT);
    setProjectType('Website Redesign');
    setError(null);
    setSampleNotice('Sample demo request loaded — click Analyze Request to run real Gemini analysis.');
    onNotify('Demo request loaded.', 'info');
  };

  const handleLoadSample = (sampleId: string) => {
    const sample = SAMPLE_SCENARIOS.find((s) => s.id === sampleId);
    if (!sample) return;
    setRawText(sample.rawText);
    setProjectType(sample.projectType);
    setError(null);
    setSampleNotice(`Sample scenario loaded: ${sample.title} (${sample.badge})`);
    onNotify(`Loaded sample: ${sample.title}`, 'info');
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      setRawText(content.slice(0, 20000));
      setError(null);
      setSampleNotice(`Imported file: ${file.name}`);
      onNotify(`Imported ${file.name}`, 'success');
    } catch {
      setError('Could not read the selected file. Please use a plain .txt or .md file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleAnalyze = async () => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      setError('Please paste a client request or click Load Demo Request before analyzing.');
      return;
    }
    if (trimmed.length < 12) {
      setError('Please provide at least 12 characters of source context.');
      return;
    }
    if (trimmed.length > 20000) {
      setError('Input exceeds the 20,000 character limit. Please shorten it and retry.');
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    setActiveHighlightQuote(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText: trimmed,
          projectType,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed. Please check your input and retry.');
      }

      const result = data.analysis as VerifiedAnalysisResult;
      setAnalysis(result);
      setDecisions({});
      setBriefDraft({ ...result.editableBrief });
      setBriefDirty(false);
      setChecklist(result.checklist.map((item) => ({ ...item })));
      setQuestions(result.clarificationQuestions.map((q) => ({ ...q })));
      setActiveTab('triage');
      onNotify(
        `Analysis complete — ${result.verificationSummary.verifiedQuoteCount}/${result.verificationSummary.totalQuotedCount} quotes verified.`,
        'success'
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Network error while reaching the analysis server. Please retry.';
      setError(msg);
      onNotify('Analysis could not be completed.', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUpdateDecision = (decision: HumanDecision) => {
    setDecisions((prev) => ({
      ...prev,
      [decision.itemId]: decision,
    }));
  };

  const handleClearDecision = (itemId: string) => {
    setDecisions((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  };

  const handleHighlightQuote = (
    _verification: QuoteVerification,
    quoteText: string
  ) => {
    setActiveHighlightQuote(quoteText);
    setActiveTab('evidence');
  };

  const handleChangeBriefSection = (key: keyof EditableBriefSections, value: string) => {
    setBriefDraft((prev) => (prev ? { ...prev, [key]: value } : null));
    setBriefDirty(true);
  };

  const handleResetBrief = () => {
    if (!analysis) return;
    setBriefDraft({ ...analysis.editableBrief });
    setBriefDirty(false);
    onNotify('Reset brief to generated verified content.', 'info');
  };

  const handleChangeChecklistStatus = (id: string, status: ChecklistStatus) => {
    setChecklist((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
  };

  const handleEditQuestion = (id: string, text: string) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, question: text } : q)));
  };

  const readinessPercent = metrics?.completionPercent ?? 0;

  return (
    <section
      id="workspace"
      className="relative overflow-x-clip border-y border-white/[0.06] bg-[#080E1D] py-16 sm:py-24 scroll-mt-16"
    >
      {/* Subtle atmospheric glow behind workspace */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/2 h-[380px] w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(128,87,255,0.12)_0%,rgba(71,123,255,0.06)_45%,transparent_72%)] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-7 sm:pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-[0.06em] uppercase text-[#B8F45A]">
              Live Analysis Workspace
            </p>
            <h2
              className="mt-2 font-display font-bold leading-[1.12] tracking-[-0.025em] text-[#F5F7FF]"
              style={{ fontSize: 'clamp(1.65rem, 3.2vw, 2.35rem)', textWrap: 'balance' }}
            >
              Clarity Starts With One Message.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A5AEC3]">
              Paste your client&apos;s original request. Let BriefReady identify what is known,
              what is unclear, and what still needs an answer.
            </p>
          </div>

          <RippleButton
            type="button"
            onClick={handleLoadDemo}
            className="inline-flex min-h-[44px] w-full sm:w-auto self-start lg:self-auto items-center justify-center gap-2 rounded-lg border border-[#B8F45A]/35 bg-[#111A2E] px-4 py-2.5 text-xs font-semibold text-[#F5F7FF] hover:border-[#B8F45A] hover:bg-[#16213A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer whitespace-nowrap"
          >
            <Play className="h-3.5 w-3.5 text-[#B8F45A]" />
            Load Demo Request
          </RippleButton>
        </div>

        {/* Stateless Privacy & Human Review Notices */}
        <div className="no-print mt-5 sm:mt-6 flex flex-col gap-2 rounded-xl border border-white/[0.08] bg-[#111A2E]/70 px-3.5 sm:px-4 py-3 text-xs text-[#A5AEC3] backdrop-blur-md lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-2.5 min-w-0">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B39BFF]" />
            <span className="break-words">
              <strong className="font-semibold text-[#F5F7FF]">Human review required: </strong>
              AI-generated requirements must be reviewed and verified before sharing the final project brief.
            </span>
          </div>
          <span className="text-[11px] text-[#7A86A0] lg:shrink-0">
            Stateless MVP · Sent to configured Gemini API · Not stored in a database
          </span>
        </div>

        {/* Futuristic Dashboard Frame with Collapsible Sidebar */}
        <div className="mt-6 flex overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0B1224]/90 shadow-[0_32px_90px_-32px_rgba(0,0,0,0.85)] backdrop-blur-xl">
          {/* Collapsible Desktop Sidebar */}
          <aside
            aria-label="Workspace navigation"
            className={`no-print hidden lg:flex flex-col shrink-0 border-r border-white/[0.08] bg-[#0D1528]/95 transition-[width] duration-250 ease-out ${
              sidebarCollapsed ? 'w-[72px]' : 'w-[236px]'
            }`}
          >
            <div
              className={`flex h-14 items-center border-b border-white/[0.07] ${
                sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4'
              }`}
            >
              {!sidebarCollapsed && (
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#B8F45A]/35 bg-[#111A2E]">
                    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M5 7H19" stroke="#34D399" strokeWidth="2.2" strokeLinecap="round" />
                      <path d="M5 12H15" stroke="#8057FF" strokeWidth="2.2" strokeLinecap="round" />
                      <path d="M5 17H11" stroke="#477BFF" strokeWidth="2.2" strokeLinecap="round" />
                      <rect x="16.5" y="15" width="3.5" height="3.5" rx="1" fill="#B8F45A" />
                    </svg>
                  </span>
                  <span className="truncate font-display text-xs font-bold tracking-tight text-[#F5F7FF]">
                    Workspace
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setSidebarCollapsed((prev) => !prev)}
                aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#111A2E] text-[#A5AEC3] hover:border-[#B8F45A]/40 hover:text-[#F5F7FF] transition-colors cursor-pointer"
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Sidebar Views */}
            <div className="flex-1 overflow-y-auto px-2.5 py-4 space-y-6">
              <div>
                {!sidebarCollapsed && (
                  <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7A86A0]">
                    Views
                  </p>
                )}
                <nav className="mt-2 space-y-1">
                  {TAB_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = Boolean(analysis) && activeTab === item.id;
                    const disabled = !analysis;
                    const labelText =
                      item.id === 'questions' && analysis
                        ? `${item.label} (${questions.length})`
                        : item.label;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => setActiveTab(item.id)}
                        title={sidebarCollapsed ? labelText : undefined}
                        className={`group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-all ${
                          sidebarCollapsed ? 'justify-center' : 'justify-between'
                        } ${
                          active
                            ? 'bg-[#B8F45A]/12 text-[#B8F45A] border border-[#B8F45A]/28'
                            : disabled
                            ? 'border border-transparent text-[#55617A] cursor-not-allowed'
                            : 'border border-transparent text-[#A5AEC3] hover:bg-white/[0.05] hover:text-[#F5F7FF] cursor-pointer'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon className="h-4 w-4 shrink-0" />
                          {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                        </span>
                        {!sidebarCollapsed && item.id === 'questions' && analysis && (
                          <span className="font-mono text-[10px] tabular-nums text-[#B8F45A]">
                            {questions.length}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Quick Sample Scenarios */}
              {!sidebarCollapsed && (
                <div>
                  <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7A86A0]">
                    Sample Scenarios
                  </p>
                  <div className="mt-2 space-y-1">
                    {SAMPLE_SCENARIOS.map((sample) => (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => handleLoadSample(sample.id)}
                        className="flex w-full items-center justify-between gap-2 rounded-lg border border-transparent px-2.5 py-1.5 text-left text-xs text-[#A5AEC3] hover:border-white/[0.08] hover:bg-[#111A2E] hover:text-[#F5F7FF] transition-colors cursor-pointer"
                      >
                        <span className="truncate">{sample.title}</span>
                        <Play className="h-3 w-3 shrink-0 text-[#7A86A0]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar Readiness Footer (strictly calculated from real state) */}
            <div className="border-t border-white/[0.07] p-3">
              {sidebarCollapsed ? (
                <div
                  title={
                    metrics
                      ? `Readiness: ${readinessPercent}%`
                      : 'Awaiting analysis'
                  }
                  className="flex flex-col items-center gap-1"
                >
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-[#B8F45A]">
                    {metrics ? `${readinessPercent}%` : '—'}
                  </span>
                </div>
              ) : (
                <div className="rounded-xl border border-white/[0.07] bg-[#111A2E]/80 p-3">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-medium text-[#A5AEC3]">Readiness Progress</span>
                    <span className="font-mono font-semibold tabular-nums text-[#B8F45A]">
                      {metrics ? `${readinessPercent}%` : '—'}
                    </span>
                  </div>
                  <div className="relative mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="progress-shimmer relative h-full rounded-full bg-gradient-to-r from-[#8057FF] via-[#477BFF] to-[#B8F45A] transition-[width] duration-500 ease-out"
                      style={{ width: metrics ? `${readinessPercent}%` : '0%' }}
                    />
                  </div>
                  <p className="mt-2 text-[10px] leading-relaxed text-[#7A86A0]">
                    {metrics
                      ? metrics.readinessLabel
                      : 'Run an analysis to calculate real readiness.'}
                  </p>
                </div>
              )}
            </div>
          </aside>

          {/* Main Dashboard Area */}
          <div className="min-w-0 flex-1 flex flex-col">
            {/* Top Workspace Breadcrumb Bar */}
            <div className="no-print flex min-h-[56px] items-center justify-between gap-2 sm:gap-4 border-b border-white/[0.07] bg-[#0B1224]/90 px-3 sm:px-6 py-2">
              <div className="flex items-center gap-2 text-xs min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  aria-label="Open workspace sidebar menu"
                  aria-expanded={mobileDrawerOpen}
                  aria-controls="workspace-mobile-drawer"
                  className="inline-flex lg:hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/[0.1] bg-[#111A2E] text-[#F5F7FF] hover:border-[#B8F45A]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] transition-colors cursor-pointer"
                >
                  <PanelLeftOpen className="h-4 w-4" />
                </button>
                <span className="hidden sm:inline font-medium text-[#7A86A0]">BriefReady</span>
                <span className="hidden sm:inline text-[#45526B]">/</span>
                <span className="font-semibold text-[#F5F7FF] truncate">
                  {analysis ? activeTabMeta.label : 'Request Input'}
                </span>
                {analysis && (
                  <>
                    <span className="hidden md:inline text-[#45526B]">·</span>
                    <span className="hidden md:inline truncate text-[#A5AEC3]">
                      {analysis.projectSummary.deliverableType}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0 text-[11px] font-mono tabular-nums">
                {analysis ? (
                  <span className="text-[#34D399]">
                    {analysis.verificationSummary.verifiedQuoteCount}/
                    {analysis.verificationSummary.totalQuotedCount} verified
                  </span>
                ) : (
                  <span className="text-[#7A86A0]">
                    <span className="sm:hidden">Stateless</span>
                    <span className="hidden sm:inline">Stateless session</span>
                  </span>
                )}
              </div>
            </div>

            {/* Inner Workspace Split */}
            <div className="p-3 sm:p-5 lg:p-6">
              <div className="grid items-start gap-5 sm:gap-6 xl:grid-cols-12">
                {/* LEFT: Single Request Input */}
                <div className="no-print xl:col-span-5 xl:sticky xl:top-24 min-w-0">
                  <div className="glass-panel rounded-2xl p-4 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                      <label
                        htmlFor="source-message-input"
                        className="font-display text-sm font-bold text-[#F5F7FF]"
                      >
                        Original Client Request
                      </label>
                      <span className="text-[11px] text-[#7A86A0]">Preserved unmodified</span>
                    </div>

                    {/* Sample Scenarios */}
                    <div className="mt-3 space-y-2">
                      <p className="text-[11px] font-medium text-[#7A86A0]">
                        Sample test scenarios (all run through real backend analysis):
                      </p>
                      <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-1.5">
                        {SAMPLE_SCENARIOS.map((sample) => (
                          <button
                            key={sample.id}
                            type="button"
                            onClick={() => handleLoadSample(sample.id)}
                            className="min-h-[40px] sm:min-h-[34px] rounded-lg border border-white/[0.09] bg-[#080E1D]/70 px-3 py-1.5 text-left sm:text-center text-xs font-medium text-[#A5AEC3] hover:border-[#B8F45A]/45 hover:bg-[#16213A] hover:text-[#F5F7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] transition-colors cursor-pointer"
                          >
                            {sample.title}
                          </button>
                        ))}
                      </div>
                      {sampleNotice && (
                        <p className="text-[11px] text-[#34D399] break-words">{sampleNotice}</p>
                      )}
                    </div>

                    <div className="mt-4">
                      <textarea
                        id="source-message-input"
                        value={rawText}
                        onChange={(e) => {
                          setRawText(e.target.value);
                          if (sampleNotice) setSampleNotice(null);
                        }}
                        placeholder="Create a modern business website with all important features as soon as possible."
                        rows={8}
                        className="glass-input w-full resize-y rounded-xl p-3.5 sm:p-4 text-sm leading-relaxed"
                      />
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7A86A0]">
                      <span className="tabular-nums font-mono text-[11px]">
                        {wordCount} words · {rawText.length.toLocaleString()} / 20,000 chars
                      </span>
                      <div className="flex items-center gap-1">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".txt,.md,text/plain,text/markdown"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 font-medium text-[#A5AEC3] hover:bg-white/[0.05] hover:text-[#B8F45A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] transition-colors cursor-pointer"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Import
                        </button>
                        {rawText && (
                          <button
                            type="button"
                            onClick={() => {
                              setRawText('');
                              setSampleNotice(null);
                              setError(null);
                            }}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 font-medium text-[#A5AEC3] hover:bg-white/[0.05] hover:text-[#FF7D6E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7D6E] transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Clear
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-3 border-t border-white/[0.08] pt-4">
                      <div>
                        <label
                          htmlFor="project-type-select"
                          className="block text-[11px] font-medium text-[#A5AEC3]"
                        >
                          Project Context
                        </label>
                        <select
                          id="project-type-select"
                          value={projectType}
                          onChange={(e) => setProjectType(e.target.value)}
                          className="glass-input mt-1 min-h-[44px] w-full rounded-lg px-3 py-2.5 text-xs font-medium"
                        >
                          {PROJECT_TYPES.map((pt) => (
                            <option key={pt} value={pt} className="bg-[#111A2E] text-[#F5F7FF]">
                              {pt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <RippleButton
                          type="button"
                          onClick={handleAnalyze}
                          disabled={isAnalyzing}
                          className="btn-electric inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer whitespace-nowrap"
                        >
                          {isAnalyzing ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Analyzing...
                            </>
                          ) : (
                            <>
                              Analyze Request
                              <ArrowRight className="arrow-slide h-4 w-4" />
                            </>
                          )}
                        </RippleButton>
                      </div>
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="mt-4 flex flex-col gap-2 rounded-lg border border-[#FF7D6E]/40 bg-[#FF7D6E]/10 px-3.5 py-3 text-xs leading-relaxed text-[#FFD2CC]"
                      >
                        <span>{error}</span>
                        <button
                          type="button"
                          onClick={handleAnalyze}
                          className="inline-flex self-start items-center gap-1 font-semibold text-[#F5F7FF] underline cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Retry Analysis
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* RIGHT: Intelligence Results Dashboard */}
                <div className="xl:col-span-7 min-w-0">
                  {isAnalyzing ? (
                    <div className="glass-panel relative overflow-hidden rounded-2xl p-6 sm:p-8 space-y-6">
                      {/* Animated AI scanning beam */}
                      <div
                        aria-hidden="true"
                        className="ai-scan-beam pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-transparent via-[#B8F45A]/12 to-transparent"
                      />

                      <div className="relative">
                        <p className="inline-flex items-center gap-1.5 font-mono text-xs text-[#B39BFF]">
                          <Sparkles className="h-3.5 w-3.5" />
                          Live Backend Pipeline
                        </p>
                        <h3 className="mt-1.5 font-display text-xl font-bold text-[#F5F7FF]">
                          Analyzing your client request...
                        </h3>
                        <p className="mt-1 text-xs text-[#A5AEC3]">
                          Waiting for real Gemini structured extraction and deterministic quote verification.
                        </p>
                      </div>

                      <ol className="relative space-y-3">
                        {PIPELINE_STEPS.map((step, index) => {
                          const done = index === 0;
                          const active = index === 1;
                          return (
                            <li
                              key={step}
                              className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-xs font-medium ${
                                done
                                  ? 'border-[#34D399]/35 bg-[#34D399]/10 text-[#F5F7FF]'
                                  : active
                                  ? 'border-[#B8F45A]/45 bg-[#B8F45A]/10 text-[#F5F7FF]'
                                  : 'border-white/[0.06] bg-[#080E1D]/45 text-[#7A86A0]'
                              }`}
                            >
                              {done ? (
                                <Check className="check-pop h-4 w-4 shrink-0 text-[#34D399]" />
                              ) : active ? (
                                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#B8F45A]" />
                              ) : (
                                <span className="font-mono text-[11px] w-4 text-center">
                                  {index + 1}
                                </span>
                              )}
                              <span>{step}</span>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  ) : !analysis || !metrics || !briefDraft ? (
                    <div className="glass-panel rounded-2xl p-7 sm:p-9 flex flex-col justify-between xl:min-h-[540px]">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#B39BFF]">
                          Three-Panel Workflow Ready
                        </p>
                        <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F5F7FF]">
                          Original request, evidence analysis, and editable brief — all in one view.
                        </h3>
                        <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-[#A5AEC3]">
                          Click{' '}
                          <strong className="font-semibold text-[#F5F7FF]">Load Demo Request</strong>{' '}
                          or paste your own message on the left to generate a verified analysis.
                        </p>

                        <div className="mt-8 grid gap-5 border-t border-white/[0.08] pt-6 sm:grid-cols-3">
                          <div>
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#34D399]">
                              <Check className="h-3.5 w-3.5" />
                              Confirmed
                            </span>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#A5AEC3]">
                              Only requirements backed by verifiable source quotations.
                            </p>
                          </div>
                          <div>
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF7D6E]">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              Unclear
                            </span>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#A5AEC3]">
                              Vague language, contradictions, and downgraded unverified claims.
                            </p>
                          </div>
                          <div>
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B39BFF]">
                              <HelpCircle className="h-3.5 w-3.5" />
                              Missing
                            </span>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#A5AEC3]">
                              Essential absent details kept explicitly unresolved until confirmed.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-8 rounded-xl border border-white/[0.08] bg-[#080E1D]/65 p-4 sm:p-5">
                        <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A86A0]">
                          Included after every analysis
                        </p>
                        <div className="mt-3 grid gap-3 text-xs text-[#A5AEC3] sm:grid-cols-2">
                          <div className="flex items-start gap-2">
                            <span className="font-mono text-[11px] font-semibold text-[#B8F45A]">
                              01.
                            </span>
                            <span>Interactive split-screen Evidence Map with highlighted spans.</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="font-mono text-[11px] font-semibold text-[#B8F45A]">
                              02.
                            </span>
                            <span>
                              Editable 10-section Project Brief with TXT, Markdown &amp; JSON export.
                            </span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="font-mono text-[11px] font-semibold text-[#B8F45A]">
                              03.
                            </span>
                            <span>
                              Prioritized HIGH / MEDIUM / LOW Clarification Question Engine.
                            </span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="font-mono text-[11px] font-semibold text-[#B8F45A]">
                              04.
                            </span>
                            <span>
                              11-item Project Readiness Checklist with human review states.
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {/* Analysis Overview (Real Calculated Values) */}
                      <div className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-gradient-to-br from-[#16213A] via-[#111A2E] to-[#0C1426] p-5 sm:p-6 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]">
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(184,244,90,0.12)_0%,transparent_70%)] blur-2xl"
                        />

                        <div className="relative flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs text-[#A5AEC3]">
                              {analysis.projectSummary.deliverableType}
                              {analysis.retriedForRepair ? ' · Validated after repair retry' : ''}
                            </p>
                            <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-[#F5F7FF]">
                              {analysis.projectSummary.title}
                            </h3>
                          </div>
                          <span
                            className={`font-mono text-xs font-semibold whitespace-nowrap ${
                              metrics.readinessLabel === 'Ready for Kickoff'
                                ? 'text-[#B8F45A]'
                                : metrics.readinessLabel === 'Partially Ready'
                                ? 'text-[#34D399]'
                                : 'text-[#FF7D6E]'
                            }`}
                          >
                            {metrics.readinessLabel}
                          </span>
                        </div>

                        {analysis.verificationSummary.downgradedCount > 0 && (
                          <p className="relative mt-3 rounded-lg border border-[#FF7D6E]/40 bg-[#FF7D6E]/12 px-3 py-2 text-xs text-[#FFD2CC]">
                            Anti-hallucination guard downgraded{' '}
                            {analysis.verificationSummary.downgradedCount} unverified claim(s) from
                            Confirmed to Unclear.
                          </p>
                        )}

                        <div className="relative mt-5 grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-4 sm:grid-cols-4">
                          <div>
                            <p className="text-[11px] text-[#A5AEC3]">Confirmed</p>
                            <p className="mt-0.5 font-display text-2xl font-bold tabular-nums text-[#34D399]">
                              {metrics.confirmedTotal}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-[#A5AEC3]">Unclear Items</p>
                            <p className="mt-0.5 font-display text-2xl font-bold tabular-nums text-[#FF7D6E]">
                              {metrics.openUnclearCount}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-[#A5AEC3]">Missing Fields</p>
                            <p className="mt-0.5 font-display text-2xl font-bold tabular-nums text-[#B39BFF]">
                              {metrics.openMissingCount}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-[#A5AEC3]">Suggested Questions</p>
                            <p className="mt-0.5 font-display text-2xl font-bold tabular-nums text-[#B8F45A]">
                              {questions.length}
                            </p>
                          </div>
                        </div>

                        {/* Live Readiness Progress Bar */}
                        <div className="relative mt-4 border-t border-white/[0.07] pt-3">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-[#A5AEC3]">Completion readiness</span>
                            <span className="font-mono font-semibold tabular-nums text-[#F5F7FF]">
                              {metrics.completionPercent}%
                            </span>
                          </div>
                          <div className="relative mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                            <div
                              className="progress-shimmer relative h-full rounded-full bg-gradient-to-r from-[#8057FF] via-[#477BFF] to-[#B8F45A] transition-[width] duration-500 ease-out"
                              style={{ width: `${metrics.completionPercent}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Output Tabs */}
                      <div
                        role="tablist"
                        aria-label="Analysis result views"
                        className="no-print flex flex-wrap items-center gap-1.5 border-b border-white/[0.08] pb-3"
                      >
                        {TAB_ITEMS.map((tab) => {
                          const active = activeTab === tab.id;
                          const label =
                            tab.id === 'questions' ? `Questions (${questions.length})` : tab.shortLabel;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => setActiveTab(tab.id)}
                              className={`min-h-[38px] rounded-lg px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer ${
                                active
                                  ? 'bg-[#B8F45A] text-[#080E1D] shadow-[0_6px_18px_-8px_rgba(184,244,90,0.65)]'
                                  : 'border border-white/[0.07] bg-[#111A2E]/50 text-[#A5AEC3] hover:bg-white/[0.06] hover:text-[#F5F7FF]'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>

                      {activeTab === 'triage' && (
                        <TriageBoard
                          analysis={analysis}
                          decisions={decisions}
                          onUpdateDecision={handleUpdateDecision}
                          onClearDecision={handleClearDecision}
                          onHighlightQuote={handleHighlightQuote}
                          activeHighlightQuote={activeHighlightQuote}
                        />
                      )}

                      {activeTab === 'evidence' && <EvidenceMapView analysis={analysis} />}

                      {activeTab === 'brief' && (
                        <EditableBriefView
                          analysis={analysis}
                          briefSections={briefDraft}
                          onChangeSection={handleChangeBriefSection}
                          onResetBrief={handleResetBrief}
                          isDirty={briefDirty}
                          decisions={decisions}
                          checklist={checklist}
                          questions={questions}
                          onNotify={onNotify}
                        />
                      )}

                      {activeTab === 'questions' && (
                        <ClarificationQuestionsView
                          projectTitle={analysis.projectSummary.title}
                          questions={questions}
                          onEditQuestion={handleEditQuestion}
                          onNotify={onNotify}
                        />
                      )}

                      {activeTab === 'checklist' && (
                        <ReadinessChecklistView
                          checklist={checklist}
                          onChangeStatus={handleChangeChecklistStatus}
                        />
                      )}

                      {activeTab === 'followup' && (
                        <FollowUpComposer analysis={analysis} decisions={decisions} />
                      )}

                      {activeTab === 'audit' && (
                        <ValidationAuditView
                          analysis={analysis}
                          onHighlightQuote={handleHighlightQuote}
                        />
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Slide-in Workspace Drawer */}
      <div
        id="workspace-mobile-drawer"
        aria-hidden={!mobileDrawerOpen}
        className={`no-print lg:hidden fixed inset-0 z-[75] transition-opacity duration-250 ${
          mobileDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          onClick={() => setMobileDrawerOpen(false)}
          className="absolute inset-0 bg-[#040710]/75 backdrop-blur-sm"
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Workspace navigation drawer"
          className={`absolute inset-y-0 left-0 flex w-[min(86vw,310px)] flex-col border-r border-white/[0.1] bg-[#0D1528] shadow-[20px_0_60px_rgba(0,0,0,0.72)] transition-transform duration-300 ease-out ${
            mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-4">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#B8F45A]/35 bg-[#111A2E]">
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M5 7H19" stroke="#34D399" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M5 12H15" stroke="#8057FF" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M5 17H11" stroke="#477BFF" strokeWidth="2.2" strokeLinecap="round" />
                  <rect x="16.5" y="15" width="3.5" height="3.5" rx="1" fill="#B8F45A" />
                </svg>
              </span>
              <span className="truncate font-display text-sm font-bold text-[#F5F7FF]">
                Workspace
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Close workspace menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/[0.1] bg-[#111A2E] text-[#A5AEC3] hover:border-[#B8F45A]/45 hover:text-[#F5F7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
            <div>
              <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7A86A0]">
                Views
              </p>
              <nav className="mt-2 space-y-1">
                {TAB_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = Boolean(analysis) && activeTab === item.id;
                  const disabled = !analysis;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileDrawerOpen(false);
                      }}
                      className={`flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                        active
                          ? 'bg-[#B8F45A]/12 text-[#B8F45A] border border-[#B8F45A]/28'
                          : disabled
                          ? 'border border-transparent text-[#55617A] cursor-not-allowed'
                          : 'border border-transparent text-[#A5AEC3] hover:bg-white/[0.05] hover:text-[#F5F7FF] cursor-pointer'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.id === 'questions' && analysis && (
                        <span className="font-mono text-xs tabular-nums text-[#B8F45A]">
                          {questions.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div>
              <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7A86A0]">
                Sample Scenarios
              </p>
              <div className="mt-2 space-y-1">
                {SAMPLE_SCENARIOS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      handleLoadSample(sample.id);
                      setMobileDrawerOpen(false);
                    }}
                    className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg border border-transparent px-3 py-2.5 text-left text-xs font-medium text-[#A5AEC3] hover:border-white/[0.08] hover:bg-[#111A2E] hover:text-[#F5F7FF] transition-colors cursor-pointer"
                  >
                    <span className="truncate">{sample.title}</span>
                    <Play className="h-3.5 w-3.5 shrink-0 text-[#B8F45A]" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-white/[0.08] p-3">
            <div className="rounded-xl border border-white/[0.07] bg-[#111A2E]/80 p-3">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-medium text-[#A5AEC3]">Readiness Progress</span>
                <span className="font-mono font-semibold tabular-nums text-[#B8F45A]">
                  {metrics ? `${readinessPercent}%` : '—'}
                </span>
              </div>
              <div className="relative mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="progress-shimmer relative h-full rounded-full bg-gradient-to-r from-[#8057FF] via-[#477BFF] to-[#B8F45A] transition-[width] duration-500 ease-out"
                  style={{ width: metrics ? `${readinessPercent}%` : '0%' }}
                />
              </div>
              <p className="mt-2 text-[10px] leading-relaxed text-[#7A86A0]">
                {metrics
                  ? metrics.readinessLabel
                  : 'Run an analysis to calculate real readiness.'}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
