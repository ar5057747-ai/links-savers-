import { useSiteData } from '../context/SiteDataContext';
import { BrandLogo } from './BrandLogo';
import type { AppRoute } from './Navbar';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
  onOpenQr: () => void;
}

export function Footer({ onNavigate, onOpenQr }: FooterProps) {
  const { activeConfig } = useSiteData();
  const year = new Date().getFullYear();

  return (
    <footer
      className="border-t mt-16"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BrandLogo
            logoUrl={activeConfig.logoUrl}
            siteName={activeConfig.siteName}
            size="sm"
          />
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            © {year} {activeConfig.displayName}. All rights reserved.
          </span>
        </div>

        <nav className="flex items-center gap-6 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="hover:text-sky-400 transition-colors whitespace-nowrap cursor-pointer"
          >
            Links
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/about')}
            className="hover:text-sky-400 transition-colors whitespace-nowrap cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={onOpenQr}
            className="hover:text-sky-400 transition-colors whitespace-nowrap cursor-pointer"
          >
            QR Code
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/auth')}
            className="hover:text-sky-400 transition-colors whitespace-nowrap cursor-pointer"
          >
            Owner Access
          </button>
        </nav>
      </div>
    </footer>
  );
}
