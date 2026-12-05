import { GlassCard } from './GlassCard';
import { useCountUp } from '../hooks/useCountUp';

export function StatCard({ label, value, formatter = (v) => Math.round(v), subtitle, icon: Icon, accent = 'teal' }) {
  const animated = useCountUp(value);

  const accentClasses =
    accent === 'amber'
      ? 'bg-amber-400/15 text-amber-300 border-amber-400/30'
      : accent === 'red'
      ? 'bg-red-400/15 text-red-300 border-red-400/30'
      : 'bg-teal-400/15 text-teal-300 border-teal-400/30';

  return (
    <GlassCard hover className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-200">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {formatter(animated)}
          </p>
          {subtitle && <p className="mt-1.5 text-sm text-slate-200">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${accentClasses}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>
    </GlassCard>
  );
}
