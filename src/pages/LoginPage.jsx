import { motion } from 'framer-motion';
import { ArrowUpRight, BarChart3, ShieldCheck, Smartphone, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GlassCard } from '../components/GlassCard';
import { useRecoverStore } from '../store/useRecoverStore';

const ROLES = [
  {
    id: 'agent',
    index: '01',
    title: 'Field Agent',
    subtitle: 'Mobile worklist, GPS check-in, voice notes & UPI collection',
    badge: 'Mobile App',
    icon: Smartphone,
    path: '/agent',
  },
  {
    id: 'manager',
    index: '02',
    title: 'Manager (L2)',
    subtitle: 'Live KPIs, ageing charts, reassignments, escalations & audit',
    badge: 'Desktop',
    icon: Users,
    path: '/manager',
  },
  {
    id: 'executive',
    index: '03',
    title: 'Executive',
    subtitle: 'Portfolio health, city sentiment heatmap & compliance overview',
    badge: 'Read-only',
    icon: BarChart3,
    path: '/executive',
  },
];

export function LoginPage() {
  const loginAs = useRecoverStore((s) => s.loginAs);
  const navigate = useNavigate();

  const handleSelect = (role) => {
    loginAs(role.id);
    navigate(role.path);
  };

  return (
    <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-xl"
      >
        <GlassCard className="p-7 sm:p-10">
          <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-6">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F766E] text-white shadow-sm">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-display text-4xl font-normal tracking-tight text-stone-900">
                  RecoverIQ
                </h1>
                <p className="text-sm font-semibold text-teal-800">
                  One case. One trail. Full visibility.
                </p>
              </div>
            </div>
            <span className="hidden rounded-full border border-stone-200 bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700 sm:inline-block">
              Sahyadri Finance
            </span>
          </div>

          <p className="mt-5 text-base leading-relaxed text-stone-700">
            Select a workspace to see how field visits, compliance rules, and portfolio analytics
            update the same underlying case record.
          </p>

          <div className="mt-6 space-y-3" role="group" aria-label="Select role to sign in">
            {ROLES.map((role) => {
              const Icon = role.icon;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleSelect(role)}
                  className="group flex min-h-[76px] w-full items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#0F766E] hover:shadow-md active:scale-[0.99]"
                >
                  <span className="font-mono text-xs font-semibold text-stone-400 group-hover:text-teal-700">
                    {role.index}
                  </span>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-700 transition-colors group-hover:border-teal-200 group-hover:bg-teal-50 group-hover:text-teal-800">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-stone-900">{role.title}</span>
                      <span className="rounded-full border border-stone-200 bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-700">
                        {role.badge}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-stone-600">{role.subtitle}</p>
                  </div>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-700" />
                </button>
              );
            })}
          </div>

          <p className="mt-6 text-center text-sm text-stone-500">
            Demo environment · Customer PII masked by default · RBI 08:00–19:00 policy active
          </p>
        </GlassCard>
      </motion.div>
    </div>
  );
}
