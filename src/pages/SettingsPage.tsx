import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  KeyRound,
  LogOut,
  Palette,
  Rocket,
  Save,
  Shield,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import { compressImageFileToDataUrl, isValidSlugUsername } from '../lib/imageUtils';
import {
  BACKGROUND_PRESETS,
  VALIDATION_LIMITS,
  type SiteConfig,
  type SiteTheme,
} from '../types/site';
import { BrandLogo } from '../components/BrandLogo';
import type { AppRoute } from '../components/Navbar';

interface SettingsPageProps {
  onNavigate: (route: AppRoute) => void;
}

const THEME_OPTIONS: {
  id: SiteTheme;
  name: string;
  description: string;
  swatchBg: string;
  swatchAccent: string;
}[] = [
  {
    id: 'blue',
    name: 'Navy Blue',
    description: 'Deep midnight navy with electric blue highlights',
    swatchBg: '#04091A',
    swatchAccent: '#2563EB',
  },
  {
    id: 'dark',
    name: 'Dark Obsidian',
    description: 'Clean charcoal slate with sky-blue accents',
    swatchBg: '#060911',
    swatchAccent: '#3B82F6',
  },
  {
    id: 'light',
    name: 'Light Porcelain',
    description: 'Crisp bright surface with navy & cobalt accents',
    swatchBg: '#F4F7FC',
    swatchAccent: '#1D4ED8',
  },
];

