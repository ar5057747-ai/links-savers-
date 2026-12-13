import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Pencil,
  Plus,
  QrCode,
  Share2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import { sanitizeLinkUrl } from '../lib/imageUtils';
import { BACKGROUND_PRESETS, HERO_BACKDROP_IMAGE } from '../types/site';
import { BrandLogo } from '../components/BrandLogo';
import { LinkIcon } from '../components/LinkIcon';
import type { AppRoute } from '../components/Navbar';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenQr: () => void;
  onOpenEditLinks: (openAddForm?: boolean) => void;
}

export function HomePage({ onNavigate, onOpenQr, onOpenEditLinks }: HomePageProps) {
  const { isAdmin } = useAuth();
  const { activeConfig, activeLinks } = useSiteData();
  const [avatarError, setAvatarError] = useState(false);
  const [bannerError, setBannerError] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const activePreset =
    BACKGROUND_PRESETS.find((b) => b.id === activeConfig.backgroundStyle) ??
    BACKGROUND_PRESETS[0];
  const bannerImage = activePreset.imageUrl || HERO_BACKDROP_IMAGE;

  const handleShareProfile = async () => {
    const shareUrl = window.location.origin;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${activeConfig.displayName} · ${activeConfig.siteName}`,
          text: activeConfig.bio,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy if share dialog dismissed
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      onOpenQr();
    }
  };

  const hasCustomPhoto = Boolean(activeConfig.avatarUrl) && !avatarError;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Column: Profile Identity Card */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 glass-card rounded-3xl overflow-hidden shadow-2xl"
        >
          {/* Architectural Banner */}
          <div className="relative h-36 sm:h-40 w-full overflow-hidden bg-slate-950">
            {!bannerError ? (
              <img
                src={bannerImage}
                alt="Dark blue abstract architectural backdrop"
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#04091A]/90 via-[#04091A]/25 to-transparent" />
          </div>

          <div className="px-6 sm:px-8 pb-8 -mt-12 relative">
            {/* Circular Brand Emblem (or optional custom uploaded photo) */}
            <div className="relative inline-block">
              {hasCustomPhoto ? (
                <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-br from-blue-500 via-sky-400 to-white/70 shadow-xl">
                  <img
                    src={activeConfig.avatarUrl}
                    alt={`${activeConfig.displayName} avatar`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-full h-full rounded-full object-cover bg-slate-900"
                  />
                </div>
              ) : (
                <div className="w-24 h-24 rounded-2xl p-1 bg-gradient-to-br from-blue-500 via-sky-400 to-white/60 shadow-xl">
                  <div className="w-full h-full rounded-[14px] bg-[#07122E] flex items-center justify-center">
                    <BrandLogo
                      logoUrl={activeConfig.logoUrl}
                      siteName={activeConfig.siteName}
                      size="lg"
                      showWordmark={false}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                {activeConfig.displayName}
              </h1>
              <p
                className="mt-1 text-sm font-mono-tabular"
                style={{ color: 'var(--accent-bright)' }}
              >
                @{activeConfig.username}
              </p>
              <p
                className="mt-4 text-sm sm:text-[15px] leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {activeConfig.bio}
              </p>
            </div>

            {/* Share & QR Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleShareProfile}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedShare ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Share2 className="w-4 h-4" />
                )}
                {copiedShare ? 'Link Copied' : 'Share Profile'}
              </button>

              <button
                type="button"
                onClick={onOpenQr}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap hover:border-sky-400/50"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              >
                <QrCode className="w-4 h-4 text-sky-400" />
                QR Code
              </button>
            </div>

            <div
              className="mt-6 pt-5 border-t flex items-center justify-between gap-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                <span>{activeConfig.about.contactLocation}</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span className="font-mono-tabular">{activeLinks.length} active links</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                About Me
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.section>

        {/* Right Column: Social & Custom Links Stack */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-semibold tracking-tight">
                Official Channels & Links
              </h2>
              <span className="text-xs font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
                {activeLinks.length} {activeLinks.length === 1 ? 'Destination' : 'Destinations'}
              </span>
            </div>

            {/* Edit & Add Links Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenEditLinks(false)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border hover:border-sky-400/50 transition-colors cursor-pointer whitespace-nowrap"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              >
                <Pencil className="w-3.5 h-3.5 text-sky-400" />
                Edit Links
              </button>

              <button
                type="button"
                onClick={() => onOpenEditLinks(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                {isAdmin ? 'Add Link' : 'Add Links'}
              </button>
            </div>
          </div>

          {activeLinks.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                No public links are currently published.
              </p>
              <button
                type="button"
                onClick={() => onOpenEditLinks(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Your First Link
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {activeLinks.map((item, idx) => {
                const href = sanitizeLinkUrl(item.url);
                return (
                  <motion.a
                    key={item.id}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.28,
                      delay: Math.min(idx * 0.04, 0.28),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group glass-card glass-card-interactive rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 focus-visible:outline-2 focus-visible:outline-blue-500"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors group-hover:bg-blue-600 group-hover:text-white"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent-bright)',
                        }}
                      >
                        <LinkIcon icon={item.icon} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-semibold truncate group-hover:text-sky-400 transition-colors">
                          {item.title}
                        </h3>
                        {item.subtitle && (
                          <p
                            className="text-xs sm:text-sm truncate mt-0.5"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {item.subtitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-colors group-hover:border-sky-400/50 group-hover:text-sky-400"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-muted)',
                      }}
                    >
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </motion.a>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
