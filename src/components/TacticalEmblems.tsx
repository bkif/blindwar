import type { CharacterId } from '../data/blindWarData';

interface EmblemProps {
  characterId: CharacterId | 'masked';
  className?: string;
}

/**
 * Emblèmes géométriques tactiques sur mesure pour Blind War.
 * Style abstrait gravé (sans référence médiévale, militaire moderne ni cyberpunk).
 */
export function TacticalEmblem({ characterId, className = 'w-6 h-6' }: EmblemProps) {
  switch (characterId) {
    case 'masked':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M9.5 10.5C9.5 9.2 10.6 8.5 12 8.5C13.4 8.5 14.5 9.2 14.5 10.5C14.5 11.7 13.3 12.1 12.6 12.7C12.2 13 12 13.4 12 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="12" cy="16.7" r="0.8" fill="currentColor" />
        </svg>
      );

    case 'revelateur':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M2.5 12C5.2 7.8 8.4 6 12 6C15.6 6 18.8 7.8 21.5 12C18.8 16.2 15.6 18 12 18C8.4 18 5.2 16.2 2.5 12Z" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 2.5V4.5M12 19.5V21.5M4 4L5.5 5.5M18.5 18.5L20 20" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'builder':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M3 10H21M3 15H21M9 5V10M15 5V10M12 10V15M8 15V19M16 15V19" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );

    case 'bombardier':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4.5 4.5L9.5 9.5M19.5 4.5L14.5 9.5M4.5 19.5L9.5 14.5M19.5 19.5L14.5 14.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="9.5" y="9.5" width="5" height="5" transform="rotate(45 12 12)" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="5" cy="5" r="1.2" fill="currentColor" />
          <circle cx="19" cy="5" r="1.2" fill="currentColor" />
          <circle cx="5" cy="19" r="1.2" fill="currentColor" />
          <circle cx="19" cy="19" r="1.2" fill="currentColor" />
        </svg>
      );

    case 'phantom':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3V21" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2.5 2.5" strokeLinecap="round" />
          <path d="M4 12H19M15.5 8.5L19.5 12L15.5 15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="7" cy="12" r="2.2" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );

    case 'gardien':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3L19.5 6V12.2C19.5 16.6 16.3 19.8 12 21.2C7.7 19.8 4.5 16.6 4.5 12.2V6L12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12 7.5V16.5M8.5 11.5H15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'saboteur':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M6.5 6.5L17.5 17.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M12 8V10.5M12 13.5V16M8 12H10.5M13.5 12H16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'bodybuilder':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 9V15M7 7V17M17 7V17M20 9V15M7 12H17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <rect x="10" y="9.5" width="4" height="5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );

    case 'provocateur':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 3V7M12 17V21M3 12H7M17 12H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M9.8 5.2L12 7.4L14.2 5.2M9.8 18.8L12 16.6L14.2 18.8M5.2 9.8L7.4 12L5.2 14.2M18.8 9.8L16.6 12L18.8 14.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'dummy':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="5" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2.5" />
          <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );

    case 'flash':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M13.5 3L5.5 13H12L10.5 21L18.5 11H12L13.5 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );

    case 'escanor':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 2.5V5.5M12 18.5V21.5M2.5 12H5.5M18.5 12H21.5M5.3 5.3L7.5 7.5M16.5 16.5L18.7 18.7M18.7 5.3L16.5 7.5M7.5 16.5L5.3 18.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'assassin':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3L16.5 12L12 21L7.5 12L12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12 7.5V16.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'sniper':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="6.5" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
          <path d="M12 2.5V7M12 17V21.5M2.5 12H7M17 12H21.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'piegeur':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 15L8 10L12 14L16 10L20 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 18.5H20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="12" cy="6.5" r="1.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );

    case 'illusionniste':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="6" width="10" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
          <rect x="10" y="8" width="10" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2.5 2" />
        </svg>
      );

    case 'resurrecteur':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 19V6M8 10L12 6L16 10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.5 15.5C6.8 18.2 9.2 20 12 20C14.8 20 17.2 18.2 18.5 15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
  }
}
