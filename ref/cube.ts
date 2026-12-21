// Raqur referans çekirdeği — küp geometrisi, hamleler, glifler.
// SPDX-License-Identifier: AGPL-3.0-or-later

export const FACES = ["U", "R", "F", "D", "L", "B"] as const;
export type Face = (typeof FACES)[number];
export type Vec = [number, number, number];

// Yüz başına: dış normal, "sağ" ve "aşağı" yönleri (yüze dışarıdan bakarken).
// Koordinatlar: x sağ, y yukarı, z öne (bakana doğru).
const FRAME: Record<Face, { n: Vec; right: Vec; down: Vec }> = {
  U: { n: [0, 1, 0], right: [1, 0, 0], down: [0, 0, 1] },
  R: { n: [1, 0, 0], right: [0, 0, -1], down: [0, -1, 0] },
  F: { n: [0, 0, 1], right: [1, 0, 0], down: [0, -1, 0] },
  D: { n: [0, -1, 0], right: [1, 0, 0], down: [0, 0, -1] },
  L: { n: [-1, 0, 0], right: [0, 0, 1], down: [0, -1, 0] },
  B: { n: [0, 0, -1], right: [-1, 0, 0], down: [0, -1, 0] },
};

const add = (a: Vec, b: Vec, k = 1): Vec => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const key = (p: Vec, n: Vec) => `${p}|${n}`;

// Yüzey hücresi (facelet): küp parçası konumu p ve hücrenin normali n.
interface Facelet { p: Vec; n: Vec }
export const FACELETS: Facelet[] = [];
for (const f of FACES) {
  const { n, right, down } = FRAME[f];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) FACELETS.push({ p: add(add(n, right, c - 1), down, r - 1), n });
}
const INDEX = new Map(FACELETS.map((f, i) => [key(f.p, f.n), i]));

export const faceOf = (i: number): Face => FACES[Math.floor(i / 9)];
export const cellOf = (i: number) => i % 9;

// Hücre sınıfları: merkez (6), köşe (24), kenar (24).
export type CellClass = "center" | "edge" | "corner";
export const classOf = (i: number): CellClass => {
  const nz = FACELETS[i].p.filter((v) => v !== 0).length;
  return nz === 1 ? "center" : nz === 2 ? "edge" : "corner";
};

// Küp parçaları (cubie): aynı p'yi paylaşan hücreler.
const byPiece = new Map<string, number[]>();
FACELETS.forEach((f, i) => byPiece.set(String(f.p), [...(byPiece.get(String(f.p)) ?? []), i]));
export const CUBIES: number[][] = [...byPiece.values()];

// Eksen etrafında -90° (yüze dışarıdan bakınca saat yönü).
function rotCW(v: Vec, axis: Vec): Vec {
  // v' = v·cos(-90) + (axis×v)·sin(-90) + axis(axis·v)(1-cos) → -(axis×v) + axis(axis·v)
  const cross: Vec = [axis[1] * v[2] - axis[2] * v[1], axis[2] * v[0] - axis[0] * v[2], axis[0] * v[1] - axis[1] * v[0]];
  return add(add([0, 0, 0], cross, -1), axis, dot(axis, v));
}

// Permütasyon: yeni[i] = eski[perm[i]]
export type Perm = Int8Array;
const identity = (): Perm => Int8Array.from({ length: 54 }, (_, i) => i);

function faceTurn(f: Face): Perm {
  const axis = FRAME[f].n;
  const perm = identity();
  FACELETS.forEach((fl, src) => {
    if (dot(fl.p, axis) !== 1) return;
    const dst = INDEX.get(key(rotCW(fl.p, axis), rotCW(fl.n, axis)))!;
    perm[dst] = src;
  });
  return perm;
}

export const compose = (a: Perm, b: Perm): Perm => Int8Array.from(b, (x) => a[x]); // önce a, sonra b
export const invert = (a: Perm): Perm => { const r = identity(); a.forEach((x, i) => (r[x] = i)); return r; };
export const isIdentity = (a: Perm) => a.every((x, i) => x === i);

export const MOVES: Record<string, Perm> = {};
for (const f of FACES) {
  const q = faceTurn(f);
  MOVES[f] = q;
  MOVES[f + "2"] = compose(q, q);
  MOVES[f + "'"] = invert(q);
}
export const support = (m: Perm) => [...m].flatMap((x, i) => (x !== i ? [i] : []));

export type State = Uint8Array; // 54 bit, URFDLB sırası
export const apply = (s: State, m: Perm): State => Uint8Array.from(m, (src) => s[src]);
export const parseState = (str: string): State => {
  const bits = str.replace(/[^01]/g, "");
  if (bits.length !== 54) throw new Error(`Durum 54 bit olmalı, ${bits.length} bulundu`);
  return Uint8Array.from(bits, Number);
};
export const formatState = (s: State) => FACES.map((f, k) => `${f}:${s.slice(k * 9, k * 9 + 9).join("")}`).join(" ");

// Değişmezler: merkezler + parça ağırlık histogramı (köşe 0..3, kenar 0..2).
export function invariants(s: State) {
  const centers = FACES.map((_, k) => s[k * 9 + 4]).join("");
  const corner = [0, 0, 0, 0], edge = [0, 0, 0];
  for (const cb of CUBIES) {
    if (cb.length === 1) continue;
    const w = cb.reduce((a, i) => a + s[i], 0);
    (cb.length === 3 ? corner : edge)[w]++;
  }
  return { centers, corner, edge };
}

// ---- Glif katmanı (tek yüz, 3×3) ----
// Bit i = hücre i (satır-öncelikli, 0 sol-üst). Saat yönü 90°: (r,c) → (c, 2-r).
export const rotGlyph = (g: number) => {
  let o = 0;
  for (let i = 0; i < 9; i++) if (g >> i & 1) { const r = i / 3 | 0, c = i % 3; o |= 1 << (c * 3 + (2 - r)); }
  return o;
};
export const mirrorGlyph = (g: number) => {
  let o = 0;
  for (let i = 0; i < 9; i++) if (g >> i & 1) { const r = i / 3 | 0, c = i % 3; o |= 1 << (r * 3 + (2 - c)); }
  return o;
};
export function canonicalGlyph(g: number, withMirror = false) {
  let best = g, x = g;
  for (let k = 0; k < 4; k++, x = rotGlyph(x)) {
    best = Math.min(best, x);
    if (withMirror) best = Math.min(best, mirrorGlyph(x));
  }
  return best;
}
