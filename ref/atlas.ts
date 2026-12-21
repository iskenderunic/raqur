// Raqur glif atlası: 70 kök (dış halka) × 2 kip (merkez biti) = 140 glif.
//   bun ref/atlas.ts   → atlas/atlas.json + atlas/atlas.html
// SPDX-License-Identifier: AGPL-3.0-or-later

import { canonicalGlyph, mirrorGlyph, rotGlyph } from "./cube.ts";

const CENTER = 1 << 4;
const FULL = 511;
const pop = (g: number) => { let n = 0; for (; g; g &= g - 1) n++; return n; };

export interface Root {
  k: string;            // "K01"…"K70" — atlas numarası
  value: number;        // kanonik dış halka (merkez 0), 0–511
  orbit: 1 | 2 | 4;     // kaç farklı yönü var
  black: number;        // dış halkadaki siyah hücre sayısı (0–8)
  mirror: string;       // ayna eşi kökü (kendisiyse aynaya simetrik)
  complement: string;   // tümleyen (siyah↔beyaz) kökü
  rotations: number[];  // 4 yön (merkez 0), tekrarlar dahil
  glyphs: [number, number]; // [merkez 0, merkez 1] kanonik glifler
}

export function buildAtlas(): Root[] {
  const values = [...new Set(Array.from({ length: 512 }, (_, g) => canonicalGlyph(g & ~CENTER)))];
  const rots = (v: number) => [0, 1, 2, 3].reduce<number[]>((a, i) => [...a, i ? rotGlyph(a[i - 1]) : v], []);
  values.sort((a, b) => new Set(rots(a)).size - new Set(rots(b)).size || pop(a) - pop(b) || a - b);
  const kOf = new Map(values.map((v, i) => [v, `K${String(i + 1).padStart(2, "0")}`]));
  return values.map((v) => ({
    k: kOf.get(v)!,
    value: v,
    orbit: new Set(rots(v)).size as 1 | 2 | 4,
    black: pop(v),
    mirror: kOf.get(canonicalGlyph(mirrorGlyph(v)))!,
    complement: kOf.get(canonicalGlyph(v ^ FULL ^ CENTER))!, // dış halkanın tümleyeni
    rotations: rots(v),
    glyphs: [canonicalGlyph(v), canonicalGlyph(v | CENTER)],
  }));
}

export function summarize(atlas: Root[]) {
  const count = (f: (r: Root) => boolean) => atlas.filter(f).length;
  return {
    roots: atlas.length,
    glyphs: new Set(atlas.flatMap((r) => r.glyphs)).size,
    orbit: { 1: count((r) => r.orbit === 1), 2: count((r) => r.orbit === 2), 4: count((r) => r.orbit === 4) },
    mirrorSymmetric: count((r) => r.mirror === r.k),
    mirrorPairs: count((r) => r.mirror !== r.k) / 2,
    selfComplement: count((r) => r.complement === r.k),
    complementPairs: count((r) => r.complement !== r.k) / 2,
  };
}

if (import.meta.main) {
  const atlas = buildAtlas();
  const s = summarize(atlas);

  // Glif düzeyi (merkez dahil): yörüngeler, ayna ve tümleyen çiftleri
  const glyphs = [...new Set(atlas.flatMap((r) => r.glyphs))];
  const orbitOf = (g: number) => { const s = new Set<number>(); for (let i = 0; i < 4; i++, g = rotGlyph(g)) s.add(g); return s.size; };
  const nOrbit = (n: number) => glyphs.filter((g) => orbitOf(g) === n).length;
  const nPairs = (f: (g: number) => number) => glyphs.filter((g) => canonicalGlyph(f(g)) !== g).length / 2;

  // Belgelerdeki sayıların yeniden doğrulanması
  const checks: [string, boolean][] = [
    ["70 kök", s.roots === 70],
    ["140 glif (70 × 2 kip)", s.glyphs === 140],
    ["kök yörüngeleri 4 / 6 / 60", s.orbit[1] === 4 && s.orbit[2] === 6 && s.orbit[4] === 60],
    ["glif yörüngeleri 8 / 12 / 120", nOrbit(1) === 8 && nOrbit(2) === 12 && nOrbit(4) === 120],
    ["38 ayna çifti, 70 tümleyen çifti (glif)", nPairs(mirrorGlyph) === 38 && nPairs((g) => g ^ FULL) === 70],
    ["19 ayna, 32 tümleyen çifti, 6 öz-tümleyen (kök)", s.mirrorPairs === 19 && s.complementPairs === 32 && s.selfComplement === 6],
    ["her glifin tümleyeni kendisinden farklı", atlas.every((r) => r.glyphs.every((g) => canonicalGlyph(g ^ FULL) !== g))],
    ["ayna ve tümleyen ilişkileri simetrik", atlas.every((r) => {
      const m = atlas.find((x) => x.k === r.mirror)!, c = atlas.find((x) => x.k === r.complement)!;
      return m.mirror === r.k && c.complement === r.k;
    })],
  ];
  for (const [n, ok] of checks) console.log(`${ok ? "✓" : "✗"} ${n}`);
  console.log(JSON.stringify(s, null, 2));
  if (checks.some(([, ok]) => !ok)) process.exit(1);

  const dir = new URL("../atlas/", import.meta.url);
  await Bun.write(new URL("atlas.json", dir), JSON.stringify({ version: "0.1.0", summary: s, roots: atlas }, null, 2));
  const payload = JSON.stringify({ summary: s, roots: atlas });
  for (const name of ["atlas", "kararlar"]) {
    const tpl = await Bun.file(new URL(`${name}.template.html`, dir)).text();
    await Bun.write(new URL(`${name}.html`, dir), tpl.replace("/*__ATLAS__*/null", payload));
  }
  console.log("→ atlas/atlas.json, atlas/atlas.html, atlas/kararlar.html");
}
