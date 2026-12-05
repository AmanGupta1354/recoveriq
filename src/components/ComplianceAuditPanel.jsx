import { useState } from 'react';
import { Clock, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useRecoverStore } from '../store/useRecoverStore';
import { formatDateTime } from '../utils/formatters';
import { GlassCard } from './GlassCard';

export function ComplianceAuditPanel({ readOnly = false }) {
  const { auditLogs, contactWindow, updateContactWindow, simulateComplianceBlock } =
    useRecoverStore();
  const [startHour, setStartHour] = useState(contactWindow.start);
  const [endHour, setEndHour] = useState(contactWindow.end);

  const blockedExample = auditLogs.find((l) => l.status === 'Blocked');

  const handleSaveWindow = (e) => {
    e.preventDefault();
    updateContactWindow(startHour, endHour);
  };

  return (
    <div className="space-y-6">
      {/* Blocked by Compliance Highlight + Contact Window Settings */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <GlassCard className="border-amber-400/40 bg-amber-500/10 p-6 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/20 text-amber-200">
                <ShieldAlert className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <span className="inline-flex items-center rounded-full border border-amber-400/45 bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-amber-100">
                  Blocked by compliance
                </span>
                <h3 className="mt-2 text-lg font-bold text-white">
                  Runtime Quiet-Hours Policy Gate
                </h3>
                <p className="mt-1 text-base text-slate-100">
                  {blockedExample
                    ? blockedExample.what
                    : 'Outbound message scheduled at 8:15 PM held until 09:00 AM next morning.'}
                </p>
                {blockedExample && (
                  <p className="mt-1.5 text-sm text-amber-200">
                    Case: {blockedExample.caseId} · {formatDateTime(blockedExample.when)} · Hash{' '}
                    {blockedExample.hash}
                  </p>
                )}
              </div>
            </div>

            {!readOnly && (
              <button
                type="button"
                onClick={() => simulateComplianceBlock('CASE-1041')}
                className="btn-secondary shrink-0 text-sm"
              >
                Test 8:15 PM Send
              </button>
            )}
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-teal-300" aria-hidden="true" />
            <h3 className="text-lg font-bold text-white">Contact-Window Settings</h3>
          </div>
          <p className="mt-1 text-sm text-slate-200">
            Permitted outbound call &amp; visit hours (RBI default: 08:00–19:00).
          </p>

          <form onSubmit={handleSaveWindow} className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cw-start" className="block text-sm font-medium text-slate-100">
                  Start
                </label>
                <input
                  id="cw-start"
                  type="time"
                  value={startHour}
                  disabled={readOnly}
                  onChange={(e) => setStartHour(e.target.value)}
                  className="glass-input mt-1 w-full disabled:opacity-60"
                />
              </div>
              <div>
                <label htmlFor="cw-end" className="block text-sm font-medium text-slate-100">
                  End
                </label>
                <input
                  id="cw-end"
                  type="time"
                  value={endHour}
                  disabled={readOnly}
                  onChange={(e) => setEndHour(e.target.value)}
                  className="glass-input mt-1 w-full disabled:opacity-60"
                />
              </div>
            </div>

            {readOnly ? (
              <p className="inline-flex items-center gap-1.5 text-sm text-slate-200">
                <Lock className="h-4 w-4 text-teal-300" aria-hidden="true" />
                Read-only in Executive view
              </p>
            ) : (
              <button type="submit" className="btn-primary w-full">
                Save Policy Window
              </button>
            )}
          </form>
        </GlassCard>
      </div>

      {/* Audit Log Table */}
      <GlassCard className="overflow-hidden p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-teal-300" aria-hidden="true" />
            <h3 className="text-lg font-bold text-white">Tamper-Evident Audit Log</h3>
          </div>
          <span className="text-sm text-slate-200">{auditLogs.length} recorded events</span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/15 text-slate-200">
                <th className="py-3 pr-4 font-semibold">Who</th>
                <th className="py-3 pr-4 font-semibold">What</th>
                <th className="py-3 pr-4 font-semibold">Case</th>
                <th className="py-3 pr-4 font-semibold">When</th>
                <th className="py-3 pr-4 font-semibold">Policy</th>
                <th className="py-3 font-semibold">Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-white/[0.04]">
                  <td className="py-3 pr-4 font-medium text-white">
                    <div>{log.who}</div>
                    <div className="text-xs text-slate-200">{log.role}</div>
                  </td>
                  <td className="max-w-md py-3 pr-4 text-slate-100">{log.what}</td>
                  <td className="py-3 pr-4 font-semibold text-teal-300">{log.caseId}</td>
                  <td className="whitespace-nowrap py-3 pr-4 text-slate-200">
                    {formatDateTime(log.when)}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        log.status === 'Blocked'
                          ? 'border-red-400/50 bg-red-500/20 text-red-100'
                          : 'border-teal-400/40 bg-teal-400/15 text-teal-100'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3 font-mono text-xs text-slate-200">{log.hash}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
