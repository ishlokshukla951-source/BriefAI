import type {
  ChecklistCategory,
  ChecklistItem,
  ChecklistStatus,
  ClarificationQuestion,
  ConfirmedRequirement,
  ContradictionItem,
  DecisionMap,
  EditableBriefSections,
  MissingDecision,
  PriorityLevel,
  QuestionPriority,
  QuoteVerification,
  RawAnalysisPayload,
  ReadinessMetrics,
  SchemaValidationResult,
  UnclearRequirement,
  VerificationSummary,
  VerifiedAnalysisResult,
} from './types';

const VALID_PRIORITIES = new Set<PriorityLevel>(['High', 'Medium', 'Low']);
const VALID_Q_PRIORITIES = new Set<QuestionPriority>(['HIGH', 'MEDIUM', 'LOW']);
const VALID_CHECKLIST_STATUS = new Set<ChecklistStatus>([
  'Confirmed',
  'To be confirmed',
  'Reviewed by human',
]);

export const STANDARD_CHECKLIST_TEMPLATE: Array<{
  id: string;
  category: ChecklistCategory;
  label: string;
}> = [
  { id: 'chk-purpose-1', category: 'PROJECT PURPOSE', label: 'Objective established' },
  { id: 'chk-purpose-2', category: 'PROJECT PURPOSE', label: 'Target audience identified' },
  { id: 'chk-scope-1', category: 'SCOPE', label: 'Page count confirmed' },
  { id: 'chk-scope-2', category: 'SCOPE', label: 'Features confirmed' },
  { id: 'chk-scope-3', category: 'SCOPE', label: 'Deliverables identified' },
  { id: 'chk-content-1', category: 'CONTENT', label: 'Content responsibility established' },
  { id: 'chk-content-2', category: 'CONTENT', label: 'Image and asset ownership established' },
  { id: 'chk-timeline-1', category: 'TIMELINE', label: 'Deadline confirmed' },
  { id: 'chk-timeline-2', category: 'TIMELINE', label: 'Milestones clarified' },
  { id: 'chk-completion-1', category: 'COMPLETION', label: 'Acceptance criteria established' },
  { id: 'chk-completion-2', category: 'COMPLETION', label: 'Approval process clarified' },
];

export const TBC = '[To be confirmed]';

/**
 * Collapses whitespace, normalizes smart quotes and dashes, and strips outer matching quote pairs
 * while preserving internal quotes for deterministic evidence comparison.
 */
export function normalizeForMatching(text: string): string {
  const normalized = text
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();

  if (
    normalized.length >= 2 &&
    ((normalized.startsWith('"') && normalized.endsWith('"')) ||
      (normalized.startsWith("'") && normalized.endsWith("'")) ||
      (normalized.startsWith('`') && normalized.endsWith('`')))
  ) {
    return normalized.slice(1, -1).trim();
  }
  return normalized;
}

function tokenizeWords(text: string): string[] {
  return normalizeForMatching(text)
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2);
}

function findSpanInOriginal(
  sourceText: string,
  targetNormalizedLower: string
): { startIndex: number; endIndex: number; matchedText: string } | null {
  if (!targetNormalizedLower) return null;

  let normChars = '';
  const origIndexMap: number[] = [];
  let prevWasSpace = true;

  for (let i = 0; i < sourceText.length; i++) {
    let ch = sourceText[i];
    if (ch === '\u2018' || ch === '\u2019') ch = "'";
    else if (ch === '\u201C' || ch === '\u201D') ch = '"';
    else if (ch === '\u2013' || ch === '\u2014') ch = '-';

    const isSpace = /\s/.test(ch);
    if (isSpace) {
      if (!prevWasSpace) {
        normChars += ' ';
        origIndexMap.push(i);
        prevWasSpace = true;
      }
    } else {
      normChars += ch.toLowerCase();
      origIndexMap.push(i);
      prevWasSpace = false;
    }
  }

  const trimmedNorm = normChars.trimEnd();
  const matchPos = trimmedNorm.indexOf(targetNormalizedLower);
  if (matchPos === -1) return null;

  const endNormPos = matchPos + targetNormalizedLower.length - 1;
  const startIndex = origIndexMap[matchPos] ?? -1;
  const endOrigChar = origIndexMap[endNormPos] ?? -1;

  if (startIndex < 0 || endOrigChar < startIndex) return null;
  const endIndex = Math.min(sourceText.length, endOrigChar + 1);

  return {
    startIndex,
    endIndex,
    matchedText: sourceText.slice(startIndex, endIndex),
  };
}

