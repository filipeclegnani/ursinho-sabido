import React from 'react';
import type { AreaId } from '../types/game';

export const MinigameBadgeIcon: React.FC<{ iconKey: string; color: string; size?: number }> = ({
  iconKey,
  color,
  size = 36,
}) => {
  switch (iconKey) {
    case 'shapes':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <circle cx="13" cy="14" r="8" fill="#EF4444" />
          <rect x="21" y="6" width="14" height="14" rx="2" fill="#3B82F6" />
          <polygon points="20,21 31,37 9,37" fill="#F59E0B" />
        </svg>
      );
    case 'paint':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <rect x="9" y="13" width="22" height="21" rx="4" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
          <path d="M9 17 Q20 25 31 17 L31 13 L9 13 Z" fill="#F59E0B" />
          <path d="M15 6 L28 19 L25 22 L12 9 Z" fill="#7C431E" />
          <circle cx="29" cy="21" r="4" fill="#EF4444" />
        </svg>
      );
    case 'sizes':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <circle cx="14" cy="22" r="11" fill={color} />
          <circle cx="31" cy="28" r="5.5" fill="#F59E0B" />
        </svg>
      );
    case 'spatial':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <rect x="8" y="18" width="24" height="16" rx="3" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="20" cy="14" r="7" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
        </svg>
      );
    case 'cup':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <path d="M11 8 L29 8 L26 34 L14 34 Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M13 19 L27 19 L25.5 33 L14.5 33 Z" fill="#38BDF8" />
        </svg>
      );
    case 'match':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <circle cx="12" cy="16" r="7" fill="#EF4444" />
          <circle cx="28" cy="16" r="7" fill="#EF4444" />
          <polygon points="20,24 27,36 13,36" fill="#FBBF24" />
        </svg>
      );
    case 'moreless':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <circle cx="10" cy="14" r="4" fill="#F59E0B" />
          <circle cx="17" cy="14" r="4" fill="#F59E0B" />
          <circle cx="10" cy="22" r="4" fill="#F59E0B" />
          <circle cx="17" cy="22" r="4" fill="#F59E0B" />
          <circle cx="31" cy="22" r="4.5" fill="#EA580C" />
        </svg>
      );
    case 'sort':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <path d="M5 20 L18 20 L16 33 L7 33 Z" fill="#F87171" stroke="#991B1B" strokeWidth="2" />
          <path d="M22 20 L35 20 L33 33 L24 33 Z" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="2" />
          <circle cx="11.5" cy="12" r="5" fill="#EF4444" />
          <circle cx="28.5" cy="12" r="5" fill="#3B82F6" />
        </svg>
      );
    case 'rings':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <rect x="18" y="6" width="4" height="28" rx="2" fill="#92400E" />
          <rect x="7" y="27" width="26" height="6" rx="3" fill="#EF4444" />
          <rect x="10" y="20" width="20" height="6" rx="3" fill="#F59E0B" />
          <rect x="13" y="13" width="14" height="6" rx="3" fill="#10B981" />
        </svg>
      );
    case 'snack':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <path d="M10 26 Q18 32 30 16 Q32 10 28 8 Q26 16 14 23 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          <ellipse cx="20" cy="31" rx="13" ry="4" fill="#E5E7EB" stroke="#9CA3AF" strokeWidth="1.5" />
        </svg>
      );
    case 'bubbles':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <circle cx="16" cy="23" r="10" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" opacity="0.9" />
          <circle cx="13" cy="19" r="3" fill="#FFFFFF" />
          <circle cx="29" cy="13" r="6" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" opacity="0.9" />
          <circle cx="27" cy="11" r="1.8" fill="#FFFFFF" />
        </svg>
      );
    case 'bath':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <rect x="8" y="17" width="24" height="14" rx="5" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
          <circle cx="14" cy="13" r="4" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
          <circle cx="22" cy="10" r="5" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
          <circle cx="28" cy="14" r="3.5" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
        </svg>
      );
    case 'daynight':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <circle cx="14" cy="16" r="8" fill="#FBBF24" />
          <path d="M29 14 A8 8 0 1 0 33 28 A6.5 6.5 0 1 1 29 14 Z" fill="#6366F1" />
        </svg>
      );
    case 'dress':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <path
            d="M12 10 L16 8 Q20 12 24 8 L28 10 L34 17 L29 21 L26 18 L26 32 L14 32 L14 18 L11 21 L6 17 Z"
            fill="#EC4899"
            stroke="#9D174D"
            strokeWidth="2"
          />
        </svg>
      );
    case 'emotions':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="14" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
          <circle cx="15" cy="17" r="2.2" fill="#451A03" />
          <circle cx="25" cy="17" r="2.2" fill="#451A03" />
          <path d="M13 23 Q20 30 27 23" fill="none" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'sounds':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <ellipse cx="20" cy="24" rx="11" ry="9" fill="#FFFFFF" stroke="#374151" strokeWidth="2" />
          <circle cx="14" cy="21" r="3" fill="#1F2937" />
          <ellipse cx="20" cy="28" rx="6" ry="4" fill="#FDA4AF" />
          <path d="M10 15 Q7 10 12 12" stroke="#92400E" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M30 15 Q33 10 28 12" stroke="#92400E" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'guess':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <circle cx="16" cy="21" r="9" fill={color} />
          <path d="M27 13 Q33 20 27 27" fill="none" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
          <path d="M31 9 Q39 20 31 31" fill="none" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'story':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <rect x="6" y="10" width="28" height="22" rx="3" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <line x1="20" y1="10" x2="20" y2="32" stroke="#D97706" strokeWidth="2" />
          <circle cx="13" cy="20" r="3.5" fill="#F97316" />
          <path d="M24 24 L27 16 L31 24 Z" fill="#10B981" />
        </svg>
      );
    case 'xylophone':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <rect x="6" y="9" width="6" height="24" rx="2" fill="#EF4444" />
          <rect x="14" y="11" width="6" height="20" rx="2" fill="#F59E0B" />
          <rect x="22" y="13" width="6" height="16" rx="2" fill="#10B981" />
          <rect x="30" y="15" width="5" height="12" rx="2" fill="#3B82F6" />
        </svg>
      );
    case 'tempo':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <circle cx="13" cy="27" r="5" fill="#8B5CF6" />
          <path d="M18 27 L18 11 L30 9 L30 23" fill="none" stroke="#8B5CF6" strokeWidth="3" strokeLinecap="round" />
          <circle cx="25" cy="23" r="5" fill="#8B5CF6" />
        </svg>
      );
  }
};

