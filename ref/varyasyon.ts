// Sözlük kararlarının bütün varyasyonlarını (3^5 = 243) gerçek gliflerle dener.
//   bun ref/varyasyon.ts   → atlas/varyasyonlar.json + atlas/varyasyonlar.html
// SPDX-License-Identifier: AGPL-3.0-or-later

import { buildAtlas, type Root } from "./atlas.ts";
import { MOVES, apply, canonicalGlyph, mirrorGlyph, rotGlyph, type State } from "./cube.ts";

const RING = 511 & ~16;
const atlas = buildAtlas();
const byK = new Map(atlas.map((r) => [r.k, r]));
const rootOf = (g: number) => canonicalGlyph(g & ~16);
const comp = (g: number) => g ^ RING; // yalnızca dış halka
const rotN = (g: number, n: number) => { while (n-- > 0) g = rotGlyph(g); return g; };

const MERKEZ = ["kip", "serbest", "vurgu"] as const;
const YON = ["anlamsiz", "cekim", "rol"] as const;
const OLUMSUZ = ["tumleyen", "ayna", "sozcuk"] as const;
const OZ = ["karsit", "yapi", "ayrilmis"] as const;
const IKON = ["ikonik", "soyut", "karma"] as const;
type Olumsuz = (typeof OLUMSUZ)[number];

const negOp = (o: Olumsuz) => (o === "tumleyen" ? comp : o === "ayna" ? mirrorGlyph : null);
const oppOp = (o: Olumsuz) => (o === "tumleyen" ? mirrorGlyph : o === "ayna" ? comp : null);

/** Köklerin verilen dönüşümler altındaki aileleri. */
function families(roots: Root[], ops: ((g: number) => number)[]): number[][] {
  const seen = new Set<number>(), out: number[][] = [];
  for (const r of roots) {
    if (seen.has(r.value)) continue;
    const fam = new Set([r.value]);
    for (const v of fam) for (const op of ops) fam.add(rootOf(op(v))); // Set büyürken gezilir
    fam.forEach((v) => seen.add(v));
    out.push([...fam]);
  }
  return out;
}

function measure(merkez: string, yon: string, olumsuz: Olumsuz, oz: string) {
  const roots = oz === "karsit" ? atlas : atlas.filter((r) => r.complement !== r.k);
  const neg = negOp(olumsuz), opp = oppOp(olumsuz);
  const words = families(roots, neg ? [neg] : []);                      // "değil" hali ayrı sözcük sayılmaz
  const shapes = families(roots, [neg, opp].filter((x) => x !== null)); // ezberlenecek temel şekil
  const k = merkez === "serbest" ? 2 : 1;

  // Tuzak: "değil X" yazıldığında glif yine X'in köküne düşüyorsa olumsuzluk okunamaz.
  const trap = neg ? roots.filter((r) => rootOf(neg(r.value)) === r.value).length : 0;
  // Aynı soru karşıt yön için: karşıtı kendisi olan kökler.
  const noOpposite = opp ? roots.filter((r) => rootOf(opp(r.value)) === r.value).length : roots.length;
  const inflect = roots.filter((r) => r.orbit === 4).length;
  return {
    words: words.length * k,
    shapes: shapes.length * k,
    negatable: words.filter((f) => f.length > 1).length * k,
    inflectable: yon === "anlamsiz" ? 0 : Math.round((100 * inflect) / roots.length),
    trap,
    noOpposite,
  };
}

// --- Deneme cümleleri: kökler yalnızca örnektir, sözlük kararı değildir ---
const W = { runix: "K11", icerik: "K12", ben: "K14", sistem: "K16", yayinla: "K17", gir: "K21", cik: "K22" };
const F = { degil: "K02", gecmis: "K03", nesne: "K05", soru: "K06" };
type Tok = { w: keyof typeof W; t: string; verb?: boolean; neg?: boolean; past?: boolean; obj?: boolean; q?: boolean };
const SENTENCES: { s: string; toks: Tok[] }[] = [
  { s: "Runix içeriği yayınladı.", toks: [{ w: "runix", t: "Runix" }, { w: "icerik", t: "içerik", obj: true }, { w: "yayinla", t: "yayınla", verb: true, past: true }] },
  { s: "Girme, çık.", toks: [{ w: "gir", t: "gir", verb: true, neg: true }, { w: "cik", t: "çık", verb: true }] },
  { s: "Ben girmedim.", toks: [{ w: "ben", t: "ben" }, { w: "gir", t: "gir", verb: true, neg: true, past: true }] },
  { s: "Sistem içeriği yayınlamadı mı?", toks: [{ w: "sistem", t: "sistem" }, { w: "icerik", t: "içerik", obj: true }, { w: "yayinla", t: "yayınla", verb: true, neg: true, past: true, q: true }] },
];