/**
 * Deterministically verifies whether an extracted source quotation actually appears
 * in the original user-provided source text.
 */
export function verifyQuoteAgainstSource(
  quote: string,
  sourceText: string
): QuoteVerification {
  const cleanedQuote = (quote || '').trim();
  const strippedQuote = normalizeForMatching(cleanedQuote);

  if (!strippedQuote || !sourceText.trim()) {
    return {
      status: 'unverified',
      matchRatio: 0,
      startIndex: -1,
      endIndex: -1,
      matchedText: '',
    };
  }

  // Tier 1: Exact verbatim substring match
  const exactIndex = sourceText.indexOf(cleanedQuote);
  if (exactIndex !== -1) {
    return {
      status: 'exact',
      matchRatio: 1,
      startIndex: exactIndex,
      endIndex: exactIndex + cleanedQuote.length,
      matchedText: sourceText.slice(exactIndex, exactIndex + cleanedQuote.length),
    };
  }

  const strippedIndex = sourceText.indexOf(strippedQuote);
  if (strippedIndex !== -1) {
    return {
      status: 'exact',
      matchRatio: 1,
      startIndex: strippedIndex,
      endIndex: strippedIndex + strippedQuote.length,
      matchedText: sourceText.slice(strippedIndex, strippedIndex + strippedQuote.length),
    };
  }

  // Tier 2: Normalized match (whitespace, smart punctuation, casing)
  const normQuoteLower = strippedQuote.toLowerCase();
  const normalizedSpan = findSpanInOriginal(sourceText, normQuoteLower);
  if (normalizedSpan) {
    return {
      status: 'normalized',
      matchRatio: 0.96,
      startIndex: normalizedSpan.startIndex,
      endIndex: normalizedSpan.endIndex,
      matchedText: normalizedSpan.matchedText,
    };
  }

  // Tier 3: Token window match across sentences/lines for minor ellipsis or edits
  const quoteTokens = tokenizeWords(strippedQuote);
  if (quoteTokens.length >= 3) {
    const segments = sourceText
      .split(/(?<=[.!?\n])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    let bestRatio = 0;
    let bestSegment = '';

    for (const segment of segments) {
      const segSet = new Set(tokenizeWords(segment));
      let hits = 0;
      for (const qt of quoteTokens) {
        if (segSet.has(qt)) hits++;
      }
      const ratio = hits / quoteTokens.length;
      if (ratio > bestRatio) {
        bestRatio = ratio;
        bestSegment = segment;
      }
    }

    if (bestRatio >= 0.7) {
      const segIndex = sourceText.indexOf(bestSegment);
      return {
        status: 'partial',
        matchRatio: Number(bestRatio.toFixed(2)),
        startIndex: segIndex,
        endIndex: segIndex >= 0 ? segIndex + bestSegment.length : -1,
        matchedText: bestSegment,
      };
    }

    return {
      status: 'unverified',
      matchRatio: Number(bestRatio.toFixed(2)),
      startIndex: -1,
      endIndex: -1,
      matchedText: '',
    };
  }

  return {
    status: 'unverified',
    matchRatio: 0,
    startIndex: -1,
    endIndex: -1,
    matchedText: '',
  };
}

function isNonEmptyString(val: unknown): val is string {
  return typeof val === 'string' && val.trim().length > 0;
}

/**
 * Deterministic runtime JSON Schema validation matching the BriefReady Round 2 contract.
 */
export function validateAnalysisSchema(payload: unknown): SchemaValidationResult {
  const errors: string[] = [];
  const checkedFields: string[] = [
    'projectSummary',
    'confirmed[]',
    'unclear[]',
    'missing[]',
    'contradictions[]',
    'clarificationQuestions[]',
    'editableBrief',
    'checklist[]',
    'risks[]',
    'recommendedNextSteps[]',
  ];

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      valid: false,
      errors: ['Root payload must be a JSON object.'],
      checkedFields,
    };
  }

  const data = payload as Record<string, unknown>;

  if (!data.projectSummary || typeof data.projectSummary !== 'object') {
    errors.push('Missing required object: projectSummary.');
  } else {
    const ps = data.projectSummary as Record<string, unknown>;
    if (!isNonEmptyString(ps.title)) errors.push('projectSummary.title must be a non-empty string.');
    if (!isNonEmptyString(ps.objective)) errors.push('projectSummary.objective must be a non-empty string.');
    if (!isNonEmptyString(ps.deliverableType)) {
      errors.push('projectSummary.deliverableType must be a non-empty string.');
    }
  }

  if (!Array.isArray(data.confirmed)) {
    errors.push('confirmed must be an array.');
  } else {
    data.confirmed.forEach((item, idx) => {
      if (!item || typeof item !== 'object') {
        errors.push(`confirmed[${idx}] must be an object.`);
        return;
      }
      const row = item as Record<string, unknown>;
      if (!isNonEmptyString(row.statement)) errors.push(`confirmed[${idx}].statement is required.`);
      if (typeof row.sourceQuote !== 'string') errors.push(`confirmed[${idx}].sourceQuote must be a string.`);
      if (typeof row.priority !== 'string' || !VALID_PRIORITIES.has(row.priority as PriorityLevel)) {
        errors.push(`confirmed[${idx}].priority must be High, Medium, or Low.`);
      }
    });
  }

  if (!Array.isArray(data.unclear)) {
    errors.push('unclear must be an array.');
  } else {
    data.unclear.forEach((item, idx) => {
      if (!item || typeof item !== 'object') {
        errors.push(`unclear[${idx}] must be an object.`);
        return;
      }
      const row = item as Record<string, unknown>;
      if (!isNonEmptyString(row.statement)) errors.push(`unclear[${idx}].statement is required.`);
      if (!isNonEmptyString(row.clarificationQuestion)) {
        errors.push(`unclear[${idx}].clarificationQuestion is required.`);
      }
      if (!Array.isArray(row.proposedOptions)) {
        errors.push(`unclear[${idx}].proposedOptions must be an array.`);
      }
    });
  }

  if (!Array.isArray(data.missing)) {
    errors.push('missing must be an array.');
  } else {
    data.missing.forEach((item, idx) => {
      if (!item || typeof item !== 'object') {
        errors.push(`missing[${idx}] must be an object.`);
        return;
      }
      const row = item as Record<string, unknown>;
      if (!isNonEmptyString(row.area)) errors.push(`missing[${idx}].area is required.`);
      if (!isNonEmptyString(row.gapDescription)) errors.push(`missing[${idx}].gapDescription is required.`);
      if (!isNonEmptyString(row.suggestedQuestion)) {
        errors.push(`missing[${idx}].suggestedQuestion is required.`);
      }
    });
  }

  if (data.contradictions !== undefined && !Array.isArray(data.contradictions)) {
    errors.push('contradictions must be an array.');
  }

  if (data.clarificationQuestions !== undefined && !Array.isArray(data.clarificationQuestions)) {
    errors.push('clarificationQuestions must be an array.');
  }

  if (!Array.isArray(data.risks)) {
    errors.push('risks must be an array.');
  }

  if (!Array.isArray(data.recommendedNextSteps)) {
    errors.push('recommendedNextSteps must be an array.');
  }

  return {
    valid: errors.length === 0,
    errors,
    checkedFields,
  };
}

