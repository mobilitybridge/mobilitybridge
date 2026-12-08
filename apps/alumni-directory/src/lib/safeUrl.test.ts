import { describe, expect, it } from 'vitest';
import { safeWebUrl } from './safeUrl';

describe('safeWebUrl', () => {
  it('keeps web addresses', () => {
    expect(safeWebUrl('https://www.linkedin.com/in/sara-odeh')).toBe('https://www.linkedin.com/in/sara-odeh');
    expect(safeWebUrl('  http://example.org/x ')).toBe('http://example.org/x');
  });

  it('refuses anything that could run code or is not an address', () => {
    for (const value of ['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'vbscript:x', 'file:///etc/passwd', 'linkedin.com/in/sara', '', null, undefined]) {
      expect(safeWebUrl(value), String(value)).toBeNull();
    }
  });
});
