import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyDeterministicVerification,
  computeReadinessMetrics,
  normalizeForMatching,
  validateAnalysisSchema,
  verifyQuoteAgainstSource,
} from './validation';
import {
  buildDeterministicFollowUp,
  buildEditedMarkdownBrief,
  buildEditedPlainTextBrief,
  buildQuestionsTextExport,
} from './briefBuilder';
import type { RawAnalysisPayload, DecisionMap } from './types';

const SAMPLE_SOURCE =
  'We need a mobile-friendly website with Home, Pricing, and Demo pages. ' +
  'Marketing wants to edit case studies without engineers, and maybe add French “later in Q3”. ' +
  'Keep the current brand logo and green accent color.';

test('normalizeForMatching collapses whitespace and normalizes smart quotes', () => {
  const input = '  “French”   —   maybe   in\nQ3  ';
  assert.equal(normalizeForMatching(input), '"French" - maybe in Q3');
});

test('verifyQuoteAgainstSource detects exact verbatim matches', () => {
  const result = verifyQuoteAgainstSource(
    'Keep the current brand logo and green accent color.',
    SAMPLE_SOURCE
  );
  assert.equal(result.status, 'exact');
  assert.equal(result.matchRatio, 1);
  assert.equal(
    SAMPLE_SOURCE.slice(result.startIndex, result.endIndex),
    'Keep the current brand logo and green accent color.'
  );
});

test('verifyQuoteAgainstSource detects normalized matches with different quotes/whitespace', () => {
  const result = verifyQuoteAgainstSource(
    'maybe add French   "later in Q3"',
    SAMPLE_SOURCE
  );
  assert.equal(result.status, 'normalized');
  assert.ok(result.startIndex >= 0);
  assert.ok(result.matchedText.includes('French'));
});

test('verifyQuoteAgainstSource rejects fabricated quotes', () => {
  const fabricated = verifyQuoteAgainstSource(
    'Client agreed to a $120,000 fixed annual retainer with blockchain settlement.',
    SAMPLE_SOURCE
  );
  assert.equal(fabricated.status, 'unverified');
  assert.equal(fabricated.startIndex, -1);
});

const VALID_PAYLOAD: RawAnalysisPayload = {
  projectSummary: {
    title: 'Marketing Website Refresh',
    deliverableType: 'Website Redesign',
    objective: 'Rebuild the marketing site with self-serve case study publishing.',
    targetAudience: 'Prospective customers',
    timelineMention: 'French maybe in Q3',
    budgetMention: '[To be confirmed]',
  },
  confirmed: [
    {
      id: 'C-01',
      name: 'Brand Retention',
      category: 'Visual Identity',
      statement: 'Retain existing brand logo and green accent color.',
      extractedValue: 'Existing logo + green accent',
      sourceQuote: 'Keep the current brand logo and green accent color.',
      priority: 'High',
      acceptanceCriteria: 'Logo and primary accent color match brand guidelines.',
      classificationReason: 'Explicitly stated in the source message.',
    },
    {
      id: 'C-02',
      name: 'Fabricated Claim',
      category: 'Security',
      statement: 'Implement enterprise hardware MFA tokens.',
      sourceQuote: 'Must support hardware YubiKey MFA on launch day.',
      priority: 'High',
      acceptanceCriteria: 'MFA works on launch day.',
    },
  ],
  unclear: [
    {
      id: 'U-01',
      originalPhrase: 'maybe add French “later in Q3”',
      category: 'Localization',
      statement: 'French language support timeline is uncertain.',
      sourceQuote: 'maybe add French “later in Q3”',
      ambiguityReason: 'Unclear if French is in phase 1 or a later release.',
      clarificationQuestion: 'Should French localization launch in phase 1 or after initial release?',
      proposedOptions: ['Include in phase 1', 'Defer to phase 2'],
    },
  ],
  missing: [
    {
      id: 'M-01',
      category: 'Budget',
      area: 'Project Budget Range',
      gapDescription: 'No target budget or ceiling is stated.',
      whyItMatters: 'Determines CMS selection and scope depth.',
      priority: 'High',
      suggestedQuestion: 'What is the approved budget range for this refresh?',
      defaultAssumption: '[To be confirmed]',
    },
  ],
  contradictions: [
    {
      id: 'X-01',
      title: 'Static vs Interactive',
      severity: 'Medium',
      description: 'Sample contradiction check.',
      conflictingQuotes: ['Keep the current brand logo'],
      resolutionQuestion: 'Which requirement takes priority?',
    },
  ],
  risks: [
    {
      id: 'R-01',
      title: 'Scope creep from localization',
      severity: 'Medium',
      impact: 'Multilingual content multiplies QA and CMS work.',
      mitigation: 'Lock phase 1 languages before engineering starts.',
    },
  ],
  recommendedNextSteps: ['Confirm phase 1 language scope', 'Align on CMS platform'],
};

