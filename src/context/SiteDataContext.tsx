import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { sanitizeLinkUrl } from '../lib/imageUtils';
import {
  DEFAULT_SITE_CONFIG,
  DEFAULT_STARTER_LINKS,
  VALIDATION_LIMITS,
  type LinkItem,
  type SiteConfig,
} from '../types/site';
import { useAuth } from './AuthContext';

export type PreviewMode = 'published' | 'draft';

interface SiteDataContextValue {
  loading: boolean;
  publicConfig: SiteConfig;
  publicLinks: LinkItem[];
  draftConfig: SiteConfig;
  draftLinks: LinkItem[];
  hasPublishedRecord: boolean;
  hasUnpublishedChanges: boolean;
  previewMode: PreviewMode;
  setPreviewMode: (mode: PreviewMode) => void;
  activeConfig: SiteConfig;
  activeLinks: LinkItem[];
  busyAction: boolean;
  saveDraftConfig: (next: SiteConfig) => Promise<void>;
  addDraftLink: (input: Omit<LinkItem, 'id' | 'ownerUid' | 'order' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateDraftLink: (id: string, patch: Partial<LinkItem>) => Promise<void>;
  deleteDraftLink: (id: string) => Promise<void>;
  reorderDraftLinks: (orderedIds: string[]) => Promise<void>;
  publishChanges: (overrideConfig?: SiteConfig) => Promise<void>;
  initializeStarterSite: () => Promise<void>;
  refreshSiteData: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

function normalizeSiteConfig(raw: Record<string, unknown>, ownerFallback = ''): SiteConfig {
  const aboutRaw = (raw.about as Record<string, unknown>) || {};
  const bg = raw.backgroundStyle;
  const validBg =
    bg === 'waves' || bg === 'prism' || bg === 'horizon' || bg === 'architectural' || bg === 'mesh'
      ? bg
      : 'waves';
  return {
    siteName: String(raw.siteName || DEFAULT_SITE_CONFIG.siteName).slice(0, VALIDATION_LIMITS.siteNameMax),
    logoUrl: String(raw.logoUrl ?? '').slice(0, VALIDATION_LIMITS.logoUrlMax),
    displayName: String(raw.displayName || DEFAULT_SITE_CONFIG.displayName).slice(0, VALIDATION_LIMITS.displayNameMax),
    username: String(raw.username || DEFAULT_SITE_CONFIG.username).slice(0, VALIDATION_LIMITS.usernameMax),
    bio: String(raw.bio ?? DEFAULT_SITE_CONFIG.bio).slice(0, VALIDATION_LIMITS.bioMax),
    avatarUrl: String(raw.avatarUrl ?? DEFAULT_SITE_CONFIG.avatarUrl).slice(0, VALIDATION_LIMITS.avatarUrlMax),
    theme: raw.theme === 'dark' || raw.theme === 'light' || raw.theme === 'blue' ? raw.theme : 'blue',
    backgroundStyle: validBg,
    about: {
      aboutMe: String(aboutRaw.aboutMe ?? DEFAULT_SITE_CONFIG.about.aboutMe).slice(0, VALIDATION_LIMITS.aboutMeMax),
      introduction: String(aboutRaw.introduction ?? DEFAULT_SITE_CONFIG.about.introduction).slice(0, VALIDATION_LIMITS.introductionMax),
      journey: String(aboutRaw.journey ?? DEFAULT_SITE_CONFIG.about.journey).slice(0, VALIDATION_LIMITS.journeyMax),
      skillsInterests: String(aboutRaw.skillsInterests ?? DEFAULT_SITE_CONFIG.about.skillsInterests).slice(0, VALIDATION_LIMITS.skillsInterestsMax),
      achievements: String(aboutRaw.achievements ?? DEFAULT_SITE_CONFIG.about.achievements).slice(0, VALIDATION_LIMITS.achievementsMax),
      goals: String(aboutRaw.goals ?? DEFAULT_SITE_CONFIG.about.goals).slice(0, VALIDATION_LIMITS.goalsMax),
      contactEmail: String(aboutRaw.contactEmail ?? DEFAULT_SITE_CONFIG.about.contactEmail).slice(0, VALIDATION_LIMITS.contactEmailMax),
      contactLocation: String(aboutRaw.contactLocation ?? DEFAULT_SITE_CONFIG.about.contactLocation).slice(0, VALIDATION_LIMITS.contactLocationMax),
      contactNote: String(aboutRaw.contactNote ?? DEFAULT_SITE_CONFIG.about.contactNote).slice(0, VALIDATION_LIMITS.contactNoteMax),
    },
    ownerUid: String(raw.ownerUid || ownerFallback),
    updatedAt: raw.updatedAt,
  };
}

function buildValidatedConfigPayload(cfg: SiteConfig, ownerUid: string) {
  const cleanUsername = cfg.username.trim().replace(/[^a-zA-Z0-9._-]/g, '') || 'sengralinks';
  const validBg =
    cfg.backgroundStyle === 'prism' ||
    cfg.backgroundStyle === 'horizon' ||
    cfg.backgroundStyle === 'architectural' ||
    cfg.backgroundStyle === 'mesh'
      ? cfg.backgroundStyle
      : 'waves';
  return {
    siteName: (cfg.siteName.trim() || 'sengraLINKS').slice(0, VALIDATION_LIMITS.siteNameMax),
    logoUrl: (cfg.logoUrl || '').slice(0, VALIDATION_LIMITS.logoUrlMax),
    displayName: (cfg.displayName.trim() || 'Sengra Studio').slice(0, VALIDATION_LIMITS.displayNameMax),
    username: cleanUsername.slice(0, VALIDATION_LIMITS.usernameMax),
    bio: (cfg.bio || '').slice(0, VALIDATION_LIMITS.bioMax),
    avatarUrl: (cfg.avatarUrl || '').slice(0, VALIDATION_LIMITS.avatarUrlMax),
    theme: cfg.theme === 'dark' || cfg.theme === 'light' ? cfg.theme : 'blue',
    backgroundStyle: validBg,
    about: {
      aboutMe: (cfg.about.aboutMe || '').slice(0, VALIDATION_LIMITS.aboutMeMax),
      introduction: (cfg.about.introduction || '').slice(0, VALIDATION_LIMITS.introductionMax),
      journey: (cfg.about.journey || '').slice(0, VALIDATION_LIMITS.journeyMax),
      skillsInterests: (cfg.about.skillsInterests || '').slice(0, VALIDATION_LIMITS.skillsInterestsMax),
      achievements: (cfg.about.achievements || '').slice(0, VALIDATION_LIMITS.achievementsMax),
      goals: (cfg.about.goals || '').slice(0, VALIDATION_LIMITS.goalsMax),
      contactEmail: (cfg.about.contactEmail || '').slice(0, VALIDATION_LIMITS.contactEmailMax),
      contactLocation: (cfg.about.contactLocation || '').slice(0, VALIDATION_LIMITS.contactLocationMax),
      contactNote: (cfg.about.contactNote || '').slice(0, VALIDATION_LIMITS.contactNoteMax),
    },
    ownerUid,
    updatedAt: serverTimestamp(),
  };
}

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const { user, authReady, isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState(false);
  const [hasPublishedRecord, setHasPublishedRecord] = useState(false);
  const [publicConfig, setPublicConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [publicLinks, setPublicLinks] = useState<LinkItem[]>(
    DEFAULT_STARTER_LINKS.map((l) => ({ ...l, ownerUid: '' })),
  );
  const [draftConfig, setDraftConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [draftLinks, setDraftLinks] = useState<LinkItem[]>(
    DEFAULT_STARTER_LINKS.map((l) => ({ ...l, ownerUid: '' })),
  );
  const [hasDraftRecord, setHasDraftRecord] = useState(false);
  const [previewMode, setPreviewMode] = useState<PreviewMode>('published');

  const refreshSiteData = useCallback(async () => {
    setLoading(true);
    try {
      let resolvedPublicConfig = DEFAULT_SITE_CONFIG;
      let resolvedPublicLinks: LinkItem[] = DEFAULT_STARTER_LINKS.map((l) => ({ ...l, ownerUid: '' }));
      let pubExists = false;

      try {
        const pubSnap = await getDoc(doc(db, 'site', 'public'));
        if (pubSnap.exists()) {
          pubExists = true;
          resolvedPublicConfig = normalizeSiteConfig(pubSnap.data());
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, 'site/public');
      }

      if (pubExists) {
        try {
          const pubLinksQuery = query(
            collection(db, 'site', 'public', 'links'),
            where('isActive', '==', true),
            limit(100),
          );
          const linksSnap = await getDocs(pubLinksQuery);
          resolvedPublicLinks = linksSnap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<LinkItem, 'id'>) }))
            .sort((a, b) => a.order - b.order);
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'site/public/links');
        }
      }

      setHasPublishedRecord(pubExists);
      setPublicConfig(resolvedPublicConfig);
      setPublicLinks(resolvedPublicLinks);

      if (authReady && isAdmin && user) {
        let draftExists = false;
        let resolvedDraftConfig = { ...resolvedPublicConfig, ownerUid: resolvedPublicConfig.ownerUid || user.uid };
        let resolvedDraftLinks = resolvedPublicLinks.map((l) => ({
          ...l,
          ownerUid: l.ownerUid || user.uid,
        }));

        try {
          const draftSnap = await getDoc(doc(db, 'site', 'draft'));
          if (draftSnap.exists()) {
            draftExists = true;
            resolvedDraftConfig = normalizeSiteConfig(draftSnap.data(), user.uid);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, 'site/draft');
        }

        if (draftExists) {
          try {
            const draftLinksQuery = query(collection(db, 'site', 'draft', 'links'), limit(100));
            const draftLinksSnap = await getDocs(draftLinksQuery);
            resolvedDraftLinks = draftLinksSnap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<LinkItem, 'id'>) }))
              .sort((a, b) => a.order - b.order);
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, 'site/draft/links');
          }
        }

        setHasDraftRecord(draftExists);
        setDraftConfig(resolvedDraftConfig);
        setDraftLinks(resolvedDraftLinks);
      } else {
        setHasDraftRecord(false);
        setDraftConfig(resolvedPublicConfig);
        setDraftLinks(resolvedPublicLinks);
        setPreviewMode('published');
      }
    } finally {
      setLoading(false);
    }
  }, [authReady, isAdmin, user]);

  useEffect(() => {
    void refreshSiteData();
  }, [refreshSiteData]);

  const activeConfig = useMemo(
    () => (isAdmin && previewMode === 'draft' ? draftConfig : publicConfig),
    [isAdmin, previewMode, draftConfig, publicConfig],
  );

  const activeLinks = useMemo(() => {
    const source = isAdmin && previewMode === 'draft' ? draftLinks : publicLinks;
    return source.filter((l) => l.isActive).sort((a, b) => a.order - b.order);
  }, [isAdmin, previewMode, draftLinks, publicLinks]);

  const hasUnpublishedChanges = useMemo(() => {
    if (!isAdmin) return false;
    if (!hasPublishedRecord || !hasDraftRecord) return true;
    const configChanged =
      draftConfig.siteName !== publicConfig.siteName ||
      draftConfig.logoUrl !== publicConfig.logoUrl ||
      draftConfig.displayName !== publicConfig.displayName ||
      draftConfig.username !== publicConfig.username ||
      draftConfig.bio !== publicConfig.bio ||
      draftConfig.avatarUrl !== publicConfig.avatarUrl ||
      draftConfig.theme !== publicConfig.theme ||
      draftConfig.backgroundStyle !== publicConfig.backgroundStyle ||
      JSON.stringify(draftConfig.about) !== JSON.stringify(publicConfig.about);

    if (configChanged) return true;

    const cleanLinks = (arr: LinkItem[]) =>
      arr
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((l) => `${l.id}|${l.title}|${l.url}|${l.subtitle}|${l.platform}|${l.icon}|${l.order}|${l.isActive}`);

    return JSON.stringify(cleanLinks(draftLinks)) !== JSON.stringify(cleanLinks(publicLinks));
  }, [isAdmin, hasPublishedRecord, hasDraftRecord, draftConfig, publicConfig, draftLinks, publicLinks]);

  // Synchronize HTML theme attribute, page title, and meta description
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', activeConfig.theme);
    if (activeConfig.theme === 'light') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }

    document.title = `${activeConfig.siteName} – ${activeConfig.displayName} (@${activeConfig.username})`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && activeConfig.bio) {
      metaDesc.setAttribute('content', activeConfig.bio);
    }
  }, [activeConfig.theme, activeConfig.siteName, activeConfig.displayName, activeConfig.username, activeConfig.bio]);

  const ensureDraftSeededInFirestore = useCallback(async () => {
    if (!user) throw new Error('Authentication required.');
    const draftSnap = await getDoc(doc(db, 'site', 'draft'));
    if (!draftSnap.exists()) {
      const ownerId = draftConfig.ownerUid || user.uid;
      await setDoc(doc(db, 'site', 'draft'), buildValidatedConfigPayload(draftConfig, ownerId));
      const batch = writeBatch(db);
      draftLinks.forEach((l, idx) => {
        const cleanId = l.id.replace(/[^a-zA-Z0-9_-]/g, '') || `link_${idx}`;
        batch.set(doc(db, 'site', 'draft', 'links', cleanId), {
          title: l.title.slice(0, VALIDATION_LIMITS.linkTitleMax),
          url: sanitizeLinkUrl(l.url).slice(0, VALIDATION_LIMITS.linkUrlMax),
          subtitle: (l.subtitle || '').slice(0, VALIDATION_LIMITS.linkSubtitleMax),
          platform: l.platform,
          icon: l.icon,
          order: idx,
          isActive: l.isActive,
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      setHasDraftRecord(true);
    }
  }, [user, draftConfig, draftLinks]);

  const saveDraftConfig = async (next: SiteConfig) => {
    if (!user || !isAdmin) throw new Error('Only the verified owner can edit site settings.');
    setBusyAction(true);
    try {
      await ensureDraftSeededInFirestore();
      const ownerId = next.ownerUid || user.uid;
      const payload = buildValidatedConfigPayload(next, ownerId);
      await setDoc(doc(db, 'site', 'draft'), payload, { merge: true });
      setDraftConfig({ ...next, ownerUid: ownerId });
      setHasDraftRecord(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'site/draft');
    } finally {
      setBusyAction(false);
    }
  };

  const addDraftLink = async (
    input: Omit<LinkItem, 'id' | 'ownerUid' | 'order' | 'createdAt' | 'updatedAt'>,
  ) => {
    if (!user || !isAdmin) throw new Error('Only the verified owner can add links.');
    setBusyAction(true);
    try {
      await ensureDraftSeededInFirestore();
      const newId = `lnk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      const nextOrder = draftLinks.length;
      const payload = {
        title: input.title.trim().slice(0, VALIDATION_LIMITS.linkTitleMax),
        url: sanitizeLinkUrl(input.url).slice(0, VALIDATION_LIMITS.linkUrlMax),
        subtitle: (input.subtitle || '').trim().slice(0, VALIDATION_LIMITS.linkSubtitleMax),
        platform: input.platform,
        icon: input.icon,
        order: nextOrder,
        isActive: input.isActive,
        ownerUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'site', 'draft', 'links', newId), payload);
      setDraftLinks((prev) => [...prev, { id: newId, ...payload }]);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'site/draft/links');
    } finally {
      setBusyAction(false);
    }
  };

  const updateDraftLink = async (id: string, patch: Partial<LinkItem>) => {
    if (!user || !isAdmin) throw new Error('Only the verified owner can update links.');
    const existing = draftLinks.find((l) => l.id === id);
    if (!existing) return;
    setBusyAction(true);
    try {
      await ensureDraftSeededInFirestore();
      const merged: LinkItem = { ...existing, ...patch };
      await setDoc(
        doc(db, 'site', 'draft', 'links', id),
        {
          title: merged.title.trim().slice(0, VALIDATION_LIMITS.linkTitleMax),
          url: sanitizeLinkUrl(merged.url).slice(0, VALIDATION_LIMITS.linkUrlMax),
          subtitle: (merged.subtitle || '').trim().slice(0, VALIDATION_LIMITS.linkSubtitleMax),
          platform: merged.platform,
          icon: merged.icon,
          order: merged.order,
          isActive: merged.isActive,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
      setDraftLinks((prev) => prev.map((l) => (l.id === id ? merged : l)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `site/draft/links/${id}`);
    } finally {
      setBusyAction(false);
    }
  };

  const deleteDraftLink = async (id: string) => {
    if (!user || !isAdmin) throw new Error('Only the verified owner can delete links.');
    setBusyAction(true);
    try {
      await ensureDraftSeededInFirestore();
      await deleteDoc(doc(db, 'site', 'draft', 'links', id));
      const remaining = draftLinks
        .filter((l) => l.id !== id)
        .sort((a, b) => a.order - b.order)
        .map((l, idx) => ({ ...l, order: idx }));

      if (remaining.length > 0) {
        const batch = writeBatch(db);
        remaining.forEach((l) => {
          batch.update(doc(db, 'site', 'draft', 'links', l.id), {
            order: l.order,
            updatedAt: serverTimestamp(),
          });
        });
        await batch.commit();
      }
      setDraftLinks(remaining);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `site/draft/links/${id}`);
    } finally {
      setBusyAction(false);
    }
  };

  const reorderDraftLinks = async (orderedIds: string[]) => {
    if (!user || !isAdmin) throw new Error('Only the verified owner can reorder links.');
    const mapById = new Map(draftLinks.map((l) => [l.id, l]));
    const reordered: LinkItem[] = orderedIds
      .map((id, idx) => {
        const item = mapById.get(id);
        return item ? { ...item, order: idx } : null;
      })
      .filter((x): x is LinkItem => Boolean(x));

    setDraftLinks(reordered);
    setBusyAction(true);
    try {
      await ensureDraftSeededInFirestore();
      const batch = writeBatch(db);
      reordered.forEach((l) => {
        batch.update(doc(db, 'site', 'draft', 'links', l.id), {
          order: l.order,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'site/draft/links');
    } finally {
      setBusyAction(false);
    }
  };

  const publishChanges = async (overrideConfig?: SiteConfig) => {
    if (!user || !isAdmin) throw new Error('Only the verified owner can publish changes.');
    setBusyAction(true);
    try {
      const targetCfg = overrideConfig ?? draftConfig;
      const ownerId = publicConfig.ownerUid || targetCfg.ownerUid || user.uid;
      const payload = buildValidatedConfigPayload(targetCfg, ownerId);

      // Persist draft first
      await setDoc(doc(db, 'site', 'draft'), payload, { merge: true });
      // Persist public config
      await setDoc(doc(db, 'site', 'public'), payload, { merge: true });

      // Sync links from draftLinks to site/public/links
      const existingPubSnap = await getDocs(query(collection(db, 'site', 'public', 'links'), limit(100)));
      const draftIds = new Set(draftLinks.map((l) => l.id));

      const batch = writeBatch(db);
      existingPubSnap.docs.forEach((d) => {
        if (!draftIds.has(d.id)) {
          batch.delete(d.ref);
        }
      });

      const existingPubMap = new Map(existingPubSnap.docs.map((d) => [d.id, d.data()]));

      draftLinks
        .slice()
        .sort((a, b) => a.order - b.order)
        .forEach((l, idx) => {
          const ref = doc(db, 'site', 'public', 'links', l.id);
          const prev = existingPubMap.get(l.id);
          if (prev) {
            batch.update(ref, {
              title: l.title.trim().slice(0, VALIDATION_LIMITS.linkTitleMax),
              url: sanitizeLinkUrl(l.url).slice(0, VALIDATION_LIMITS.linkUrlMax),
              subtitle: (l.subtitle || '').trim().slice(0, VALIDATION_LIMITS.linkSubtitleMax),
              platform: l.platform,
              icon: l.icon,
              order: idx,
              isActive: l.isActive,
              updatedAt: serverTimestamp(),
            });
          } else {
            batch.set(ref, {
              title: l.title.trim().slice(0, VALIDATION_LIMITS.linkTitleMax),
              url: sanitizeLinkUrl(l.url).slice(0, VALIDATION_LIMITS.linkUrlMax),
              subtitle: (l.subtitle || '').trim().slice(0, VALIDATION_LIMITS.linkSubtitleMax),
              platform: l.platform,
              icon: l.icon,
              order: idx,
              isActive: l.isActive,
              ownerUid: ownerId,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        });

      await batch.commit();

      const updatedNormalized: SiteConfig = { ...targetCfg, ownerUid: ownerId };
      setDraftConfig(updatedNormalized);
      setPublicConfig(updatedNormalized);
      setPublicLinks(draftLinks.filter((l) => l.isActive).sort((a, b) => a.order - b.order));
      setHasPublishedRecord(true);
      setHasDraftRecord(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'site/public');
    } finally {
      setBusyAction(false);
    }
  };

  const initializeStarterSite = async () => {
    await publishChanges(draftConfig);
  };

  return (
    <SiteDataContext.Provider
      value={{
        loading,
        publicConfig,
        publicLinks,
        draftConfig,
        draftLinks,
        hasPublishedRecord,
        hasUnpublishedChanges,
        previewMode,
        setPreviewMode,
        activeConfig,
        activeLinks,
        busyAction,
        saveDraftConfig,
        addDraftLink,
        updateDraftLink,
        deleteDraftLink,
        reorderDraftLinks,
        publishChanges,
        initializeStarterSite,
        refreshSiteData,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used inside SiteDataProvider.');
  return ctx;
}
