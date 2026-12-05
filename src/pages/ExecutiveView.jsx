import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Globe2, Lock, LogOut, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ComplianceAuditPanel } from '../components/ComplianceAuditPanel';
import { GlassCard } from '../components/GlassCard';
import { KpiGrid } from '../components/KpiGrid';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { useRecoverStore } from '../store/useRecoverStore';
import { formatINR } from '../utils/formatters';

export function ExecutiveView() {
  const navigate = useNavigate();
  const { cases, loading, logout } = useRecoverStore();
  const [section, setSection] = useState('portfolio'); // 'portfolio' | 'compliance'

  const citySentiment = useMemo(() => {
    const cities = ['Mumbai', 'Pune', 'Nagpur'];
    return cities.map((city) => {
      const subset = cases.filter((c) => c.city === city);
      const positive = subset.filter((c) => c.sentiment === 'Positive').length;
      const neutral = subset.filter((c) => c.sentiment === 'Neutral').length;
      const negative = subset.filter((c) => c.sentiment === 'Negative').length;
      const outstanding = subset.reduce((s, c) => s + c.amountDue, 0);
      return {
        city,
        n: subset.length,
        positive,
        neutral,
        negative,
        outstanding,
      };
    });
  }, [cases]);

  const pausedCount = useMemo(
    () => cases.filter((c) => c.tag === 'hardship' || c.tag === 'dispute').length,
    [cases]
  );

  if (loading) {
    return (
      <div className="relative z-10 min-h-screen">
        <SkeletonLoader layout="desktop" />
      </div>
    );
  }

  return (
    <div className="relative z-10 flex min-h-screen flex-col lg:flex-row">
      {/* Left Sidebar */}
      <aside className="w-full shrink-0 border-b border-white/15 bg-slate-950/75 p-5 backdrop-blur-xl lg:w-64 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between lg:block">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
              RecoverIQ · Executive
            </p>
            <h1 className="mt-0.5 text-2xl font-extrabold text-white">Portfolio</h1>
            <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-slate-200">
              <Lock className="h-3 w-3 text-teal-300" /> Read-only view
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="btn-secondary lg:hidden"
          >
            <LogOut className="h-4 w-4" />
            Switch
          </button>
        </div>

        <nav className="mt-5 flex gap-2 overflow-x-auto lg:flex-col" aria-label="Executive sections">
          <button
            type="button"
            onClick={() => setSection('portfolio')}
            className={`flex min-h-[46px] shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-left text-base font-semibold transition-all ${
              section === 'portfolio' ? 'bg-teal-400 text-slate-950' : 'text-slate-100 hover:bg-white/10'
            }`}
          >
            <BarChart3 className="h-5 w-5" />
            Portfolio &amp; Sentiment
          </button>
          <button
            type="button"
            onClick={() => setSection('compliance')}
            className={`flex min-h-[46px] shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-left text-base font-semibold transition-all ${
              section === 'compliance' ? 'bg-teal-400 text-slate-950' : 'text-slate-100 hover:bg-white/10'
            }`}
          >
            <ShieldCheck className="h-5 w-5" />
            Compliance &amp; Audit
          </button>
        </nav>

        <div className="mt-8 hidden lg:block">
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="btn-secondary w-full"
          >
            <LogOut className="h-4 w-4" />
            Switch Role
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8">
        <motion.div
          key={section}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="mx-auto max-w-7xl space-y-6"
        >
          {section === 'portfolio' ? (
            <>
              <div>
                <h2 className="text-2xl font-bold text-white">Executive Portfolio Summary</h2>
                <p className="text-base text-slate-200">
                  Maharashtra regional performance, borrower sentiment &amp; fair-practice posture
                </p>
              </div>

              <KpiGrid />

              {/* City Sentiment Heatmap Tiles */}
              <GlassCard className="p-6">
                <div className="flex items-center gap-2.5">
                  <Globe2 className="h-5 w-5 text-teal-300" aria-hidden="true" />
                  <h3 className="text-lg font-bold text-white">
                    City / State Sentiment View (Maharashtra)
                  </h3>
                </div>
                <p className="mt-1 text-sm text-slate-200">
                  Aggregated from multilingual field notes with sample size (n) per region.
                </p>

                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {citySentiment.map((c) => (
                    <div
                      key={c.city}
                      className="rounded-2xl border border-white/18 bg-white/[0.06] p-5"
                    >
                      <div className="flex items-baseline justify-between">
                        <h4 className="text-xl font-bold text-white">{c.city}</h4>
                        <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-teal-200">
                          n={c.n}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-200">
                        Outstanding: {formatINR(c.outstanding)}
                      </p>

                      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-xl border border-teal-400/35 bg-teal-400/15 p-2.5">
                          <p className="text-xs font-medium text-teal-100">Positive</p>
                          <p className="mt-0.5 text-lg font-bold text-white">{c.positive}</p>
                        </div>
                        <div className="rounded-xl border border-amber-400/35 bg-amber-400/15 p-2.5">
                          <p className="text-xs font-medium text-amber-100">Neutral</p>
                          <p className="mt-0.5 text-lg font-bold text-white">{c.neutral}</p>
                        </div>
                        <div className="rounded-xl border border-red-400/35 bg-red-500/15 p-2.5">
                          <p className="text-xs font-medium text-red-100">Negative</p>
                          <p className="mt-0.5 text-lg font-bold text-white">{c.negative}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>

              {/* Sentiment Bar + Portfolio Summary */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <GlassCard className="p-6 lg:col-span-2">
                  <h3 className="text-lg font-bold text-white">Regional Sentiment Breakdown</h3>
                  <div className="mt-4 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={citySentiment}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis dataKey="city" stroke="#CBD5E1" fontSize={13} />
                        <YAxis stroke="#CBD5E1" fontSize={13} allowDecimals={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'rgba(15, 23, 42, 0.94)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            borderRadius: '12px',
                            color: '#f8fafc',
                          }}
                        />
                        <Bar dataKey="positive" name="Positive" stackId="s" fill="#2DD4BF" />
                        <Bar dataKey="neutral" name="Neutral" stackId="s" fill="#F59E0B" />
                        <Bar dataKey="negative" name="Negative" stackId="s" fill="#F87171" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </GlassCard>

                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold text-white">Portfolio Summary</h3>
                  <div className="mt-4 space-y-3 text-base">
                    <div className="flex justify-between rounded-xl border border-white/12 bg-white/5 p-3">
                      <span className="text-slate-200">Total Accounts</span>
                      <span className="font-bold text-white">{cases.length}</span>
                    </div>
                    <div className="flex justify-between rounded-xl border border-white/12 bg-white/5 p-3">
                      <span className="text-slate-200">Digital-First Cures</span>
                      <span className="font-bold text-teal-300">
                        {cases.filter((c) => c.recommendedChannel === 'Digital').length}
                      </span>
                    </div>
                    <div className="flex justify-between rounded-xl border border-white/12 bg-white/5 p-3">
                      <span className="text-slate-200">Paused (Hardship / Dispute)</span>
                      <span className="font-bold text-amber-200">{pausedCount}</span>
                    </div>
                    <div className="flex justify-between rounded-xl border border-white/12 bg-white/5 p-3">
                      <span className="text-slate-200">90+ DPD NPA Accounts</span>
                      <span className="font-bold text-red-300">
                        {cases.filter((c) => c.dpd >= 90).length}
                      </span>
                    </div>
                  </div>
                </GlassCard>
              </div>
            </>
          ) : (
            <ComplianceAuditPanel readOnly />
          )}
        </motion.div>
      </main>
    </div>
  );
}
