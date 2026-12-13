import {
  BookOpen,
  Briefcase,
  Code2,
  Compass,
  Globe,
  Layers,
  Link2,
  Mail,
  Mic,
  Video,
} from 'lucide-react';
import type { LinkIconId } from '../types/site';

interface LinkIconProps {
  icon: LinkIconId;
  className?: string;
}

export function LinkIcon({ icon, className = 'w-5 h-5' }: LinkIconProps) {
  switch (icon) {
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5.5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.6v3h2.7v8h3.2Z" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5Z" />
          <path d="M9.5 8.8c.2-.4.5-.4.8-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .5-.1.6l-.5.5c.5.9 1.3 1.7 2.2 2.2l.5-.5c.2-.2.4-.2.6-.1l1.7.7c.3.1.4.3.4.5v.5c0 .3 0 .6-.4.8-.6.4-1.6.6-2.9.1-1.9-.7-3.6-2.4-4.3-4.3-.5-1.3-.3-2.3.1-2.9Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M21.9 4.4 18.8 19c-.2 1-.8 1.3-1.7.8l-4.6-3.4-2.2 2.1c-.2.2-.5.4-.9.4l.3-4.7 8.5-7.7c.4-.3-.1-.5-.6-.2L7.1 12.9l-4.5-1.4c-1-.3-1-.9.2-1.4L20.5 3.3c.8-.3 1.6.2 1.4 1.1Z" />
        </svg>
      );
    case 'globe':
      return <Globe className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'mic':
      return <Mic className={className} />;
    case 'mail':
      return <Mail className={className} />;
    case 'video':
      return <Video className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'layers':
      return <Layers className={className} />;
    default:
      return <Link2 className={className} />;
  }
}

export const ICON_OPTIONS: { id: LinkIconId; label: string }[] = [
  { id: 'youtube', label: 'YouTube' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'telegram', label: 'Telegram' },
  { id: 'globe', label: 'Website / Globe' },
  { id: 'briefcase', label: 'Portfolio / Work' },
  { id: 'code', label: 'GitHub / Code' },
  { id: 'mic', label: 'Podcast / Audio' },
  { id: 'mail', label: 'Email / Contact' },
  { id: 'video', label: 'Video / Reel' },
  { id: 'book', label: 'Blog / Writing' },
  { id: 'compass', label: 'Community / Explore' },
  { id: 'layers', label: 'Resources / Stack' },
  { id: 'link', label: 'Custom Link' },
];
