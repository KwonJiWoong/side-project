// ===== 아이콘 (24 격자, 선) =====
import type { SceneName } from '@/lib/site';

type P = { className?: string };

function Svg({ className = 'icon', children }: P & { children: React.ReactNode }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

export const FireIcon = (p: P) => (
  <Svg {...p}><path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 1.6 1 2.5 2 3 0-3-.5-5.5.5-8z" /></Svg>
);
export const RainIcon = (p: P) => (
  <Svg {...p}><path d="M7 15a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 8a3.5 3.5 0 0 1 0 7" /><path d="M9 18l-1 3M13 18l-1 3M17 18l-1 3" /></Svg>
);
export const SnowIcon = (p: P) => (
  <Svg {...p}><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" /></Svg>
);
export const SoundIcon = (p: P) => (
  <Svg {...p}><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16.5 8.5a5 5 0 0 1 0 7" /><path d="M19 6a8.5 8.5 0 0 1 0 12" /></Svg>
);
export const MuteIcon = (p: P) => (
  <Svg {...p}><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M17 9l5 6M22 9l-5 6" /></Svg>
);
export const FullIcon = (p: P) => (
  <Svg {...p}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></Svg>
);
export const CheckIcon = (p: P) => (
  <Svg {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>
);

export const SceneIcon = ({ name }: { name: SceneName }) =>
  name === 'fire' ? <FireIcon /> : name === 'rain' ? <RainIcon /> : <SnowIcon />;

export const LogoMark = () => (
  <svg className="logo__mark" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="14" cy="14" r="11" />
    <path d="M9 15.5c1.5 1.6 3 2.2 5 2.2s3.5-.6 5-2.2" />
    <path d="M9.5 11h2.5M16 11h2.5" />
  </svg>
);