function normalizePriority(value: unknown): PriorityLevel {
  if (typeof value === 'string' && VALID_PRIORITIES.has(value as PriorityLevel)) {
    return value as PriorityLevel;
  }
  return 'Medium';
}

function normalizeQuestionPriority(value: unknown): QuestionPriority {
  if (typeof value === 'string') {
    const upper = value.toUpperCase() as QuestionPriority;
    if (VALID_Q_PRIORITIES.has(upper)) return upper;
  }
  return 'MEDIUM';
}

function buildDefaultChecklist(
  aiChecklist: RawAnalysisPayload['checklist'],
  confirmed: ConfirmedRequirement[],
  missing: MissingDecision[],
  projectSummary: RawAnalysisPayload['projectSummary']
): ChecklistItem[] {
  const aiByLabel = new Map<string, { status: ChecklistStatus; note: string }>();
  if (Array.isArray(aiChecklist)) {
    for (const entry of aiChecklist) {
      if (entry && isNonEmptyString(entry.label)) {
        const safeStatus: ChecklistStatus = VALID_CHECKLIST_STATUS.has(
          entry.status as ChecklistStatus
        )
          ? (entry.status as ChecklistStatus)
          : 'To be confirmed';
        // Never allow AI to mark "Reviewed by human"
        aiByLabel.set(entry.label.toLowerCase().trim(), {
          status: safeStatus === 'Reviewed by human' ? 'To be confirmed' : safeStatus,
          note: typeof entry.note === 'string' ? entry.note.trim() : '',
        });
      }
    }
  }

  const confirmedText = confirmed.map((c) => `${c.category} ${c.statement}`).join(' ').toLowerCase();
  const missingText = missing.map((m) => `${m.category} ${m.area}`).join(' ').toLowerCase();

  return STANDARD_CHECKLIST_TEMPLATE.map((tpl) => {
    const aiMatch = aiByLabel.get(tpl.label.toLowerCase());
    if (aiMatch) {
      return {
        ...tpl,
        status: aiMatch.status,
        note: aiMatch.note,
      };
    }

    // Deterministic fallback inference from verified extracted items only
    let inferred: ChecklistStatus = 'To be confirmed';
    let note = 'Not explicitly established in the original message.';

    if (tpl.id === 'chk-purpose-1' && confirmed.length > 0 && isNonEmptyString(projectSummary?.objective)) {
      inferred = 'Confirmed';
      note = 'Objective stated in source request.';
    } else if (
      tpl.id === 'chk-purpose-2' &&
      isNonEmptyString(projectSummary?.targetAudience) &&
      !projectSummary.targetAudience.toLowerCase().includes('not explicitly') &&
      !projectSummary.targetAudience.toLowerCase().includes('to be confirmed')
    ) {
      inferred = 'Confirmed';
      note = `Target audience: ${projectSummary.targetAudience}`;
    } else if (tpl.id === 'chk-scope-2' && confirmed.length >= 2 && !missingText.includes('feature')) {
      inferred = 'Confirmed';
      note = `${confirmed.length} verified requirements extracted.`;
    } else if (tpl.id === 'chk-scope-3' && confirmedText.includes('page')) {
      inferred = 'Confirmed';
      note = 'Deliverables referenced with verified source quotes.';
    }

    return {
      ...tpl,
      status: inferred,
      note,
    };
  });
}

