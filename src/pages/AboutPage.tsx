import { ArrowLeft, Mail, MapPin, Pencil } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import { BACKGROUND_PRESETS, HERO_BACKDROP_IMAGE } from '../types/site';
import { BrandLogo } from '../components/BrandLogo';
import type { AppRoute } from '../components/Navbar';

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const { isAdmin } = useAuth();
  const { activeConfig } = useSiteData();
  const { about } = activeConfig;

  const activePreset =
    BACKGROUND_PRESETS.find((b) => b.id === activeConfig.backgroundStyle) ??
    BACKGROUND_PRESETS[0];
  const bannerImage = activePreset.imageUrl || HERO_BACKDROP_IMAGE;

  const sections = [
    { index: '01.', title: 'About Me', body: about.aboutMe },
    { index: '02.', title: 'My Introduction', body: about.introduction },
    { index: '03.', title: 'My Journey', body: about.journey },
    { index: '04.', title: 'My Skills and Interests', body: about.skillsInterests },
    { index: '05.', title: 'My Achievements', body: about.achievements },
    { index: '06.', title: 'My Goals', body: about.goals },
  ];

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-12">
      <div className="flex items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2 text-xs font-semibold hover:text-sky-400 transition-colors cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Links
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={() => onNavigate('/admin')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit About Page
          </button>
        )}
      </div>

      {/* Editorial Hero Header */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="glass-card rounded-3xl overflow-hidden mb-10"
      >
        <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-slate-950">
          <img
            src={bannerImage}
            alt="Deep navy architectural light study"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#04091A] via-[#04091A]/55 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-center gap-4">
              {activeConfig.avatarUrl ? (
                <img
                  src={activeConfig.avatarUrl}
                  alt={activeConfig.displayName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover ring-2 ring-sky-400/60 bg-slate-900 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[#07122E] ring-2 ring-sky-400/50 flex items-center justify-center shrink-0">
                  <BrandLogo
                    logoUrl={activeConfig.logoUrl}
                    siteName={activeConfig.siteName}
                    size="md"
                    showWordmark={false}
                  />
                </div>
              )}
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {activeConfig.displayName}
                </h1>
                <p className="text-xs font-mono-tabular text-sky-300 mt-0.5">
                  @{activeConfig.username} · {activeConfig.siteName}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 01 - 06 Narrative Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((sec, i) => (
          <motion.article
            key={sec.index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
            className="glass-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
          >
            <div>
              <h2 className="font-display text-lg font-semibold tracking-tight flex items-baseline gap-2">
                <span className="font-mono-tabular text-sm text-sky-400">{sec.index}</span>
                <span>{sec.title}</span>
              </h2>
              <p
                className="mt-3 text-sm sm:text-[15px] leading-relaxed whitespace-pre-line"
                style={{ color: 'var(--text-secondary)' }}
              >
                {sec.body || 'No details added yet.'}
              </p>
            </div>
          </motion.article>
        ))}
      </div>

      {/* 07 Contact Information */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="mt-8 glass-card rounded-2xl p-6 sm:p-8"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-xl font-semibold tracking-tight flex items-baseline gap-2">
              <span className="font-mono-tabular text-sm text-sky-400">07.</span>
              <span>Contact Information</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {about.contactNote}
            </p>
            <div
              className="mt-4 flex flex-wrap items-center gap-4 text-xs"
              style={{ color: 'var(--text-muted)' }}
            >
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-sky-400" />
                {about.contactLocation}
              </span>
              {about.contactEmail && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                    <Mail className="w-4 h-4 text-sky-400" />
                    {about.contactEmail}
                  </span>
                </>
              )}
            </div>
          </div>

          {about.contactEmail && (
            <a
              href={`mailto:${about.contactEmail}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors shrink-0 whitespace-nowrap"
            >
              <Mail className="w-4 h-4" />
              Send Email
            </a>
          )}
        </div>
      </motion.section>
    </main>
  );
}
