import { PauseCircle } from 'lucide-react';

const RISK_STYLES = {
  High: 'border-rose-300 bg-rose-50 text-rose-800',
  Med: 'border-amber-300 bg-amber-50 text-amber-800',
  Low: 'border-teal-300 bg-teal-50 text-teal-800',
};

export function RiskBadge({ risk, tag }) {
  if (tag === 'hardship' || tag === 'dispute') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-900">
        <PauseCircle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        Paused: {tag}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${
        RISK_STYLES[risk] || RISK_STYLES.Med
      }`}
    >
      {risk} Risk
    </span>
  );
}
