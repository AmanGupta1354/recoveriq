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
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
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
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-teal-400/35 bg-teal-400/15 text-teal-300">
                  <BrainCircuit className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 id="explain-modal-title" className="text-xl font-bold text-white">
                    Case Explainability — {caseItem.id}
                  </h2>
                  <p className="text-sm text-slate-200">
                    {caseItem.city} · {caseItem.dpd} DPD · {formatINR(caseItem.amountDue)} due
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close explainability modal"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-white/15 bg-white/5 p-4">
              <div>
                <p className="text-sm text-slate-200">Priority Score</p>
                <p className="mt-1 text-2xl font-bold text-white">{caseItem.score}/100</p>
              </div>
              <div>
                <p className="text-sm text-slate-200">30-Day Cure Prob.</p>
                <p className="mt-1 text-2xl font-bold text-teal-300">
                  {Math.round(caseItem.cureProb * 100)}%
                </p>
              </div>
              <div className="flex flex-col items-start justify-center">
                <RiskBadge risk={caseItem.risk} tag={caseItem.tag} />
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-base font-semibold text-white">Top Reason Codes (Contribution)</h3>
              <div className="mt-3 space-y-3">
                {caseItem.reasons.map((r) => (
                  <div key={r.label}>
                    <div className="flex items-center justify-between text-sm text-slate-100">
                      <span>{r.label}</span>
                      <span className="font-semibold text-teal-300">{r.contribution}%</span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-teal-400 to-sky-400"
                        style={{ width: `${r.contribution}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-base font-semibold text-white">
                Recommended Channel & Expected-Cost Comparison
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div
                  className={`rounded-2xl border p-4 ${
                    caseItem.recommendedChannel === 'Field'
                      ? 'border-teal-400/60 bg-teal-400/10'
                      : 'border-white/15 bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-base font-semibold text-white">
                      <Truck className="h-4 w-4 text-teal-300" aria-hidden="true" />
                      Field Visit
                    </span>
                    {caseItem.recommendedChannel === 'Field' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-400 px-2.5 py-0.5 text-xs font-bold text-slate-950">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Recommended
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-slate-200">Visit cost: {formatINR(caseItem.fieldCost)}</p>
                  <p className="mt-1 text-lg font-bold text-white">
                    Net EV: {formatINR(caseItem.evField)}
                  </p>
                </div>

                <div
                  className={`rounded-2xl border p-4 ${
                    caseItem.recommendedChannel === 'Digital'
                      ? 'border-teal-400/60 bg-teal-400/10'
                      : 'border-white/15 bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-base font-semibold text-white">
                      <Smartphone className="h-4 w-4 text-teal-300" aria-hidden="true" />
                      Digital Nudge
                    </span>
                    {caseItem.recommendedChannel === 'Digital' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-400 px-2.5 py-0.5 text-xs font-bold text-slate-950">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Recommended
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-slate-200">Msg cost: {formatINR(caseItem.digitalCost)}</p>
                  <p className="mt-1 text-lg font-bold text-white">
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
