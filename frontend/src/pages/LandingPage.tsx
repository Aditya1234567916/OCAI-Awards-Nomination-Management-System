import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  FileCheck2,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { AwardCategory } from '../types';
import { AwardCard } from '../components/AwardCard';

export function LandingPage() {
  const { user, quota } = useAuth();
  const navigate = useNavigate();
  const [featuredAwards, setFeaturedAwards] = useState<AwardCategory[]>([]);
  const [loadingAwards, setLoadingAwards] = useState(true);

  useEffect(() => {
    api
      .get('/awards?limit=3')
      .then((res) => {
        setFeaturedAwards(res.data.data.awards || []);
      })
      .catch(() => {})
      .finally(() => setLoadingAwards(false));
  }, []);

  const handleNominate = (award: AwardCategory) => {
    if (!user) {
      navigate('/login', { state: { from: `/nominate?awardId=${award._id}` } });
      return;
    }
    navigate(`/nominate?awardId=${award._id}`);
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative pt-12 sm:pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#C89B3C]/40 bg-[var(--gold-soft)] text-xs font-semibold tracking-wide text-[#8C6516] dark:text-[#F0CD77]">
                <Sparkles className="w-3.5 h-3.5" />
                IdiaOne Events Presents • OCAI Awards 2026
              </div>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-[64px] font-bold leading-[1.06] tracking-tight">
                Celebrating Extraordinary{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4A153B] via-[#9E3D7E] to-[#C89B3C] dark:from-[#F0CD77] dark:via-[#E6B951] dark:to-[#D473B6]">
                  Changemakers
                </span>{' '}
                of 2026
              </h1>

              <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                Nominate yourself or an inspiring leader across youth innovation, digital technology,
                community service, creative arts, and sustainability. Track jury decisions in real
                time with your official digital Nomination Pass.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to={user ? (user.role === 'admin' ? '/admin' : '/nominate') : '/register'}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#4A153B] text-white hover:bg-[#611C4E] dark:bg-[#E6B951] dark:text-[#1A0D18] dark:hover:bg-[#f0ca6d] font-semibold text-sm shadow-xl transition-all hover:-translate-y-0.5"
                >
                  {user?.role === 'admin' ? 'Open Admin Console' : 'Start a Nomination'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/awards"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[#C89B3C] font-semibold text-sm transition-all"
                >
                  <Trophy className="w-4 h-4 text-[#C89B3C]" />
                  Explore All Categories
                </Link>
              </div>

              {/* Key Business Highlights */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[var(--border-subtle)] max-w-xl">
                <div>
                  <p className="font-mono-id text-xl sm:text-2xl font-bold text-[#4A153B] dark:text-[#E6B951]">
                    2 Slots
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">Distinct categories per user</p>
                </div>
                <div>
                  <p className="font-mono-id text-xl sm:text-2xl font-bold text-[#4A153B] dark:text-[#E6B951]">
                    Ages 8+
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">Youth &amp; adult brackets</p>
                </div>
                <div>
                  <p className="font-mono-id text-xl sm:text-2xl font-bold text-[#4A153B] dark:text-[#E6B951]">
                    Live ID
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">Instant OCAI-2026 tracking</p>
                </div>
              </div>
            </div>

            {/* Decorative Interactive Showcase Card */}
            <div className="lg:col-span-5">
              <div className="relative animate-float-slow">
                <div className="absolute -inset-4 rounded-[36px] bg-gradient-to-tr from-[#4A153B]/25 via-[#C89B3C]/20 to-transparent blur-2xl" />
                <div className="relative rounded-[30px] p-7 border border-[#C89B3C]/40 bg-gradient-to-br from-[#2B0A22] via-[#431336] to-[#190614] text-[#FAF5F0] shadow-2xl space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono-id uppercase tracking-[0.22em] text-[#F0CD77]">
                      2026 Nomination Cycle
                    </span>
                    <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-400/15 text-emerald-300 border border-emerald-400/30">
                      Applications Open
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/8 border border-white/10">
                      <div className="w-10 h-10 rounded-xl bg-[#E6B951]/20 text-[#F0CD77] flex items-center justify-center shrink-0">
                        <Award className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Self or Peer Nomination</p>
                        <p className="text-xs text-white/70">
                          Nominate your own work or champion someone inspiring
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/8 border border-white/10">
                      <div className="w-10 h-10 rounded-xl bg-[#E6B951]/20 text-[#F0CD77] flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Youth Guardian Protection</p>
                        <p className="text-xs text-white/70">
                          Smart parent/legal guardian verification for ages 8–17
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/8 border border-white/10">
                      <div className="w-10 h-10 rounded-xl bg-[#E6B951]/20 text-[#F0CD77] flex items-center justify-center shrink-0">
                        <FileCheck2 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Transparent Jury Status</p>
                        <p className="text-xs text-white/70">
                          Track Pending, Accepted &amp; Rejected decisions with remarks
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/15 flex items-center justify-between text-xs text-white/70">
                    <span>Unique ID Format:</span>
                    <span className="font-mono-id text-[#F0CD77] font-semibold">
                      OCAI-2026-XXXXXX
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-mono-id uppercase tracking-[0.2em] text-[#9E731D] dark:text-[#E6B951] font-semibold mb-2">
            Seamless Journey
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            From Discovery to Recognition in 3 Steps
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              icon: Users,
              title: 'Create Your Account',
              desc: 'Register securely in seconds. Every verified member receives up to two distinct award category slots.',
            },
            {
              step: '02',
              icon: Trophy,
              title: 'Craft the Nomination',
              desc: 'Use our guided Nomination Studio with live Digital Pass preview, social links, and automatic 8–17 guardian checks.',
            },
            {
              step: '03',
              icon: CheckCircle2,
              title: 'Track Jury Review',
              desc: 'Receive your instant OCAI-2026 Nomination ID and follow committee reviews & remarks from your dashboard.',
            },
          ].map((item) => (
            <div key={item.step} className="gala-surface rounded-3xl p-6 relative overflow-hidden">
              <span className="font-display text-5xl font-bold text-[#C89B3C]/20 absolute top-4 right-5">
                {item.step}
              </span>
              <div className="w-11 h-11 rounded-2xl bg-[var(--gold-soft)] text-[#9E731D] dark:text-[#E6B951] flex items-center justify-center mb-4">
                <item.icon className="w-5 h-5" />
              </div>
              <h3 className="font-display text-2xl font-bold mb-2">{item.title}</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-mono-id uppercase tracking-[0.2em] text-[#9E731D] dark:text-[#E6B951] font-semibold mb-1">
              2026 Honors
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              Featured Award Categories
            </h2>
          </div>
          <Link
            to="/awards"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A153B] dark:text-[#E6B951] hover:underline"
          >
            View all categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingAwards ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="gala-surface rounded-3xl h-80 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {featuredAwards.map((award) => (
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
      </section>
    </div>
  );
}
