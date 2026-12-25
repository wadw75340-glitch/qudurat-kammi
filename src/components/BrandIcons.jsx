import {
  Calculator,
  Sigma,
  Compass,
  BarChart3,
  Scale,
  Clock,
  Rocket,
  Flame,
  Trophy,
  Award,
  Bookmark,
} from 'lucide-react';

export function SectionIcon({ name, size = 22 }) {
  const props = { size, strokeWidth: 2.2 };
  switch (name) {
    case 'calculator':
      return <Calculator {...props} />;
    case 'sigma':
      return <Sigma {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'barChart':
      return <BarChart3 {...props} />;
    case 'scale':
      return <Scale {...props} />;
    case 'clock':
      return <Clock {...props} />;
    case 'rocket':
      return <Rocket {...props} />;
    case 'flame':
      return <Flame {...props} />;
    case 'trophy':
      return <Trophy {...props} />;
    case 'award':
      return <Award {...props} />;
    case 'bookmark':
      return <Bookmark {...props} />;
    default:
      return <Calculator {...props} />;
  }
}

export function PlatformLogoMark({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="28" height="28" rx="9" fill="rgba(255,255,255,0.16)" />
      <path d="M11 23L16 14L20.5 19.5L25 11.5" stroke="#fde047" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="25" cy="11.5" r="2.6" fill="#ffffff" />
      <circle cx="11" cy="23" r="2.4" fill="#ffffff" />
      <path d="M10.5 27H25.5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
}
