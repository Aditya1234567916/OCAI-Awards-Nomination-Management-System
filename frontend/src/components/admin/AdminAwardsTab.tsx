import { useState } from 'react';
import { Edit3, Plus, Power, Trash2, X } from 'lucide-react';
import { api, extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { AgeGroup, AwardCategory } from '../../types';
import { AwardIcon } from '../BrandMark';

const ALL_AGE_GROUPS: AgeGroup[] = ['8-17', '18-25', '26-35', '36-50', '51+'];
const ICON_OPTIONS = ['Trophy', 'Sparkles', 'Cpu', 'HeartHandshake', 'Palette', 'Leaf', 'Award'];

export function AdminAwardsTab({
  awards,
  onAwardsChanged,
}: {
  awards: AwardCategory[];
  onAwardsChanged: () => void;
}) {
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAward, setEditingAward] = useState<AwardCategory | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [badgeLabel, setBadgeLabel] = useState('Excellence');
  const [iconName, setIconName] = useState('Trophy');
  const [accentColor, setAccentColor] = useState('#C89B3C');
  const [allowedAgeGroups, setAllowedAgeGroups] = useState<AgeGroup[]>([...ALL_AGE_GROUPS]);
  const [criteria, setCriteria] = useState<string[]>(['']);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditingAward(null);
    setTitle('');
    setDescription('');
    setBadgeLabel('Innovation');
    setIconName('Trophy');
    setAccentColor('#C89B3C');
    setAllowedAgeGroups([...ALL_AGE_GROUPS]);
    setCriteria(['Demonstrated measurable impact in 2025-2026']);
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (award: AwardCategory) => {
    setEditingAward(award);
    setTitle(award.title);
    setDescription(award.description);
    setBadgeLabel(award.badgeLabel);
    setIconName(award.iconName || 'Trophy');
    setAccentColor(award.accentColor || '#C89B3C');
    setAllowedAgeGroups([...award.allowedAgeGroups]);
    setCriteria(award.eligibilityCriteria.length > 0 ? [...award.eligibilityCriteria] : ['']);
    setIsActive(award.isActive);
    setModalOpen(true);
  };

  const toggleAgeGroup = (grp: AgeGroup) => {
    setAllowedAgeGroups((prev) =>
      prev.includes(grp) ? prev.filter((g) => g !== grp) : [...prev, grp]
    );
  };

  const handleToggleActive = async (award: AwardCategory) => {
    try {
      await api.patch(`/admin/awards/${award._id}`, { isActive: !award.isActive });
      showToast(
        'success',
        award.isActive ? 'Category Deactivated' : 'Category Activated',
        `${award.title} is now ${award.isActive ? 'hidden from' : 'open on'} the portal.`
      );
      onAwardsChanged();
    } catch (err) {
      showToast('error', 'Failed to update status', extractErrorMessage(err));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCriteria = criteria.map((c) => c.trim()).filter((c) => c.length >= 3);
    if (cleanedCriteria.length === 0) {
      showToast('error', 'Validation Error', 'Please add at least one eligibility criterion.');
      return;
    }
    if (allowedAgeGroups.length === 0) {
      showToast('error', 'Validation Error', 'Please select at least one allowed age group.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        badgeLabel: badgeLabel.trim(),
        iconName,
        accentColor,
        allowedAgeGroups,
        eligibilityCriteria: cleanedCriteria,
        isActive,
      };

      if (editingAward) {
        await api.patch(`/admin/awards/${editingAward._id}`, payload);
        showToast('success', 'Award Category Updated', `${title} has been saved.`);
      } else {
        await api.post('/admin/awards', payload);
        showToast('success', 'Award Category Created', `${title} is now available.`);
      }

      setModalOpen(false);
      onAwardsChanged();
    } catch (err) {
      showToast('error', 'Save Failed', extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">Award Categories &amp; Eligibility</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Create new categories, edit eligibility criteria, or activate/deactivate tracks.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1A0D18] text-xs font-semibold shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create Award Category
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {awards.map((award) => (
          <div
            key={award._id}
            className={`gala-surface rounded-3xl p-5 flex flex-col justify-between gap-4 ${
              !award.isActive ? 'opacity-70' : ''
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{
                      backgroundColor: `${award.accentColor}22`,
                      color: award.accentColor,
                    }}
                  >
                    <AwardIcon name={award.iconName} className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {award.badgeLabel}
                    </span>
                    <h3 className="font-display text-xl font-bold leading-snug">{award.title}</h3>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-mono-id uppercase px-2.5 py-1 rounded-full font-bold ${
                    award.isActive
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-zinc-500/15 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {award.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                {award.description}
              </p>

              <div className="text-xs space-y-1">
                <p className="font-semibold text-[var(--text-muted)]">
                  Eligibility ({award.eligibilityCriteria.length} rules):
                </p>
                <ul className="space-y-1 text-[11px] text-[var(--text-secondary)]">
                  {award.eligibilityCriteria.slice(0, 2).map((c, idx) => (
                    <li key={idx} className="truncate">
                      • {c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => openEdit(award)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] hover:border-[#C89B3C] text-xs font-semibold cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit &amp; Criteria
              </button>

              <button
                type="button"
                onClick={() => handleToggleActive(award)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  award.isActive
                    ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                    : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                {award.isActive ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Award Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[var(--bg-elevated)] rounded-3xl p-6 sm:p-8 border border-[var(--border-subtle)] shadow-2xl space-y-5 animate-fade-up">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <h3 className="font-display text-2xl font-bold">
                {editingAward ? 'Edit Award Category' : 'Create Award Category'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl border border-[var(--border-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Award Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Digital Pioneer of the Year"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Track Badge Label *</label>
                  <input
                    type="text"
                    required
                    value={badgeLabel}
                    onChange={(e) => setBadgeLabel(e.target.value)}
                    placeholder="e.g. Innovation"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Icon</label>
                  <select
                    value={iconName}
                    onChange={(e) => setIconName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm"
                  >
                    {ICON_OPTIONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Accent Color</label>
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-full h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-1 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Allowed Age Groups *</label>
                <div className="flex flex-wrap gap-2">
                  {ALL_AGE_GROUPS.map((grp) => (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => toggleAgeGroup(grp)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono-id font-semibold border cursor-pointer ${
                        allowedAgeGroups.includes(grp)
                          ? 'bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1A0D18] border-transparent'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-primary)]'
                      }`}
                    >
                      {grp}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Eligibility Criteria Builder */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold">Eligibility Criteria *</label>
                  <button
                    type="button"
                    onClick={() => setCriteria((prev) => [...prev, ''])}
                    className="text-xs font-semibold text-[#9E731D] dark:text-[#E6B951] hover:underline cursor-pointer"
                  >
                    + Add Criterion
                  </button>
                </div>
                <div className="space-y-2">
                  {criteria.map((c, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={c}
                        onChange={(e) =>
                          setCriteria((prev) =>
                            prev.map((item, i) => (i === idx ? e.target.value : item))
                          )
                        }
                        placeholder="Enter eligibility requirement..."
                        className="flex-1 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-xs"
                      />
                      {criteria.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setCriteria((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="p-2 rounded-xl border border-[var(--border-subtle)] text-rose-500 cursor-pointer"
                          aria-label="Remove criterion"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded"
                />
                Category is active and visible on Customer Nomination Portal
              </label>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1A0D18] text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingAward ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
