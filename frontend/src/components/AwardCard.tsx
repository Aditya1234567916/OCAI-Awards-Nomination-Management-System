import { useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronUp, ShieldAlert, Users } from 'lucide-react';
import { AwardCategory } from '../types';
import { AwardIcon } from './BrandMark';

interface AwardCardProps {
  award: AwardCategory;
  alreadyNominated?: boolean;
  quotaReached?: boolean;
  onNominate: (award: AwardCategory) => void;
}

export function AwardCard({
  award,
  alreadyNominated = false,
  quotaReached = false,
  onNominate,
}: AwardCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 6,
      ry: (x - 0.5) * 6,
      gx: x * 100,
      gy: y * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const hasYouthOption = award.allowedAgeGroups.includes('8-17');

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 180ms ease-out',
      }}
      className="gala-surface relative rounded-3xl p-6 flex flex-col justify-between overflow-hidden group"
    >
      {/* Subtle interactive spotlight sheen */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(200, 155, 60, 0.14), transparent 55%)`,
        }}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner border border-white/20"
              style={{
                backgroundColor: `${award.accentColor}22`,
                color: award.accentColor,
              }}
            >
              <AwardIcon name={award.iconName} className="w-6 h-6" />
            </div>
            <div>
              <span
                className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                style={{
                  backgroundColor: `${award.accentColor}1E`,
                  color: award.accentColor,
                }}
              >
                {award.badgeLabel}
              </span>
              {hasYouthOption && (
                <span className="ml-1.5 inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  <ShieldAlert className="w-3 h-3" />
                  8–17 Eligible
                </span>
              )}
            </div>
          </div>

          {alreadyNominated && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              <Check className="w-3.5 h-3.5" />
              Nominated
            </span>
          )}
        </div>

        <h3 className="font-display text-2xl font-bold leading-snug text-[var(--text-primary)] mb-2">
          {award.title}
        </h3>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
          {award.description}
        </p>

        {/* Age Groups Pills */}
        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          <Users className="w-3.5 h-3.5 text-[var(--text-muted)] mr-1" />
          {award.allowedAgeGroups.map((age) => (
            <span
              key={age}
              className="text-[11px] font-mono-id px-2 py-0.5 rounded-md bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
            >
              {age} yrs
            </span>
          ))}
        </div>

        {/* Eligibility Criteria Toggle */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/60 p-3.5 mb-5">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="w-full flex items-center justify-between text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            <span>Eligibility Criteria ({award.eligibilityCriteria.length})</span>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {!expanded ? (
            <p className="text-xs text-[var(--text-muted)] mt-1.5 line-clamp-2">
              {award.eligibilitySummary || award.eligibilityCriteria[0]}
            </p>
          ) : (
            <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
              {award.eligibilityCriteria.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C89B3C] mt-1.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="relative z-10 pt-1">
        <button
          type="button"
          onClick={() => onNominate(award)}
          disabled={alreadyNominated || quotaReached}
          className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-sm font-semibold transition-all ${
            alreadyNominated
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 cursor-not-allowed'
              : quotaReached
              ? 'bg-[var(--bg-secondary)] text-[var(--text-muted)] cursor-not-allowed'
              : 'bg-[#4A153B] text-white hover:bg-[#611C4E] dark:bg-[#E6B951] dark:text-[#1A0D18] dark:hover:bg-[#f0ca6d] shadow-md hover:shadow-lg cursor-pointer'
          }`}
        >
          {alreadyNominated ? (
            <>
              <Check className="w-4 h-4" />
              Category Already Nominated
            </>
          ) : quotaReached ? (
            '2/2 Nomination Slots Used'
          ) : (
            <>
              Nominate Now
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
