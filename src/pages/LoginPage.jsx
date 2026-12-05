import { motion } from 'framer-motion';
import { BarChart3, ShieldCheck, Smartphone, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GlassCard } from '../components/GlassCard';
import { useRecoverStore } from '../store/useRecoverStore';

const ROLES = [
  {
    id: 'agent',
    title: 'Field Agent',
    subtitle: 'Mobile worklist, GPS check-in, voice notes & UPI collection',
    badge: 'Mobile App',
    icon: Smartphone,
    path: '/agent',
  },
  {
    id: 'manager',
    title: 'Manager (L2)',
    subtitle: 'Live KPIs, ageing charts, reassignments, escalations & audit',
    badge: 'Desktop',
    icon: Users,
    path: '/manager',
  },
  {
    id: 'executive',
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
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-lg"
      >
        <GlassCard className="p-7 sm:p-9">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-teal-400/40 bg-teal-400/15 text-teal-300">
              <ShieldCheck className="h-7 w-7" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white">RecoverIQ</h1>
              <p className="text-base font-medium text-teal-300">
                One case. One trail. Full visibility.
              </p>
            </div>
          </div>

          <p className="mt-5 text-base leading-relaxed text-slate-100">
            Choose a role to preview how field actions, compliance gates, and live portfolio
            dashboards stay synchronized on one shared case record.
          </p>

          <div className="mt-6 space-y-3.5" role="group" aria-label="Select role to sign in">
            {ROLES.map((role) => {
              const Icon = role.icon;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleSelect(role)}
                  className="group flex min-h-[72px] w-full items-center gap-4 rounded-2xl border border-white/18 bg-white/[0.06] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-teal-400/60 hover:bg-white/[0.12] active:scale-[0.99]"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-teal-300 transition-colors group-hover:border-teal-400/40 group-hover:bg-teal-400/20">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lg font-bold text-white">{role.title}</span>
                      <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-teal-200">
                        {role.badge}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-slate-200">{role.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <p className="mt-6 text-center text-sm text-slate-200">
            Demo environment · Customer PII masked by default · RBI 08:00–19:00 policy active
          </p>
        </GlassCard>
      </motion.div>
    </div>
  );
}
