import {
  Award,
  Cpu,
  HeartHandshake,
  Leaf,
  Palette,
  Sparkles,
  Trophy,
} from 'lucide-react';

export function BrandMark({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 4L56 18V46L32 60L8 46V18L32 4Z"
        fill="url(#ocai_plum)"
        stroke="url(#ocai_gold)"
        strokeWidth="2.5"
      />
      <circle cx="32" cy="24" r="6.5" fill="url(#ocai_gold)" />
      <path
        d="M27.5 34.5C27.5 32.0147 29.5147 30 32 30C34.4853 30 36.5 32.0147 36.5 34.5V48H27.5V34.5Z"
        fill="url(#ocai_gold)"
      />
      <defs>
        <linearGradient id="ocai_plum" x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5E1B4B" />
          <stop offset="1" stopColor="#2B0921" />
        </linearGradient>
        <linearGradient id="ocai_gold" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F5D57A" />
          <stop offset="0.5" stopColor="#D49A2A" />
          <stop offset="1" stopColor="#A97418" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function AwardIcon({
  name,
  className = 'w-5 h-5',
  style,
}: {
  name?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  switch (name) {
    case 'Sparkles':
      return <Sparkles className={className} style={style} />;
    case 'Cpu':
      return <Cpu className={className} style={style} />;
    case 'HeartHandshake':
      return <HeartHandshake className={className} style={style} />;
    case 'Palette':
      return <Palette className={className} style={style} />;
    case 'Leaf':
      return <Leaf className={className} style={style} />;
    case 'Award':
      return <Award className={className} style={style} />;
    default:
      return <Trophy className={className} style={style} />;
  }
}
