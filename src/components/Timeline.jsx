import { CalendarCheck2, CreditCard, MapPin, MessageSquare, PhoneCall, ShieldAlert } from 'lucide-react';
import { formatDateTime } from '../utils/formatters';

const ICON_MAP = {
  visit: { icon: MapPin, color: 'text-teal-300 bg-teal-400/15 border-teal-400/30' },
  call: { icon: PhoneCall, color: 'text-sky-300 bg-sky-400/15 border-sky-400/30' },
  note: { icon: MessageSquare, color: 'text-indigo-200 bg-indigo-400/20 border-indigo-400/30' },
  promise: { icon: CalendarCheck2, color: 'text-amber-200 bg-amber-400/20 border-amber-400/30' },
  payment: { icon: CreditCard, color: 'text-teal-200 bg-teal-400/20 border-teal-400/35' },
  nudge: { icon: ShieldAlert, color: 'text-slate-200 bg-white/10 border-white/20' },
};

export function Timeline({ items = [] }) {
  if (!items.length) {
    return (
      <div className="rounded-2xl border border-white/15 bg-white/5 p-6 text-center text-base text-slate-200">
        No case activity recorded yet.
      </div>
    );
  }

  return (
    <ol className="space-y-3" aria-label="Case activity timeline">
      {items.map((item) => {
        const cfg = ICON_MAP[item.type] || ICON_MAP.note;
        const Icon = cfg.icon;
        return (
          <li
            key={item.id}
            className="flex gap-3.5 rounded-2xl border border-white/12 bg-white/[0.05] p-3.5"
          >
            <div
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${cfg.color}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-base font-semibold text-white">{item.title}</p>
                <span className="text-sm text-slate-200">{formatDateTime(item.at)}</span>
              </div>
              <p className="mt-1 text-base leading-snug text-slate-100">{item.detail}</p>
              {item.actor && (
                <p className="mt-1 text-sm text-teal-200/90">By {item.actor}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
