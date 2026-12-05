import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  BrainCircuit,
  CalendarCheck2,
  LayoutDashboard,
  LogOut,
  MapPin,
  Search,
  ShieldCheck,
  Table2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ComplianceAuditPanel } from '../components/ComplianceAuditPanel';
import { ExplainabilityModal } from '../components/ExplainabilityModal';
import { GlassCard } from '../components/GlassCard';
import { KpiGrid } from '../components/KpiGrid';
import { RiskBadge } from '../components/RiskBadge';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { Timeline } from '../components/Timeline';
import { RECOVERY_TREND_DATA } from '../data/mockData';
import { useRecoverStore } from '../store/useRecoverStore';
import { formatINR, maskName, maskPhone } from '../utils/formatters';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'cases', label: 'Cases & Reassign', icon: Table2 },
  { id: 'promises', label: 'Promises & Team', icon: Users },
  { id: 'compliance', label: 'Compliance & Audit', icon: ShieldCheck },
];

const CHART_TOOLTIP_STYLE = {
  backgroundColor: 'rgba(15, 23, 42, 0.94)',
  border: '1px solid rgba(255,255,255,0.2)',
  borderRadius: '12px',
  color: '#f8fafc',
};

export function ManagerDashboard() {
  const navigate = useNavigate();
  const {
    cases,
    agents,
    loading,
    reassignCase,
    escalateBrokenPromise,
    logout,
  } = useRecoverStore();

  const [section, setSection] = useState('overview');
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [promiseTab, setPromiseTab] = useState('broken');
  const [explainCase, setExplainCase] = useState(null);
  const [reassignTarget, setReassignTarget] = useState(null);

  const ageingData = useMemo(() => {
    const buckets = { '0–30': 0, '31–60': 0, '61–90': 0, '90+': 0 };
    cases.forEach((c) => {
      if (c.dpd <= 30) buckets['0–30'] += 1;
      else if (c.dpd <= 60) buckets['31–60'] += 1;
      else if (c.dpd <= 90) buckets['61–90'] += 1;
      else buckets['90+'] += 1;
    });
    return Object.entries(buckets).map(([bucket, count]) => ({ bucket, count }));
  }, [cases]);

  const channelData = useMemo(() => {
    const field = cases.filter((c) => c.recommendedChannel === 'Field').length;
    const digital = cases.length - field;
    return [
      { name: 'Field Visit', value: field, color: '#2DD4BF' },
      { name: 'Digital Nudge', value: digital, color: '#60A5FA' },
    ];
  }, [cases]);

  const filteredCases = useMemo(() => {
    return cases
      .filter((c) => {
        if (cityFilter !== 'All' && c.city !== cityFilter) return false;
        if (riskFilter === 'Paused') return c.tag === 'hardship' || c.tag === 'dispute';
        if (riskFilter !== 'All' && c.risk !== riskFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            c.id.toLowerCase().includes(q) ||
            c.city.toLowerCase().includes(q) ||
            c.pinCode.includes(q) ||
            maskName(c.name).toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => b.score - a.score);
  }, [cases, cityFilter, riskFilter, search]);

  const leaderboard = useMemo(() => {
    return agents
      .map((ag) => {
        const assigned = cases.filter((c) => c.assignedAgentId === ag.id);
        const paid = assigned.filter((c) => c.paymentStatus === 'Paid');
        const recoveredToday = paid.reduce((s, c) => s + c.emiAmount, 0);
        const visitsLogged = assigned.reduce(
          (s, c) => s + c.timeline.filter((t) => t.type === 'visit').length,
          0
        );
        return {
          ...ag,
          assignedCount: assigned.length,
          curesCount: ag.baseCures + paid.length,
          totalRecovered: ag.baseRecovered + recoveredToday,
          visitsTotal: ag.baseVisits + visitsLogged,
        };
      })
      .sort((a, b) => b.totalRecovered - a.totalRecovered);
  }, [agents, cases]);

  const liveFieldActivity = useMemo(() => {
    return cases
      .flatMap((c) => c.timeline.map((t) => ({ ...t, title: `${c.id} · ${t.title}` })))
      .sort((a, b) => new Date(b.at) - new Date(a.at))
      .slice(0, 7);
  }, [cases]);

  const promisesByStatus = useMemo(() => {
    return {
      kept: cases.filter((c) => c.promise?.status === 'kept'),
      due_today: cases.filter((c) => c.promise?.status === 'due_today'),
      broken: cases.filter((c) => c.promise?.status === 'broken'),
    };
  }, [cases]);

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
              RecoverIQ · L2 Manager
            </p>
            <h1 className="mt-0.5 text-2xl font-extrabold text-white">Operations</h1>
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

        <nav className="mt-5 flex gap-2 overflow-x-auto lg:flex-col" aria-label="Manager sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex min-h-[46px] shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-left text-base font-semibold transition-all ${
                  active
                    ? 'bg-teal-400 text-slate-950'
                    : 'text-slate-100 hover:bg-white/10'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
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
            <LogOut className="h-4 w-4" aria-hidden="true" />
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
          {section === 'overview' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Portfolio &amp; Field Overview</h2>
                  <p className="text-base text-slate-200">
                    Real-time recovery metrics across Mumbai, Pune, and Nagpur
                  </p>
                </div>
              </div>

              <KpiGrid />

              {/* Charts Row */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <GlassCard className="p-5">
                  <h3 className="text-lg font-bold text-white">Ageing Buckets (Cases)</h3>
                  <div className="mt-4 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={ageingData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis dataKey="bucket" stroke="#CBD5E1" fontSize={13} />
                        <YAxis stroke="#CBD5E1" fontSize={13} allowDecimals={false} />
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        <Bar dataKey="count" fill="#2DD4BF" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </GlassCard>

                <GlassCard className="p-5">
                  <h3 className="text-lg font-bold text-white">Recovery Trend (₹ Lakhs)</h3>
                  <div className="mt-4 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={RECOVERY_TREND_DATA}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis dataKey="week" stroke="#CBD5E1" fontSize={13} />
                        <YAxis stroke="#CBD5E1" fontSize={13} />
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        <Line
                          type="monotone"
                          dataKey="recovered"
                          name="Recovered (₹L)"
                          stroke="#2DD4BF"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="target"
                          name="Target (₹L)"
                          stroke="#F59E0B"
                          strokeWidth={2}
                          strokeDasharray="5 5"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </GlassCard>

                <GlassCard className="p-5">
                  <h3 className="text-lg font-bold text-white">Channel Split (Field vs Digital)</h3>
                  <div className="mt-4 h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={channelData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={52}
                          outerRadius={80}
                          paddingAngle={4}
                        >
                          {channelData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 flex justify-center gap-6 text-sm text-slate-100">
                    {channelData.map((d) => (
                      <span key={d.name} className="inline-flex items-center gap-2">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: d.color }}
                        />
                        {d.name}: <strong>{d.value}</strong>
                      </span>
                    ))}
                  </div>
                </GlassCard>
              </div>

              {/* Leaderboard + Live Field Activity */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <GlassCard className="p-6">
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-teal-300" aria-hidden="true" />
                    <h3 className="text-lg font-bold text-white">Agent Leaderboard (Computed)</h3>
                  </div>
                  <div className="mt-4 space-y-3">
                    {leaderboard.map((ag, idx) => (
                      <div
                        key={ag.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.05] p-3.5"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-400/20 text-sm font-bold text-teal-200">
                            #{idx + 1}
                          </span>
                          <div>
                            <p className="font-semibold text-white">{ag.name}</p>
                            <p className="text-sm text-slate-200">
                              {ag.city} · {ag.assignedCount}/{ag.capacity} cases · {ag.visitsTotal} visits
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-teal-300">{formatINR(ag.totalRecovered)}</p>
                          <p className="text-sm text-slate-200">{ag.curesCount} cures</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                <GlassCard className="p-6">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-teal-300" aria-hidden="true" />
                    <h3 className="text-lg font-bold text-white">Live Field Activity</h3>
                  </div>
                  <div className="mt-4">
                    <Timeline items={liveFieldActivity} />
                  </div>
                </GlassCard>
              </div>
            </>
          )}

          {section === 'cases' && (
            <GlassCard className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Prioritized Cases</h2>
                  <p className="text-sm text-slate-200">
                    PII is masked in Manager view. Use Reassign to balance agent workload.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-300" />
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search case, city, pin..."
                      className="glass-input pl-9"
                      aria-label="Search cases"
                    />
                  </div>
                  <select
                    value={cityFilter}
                    onChange={(e) => setCityFilter(e.target.value)}
                    className="glass-input"
                    aria-label="Filter by city"
                  >
                    <option value="All" className="bg-slate-900">All Cities</option>
                    <option value="Mumbai" className="bg-slate-900">Mumbai</option>
                    <option value="Pune" className="bg-slate-900">Pune</option>
                    <option value="Nagpur" className="bg-slate-900">Nagpur</option>
                  </select>
                  <select
                    value={riskFilter}
                    onChange={(e) => setRiskFilter(e.target.value)}
                    className="glass-input"
                    aria-label="Filter by risk"
                  >
                    <option value="All" className="bg-slate-900">All Risk</option>
                    <option value="High" className="bg-slate-900">High Risk</option>
                    <option value="Med" className="bg-slate-900">Med Risk</option>
                    <option value="Low" className="bg-slate-900">Low Risk</option>
                    <option value="Paused" className="bg-slate-900">Paused (Hardship/Dispute)</option>
                  </select>
                </div>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[880px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/15 text-slate-200">
                      <th className="py-3 pr-3 font-semibold">Case / Borrower</th>
                      <th className="py-3 pr-3 font-semibold">City · Pin</th>
                      <th className="py-3 pr-3 font-semibold">Amount Due</th>
                      <th className="py-3 pr-3 font-semibold">DPD</th>
                      <th className="py-3 pr-3 font-semibold">Risk / Status</th>
                      <th className="py-3 pr-3 font-semibold">Assigned Agent</th>
                      <th className="py-3 pr-3 font-semibold">Payment</th>
                      <th className="py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredCases.map((c) => {
                      const agent = agents.find((a) => a.id === c.assignedAgentId);
                      return (
                        <tr key={c.id} className="hover:bg-white/[0.04]">
                          <td className="py-3.5 pr-3">
                            <div className="font-bold text-white">{c.id}</div>
                            <div className="text-slate-200">
                              {maskName(c.name)} · {maskPhone(c.phone)}
                            </div>
                          </td>
                          <td className="py-3.5 pr-3 text-slate-100">
                            {c.city} ({c.pinCode})
                          </td>
                          <td className="py-3.5 pr-3 font-semibold text-white">
                            {formatINR(c.amountDue)}
                          </td>
                          <td className="py-3.5 pr-3 font-semibold text-amber-200">{c.dpd}d</td>
                          <td className="py-3.5 pr-3">
                            <RiskBadge risk={c.risk} tag={c.tag} />
                          </td>
                          <td className="py-3.5 pr-3 text-slate-100">{agent?.name || 'Unassigned'}</td>
                          <td className="py-3.5 pr-3">
                            <span
                              className={`font-semibold ${
                                c.paymentStatus === 'Paid'
                                  ? 'text-teal-300'
                                  : c.paymentStatus === 'Pending'
                                  ? 'text-amber-300'
                                  : 'text-slate-200'
                              }`}
                            >
                              {c.paymentStatus}
                            </span>
                          </td>
                          <td className="py-3.5 text-right">
                            <div className="inline-flex gap-2">
                              <button
                                type="button"
                                onClick={() => setExplainCase(c)}
                                className="btn-secondary min-h-[38px] px-3 py-1.5 text-xs"
                              >
                                <BrainCircuit className="h-4 w-4 text-teal-300" />
                                Why?
                              </button>
                              <button
                                type="button"
                                onClick={() => setReassignTarget(c)}
                                className="btn-secondary min-h-[38px] px-3 py-1.5 text-xs"
                              >
                                <UserCheck className="h-4 w-4 text-teal-300" />
                                Reassign
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          )}

          {section === 'promises' && (
            <div className="space-y-6">
              <GlassCard className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <CalendarCheck2 className="h-6 w-6 text-teal-300" aria-hidden="true" />
                    <h2 className="text-2xl font-bold text-white">Promises Tracker</h2>
                  </div>

                  <div className="flex gap-2">
                    {[
                      { id: 'broken', label: `Broken (${promisesByStatus.broken.length})` },
                      { id: 'due_today', label: `Due Today (${promisesByStatus.due_today.length})` },
                      { id: 'kept', label: `Kept (${promisesByStatus.kept.length})` },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setPromiseTab(t.id)}
                        className={`min-h-[42px] rounded-xl border px-4 py-2 text-sm font-semibold ${
                          promiseTab === t.id
                            ? 'border-teal-400 bg-teal-400 text-slate-950'
                            : 'border-white/18 bg-white/8 text-slate-100 hover:bg-white/15'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {promisesByStatus[promiseTab].map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/[0.06] p-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-teal-300">
                          {c.id} · {c.city}
                        </p>
                        <p className="text-lg font-bold text-white">{maskName(c.name)}</p>
                        <p className="text-sm text-slate-200">
                          Promised {formatINR(c.promise.amount)} for {c.promise.date}
                        </p>
                      </div>

                      {promiseTab === 'broken' && (
                        <button
                          type="button"
                          disabled={c.escalated}
                          onClick={() => escalateBrokenPromise(c.id)}
                          className="btn-danger shrink-0 text-sm disabled:opacity-50"
                        >
                          <AlertTriangle className="h-4 w-4" />
                          {c.escalated ? 'Escalated' : 'Escalate'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          )}

          {section === 'compliance' && <ComplianceAuditPanel readOnly={false} />}
        </motion.div>
      </main>

      {/* Reassign Modal */}
      {reassignTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reassign-title"
        >
          <div
            onClick={() => setReassignTarget(null)}
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
          />
          <div className="glass-card-elevated relative z-10 w-full max-w-md p-6">
            <div className="flex items-center justify-between">
              <h3 id="reassign-title" className="text-xl font-bold text-white">
                Reassign {reassignTarget.id}
              </h3>
              <button
                type="button"
                onClick={() => setReassignTarget(null)}
                aria-label="Close reassign modal"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-slate-200 hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-sm text-slate-200">
              Select a field agent below. Current workload is shown per agent.
            </p>
            <div className="mt-4 space-y-2.5">
              {leaderboard.map((ag) => (
                <button
                  key={ag.id}
                  type="button"
                  onClick={() => {
                    reassignCase(reassignTarget.id, ag.id);
                    setReassignTarget(null);
                  }}
                  className={`flex min-h-[54px] w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                    reassignTarget.assignedAgentId === ag.id
                      ? 'border-teal-400 bg-teal-400/15'
                      : 'border-white/15 bg-white/5 hover:bg-white/15'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-white">{ag.name}</p>
                    <p className="text-xs text-slate-200">{ag.city}</p>
                  </div>
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-teal-200">
                    {ag.assignedCount} / {ag.capacity} cases
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <ExplainabilityModal caseItem={explainCase} onClose={() => setExplainCase(null)} />
    </div>
  );
}
