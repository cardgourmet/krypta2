import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * Measures the header height (for the negative sticky `top`) and tracks whether the
 * header has scrolled far enough that only its compact part remains visible.
 */
export const useCompactPageHeader = () => {
  const [isCompact, setCompact] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const observer = new ResizeObserver(([entry]) => {
      header.style.setProperty('--page-header-height', `${entry.borderBoxSize[0].blockSize}px`);
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(([entry]) => {
      setCompact(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return { headerRef, isCompact, sentinelRef };
};
