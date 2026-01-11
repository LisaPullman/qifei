/**
 * Accessibility utilities for improving screen reader support and keyboard navigation
 */

/**
 * Generate a unique ID for accessibility attributes
 */
let idCounter = 0;
export const generateA11yId = (prefix: string = 'a11y'): string => {
  return `${prefix}-${++idCounter}`;
};

/**
 * Trap focus within a container (for modals, dialogs, etc.)
 */
export const trapFocus = (container: HTMLElement): (() => void) => {
  const focusableElements = container.querySelectorAll(
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
  ) as NodeListOf<HTMLElement>;

  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  const handleTabKey = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;

    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      }
    } else {
      if (document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }
  };

  container.addEventListener('keydown', handleTabKey);

  return () => {
    container.removeEventListener('keydown', handleTabKey);
  };
};

/**
 * Announce a message to screen readers
 */
export const announceToScreenReader = (message: string, priority: 'polite' | 'assertive' = 'polite'): void => {
  const announcement = document.createElement('div');
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', priority);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.className = 'sr-only';
  announcement.textContent = message;

  document.body.appendChild(announcement);

  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
};

/**
 * Check if user prefers reduced motion
 */
export const prefersReducedMotion = (): boolean => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Get appropriate animation duration based on user preferences
 */
export const getAnimationDuration = (normalDuration: number): number => {
  return prefersReducedMotion() ? 0 : normalDuration;
};

/**
 * Create a visually hidden element that screen readers can access
 */
export const createVisuallyHiddenElement = (content: string): HTMLElement => {
  const element = document.createElement('span');
  element.className = 'sr-only';
  element.textContent = content;
  return element;
};

/**
 * Add keyboard support to clickable divs
 */
export const useKeyboardClick = (
  callback: () => void,
  disabled: boolean = false
): {
  onClick: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  tabIndex: number;
  role: string;
  'aria-disabled'?: boolean;
} => {
  return {
    onClick: disabled ? undefined : callback,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (disabled) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        callback();
      }
    },
    tabIndex: disabled ? -1 : 0,
    role: 'button',
    'aria-disabled': disabled || undefined
  };
};

/**
 * Generate ARIA attributes for a progress bar
 */
export const getProgressAriaProps = (value: number, max: number = 100, min: number = 0) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  return {
    role: 'progressbar' as const,
    'aria-valuenow': value,
    'aria-valuemin': min,
    'aria-valuemax': max,
    'aria-valuetext': `${Math.round(percentage)}%`
  };
};

/**
 * Generate ARIA attributes for a loading state
 */
export const getLoadingAriaProps = (message?: string) => {
  return {
    'aria-live': 'polite' as const,
    'aria-busy': true as const,
    'aria-label': message || 'Loading'
  };
};

/**
 * Get appropriate contrast color for text
 */
export const getContrastColor = (hexColor: string): 'black' | 'white' => {
  const hex = hexColor.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? 'black' : 'white';
};

/**
 * Handle keyboard navigation for custom components
 */
export const handleKeyboardNavigation = (
  event: React.KeyboardEvent,
  actions: {
    Enter?: () => void;
    Space?: () => void;
    Escape?: () => void;
    ArrowUp?: () => void;
    ArrowDown?: () => void;
    ArrowLeft?: () => void;
    ArrowRight?: () => void;
    Home?: () => void;
    End?: () => void;
  }
): void => {
  const keyMap: Record<string, keyof typeof actions> = {
    Enter: 'Enter',
    ' ': 'Space',
    Escape: 'Escape',
    ArrowUp: 'ArrowUp',
    ArrowDown: 'ArrowDown',
    ArrowLeft: 'ArrowLeft',
    ArrowRight: 'ArrowRight',
    Home: 'Home',
    End: 'End'
  };

  const action = actions[keyMap[event.key]];
  if (action) {
    event.preventDefault();
    action();
  }
};