function buildEditableBriefSections(
  rawBrief: Partial<EditableBriefSections> | undefined,
  summary: RawAnalysisPayload['projectSummary'],
  confirmed: ConfirmedRequirement[],
  unclear: UnclearRequirement[],
  missing: MissingDecision[],
  contradictions: ContradictionItem[]
): EditableBriefSections {
  const safe = (val: unknown, fallback: string): string =>
    typeof val === 'string' && val.trim().length > 0 ? val.trim() : fallback;

  const confirmedLines =
    confirmed.length > 0
      ? confirmed.map((c) => `- ${c.statement}`).join('\n')
      : TBC;

  const unresolvedLines = [
    ...contradictions.map((c) => `- [Contradiction] ${c.title}: ${c.resolutionQuestion}`),
    ...unclear.map((u) => `- [Unclear] ${u.statement}: ${u.clarificationQuestion}`),
    ...missing.map((m) => `- [Missing] ${m.area}: ${m.suggestedQuestion}`),
  ];

  return {
    projectOverview: safe(rawBrief?.projectOverview, safe(summary?.title, TBC)),
    projectObjective: safe(rawBrief?.projectObjective, safe(summary?.objective, TBC)),
    confirmedScope: safe(rawBrief?.confirmedScope, confirmedLines),
    deliverables: safe(
      rawBrief?.deliverables,
      isNonEmptyString(summary?.deliverableType) ? summary.deliverableType : TBC
    ),
    featuresAndRequirements: safe(rawBrief?.featuresAndRequirements, confirmedLines),
    timelineAndDeadlines: safe(
      rawBrief?.timelineAndDeadlines,
      summary?.timelineMention &&
        !summary.timelineMention.toLowerCase().includes('not explicitly') &&
        !summary.timelineMention.toLowerCase().includes('as soon as possible')
        ? summary.timelineMention
        : TBC
    ),
    contentAndAssetOwnership: safe(rawBrief?.contentAndAssetOwnership, TBC),
    technicalConstraints: safe(rawBrief?.technicalConstraints, TBC),
    acceptanceCriteria: safe(
      rawBrief?.acceptanceCriteria,
      confirmed.length > 0
        ? confirmed.map((c) => `- ${c.acceptanceCriteria}`).join('\n')
        : TBC
    ),
    unresolvedDecisions: safe(
      rawBrief?.unresolvedDecisions,
      unresolvedLines.length > 0 ? unresolvedLines.join('\n') : 'None remaining.'
    ),
  };
}

