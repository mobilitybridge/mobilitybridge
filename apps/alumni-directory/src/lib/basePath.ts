/**
 * The router's basename for a build served under a sub-path, such as GitHub Pages at
 * /mobilitybridge/. Vite's BASE_URL ends with a slash; the router wants it without.
 */
export function routerBasename(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '') || '/';
}
