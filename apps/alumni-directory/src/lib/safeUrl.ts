/**
 * The address to link to, or null when it isn't a plain web address. Links like LinkedIn come
 * from the public form, so anyone can type them; only http and https are ever made clickable.
 */
export function safeWebUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}
