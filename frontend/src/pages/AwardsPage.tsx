import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter, Search, Sparkles, Trophy } from 'lucide-react';
import { api, extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { AwardCategory, PaginationMeta } from '../types';
import { AwardCard } from '../components/AwardCard';

const AGE_FILTER_OPTIONS = ['all', '8-17', '18-25', '26-35', '36-50', '51+'];

export function AwardsPage() {
  const { user, quota } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [awards, setAwards] = useState<AwardCategory[]>([]);
  const [badges, setBadges] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedBadge, setSelectedBadge] = useState('all');
  const [selectedAge, setSelectedAge] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);

  const fetchAwards = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '6');
      if (search.trim()) params.set('search', search.trim());
      if (selectedBadge !== 'all') params.set('badge', selectedBadge);
      if (selectedAge !== 'all') params.set('ageGroup', selectedAge);

      const res = await api.get(`/awards?${params.toString()}`);
      setAwards(res.data.data.awards || []);
      setBadges(res.data.data.availableBadges || []);
      setPagination(res.data.meta?.pagination || null);
    } catch (err) {
      showToast('error', 'Failed to load awards', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search, selectedBadge, selectedAge, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAwards();
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchAwards]);

  const handleNominate = (award: AwardCategory) => {
    if (!user) {
      showToast('info', 'Sign in required', 'Please log in or register to submit a nomination.');
      navigate('/login', { state: { from: `/nominate?awardId=${award._id}` } });
      return;
    }
    if (user.role === 'admin') {
      showToast('info', 'Admin account active', 'Switch to a customer account to submit nominations.');
      return;
    }
    navigate(`/nominate?awardId=${award._id}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="gala-surface rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono-id uppercase tracking-widest text-[#9E731D] dark:text-[#E6B951] font-semibold">
            <Trophy className="w-4 h-4" />
            Official 2026 Award Categories
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Discover Categories &amp; Eligibility Criteria
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Filter by track or eligible age bracket. Each registered user can submit nominations in
            up to <strong className="text-[var(--text-primary)]">two distinct categories</strong>.
          </p>
        </div>

        {user && user.role === 'user' && (
          <div className="rounded-2xl border border-[#C89B3C]/35 bg-[var(--gold-soft)] px-5 py-4 shrink-0">
            <p className="text-xs text-[var(--text-secondary)]">Your Nomination Slots</p>
            <p className="font-mono-id text-2xl font-bold text-[#4A153B] dark:text-[#E6B951]">
              {quota.used} / {quota.max} Used
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {quota.remaining === 0
                ? 'Maximum categories reached'
                : `${quota.remaining} category slot${quota.remaining > 1 ? 's' : ''} remaining`}
            </p>
          </div>
        )}
      </div>

      {/* Search & Filters */}
      <div className="gala-surface rounded-3xl p-5 space-y-4">
        <div className="grid md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search awards by title, description, or eligibility..."
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
            />
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <Filter className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            <select
              value={selectedAge}
              onChange={(e) => {
                setSelectedAge(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by age group"
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
            >
              {AGE_FILTER_OPTIONS.map((age) => (
                <option key={age} value={age}>
                  {age === 'all' ? 'All Age Groups' : `Ages ${age} years`}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex justify-end">
            {(search || selectedBadge !== 'all' || selectedAge !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedBadge('all');
                  setSelectedAge('all');
                  setPage(1);
                }}
                className="text-xs font-semibold text-[#9E731D] dark:text-[#E6B951] hover:underline cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
          </div>
        </div>

        {/* Badge Pill Filter */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-[var(--text-muted)] mr-1 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#C89B3C]" />
            Tracks:
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectedBadge('all');
              setPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              selectedBadge === 'all'
                ? 'bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1A0D18]'
                : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            All Tracks
          </button>
          {badges.map((badge) => (
            <button
              key={badge}
              type="button"
              onClick={() => {
                setSelectedBadge(badge);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                selectedBadge === badge
                  ? 'bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1A0D18]'
                  : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {badge}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="gala-surface rounded-3xl h-80 animate-pulse" />
          ))}
        </div>
      ) : awards.length === 0 ? (
        <div className="gala-surface rounded-3xl p-12 text-center space-y-3">
          <Trophy className="w-10 h-10 text-[#C89B3C] mx-auto opacity-70" />
          <h3 className="font-display text-2xl font-bold">No matching award categories</h3>
          <p className="text-sm text-[var(--text-muted)]">
            Try clearing your search query or selecting a different age bracket.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {awards.map((award) => (
            <AwardCard
              key={award._id}
              award={award}
              alreadyNominated={quota.nominatedCategoryIds.includes(award._id)}
              quotaReached={user?.role === 'user' && quota.remaining === 0}
              onNominate={handleNominate}
            />
          ))}
        </div>
      )}

      {/* Server-side Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-[var(--text-muted)]">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} categories)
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
    </div>
  );
}
