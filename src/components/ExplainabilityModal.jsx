import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, CheckCircle2, Smartphone, Truck, X } from 'lucide-react';
import { formatINR } from '../utils/formatters';
import { RiskBadge } from './RiskBadge';

export function ExplainabilityModal({ caseItem, onClose }) {
  useEffect(() => {
    if (!caseItem) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [caseItem, onClose]);

  return (
    <AnimatePresence>
      {caseItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="explain-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-stone-900/45 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="glass-card-elevated relative z-10 w-full max-w-xl p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-800">
                  <BrainCircuit className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 id="explain-modal-title" className="text-xl font-bold text-stone-900">
                    Case Explainability — {caseItem.id}
                  </h2>
                  <p className="text-sm text-stone-600">
                    {caseItem.city} · {caseItem.dpd} DPD · {formatINR(caseItem.amountDue)} due
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close explainability modal"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-stone-200 bg-[#F8F6F1] p-4">
              <div>
                <p className="text-sm text-stone-600">Priority Score</p>
                <p className="mt-1 text-2xl font-bold text-stone-900 tabular-nums">{caseItem.score}/100</p>
              </div>
              <div>
                <p className="text-sm text-stone-600">30-Day Cure Prob.</p>
                <p className="mt-1 text-2xl font-bold text-teal-800 tabular-nums">
                  {Math.round(caseItem.cureProb * 100)}%
                </p>
              </div>
              <div className="flex flex-col items-start justify-center">
                <RiskBadge risk={caseItem.risk} tag={caseItem.tag} />
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-base font-bold text-stone-900">Top Reason Codes (Contribution)</h3>
              <div className="mt-3 space-y-3">
                {caseItem.reasons.map((r) => (
                  <div key={r.label}>
                    <div className="flex items-center justify-between text-sm text-stone-800">
                      <span>{r.label}</span>
                      <span className="font-semibold text-teal-800 tabular-nums">{r.contribution}%</span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-stone-200">
                      <div
                        className="h-full rounded-full bg-[#0F766E]"
                        style={{ width: `${r.contribution}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-base font-bold text-stone-900">
                Recommended Channel &amp; Expected-Cost Comparison
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div
                  className={`rounded-2xl border p-4 ${
                    caseItem.recommendedChannel === 'Field'
                      ? 'border-teal-600 bg-teal-50/70'
                      : 'border-stone-200 bg-stone-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-base font-semibold text-stone-900">
                      <Truck className="h-4 w-4 text-teal-700" aria-hidden="true" />
                      Field Visit
                    </span>
                    {caseItem.recommendedChannel === 'Field' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#0F766E] px-2.5 py-0.5 text-xs font-bold text-white">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Recommended
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-stone-600">Visit cost: {formatINR(caseItem.fieldCost)}</p>
                  <p className="mt-1 text-lg font-bold text-stone-900 tabular-nums">
                    Net EV: {formatINR(caseItem.evField)}
                  </p>
                </div>

                <div
                  className={`rounded-2xl border p-4 ${
                    caseItem.recommendedChannel === 'Digital'
                      ? 'border-teal-600 bg-teal-50/70'
                      : 'border-stone-200 bg-stone-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-base font-semibold text-stone-900">
                      <Smartphone className="h-4 w-4 text-teal-700" aria-hidden="true" />
                      Digital Nudge
                    </span>
                    {caseItem.recommendedChannel === 'Digital' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#0F766E] px-2.5 py-0.5 text-xs font-bold text-white">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Recommended
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-stone-600">Msg cost: {formatINR(caseItem.digitalCost)}</p>
                  <p className="mt-1 text-lg font-bold text-stone-900 tabular-nums">
                    Net EV: {formatINR(caseItem.evDigital)}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
