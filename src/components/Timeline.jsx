import { CalendarCheck2, CreditCard, MapPin, MessageSquare, PhoneCall, ShieldAlert } from 'lucide-react';
import { formatDateTime } from '../utils/formatters';

const ICON_MAP = {
  visit: { icon: MapPin, color: 'text-teal-800 bg-teal-50 border-teal-200' },
  call: { icon: PhoneCall, color: 'text-sky-800 bg-sky-50 border-sky-200' },
  note: { icon: MessageSquare, color: 'text-indigo-800 bg-indigo-50 border-indigo-200' },
  promise: { icon: CalendarCheck2, color: 'text-amber-800 bg-amber-50 border-amber-200' },
  payment: { icon: CreditCard, color: 'text-emerald-800 bg-emerald-50 border-emerald-200' },
  nudge: { icon: ShieldAlert, color: 'text-stone-700 bg-stone-100 border-stone-200' },
};

export function Timeline({ items = [] }) {
  if (!items.length) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-stone-50 p-6 text-center text-base text-stone-600">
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
            className="flex gap-3.5 rounded-2xl border border-stone-200/90 bg-white/80 p-3.5"
          >
            <div
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${cfg.color}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-base font-semibold text-stone-900">{item.title}</p>
                <span className="text-sm text-stone-500">{formatDateTime(item.at)}</span>
              </div>
              <p className="mt-1 text-base leading-snug text-stone-700">{item.detail}</p>
              {item.actor && (
                <p className="mt-1 text-sm font-medium text-teal-800">By {item.actor}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
