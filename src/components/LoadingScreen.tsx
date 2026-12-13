import { BrandLogo } from './BrandLogo';

interface LoadingScreenProps {
  label?: string;
}

export function LoadingScreen({ label = 'Loading sengraLINKS' }: LoadingScreenProps) {
  return (
    <div
      className="min-h-screen theme-canvas flex flex-col items-center justify-center px-6"
      role="status"
      aria-live="polite"
    >
      <div className="relative flex items-center justify-center mb-5">
        <div className="absolute inset-0 rounded-2xl bg-blue-500/20 blur-xl animate-pulse" />
        <div className="relative p-3 rounded-2xl surface-panel shadow-xl">
          <BrandLogo size="lg" showWordmark={false} />
        </div>
      </div>
      <div className="flex items-center gap-2.5">
        <span className="h-4 w-4 rounded-full border-2 border-blue-500/30 border-t-sky-400 animate-spin" />
        <span className="text-sm font-medium tracking-wide" style={{ color: 'var(--text-secondary)' }}>
          {label}
        </span>
      </div>
    </div>
  );
}
