'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Keeps the header on screen. At the top of the page it sits in the flow as usual; once the page
 * scrolls past it, it is pinned to the top and slides in from above (`.header-stuck` in globals.css).
 * It unpins only back at the very top, so it never flickers in between. The wrapper keeps the
 * header's height while it is pinned, so the page does not jump.
 */
export function StickyHeader({ children }: { children: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);

  // The header's height as `--header-h` on <html>: bars that pin under it (`--stick-top` in
  // globals.css) follow it, it is taller on phones (the mode tabs get a row of their own).
  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const root = document.documentElement;
    const ro = new ResizeObserver(() =>
      root.style.setProperty('--header-h', `${el.offsetHeight}px`),
    );
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty('--header-h');
    };
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let frame = 0;
    let pinned: number | null = null;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (pinned === null) {
        const h = el.offsetHeight;
        if (y > h) {
          pinned = h;
          setHeight(h);
        }
      } else if (y <= 0) {
        pinned = null;
        setHeight(null);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={wrap} style={height === null ? undefined : { height }}>
      <div ref={inner} className={height === null ? undefined : 'header-stuck'}>
        {children}
      </div>
    </div>
  );
}
