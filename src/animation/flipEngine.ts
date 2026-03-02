import gsap from 'gsap';

export interface FlipElements {
  topStatic: HTMLElement;
  bottomStatic: HTMLElement;
  flapTop: HTMLElement;
  flapBottom: HTMLElement;
}

function setBg(el: HTMLElement, url: string) {
  el.style.backgroundImage = url ? `url("${url}")` : 'none';
}

/**
 * Execute a single split-flap card flip from currentUrl → nextUrl.
 *
 * Physical model (matches real departures-board mechanics):
 *   Phase A — flapTop (top half of CURRENT image, hinge at center) falls TOWARD viewer:
 *             rotateX 0° → 90°, power2.in (gravity acceleration)
 *             As it falls, topStatic (already set to NEXT image) is revealed.
 *   Phase B — flapBottom (bottom half of NEXT image, hinge at center) falls from behind:
 *             rotateX -90° → 0°, power2.out (deceleration / snap)
 *             Lands over bottomStatic (still showing CURRENT), completing the reveal.
 *   Cleanup  — bottomStatic and flapTop reset to nextUrl so every element is consistent.
 */
export function executeFlip(
  els: FlipElements,
  currentUrl: string,
  nextUrl: string,
  durationMs: number
): gsap.core.Timeline {
  const half = durationMs / 2 / 1000;

  // ── Setup images before the animation plays ──────────────────────────────
  // topStatic will be revealed as flapTop falls away → show NEXT
  setBg(els.topStatic, nextUrl);
  // flapTop covers topStatic and shows CURRENT; it will fall toward viewer
  setBg(els.flapTop, currentUrl);
  // bottomStatic shows CURRENT bottom (visible until flapBottom covers it)
  setBg(els.bottomStatic, currentUrl);
  // flapBottom shows NEXT bottom; starts hidden (-90°) behind the display
  setBg(els.flapBottom, nextUrl);

  const tl = gsap.timeline();

  // Snap both flaps to their start positions before the timeline plays
  tl.set(els.flapTop, { rotateX: 0 });
  tl.set(els.flapBottom, { rotateX: -90 });

  // Phase A: top flap falls toward viewer (0° → 90°)
  tl.to(els.flapTop, {
    rotateX: 90,
    duration: half,
    ease: 'power2.in',
  });

  // Phase B: bottom flap falls into place from behind (-90° → 0°)
  tl.to(els.flapBottom, {
    rotateX: 0,
    duration: half,
    ease: 'power2.out',
  });

  // Cleanup: make every element consistently show nextUrl
  tl.call(() => {
    setBg(els.bottomStatic, nextUrl);
    setBg(els.flapTop, nextUrl);
    gsap.set(els.flapTop, { rotateX: 0 });
  });

  return tl;
}

/**
 * Immediately snap all elements to url with no animation.
 * Used for reduced-motion mode and error recovery.
 */
export function snapToImage(els: FlipElements, url: string): void {
  setBg(els.topStatic, url);
  setBg(els.bottomStatic, url);
  setBg(els.flapTop, url);
  setBg(els.flapBottom, url);
  gsap.set(els.flapTop, { rotateX: 0 });
  gsap.set(els.flapBottom, { rotateX: 0 });
}
