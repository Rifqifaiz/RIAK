import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, basename } from 'node:path';

/** SPEC §11: frasa klaim berlebihan yang tidak boleh muncul di web. */
const ROOT = join(__dirname, '..', '..');
const INI = basename(__filename);

const LARANGAN: [string, RegExp][] = [
  ['pertama di dunia', /pertama di dunia/i],
  ['satu-satunya', /satu-satunya/i],
  ['AI memprediksi pandemi', /AI memprediksi pandemi/i],
  ['menyelamatkan … nyawa', /menyelamatkan[^.\n]{0,40}nyawa|nyawa[^.\n]{0,40}menyelamatkan/i],
  ['2,9×', /2[,.]9\s*[×x]/i],
];

function walk(dir: string, cocok: RegExp, out: string[] = []): string[] {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, cocok, out);
    else if (cocok.test(f) && f !== INI) out.push(p);
  }
  return out;
}

describe('larangan copy (SPEC §11)', () => {
  const berkas = [
    ...walk(join(ROOT, 'src'), /\.(ts|tsx)$/),
    ...readdirSync(join(ROOT, 'public', 'data'))
      .filter((f) => f.endsWith('.json'))
      .map((f) => join(ROOT, 'public', 'data', f)),
  ];

  it('memindai berkas sumber dan data', () => {
    expect(berkas.length).toBeGreaterThan(20);
  });

  for (const [nama, pola] of LARANGAN) {
    it(`tidak memuat "${nama}"`, () => {
      const temuan = berkas.filter((f) => pola.test(readFileSync(f, 'utf8')));
      expect(temuan).toEqual([]);
    });
  }
});