function buildClarificationQuestions(
  rawQuestions: RawAnalysisPayload['clarificationQuestions'],
  unclear: UnclearRequirement[],
  missing: MissingDecision[],
  contradictions: ContradictionItem[]
): ClarificationQuestion[] {
  const seen = new Set<string>();
  const out: ClarificationQuestion[] = [];

  const pushUnique = (item: ClarificationQuestion) => {
    const key = item.question.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!key || seen.has(key)) return;
    seen.add(key);
    out.push(item);
  };

  if (Array.isArray(rawQuestions) && rawQuestions.length > 0) {
    rawQuestions.forEach((q, idx) => {
      if (q && isNonEmptyString(q.question)) {
        pushUnique({
          id: q.id || `Q-${String(idx + 1).padStart(2, '0')}`,
          priority: normalizeQuestionPriority(q.priority),
          question: q.question.trim(),
          reason: isNonEmptyString(q.reason)
            ? q.reason.trim()
            : 'Clarifies scope before project kickoff.',
          relatedField: isNonEmptyString(q.relatedField) ? q.relatedField.trim() : 'Scope',
        });
      }
    });
  }

  // Ensure contradictions, unclear items, and missing items have questions even if omitted
  contradictions.forEach((c) => {
    pushUnique({
      id: `Q-${c.id}`,
      priority: 'HIGH',
      question: c.resolutionQuestion,
      reason: c.description,
      relatedField: `Contradiction: ${c.title}`,
    });
  });

  unclear.forEach((u) => {
    pushUnique({
      id: `Q-${u.id}`,
      priority: u.downgradedFromConfirmed ? 'HIGH' : 'MEDIUM',
      question: u.clarificationQuestion,
      reason: u.ambiguityReason,
      relatedField: u.category,
    });
  });

  missing.forEach((m) => {
    pushUnique({
      id: `Q-${m.id}`,
      priority: m.priority === 'High' ? 'HIGH' : m.priority === 'Low' ? 'LOW' : 'MEDIUM',
      question: m.suggestedQuestion,
      reason: m.whyItMatters,
      relatedField: m.area,
    });
  });

  const order: Record<QuestionPriority, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  return out
    .sort((a, b) => order[a.priority] - order[b.priority])
    .map((q, idx) => ({ ...q, id: `Q-${String(idx + 1).padStart(2, '0')}` }));
}

/**
 * Applies deterministic schema validation, source-quote verification, and the strict
 * anti-hallucination rule: any Confirmed requirement whose quotation cannot be verified
 * against the original source text is downgraded to Unclear.
 */
