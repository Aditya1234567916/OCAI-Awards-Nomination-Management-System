import { useCallback, useEffect, useState } from 'react';
import { Eye, Search, ShieldCheck, User as UserIcon, X } from 'lucide-react';
import { api, extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { Nomination, PaginationMeta, User } from '../../types';
import { StatusBadge } from '../StatusBadge';

export function AdminUsersTab() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userNominations, setUserNominations] = useState<Nomination[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '8');
      if (search.trim()) params.set('search', search.trim());

      const res = await api.get(`/admin/users?${params.toString()}`);
      setUsers(res.data.data.users || []);
      setPagination(res.data.meta?.pagination || null);
    } catch (err) {
      showToast('error', 'Failed to load users', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search, showToast]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchUsers();
    }, 200);
    return () => clearTimeout(t);
  }, [fetchUsers]);

  const inspectUser = async (user: User) => {
    setSelectedUser(user);
    setLoadingDetail(true);
    try {
      const res = await api.get(`/admin/users/${user._id}`);
      setUserNominations(res.data.data.nominations || []);
    } catch (err) {
      showToast('error', 'Failed to fetch user nominations', extractErrorMessage(err));
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="gala-surface rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">Registered Users</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Inspect user profiles and their associated award nominations.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, organization..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
          />
        </div>
      </div>

      <div className="gala-surface rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/70 text-xs uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Contact</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Nominations</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[var(--text-muted)]">
                    Loading registered users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[var(--text-muted)]">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className="hover:bg-[var(--gold-soft)]/35 transition">
                    <td className="px-5 py-4">
                      <p className="font-semibold">{u.fullName}</p>
                      {u.organization && (
                        <p className="text-xs text-[var(--text-muted)]">{u.organization}</p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <p>{u.email}</p>
                      <p className="text-[var(--text-muted)]">{u.phone}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                          u.role === 'admin'
                            ? 'bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1A0D18]'
                            : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {u.role === 'admin' ? (
                          <ShieldCheck className="w-3 h-3" />
                        ) : (
                          <UserIcon className="w-3 h-3" />
                        )}
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-mono-id text-xs font-bold">
                        {u.nominationStats?.total || 0} / 2
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs font-mono-id text-[var(--text-muted)]">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => inspectUser(u)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] hover:border-[#C89B3C] text-xs font-semibold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-[var(--text-muted)]">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} users)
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

      {/* User Details & Associated Nominations Drawer */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-lg bg-[var(--bg-elevated)] h-full overflow-y-auto p-6 sm:p-8 shadow-2xl border-l border-[var(--border-subtle)] space-y-6 animate-fade-up">
            <div className="flex items-start justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <p className="text-xs font-mono-id uppercase tracking-wider text-[#9E731D] dark:text-[#E6B951]">
                  Registered Account
                </p>
                <h3 className="font-display text-3xl font-bold">{selectedUser.fullName}</h3>
                <p className="text-xs text-[var(--text-muted)]">{selectedUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="p-2 rounded-xl border border-[var(--border-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Phone:</span>
                <span className="font-semibold">{selectedUser.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Organization:</span>
                <span className="font-semibold">{selectedUser.organization || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Role:</span>
                <span className="font-semibold uppercase">{selectedUser.role}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-display text-xl font-bold">
                Associated Nominations ({userNominations.length})
              </h4>
              {loadingDetail ? (
                <div className="h-24 rounded-2xl bg-[var(--bg-secondary)] animate-pulse" />
              ) : userNominations.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] rounded-2xl border border-dashed border-[var(--border-subtle)] p-6 text-center">
                  This user has not submitted any nominations yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {userNominations.map((nom) => (
                    <div
                      key={nom._id}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-id text-xs font-bold text-[#9E731D] dark:text-[#E6B951]">
                          {nom.nominationId}
                        </span>
                        <StatusBadge status={nom.status} />
                      </div>
                      <p className="text-sm font-bold">{nom.awardCategory?.title}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Nominee: {nom.nomineeName} ({nom.ageGroup} yrs • {nom.nominationType})
                      </p>
                      {nom.adminRemarks && (
                        <p className="text-xs italic text-[var(--text-muted)]">
                          Remarks: “{nom.adminRemarks}”
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
