import {
  BRIEF_SECTION_DEFINITIONS,
  type ChecklistItem,
  type ClarificationQuestion,
  type DecisionMap,
  type EditableBriefSections,
  type VerifiedAnalysisResult,
} from './types';
import { computeReadinessMetrics } from './validation';

export function buildEditedMarkdownBrief(
  analysis: VerifiedAnalysisResult,
  briefSections: EditableBriefSections,
  decisions: DecisionMap,
  checklist: ChecklistItem[]
): string {
  const metrics = computeReadinessMetrics(analysis, decisions);
  const lines: string[] = [];

  lines.push(`# ${analysis.projectSummary.title}`);
  lines.push('');
  lines.push(`**Deliverable Type:** ${analysis.projectSummary.deliverableType}  `);
  lines.push(`**Readiness Status:** ${metrics.readinessLabel} (${metrics.addressedItems}/${metrics.totalItems} requirements addressed)  `);
  lines.push(`**Source Quote Verification:** ${metrics.verifiedQuoteCount}/${metrics.totalQuotedCount} verified (${metrics.quoteVerificationRate}%)`);
  lines.push('');

  BRIEF_SECTION_DEFINITIONS.forEach((sec) => {
    lines.push(`## ${sec.number}. ${sec.label}`);
    lines.push((briefSections[sec.key] || '[To be confirmed]').trim());
    lines.push('');
  });

  if (checklist.length > 0) {
    lines.push('## Project Readiness Checklist');
    checklist.forEach((item) => {
      lines.push(`- [${item.status}] **${item.category} — ${item.label}**${item.note ? `: ${item.note}` : ''}`);
    });
    lines.push('');
  }

  lines.push('---');
  lines.push('_AI-generated requirements must be reviewed and verified before sharing the final project brief._');
  lines.push('_Prepared with BriefReady · Clarity Before Complexity._');

  return lines.join('\n');
}

export function buildEditedPlainTextBrief(
  analysis: VerifiedAnalysisResult,
  briefSections: EditableBriefSections,
  decisions: DecisionMap,
  checklist: ChecklistItem[]
): string {
  const metrics = computeReadinessMetrics(analysis, decisions);
  const lines: string[] = [];

  lines.push(analysis.projectSummary.title.toUpperCase());
  lines.push('='.repeat(Math.max(24, analysis.projectSummary.title.length)));
  lines.push(`Deliverable Type: ${analysis.projectSummary.deliverableType}`);
  lines.push(`Readiness Status: ${metrics.readinessLabel}`);
  lines.push(`Verified Quotes: ${metrics.verifiedQuoteCount}/${metrics.totalQuotedCount} (${metrics.quoteVerificationRate}%)`);
  lines.push('');

  BRIEF_SECTION_DEFINITIONS.forEach((sec) => {
    lines.push(`${sec.number}. ${sec.label.toUpperCase()}`);
    lines.push('-'.repeat(sec.label.length + 4));
    lines.push((briefSections[sec.key] || '[To be confirmed]').trim());
    lines.push('');
  });

  if (checklist.length > 0) {
    lines.push('PROJECT READINESS CHECKLIST');
    lines.push('---------------------------');
    checklist.forEach((item) => {
      lines.push(`[${item.status}] ${item.category} - ${item.label}`);
    });
    lines.push('');
  }

  lines.push('Notice: AI-generated requirements must be reviewed and verified before sharing the final project brief.');
  return lines.join('\n');
}

export function buildQuestionsTextExport(
  title: string,
  questions: ClarificationQuestion[]
): string {
  const lines: string[] = [];
  lines.push(`CLARIFICATION QUESTIONS — ${title}`);
  lines.push('');

  (['HIGH', 'MEDIUM', 'LOW'] as const).forEach((priority) => {
    const group = questions.filter((q) => q.priority === priority);
    if (group.length === 0) return;
    lines.push(`${priority} PRIORITY`);
    group.forEach((q, idx) => {
      lines.push(`${idx + 1}. ${q.question}`);
      lines.push(`   Related field: ${q.relatedField}`);
      lines.push(`   Why it matters: ${q.reason}`);
    });
    lines.push('');
  });

  return lines.join('\n').trim();
}

