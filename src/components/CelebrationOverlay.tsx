import React, { useMemo } from 'react';

interface CelebrationOverlayProps {
  active: boolean;
}

const COLORS = ['#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6', '#EF4444'];

export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({ active }) => {
  const pieces = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => ({
      id: i,
      left: `${(i * 3.7 + (i % 5) * 4) % 96 + 2}%`,
      delay: `${(i % 7) * 0.08}s`,
      dur: `${1.5 + (i % 4) * 0.3}s`,
      color: COLORS[i % COLORS.length],
      size: 10 + (i % 4) * 4,
      isStar: i % 3 === 0,
    }));
  }, []);

  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {pieces.map((p) => (
        <div
          key={p.id}
          style={{
            left: p.left,
            top: '-24px',
            animation: `confettiFall ${p.dur} ease-in ${p.delay} forwards`,
          }}
          className="absolute"
        >
          {p.isStar ? (
            <svg width={p.size + 6} height={p.size + 6} viewBox="0 0 24 24" fill={p.color}>
              <path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01z" />
            </svg>
          ) : (
            <div
              style={{
                width: p.size,
                height: p.size * 0.65,
                backgroundColor: p.color,
                borderRadius: 4,
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
};
