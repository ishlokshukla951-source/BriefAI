export type QuoteMatchStatus = 'exact' | 'normalized' | 'partial' | 'unverified';

export type PriorityLevel = 'High' | 'Medium' | 'Low';

export type QuestionPriority = 'HIGH' | 'MEDIUM' | 'LOW';

export type ChecklistStatus = 'Confirmed' | 'To be confirmed' | 'Reviewed by human';

export type ChecklistCategory =
  | 'PROJECT PURPOSE'
  | 'SCOPE'
  | 'CONTENT'
  | 'TIMELINE'
  | 'COMPLETION';

export interface QuoteVerification {
  status: QuoteMatchStatus;
  matchRatio: number;
  startIndex: number;
  endIndex: number;
  matchedText: string;
}

export interface ConfirmedRequirement {
  id: string;
  name: string;
  category: string;
  statement: string;
  extractedValue: string;
  sourceQuote: string;
  priority: PriorityLevel;
  acceptanceCriteria: string;
  classificationReason: string;
  verification: QuoteVerification;
}

export interface UnclearRequirement {
  id: string;
  originalPhrase: string;
  category: string;
  statement: string;
  sourceQuote: string;
  ambiguityReason: string;
  clarificationQuestion: string;
  proposedOptions: string[];
  downgradedFromConfirmed?: boolean;
  verification: QuoteVerification;
}

export interface MissingDecision {
  id: string;
  category: string;
  area: string;
  gapDescription: string;
  whyItMatters: string;
  priority: PriorityLevel;
  suggestedQuestion: string;
  defaultAssumption: string;
}

export interface ContradictionItem {
  id: string;
  title: string;
  severity: PriorityLevel;
  description: string;
  conflictingQuotes: string[];
  resolutionQuestion: string;
  verifications: QuoteVerification[];
}

export interface ClarificationQuestion {
  id: string;
  priority: QuestionPriority;
  question: string;
  reason: string;
  relatedField: string;
}

export interface ChecklistItem {
  id: string;
  category: ChecklistCategory;
  label: string;
  status: ChecklistStatus;
  note: string;
}

export interface EditableBriefSections {
  projectOverview: string;
  projectObjective: string;
  confirmedScope: string;
  deliverables: string;
  featuresAndRequirements: string;
  timelineAndDeadlines: string;
  contentAndAssetOwnership: string;
  technicalConstraints: string;
  acceptanceCriteria: string;
  unresolvedDecisions: string;
}

export const BRIEF_SECTION_DEFINITIONS: Array<{
  key: keyof EditableBriefSections;
  number: string;
  label: string;
  hint: string;
}> = [
  { key: 'projectOverview', number: '01', label: 'Project Overview', hint: 'High-level summary of the requested project.' },
  { key: 'projectObjective', number: '02', label: 'Project Objective', hint: 'Core goal stated by the client.' },
  { key: 'confirmedScope', number: '03', label: 'Confirmed Scope', hint: 'Only explicitly stated and verified requirements.' },
  { key: 'deliverables', number: '04', label: 'Deliverables', hint: 'Specific pages, screens, or artifacts requested.' },
  { key: 'featuresAndRequirements', number: '05', label: 'Features and Requirements', hint: 'Functional and visual requirements.' },
  { key: 'timelineAndDeadlines', number: '06', label: 'Timeline and Deadlines', hint: 'Verified dates only — never convert ASAP into a date.' },
  { key: 'contentAndAssetOwnership', number: '07', label: 'Content and Asset Ownership', hint: 'Who supplies copy, photography, branding, and edits.' },
  { key: 'technicalConstraints', number: '08', label: 'Technical Constraints', hint: 'Platforms, integrations, hosting, or stack requirements.' },
  { key: 'acceptanceCriteria', number: '09', label: 'Acceptance Criteria', hint: 'Conditions confirming completion and handoff.' },
  { key: 'unresolvedDecisions', number: '10', label: 'Unresolved Decisions', hint: 'Open ambiguities, contradictions, and missing details.' },
];

