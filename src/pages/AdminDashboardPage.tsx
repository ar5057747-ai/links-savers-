import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  GripVertical,
  ImagePlus,
  Pencil,
  Plus,
  Rocket,
  Save,
  Settings,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import { compressImageFileToDataUrl, isValidSlugUsername, sanitizeLinkUrl } from '../lib/imageUtils';
import {
  BACKGROUND_PRESETS,
  VALIDATION_LIMITS,
  type LinkIconId,
  type LinkItem,
  type PlatformId,
  type SiteConfig,
} from '../types/site';
import { BrandLogo } from '../components/BrandLogo';
import { ICON_OPTIONS, LinkIcon } from '../components/LinkIcon';
import type { AppRoute } from '../components/Navbar';

interface AdminDashboardPageProps {
  onNavigate: (route: AppRoute) => void;
  openAddSignal?: number;
}

type AdminTab = 'links' | 'profile' | 'about' | 'preview';

const PLATFORM_PRESETS: {
  platform: PlatformId;
  label: string;
  defaultIcon: LinkIconId;
  placeholderUrl: string;
}[] = [
  { platform: 'youtube', label: 'YouTube', defaultIcon: 'youtube', placeholderUrl: 'https://youtube.com/@username' },
  { platform: 'instagram', label: 'Instagram', defaultIcon: 'instagram', placeholderUrl: 'https://instagram.com/username' },
  { platform: 'facebook', label: 'Facebook', defaultIcon: 'facebook', placeholderUrl: 'https://facebook.com/username' },
  { platform: 'whatsapp', label: 'WhatsApp', defaultIcon: 'whatsapp', placeholderUrl: 'https://wa.me/1234567890' },
  { platform: 'telegram', label: 'Telegram', defaultIcon: 'telegram', placeholderUrl: 'https://t.me/username' },
  { platform: 'website', label: 'Personal Website', defaultIcon: 'globe', placeholderUrl: 'https://yourdomain.com' },
  { platform: 'linkedin', label: 'LinkedIn', defaultIcon: 'briefcase', placeholderUrl: 'https://linkedin.com/in/username' },
  { platform: 'github', label: 'GitHub', defaultIcon: 'code', placeholderUrl: 'https://github.com/username' },
  { platform: 'podcast', label: 'Podcast', defaultIcon: 'mic', placeholderUrl: 'https://podcasts.example.com' },
  { platform: 'email', label: 'Email', defaultIcon: 'mail', placeholderUrl: 'mailto:hello@example.com' },
  { platform: 'custom', label: 'Custom Link', defaultIcon: 'link', placeholderUrl: 'https://example.com' },
];