function encode(toks: Tok[], merkez: string, yon: string, olumsuz: Olumsuz) {
  const out: { g: number; t: string; ek?: boolean }[] = [];
  const val = (k: string) => byK.get(k)!.value;
  for (const x of toks) {
    let g = val(W[x.w]);
    const opp = oppOp(olumsuz), neg = negOp(olumsuz);
    const label = [x.t], extra: { g: number; t: string; ek: true }[] = [];
    if (x.w === "cik" && opp) g = opp(val(W.gir)); // "çık", "gir"den türer
    if (x.neg) { if (neg) { g = neg(g); label.push("değil"); } else extra.push({ g: val(F.degil), t: "değil", ek: true }); }
    if (x.past) { if (yon === "cekim") { g = rotGlyph(g); label.push("geçmiş"); } else extra.push({ g: val(F.gecmis), t: "geçmiş", ek: true }); }
    if (x.obj) { if (yon === "rol") { g = rotGlyph(g); label.push("nesne"); } else extra.push({ g: val(F.nesne), t: "-i", ek: true }); }
    if (x.q) { if (merkez === "vurgu") { g |= 16; label.push("soru"); } else extra.push({ g: val(F.soru), t: "mı?", ek: true }); }
    if (merkez === "kip" && x.verb) g |= 16;
    out.push({ g, t: label.join(" + ") }, ...extra);
  }
  return out;
}

// Bir hamleden sonra kaç yüzün kökü aynı kalır? (sabit tohumlu örnekleme)
function moveDamage(samples = 60000) {
  let seed = 20261221;
  const rnd = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 16) & 1;
  const names = Object.keys(MOVES);
  const face = (s: State, k: number) => { let v = 0; for (let i = 0; i < 9; i++) v |= s[k * 9 + i] << i; return rootOf(v); };
  let kept = 0;
  for (let t = 0; t < samples; t++) {
    const s = Uint8Array.from({ length: 54 }, rnd), o = apply(s, MOVES[names[t % names.length]]);
    for (let k = 0; k < 6; k++) if (face(s, k) === face(o, k)) kept++;
  }
  return Math.round((10 * kept) / samples) / 10;
}

export function build() {
  const variants = MERKEZ.flatMap((merkez) => YON.flatMap((yon) => OLUMSUZ.flatMap((olumsuz) => OZ.flatMap((oz) => {
    const m = measure(merkez, yon, olumsuz, oz);
    const faces = SENTENCES.map((x) => encode(x.toks, merkez, yon, olumsuz).length);
    return IKON.map((ikon) => ({ merkez, yon, olumsuz, oz, ikon, ...m, faces, total: faces.reduce((a, b) => a + b) }));
  }))));
  const examples = Object.fromEntries(MERKEZ.flatMap((a) => YON.flatMap((b) => OLUMSUZ.map((c) =>
    [`${a}|${b}|${c}`, SENTENCES.map((x) => encode(x.toks, a, b, c))]))));
  return { variants, examples, sentences: SENTENCES.map((x) => x.s), kept: moveDamage() };
}

if (import.meta.main) {
  const d = build();
  const at = (o: string, z = "karsit") => d.variants.find((v) => v.merkez === "kip" && v.yon === "cekim" && v.olumsuz === o && v.oz === z)!;
  const outcomes = new Set(d.variants.map((v) => [v.merkez, v.yon, v.olumsuz, v.oz].join())).size;
  const checks: [string, boolean][] = [
    ["243 varyasyon denendi", d.variants.length === 243],
    ["'değil' tuzağı: tümleyende 6, aynada 32 kök", at("tumleyen").trap === 6 && at("ayna").trap === 32],
    ["tümleyen = değil: 38 sözcük, 27 temel şekil", at("tumleyen").words === 38 && at("tumleyen").shapes === 27],
    ["ayna = değil: 51 sözcük, 19'u olumsuzlanır", at("ayna").words === 51 && at("ayna").negatable === 19],
    ["ayrı 'değil': 70 sözcük", at("sozcuk").words === 70],
    ["bir hamlede ortalama 2,5 yüz kökünü korur", d.kept === 2.5],
  ];
  for (const [n, ok] of checks) console.log(`${ok ? "✓" : "✗"} ${n}`);
  console.log(`ikonik/soyut sayıları etkilemiyor; farklı sonuç: ${outcomes}`);
  for (const o of OLUMSUZ) for (const z of OZ) { const v = at(o, z); console.log(o.padEnd(9), z.padEnd(9), "sözcük", v.words, "şekil", v.shapes, "olumsuz", v.negatable, "tuzak", v.trap, "karşıtsız", v.noOpposite, "yüz", v.faces.join("/")); }
  console.log("6 yüze sığmayan cümlesi olan:", d.variants.filter((v) => Math.max(...v.faces) > 6).length);
  if (checks.some(([, ok]) => !ok)) process.exit(1);
  const dir = new URL("../atlas/", import.meta.url);
  await Bun.write(new URL("varyasyonlar.json", dir), JSON.stringify(d));
  const tpl = await Bun.file(new URL("varyasyonlar.template.html", dir)).text();
  await Bun.write(new URL("varyasyonlar.html", dir), tpl.replace("/*__DATA__*/null", () => JSON.stringify(d)));
  console.log("→ atlas/varyasyonlar.json, atlas/varyasyonlar.html");
}
