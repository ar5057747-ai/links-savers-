import { useState } from 'react';
import { Eye, LayoutDashboard, LogIn, Menu, Settings, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import { BrandLogo } from './BrandLogo';

export type AppRoute = '/' | '/about' | '/auth' | '/admin' | '/settings';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const { user, isAdmin } = useAuth();
  const { activeConfig, previewMode, setPreviewMode } = useSiteData();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { route: AppRoute; label: string }[] = [
    { route: '/', label: 'Home' },
    { route: '/about', label: 'About' },
    ...(isAdmin
      ? [
          { route: '/admin' as AppRoute, label: 'Dashboard' },
          { route: '/settings' as AppRoute, label: 'Settings' },
        ]
      : []),
  ];

  const handleLinkClick = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  const primaryActionRoute: AppRoute = isAdmin ? '/admin' : '/auth';
  const primaryActionLabel = isAdmin ? 'Dashboard' : user ? 'Account' : 'Sign In';

  return (
    <>
      {isAdmin && previewMode === 'draft' && (
        <div className="bg-blue-600 text-white px-4 py-2 text-xs font-medium flex items-center justify-center gap-4 flex-wrap">
          <span className="inline-flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" />
            Previewing unpublished draft changes
          </span>
          <button
            type="button"
            onClick={() => setPreviewMode('published')}
            className="underline underline-offset-2 hover:text-sky-100 whitespace-nowrap"
          >
            Switch to Live View
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/admin')}
            className="px-2.5 py-1 rounded-md bg-white/15 hover:bg-white/25 transition-colors whitespace-nowrap"
          >
            Back to Dashboard
          </button>
        </div>
      )}

      <header
        className="sticky top-0 z-40 border-b backdrop-blur-xl"
        style={{
          backgroundColor: 'var(--bg-glass)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand */}
          <button
            type="button"
            onClick={() => handleLinkClick('/')}
            className="text-left focus-visible:outline-2 focus-visible:outline-blue-500 rounded-xl"
          >
            <BrandLogo
              logoUrl={activeConfig.logoUrl}
              siteName={activeConfig.siteName}
              size="sm"
            />
          </button>

          {/* Zone 2: Concise single-line text links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {navItems.map((item) => {
              const active = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleLinkClick(item.route)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-sky-400 font-semibold'
                      : 'hover:text-sky-400'
                  }`}
                  style={!active ? { color: 'var(--text-secondary)' } : undefined}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-sky-400" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleLinkClick(primaryActionRoute)}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              {isAdmin ? (
                <LayoutDashboard className="w-3.5 h-3.5" />
              ) : (
                <LogIn className="w-3.5 h-3.5" />
              )}
              {primaryActionLabel}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="md:hidden p-2 rounded-xl border transition-colors"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileOpen && (
          <div
            className="md:hidden border-t px-4 py-4 space-y-2"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {navItems.map((item) => {
              const active = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleLinkClick(item.route)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-between ${
                    active ? 'bg-blue-600/15 text-sky-400' : ''
                  }`}
                  style={!active ? { color: 'var(--text-secondary)' } : undefined}
                >
                  <span>{item.label}</span>
                  {item.route === '/settings' && <Settings className="w-4 h-4 opacity-70" />}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleLinkClick(primaryActionRoute)}
              className="w-full mt-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors flex items-center justify-center gap-2"
            >
              {isAdmin ? <LayoutDashboard className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              {primaryActionLabel}
            </button>
          </div>
        )}
      </header>
    </>
  );
}
