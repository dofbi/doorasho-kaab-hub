import DOMPurify from 'dompurify';

/**
 * DOMPurify configuration for rich text content
 * Only allows safe HTML tags and attributes
 */
const SANITIZE_CONFIG = {
  ALLOWED_TAGS: [
    'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'strike',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li',
    'blockquote', 'pre', 'code',
    'a', 'img',
    'hr', 'div', 'span',
    'table', 'thead', 'tbody', 'tr', 'th', 'td',
  ],
  ALLOWED_ATTR: [
    'href', 'src', 'alt', 'title', 'class', 'target', 'rel',
    'width', 'height', 'style',
    'data-gallery', 'data-ids',
  ],
  // Block javascript: URLs in href/src attributes
  ALLOW_DATA_ATTR: true,
  // Add rel="noopener noreferrer" to all links
  ADD_ATTR: ['target'],
  // Return string instead of TrustedHTML
  RETURN_TRUSTED_TYPE: false,
};


/**
 * Hook to add security attributes to links
 */
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  // Add noopener noreferrer to external links
  if (node.tagName === 'A') {
    const href = node.getAttribute('href');
    if (href && (href.startsWith('http://') || href.startsWith('https://'))) {
      node.setAttribute('target', '_blank');
      node.setAttribute('rel', 'noopener noreferrer');
    }
    // Block javascript: URLs
    if (href && /^javascript:/i.test(href)) {
      node.removeAttribute('href');
    }
  }
  // Block javascript: in img src
  if (node.tagName === 'IMG') {
    const src = node.getAttribute('src');
    if (src && /^javascript:/i.test(src)) {
      node.removeAttribute('src');
    }
  }
});

/**
 * Sanitize HTML content to prevent XSS attacks
 * Use this for all user-generated or CMS HTML content
 * 
 * @param html - Raw HTML string to sanitize
 * @returns Sanitized HTML string safe for dangerouslySetInnerHTML
 */
export function sanitizeHtml(html: string | null | undefined): string {
  if (!html) return '';
  return DOMPurify.sanitize(html, SANITIZE_CONFIG) as string;
}

/**
 * Check if content contains potentially dangerous HTML
 * Useful for validation/logging purposes
 * 
 * @param html - HTML string to check
 * @returns true if content was modified during sanitization
 */
export function containsUnsafeHtml(html: string | null | undefined): boolean {
  if (!html) return false;
  const sanitized = DOMPurify.sanitize(html, SANITIZE_CONFIG) as string;
  return html !== sanitized;
}
