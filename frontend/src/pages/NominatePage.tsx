import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { api, extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { AgeGroup, AwardCategory, Nomination, NominationType } from '../types';
import { AwardIcon } from '../components/BrandMark';
import { NominationPassCard } from '../components/NominationPassCard';

const STEPS = [
  { id: 1, title: 'Category & Type' },
  { id: 2, title: 'Nominee & Age' },
  { id: 3, title: 'Profile & Story' },
  { id: 4, title: 'Review & Submit' },
];

export function NominatePage() {
  const [searchParams] = useSearchParams();
  const initialAwardId = searchParams.get('awardId') || '';

  const { user, quota, setQuota, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [awards, setAwards] = useState<AwardCategory[]>([]);
  const [loadingAwards, setLoadingAwards] = useState(true);
  const [step, setStep] = useState(1);

  const [awardCategoryId, setAwardCategoryId] = useState(initialAwardId);
  const [nominationType, setNominationType] = useState<NominationType>('someone');
  const [nomineeName, setNomineeName] = useState('');
  const [ageGroup, setAgeGroup] = useState<AgeGroup | ''>('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [socialMediaUrl, setSocialMediaUrl] = useState('');
  const [biography, setBiography] = useState('');

  // Guardian fields for 8-17
  const [guardianName, setGuardianName] = useState('');
  const [relationship, setRelationship] = useState('Parent');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdNomination, setCreatedNomination] = useState<Nomination | null>(null);

  useEffect(() => {
    api
      .get('/awards?limit=50')
      .then((res) => {
        const list: AwardCategory[] = res.data.data.awards || [];
        setAwards(list);
        if (initialAwardId && list.some((a) => a._id === initialAwardId)) {
          setAwardCategoryId(initialAwardId);
        }
      })
      .catch((err) => {
        showToast('error', 'Could not load categories', extractErrorMessage(err));
      })
      .finally(() => setLoadingAwards(false));
  }, [initialAwardId, showToast]);

  const selectedAward = useMemo(
    () => awards.find((a) => a._id === awardCategoryId) || null,
    [awards, awardCategoryId]
  );

  // If user switches award and current ageGroup isn't eligible, reset ageGroup
  useEffect(() => {
    if (selectedAward && ageGroup && !selectedAward.allowedAgeGroups.includes(ageGroup)) {
      setAgeGroup('');
    }
  }, [selectedAward, ageGroup]);

  // Auto-fill when choosing Self
  const handleSelectNominationType = (type: NominationType) => {
    setNominationType(type);
    if (type === 'self' && user) {
      setNomineeName(user.fullName);
      setEmail(user.email);
      setMobileNumber(user.phone);
    } else if (type === 'someone' && user && nomineeName === user.fullName && email === user.email) {
      setNomineeName('');
      setEmail('');
      setMobileNumber('');
    }
  };

  const validateStep = (targetStep: number): string => {
    if (targetStep >= 1) {
      if (!awardCategoryId) return 'Please select an award category to continue.';
      if (quota.nominatedCategoryIds.includes(awardCategoryId)) {
        return 'You have already submitted a nomination in this award category.';
      }
      if (quota.remaining <= 0) {
        return 'You have reached the maximum limit of 2 distinct award categories.';
      }
    }
    if (targetStep >= 2) {
      if (nomineeName.trim().length < 2) return 'Nominee name must be at least 2 characters.';
      if (!ageGroup) return 'Please select an age group for the nominee.';
      if (ageGroup === '8-17') {
        if (guardianName.trim().length < 2) {
          return 'Parent or legal guardian full name is required for ages 8–17.';
        }
        if (relationship.trim().length < 2) {
          return 'Guardian relationship is required for ages 8–17.';
        }
        if (guardianPhone.trim().length < 7) {
          return 'Valid guardian phone number is required for ages 8–17.';
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guardianEmail.trim())) {
          return 'Valid guardian email address is required for ages 8–17.';
        }
      }
    }
    if (targetStep >= 3) {
      if (mobileNumber.trim().length < 7) return 'Please enter a valid nominee mobile number.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return 'Please enter a valid nominee email address.';
      }
      try {
        new URL(socialMediaUrl.trim());
      } catch {
        return 'Please enter a valid social media profile URL starting with https://';
      }
      if (biography.trim().length < 20) {
        return 'Introduction / short biography must be at least 20 characters.';
      }
    }
    return '';
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg('');
    setStep((s) => Math.min(4, s + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateStep(3);
    if (err) {
      setErrorMsg(err);
      return;
    }

    setErrorMsg('');
    setSubmitting(true);

    try {
      const payload: Record<string, unknown> = {
        awardCategoryId,
        nominationType,
        nomineeName: nomineeName.trim(),
        ageGroup,
        mobileNumber: mobileNumber.trim(),
        email: email.trim(),
        socialMediaUrl: socialMediaUrl.trim(),
        biography: biography.trim(),
      };

      if (ageGroup === '8-17') {
        payload.guardianInfo = {
          guardianName: guardianName.trim(),
          relationship: relationship.trim(),
          guardianPhone: guardianPhone.trim(),
          guardianEmail: guardianEmail.trim(),
        };
      }

      const res = await api.post('/nominations', payload);
      const saved: Nomination = res.data.data.nomination;
      if (res.data.data.quota) {
        setQuota(res.data.data.quota);
      } else {
        await refreshProfile();
      }
      setCreatedNomination(saved);
      showToast('success', 'Nomination Submitted!', `Nomination ID: ${saved.nominationId}`);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to submit nomination.');
      setErrorMsg(msg);
      showToast('error', 'Submission Blocked', msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Celebratory Success View
  if (createdNomination) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-7 animate-fade-up">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-xs font-mono-id uppercase tracking-[0.2em] text-[#9E731D] dark:text-[#E6B951] font-semibold">
            Nomination Confirmed
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Official OCAI Awards 2026 Pass Issued
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Save or copy your unique Nomination ID below to track jury decisions.
          </p>
        </div>

        <NominationPassCard
          nominationId={createdNomination.nominationId}
          award={createdNomination.awardCategory}
          nominationType={createdNomination.nominationType}
          nomineeName={createdNomination.nomineeName}
          ageGroup={createdNomination.ageGroup}
          email={createdNomination.email}
          mobileNumber={createdNomination.mobileNumber}
          socialMediaUrl={createdNomination.socialMediaUrl}
          biography={createdNomination.biography}
          guardianInfo={createdNomination.guardianInfo}
          status={createdNomination.status}
          createdAt={createdNomination.createdAt}
        />

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/my-nominations"
            className="px-6 py-3 rounded-2xl bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1A0D18] text-sm font-semibold shadow-lg"
          >
            Go to My Nominations
          </Link>
          {quota.remaining > 0 && (
            <button
              type="button"
              onClick={() => {
                setCreatedNomination(null);
                setAwardCategoryId('');
                setNomineeName('');
                setAgeGroup('');
                setEmail('');
                setMobileNumber('');
                setSocialMediaUrl('');
                setBiography('');
                setGuardianName('');
                setGuardianPhone('');
                setGuardianEmail('');
                setStep(1);
              }}
              className="px-6 py-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-sm font-semibold cursor-pointer"
            >
              Submit Remaining Slot ({quota.remaining} left)
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Studio Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono-id uppercase tracking-[0.2em] text-[#9E731D] dark:text-[#E6B951] font-semibold">
            Guided Nomination Studio
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Submit an OCAI Awards 2026 Nomination
          </h1>
        </div>
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl gala-surface text-xs">
          <span className="text-[var(--text-muted)]">Distinct Category Slots:</span>
          <span className="font-mono-id font-bold text-sm text-[#4A153B] dark:text-[#E6B951]">
            {quota.used} / {quota.max} Used
          </span>
        </div>
      </div>

      {quota.remaining <= 0 && (
        <div className="rounded-3xl border border-amber-500/40 bg-amber-500/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm">Maximum Nomination Quota Reached (2/2)</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                A registered user can nominate in a maximum of two distinct award categories. You can
                view and track your existing submissions in My Nominations.
              </p>
            </div>
          </div>
          <Link
            to="/my-nominations"
            className="px-4 py-2.5 rounded-xl bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1A0D18] text-xs font-semibold shrink-0"
          >
            View My Nominations
          </Link>
        </div>
      )}

      {/* Interactive Step Progress Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STEPS.map((s) => {
          const isCurrent = step === s.id;
          const isDone = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                if (s.id < step) {
                  setErrorMsg('');
                  setStep(s.id);
                } else if (s.id === step + 1) {
                  handleNext();
                }
              }}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl border text-left transition cursor-pointer ${
                isCurrent
                  ? 'border-[#C89B3C] bg-[var(--gold-soft)] shadow-sm'
                  : isDone
                  ? 'border-emerald-500/35 bg-emerald-500/10'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-card)] opacity-75'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono-id font-bold shrink-0 ${
                  isDone
                    ? 'bg-emerald-500 text-white'
                    : isCurrent
                    ? 'bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1A0D18]'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-muted)]'
                }`}
              >
                {isDone ? <Check className="w-3.5 h-3.5" /> : s.id}
              </span>
              <span className="text-xs font-semibold truncate">{s.title}</span>
            </button>
          );
        })}
      </div>

      {/* Main Split Studio: Form Left, Live Pass Preview Right */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-7 gala-surface rounded-3xl p-6 sm:p-8 space-y-6">
          {errorMsg && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {/* STEP 1: Type & Category */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-up">
              <div>
                <h2 className="font-display text-2xl font-bold mb-1">1. Who are you nominating?</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Choose “Self” to auto-fill your contact details, or “Someone Else” to champion a
                  peer or youth achiever.
                </p>

                <div className="grid sm:grid-cols-2 gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => handleSelectNominationType('self')}
                    className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                      nominationType === 'self'
                        ? 'border-[#C89B3C] bg-[var(--gold-soft)] ring-2 ring-[#C89B3C]/30'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-primary)]/60 hover:border-[#C89B3C]/50'
                    }`}
                  >
                    <User className="w-5 h-5 text-[#C89B3C] mb-2" />
                    <p className="text-sm font-bold">Nominate for Self</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Submit your own achievements
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectNominationType('someone')}
                    className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                      nominationType === 'someone'
                        ? 'border-[#C89B3C] bg-[var(--gold-soft)] ring-2 ring-[#C89B3C]/30'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-primary)]/60 hover:border-[#C89B3C]/50'
                    }`}
                  >
                    <Users className="w-5 h-5 text-[#C89B3C] mb-2" />
                    <p className="text-sm font-bold">Nominate Someone Else</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Recognize an inspiring individual
                    </p>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">Select Award Category *</label>
                {loadingAwards ? (
                  <div className="h-32 rounded-2xl bg-[var(--bg-secondary)] animate-pulse" />
                ) : (
                  <div className="grid sm:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
                    {awards.map((award) => {
                      const usedAlready = quota.nominatedCategoryIds.includes(award._id);
                      const isSelected = awardCategoryId === award._id;
                      return (
                        <button
                          key={award._id}
                          type="button"
                          disabled={usedAlready}
                          onClick={() => setAwardCategoryId(award._id)}
                          className={`p-4 rounded-2xl border text-left transition relative ${
                            usedAlready
                              ? 'opacity-50 cursor-not-allowed border-[var(--border-subtle)] bg-[var(--bg-secondary)]'
                              : isSelected
                              ? 'border-[#C89B3C] bg-[var(--gold-soft)] ring-2 ring-[#C89B3C]/30 cursor-pointer'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-primary)]/60 hover:border-[#C89B3C]/50 cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span
                              className="w-8 h-8 rounded-xl flex items-center justify-center"
                              style={{
                                backgroundColor: `${award.accentColor}22`,
                                color: award.accentColor,
                              }}
                            >
                              <AwardIcon name={award.iconName} className="w-4 h-4" />
                            </span>
                            {usedAlready ? (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                Already Nominated
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono-id text-[var(--text-muted)]">
                                {award.badgeLabel}
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-bold leading-snug">{award.title}</p>
                          <p className="text-[11px] text-[var(--text-muted)] mt-1 line-clamp-2">
                            Ages: {award.allowedAgeGroups.join(', ')}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: Nominee & Age Group (with 8-17 Guardian reveal) */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-up">
              <div>
                <h2 className="font-display text-2xl font-bold mb-1">2. Nominee Identity &amp; Age Bracket</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  If the nominee is between <strong>8–17 years</strong>, parent or legal guardian
                  verification appears automatically.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Nominee Full Name *</label>
                <input
                  type="text"
                  value={nomineeName}
                  onChange={(e) => setNomineeName(e.target.value)}
                  placeholder="Enter nominee's full name"
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-2">
                  Select Eligible Age Group *
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {(selectedAward?.allowedAgeGroups || ['8-17', '18-25', '26-35', '36-50', '51+']).map(
                    (grp) => (
                      <button
                        key={grp}
                        type="button"
                        onClick={() => setAgeGroup(grp)}
                        className={`px-4 py-2.5 rounded-xl border text-xs font-mono-id font-semibold transition cursor-pointer ${
                          ageGroup === grp
                            ? 'border-[#C89B3C] bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1A0D18]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[#C89B3C]/60'
                        }`}
                      >
                        {grp} years
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Conditional Guardian Panel for 8-17 */}
              {ageGroup === '8-17' && (
                <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 space-y-4 animate-fade-up">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-bold">
                        Parent / Legal Guardian Information (Required for Ages 8–17)
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Validated securely by our committee to ensure youth nominee consent.
                      </p>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Guardian Full Name *</label>
                      <input
                        type="text"
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        placeholder="e.g. Rajesh Kapoor"
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-sm focus:outline-none focus:border-[#C89B3C]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Relationship *</label>
                      <select
                        value={relationship}
                        onChange={(e) => setRelationship(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-sm focus:outline-none focus:border-[#C89B3C]"
                      >
                        <option value="Parent">Parent</option>
                        <option value="Legal Guardian">Legal Guardian</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Guardian Phone *</label>
                      <input
                        type="tel"
                        value={guardianPhone}
                        onChange={(e) => setGuardianPhone(e.target.value)}
                        placeholder="+1 555-018-3300"
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-sm focus:outline-none focus:border-[#C89B3C]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Guardian Email *</label>
                      <input
                        type="email"
                        value={guardianEmail}
                        onChange={(e) => setGuardianEmail(e.target.value)}
                        placeholder="guardian@example.com"
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-sm focus:outline-none focus:border-[#C89B3C]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: Contact, Social & Biography */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-up">
              <div>
                <h2 className="font-display text-2xl font-bold mb-1">3. Contact, Social Link &amp; Story</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Provide verifiable contact info and a compelling biography for the OCAI jury.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Mobile Number *</label>
                  <input
                    type="tel"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="+1 555-014-2026"
                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Email Address *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nominee@example.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Social Media / Portfolio Profile URL *
                </label>
                <input
                  type="url"
                  value={socialMediaUrl}
                  onChange={(e) => setSocialMediaUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/nominee-profile"
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold">
                    Introduction / Short Biography *
                  </label>
                  <span
                    className={`text-[11px] font-mono-id ${
                      biography.trim().length >= 20 ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {biography.trim().length} / 2500 chars (min 20)
                  </span>
                </div>
                <textarea
                  rows={5}
                  value={biography}
                  onChange={(e) => setBiography(e.target.value)}
                  placeholder="Describe key achievements, measurable community or industry impact, and why this nominee deserves recognition in 2026..."
                  className="w-full px-4 py-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C] leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* STEP 4: Final Review */}
          {step === 4 && (
            <div className="space-y-5 animate-fade-up">
              <div>
                <h2 className="font-display text-2xl font-bold mb-1">4. Final Review &amp; Submission</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Verify all details on your Live Nomination Pass before generating your official
                  OCAI-2026 Nomination ID.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-4 space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Award Category:</span>
                  <span className="font-bold">{selectedAward?.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Nomination Type:</span>
                  <span className="font-semibold capitalize">{nominationType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Nominee Name:</span>
                  <span className="font-semibold">{nomineeName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Age Group:</span>
                  <span className="font-mono-id font-semibold">{ageGroup} yrs</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Email &amp; Mobile:</span>
                  <span className="font-medium">
                    {email} • {mobileNumber}
                  </span>
                </div>
                {ageGroup === '8-17' && (
                  <div className="pt-2 border-t border-[var(--border-subtle)] flex justify-between">
                    <span className="text-amber-700 dark:text-amber-300 font-semibold">
                      Guardian Verified:
                    </span>
                    <span className="font-semibold">
                      {guardianName} ({relationship})
                    </span>
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-[var(--gold-soft)] border border-[#C89B3C]/30 p-4 text-xs flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#C89B3C] shrink-0 mt-0.5" />
                <p>
                  Upon submission, our backend verifies category eligibility, prevents duplicate
                  entries, and issues a unique <strong>OCAI-2026</strong> tracking ID.
                </p>
              </div>
            </div>
          )}

          {/* Footer Navigation Controls */}
          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setStep((s) => Math.max(1, s - 1));
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/awards')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            )}

            {step < 4 ? (
              <button
                type="button"
                disabled={quota.remaining <= 0}
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1A0D18] text-xs font-semibold shadow-md disabled:opacity-40 cursor-pointer"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting || quota.remaining <= 0}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1A0D18] text-sm font-semibold shadow-lg disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                {submitting ? 'Submitting Nomination...' : 'Submit Official Nomination'}
              </button>
            )}
          </div>
        </form>

        {/* Right Live Pass Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
          <NominationPassCard
            isPreview
            award={selectedAward}
            nominationType={nominationType}
            nomineeName={nomineeName}
            ageGroup={ageGroup}
            email={email}
            mobileNumber={mobileNumber}
            socialMediaUrl={socialMediaUrl}
            biography={biography}
            guardianInfo={
              ageGroup === '8-17'
                ? {
                    guardianName,
                    relationship,
                    guardianPhone,
                    guardianEmail,
                  }
                : undefined
            }
          />
          <p className="text-center text-[11px] text-[var(--text-muted)]">
            Live preview updates as you complete each step of the Nomination Studio.
          </p>
        </div>
      </div>
    </div>
  );
}
