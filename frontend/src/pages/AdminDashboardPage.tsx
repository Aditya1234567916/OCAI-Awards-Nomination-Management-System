import { useCallback, useEffect, useState } from 'react';
import { Award, BarChart3, ClipboardList, ShieldCheck, Users } from 'lucide-react';
import { api, extractErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import { AdminDashboardData, AwardCategory, Nomination } from '../types';
import { AdminOverviewTab } from '../components/admin/AdminOverviewTab';
import { AdminNominationsTab } from '../components/admin/AdminNominationsTab';
import { AdminAwardsTab } from '../components/admin/AdminAwardsTab';
import { AdminUsersTab } from '../components/admin/AdminUsersTab';

type AdminTab = 'overview' | 'nominations' | 'awards' | 'users';

export function AdminDashboardPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [dashboardData, setDashboardData] = useState<AdminDashboardData | null>(null);
  const [awards, setAwards] = useState<AwardCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNomination, setSelectedNomination] = useState<Nomination | null>(null);

  const loadAdminOverview = useCallback(async () => {
    try {
      const [dashRes, awardsRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/awards?includeInactive=true&limit=50'),
      ]);
      setDashboardData(dashRes.data.data);
      setAwards(awardsRes.data.data.awards || []);
    } catch (err) {
      showToast('error', 'Failed to load admin console', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAdminOverview();
  }, [loadAdminOverview]);

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview & Analytics', icon: BarChart3 },
    { id: 'nominations', label: 'Nomination Management', icon: ClipboardList },
    { id: 'awards', label: 'Award Management', icon: Award },
    { id: 'users', label: 'User Management', icon: Users },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-[#24081D] via-[#4A153B] to-[#310E28] text-[#FAF5F0] shadow-2xl border border-[#C89B3C]/35 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono-id uppercase tracking-[0.2em] text-[#F0CD77] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            Admin Jury Command Center
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
            OCAI Awards 2026 Management
          </h1>
          <p className="text-sm text-white/80 mt-1">
            Review nominations, manage eligibility criteria, and oversee registered members.
          </p>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                active
                  ? 'bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1A0D18] shadow-md'
                  : 'gala-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {loading && !dashboardData ? (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="gala-surface rounded-3xl h-32 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {activeTab === 'overview' && dashboardData && (
            <AdminOverviewTab
              data={dashboardData}
              onSwitchTab={setActiveTab}
              onInspectNomination={(nom) => {
                setSelectedNomination(nom);
                setActiveTab('nominations');
              }}
            />
          )}

          {activeTab === 'nominations' && (
            <AdminNominationsTab
              awards={awards}
              selectedNomination={selectedNomination}
              setSelectedNomination={setSelectedNomination}
              onStatusUpdated={loadAdminOverview}
            />
          )}

          {activeTab === 'awards' && (
            <AdminAwardsTab awards={awards} onAwardsChanged={loadAdminOverview} />
          )}

          {activeTab === 'users' && <AdminUsersTab />}
        </>
      )}
    </div>
  );
}