test('validateAnalysisSchema accepts valid payload and rejects malformed payloads', () => {
  assert.equal(validateAnalysisSchema(VALID_PAYLOAD).valid, true);
  assert.equal(validateAnalysisSchema({ projectSummary: {} }).valid, false);
});

test('applyDeterministicVerification downgrades unverified confirmed items to unclear', () => {
  const verified = applyDeterministicVerification(
    VALID_PAYLOAD,
    SAMPLE_SOURCE,
    'Website Redesign',
    'test-guard',
    '2026-12-27T00:00:00.000Z'
  );

  // C-02 had no verifiable source quote, so it MUST be downgraded to unclear
  assert.equal(verified.confirmed.length, 1);
  assert.equal(verified.confirmed[0].id, 'C-01');
  assert.equal(verified.verificationSummary.downgradedCount, 1);
  assert.equal(verified.unclear.length, 2);
  assert.equal(verified.unclear[0].downgradedFromConfirmed, true);
  assert.equal(verified.checklist.length, 11);
  assert.ok(verified.clarificationQuestions.length >= 2);
  assert.equal(verified.editableBrief.contentAndAssetOwnership, '[To be confirmed]');

  const md = buildEditedMarkdownBrief(
    verified,
    { ...verified.editableBrief, projectOverview: 'Human edited overview text' },
    {},
    verified.checklist
  );
  assert.ok(md.includes('Human edited overview text'));
  assert.ok(md.includes('Project Readiness Checklist'));

  const txt = buildEditedPlainTextBrief(verified, verified.editableBrief, {}, verified.checklist);
  assert.ok(txt.includes('PROJECT OVERVIEW'));

  const qExport = buildQuestionsTextExport('Marketing Website Refresh', verified.clarificationQuestions);
  assert.ok(qExport.includes('HIGH PRIORITY'));
});

test('computeReadinessMetrics requires zero contradictions to be Ready for Kickoff', () => {
  const noContradictions: RawAnalysisPayload = { ...VALID_PAYLOAD, contradictions: [] };
  const verified = applyDeterministicVerification(
    noContradictions,
    SAMPLE_SOURCE,
    'Website Redesign',
    'test-ready',
    '2026-12-27T00:00:00.000Z'
  );

  const decisions: DecisionMap = {};
  verified.unclear.forEach((u) => {
    decisions[u.id] = {
      itemId: u.id,
      itemType: 'unclear',
      status: 'resolved',
      resolutionText: 'Confirmed by client.',
      updatedAt: '2026-12-27T01:00:00.000Z',
    };
  });
  decisions['M-01'] = {
    itemId: 'M-01',
    itemType: 'missing',
    status: 'assumed',
    resolutionText: 'Approved working range.',
    updatedAt: '2026-12-27T01:00:00.000Z',
  };

  const metrics = computeReadinessMetrics(verified, decisions);
  assert.equal(metrics.readinessLabel, 'Ready for Kickoff');
  const followUp = buildDeterministicFollowUp(verified, {});
  assert.ok(followUp.includes('Project Budget Range'));
});
