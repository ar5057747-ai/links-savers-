export type SiteTheme = 'blue' | 'dark' | 'light';

export type BackgroundStyle = 'waves' | 'prism' | 'horizon' | 'architectural' | 'mesh';

export type PlatformId =
  | 'youtube'
  | 'instagram'
  | 'facebook'
  | 'whatsapp'
  | 'telegram'
  | 'website'
  | 'linkedin'
  | 'github'
  | 'x'
  | 'tiktok'
  | 'podcast'
  | 'email'
  | 'custom';

export type LinkIconId =
  | 'youtube'
  | 'instagram'
  | 'facebook'
  | 'whatsapp'
  | 'telegram'
  | 'globe'
  | 'briefcase'
  | 'code'
  | 'mic'
  | 'mail'
  | 'video'
  | 'book'
  | 'compass'
  | 'layers'
  | 'link';

export interface AboutSectionData {
  aboutMe: string;
  introduction: string;
  journey: string;
  skillsInterests: string;
  achievements: string;
  goals: string;
  contactEmail: string;
  contactLocation: string;
  contactNote: string;
}

export interface SiteConfig {
  siteName: string;
  logoUrl: string;
  displayName: string;
  username: string;
  bio: string;
  avatarUrl: string;
  theme: SiteTheme;
  backgroundStyle: BackgroundStyle;
  about: AboutSectionData;
  ownerUid: string;
  updatedAt?: unknown;
}

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  subtitle: string;
  platform: PlatformId;
  icon: LinkIconId;
  order: number;
  isActive: boolean;
  ownerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const VALIDATION_LIMITS = {
  siteNameMin: 1,
  siteNameMax: 60,
  logoUrlMax: 180000,
  displayNameMin: 1,
  displayNameMax: 80,
  usernameMin: 1,
  usernameMax: 40,
  usernamePattern: /^[a-zA-Z0-9._-]+$/,
  bioMax: 320,
  avatarUrlMax: 180000,
  aboutMeMax: 2000,
  introductionMax: 2000,
  journeyMax: 3000,
  skillsInterestsMax: 2000,
  achievementsMax: 2000,
  goalsMax: 2000,
  contactEmailMax: 160,
  contactLocationMax: 120,
  contactNoteMax: 500,
  linkTitleMin: 1,
  linkTitleMax: 80,
  linkUrlMin: 1,
  linkUrlMax: 500,
  linkSubtitleMax: 120,
  idPattern: /^[a-zA-Z0-9_-]+$/,
} as const;

export const HERO_BACKDROP_IMAGE = '/src/assets/images/hero_backdrop_navy_1797130815528.jpg';

export const BACKGROUND_PRESETS: {
  id: BackgroundStyle;
  name: string;
  description: string;
  imageUrl: string | null;
}[] = [
  {
    id: 'waves',
    name: 'Cobalt Waves',
    description: 'Flowing midnight glass waves with electric blue rim light',
    imageUrl: '/src/assets/images/bg_cobalt_waves_1797131312643.jpg',
  },
  {
    id: 'prism',
    name: 'Sapphire Prism',
    description: 'Faceted dark sapphire geometric crystal planes',
    imageUrl: '/src/assets/images/bg_sapphire_prism_1797131314349.jpg',
  },
  {
    id: 'horizon',
    name: 'Navy Horizon',
    description: 'Concentric electric blue light arcs on obsidian navy',
    imageUrl: '/src/assets/images/bg_navy_horizon_1797131313159.jpg',
  },
  {
    id: 'architectural',
    name: 'Glass Planes',
    description: 'Architectural dark glass refractions & structural depth',
    imageUrl: HERO_BACKDROP_IMAGE,
  },
  {
    id: 'mesh',
    name: 'Minimal Grid',
    description: 'Clean coordinate grid with soft radial cobalt glow',
    imageUrl: null,
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  siteName: 'sengraLINKS',
  logoUrl: '',
  displayName: 'Sengra Studio',
  username: 'sengralinks',
  bio: 'Digital architect, independent creator, and systems builder crafting clean web experiences and thoughtful media.',
  avatarUrl: '',
  theme: 'blue',
  backgroundStyle: 'waves',
  about: {
    aboutMe:
      'I work at the intersection of digital product design, independent publishing, and modern web engineering—turning complex ideas into clear, durable tools.',
    introduction:
      'Welcome to sengraLINKS, my central hub for everything I build, publish, and share across the web. Every project and social channel lives here in one curated space.',
    journey:
      'What started as a personal notebook of experiments in interface design evolved into a multi-year practice spanning creative direction, front-end architecture, and community storytelling.',
    skillsInterests:
      'Interface Architecture · Design Systems · Full-Stack Web Engineering · Visual Storytelling · Technical Writing · Open Standards',
    achievements:
      'Built and shipped digital products used by creators worldwide, published technical breakdowns on modern engineering craft, and mentored emerging builders.',
    goals:
      'Continuing to ship independent software with lasting utility, collaborating with ambitious teams, and sharing transparent notes on design and technology.',
    contactEmail: 'hello@sengralinks.com',
    contactLocation: 'Remote · Worldwide',
    contactNote: 'Open for advisory conversations, speaking invitations, and collaborative digital projects.',
  },
  ownerUid: '',
};

export const DEFAULT_STARTER_LINKS: Omit<LinkItem, 'ownerUid' | 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'youtube',
    title: 'YouTube',
    url: 'https://www.youtube.com',
    subtitle: 'Long-form essays, studio breakdowns & tutorials',
    platform: 'youtube',
    icon: 'youtube',
    order: 0,
    isActive: true,
  },
  {
    id: 'instagram',
    title: 'Instagram',
    url: 'https://www.instagram.com',
    subtitle: 'Visual studies, behind-the-scenes & daily frames',
    platform: 'instagram',
    icon: 'instagram',
    order: 1,
    isActive: true,
  },
  {
    id: 'facebook',
    title: 'Facebook',
    url: 'https://www.facebook.com',
    subtitle: 'Community updates, events & public announcements',
    platform: 'facebook',
    icon: 'facebook',
    order: 2,
    isActive: true,
  },
  {
    id: 'whatsapp',
    title: 'WhatsApp',
    url: 'https://wa.me/',
    subtitle: 'Direct business inquiries and quick collaborations',
    platform: 'whatsapp',
    icon: 'whatsapp',
    order: 3,
    isActive: true,
  },
  {
    id: 'telegram',
    title: 'Telegram',
    url: 'https://t.me/',
    subtitle: 'Broadcast channel for releases and reading notes',
    platform: 'telegram',
    icon: 'telegram',
    order: 4,
    isActive: true,
  },
  {
    id: 'website',
    title: 'Personal Website',
    url: 'https://example.com',
    subtitle: 'Selected case studies, essays & full archive',
    platform: 'website',
    icon: 'globe',
    order: 5,
    isActive: true,
  },
];
