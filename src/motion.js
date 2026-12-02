import { useEffect } from 'react';

export function useMotion() {
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let cancelled = false;
    let context;
    function activate() {
      context?.revert();
      if (preference.matches) {
        document.querySelectorAll('[data-stat]').forEach(element => { element.textContent = element.dataset.stat; });
        return;
      }
      Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled || preference.matches) return;
        gsap.registerPlugin(ScrollTrigger);
        context = gsap.context(() => {
          gsap.utils.toArray('[data-reveal]').forEach(element => {
            gsap.fromTo(element, { clipPath: 'inset(7% 0 0 0)' }, {
              clipPath: 'inset(0% 0 0 0)', ease: 'none',
              scrollTrigger: { trigger: element, start: 'top bottom', end: 'top 65%', scrub: true },
            });
          });
          gsap.utils.toArray('[data-stat]').forEach(element => {
            const value = Number(element.dataset.stat);
            const counter = { value: 0 };
            gsap.to(counter, {
              value, duration: .9, ease: 'power2.out',
              scrollTrigger: { trigger: element, start: 'top 95%', once: true },
              onUpdate() { element.textContent = Math.round(counter.value); },
              onComplete() { element.textContent = value; },
            });
          });
          const image = document.querySelector('.hero-image');
          if (image && matchMedia('(min-width: 681px)').matches) {
            gsap.to(image, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
          }
          gsap.from('.hero h1 > span', { y: 18, duration: 0.65, stagger: 0.09, ease: 'power3.out', clearProps: 'transform' });
        });
      }).catch(() => {});
    }
    activate();
    preference.addEventListener('change', activate);
    return () => {
      cancelled = true;
      preference.removeEventListener('change', activate);
      context?.revert();
    };
  }, []);
}

export function useMagnet() {
  useEffect(() => {
    const pointer = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let current;
    function reset() {
      current?.style.removeProperty('--magnet-x');
      current?.style.removeProperty('--magnet-y');
      current = null;
    }
    function move(event) {
      const button = pointer.matches ? event.target.closest('.hero-actions .button, .nav-trial') : null;
      if (button !== current) reset();
      if (!button) return;
      current = button;
      const { x, y, width, height } = button.getBoundingClientRect();
      button.style.setProperty('--magnet-x', ((event.clientX - x) / width - .5) * 7 + 'px');
      button.style.setProperty('--magnet-y', ((event.clientY - y) / height - .5) * 7 - 2 + 'px');
    }
    document.addEventListener('pointermove', move);
    document.documentElement.addEventListener('pointerleave', reset);
    return () => {
      reset();
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', reset);
    };
  }, []);
}
