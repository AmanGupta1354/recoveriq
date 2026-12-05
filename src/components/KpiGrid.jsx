import { useMemo } from 'react';
import { CalendarCheck2, Coins, IndianRupee, TrendingUp, Wallet } from 'lucide-react';
import { useRecoverStore } from '../store/useRecoverStore';
import { formatINR } from '../utils/formatters';
import { StatCard } from './StatCard';

export function KpiGrid() {
  const cases = useRecoverStore((s) => s.cases);

  const metrics = useMemo(() => {
    const outstanding = cases.reduce((sum, c) => sum + c.amountDue, 0);
    const paidCases = cases.filter((c) => c.paymentStatus === 'Paid');
    const recoveredFromCases = paidCases.reduce((sum, c) => sum + c.emiAmount, 0);
    const totalRecovered = 432000 + recoveredFromCases;
    const recoveryRate = (totalRecovered / (outstanding + totalRecovered)) * 100;

    const fieldCount = cases.filter((c) => c.recommendedChannel === 'Field').length;
    const digitalCount = cases.length - fieldCount;
    const totalCost = fieldCount * 600 + digitalCount * 25;
    const costPerRecovery = Math.round(totalCost / Math.max(1, paidCases.length + 12));

    const promises = cases.filter((c) => c.promise);
    const keptOrOpen = promises.filter((c) => c.promise.status === 'kept').length;
    const resolvedPromises = promises.filter(
      (c) => c.promise.status === 'kept' || c.promise.status === 'broken'
    ).length;
    const promiseKeepRate =
      resolvedPromises > 0 ? Math.round((keptOrOpen / resolvedPromises) * 100) : 0;

    return {
      outstanding,
      totalRecovered,
      recoveryRate,
      costPerRecovery,
      promiseKeepRate,
      paidCount: paidCases.length,
    };
  }, [cases]);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <StatCard
        label="Total Outstanding"
        value={metrics.outstanding}
        formatter={(v) => formatINR(Math.round(v))}
        subtitle={`${cases.filter((c) => c.status !== 'Recovered').length} active accounts`}
        icon={Wallet}
        accent="amber"
      />
      <StatCard
        label="Recovered (MTD)"
        value={metrics.totalRecovered}
        formatter={(v) => formatINR(Math.round(v))}
        subtitle={`${metrics.paidCount} verified gateway cures`}
        icon={IndianRupee}
        accent="teal"
      />
      <StatCard
        label="Recovery Rate"
        value={metrics.recoveryRate}
        formatter={(v) => `${v.toFixed(1)}%`}
        subtitle="Portfolio cure ratio"
        icon={TrendingUp}
        accent="teal"
      />
      <StatCard
        label="Cost per Recovery"
        value={metrics.costPerRecovery}
        formatter={(v) => formatINR(Math.round(v))}
        subtitle="EV-routed field + digital"
        icon={Coins}
        accent="teal"
      />
      <StatCard
        label="Promise-Keep Rate"
        value={metrics.promiseKeepRate}
        formatter={(v) => `${Math.round(v)}%`}
        subtitle="Verified kept vs broken"
        icon={CalendarCheck2}
        accent={metrics.promiseKeepRate < 50 ? 'amber' : 'teal'}
      />
    </div>
  );
}
