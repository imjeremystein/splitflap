import { useEffect, useState } from 'react';
import { preloadImages } from '@/animation/imageCache';
import type { PrizePool } from '@/types/domain';

export function useImagePreloader(prizePool: PrizePool | null) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!prizePool) return;
    const urls = prizePool.prizes.flatMap((p) =>
      p.thumbnailUrl ? [p.imageUrl, p.thumbnailUrl] : [p.imageUrl]
    );
    setIsReady(false);
    void preloadImages(urls).then(() => setIsReady(true));
  }, [prizePool]);

  return { isReady };
}
