import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  PlusCircle,
  Trophy,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Nomination } from '../types';
import { StatusBadge } from '../components/StatusBadge';

export function CustomerDashboardPage() {
  const { user, quota } = useAuth();
  const [nominations, setNominations] = useState<Nomination[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/nominations/me?limit=5')
      .then((res) => {
        setNominations(res.data.data.nominations || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const pendingCount = nominations.filter((n) => n.status === 'Pending').length;
  const acceptedCount = nominations.filter((n) => n.status === 'Accepted').length;
  const rejectedCount = nominations.filter((n) => n.status === 'Rejected').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-3xl p-7 sm:p-9 bg-gradient-to-r from-[#2D0B24] via-[#4A153B] to-[#651E51] text-[#FAF5F0] shadow-2xl border border-[#C89B3C]/35 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs font-mono-id uppercase tracking-[0.2em] text-[#F0CD77]">
            Protected Member Dashboard
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Welcome, {user?.fullName}
          </h1>
          <p className="text-sm text-white/80 max-w-xl">
            Manage your OCAI Awards 2026 nominations, inspect committee feedback, or submit in a
            new award category.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {quota.remaining > 0 ? (
            <Link
              to="/nominate"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#E6B951] text-[#1D0B19] hover:bg-[#f1cb6f] font-semibold text-sm shadow-lg transition"
            >
              <PlusCircle className="w-4 h-4" />
              New Nomination ({quota.remaining} left)
            </Link>
          ) : (
            <Link
              to="/my-nominations"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/20 text-white font-semibold text-sm transition"
            >
              <UserCheck className="w-4 h-4" />
              View All Nominations
            </Link>
          )}
          <Link
            to="/awards"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-white/25 hover:bg-white/10 text-sm font-semibold transition"
          >
            <Trophy className="w-4 h-4 text-[#F0CD77]" />
            Browse Awards
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="gala-surface rounded-3xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[var(--text-muted)]">Category Quota</span>
            <Award className="w-5 h-5 text-[#C89B3C]" />
          </div>
          <p className="font-mono-id text-3xl font-bold">
            {quota.used} / {quota.max}
          </p>
          <div className="mt-3 h-2 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
            <div
              className="h-full bg-[#C89B3C] transition-all duration-500"
              style={{ width: `${(quota.used / quota.max) * 100}%` }}
            />
          </div>
        </div>

        <div className="gala-surface rounded-3xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[var(--text-muted)]">Pending Review</span>
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <p className="font-mono-id text-3xl font-bold">{pendingCount}</p>
          <p className="text-xs text-[var(--text-muted)] mt-2">Awaiting jury evaluation</p>
        </div>

        <div className="gala-surface rounded-3xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[var(--text-muted)]">Accepted</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="font-mono-id text-3xl font-bold">{acceptedCount}</p>
          <p className="text-xs text-[var(--text-muted)] mt-2">Approved by committee</p>
        </div>

        <div className="gala-surface rounded-3xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[var(--text-muted)]">Rejected</span>
            <XCircle className="w-5 h-5 text-rose-500" />
          </div>
          <p className="font-mono-id text-3xl font-bold">{rejectedCount}</p>
          <p className="text-xs text-[var(--text-muted)] mt-2">See remarks for details</p>
        </div>
      </div>

      {/* Recent Nominations */}
      <div className="gala-surface rounded-3xl p-6 sm:p-7">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-display text-2xl font-bold">Your Recent Nominations</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Live status &amp; generated OCAI-2026 tracking IDs
            </p>
          </div>
          <Link
            to="/my-nominations"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A153B] dark:text-[#E6B951] hover:underline"
          >
            Open Full List <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-20 rounded-2xl bg-[var(--bg-secondary)] animate-pulse" />
            ))}
          </div>
        ) : nominations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] p-10 text-center space-y-3">
            <Trophy className="w-9 h-9 text-[#C89B3C] mx-auto opacity-75" />
            <p className="font-display text-xl font-bold">No nominations submitted yet</p>
            <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">
              You still have all {quota.max} award category slots available. Explore active categories
              to submit your first nomination!
            </p>
            <Link
              to="/nominate"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1D0B19] text-xs font-semibold"
            >
              Start First Nomination
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {nominations.map((nom) => (
              <div
                key={nom._id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-id text-xs font-bold px-2.5 py-0.5 rounded-lg bg-[var(--gold-soft)] text-[#8C6516] dark:text-[#E6B951]">
                      {nom.nominationId}
                    </span>
                    <span className="text-xs font-semibold text-[var(--text-muted)]">
                      {nom.awardCategory?.title}
                    </span>
                  </div>
                  <p className="text-base font-bold">
                    {nom.nomineeName}{' '}
                    <span className="text-xs font-normal text-[var(--text-muted)]">
                      ({nom.nominationType === 'self' ? 'Self' : 'Peer'} • {nom.ageGroup} yrs)
                    </span>
                  </p>
                  {nom.adminRemarks && (
                    <p className="text-xs text-[var(--text-secondary)] italic">
                      Jury note: “{nom.adminRemarks}”
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge status={nom.status} />
                  <Link
                    to="/my-nominations"
                    className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] hover:border-[#C89B3C]"
                  >
                    Inspect
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