export function applyDeterministicVerification(
  rawPayload: RawAnalysisPayload,
  sourceText: string,
  projectType: string,
  analysisId: string,
  createdAt: string,
  retriedForRepair = false
): VerifiedAnalysisResult {
  const schemaValidation = validateAnalysisSchema(rawPayload);

  const verifiedConfirmed: ConfirmedRequirement[] = [];
  const downgradedToUnclear: UnclearRequirement[] = [];
  let downgradedCount = 0;

  (Array.isArray(rawPayload.confirmed) ? rawPayload.confirmed : []).forEach((item, idx) => {
    const id = item.id || `C-${String(idx + 1).padStart(2, '0')}`;
    const quote = item.sourceQuote || '';
    const verification = verifyQuoteAgainstSource(quote, sourceText);

    if (verification.status === 'unverified') {
      downgradedCount++;
      downgradedToUnclear.push({
        id: `U-D${downgradedCount}`,
        originalPhrase: quote || item.statement || 'Unquoted claim',
        category: item.category || 'Verification Guard',
        statement: item.statement || '',
        sourceQuote: quote,
        ambiguityReason:
          'Downgraded automatically from Confirmed because no verifiable supporting quotation was found in the original client message.',
        clarificationQuestion: `Can you confirm explicitly whether "${item.statement}" is a required scope item?`,
        proposedOptions: ['Confirm as required', 'Move to optional / phase 2', 'Remove from scope'],
        downgradedFromConfirmed: true,
        verification,
      });
    } else {
      verifiedConfirmed.push({
        id,
        name: item.name?.trim() || item.category || `Requirement ${idx + 1}`,
        category: item.category || 'Scope',
        statement: item.statement || '',
        extractedValue: item.extractedValue?.trim() || item.statement || '',
        sourceQuote: quote,
        priority: normalizePriority(item.priority),
        acceptanceCriteria: item.acceptanceCriteria || 'Verified against agreed project scope.',
        classificationReason:
          item.classificationReason?.trim() ||
          `Explicitly stated in the original message (${verification.status} source match).`,
        verification,
      });
    }
  });

  const modelUnclear: UnclearRequirement[] = (Array.isArray(rawPayload.unclear) ? rawPayload.unclear : []).map(
    (item, idx) => ({
      id: item.id || `U-${String(idx + 1).padStart(2, '0')}`,
      originalPhrase: item.originalPhrase?.trim() || item.sourceQuote || item.statement || '',
      category: item.category || 'Ambiguity',
      statement: item.statement || '',
      sourceQuote: item.sourceQuote || '',
      ambiguityReason: item.ambiguityReason || 'Statement lacks concrete specification.',
      clarificationQuestion:
        item.clarificationQuestion || 'Please clarify the expected behavior and scope.',
      proposedOptions: Array.isArray(item.proposedOptions)
        ? item.proposedOptions.filter((o) => typeof o === 'string' && o.trim().length > 0).slice(0, 4)
        : [],
      verification: verifyQuoteAgainstSource(item.sourceQuote || '', sourceText),
    })
  );

  const unclear: UnclearRequirement[] = [...downgradedToUnclear, ...modelUnclear];

  const missing: MissingDecision[] = (Array.isArray(rawPayload.missing) ? rawPayload.missing : []).map(
    (item, idx) => ({
      id: item.id || `M-${String(idx + 1).padStart(2, '0')}`,
      category: item.category || 'Missing Detail',
      area: item.area || 'Unspecified Area',
      gapDescription: item.gapDescription || '',
      whyItMatters:
        item.whyItMatters || 'Without this decision, estimates and delivery scope remain uncertain.',
      priority: normalizePriority(item.priority),
      suggestedQuestion: item.suggestedQuestion || 'What decision should guide this area?',
      defaultAssumption: item.defaultAssumption || TBC,
    })
  );

  const contradictions: ContradictionItem[] = (
    Array.isArray(rawPayload.contradictions) ? rawPayload.contradictions : []
  ).map((item, idx) => {
    const quotes = Array.isArray(item.conflictingQuotes)
      ? item.conflictingQuotes.filter((q) => typeof q === 'string' && q.trim().length > 0)
      : [];
    return {
      id: item.id || `X-${String(idx + 1).padStart(2, '0')}`,
      title: item.title || 'Conflicting Requirement',
      severity: normalizePriority(item.severity),
      description: item.description || 'Two statements in the request appear to conflict.',
      conflictingQuotes: quotes,
      resolutionQuestion:
        item.resolutionQuestion || 'Which of these conflicting preferences should take priority?',
      verifications: quotes.map((q) => verifyQuoteAgainstSource(q, sourceText)),
    };
  });

  const risks = (Array.isArray(rawPayload.risks) ? rawPayload.risks : []).map((risk, idx) => ({
    id: risk.id || `R-${String(idx + 1).padStart(2, '0')}`,
    title: risk.title || 'Scope Uncertainty',
    severity: normalizePriority(risk.severity),
    impact: risk.impact || '',
    mitigation: risk.mitigation || '',
  }));

  const recommendedNextSteps = Array.isArray(rawPayload.recommendedNextSteps)
    ? rawPayload.recommendedNextSteps.filter((step) => typeof step === 'string' && step.trim().length > 0)
    : [];

  const clarificationQuestions = buildClarificationQuestions(
    rawPayload.clarificationQuestions,
    unclear,
    missing,
    contradictions
  );

  const editableBrief = buildEditableBriefSections(
    rawPayload.editableBrief,
    rawPayload.projectSummary,
    verifiedConfirmed,
    unclear,
    missing,
    contradictions
  );

  const checklist = buildDefaultChecklist(
    rawPayload.checklist,
    verifiedConfirmed,
    missing,
    rawPayload.projectSummary
  );

  const allQuoted = [...verifiedConfirmed, ...unclear];
  const exactMatchCount = allQuoted.filter((q) => q.verification.status === 'exact').length;
  const normalizedMatchCount = allQuoted.filter((q) => q.verification.status === 'normalized').length;
  const partialMatchCount = allQuoted.filter((q) => q.verification.status === 'partial').length;
  const unverifiedCount = allQuoted.filter((q) => q.verification.status === 'unverified').length;
  const verifiedQuoteCount = exactMatchCount + normalizedMatchCount + partialMatchCount;
  const totalQuotedCount = allQuoted.length;
  const quoteVerificationRate =
    totalQuotedCount > 0 ? Math.round((verifiedQuoteCount / totalQuotedCount) * 100) : 100;

  const verificationSummary: VerificationSummary = {
    confirmedCount: verifiedConfirmed.length,
    unclearCount: unclear.length,
    missingCount: missing.length,
    contradictionsCount: contradictions.length,
    questionsCount: clarificationQuestions.length,
    downgradedCount,
    totalQuotedCount,
    exactMatchCount,
    normalizedMatchCount,
    partialMatchCount,
    unverifiedCount,
    verifiedQuoteCount,
    quoteVerificationRate,
  };

  return {
    id: analysisId,
    createdAt,
    sourceText,
    projectType,
    projectSummary: {
      title: rawPayload.projectSummary?.title || 'Untitled Project Brief',
      deliverableType: rawPayload.projectSummary?.deliverableType || projectType || 'General Project',
      objective:
        rawPayload.projectSummary?.objective || 'Clarify core requirements before implementation.',
      targetAudience: rawPayload.projectSummary?.targetAudience || TBC,
      timelineMention: rawPayload.projectSummary?.timelineMention || TBC,
      budgetMention: rawPayload.projectSummary?.budgetMention || TBC,
    },
    confirmed: verifiedConfirmed,
    unclear,
    missing,
    contradictions,
    clarificationQuestions,
    editableBrief,
    checklist,
    risks,
    recommendedNextSteps,
    schemaValidation,
    verificationSummary,
    retriedForRepair,
  };
}

