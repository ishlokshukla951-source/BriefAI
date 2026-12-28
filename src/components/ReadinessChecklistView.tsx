import { Check, HelpCircle, UserCheck } from 'lucide-react';
import type { ChecklistCategory, ChecklistItem, ChecklistStatus } from '../shared/types';

interface ReadinessChecklistViewProps {
  checklist: ChecklistItem[];
  onChangeStatus: (id: string, status: ChecklistStatus) => void;
}

const CATEGORIES: ChecklistCategory[] = [
  'PROJECT PURPOSE',
  'SCOPE',
  'CONTENT',
  'TIMELINE',
  'COMPLETION',
];

const NEXT_STATUS: Record<ChecklistStatus, ChecklistStatus> = {
  'To be confirmed': 'Reviewed by human',
  'Reviewed by human': 'Confirmed',
  Confirmed: 'To be confirmed',
};

export function ReadinessChecklistView({
  checklist,
  onChangeStatus,
}: ReadinessChecklistViewProps) {
  const confirmedCount = checklist.filter((i) => i.status === 'Confirmed').length;
  const reviewedCount = checklist.filter((i) => i.status === 'Reviewed by human').length;
  const tbcCount = checklist.filter((i) => i.status === 'To be confirmed').length;

  return (
    <div className="space-y-5">
      {/* Actual counts header */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
        <div className="glass-panel flex items-center justify-between sm:block rounded-xl p-3.5">
          <p className="text-[11px] text-[#A5AEC3]">Confirmed</p>
          <p className="sm:mt-0.5 font-display text-xl font-bold tabular-nums text-[#34D399]">
            {confirmedCount}
          </p>
        </div>
        <div className="glass-panel flex items-center justify-between sm:block rounded-xl p-3.5">
          <p className="text-[11px] text-[#A5AEC3]">Reviewed by human</p>
          <p className="sm:mt-0.5 font-display text-xl font-bold tabular-nums text-[#B39BFF]">
            {reviewedCount}
          </p>
        </div>
        <div className="glass-panel flex items-center justify-between sm:block rounded-xl p-3.5">
          <p className="text-[11px] text-[#A5AEC3]">To be confirmed</p>
          <p className="sm:mt-0.5 font-display text-xl font-bold tabular-nums text-[#FF7D6E]">
            {tbcCount}
          </p>
        </div>
      </div>

      <p className="text-xs text-[#A5AEC3] leading-relaxed">
        Click any item state to cycle between{' '}
        <span className="font-medium text-[#F5F7FF]">To be confirmed</span>,{' '}
        <span className="font-medium text-[#C6B3FF]">Reviewed by human</span>, and{' '}
        <span className="font-medium text-[#34D399]">Confirmed</span>.
      </p>

      <div className="space-y-4">
        {CATEGORIES.map((category) => {
          const items = checklist.filter((i) => i.category === category);
          if (items.length === 0) return null;

          return (
            <div key={category} className="glass-panel overflow-hidden rounded-xl">
              <div className="border-b border-white/[0.08] bg-[#080E1D]/75 px-4 py-2.5 text-[11px] font-bold tracking-[0.08em] text-[#A5AEC3]">
                {category}
              </div>
              <ul className="divide-y divide-white/[0.06]">
                {items.map((item) => {
                  const isConfirmed = item.status === 'Confirmed';
                  const isReviewed = item.status === 'Reviewed by human';

                  return (
                    <li
                      key={item.id}
                      className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => onChangeStatus(item.id, NEXT_STATUS[item.status])}
                          aria-label={`Change status for ${item.label} (currently ${item.status})`}
                          className={`mt-0.5 inline-flex h-7 w-7 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-md border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer ${
                            isConfirmed
                              ? 'border-[#34D399] bg-[#34D399] text-[#080E1D]'
                              : isReviewed
                              ? 'border-[#8057FF] bg-[#8057FF] text-white'
                              : 'border-white/25 bg-[#080E1D] text-transparent hover:border-[#B8F45A]'
                          }`}
                        >
                          {isConfirmed ? (
                            <Check className="check-pop h-3.5 w-3.5" />
                          ) : isReviewed ? (
                            <UserCheck className="check-pop h-3.5 w-3.5" />
                          ) : (
                            <HelpCircle className="h-3.5 w-3.5 text-[#7A86A0]" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#F5F7FF] break-words">{item.label}</p>
                          {item.note && (
                            <p className="mt-0.5 text-xs text-[#7A86A0] break-words">{item.note}</p>
                          )}
                        </div>
                      </div>

                      <select
                        value={item.status}
                        onChange={(e) => onChangeStatus(item.id, e.target.value as ChecklistStatus)}
                        aria-label={`Status for ${item.label}`}
                        className={`min-h-[42px] sm:min-h-[34px] w-full sm:w-auto rounded-lg border px-2.5 py-1.5 text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer self-start sm:self-center shrink-0 ${
                          isConfirmed
                            ? 'border-[#34D399]/40 bg-[#34D399]/12 text-[#34D399]'
                            : isReviewed
                            ? 'border-[#8057FF]/45 bg-[#8057FF]/15 text-[#C6B3FF]'
                            : 'border-white/[0.1] bg-[#080E1D] text-[#A5AEC3]'
                        }`}
                      >
                        <option value="To be confirmed" className="bg-[#111A2E] text-[#F5F7FF]">
                          To be confirmed
                        </option>
                        <option value="Reviewed by human" className="bg-[#111A2E] text-[#F5F7FF]">
                          Reviewed by human
                        </option>
                        <option value="Confirmed" className="bg-[#111A2E] text-[#F5F7FF]">
                          Confirmed
                        </option>
                      </select>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
