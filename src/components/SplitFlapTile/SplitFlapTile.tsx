import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useEffect,
} from 'react';
import './SplitFlapTile.css';
import { runCyclingLoop, runDecelSequence } from '@/animation/cyclingLoop';
import { snapToImage, type FlipElements } from '@/animation/flipEngine';
import type { AnimationSpeed, Rarity } from '@/types/domain';

export interface SplitFlapTileHandle {
  startCycling(imageUrls: string[], speed: AnimationSpeed): void;
  stopCycling(): void;
  lockIn(targetUrl: string, rarity: Rarity, imageUrls: string[], speed: AnimationSpeed): Promise<void>;
  snap(url: string, rarity?: Rarity): void;
}

interface Props {
  initialImageUrl?: string;
  className?: string;
}

export const SplitFlapTile = forwardRef<SplitFlapTileHandle, Props>(
  function SplitFlapTile({ initialImageUrl = '', className = '' }, ref) {
    const rootRef = useRef<HTMLDivElement>(null);
    const topStaticRef = useRef<HTMLDivElement>(null);
    const bottomStaticRef = useRef<HTMLDivElement>(null);
    const flapTopRef = useRef<HTMLDivElement>(null);
    const flapBottomRef = useRef<HTMLDivElement>(null);

    // Tracks what the tile is currently displaying (all 4 elements show this after each flip)
    const currentUrlRef = useRef(initialImageUrl);
    const shouldCycleRef = useRef(false);
    const reducedMotion = useRef(
      typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    const getEls = (): FlipElements => ({
      topStatic: topStaticRef.current!,
      bottomStatic: bottomStaticRef.current!,
      flapTop: flapTopRef.current!,
      flapBottom: flapBottomRef.current!,
    });

    // Set all 4 elements to the same image (resting / initial state)
    const applyAll = (url: string) => {
      const bg = url ? `url("${url}")` : 'none';
      if (topStaticRef.current) topStaticRef.current.style.backgroundImage = bg;
      if (bottomStaticRef.current) bottomStaticRef.current.style.backgroundImage = bg;
      if (flapTopRef.current) flapTopRef.current.style.backgroundImage = bg;
      if (flapBottomRef.current) flapBottomRef.current.style.backgroundImage = bg;
      currentUrlRef.current = url;
    };

    useEffect(() => {
      applyAll(initialImageUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialImageUrl]);

    useImperativeHandle(ref, () => ({
      startCycling(imageUrls, speed) {
        if (reducedMotion.current || imageUrls.length === 0) return;
        shouldCycleRef.current = true;

        void runCyclingLoop({
          els: getEls(),
          imageUrls,
          speed,
          initialUrl: currentUrlRef.current,
          shouldContinue: () => shouldCycleRef.current,
          onSwap: (url) => { currentUrlRef.current = url; },
        });
      },

      stopCycling() {
        shouldCycleRef.current = false;
      },

      async lockIn(targetUrl, rarity, imageUrls, speed) {
        shouldCycleRef.current = false;

        if (reducedMotion.current) {
          applyAll(targetUrl);
          if (rootRef.current) rootRef.current.dataset.rarity = rarity;
          return;
        }

        await runDecelSequence(
          {
            els: getEls(),
            imageUrls,
            speed,
            initialUrl: currentUrlRef.current,
            onSwap: (url) => { currentUrlRef.current = url; },
          },
          targetUrl
        );

        // After decel the engine leaves all elements on targetUrl — sync our ref
        currentUrlRef.current = targetUrl;
        if (rootRef.current) rootRef.current.dataset.rarity = rarity;
      },

      snap(url, rarity) {
        snapToImage(getEls(), url);
        currentUrlRef.current = url;
        if (rootRef.current && rarity) rootRef.current.dataset.rarity = rarity;
      },
    }));

    return (
      <div ref={rootRef} className={`tile-root ${className}`}>
        <div ref={topStaticRef} className="top-static" />
        <div ref={bottomStaticRef} className="bottom-static" />
        <div ref={flapTopRef} className="flap-top" />
        <div ref={flapBottomRef} className="flap-bottom" />
      </div>
    );
  }
);
