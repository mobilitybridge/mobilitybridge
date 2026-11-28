import { describe, expect, it } from 'vitest';
import { afterLoginPath } from './auth';

describe('afterLoginPath', () => {
  it('returns to the admin page that required sign-in', () => {
    expect(afterLoginPath({ from: '/admin/import' })).toBe('/admin/import');
    expect(afterLoginPath({ from: '/admin' })).toBe('/admin');
  });

  it('falls back to the admin home for anything else', () => {
    expect(afterLoginPath(null)).toBe('/admin');
    expect(afterLoginPath({})).toBe('/admin');
    expect(afterLoginPath({ from: '/admin/login' })).toBe('/admin');
    expect(afterLoginPath({ from: '/' })).toBe('/admin');
    expect(afterLoginPath({ from: 'https://evil.example/admin' })).toBe('/admin');
    expect(afterLoginPath({ from: '//evil.example' })).toBe('/admin');
    expect(afterLoginPath({ from: 42 })).toBe('/admin');
  });
});