/**
 * Computes real, deterministic brief readiness counts based strictly on extracted items
 * and human-recorded decisions.
 */
export function computeReadinessMetrics(
  analysis: VerifiedAnalysisResult,
  decisions: DecisionMap
): ReadinessMetrics {
  const flaggedConfirmedCount = analysis.confirmed.filter(
    (item) => decisions[item.id]?.status === 'flagged_unclear'
  ).length;

  const resolvedUnclearCount = analysis.unclear.filter(
    (item) => decisions[item.id]?.status === 'resolved'
  ).length;
  const openUnclearCount = analysis.unclear.length - resolvedUnclearCount + flaggedConfirmedCount;

  const addressedMissingCount = analysis.missing.filter((item) => {
    const status = decisions[item.id]?.status;
    return status === 'resolved' || status === 'assumed';
  }).length;
  const openMissingCount = analysis.missing.length - addressedMissingCount;

  const confirmedTotal = analysis.confirmed.length - flaggedConfirmedCount + resolvedUnclearCount;
  const totalItems = analysis.confirmed.length + analysis.unclear.length + analysis.missing.length;
  const addressedItems = confirmedTotal + addressedMissingCount;
  const completionPercent = totalItems > 0 ? Math.round((addressedItems / totalItems) * 100) : 0;

  let readinessLabel: ReadinessMetrics['readinessLabel'] = 'Needs Clarification';
  if (
    openUnclearCount === 0 &&
    openMissingCount === 0 &&
    analysis.contradictions.length === 0 &&
    totalItems > 0
  ) {
    readinessLabel = 'Ready for Kickoff';
  } else if (completionPercent >= 65 && openUnclearCount <= 2) {
    readinessLabel = 'Partially Ready';
  }

  return {
    confirmedTotal,
    openUnclearCount,
    resolvedUnclearCount,
    openMissingCount,
    addressedMissingCount,
    flaggedConfirmedCount,
    contradictionsCount: analysis.contradictions.length,
    totalItems,
    addressedItems,
    completionPercent,
    readinessLabel,
    quoteVerificationRate: analysis.verificationSummary.quoteVerificationRate,
    verifiedQuoteCount: analysis.verificationSummary.verifiedQuoteCount,
    totalQuotedCount: analysis.verificationSummary.totalQuotedCount,
  };
}
