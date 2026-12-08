import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Eye,
  MessageSquareText,
  PlusCircle,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { api, extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Nomination, PaginationMeta } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { NominationPassCard } from '../components/NominationPassCard';

export function MyNominationsPage() {
  const { quota } = useAuth();
  const { showToast } = useToast();

  const [nominations, setNominations] = useState<Nomination[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [activePass, setActivePass] = useState<Nomination | null>(null);

  const fetchMyNominations = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '6');
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await api.get(`/nominations/me?${params.toString()}`);
      setNominations(res.data.data.nominations || []);
      setPagination(res.data.meta?.pagination || null);
    } catch (err) {
      showToast('error', 'Failed to fetch nominations', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, showToast]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchMyNominations();
    }, 200);
    return () => clearTimeout(t);
  }, [fetchMyNominations]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono-id uppercase tracking-[0.2em] text-[#9E731D] dark:text-[#E6B951] font-semibold">
            Nomination Tracker
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">My Nominations</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Track your Nomination IDs, jury progress, and committee remarks.
          </p>
        </div>

        {quota.remaining > 0 && (
          <Link
            to="/nominate"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1A0D18] text-xs font-semibold shadow-md"
          >
            <PlusCircle className="w-4 h-4" />
            New Nomination ({quota.remaining} slot left)
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="gala-surface rounded-3xl p-4 sm:p-5 flex flex-col md:flex-row gap-4 md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by Nomination ID or nominee name..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['all', 'Pending', 'Accepted', 'Rejected'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1A0D18]'
                  : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
              }`}
            >
              {st === 'all' ? 'All Statuses' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Cards List */}
      {loading ? (
        <div className="grid md:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div key={i} className="gala-surface rounded-3xl h-64 animate-pulse" />
          ))}
        </div>
      ) : nominations.length === 0 ? (
        <div className="gala-surface rounded-3xl p-12 text-center space-y-3">
          <p className="font-display text-2xl font-bold">No nominations found</p>
          <p className="text-sm text-[var(--text-muted)]">
            {statusFilter !== 'all' || search
              ? 'Try adjusting your search or status filter.'
              : 'You have not submitted any nominations yet.'}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {nominations.map((nom) => {
            const step3Active = nom.status !== 'Pending';
            return (
              <div key={nom._id} className="gala-surface rounded-3xl p-6 space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block font-mono-id text-xs font-bold px-2.5 py-1 rounded-lg bg-[var(--gold-soft)] text-[#8C6516] dark:text-[#E6B951] mb-2">
                      {nom.nominationId}
                    </span>
                    <h3 className="font-display text-2xl font-bold leading-snug">
                      {nom.awardCategory?.title}
                    </h3>
                  </div>
                  <StatusBadge status={nom.status} />
                </div>

                {/* Nominee Details */}
                <div className="rounded-2xl bg-[var(--bg-primary)]/70 border border-[var(--border-subtle)] p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-muted)]">Nominee:</span>
                    <span className="font-bold text-sm">{nom.nomineeName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-muted)]">Type &amp; Age:</span>
                    <span className="font-medium capitalize">
                      {nom.nominationType} • {nom.ageGroup} yrs
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-muted)]">Contact:</span>
                    <span className="font-medium">
                      {nom.email} • {nom.mobileNumber}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-muted)] flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Submitted:
                    </span>
                    <span className="font-mono-id">
                      {new Date(nom.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {nom.ageGroup === '8-17' && nom.guardianInfo && (
                    <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-amber-700 dark:text-amber-300">
                      <span className="flex items-center gap-1 font-semibold">
                        <ShieldCheck className="w-3.5 h-3.5" /> Guardian:
                      </span>
                      <span className="font-semibold">
                        {nom.guardianInfo.guardianName} ({nom.guardianInfo.relationship})
                      </span>
                    </div>
                  )}
                </div>

                {/* Visual Pipeline */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--text-muted)]">
                    <span className="text-emerald-600 dark:text-emerald-400">1. Submitted</span>
                    <span className="text-[#C89B3C]">2. Committee Review</span>
                    <span
                      className={
                        nom.status === 'Accepted'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : nom.status === 'Rejected'
                          ? 'text-rose-600 dark:text-rose-400'
                          : ''
                      }
                    >
                      3. {step3Active ? nom.status : 'Decision'}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--bg-secondary)] overflow-hidden flex">
                    <div className="w-1/3 bg-emerald-500" />
                    <div className="w-1/3 bg-[#C89B3C]" />
                    <div
                      className={`w-1/3 ${
                        nom.status === 'Accepted'
                          ? 'bg-emerald-500'
                          : nom.status === 'Rejected'
                          ? 'bg-rose-500'
                          : 'bg-transparent'
                      }`}
                    />
                  </div>
                </div>

                {nom.adminRemarks && (
                  <div className="rounded-2xl bg-[var(--bg-secondary)] p-3.5 text-xs flex items-start gap-2.5">
                    <MessageSquareText className="w-4 h-4 text-[#C89B3C] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold mb-0.5">Committee Remarks</p>
                      <p className="text-[var(--text-secondary)]">{nom.adminRemarks}</p>
                    </div>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActivePass(nom)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border-subtle)] hover:border-[#C89B3C] text-xs font-semibold cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Official Pass
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-[var(--text-muted)]">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!pagination.hasPrevPage}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Official Pass Modal */}
      {activePass && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative max-w-md w-full animate-fade-up">
            <button
              type="button"
              onClick={() => setActivePass(null)}
              className="absolute -top-3 -right-3 z-20 w-9 h-9 rounded-full bg-white text-[#1A0D18] shadow-xl flex items-center justify-center cursor-pointer"
              aria-label="Close pass modal"
            >
              <X className="w-4 h-4" />
            </button>
            <NominationPassCard
              nominationId={activePass.nominationId}
              award={activePass.awardCategory}
              nominationType={activePass.nominationType}
              nomineeName={activePass.nomineeName}
              ageGroup={activePass.ageGroup}
              email={activePass.email}
              mobileNumber={activePass.mobileNumber}
              socialMediaUrl={activePass.socialMediaUrl}
              biography={activePass.biography}
              guardianInfo={activePass.guardianInfo}
              status={activePass.status}
              createdAt={activePass.createdAt}
            />
          </div>
        </div>
      )}
    </div>
  );
}