export interface RiskItem {
  id: string;
  title: string;
  severity: PriorityLevel;
  impact: string;
  mitigation: string;
}

export interface ProjectSummary {
  title: string;
  deliverableType: string;
  objective: string;
  targetAudience: string;
  timelineMention: string;
  budgetMention: string;
}

export interface RawAnalysisPayload {
  projectSummary: ProjectSummary;
  confirmed: Array<{
    id: string;
    name?: string;
    category: string;
    statement: string;
    extractedValue?: string;
    sourceQuote: string;
    priority: PriorityLevel;
    acceptanceCriteria: string;
    classificationReason?: string;
  }>;
  unclear: Array<{
    id: string;
    originalPhrase?: string;
    category: string;
    statement: string;
    sourceQuote: string;
    ambiguityReason: string;
    clarificationQuestion: string;
    proposedOptions: string[];
  }>;
  missing: Array<{
    id: string;
    category: string;
    area: string;
    gapDescription: string;
    whyItMatters: string;
    priority?: PriorityLevel;
    suggestedQuestion: string;
    defaultAssumption: string;
  }>;
  contradictions?: Array<{
    id: string;
    title: string;
    severity: PriorityLevel;
    description: string;
    conflictingQuotes: string[];
    resolutionQuestion: string;
  }>;
  clarificationQuestions?: Array<{
    id: string;
    priority: QuestionPriority;
    question: string;
    reason: string;
    relatedField: string;
  }>;
  editableBrief?: Partial<EditableBriefSections>;
  checklist?: Array<{
    id?: string;
    category: string;
    label: string;
    status: string;
    note?: string;
  }>;
  risks: RiskItem[];
  recommendedNextSteps: string[];
}

export interface SchemaValidationResult {
  valid: boolean;
  errors: string[];
  checkedFields: string[];
}

export interface VerificationSummary {
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  contradictionsCount: number;
  questionsCount: number;
  downgradedCount: number;
  totalQuotedCount: number;
  exactMatchCount: number;
  normalizedMatchCount: number;
  partialMatchCount: number;
  unverifiedCount: number;
  verifiedQuoteCount: number;
  quoteVerificationRate: number;
}

export interface VerifiedAnalysisResult {
  id: string;
  createdAt: string;
  sourceText: string;
  projectType: string;
  projectSummary: ProjectSummary;
  confirmed: ConfirmedRequirement[];
  unclear: UnclearRequirement[];
  missing: MissingDecision[];
  contradictions: ContradictionItem[];
  clarificationQuestions: ClarificationQuestion[];
  editableBrief: EditableBriefSections;
  checklist: ChecklistItem[];
  risks: RiskItem[];
  recommendedNextSteps: string[];
  schemaValidation: SchemaValidationResult;
  verificationSummary: VerificationSummary;
  retriedForRepair?: boolean;
}

export interface HumanDecision {
  itemId: string;
  itemType: 'unclear' | 'missing' | 'confirmed_override';
  status: 'resolved' | 'assumed' | 'open' | 'flagged_unclear';
  resolutionText: string;
  updatedAt: string;
}

export type DecisionMap = Record<string, HumanDecision>;

export interface ReadinessMetrics {
  confirmedTotal: number;
  openUnclearCount: number;
  resolvedUnclearCount: number;
  openMissingCount: number;
  addressedMissingCount: number;
  flaggedConfirmedCount: number;
  contradictionsCount: number;
  totalItems: number;
  addressedItems: number;
  completionPercent: number;
  readinessLabel: 'Ready for Kickoff' | 'Partially Ready' | 'Needs Clarification';
  quoteVerificationRate: number;
  verifiedQuoteCount: number;
  totalQuotedCount: number;
}

export interface SampleScenario {
  id: string;
  title: string;
  badge: string;
  context: string;
  projectType: string;
  rawText: string;
}
