// Çekirdek sözlüğü LEXICON_PRINCIPLES.md kurallarına göre denetler, örnek cümleleri yazıp geri okur.
//   bun ref/sozluk.ts   → atlas/sozluk.html
// SPDX-License-Identifier: AGPL-3.0-or-later

import { buildAtlas } from "./atlas.ts";
import { mirrorGlyph, canonicalGlyph, rotGlyph } from "./cube.ts";
import lex from "../lexicon/core.rql.json";

type Word = { k: string; kavram: string; eylem: string | null; degil?: string; karsit?: string };
const words = lex.sozcukler as Word[], marks = lex.isaretler;
const atlas = buildAtlas(), R = new Map(atlas.map((r) => [r.k, r]));
const RING = 511 & ~16;
const val = (k: string) => R.get(k)!.value;
const key = (s: string) => s.replaceAll(" ", "_");

const lookup = new Map<string, { g: number; verb: boolean; k: string }>();
for (const w of words) {
  lookup.set(key(w.kavram), { g: val(w.k), verb: false, k: w.k });
  if (w.eylem) lookup.set(key(w.eylem), { g: val(w.k) | 16, verb: true, k: w.k });
}
for (const m of marks) lookup.set(key(m.ad), { g: val(m.k), verb: false, k: m.k });

function write(token: string) {
  const [name, ...mods] = token.split("+");
  const w = lookup.get(name);
  if (!w) throw new Error(`sözlükte yok: ${name}`);
  let g = w.g;
  for (const m of mods) {
    if (m === "değil") g ^= RING;
    else if (m === "geçmiş" && w.verb && R.get(w.k)!.orbit === 4) g = rotGlyph(g);
    else throw new Error(`geçersiz ek: ${token}`);
  }
  return g;
}

// Yazılabilen her biçim → glif. Aynı glife iki okuma düşerse sözlük belirsizdir.
const readings = new Map<number, Set<string>>();
const markKeys = new Set(marks.map((m) => key(m.ad)));
for (const [name, w] of lookup) {
  const forms = markKeys.has(name) ? [name]
    : [name, `${name}+değil`, ...(w.verb ? [`${name}+geçmiş`, `${name}+değil+geçmiş`] : [])];
  for (const f of forms) { const g = write(f); readings.set(g, (readings.get(g) ?? new Set()).add(f)); }
}
const read = (g: number) => [...(readings.get(g) ?? [])].join("|");

const used = [...[...words.map((w) => w.k), ...lex.bos].flatMap((k) => [k, R.get(k)!.complement]), ...marks.map((m) => m.k)];
const names = [...words.flatMap((w) => [w.kavram, w.eylem, w.degil]), ...marks.map((m) => m.ad)].filter((x) => x);
const sents = lex.cumleler.map((s) => ({ tr: s.tr, toks: s.yazim.split(" ") }));
const checks: [string, boolean][] = [
  ["30 sözcük, 2 boş yer, bunların olumsuzları ve 6 işaret 70 kökü bir kez kullanır", words.length === 30 && lex.bos.length === 2 && used.length === 70 && new Set(used).size === 70],
  ["işaretler tam olarak öz-tümleyen kökler", marks.every((m) => R.get(m.k)!.complement === m.k)],
  ["aynı ad iki kez geçmez", new Set(names).size === names.length],
  ["7 karşıt çift birbirinin aynası", words.filter((w) => w.karsit).length === 14 && words.every((w) => !w.karsit || canonicalGlyph(mirrorGlyph(val(w.k))) === val(w.karsit))],
  ["her eylem zaman alabilir", words.every((w) => !w.eylem || R.get(w.k)!.orbit === 4)],
  ["her glifin tek okuması var", [...readings.values()].every((s) => s.size === 1)],
  ["10 cümle tek küpe sığar", sents.length === 10 && sents.every((s) => s.toks.length <= 6)],
  ["10 cümle yazılıp aynen geri okunur", sents.every((s) => s.toks.every((t) => read(write(t)) === t))],
];
for (const [n, ok] of checks) console.log(`${ok ? "✓" : "✗"} ${n}`);
if (checks.some(([, ok]) => !ok)) process.exit(1);
console.log("cümlelerdeki yüz sayısı:", sents.map((s) => s.toks.length).join(" "));

const face = (token: string, t = token.replaceAll("_", " ").replaceAll("+", " + ")) => ({ g: write(token), t });
const row = (w: Word) => ({
  k: w.k, c: face(key(w.kavram)), a: w.eylem && face(key(w.eylem)), p: w.eylem && face(`${key(w.eylem)}+geçmiş`),
  n: w.eylem ? face(`${key(w.eylem)}+değil`) : face(`${key(w.kavram)}+değil`, w.degil),
});
const data = {
  groups: [
    { t: "Karşı yönlü çiftler", p: "Alt alta iki sözcük birbirinin aynasıdır.", rows: words.filter((w) => w.karsit).map(row) },
    { t: "Diğer sözcükler", p: "Karşı yönü olmayan varlıklar ve eylemler.", rows: words.filter((w) => !w.karsit && w.eylem).map(row) },
    { t: "Durum sözcükleri", p: "Zaman almaz; olumsuzu kendi başına bir sözcüktür.", rows: words.filter((w) => !w.eylem).map(row) },
  ],
  marks: marks.map((m) => ({ g: val(m.k), t: `${m.ad} (${m.gorev})` })),
  sents: sents.map((s) => ({ tr: s.tr, f: s.toks.map((t) => face(t)) })),
};
const dir = new URL("../atlas/", import.meta.url);
const tpl = await Bun.file(new URL("sozluk.template.html", dir)).text();
await Bun.write(new URL("sozluk.html", dir), tpl.replace("/*__DATA__*/null", () => JSON.stringify(data)));
console.log("→ atlas/sozluk.html");