export function AdminDashboardPage({ onNavigate, openAddSignal = 0 }: AdminDashboardPageProps) {
  const { user, isAdmin } = useAuth();
  const {
    draftConfig,
    draftLinks,
    hasPublishedRecord,
    hasUnpublishedChanges,
    busyAction,
    saveDraftConfig,
    addDraftLink,
    updateDraftLink,
    deleteDraftLink,
    reorderDraftLinks,
    publishChanges,
    setPreviewMode,
  } = useSiteData();

  const [activeTab, setActiveTab] = useState<AdminTab>('links');
  const [formConfig, setFormConfig] = useState<SiteConfig>(draftConfig);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Add / Edit Link form state
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkSubtitle, setLinkSubtitle] = useState('');
  const [linkPlatform, setLinkPlatform] = useState<PlatformId>('custom');
  const [linkIcon, setLinkIcon] = useState<LinkIconId>('link');
  const [linkActive, setLinkActive] = useState(true);
  const [showLinkForm, setShowLinkForm] = useState(false);

  // Drag and drop state
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  useEffect(() => {
    setFormConfig(draftConfig);
  }, [draftConfig]);

  useEffect(() => {
    if (openAddSignal > 0) {
      setActiveTab('links');
      setEditingLinkId(null);
      setLinkTitle('');
      setLinkUrl('');
      setLinkSubtitle('');
      setLinkPlatform('custom');
      setLinkIcon('link');
      setLinkActive(true);
      setShowLinkForm(true);
    }
  }, [openAddSignal]);

  const showSuccess = (text: string) => {
    setToast({ type: 'success', text });
    setTimeout(() => setToast(null), 3200);
  };

  const showError = (err: unknown) => {
    const text = err instanceof Error ? err.message : String(err);
    setToast({ type: 'error', text });
  };

  if (!user || !isAdmin) {
    return (
      <main className="max-w-lg mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="glass-card rounded-3xl p-8 space-y-4">
          <h1 className="font-display text-xl font-bold">Protected Admin Dashboard</h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Please sign in with your verified owner account to manage links, profile details, and
            site publishing.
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

  const resetLinkForm = () => {
    setEditingLinkId(null);
    setLinkTitle('');
    setLinkUrl('');
    setLinkSubtitle('');
    setLinkPlatform('custom');
    setLinkIcon('link');
    setLinkActive(true);
    setShowLinkForm(false);
  };

  const openAddLinkForm = () => {
    resetLinkForm();
    setShowLinkForm(true);
  };

  const openEditLinkForm = (item: LinkItem) => {
    setEditingLinkId(item.id);
    setLinkTitle(item.title);
    setLinkUrl(item.url);
    setLinkSubtitle(item.subtitle);
    setLinkPlatform(item.platform);
    setLinkIcon(item.icon);
    setLinkActive(item.isActive);
    setShowLinkForm(true);
  };

  const handlePlatformChange = (platform: PlatformId) => {
    setLinkPlatform(platform);
    const preset = PLATFORM_PRESETS.find((p) => p.platform === platform);
    if (preset) {
      setLinkIcon(preset.defaultIcon);
      if (!linkTitle.trim() && platform !== 'custom') {
        setLinkTitle(preset.label);
      }
    }
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkTitle.trim() || !linkUrl.trim()) {
      showError('Link title and URL are required.');
      return;
    }
    try {
      if (editingLinkId) {
        await updateDraftLink(editingLinkId, {
          title: linkTitle.trim(),
          url: linkUrl.trim(),
          subtitle: linkSubtitle.trim(),
          platform: linkPlatform,
          icon: linkIcon,
          isActive: linkActive,
        });
        showSuccess('Link updated in draft.');
      } else {
        await addDraftLink({
          title: linkTitle.trim(),
          url: linkUrl.trim(),
          subtitle: linkSubtitle.trim(),
          platform: linkPlatform,
          icon: linkIcon,
          isActive: linkActive,
        });
        showSuccess('New link added to draft.');
      }
      resetLinkForm();
    } catch (err) {
      showError(err);
    }
  };

  const handleDropReorder = async (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    const ordered = draftLinks.slice().sort((a, b) => a.order - b.order);
    const fromIdx = ordered.findIndex((l) => l.id === draggedId);
    const toIdx = ordered.findIndex((l) => l.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;

    const [moved] = ordered.splice(fromIdx, 1);
    ordered.splice(toIdx, 0, moved);

    setDraggedId(null);
    setDragOverId(null);
    try {
      await reorderDraftLinks(ordered.map((l) => l.id));
      showSuccess('Link order updated.');
    } catch (err) {
      showError(err);
    }
  };

  const handleMoveStep = async (id: string, direction: -1 | 1) => {
    const ordered = draftLinks.slice().sort((a, b) => a.order - b.order);
    const idx = ordered.findIndex((l) => l.id === id);
    const nextIdx = idx + direction;
    if (idx === -1 || nextIdx < 0 || nextIdx >= ordered.length) return;

    const [moved] = ordered.splice(idx, 1);
    ordered.splice(nextIdx, 0, moved);
    try {
      await reorderDraftLinks(ordered.map((l) => l.id));
    } catch (err) {
      showError(err);
    }
  };

  const handleSaveDraft = async () => {
    if (!isValidSlugUsername(formConfig.username)) {
      showError('Username may only contain letters, numbers, dots, underscores, and hyphens.');
      return;
    }
    try {
      await saveDraftConfig(formConfig);
      showSuccess('Draft saved. Preview or publish when ready.');
    } catch (err) {
      showError(err);
    }
  };

  const handlePublish = async () => {
    if (!isValidSlugUsername(formConfig.username)) {
      showError('Username may only contain letters, numbers, dots, underscores, and hyphens.');
      return;
    }
    try {
      await publishChanges(formConfig);
      setPreviewMode('published');
      showSuccess('All changes are now live on your public sengraLINKS site.');
    } catch (err) {
      showError(err);
    }
  };

  const handleImageUpload = async (
    file: File | undefined,
    field: 'avatarUrl' | 'logoUrl',
  ) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, field === 'logoUrl' ? 256 : 400);
      setFormConfig((prev) => ({ ...prev, [field]: dataUrl }));
      showSuccess(field === 'avatarUrl' ? 'Profile image ready. Save or publish to apply.' : 'Logo ready. Save or publish to apply.');
    } catch (err) {
      showError(err);
    }
  };

  const sortedLinks = draftLinks.slice().sort((a, b) => a.order - b.order);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Top Admin Header */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            <span>Manage links, profile identity, and About sections</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {!hasPublishedRecord
                ? 'Not yet published'
                : hasUnpublishedChanges
                  ? 'Unpublished draft changes'
                  : 'All changes live'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setPreviewMode('draft');
              onNavigate('/');
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border hover:border-sky-400/50 transition-colors cursor-pointer whitespace-nowrap"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <Eye className="w-3.5 h-3.5 text-sky-400" />
            Preview Site
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/settings')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border hover:border-sky-400/50 transition-colors cursor-pointer whitespace-nowrap"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <Settings className="w-3.5 h-3.5" />
            Settings
          </button>

          <button
            type="button"
            disabled={busyAction}
            onClick={handlePublish}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shadow-lg shadow-blue-600/20"
          >
            <Rocket className="w-3.5 h-3.5" />
            {busyAction ? 'Publishing...' : 'Publish Changes'}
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

      {/* Workspace Tabs */}
      <div
        className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl border w-fit"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {(
          [
            { id: 'links', label: `Links (${sortedLinks.length})` },
            { id: 'profile', label: 'Profile & Logo' },
            { id: 'about', label: 'About Page' },
            { id: 'preview', label: 'Live Preview' },
          ] as { id: AdminTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === t.id ? 'bg-blue-600 text-white' : 'hover:text-sky-400'
            }`}
            style={activeTab !== t.id ? { color: 'var(--text-secondary)' } : undefined}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: LINKS MANAGER */}
      {activeTab === 'links' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold">Manage Social & Custom Links</h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Drag and drop rows (or use arrows) to rearrange link order. Unlimited links supported.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddLinkForm}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer whitespace-nowrap self-start"
            >
              <Plus className="w-4 h-4" />
              Add New Link
            </button>
          </div>

          {showLinkForm && (
            <form
              onSubmit={handleSaveLink}
              className="glass-card rounded-2xl p-5 sm:p-6 space-y-4 border-blue-500/30"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold">
                  {editingLinkId ? 'Edit Link' : 'Add New Link'}
                </h3>
                <button
                  type="button"
                  onClick={resetLinkForm}
                  className="text-xs hover:text-sky-400 cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Platform Preset
                  </label>
                  <select
                    value={linkPlatform}
                    onChange={(e) => handlePlatformChange(e.target.value as PlatformId)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {PLATFORM_PRESETS.map((p) => (
                      <option key={p.platform} value={p.platform}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Link Title
                  </label>
                  <input
                    type="text"
                    value={linkTitle}
                    onChange={(e) => setLinkTitle(e.target.value)}
                    maxLength={VALIDATION_LIMITS.linkTitleMax}
                    placeholder="e.g. YouTube Channel"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Destination URL
                  </label>
                  <input
                    type="text"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    maxLength={VALIDATION_LIMITS.linkUrlMax}
                    placeholder={
                      PLATFORM_PRESETS.find((p) => p.platform === linkPlatform)?.placeholderUrl ||
                      'https://example.com'
                    }
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Subtitle (Optional)
                  </label>
                  <input
                    type="text"
                    value={linkSubtitle}
                    onChange={(e) => setLinkSubtitle(e.target.value)}
                    maxLength={VALIDATION_LIMITS.linkSubtitleMax}
                    placeholder="Short description shown under the title"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                  Choose Icon
                </label>
                <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-15 gap-2">
                  {ICON_OPTIONS.map((opt) => {
                    const selected = linkIcon === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        title={opt.label}
                        onClick={() => setLinkIcon(opt.id)}
                        className={`p-2.5 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                          selected
                            ? 'bg-blue-600 text-white border-blue-400'
                            : 'hover:border-sky-400/50'
                        }`}
                        style={
                          !selected
                            ? {
                                backgroundColor: 'var(--bg-surface)',
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-secondary)',
                              }
                            : undefined
                        }
                      >
                        <LinkIcon icon={opt.id} className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={linkActive}
                    onChange={(e) => setLinkActive(e.target.checked)}
                    className="rounded accent-blue-600 w-4 h-4"
                  />
                  <span>Visible on public page</span>
                </label>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={resetLinkForm}
                    className="px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busyAction}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {editingLinkId ? 'Save Link Changes' : 'Add Link'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Draggable Links List */}
          <div className="space-y-2.5">
            {sortedLinks.map((item, idx) => (
              <div
                key={item.id}
                draggable
                onDragStart={() => setDraggedId(item.id)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverId(item.id);
                }}
                onDragLeave={() => setDragOverId(null)}
                onDrop={() => void handleDropReorder(item.id)}
                onDragEnd={() => {
                  setDraggedId(null);
                  setDragOverId(null);
                }}
                className={`glass-card rounded-2xl p-4 flex items-center justify-between gap-3 transition-all ${
                  draggedId === item.id ? 'opacity-50 scale-[0.99]' : ''
                } ${dragOverId === item.id && draggedId !== item.id ? 'border-sky-400 ring-1 ring-sky-400/40' : ''}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="p-1.5 rounded-lg cursor-grab active:cursor-grabbing shrink-0"
                    style={{ color: 'var(--text-muted)' }}
                    title="Drag to reorder"
                  >
                    <GripVertical className="w-4 h-4" />
                  </div>

                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent-bright)',
                    }}
                  >
                    <LinkIcon icon={item.icon} className="w-5 h-5" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-sm font-semibold truncate">
                        {item.title}
                      </h3>
                      {!item.isActive && (
                        <span className="text-[11px] font-mono-tabular text-amber-400">
                          · Hidden
                        </span>
                      )}
                    </div>
                    <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                      {item.url}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0 || busyAction}
                    onClick={() => void handleMoveStep(item.id, -1)}
                    aria-label={`Move ${item.title} up`}
                    className="p-2 rounded-lg hover:bg-white/10 disabled:opacity-30 transition-colors cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sortedLinks.length - 1 || busyAction}
                    onClick={() => void handleMoveStep(item.id, 1)}
                    aria-label={`Move ${item.title} down`}
                    className="p-2 rounded-lg hover:bg-white/10 disabled:opacity-30 transition-colors cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void updateDraftLink(item.id, { isActive: !item.isActive })}
                    title={item.isActive ? 'Hide link' : 'Show link'}
                    aria-label={item.isActive ? `Hide ${item.title}` : `Show ${item.title}`}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                    style={{ color: item.isActive ? 'var(--accent-bright)' : 'var(--text-muted)' }}
                  >
                    {item.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditLinkForm(item)}
                    aria-label={`Edit ${item.title}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium hover:bg-white/10 transition-colors cursor-pointer"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <Pencil className="w-3.5 h-3.5 text-sky-400" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void deleteDraftLink(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="p-2 rounded-lg hover:bg-red-500/15 hover:text-red-400 transition-colors cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 2: PROFILE & LOGO */}
      {activeTab === 'profile' && (
        <section className="glass-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
            <div>
              <h2 className="font-display text-lg font-semibold">Profile & Brand Identity</h2>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                Customize your avatar, geometric or uploaded logo, display name, handle, and bio.
              </p>
            </div>
            <button
              type="button"
              disabled={busyAction}
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors disabled:opacity-50 cursor-pointer self-start"
            >
              <Save className="w-3.5 h-3.5" />
              Save Draft
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Profile Picture Upload (Optional) */}
            <div className="p-4 rounded-2xl border space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <span className="text-xs font-semibold block">Profile Photo (Optional)</span>
              <div className="flex items-center gap-4">
                {formConfig.avatarUrl ? (
                  <img
                    src={formConfig.avatarUrl}
                    alt="Profile preview"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-full object-cover ring-2 ring-sky-400/50 bg-slate-900 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-[#07122E] ring-2 ring-sky-400/40 flex items-center justify-center shrink-0">
                    <BrandLogo
                      logoUrl={formConfig.logoUrl}
                      siteName={formConfig.siteName}
                      size="md"
                      showWordmark={false}
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-600/15 text-sky-400 hover:bg-blue-600/25 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    {formConfig.avatarUrl ? 'Change Photo' : 'Upload Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => void handleImageUpload(e.target.files?.[0], 'avatarUrl')}
                    />
                  </label>
                  {formConfig.avatarUrl && (
                    <button
                      type="button"
                      onClick={() => setFormConfig((prev) => ({ ...prev, avatarUrl: '' }))}
                      className="block text-[11px] text-red-400 hover:text-red-300 cursor-pointer"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
              </div>
              <input
                type="text"
                value={formConfig.avatarUrl.startsWith('data:') ? '' : formConfig.avatarUrl}
                onChange={(e) => setFormConfig((prev) => ({ ...prev, avatarUrl: e.target.value }))}
                placeholder="Or paste an image URL (https://...)"
                className="w-full px-3 py-2 rounded-xl text-xs border outline-none focus:border-sky-400"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            {/* Website Logo Upload */}
            <div className="p-4 rounded-2xl border space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <span className="text-xs font-semibold block">Website Logo</span>
              <div className="flex items-center gap-4">
                <BrandLogo logoUrl={formConfig.logoUrl} siteName={formConfig.siteName} showWordmark={false} size="lg" />
                <div className="space-y-2">
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-600/15 text-sky-400 hover:bg-blue-600/25 cursor-pointer transition-colors">
                    <ImagePlus className="w-3.5 h-3.5" />
                    Upload Logo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => void handleImageUpload(e.target.files?.[0], 'logoUrl')}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setFormConfig((prev) => ({ ...prev, logoUrl: '' }))}
                    className="block text-[11px] hover:text-sky-400 cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Use geometric blue & white mark
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={formConfig.logoUrl.startsWith('data:') ? '' : formConfig.logoUrl}
                onChange={(e) => setFormConfig((prev) => ({ ...prev, logoUrl: e.target.value }))}
                placeholder="Or paste logo image URL (https://...)"
                className="w-full px-3 py-2 rounded-xl text-xs border outline-none focus:border-sky-400"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Website Name
              </label>
              <input
                type="text"
                value={formConfig.siteName}
                onChange={(e) => setFormConfig((prev) => ({ ...prev, siteName: e.target.value }))}
                maxLength={VALIDATION_LIMITS.siteNameMax}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Display Name
              </label>
              <input
                type="text"
                value={formConfig.displayName}
                onChange={(e) => setFormConfig((prev) => ({ ...prev, displayName: e.target.value }))}
                maxLength={VALIDATION_LIMITS.displayNameMax}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Username Handle
              </label>
              <input
                type="text"
                value={formConfig.username}
                onChange={(e) => setFormConfig((prev) => ({ ...prev, username: e.target.value }))}
                maxLength={VALIDATION_LIMITS.usernameMax}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400 font-mono-tabular"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                Short Bio
              </label>
              <span className="text-[11px] font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
                {formConfig.bio.length}/{VALIDATION_LIMITS.bioMax}
              </span>
            </div>
            <textarea
              rows={3}
              value={formConfig.bio}
              onChange={(e) => setFormConfig((prev) => ({ ...prev, bio: e.target.value }))}
              maxLength={VALIDATION_LIMITS.bioMax}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400 resize-y"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {/* Background Style Selector */}
          <div className="pt-2 space-y-3">
            <label className="block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Page Background Style
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {BACKGROUND_PRESETS.map((bg) => {
                const selected = formConfig.backgroundStyle === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => setFormConfig((prev) => ({ ...prev, backgroundStyle: bg.id }))}
                    className={`text-left rounded-xl border overflow-hidden transition-all cursor-pointer ${
                      selected ? 'border-sky-400 ring-1 ring-sky-400/50' : 'hover:border-sky-400/40'
                    }`}
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: selected ? '#38BDF8' : 'var(--border-subtle)',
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
      )}

      {/* TAB 3: ABOUT PAGE EDITOR */}
      {activeTab === 'about' && (
        <section className="glass-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
            <div>
              <h2 className="font-display text-lg font-semibold">Edit About Page Sections</h2>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                All 7 sections sync directly to your dedicated About page once published.
              </p>
            </div>
            <button
              type="button"
              disabled={busyAction}
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors disabled:opacity-50 cursor-pointer self-start"
            >
              <Save className="w-3.5 h-3.5" />
              Save About Draft
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(
              [
                { key: 'aboutMe', label: '01. About Me', max: VALIDATION_LIMITS.aboutMeMax },
                { key: 'introduction', label: '02. My Introduction', max: VALIDATION_LIMITS.introductionMax },
                { key: 'journey', label: '03. My Journey', max: VALIDATION_LIMITS.journeyMax },
                { key: 'skillsInterests', label: '04. My Skills and Interests', max: VALIDATION_LIMITS.skillsInterestsMax },
                { key: 'achievements', label: '05. My Achievements', max: VALIDATION_LIMITS.achievementsMax },
                { key: 'goals', label: '06. My Goals', max: VALIDATION_LIMITS.goalsMax },
              ] as const
            ).map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {field.label}
                </label>
                <textarea
                  rows={4}
                  value={formConfig.about[field.key]}
                  maxLength={field.max}
                  onChange={(e) =>
                    setFormConfig((prev) => ({
                      ...prev,
                      about: { ...prev.about, [field.key]: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400 resize-y"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            ))}
          </div>

          <div className="pt-4 border-t space-y-4" style={{ borderColor: 'var(--border-subtle)' }}>
            <h3 className="font-display text-sm font-semibold">07. Contact Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Public Contact Email
                </label>
                <input
                  type="email"
                  value={formConfig.about.contactEmail}
                  maxLength={VALIDATION_LIMITS.contactEmailMax}
                  onChange={(e) =>
                    setFormConfig((prev) => ({
                      ...prev,
                      about: { ...prev.about, contactEmail: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Location / Timezone
                </label>
                <input
                  type="text"
                  value={formConfig.about.contactLocation}
                  maxLength={VALIDATION_LIMITS.contactLocationMax}
                  onChange={(e) =>
                    setFormConfig((prev) => ({
                      ...prev,
                      about: { ...prev.about, contactLocation: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Contact Note
              </label>
              <input
                type="text"
                value={formConfig.about.contactNote}
                maxLength={VALIDATION_LIMITS.contactNoteMax}
                onChange={(e) =>
                  setFormConfig((prev) => ({
                    ...prev,
                    about: { ...prev.about, contactNote: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: LIVE PREVIEW */}
      {activeTab === 'preview' && (
        <section className="glass-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold">Mobile Card Preview</h2>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                Previewing your current draft profile and active links before publishing.
              </p>
            </div>
            <button
              type="button"
              disabled={busyAction}
              onClick={handlePublish}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer self-start"
            >
              <Rocket className="w-3.5 h-3.5" />
              Publish Now
            </button>
          </div>

          <div className="max-w-sm mx-auto rounded-[2rem] border-4 border-slate-700/60 p-5 shadow-2xl space-y-5" style={{ backgroundColor: 'var(--bg-canvas)' }}>
            <div className="flex items-center justify-between">
              <BrandLogo logoUrl={formConfig.logoUrl} siteName={formConfig.siteName} size="sm" />
            </div>

            <div className="text-center space-y-2.5 pt-2">
              {formConfig.avatarUrl ? (
                <img
                  src={formConfig.avatarUrl}
                  alt={formConfig.displayName}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-full object-cover mx-auto ring-2 ring-sky-400/60"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-[#07122E] ring-2 ring-sky-400/50 flex items-center justify-center mx-auto">
                  <BrandLogo
                    logoUrl={formConfig.logoUrl}
                    siteName={formConfig.siteName}
                    size="lg"
                    showWordmark={false}
                  />
                </div>
              )}
              <div>
                <p className="font-display font-bold text-lg">{formConfig.displayName}</p>
                <p className="text-xs font-mono-tabular text-sky-400">@{formConfig.username}</p>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {formConfig.bio}
              </p>
            </div>

            <div className="space-y-2">
              {sortedLinks
                .filter((l) => l.isActive)
                .map((l) => (
                  <a
                    key={l.id}
                    href={sanitizeLinkUrl(l.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-card rounded-xl p-3 flex items-center gap-3 hover:border-sky-400/50"
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-bright)' }}
                    >
                      <LinkIcon icon={l.icon} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{l.title}</p>
                      {l.subtitle && (
                        <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                          {l.subtitle}
                        </p>
                      )}
                    </div>
                  </a>
                ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
