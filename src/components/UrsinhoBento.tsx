import React from 'react';

interface UrsinhoBentoProps {
  speaking?: boolean;
  waving?: boolean;
  mood?: 'happy' | 'sleepy' | 'excited' | 'muddy';
  bare?: boolean;
  size?: number;
  className?: string;
  onClick?: () => void;
  showShirt?: boolean;
  showShorts?: boolean;
  showShoes?: boolean;
  showHat?: boolean;
}

export const UrsinhoBento: React.FC<UrsinhoBentoProps> = ({
  speaking = false,
  waving = false,
  mood = 'happy',
  bare = false,
  size = 180,
  className = '',
  onClick,
  showShirt = true,
  showShorts = true,
  showShoes = false,
  showHat = true,
}) => {
  const spriteSrc = bare
    ? '/sprites/bare.png'
    : mood === 'sleepy'
    ? '/sprites/sleepy.png'
    : speaking
    ? '/sprites/talk.png'
    : waving
    ? '/sprites/wave.png'
    : '/sprites/wave.png';

  return (
    <div
      onClick={onClick}
      className={`relative inline-flex items-center justify-center select-none ${
        onClick ? 'cursor-pointer active:scale-95 transition-transform' : ''
      } ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={spriteSrc}
        alt="Ursinho Bento"
        draggable={false}
        className={`h-full w-full object-contain drop-shadow-md ${
          speaking ? 'animate-bear-breath scale-[1.03]' : 'animate-bear-breath'
        }`}
      />

      {/* Custom fitted clothes overlay when bare=true (Dress-up game 5.3) */}
      {bare && (
        <svg
          viewBox="0 0 512 512"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {/* Shorts */}
          {showShorts && (
            <path
              d="M180 344 Q256 356 332 344 L344 422 Q294 434 260 404 L252 404 Q218 434 168 422 Z"
              fill="#F59E0B"
              stroke="#92400E"
              strokeWidth="7"
              strokeLinejoin="round"
            />
          )}
          {/* Shirt */}
          {showShirt && (
            <path
              d="M168 242 Q256 226 344 242 L384 282 L354 316 L334 298 L334 352 Q256 364 178 352 L178 298 L158 316 L128 282 Z"
              fill="#2563EB"
              stroke="#1E3A8A"
              strokeWidth="7"
              strokeLinejoin="round"
            />
          )}
          {/* Shoes */}
          {showShoes && (
            <g>
              <ellipse cx="204" cy="448" rx="44" ry="24" fill="#DC2626" stroke="#7F1D1D" strokeWidth="6" />
              <ellipse cx="212" cy="440" rx="22" ry="8" fill="#FFFFFF" opacity="0.9" />
              <ellipse cx="308" cy="448" rx="44" ry="24" fill="#DC2626" stroke="#7F1D1D" strokeWidth="6" />
              <ellipse cx="300" cy="440" rx="22" ry="8" fill="#FFFFFF" opacity="0.9" />
            </g>
          )}
          {/* Hat */}
          {showHat && (
            <g transform="translate(0, -14)">
              <ellipse cx="256" cy="112" rx="106" ry="24" fill="#E11D48" stroke="#881337" strokeWidth="6" />
              <path
                d="M174 106 Q188 32 256 32 Q324 32 338 106 Z"
                fill="#E11D48"
                stroke="#881337"
                strokeWidth="6"
              />
              <path d="M176 92 Q256 106 336 92 L338 106 Q256 120 174 106 Z" fill="#FBBF24" />
              <path d="M312 68 Q340 34 352 48 Q336 74 312 72 Z" fill="#22C55E" stroke="#14532D" strokeWidth="4" />
            </g>
          )}
        </svg>
      )}
    </div>
  );
};
