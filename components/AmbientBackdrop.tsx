'use client';

import { useEffect, useRef } from 'react';

export function AmbientBackdrop() {
  const lime = useRef<HTMLDivElement>(null);
  const tide = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const warm = lime.current!;
    const cool = tide.current!;
    const spot = light.current!;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const mouse = matchMedia('(any-hover: hover) and (any-pointer: fine)');
    let frame = 0;
    let scrollDirty = false;
    let pointer: PointerEvent | null = null;

    function render() {
      frame = 0;
      if (scrollDirty) {
        scrollDirty = false;
        // 按视口高度计算相位，长文也有变化，回滚时沿原路返回。
        const phase = Math.max(0, window.scrollY) / Math.max(1, window.innerHeight);
        warm.style.transform = `translate3d(${18 * Math.sin(phase)}vw, ${27 * Math.sin(phase * 0.71)}vh, 0) rotate(${-24 + 22 * Math.sin(phase)}deg)`;
        cool.style.transform = `translate3d(${-22 * Math.sin(phase * 0.82)}vw, ${-32 * Math.sin(phase * 0.63)}vh, 0) rotate(${-32 - 28 * Math.sin(phase * 0.9)}deg)`;
      }
      if (pointer) {
        spot.style.transform = `translate3d(${pointer.clientX}px, ${pointer.clientY}px, 0)`;
        spot.style.opacity = '1';
        pointer = null;
      }
    }

    function onScroll() {
      scrollDirty = true;
      frame ||= requestAnimationFrame(render);
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return;
      pointer = event;
      frame ||= requestAnimationFrame(render);
    }

    function hide() {
      pointer = null;
      spot.style.opacity = '0';
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      hide();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('blur', hide);
      document.documentElement.removeEventListener('pointerleave', hide);
    }

    function sync() {
      stop();
      if (!motion.matches) {
        warm.style.removeProperty('transform');
        cool.style.removeProperty('transform');
        return;
      }
      if (document.hidden) return;
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      if (mouse.matches) {
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('blur', hide);
        document.documentElement.addEventListener('pointerleave', hide);
      }
    }

    sync();
    motion.addEventListener('change', sync);
    mouse.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      stop();
      motion.removeEventListener('change', sync);
      mouse.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <div aria-hidden className="tf-ambient">
      <div ref={lime} className="tf-ambient__lime" />
      <div ref={tide} className="tf-ambient__tide" />
      <div ref={light} className="tf-ambient__light" />
    </div>
  );
}
