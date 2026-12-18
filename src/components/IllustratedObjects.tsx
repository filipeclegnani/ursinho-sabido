import React from 'react';

export type ObjectKind =
  | 'apple'
  | 'banana'
  | 'strawberry'
  | 'carrot'
  | 'cookie'
  | 'ball'
  | 'car'
  | 'teddy'
  | 'duck'
  | 'elephant'
  | 'cat'
  | 'dog'
  | 'monkey'
  | 'rabbit'
  | 'cow'
  | 'sheep'
  | 'train'
  | 'plane'
  | 'flower'
  | 'tree';

export const IllustratedObject: React.FC<{
  kind: ObjectKind;
  size?: number;
  colorOverride?: string;
  outlineOnly?: boolean;
  className?: string;
}> = ({ kind, size = 80, colorOverride, outlineOnly = false, className = '' }) => {
  const fillOrWhite = (def: string) => (outlineOnly ? '#FFFFFF' : colorOverride || def);

  switch (kind) {
    case 'apple':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <path d="M40 16 Q42 8 48 6" stroke="#78350F" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M42 14 Q54 6 58 14 Q50 20 42 14 Z" fill="#22C55E" />
          <path
            d="M40 22 C24 16 12 30 16 48 C19 63 31 72 40 68 C49 72 61 63 64 48 C68 30 56 16 40 22 Z"
            fill={fillOrWhite('#EF4444')}
            stroke="#991B1B"
            strokeWidth="3"
          />
          {!outlineOnly && <ellipse cx="27" cy="36" rx="5" ry="9" transform="rotate(-20 27 36)" fill="#FFFFFF" opacity="0.4" />}
        </svg>
      );
    case 'banana':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <path
            d="M16 54 Q38 66 64 26 Q66 18 60 15 Q56 26 42 39 Q28 50 14 48 Z"
            fill={fillOrWhite('#FACC15')}
            stroke="#A16207"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect x="59" y="12" width="6" height="6" rx="2" fill="#78350F" />
        </svg>
      );
    case 'strawberry':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <path
            d="M22 28 Q40 22 58 28 Q62 52 40 68 Q18 52 22 28 Z"
            fill={fillOrWhite('#F43F5E')}
            stroke="#9F1239"
            strokeWidth="3"
          />
          <path d="M26 26 L34 18 L40 24 L46 18 L54 26 L40 31 Z" fill="#16A34A" />
          <circle cx="32" cy="40" r="1.8" fill="#FEF08A" />
          <circle cx="48" cy="40" r="1.8" fill="#FEF08A" />
          <circle cx="40" cy="49" r="1.8" fill="#FEF08A" />
          <circle cx="34" cy="56" r="1.8" fill="#FEF08A" />
          <circle cx="46" cy="56" r="1.8" fill="#FEF08A" />
        </svg>
      );
    case 'carrot':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <path d="M40 22 L30 8 M40 22 L40 6 M40 22 L50 8" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
          <path
            d="M24 24 Q40 18 56 24 L43 70 Q40 74 37 70 Z"
            fill={fillOrWhite('#F97316')}
            stroke="#9A3412"
            strokeWidth="3"
          />
          <line x1="32" y1="36" x2="42" y2="36" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="36" y1="49" x2="45" y2="49" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'cookie':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <circle cx="40" cy="40" r="28" fill={fillOrWhite('#D97706')} stroke="#78350F" strokeWidth="3" />
          <circle cx="30" cy="30" r="4.5" fill="#451A03" />
          <circle cx="49" cy="29" r="4" fill="#451A03" />
          <circle cx="38" cy="44" r="4.5" fill="#451A03" />
          <circle cx="27" cy="51" r="3.5" fill="#451A03" />
          <circle cx="52" cy="49" r="4.5" fill="#451A03" />
        </svg>
      );
    case 'ball':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <circle cx="40" cy="40" r="30" fill={fillOrWhite('#3B82F6')} stroke="#1E3A8A" strokeWidth="3" />
          {!outlineOnly && (
            <>
              <path d="M16 24 Q40 42 64 24" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0.7" />
              <path d="M16 56 Q40 38 64 56" fill="none" stroke="#FACC15" strokeWidth="4" opacity="0.85" />
            </>
          )}
        </svg>
      );
    case 'car':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <path
            d="M12 46 L18 30 Q22 24 32 24 L50 24 Q58 24 62 34 L70 38 Q74 40 74 48 L74 54 L10 54 Z"
            fill={fillOrWhite('#EF4444')}
            stroke="#7F1D1D"
            strokeWidth="3"
          />
          <rect x="24" y="29" width="14" height="11" rx="2" fill="#E0F2FE" stroke="#7F1D1D" strokeWidth="2" />
          <rect x="42" y="29" width="14" height="11" rx="2" fill="#E0F2FE" stroke="#7F1D1D" strokeWidth="2" />
          <circle cx="24" cy="56" r="9" fill="#1F2937" stroke="#111827" strokeWidth="2" />
          <circle cx="24" cy="56" r="4" fill="#E5E7EB" />
          <circle cx="58" cy="56" r="9" fill="#1F2937" stroke="#111827" strokeWidth="2" />
          <circle cx="58" cy="56" r="4" fill="#E5E7EB" />
        </svg>
      );
    case 'duck':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <ellipse cx="38" cy="50" rx="24" ry="17" fill={fillOrWhite('#FACC15')} stroke="#854D0E" strokeWidth="3" />
          <circle cx="54" cy="30" r="14" fill={fillOrWhite('#FACC15')} stroke="#854D0E" strokeWidth="3" />
          <path d="M66 28 L77 31 L66 35 Z" fill={outlineOnly ? '#FFFFFF' : '#F97316'} stroke="#9A3412" strokeWidth="2" />
          <circle cx="58" cy="27" r="2.8" fill="#1F2937" />
          {!outlineOnly && <path d="M24 46 Q36 40 44 50 Q32 58 24 46 Z" fill="#EAB308" />}
        </svg>
      );
    case 'elephant':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <ellipse cx="22" cy="36" rx="13" ry="18" fill={fillOrWhite('#94A3B8')} stroke="#475569" strokeWidth="2.5" />
          <ellipse cx="38" cy="48" rx="22" ry="18" fill={fillOrWhite('#CBD5E1')} stroke="#475569" strokeWidth="2.5" />
          <rect x="22" y="58" width="9" height="14" rx="4" fill={fillOrWhite('#CBD5E1')} stroke="#475569" strokeWidth="2" />
          <rect x="44" y="58" width="9" height="14" rx="4" fill={fillOrWhite('#CBD5E1')} stroke="#475569" strokeWidth="2" />
          <circle cx="52" cy="36" r="15" fill={fillOrWhite('#CBD5E1')} stroke="#475569" strokeWidth="2.5" />
          <path d="M64 38 Q75 44 70 58 Q66 60 64 54 Q66 47 60 44" fill={fillOrWhite('#CBD5E1')} stroke="#475569" strokeWidth="2.5" />
          <circle cx="56" cy="33" r="2.8" fill="#0F172A" />
        </svg>
      );
    case 'flower':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <path d="M40 42 L40 74" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" />
          <path d="M40 60 Q55 52 56 62 Q46 68 40 60 Z" fill="#22C55E" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <circle
              key={deg}
              cx={40 + 16 * Math.cos((deg * Math.PI) / 180)}
              cy={30 + 16 * Math.sin((deg * Math.PI) / 180)}
              r="11"
              fill={fillOrWhite('#EC4899')}
              stroke="#9D174D"
              strokeWidth="2.5"
            />
          ))}
          <circle cx="40" cy="30" r="10" fill={outlineOnly ? '#FFFFFF' : '#FDE047'} stroke="#CA8A04" strokeWidth="2.5" />
        </svg>
      );
    case 'tree':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <rect x="33" y="46" width="14" height="28" rx="4" fill={outlineOnly ? '#FFFFFF' : '#92400E'} stroke="#78350F" strokeWidth="2.5" />
          <circle cx="40" cy="32" r="24" fill={fillOrWhite('#22C55E')} stroke="#14532D" strokeWidth="3" />
          <circle cx="25" cy="38" r="14" fill={fillOrWhite('#22C55E')} stroke="#14532D" strokeWidth="2.5" />
          <circle cx="55" cy="38" r="14" fill={fillOrWhite('#22C55E')} stroke="#14532D" strokeWidth="2.5" />
        </svg>
      );
    case 'cat':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <polygon points="18,32 22,12 36,24" fill="#FB923C" stroke="#9A3412" strokeWidth="2.5" />
          <polygon points="62,32 58,12 44,24" fill="#FB923C" stroke="#9A3412" strokeWidth="2.5" />
          <circle cx="40" cy="44" r="23" fill={fillOrWhite('#FB923C')} stroke="#9A3412" strokeWidth="2.8" />
          <circle cx="32" cy="40" r="3" fill="#1F2937" />
          <circle cx="48" cy="40" r="3" fill="#1F2937" />
          <polygon points="36,47 44,47 40,52" fill="#FDA4AF" />
          <path d="M32 54 Q40 59 48 54" fill="none" stroke="#7C2D12" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="12" y1="44" x2="24" y2="46" stroke="#7C2D12" strokeWidth="2" />
          <line x1="12" y1="50" x2="24" y2="49" stroke="#7C2D12" strokeWidth="2" />
          <line x1="56" y1="46" x2="68" y2="44" stroke="#7C2D12" strokeWidth="2" />
          <line x1="56" y1="49" x2="68" y2="50" stroke="#7C2D12" strokeWidth="2" />
        </svg>
      );
    case 'dog':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <ellipse cx="17" cy="40" rx="9" ry="18" transform="rotate(15 17 40)" fill="#92400E" stroke="#451A03" strokeWidth="2.5" />
          <ellipse cx="63" cy="40" rx="9" ry="18" transform="rotate(-15 63 40)" fill="#92400E" stroke="#451A03" strokeWidth="2.5" />
          <circle cx="40" cy="42" r="23" fill={fillOrWhite('#FBBF24')} stroke="#78350F" strokeWidth="2.8" />
          <ellipse cx="40" cy="50" rx="12" ry="9" fill="#FEF3C7" />
          <circle cx="32" cy="37" r="3" fill="#1F2937" />
          <circle cx="48" cy="37" r="3" fill="#1F2937" />
          <ellipse cx="40" cy="47" rx="5" ry="3.5" fill="#451A03" />
          <path d="M37 55 Q40 62 43 55" fill="#FB7185" />
        </svg>
      );
    case 'monkey':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <circle cx="15" cy="40" r="10" fill="#A16207" stroke="#451A03" strokeWidth="2.5" />
          <circle cx="65" cy="40" r="10" fill="#A16207" stroke="#451A03" strokeWidth="2.5" />
          <circle cx="40" cy="42" r="23" fill="#A16207" stroke="#451A03" strokeWidth="2.8" />
          <circle cx="33" cy="37" r="9" fill="#FDE68A" />
          <circle cx="47" cy="37" r="9" fill="#FDE68A" />
          <ellipse cx="40" cy="50" rx="16" ry="11" fill="#FDE68A" />
          <circle cx="33" cy="37" r="3" fill="#1F2937" />
          <circle cx="47" cy="37" r="3" fill="#1F2937" />
          <path d="M32 51 Q40 58 48 51" fill="none" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'rabbit':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <ellipse cx="30" cy="20" rx="7" ry="17" transform="rotate(-10 30 20)" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2.5" />
          <ellipse cx="30" cy="21" rx="3.5" ry="11" transform="rotate(-10 30 21)" fill="#FDA4AF" />
          <ellipse cx="50" cy="20" rx="7" ry="17" transform="rotate(10 50 20)" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2.5" />
          <ellipse cx="50" cy="21" rx="3.5" ry="11" transform="rotate(10 50 21)" fill="#FDA4AF" />
          <circle cx="40" cy="49" r="22" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2.8" />
          <circle cx="33" cy="45" r="3" fill="#1F2937" />
          <circle cx="47" cy="45" r="3" fill="#1F2937" />
          <polygon points="37,51 43,51 40,55" fill="#FB7185" />
          <path d="M34 57 Q40 62 46 57" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'cow':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <path d="M22 22 Q16 14 24 12" stroke="#FDE68A" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M58 22 Q64 14 56 12" stroke="#FDE68A" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="40" cy="42" r="24" fill="#FFFFFF" stroke="#334155" strokeWidth="2.8" />
          <circle cx="28" cy="30" r="8" fill="#1E293B" />
          <ellipse cx="40" cy="52" rx="18" ry="12" fill="#FBCFE8" stroke="#DB2777" strokeWidth="2" />
          <circle cx="34" cy="50" r="2.2" fill="#9D174D" />
          <circle cx="46" cy="50" r="2.2" fill="#9D174D" />
          <circle cx="32" cy="35" r="3" fill="#0F172A" />
          <circle cx="48" cy="35" r="3" fill="#0F172A" />
        </svg>
      );
    case 'sheep':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <circle cx="26" cy="32" r="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="54" cy="32" r="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="40" cy="24" r="15" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="30" cy="52" r="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="50" cy="52" r="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <ellipse cx="40" cy="45" rx="16" ry="14" fill="#FDE68A" stroke="#92400E" strokeWidth="2.5" />
          <circle cx="34" cy="42" r="2.8" fill="#1F2937" />
          <circle cx="46" cy="42" r="2.8" fill="#1F2937" />
          <path d="M36 49 Q40 53 44 49" fill="none" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'train':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <rect x="20" y="18" width="10" height="16" rx="2" fill="#374151" />
          <rect x="14" y="30" width="42" height="24" rx="5" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.5" />
          <rect x="44" y="18" width="22" height="36" rx="4" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
          <rect x="49" y="23" width="12" height="10" rx="2" fill="#E0F2FE" />
          <circle cx="24" cy="57" r="7" fill="#1F2937" />
          <circle cx="40" cy="57" r="7" fill="#1F2937" />
          <circle cx="56" cy="57" r="8" fill="#1F2937" />
        </svg>
      );
    case 'plane':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <path d="M12 42 L68 32 Q74 36 68 44 L14 48 Z" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2.5" />
          <polygon points="32,38 44,14 52,14 45,36" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
          <polygon points="34,45 46,66 53,66 44,44" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
          <polygon points="14,42 10,28 19,28 24,41" fill="#EF4444" />
        </svg>
      );
    case 'teddy':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
          <circle cx="22" cy="22" r="9" fill="#B46936" stroke="#78350F" strokeWidth="2" />
          <circle cx="58" cy="22" r="9" fill="#B46936" stroke="#78350F" strokeWidth="2" />
          <circle cx="40" cy="36" r="20" fill="#C27642" stroke="#78350F" strokeWidth="2.5" />
          <ellipse cx="40" cy="60" rx="18" ry="14" fill="#C27642" stroke="#78350F" strokeWidth="2.5" />
          <ellipse cx="40" cy="41" rx="10" ry="7" fill="#F6D5B0" />
          <circle cx="33" cy="33" r="2.5" fill="#2D1506" />
          <circle cx="47" cy="33" r="2.5" fill="#2D1506" />
          <ellipse cx="40" cy="39" rx="4" ry="2.8" fill="#4A2511" />
        </svg>
      );
  }
};
