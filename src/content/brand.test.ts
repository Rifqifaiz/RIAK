import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(__dirname, '..', '..');

function walk(dir: string, out: string[] = []): string[] {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(f) && !f.endsWith('.test.ts')) out.push(p);
  }
  return out;
}

describe('tagline Grand Final', () => {
  it('tagline lama tidak tersisa di src/ dan index.html', () => {
    const files = [...walk(join(ROOT, 'src')), join(ROOT, 'index.html')];
    for (const f of files) {
      const s = readFileSync(f, 'utf8');
      expect(s, f).not.toMatch(/Lihat riaknya/i);
      expect(s, f).not.toMatch(/cegah gelombangnya/i);
    }
  });

  it('halaman identitas mengimpor dari content/brand', () => {
    for (const rel of [
      'src/pages/Login.tsx',
      'src/components/interactive/WaterDropSplash.tsx',
      'src/pages/Beranda.tsx',
      'src/components/layout/Footer.tsx',
    ]) {
      expect(readFileSync(join(ROOT, rel), 'utf8'), rel).toMatch(/content\/brand/);
    }
  });
});