export function buildMarkdownBrief(
  analysis: VerifiedAnalysisResult,
  decisions: DecisionMap
): string {
  return buildEditedMarkdownBrief(analysis, analysis.editableBrief, decisions, analysis.checklist);
}

export function buildDeterministicFollowUp(
  analysis: VerifiedAnalysisResult,
  decisions: DecisionMap
): string {
  const openUnclear = analysis.unclear.filter((u) => decisions[u.id]?.status !== 'resolved');
  const flaggedConfirmed = analysis.confirmed.filter(
    (c) => decisions[c.id]?.status === 'flagged_unclear'
  );
  const openMissing = analysis.missing.filter((m) => {
    const s = decisions[m.id]?.status;
    return s !== 'resolved' && s !== 'assumed';
  });
  const contradictions = analysis.contradictions || [];

  if (
    openUnclear.length === 0 &&
    openMissing.length === 0 &&
    flaggedConfirmed.length === 0 &&
    contradictions.length === 0
  ) {
    return `Subject: Ready to Proceed — ${analysis.projectSummary.title}\n\nHello,\n\nAll identified requirements for "${analysis.projectSummary.title}" have been reviewed and confirmed. No open clarification questions remain.\n\nBest regards`;
  }

  const lines: string[] = [];
  lines.push(`Subject: Quick Clarification Needed — ${analysis.projectSummary.title}`);
  lines.push('');
  lines.push('Hello,');
  lines.push('');
  lines.push(
    `Thank you for sharing your request for "${analysis.projectSummary.title}". Before we lock scope and begin building, could you confirm the points below?`
  );
  lines.push('');

  if (contradictions.length > 0) {
    lines.push('Conflicting Items to Resolve:');
    contradictions.forEach((c, i) => {
      lines.push(`${i + 1}. ${c.title}: ${c.resolutionQuestion}`);
    });
    lines.push('');
  }

  if (openUnclear.length > 0 || flaggedConfirmed.length > 0) {
    lines.push('Items to Clarify:');
    let num = 1;
    openUnclear.forEach((u) => {
      lines.push(`${num}. ${u.clarificationQuestion}`);
      num++;
    });
    flaggedConfirmed.forEach((c) => {
      lines.push(`${num}. Please confirm: ${c.statement}`);
      num++;
    });
    lines.push('');
  }

  if (openMissing.length > 0) {
    lines.push('Missing Decisions:');
    openMissing.forEach((m, idx) => {
      lines.push(`${idx + 1}. ${m.area}: ${m.suggestedQuestion}`);
    });
    lines.push('');
  }

  lines.push('Once these details are confirmed, we will finalize the project brief.');
  lines.push('');
  lines.push('Best regards');
  return lines.join('\n');
}

export function buildJsonExport(
  analysis: VerifiedAnalysisResult,
  decisions: DecisionMap,
  briefSections: EditableBriefSections,
  checklist: ChecklistItem[],
  questions: ClarificationQuestion[]
) {
  return {
    exportedAt: new Date().toISOString(),
    readiness: computeReadinessMetrics(analysis, decisions),
    projectSummary: analysis.projectSummary,
    schemaValidation: analysis.schemaValidation,
    editableBrief: briefSections,
    confirmed: analysis.confirmed.map((item) => ({
      ...item,
      humanStatus: decisions[item.id]?.status || 'confirmed',
    })),
    unclear: analysis.unclear.map((item) => ({
      ...item,
      humanStatus: decisions[item.id]?.status || 'open',
      resolvedDecision: decisions[item.id]?.resolutionText || null,
    })),
    missing: analysis.missing.map((item) => ({
      ...item,
      humanStatus: decisions[item.id]?.status || 'open',
      resolvedOrAssumedDecision: decisions[item.id]?.resolutionText || null,
    })),
    contradictions: analysis.contradictions,
    clarificationQuestions: questions,
    checklist,
    risks: analysis.risks,
    recommendedNextSteps: analysis.recommendedNextSteps,
  };
}
