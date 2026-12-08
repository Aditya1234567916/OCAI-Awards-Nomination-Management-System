import { CheckCircle2, Clock, Trophy, Users, XCircle } from 'lucide-react';
import { AdminDashboardData, Nomination } from '../../types';
import { StatusBadge } from '../StatusBadge';

export function AdminOverviewTab({
  data,
  onInspectNomination,
  onSwitchTab,
}: {
  data: AdminDashboardData;
  onInspectNomination: (nom: Nomination) => void;
  onSwitchTab: (tab: 'overview' | 'nominations' | 'awards' | 'users') => void;
}) {
  const { stats, categoryBreakdown, recentNominations } = data;
  const total = Math.max(1, stats.totalNominations);
  const accPct = (stats.acceptedNominations / total) * 100;
  const penPct = (stats.pendingNominations / total) * 100;
  const rejPct = (stats.rejectedNominations / total) * 100;

  const kpis = [
    {
      label: 'Registered Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'text-[#4A153B] dark:text-[#E6B951]',
      action: () => onSwitchTab('users'),
    },
    {
      label: 'Total Nominations',
      value: stats.totalNominations,
      icon: Trophy,
      color: 'text-[#C89B3C]',
      action: () => onSwitchTab('nominations'),
    },
    {
      label: 'Pending Review',
      value: stats.pendingNominations,
      icon: Clock,
      color: 'text-amber-500',
      action: () => onSwitchTab('nominations'),
    },
    {
      label: 'Accepted',
      value: stats.acceptedNominations,
      icon: CheckCircle2,
      color: 'text-emerald-500',
      action: () => onSwitchTab('nominations'),
    },
    {
      label: 'Rejected',
      value: stats.rejectedNominations,
      icon: XCircle,
      color: 'text-rose-500',
      action: () => onSwitchTab('nominations'),
    },
  ];

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const accLen = (accPct / 100) * circumference;
  const penLen = (penPct / 100) * circumference;
  const rejLen = (rejPct / 100) * circumference;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* 5 KPI Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={kpi.action}
            className="gala-surface rounded-3xl p-5 text-left hover:border-[#C89B3C]/60 transition cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[var(--text-muted)]">{kpi.label}</span>
              <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
            </div>
            <p className="font-mono-id text-3xl font-bold">{kpi.value}</p>
          </button>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Donut Status Breakdown */}
        <div className="lg:col-span-5 gala-surface rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-2xl font-bold">Status Distribution</h3>
            <p className="text-xs text-[var(--text-muted)]">
              Live ratio of Accepted, Pending &amp; Rejected entries
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 my-6">
            <div className="relative w-40 h-40 shrink-0">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="var(--bg-secondary)"
                  strokeWidth="16"
                />
                {stats.totalNominations > 0 && (
                  <>
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="16"
                      strokeDasharray={`${accLen} ${circumference}`}
                      strokeDashoffset={0}
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="16"
                      strokeDasharray={`${penLen} ${circumference}`}
                      strokeDashoffset={-accLen}
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="#F43F5E"
                      strokeWidth="16"
                      strokeDasharray={`${rejLen} ${circumference}`}
                      strokeDashoffset={-(accLen + penLen)}
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono-id text-2xl font-bold">{stats.totalNominations}</span>
                <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Total
                </span>
              </div>
            </div>

            <div className="space-y-3 flex-1 w-full text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-medium">
                  <span className="w-3 h-3 rounded-full bg-emerald-500" />
                  Accepted
                </span>
                <span className="font-mono-id font-bold">
                  {stats.acceptedNominations} ({Math.round(accPct)}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-medium">
                  <span className="w-3 h-3 rounded-full bg-amber-500" />
                  Pending
                </span>
                <span className="font-mono-id font-bold">
                  {stats.pendingNominations} ({Math.round(penPct)}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-medium">
                  <span className="w-3 h-3 rounded-full bg-rose-500" />
                  Rejected
                </span>
                <span className="font-mono-id font-bold">
                  {stats.rejectedNominations} ({Math.round(rejPct)}%)
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Active Award Categories</span>
            <span className="font-mono-id font-bold text-[var(--text-primary)]">
              {stats.activeAwards} / {stats.totalAwards}
            </span>
          </div>
        </div>

        {/* Category Breakdown Bar Chart */}
        <div className="lg:col-span-7 gala-surface rounded-3xl p-6 space-y-5">
          <div>
            <h3 className="font-display text-2xl font-bold">Nominations by Category</h3>
            <p className="text-xs text-[var(--text-muted)]">
              Volume &amp; status breakdown across OCAI Awards 2026 tracks
            </p>
          </div>

          {categoryBreakdown.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-8 text-center">
              No category nominations recorded yet.
            </p>
          ) : (
            <div className="space-y-4">
              {categoryBreakdown.map((cat) => {
                const maxBar = Math.max(...categoryBreakdown.map((c) => c.total), 1);
                const widthPct = (cat.total / maxBar) * 100;
                return (
                  <div key={cat.awardId} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold truncate pr-4">{cat.title}</span>
                      <span className="font-mono-id text-[var(--text-muted)] shrink-0">
                        {cat.total} ({cat.accepted}A / {cat.pending}P / {cat.rejected}R)
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500 flex overflow-hidden"
                        style={{ width: `${widthPct}%` }}
                      >
                        {cat.accepted > 0 && (
                          <div
                            className="bg-emerald-500 h-full"
                            style={{ width: `${(cat.accepted / cat.total) * 100}%` }}
                          />
                        )}
                        {cat.pending > 0 && (
                          <div
                            className="bg-amber-500 h-full"
                            style={{ width: `${(cat.pending / cat.total) * 100}%` }}
                          />
                        )}
                        {cat.rejected > 0 && (
                          <div
                            className="bg-rose-500 h-full"
                            style={{ width: `${(cat.rejected / cat.total) * 100}%` }}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Nominations */}
      <div className="gala-surface rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-2xl font-bold">Latest Submissions</h3>
            <p className="text-xs text-[var(--text-muted)]">
              Click any record to inspect full nominee dossier &amp; update decision
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSwitchTab('nominations')}
            className="text-xs font-semibold text-[#4A153B] dark:text-[#E6B951] hover:underline cursor-pointer"
          >
            Manage All
          </button>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {recentNominations.map((nom) => (
            <button
              key={nom._id}
              type="button"
              onClick={() => onInspectNomination(nom)}
              className="w-full py-3.5 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-[var(--gold-soft)]/50 rounded-xl transition cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-id text-xs font-bold text-[#9E731D] dark:text-[#E6B951]">
                    {nom.nominationId}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    • {nom.awardCategory?.title}
                  </span>
                </div>
                <p className="text-sm font-bold mt-0.5">
                  {nom.nomineeName}{' '}
                  <span className="text-xs font-normal text-[var(--text-muted)]">
                    ({nom.ageGroup} yrs)
                  </span>
                </p>
              </div>
              <StatusBadge status={nom.status} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
