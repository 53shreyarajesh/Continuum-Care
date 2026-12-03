import { useEffect, useRef } from 'react';

/** Pause looping animations inside the element while it is off screen. */
export function usePauseOffscreen<T extends Element>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => el.classList.toggle('is-paused', !entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}
