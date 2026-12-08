import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { api, extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { AwardCategory, Nomination, NominationStatus, PaginationMeta, User } from '../../types';
import { StatusBadge } from '../StatusBadge';

export function AdminNominationsTab({
  awards,
  selectedNomination,
  setSelectedNomination,
  onStatusUpdated,
}: {
  awards: AwardCategory[];
  selectedNomination: Nomination | null;
  setSelectedNomination: (nom: Nomination | null) => void;
  onStatusUpdated: () => void;
}) {
  const { showToast } = useToast();
  const [nominations, setNominations] = useState<Nomination[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [awardFilter, setAwardFilter] = useState('all');
  const [ageFilter, setAgeFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);

  const [remarks, setRemarks] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (selectedNomination) {
      setRemarks(selectedNomination.adminRemarks || '');
    }
  }, [selectedNomination]);

  const fetchNominations = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '8');
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (awardFilter !== 'all') params.set('awardCategoryId', awardFilter);
      if (ageFilter !== 'all') params.set('ageGroup', ageFilter);

      const res = await api.get(`/admin/nominations?${params.toString()}`);
      setNominations(res.data.data.nominations || []);
      setPagination(res.data.meta?.pagination || null);
    } catch (err) {
      showToast('error', 'Failed to fetch nominations', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, awardFilter, ageFilter, showToast]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchNominations();
    }, 200);
    return () => clearTimeout(t);
  }, [fetchNominations]);

  const handleUpdateStatus = async (status: NominationStatus) => {
    if (!selectedNomination) return;
    setUpdatingStatus(true);
    try {
      const res = await api.patch(`/admin/nominations/${selectedNomination._id}/status`, {
        status,
        adminRemarks: remarks.trim(),
      });
      const updated: Nomination = res.data.data.nomination;
      setSelectedNomination(updated);
      setNominations((prev) => prev.map((n) => (n._id === updated._id ? updated : n)));
      showToast('success', `Nomination ${status}`, `${updated.nominationId} updated successfully.`);
      onStatusUpdated();
    } catch (err) {
      showToast('error', 'Update failed', extractErrorMessage(err));
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Search & Multi-filter Bar */}
      <div className="gala-surface rounded-3xl p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search ID, nominee, email..."
            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
        >
          <option value="all">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select
          value={awardFilter}
          onChange={(e) => {
            setAwardFilter(e.target.value);
            setPage(1);
          }}
          className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
        >
          <option value="all">All Award Categories</option>
          {awards.map((a) => (
            <option key={a._id} value={a._id}>
              {a.title}
            </option>
          ))}
        </select>

        <select
          value={ageFilter}
          onChange={(e) => {
            setAgeFilter(e.target.value);
            setPage(1);
          }}
          className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
        >
          <option value="all">All Age Groups</option>
          <option value="8-17">8–17 years</option>
          <option value="18-25">18–25 years</option>
          <option value="26-35">26–35 years</option>
          <option value="36-50">36–50 years</option>
          <option value="51+">51+ years</option>
        </select>
      </div>

      {/* Nominations Table */}
      <div className="gala-surface rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/70 text-xs uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="px-5 py-3.5">Nomination ID</th>
                <th className="px-5 py-3.5">Nominee</th>
                <th className="px-5 py-3.5">Award Category</th>
                <th className="px-5 py-3.5">Age Group</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[var(--text-muted)]">
                    Loading nominations...
                  </td>
                </tr>
              ) : nominations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[var(--text-muted)]">
                    No nominations match the selected filters.
                  </td>
                </tr>
              ) : (
                nominations.map((nom) => (
                  <tr
                    key={nom._id}
                    className="hover:bg-[var(--gold-soft)]/35 transition"
                  >
                    <td className="px-5 py-4 font-mono-id text-xs font-bold text-[#9E731D] dark:text-[#E6B951]">
                      {nom.nominationId}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold">{nom.nomineeName}</p>
                      <p className="text-xs text-[var(--text-muted)]">{nom.email}</p>
                    </td>
                    <td className="px-5 py-4 text-xs font-medium">
                      {nom.awardCategory?.title}
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-mono-id text-xs px-2 py-0.5 rounded-md bg-[var(--bg-secondary)]">
                        {nom.ageGroup}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={nom.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedNomination(nom)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] hover:border-[#C89B3C] text-xs font-semibold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-[var(--text-muted)]">
            Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} records)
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

      {/* Slide-over Nominee Dossier & Decision Drawer */}
      {selectedNomination && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-xl bg-[var(--bg-elevated)] h-full overflow-y-auto p-6 sm:p-8 shadow-2xl border-l border-[var(--border-subtle)] space-y-6 animate-fade-up">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
              <div>
                <span className="font-mono-id text-xs font-bold text-[#9E731D] dark:text-[#E6B951]">
                  {selectedNomination.nominationId}
                </span>
                <h2 className="font-display text-3xl font-bold mt-0.5">
                  {selectedNomination.nomineeName}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {selectedNomination.awardCategory?.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNomination(null)}
                className="p-2 rounded-xl border border-[var(--border-subtle)] cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <StatusBadge status={selectedNomination.status} />
              <span className="text-xs text-[var(--text-muted)]">
                Submitted {new Date(selectedNomination.createdAt).toLocaleString()}
              </span>
            </div>

            {/* Nominee Info */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-[var(--text-muted)]">Nomination Type</p>
                <p className="font-semibold capitalize">{selectedNomination.nominationType}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Age Group</p>
                <p className="font-mono-id font-semibold">{selectedNomination.ageGroup} yrs</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Email</p>
                <p className="font-medium break-all">{selectedNomination.email}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Mobile</p>
                <p className="font-medium">{selectedNomination.mobileNumber}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[var(--text-muted)]">Social Profile</p>
                <a
                  href={selectedNomination.socialMediaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#4A153B] dark:text-[#E6B951] hover:underline break-all"
                >
                  {selectedNomination.socialMediaUrl}
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
              {typeof selectedNomination.nominatedBy === 'object' && (
                <div className="col-span-2 pt-2 border-t border-[var(--border-subtle)]">
                  <p className="text-[var(--text-muted)]">Submitted By Registered Account</p>
                  <p className="font-semibold">
                    {(selectedNomination.nominatedBy as User).fullName} (
                    {(selectedNomination.nominatedBy as User).email})
                  </p>
                </div>
              )}
            </div>

            {/* Guardian Info if 8-17 */}
            {selectedNomination.ageGroup === '8-17' && selectedNomination.guardianInfo && (
              <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs space-y-1.5">
                <p className="font-bold flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                  <ShieldCheck className="w-4 h-4" />
                  Parent / Legal Guardian Details
                </p>
                <p>
                  <strong>Name:</strong> {selectedNomination.guardianInfo.guardianName} (
                  {selectedNomination.guardianInfo.relationship})
                </p>
                <p>
                  <strong>Phone:</strong> {selectedNomination.guardianInfo.guardianPhone}
                </p>
                <p>
                  <strong>Email:</strong> {selectedNomination.guardianInfo.guardianEmail}
                </p>
              </div>
            )}

            {/* Biography */}
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Introduction &amp; Biography
              </p>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-4 text-sm leading-relaxed">
                {selectedNomination.biography}
              </div>
            </div>

            {/* Decision & Remarks */}
            <div className="rounded-2xl border border-[#C89B3C]/35 bg-[var(--gold-soft)]/40 p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1.5">
                  Admin Remarks / Jury Feedback
                </label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Add rationale, verification notes, or feedback for the nominator..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-sm focus:outline-none focus:border-[#C89B3C]"
                />
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => handleUpdateStatus('Accepted')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Accept Nomination
                </button>
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => handleUpdateStatus('Rejected')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                  Reject Nomination
                </button>
                {selectedNomination.status !== 'Pending' && (
                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => handleUpdateStatus('Pending')}
                    className="px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-semibold cursor-pointer"
                  >
                    Mark Pending
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
