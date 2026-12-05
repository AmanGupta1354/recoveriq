import { GlassCard } from './GlassCard';
import { useCountUp } from '../hooks/useCountUp';

export function StatCard({ label, value, formatter = (v) => Math.round(v), subtitle, icon: Icon, accent = 'teal' }) {
  const animated = useCountUp(value);

  const accentClasses =
    accent === 'amber'
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : accent === 'red'
      ? 'bg-rose-50 text-rose-700 border-rose-200'
      : 'bg-teal-50 text-teal-800 border-teal-200';

  return (
    <GlassCard hover className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-stone-600">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-stone-900 tabular-nums sm:text-3xl">
            {formatter(animated)}
          </p>
          {subtitle && <p className="mt-1.5 text-sm text-stone-600">{subtitle}</p>}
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
