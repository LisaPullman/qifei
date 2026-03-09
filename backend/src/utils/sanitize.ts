/**
 * Sanitization utilities to prevent XSS attacks
 */

/**
 * Strip HTML tags from a string
 */
export const stripTags = (str: string): string => {
  return str.replace(/<[^>]*>/g, '');
};

/**
 * Escape HTML special characters
 */
export const escapeHtml = (str: string): string => {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
    '/': '&#x2F;'
  };
  return str.replace(/[&<>"'/]/g, char => map[char]);
};

/**
 * Sanitize user input to prevent XSS attacks
 */
export const sanitizeInput = (str: string): string => {
  if (typeof str !== 'string') return str;
  return escapeHtml(str.trim());
};

/**
 * Sanitize an object's string properties
 */
export const sanitizeObject = <T extends Record<string, any>>(obj: T): T => {
  const sanitized = { ...obj };
  for (const key in sanitized) {
    if (typeof sanitized[key] === 'string') {
      sanitized[key] = sanitizeInput(sanitized[key]) as any;
    }
  }
  return sanitized;
};

/**
 * Check if a string contains potential XSS patterns
 */
export const containsXSS = (str: string): boolean => {
  const xssPatterns = [
    /<script[^>]*>.*?<\/script>/gi,
    /<iframe[^>]*>.*?<\/iframe>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi, // Event handlers like onclick=, onload=
    /<[^>]*on\w+\s*=[^>]*>/gi,
    /eval\s*\(/gi,
    /expression\s*\(/gi
  ];

  return xssPatterns.some(pattern => pattern.test(str));
};

/**
 * Validate and sanitize string input
 * Throws an error if XSS patterns are detected
 */
export const validateAndSanitize = (str: string, fieldName = 'Input'): string => {
  if (containsXSS(str)) {
    throw new Error(`${fieldName} contains potentially malicious content`);
  }
  return sanitizeInput(str);
};
