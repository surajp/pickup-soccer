// ── Hash-based SPA Router ──────────────────────────────────────

const routes = {};
let notFoundHandler = null;

export const router = {
  /**
   * Register a route handler.
   * @param {string} path - e.g. '/games', '/game/:id'
   * @param {function} handler - receives { params, query }
   */
  on(path, handler) {
    routes[path] = handler;
    return this;
  },

  onNotFound(handler) {
    notFoundHandler = handler;
    return this;
  },

  /**
   * Navigate to a hash route.
   */
  navigate(path) {
    window.location.hash = '#' + path;
  },

  /**
   * Resolve current hash and call the matching handler.
   */
  resolve() {
    const hash = window.location.hash.slice(1) || '/';
    const [pathname, queryString] = hash.split('?');
    const query = Object.fromEntries(new URLSearchParams(queryString || ''));

    // Try exact match first
    if (routes[pathname]) {
      routes[pathname]({ params: {}, query });
      return;
    }

    // Try parameterized routes
    for (const [pattern, handler] of Object.entries(routes)) {
      const params = matchRoute(pattern, pathname);
      if (params) {
        handler({ params, query });
        return;
      }
    }

    if (notFoundHandler) notFoundHandler({ params: {}, query });
  },

  /**
   * Start listening for hash changes.
   */
  start() {
    window.addEventListener('hashchange', () => this.resolve());
    this.resolve();
  },
};

/**
 * Match a route pattern against a path.
 * Pattern: /game/:id  →  Path: /game/abc123  →  { id: 'abc123' }
 */
function matchRoute(pattern, path) {
  const patternParts = pattern.split('/');
  const pathParts = path.split('/');

  if (patternParts.length !== pathParts.length) return null;

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(':')) {
      params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}
