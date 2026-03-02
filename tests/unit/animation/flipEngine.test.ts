import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('gsap', () => {
  const timelineMock = {
    to: vi.fn().mockReturnThis(),
    call: vi.fn().mockReturnThis(),
    set: vi.fn().mockReturnThis(),
    then: vi.fn().mockResolvedValue(undefined),
    [Symbol.toPrimitive]: undefined,
  };
  return {
    default: {
      timeline: vi.fn(() => timelineMock),
      set: vi.fn(),
    },
  };
});

import { executeFlip, snapToImage, type FlipElements } from '@/animation/flipEngine';

function makeEls(): FlipElements {
  const el = () => document.createElement('div');
  return {
    topStatic: el(),
    bottomStatic: el(),
    flapTop: el(),
    flapBottom: el(),
  };
}

const CURRENT = 'https://example.com/current.jpg';
const NEXT = 'https://example.com/next.jpg';

describe('executeFlip', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns a timeline', async () => {
    const gsap = await import('gsap');
    const tl = executeFlip(makeEls(), CURRENT, NEXT, 120);
    expect(tl).toBeDefined();
    expect(gsap.default.timeline).toHaveBeenCalledOnce();
  });

  it('sets topStatic to nextUrl before animating', () => {
    const els = makeEls();
    executeFlip(els, CURRENT, NEXT, 120);
    expect(els.topStatic.style.backgroundImage).toContain('next.jpg');
  });

  it('sets flapTop to currentUrl before animating', () => {
    const els = makeEls();
    executeFlip(els, CURRENT, NEXT, 120);
    expect(els.flapTop.style.backgroundImage).toContain('current.jpg');
  });

  it('sets flapBottom to nextUrl before animating', () => {
    const els = makeEls();
    executeFlip(els, CURRENT, NEXT, 120);
    expect(els.flapBottom.style.backgroundImage).toContain('next.jpg');
  });

  it('registers a cleanup call on the timeline', async () => {
    const gsap = await import('gsap');
    const tl = executeFlip(makeEls(), CURRENT, NEXT, 120);
    expect((tl as unknown as { call: ReturnType<typeof vi.fn> }).call).toHaveBeenCalled();
  });
});

describe('snapToImage', () => {
  it('sets backgroundImage on all 4 elements', () => {
    const els = makeEls();
    snapToImage(els, NEXT);
    for (const el of [els.topStatic, els.bottomStatic, els.flapTop, els.flapBottom]) {
      expect(el.style.backgroundImage).toContain('next.jpg');
    }
  });

  it('calls gsap.set to reset rotations', async () => {
    const gsap = await import('gsap');
    snapToImage(makeEls(), NEXT);
    expect(gsap.default.set).toHaveBeenCalled();
  });
});
