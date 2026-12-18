import { useEffect, useState } from 'react';

export function useCompactHeight(maxHeight = 540): boolean {
  const [compact, setCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight <= maxHeight : false
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-height: ${maxHeight}px)`);
    const update = () => setCompact(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [maxHeight]);

  return compact;
}