export function SettingsPage({ onNavigate }: SettingsPageProps) {
  const { user, isAdmin, updateAccountPassword, logout } = useAuth();
  const {
    draftConfig,
    draftLinks,
    busyAction,
    saveDraftConfig,
    updateDraftLink,
    publishChanges,
  } = useSiteData();

  const [form, setForm] = useState<SiteConfig>(draftConfig);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setForm(draftConfig);
  }, [draftConfig]);

  if (!user || !isAdmin) {
    return (
      <main className="max-w-lg mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="glass-card rounded-3xl p-8 space-y-4">
          <h1 className="font-display text-xl font-bold">Protected Settings</h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Sign in with your verified owner account to access site and account settings.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/auth')}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
          >
            Go to Sign In
          </button>
        </div>
      </main>
    );
  }

  const notify = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSaveAndPublish = async (publishNow: boolean) => {
    if (!isValidSlugUsername(form.username)) {
      notify('error', 'Username may only contain letters, numbers, dots, underscores, and hyphens.');
      return;
    }
    try {
      if (publishNow) {
        await publishChanges(form);
        notify('success', 'Settings saved and published live.');
      } else {
        await saveDraftConfig(form);
        notify('success', 'Settings saved to draft.');
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : String(err));
    }
  };

  const handleUpload = async (file: File | undefined, field: 'avatarUrl' | 'logoUrl') => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, field === 'logoUrl' ? 256 : 400);
      setForm((prev) => ({ ...prev, [field]: dataUrl }));
      notify('success', 'Image processed. Click Save or Publish to persist.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : String(err));
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw.length < 6) {
      notify('error', 'New password must be at least 6 characters.');
      return;
    }
    if (newPw !== confirmPw) {
      notify('error', 'New passwords do not match.');
      return;
    }
    setPwBusy(true);
    try {
      await updateAccountPassword(currentPw, newPw);
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      notify('success', 'Account password updated successfully.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : String(err));
    } finally {
      setPwBusy(false);
    }
  };

  const hasPasswordProvider = user.providerData.some((p) => p.providerId === 'password');

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            Website branding, theme customization, social channels, About content, and account security
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={busyAction}
            onClick={() => void handleSaveAndPublish(false)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border hover:border-sky-400/50 transition-colors cursor-pointer"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
          >
            <Save className="w-3.5 h-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={busyAction}
            onClick={() => void handleSaveAndPublish(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
          >
            <Rocket className="w-3.5 h-3.5" />
            Publish Changes
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 ${
            toast.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-300'
              : 'bg-red-500/10 border-red-400/30 text-red-300'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* 1. Website Name, Logo & Profile Picture */}
      <section className="glass-card rounded-2xl p-6 space-y-5">
        <h2 className="font-display text-base font-semibold">01. Website Branding & Profile</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-4 rounded-xl border space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <span className="text-xs font-semibold block">Logo Upload & Change</span>
            <div className="flex items-center gap-4">
              <BrandLogo logoUrl={form.logoUrl} siteName={form.siteName} showWordmark={false} size="lg" />
              <div className="space-y-1.5">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600/15 text-sky-400 hover:bg-blue-600/25 cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5" />
                  Change Logo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void handleUpload(e.target.files?.[0], 'logoUrl')}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, logoUrl: '' }))}
                  className="block text-[11px] hover:text-sky-400 cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Use default geometric logo
                </button>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl border space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <span className="text-xs font-semibold block">Profile Picture (Optional)</span>
            <div className="flex items-center gap-4">
              {form.avatarUrl ? (
                <img
                  src={form.avatarUrl}
                  alt="Avatar"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-full object-cover ring-2 ring-sky-400/50"
                />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-[#07122E] ring-2 ring-sky-400/40 flex items-center justify-center shrink-0">
                  <BrandLogo
                    logoUrl={form.logoUrl}
                    siteName={form.siteName}
                    size="sm"
                    showWordmark={false}
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600/15 text-sky-400 hover:bg-blue-600/25 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {form.avatarUrl ? 'Change Photo' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void handleUpload(e.target.files?.[0], 'avatarUrl')}
                  />
                </label>
                {form.avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, avatarUrl: '' }))}
                    className="block text-[11px] text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Website Name
            </label>
            <input
              type="text"
              value={form.siteName}
              maxLength={VALIDATION_LIMITS.siteNameMax}
              onChange={(e) => setForm((prev) => ({ ...prev, siteName: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Display Name
            </label>
            <input
              type="text"
              value={form.displayName}
              maxLength={VALIDATION_LIMITS.displayNameMax}
              onChange={(e) => setForm((prev) => ({ ...prev, displayName: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Username
            </label>
            <input
              type="text"
              value={form.username}
              maxLength={VALIDATION_LIMITS.usernameMax}
              onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400 font-mono-tabular"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
            Bio
          </label>
          <textarea
            rows={2}
            value={form.bio}
            maxLength={VALIDATION_LIMITS.bioMax}
            onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          />
        </div>
      </section>

      {/* 2. Theme & Background Customization */}
      <section className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-sky-400" />
          <h2 className="font-display text-base font-semibold">02. Theme & Background Customization</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {THEME_OPTIONS.map((t) => {
            const active = form.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, theme: t.id }))}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  active ? 'border-sky-400 ring-1 ring-sky-400/50' : 'hover:border-sky-400/40'
                }`}
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: active ? '#38BDF8' : 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-6 h-6 rounded-lg border border-white/20"
                      style={{ backgroundColor: t.swatchBg }}
                    />
                    <span
                      className="w-6 h-6 rounded-lg"
                      style={{ backgroundColor: t.swatchAccent }}
                    />
                  </div>
                  {active && (
                    <span className="text-[11px] font-mono-tabular text-sky-400">Active</span>
                  )}
                </div>
                <p className="font-display text-sm font-semibold">{t.name}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {t.description}
                </p>
              </button>
            );
          })}
        </div>

        <div className="pt-2 space-y-3">
          <h3 className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Atmospheric Background Preset
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {BACKGROUND_PRESETS.map((bg) => {
              const active = form.backgroundStyle === bg.id;
              return (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, backgroundStyle: bg.id }))}
                  className={`text-left rounded-xl border overflow-hidden transition-all cursor-pointer ${
                    active ? 'border-sky-400 ring-1 ring-sky-400/50' : 'hover:border-sky-400/40'
                  }`}
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: active ? '#38BDF8' : 'var(--border-subtle)',
                  }}
                >
                  <div className="h-16 w-full bg-[#04091A] relative overflow-hidden">
                    {bg.imageUrl ? (
                      <img
                        src={bg.imageUrl}
                        alt={bg.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover opacity-85"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#04091A] via-[#0B1A3E] to-[#1D4ED8]/40" />
                    )}
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-semibold truncate">{bg.name}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Quick Social Media & About Page Management */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">03. Social Media Links</h2>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300 cursor-pointer"
            >
              Full Editor
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {draftLinks
              .slice()
              .sort((a, b) => a.order - b.order)
              .map((l) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{l.title}</p>
                    <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                      {l.url}
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 text-[11px] shrink-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={l.isActive}
                      onChange={() => void updateDraftLink(l.id, { isActive: !l.isActive })}
                      className="accent-blue-600 rounded"
                    />
                    <span>Active</span>
                  </label>
                </div>
              ))}
          </div>
        </section>

        <section className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">04. About Page Quick Edit</h2>
            <button
              type="button"
              onClick={() => onNavigate('/about')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300 cursor-pointer"
            >
              View Page
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                About Me Summary
              </label>
              <textarea
                rows={3}
                value={form.about.aboutMe}
                maxLength={VALIDATION_LIMITS.aboutMeMax}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    about: { ...prev.about, aboutMe: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl text-xs border outline-none focus:border-sky-400"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Public Contact Email
              </label>
              <input
                type="email"
                value={form.about.contactEmail}
                maxLength={VALIDATION_LIMITS.contactEmailMax}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    about: { ...prev.about, contactEmail: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl text-xs border outline-none focus:border-sky-400"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="text-xs font-semibold text-sky-400 hover:text-sky-300 cursor-pointer"
            >
              Edit all 7 About sections in Dashboard →
            </button>
          </div>
        </section>
      </div>

      {/* 4. Account Settings, Password Update & Logout */}
      <section className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2.5">
            <Shield className="w-4 h-4 text-sky-400" />
            <div>
              <h2 className="font-display text-base font-semibold">05. Account & Security</h2>
              <p className="text-xs font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
                {user.email} · {user.emailVerified ? 'Verified' : 'Unverified'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void logout().then(() => onNavigate('/'))}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-red-400/30 text-red-300 hover:bg-red-500/15 transition-colors cursor-pointer self-start"
          >
            <LogOut className="w-3.5 h-3.5" />
            Log Out
          </button>
        </div>

        {hasPasswordProvider ? (
          <form onSubmit={handlePasswordSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Current Password
              </label>
              <input
                type="password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full px-3 py-2 rounded-xl text-xs border outline-none focus:border-sky-400"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                New Password
              </label>
              <input
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                required
                minLength={6}
                placeholder="Min 6 chars"
                className="w-full px-3 py-2 rounded-xl text-xs border outline-none focus:border-sky-400"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                required
                minLength={6}
                placeholder="Repeat password"
                className="w-full px-3 py-2 rounded-xl text-xs border outline-none focus:border-sky-400"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>
            <button
              type="submit"
              disabled={pwBusy}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors disabled:opacity-50 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              {pwBusy ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        ) : (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Signed in via Google Authentication. Password management is handled through your Google account.
          </p>
        )}
      </section>
    </main>
  );
}
