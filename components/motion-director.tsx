'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

export function MotionDirector() {
  const pathname = usePathname();
  const cursor = useRef<HTMLSpanElement>(null);
  const [intro, setIntro] = useState(false);

  useEffect(() => {
    if (!sessionStorage.getItem('aurel-intro-seen')) {
      setIntro(true);
      const timer = window.setTimeout(() => {
        setIntro(false);
        sessionStorage.setItem('aurel-intro-seen', '1');
      }, 780);
      return () => window.clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([gsapModule, scrollModule]) => {
      if (disposed) return;
      const gsap = gsapModule.gsap;
      gsap.registerPlugin(scrollModule.ScrollTrigger);
      const context = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('[data-story-reveal]').forEach((element, index) => {
          gsap.fromTo(element, { y: 30, autoAlpha: 0 }, {
            y: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out', delay: (index % 3) * 0.06,
            scrollTrigger: { trigger: element, start: 'top 88%', once: true },
          });
        });
        gsap.utils.toArray<HTMLElement>('[data-image-reveal]:not([data-image-reveal="hero"])').forEach((element) => {
          gsap.fromTo(element, { scale: 1.08 }, {
            scale: 1, duration: 1.4, ease: 'power3.out',
            scrollTrigger: { trigger: element, start: 'top 92%', once: true },
          });
        });
        const buttons = gsap.utils.toArray<HTMLElement>('.button,.header-cta');
        buttons.forEach(button => {
          const move = (event: PointerEvent) => {
            if (window.matchMedia('(hover: none)').matches) return;
            const rect = button.getBoundingClientRect();
            gsap.to(button, { x: (event.clientX - rect.left - rect.width / 2) * 0.08, y: (event.clientY - rect.top - rect.height / 2) * 0.08, duration: 0.35, ease: 'power2.out' });
          };
          const reset = () => gsap.to(button, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.4)' });
          button.addEventListener('pointermove', move);
          button.addEventListener('pointerleave', reset);
          context.add(() => { button.removeEventListener('pointermove', move); button.removeEventListener('pointerleave', reset); });
        });
      });
      cleanup = () => context.revert();
    }).catch(() => {});

    const node = cursor.current;
    let frame = 0;
    const moveCursor = (event: PointerEvent) => {
      if (!node || window.matchMedia('(hover: none)').matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => { node.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`; });
    };
    window.addEventListener('pointermove', moveCursor, { passive: true });
    return () => { disposed = true; cleanup(); cancelAnimationFrame(frame); window.removeEventListener('pointermove', moveCursor); };
  }, [pathname]);

  return <><span ref={cursor} className="editorial-cursor" aria-hidden="true"/><div className={`film-intro ${intro?'is-visible':'is-away'}`} aria-hidden="true"><span>AUREL</span><i/><small>PHOTOGRAPHY & VISUAL STORIES</small></div></>;
}
