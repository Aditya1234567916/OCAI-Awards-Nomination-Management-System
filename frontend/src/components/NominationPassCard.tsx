import { useState } from 'react';
import { Check, Copy, ExternalLink, ShieldCheck, Sparkles, User, Users } from 'lucide-react';
import { AwardCategory, GuardianInfo, NominationStatus, NominationType } from '../types';
import { AwardIcon, BrandMark } from './BrandMark';
import { StatusBadge } from './StatusBadge';

interface NominationPassCardProps {
  nominationId?: string;
  award?: AwardCategory | null;
  nominationType: NominationType;
  nomineeName: string;
  ageGroup: string;
  email: string;
  mobileNumber: string;
  socialMediaUrl?: string;
  biography?: string;
  guardianInfo?: GuardianInfo;
  status?: NominationStatus;
  createdAt?: string;
  isPreview?: boolean;
}

export function NominationPassCard({
  nominationId = 'OCAI-2026-PREVIEW',
  award,
  nominationType,
  nomineeName,
  ageGroup,
  email,
  mobileNumber,
  socialMediaUrl,
  biography,
  guardianInfo,
  status = 'Pending',
  createdAt,
  isPreview = false,
}: NominationPassCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (isPreview) return;
    navigator.clipboard.writeText(nominationId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const accent = award?.accentColor || '#C89B3C';

  return (
    <div className="relative rounded-3xl overflow-hidden border border-[#C89B3C]/35 bg-gradient-to-br from-[#2B0A22] via-[#3E1132] to-[#1A0716] text-[#FAF5F0] shadow-2xl">
      {/* Decorative subtle pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'radial-gradient(circle at 85% 15%, #F0CD77 0%, transparent 45%), radial-gradient(circle at 10% 90%, #C89B3C 0%, transparent 40%)',
        }}
      />

      <div className="relative z-10 p-6 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandMark className="w-10 h-10 shrink-0" />
            <div>
              <p className="text-[10px] font-mono-id uppercase tracking-[0.2em] text-[#F0CD77]">
                {isPreview ? 'Live Pass Preview' : 'Official Nomination Pass'}
              </p>
              <h4 className="font-display text-xl font-bold tracking-wide">
                OCAI Awards 2026
              </h4>
            </div>
          </div>

          <StatusBadge status={status} />
        </div>

        {/* Nomination ID */}
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-black/30 border border-white/10 px-4 py-3">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-white/60">Nomination ID</p>
            <p className="font-mono-id text-base font-bold tracking-wider text-[#F0CD77]">
              {nominationId}
            </p>
          </div>
          {!isPreview && (
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 transition cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>

        {/* Category */}
        <div className="flex items-center gap-3 rounded-2xl bg-white/5 border border-white/10 p-3.5">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${accent}30`, color: '#F0CD77' }}
          >
            <AwardIcon name={award?.iconName} className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-white/60">Award Category</p>
            <p className="text-sm font-semibold truncate">
              {award?.title || 'Select an Award Category'}
            </p>
          </div>
        </div>

        {/* Nominee Summary */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-white/5 p-3 border border-white/10">
            <p className="text-white/55 mb-0.5 flex items-center gap-1">
              {nominationType === 'self' ? <User className="w-3 h-3" /> : <Users className="w-3 h-3" />}
              {nominationType === 'self' ? 'Self Nomination' : 'Nominating Someone'}
            </p>
            <p className="font-semibold text-sm truncate">
              {nomineeName.trim() || 'Nominee Full Name'}
            </p>
          </div>
          <div className="rounded-xl bg-white/5 p-3 border border-white/10">
            <p className="text-white/55 mb-0.5">Age Bracket</p>
            <p className="font-mono-id font-semibold text-sm">{ageGroup || 'Select age'} yrs</p>
          </div>
          <div className="rounded-xl bg-white/5 p-3 border border-white/10 col-span-2">
            <p className="text-white/55 mb-0.5">Contact &amp; Profile</p>
            <p className="truncate font-medium">{email || 'nominee@email.com'}</p>
            <p className="text-white/75 text-[11px] mt-0.5">{mobileNumber || '+1 (555) 000-0000'}</p>
            {socialMediaUrl && (
              <a
                href={socialMediaUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-[#F0CD77] hover:underline mt-1"
              >
                Social Profile <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        {/* Guardian verification badge for 8-17 */}
        {ageGroup === '8-17' && (
          <div className="rounded-2xl bg-amber-400/15 border border-amber-300/30 p-3.5 text-xs">
            <div className="flex items-center gap-1.5 text-[#F0CD77] font-semibold mb-1">
              <ShieldCheck className="w-4 h-4" />
              Youth Category (8–17) • Parent / Legal Guardian
            </div>
            <p className="text-white/90 font-medium">
              {guardianInfo?.guardianName || 'Guardian Name Pending'} (
              {guardianInfo?.relationship || 'Parent / Legal Guardian'})
            </p>
            {guardianInfo?.guardianEmail && (
              <p className="text-white/70 text-[11px] mt-0.5">
                {guardianInfo.guardianEmail} • {guardianInfo.guardianPhone}
              </p>
            )}
          </div>
        )}

        {biography && (
          <div className="text-xs text-white/80 bg-black/20 rounded-xl p-3 border border-white/10">
            <p className="text-[10px] uppercase tracking-wider text-white/50 mb-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#F0CD77]" />
              Nominee Story
            </p>
            <p className="line-clamp-3 leading-relaxed">{biography}</p>
          </div>
        )}

        <div className="pt-2 border-t border-dashed border-white/20 flex items-center justify-between text-[11px] text-white/60">
          <span>IdiaOne Events Verification</span>
          <span>{createdAt ? new Date(createdAt).toLocaleDateString() : 'Cycle 2026'}</span>
        </div>
      </div>
    </div>
  );
}
