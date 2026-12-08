import { describe, expect, it } from 'vitest';
import { routerBasename } from './basePath';

describe('routerBasename', () => {
  it('serves from the domain root by default', () => {
    expect(routerBasename('/')).toBe('/');
  });

  it('keeps the sub-path for GitHub Pages, without the trailing slash', () => {
    expect(routerBasename('/mobilitybridge/')).toBe('/mobilitybridge');
  });
});