export const AreaLandmarkSvg: React.FC<{ areaId: AreaId; size?: number }> = ({ areaId, size = 104 }) => {
  switch (areaId) {
    case 'treehouse':
      return (
        <svg width={size} height={size} viewBox="0 0 110 110" className="drop-shadow-lg">
          {/* Tree trunk */}
          <rect x="44" y="58" width="22" height="42" rx="6" fill="#7C431E" />
          {/* Foliage */}
          <circle cx="55" cy="36" r="32" fill="#22C55E" stroke="#15803D" strokeWidth="3" />
          <circle cx="32" cy="44" r="18" fill="#16A34A" />
          <circle cx="78" cy="44" r="18" fill="#16A34A" />
          {/* Wooden cabin in tree */}
          <rect x="34" y="34" width="42" height="30" rx="4" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" />
          <polygon points="28,36 55,16 82,36" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
          <circle cx="55" cy="49" r="8" fill="#FEF3C7" stroke="#78350F" strokeWidth="2" />
        </svg>
      );
    case 'kitchen':
      return (
        <svg width={size} height={size} viewBox="0 0 110 110" className="drop-shadow-lg">
          {/* Picnic blanket */}
          <polygon points="15,82 55,62 95,82 55,100" fill="#FCA5A5" stroke="#B91C1C" strokeWidth="2.5" />
          <polygon points="35,72 55,62 75,72 55,82" fill="#FFFFFF" opacity="0.7" />
          {/* Picnic basket */}
          <rect x="37" y="42" width="36" height="26" rx="5" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
          <path d="M40 42 Q55 20 70 42" fill="none" stroke="#78350F" strokeWidth="4" />
          {/* Apple & Pitcher */}
          <circle cx="33" cy="67" r="9" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          <path d="M72 48 L84 48 L82 68 L74 68 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
        </svg>
      );
    case 'toybox':
      return (
        <svg width={size} height={size} viewBox="0 0 110 110" className="drop-shadow-lg">
          {/* Wooden chest */}
          <rect x="20" y="46" width="70" height="44" rx="8" fill="#8B5CF6" stroke="#4C1D95" strokeWidth="3" />
          <path d="M18 46 Q55 24 92 46 Z" fill="#A78BFA" stroke="#4C1D95" strokeWidth="3" />
          <rect x="48" y="44" width="14" height="14" rx="3" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
          {/* Peeking toys */}
          <circle cx="34" cy="36" r="10" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          <polygon points="75,20 84,38 66,38" fill="#10B981" stroke="#065F46" strokeWidth="2" />
        </svg>
      );
    case 'farm':
      return (
        <svg width={size} height={size} viewBox="0 0 110 110" className="drop-shadow-lg">
          {/* Barn / Garden fence */}
          <rect x="22" y="44" width="66" height="46" rx="4" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
          <polygon points="16,46 55,18 94,46" fill="#991B1B" stroke="#450A0A" strokeWidth="2.5" />
          <rect x="43" y="60" width="24" height="30" rx="3" fill="#FEF3C7" stroke="#78350F" strokeWidth="2" />
          {/* Carrots in front */}
          <polygon points="22,94 28,74 34,94" fill="#F97316" />
          <path d="M28 74 L24 66 M28 74 L32 66" stroke="#16A34A" strokeWidth="2.5" />
          <circle cx="82" cy="84" r="9" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
        </svg>
      );
    case 'house':
      return (
        <svg width={size} height={size} viewBox="0 0 110 110" className="drop-shadow-lg">
          <rect x="24" y="46" width="62" height="46" rx="6" fill="#FFFBEB" stroke="#92400E" strokeWidth="3" />
          <polygon points="16,48 55,18 94,48" fill="#0284C7" stroke="#0C4A6E" strokeWidth="3" />
          {/* Door */}
          <rect x="45" y="60" width="20" height="32" rx="10" fill="#B46936" stroke="#78350F" strokeWidth="2" />
          {/* Window */}
          <circle cx="35" cy="60" r="7" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2" />
          <circle cx="75" cy="60" r="7" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2" />
        </svg>
      );
    case 'stories':
      return (
        <svg width={size} height={size} viewBox="0 0 110 110" className="drop-shadow-lg">
          {/* Gazebo / Open storybook */}
          <polygon points="20,40 55,18 90,40" fill="#E11D48" stroke="#881337" strokeWidth="2.5" />
          <rect x="28" y="40" width="6" height="44" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
          <rect x="76" y="40" width="6" height="44" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
          {/* Open book */}
          <path d="M35 60 Q55 52 55 78 Q35 76 35 60 Z" fill="#FFFFFF" stroke="#D97706" strokeWidth="2" />
          <path d="M75 60 Q55 52 55 78 Q75 76 75 60 Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <rect x="22" y="82" width="66" height="10" rx="4" fill="#B45309" />
        </svg>
      );
    case 'music':
      return (
        <svg width={size} height={size} viewBox="0 0 110 110" className="drop-shadow-lg">
          {/* Wooden stage + xylophone + notes */}
          <ellipse cx="55" cy="84" rx="42" ry="12" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
          <rect x="28" y="54" width="10" height="24" rx="3" fill="#EF4444" />
          <rect x="42" y="56" width="10" height="22" rx="3" fill="#F59E0B" />
          <rect x="56" y="58" width="10" height="20" rx="3" fill="#10B981" />
          <rect x="70" y="60" width="10" height="18" rx="3" fill="#3B82F6" />
          <circle cx="38" cy="34" r="6" fill="#7C3AED" />
          <path d="M44 34 L44 18 L58 15 L58 29" fill="none" stroke="#7C3AED" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="52" cy="29" r="6" fill="#7C3AED" />
        </svg>
      );
  }
};
