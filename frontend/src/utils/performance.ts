/**
 * Performance utilities for optimizing React applications
 */

import { logger } from './logger';

/**
 * Memoize a component with a custom comparison function
 */
export const memoCompare = <T extends Record<string, unknown>>(
  prev: T,
  next: T,
  keys: (keyof T)[]
): boolean => {
  return keys.every((key) => prev[key] === next[key]);
};

/**
 * Create a debounced value that updates after a delay
 */
export const useDebouncedValue = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = React.useState(value);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

/**
 * Throttle a function call
 */
export const useThrottle = <T extends (...args: unknown[]) => unknown>(
  callback: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  const inThrottle = React.useRef(false);

  return React.useCallback(
    (...args: Parameters<T>) => {
      if (!inThrottle.current) {
        callback(...args);
        inThrottle.current = true;
        setTimeout(() => {
          inThrottle.current = false;
        }, limit);
      }
    },
    [callback, limit]
  );
};

/**
 * Detect if the user is on a slow connection
 */
export const isSlowConnection = (): boolean => {
  if (typeof navigator === 'undefined' || !navigator.connection) {
    return false;
  }

  const connection = navigator.connection as any;
  return (
    connection.effectiveType === 'slow-2g' ||
    connection.effectiveType === '2g' ||
    connection.saveData === true
  );
};

/**
 * Detect if the user is on a mobile device
 */
export const isMobile = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
};

/**
 * Prefetch an image
 */
export const prefetchImage = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = src;
  });
};

/**
 * Lazy load images with IntersectionObserver
 */
export const lazyLoadImages = (
  selector: string = '[data-lazy]',
  options: IntersectionObserverInit = {}
): void => {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          const src = img.dataset.lazy;
          if (src) {
            img.src = src;
            img.removeAttribute('data-lazy');
            observer.unobserve(img);
          }
        }
      });
    },
    {
      rootMargin: '50px',
      ...options
    }
  );

  document.querySelectorAll(selector).forEach((img) => {
    observer.observe(img);
  });
};

/**
 * Measure component render time
 */
export const useRenderTime = (componentName: string): void => {
  React.useEffect(() => {
    const start = performance.now();
    return () => {
      const end = performance.now();
      logger.debug(`${componentName} rendered in ${(end - start).toFixed(2)}ms`);
    };
  });
};

/**
 * Batch state updates to prevent re-renders
 */
export const batchUpdates = (callback: () => void): void => {
  if (typeof React.unstable_batchedUpdates === 'function') {
    (React as any).unstable_batchedUpdates(callback);
  } else {
    callback();
  }
};

/**
 * Virtual scroll helper for large lists
 */
export const getVisibleRange = (
  scrollTop: number,
  containerHeight: number,
  itemHeight: number,
  totalItems: number,
  overscan: number = 3
): { start: number; end: number } => {
  const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const visibleCount = Math.ceil(containerHeight / itemHeight);
  const end = Math.min(totalItems, start + visibleCount + overscan * 2);
  return { start, end };
};

/**
 * Format milliseconds to readable time
 */
export const formatMs = (ms: number): string => {
  if (ms < 1000) return `${ms.toFixed(0)}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(2)}s`;
  const minutes = Math.floor(ms / 60000);
  const seconds = ((ms % 60000) / 1000).toFixed(0);
  return `${minutes}m ${seconds}s`;
};

/**
 * Create a performance marker
 */
export const markPerformance = (name: string): void => {
  if (typeof performance === 'undefined') return;
  performance.mark(`${name}-start`);
};

/**
 * Measure performance between marks
 */
export const measurePerformance = (name: string): number | null => {
  if (typeof performance === 'undefined') return null;
  try {
    performance.mark(`${name}-end`);
    performance.measure(name, `${name}-start`, `${name}-end`);
    const measure = performance.getEntriesByName(name)[0];
    performance.clearMarks(`${name}-start`);
    performance.clearMarks(`${name}-end`);
    performance.clearMeasures(name);
    return measure.duration;
  } catch {
    return null;
  }
};

/**
 * Detect reduced motion preference
 */
export const prefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Optimized scroll event handler with passive listener
 */
export const addPassiveScrollListener = (
  callback: () => void,
  options: AddEventListenerOptions = { passive: true }
): (() => void) => {
  window.addEventListener('scroll', callback, options);
  return () => window.removeEventListener('scroll', callback, options as any);
};

/**
 * RAF (Request Animation Frame) throttle
 */
export const rafThrottle = <T extends (...args: unknown[]) => unknown>(
  callback: T
): ((...args: Parameters<T>) => void) => {
  let rafId: number | null = null;

  return (...args: Parameters<T>) => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
    }
    rafId = requestAnimationFrame(() => {
      callback(...args);
      rafId = null;
    });
  };
};

/**
 * Get element's position relative to viewport
 */
export const getElementPosition = (element: HTMLElement): { top: number; left: number } => {
  const rect = element.getBoundingClientRect();
  return {
    top: rect.top + window.pageYOffset,
    left: rect.left + window.pageXOffset
  };
};

import React from 'react';
