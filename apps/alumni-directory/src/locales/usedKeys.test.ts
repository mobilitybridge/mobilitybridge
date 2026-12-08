import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import ar from './ar.json';
import en from './en.json';

// Every translation key the code asks for must exist in both languages. Parity between ar.json
// and en.json isn't enough: a key missing from both shows its raw name on screen
// (that's how "profile.linkedin" reached the live site).

const SRC = join(__dirname, '..');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

function lookup(tree: unknown, key: string): unknown {
  return key.split('.').reduce<unknown>((node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined), tree);
}

/** A key resolves when it's a string, or when it has plural forms (key_one, key_other, …). */
function resolves(tree: unknown, key: string): boolean {
  if (typeof lookup(tree, key) === 'string') return true;
  const dot = key.lastIndexOf('.');
  const parent = lookup(tree, key.slice(0, dot));
  const leaf = key.slice(dot + 1);
  return !!parent && typeof parent === 'object' && typeof (parent as Record<string, unknown>)[`${leaf}_other`] === 'string';
}

const files = sourceFiles(SRC);
const literalKeys = new Set<string>();
const dynamicPrefixes = new Set<string>();
for (const file of files) {
  const code = readFileSync(file, 'utf8');
  for (const m of code.matchAll(/\bt\(\s*'([a-zA-Z][\w]*(?:\.[\w]+)+)'/g)) literalKeys.add(m[1]);
  for (const m of code.matchAll(/\bt\(\s*`([a-zA-Z][\w.]*)\.\$\{/g)) dynamicPrefixes.add(m[1]);
}

describe('translation keys used in the code', () => {
  it('finds the keys it checks', () => {
    expect(literalKeys.size).toBeGreaterThan(100);
  });

  for (const [lang, tree] of [['ar', ar], ['en', en]] as const) {
    it(`every key exists in ${lang}.json`, () => {
      const missing = [...literalKeys].filter((key) => !resolves(tree, key));
      expect(missing).toEqual([]);
    });

    it(`every prefix of a built key exists in ${lang}.json`, () => {
      const missing = [...dynamicPrefixes].filter((prefix) => typeof lookup(tree, prefix) !== 'object');
      expect(missing).toEqual([]);
    });
  }
});
