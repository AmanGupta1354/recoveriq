import { PauseCircle } from 'lucide-react';

const RISK_STYLES = {
  High: 'border-red-400/40 bg-red-500/20 text-red-100',
  Med: 'border-amber-400/40 bg-amber-500/20 text-amber-100',
  Low: 'border-teal-400/40 bg-teal-500/20 text-teal-100',
};

export function RiskBadge({ risk, tag }) {
  if (tag === 'hardship' || tag === 'dispute') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-amber-500/20 px-3 py-1 text-sm font-semibold text-amber-100">
        <PauseCircle className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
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
