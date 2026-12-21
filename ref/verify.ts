// Şartnamedeki her sayısal iddiayı çalıştırarak doğrular.  bun ref/verify.ts
// SPDX-License-Identifier: AGPL-3.0-or-later
import { CUBIES, FACELETS, MOVES, apply, canonicalGlyph, rotGlyph, classOf, compose, invariants, isIdentity, support, type Perm, type State } from "./cube.ts";
import { format, inverse, parse, run } from "./program.ts";

let fail = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + detail : ""}`);
  if (!ok) fail++;
};
const rand = (): State => Uint8Array.from({ length: 54 }, () => (Math.random() < 0.5 ? 1 : 0));
const seqPerm = (s: string) => s.split(/\s+/).reduce<Perm>((a, m) => compose(a, MOVES[m]), Int8Array.from({ length: 54 }, (_, i) => i));
const order = (p: Perm) => { let x = p, n = 1; while (!isIdentity(x)) { x = compose(x, p); n++; } return n; };

// Geometri
const cls = FACELETS.map((_, i) => classOf(i));
check("54 hücre: 6 merkez / 24 kenar / 24 köşe", cls.filter((c) => c === "center").length === 6 && cls.filter((c) => c === "edge").length === 24 && cls.filter((c) => c === "corner").length === 24);
check("26 görünür parça: 6 merkez, 12 kenar, 8 köşe", CUBIES.length === 26 && CUBIES.filter((c) => c.length === 2).length === 12 && CUBIES.filter((c) => c.length === 3).length === 8);
check("Yüz çevirme 20 hücreyi hareket ettirir", Object.keys(MOVES).filter((m) => m.length === 1).every((m) => support(MOVES[m]).length === 20));

// Grup gerçekleri (bilinen değerlerle çapraz kontrol)
check("R mertebesi 4", order(MOVES.R) === 4);
check("(R U R' U') mertebesi 6", order(seqPerm("R U R' U'")) === 6);
check("(R U) mertebesi 105", order(seqPerm("R U")) === 105);
check("R' = R⁻¹", isIdentity(compose(MOVES.R, MOVES["R'"])));

// Yüz çevirmesi kendi yüzünün glifini tam 90° döndürür (çekim kuralının dayanağı)
{
  let ok = true;
  for (let k = 0; k < 6; k++) for (let t = 0; t < 50; t++) {
    const s = rand(); const f = "URFDLB"[k];
    const face = (x: State) => [...x.slice(k * 9, k * 9 + 9)].reduce((v, b, i) => v | (b << i), 0);
    if (face(apply(s, MOVES[f])) !== rotGlyph(face(s))) ok = false;
  }
  check("X hamlesi X yüzünün glifini saat yönünde 90° döndürür (6 yüz)", ok);
}

// Glifler
const g4 = new Set(Array.from({ length: 512 }, (_, g) => canonicalGlyph(g)));
const g8 = new Set(Array.from({ length: 512 }, (_, g) => canonicalGlyph(g, true)));
check("Dönmeden bağımsız glif sayısı 140", g4.size === 140, String(g4.size));
check("Dönme+aynadan bağımsız glif sayısı 102", g8.size === 102, String(g8.size));

// Değişmezler — rastgele programlar altında
const moves = Object.keys(MOVES);
let invOk = true, revOk = true, detect = true;
for (let t = 0; t < 2000; t++) {
  const s = rand();
  const src = Array.from({ length: 30 }, () => {
    const m = moves[Math.random() * moves.length | 0];
    if (Math.random() < 0.3) {
      const free = FACELETS.map((_, i) => i).filter((i) => !support(MOVES[m]).includes(i) && classOf(i) !== "center");
      return `?${free[Math.random() * free.length | 0]}:${m}`;
    }
    return m;
  }).join(" ");
  const prog = parse(src);
  const out = run(prog, s);
  if (JSON.stringify(invariants(out)) !== JSON.stringify(invariants(s))) invOk = false;
  if (!run(inverse(prog), out).every((b, i) => b === s[i])) revOk = false;
  // Tek bit hatası her zaman değişmezi bozar
  for (let k = 0; k < 54; k++) {
    const bad = out.slice(); bad[k] ^= 1;
    if (JSON.stringify(invariants(bad)) === JSON.stringify(invariants(s))) detect = false;
  }
}
check("Değişmezler koşullu programlar altında korunur (2000 rastgele test)", invOk);
check("Her program tersiyle geri alınır (2000 rastgele test)", revOk);
check("Tek bit hatası tespit edilir (2000 durum × 54 hücre)", detect);

// Sınır: birden çok bit bozulursa değişmezler aynı kalabilir. Karşı örnek: bir köşeden 1 silinip boş bir köşeye 1 yazılır.
{
  const [a, b] = CUBIES.filter((c) => c.length === 3);
  const s = new Uint8Array(54); s[a[0]] = 1;
  const bad = s.slice(); bad[a[0]] = 0; bad[b[0]] = 1;
  check("Sınır: iki bitlik bozulma gözden kaçabilir (karşı örnek)", JSON.stringify(invariants(bad)) === JSON.stringify(invariants(s)));
}

// Tersinirlik kuralı: kontrol hücresi hamlenin desteğindeyse reddedilir
let rejected = false; try { parse("?9:R"); } catch { rejected = true; }
check("?9:R reddedilir (hücre 9, R ile hareket eder)", rejected);

console.log(`\nÖrnek ters program: ${format(parse("(R U R' U')6 ?20:D"))}  ⟶  ${format(inverse(parse("(R U R' U')6 ?20:D")))}`);
console.log(fail ? `\n${fail} kontrol BAŞARISIZ` : "\nTüm kontroller geçti.");
process.exit(fail ? 1 : 0);
