// Raqur program katmanı — ayrıştırıcı, yorumlayıcı, ters alma.
// SPDX-License-Identifier: AGPL-3.0-or-later
//
// Sözdizimi (bkz. spec §6–7):
//   R U' F2            temel hamleler
//   (R U R' U')6       grup ve tekrar
//   ?20:R              koşullu hamle: hücre 20 = 1 ise R
//   ?20,33:R           çoklu kontrol: hepsi 1 ise R
//   # yorum

import { MOVES, apply, support, type State } from "./cube.ts";

export type Node =
  | { t: "move"; m: string }
  | { t: "cond"; ctrl: number[]; m: string }
  | { t: "group"; body: Node[]; n: number };

const inverseName = (m: string) => (m.endsWith("2") ? m : m.endsWith("'") ? m[0] : m + "'");

export function parse(src: string): Node[] {
  const toks = src.replace(/#.*$/gm, "").match(/\?[\d,]+:[URFDLB][2']?|[URFDLB][2']?|\(|\)\d*/g) ?? [];
  const cleaned = src.replace(/#.*$/gm, "").replace(/\?[\d,]+:[URFDLB][2']?|[URFDLB][2']?|\(|\)\d*|\s+/g, "");
  if (cleaned) throw new Error(`Tanınmayan sözdizimi: "${cleaned}"`);
  let pos = 0;
  const seq = (): Node[] => {
    const out: Node[] = [];
    while (pos < toks.length && !toks[pos].startsWith(")")) {
      const tk = toks[pos++];
      if (tk === "(") {
        const body = seq();
        const close = toks[pos++];
        if (!close) throw new Error("Kapanmamış parantez");
        out.push({ t: "group", body, n: close.length > 1 ? Number(close.slice(1)) : 1 });
      } else if (tk.startsWith("?")) {
        const [c, m] = tk.slice(1).split(":");
        const ctrl = c.split(",").map(Number);
        const sup = new Set(support(MOVES[m]));
        for (const k of ctrl) {
          if (!(k >= 0 && k < 54)) throw new Error(`Geçersiz kontrol hücresi: ${k}`);
          if (sup.has(k)) throw new Error(`?${c}:${m} — kontrol hücresi ${k}, ${m} hamlesiyle yer değiştiriyor (tersinirlik bozulur)`);
        }
        out.push({ t: "cond", ctrl, m });
      } else out.push({ t: "move", m: tk });
    }
    return out;
  };
  const prog = seq();
  if (pos < toks.length) throw new Error("Fazladan kapanış parantezi");
  return prog;
}

export function run(prog: Node[], s: State): State {
  for (const nd of prog) {
    if (nd.t === "move") s = apply(s, MOVES[nd.m]);
    else if (nd.t === "cond") { if (nd.ctrl.every((k) => s[k] === 1)) s = apply(s, MOVES[nd.m]); }
    else for (let i = 0; i < nd.n; i++) s = run(nd.body, s);
  }
  return s;
}

// Ters program: sıra ters, her hamle tersine. Koşullu hamlelerde kontrol hücresi
// hamlenin desteğinde olmadığından koşul aynen korunur.
export function inverse(prog: Node[]): Node[] {
  return [...prog].reverse().map((nd): Node =>
    nd.t === "move" ? { t: "move", m: inverseName(nd.m) }
    : nd.t === "cond" ? { t: "cond", ctrl: nd.ctrl, m: inverseName(nd.m) }
    : { t: "group", body: inverse(nd.body), n: nd.n });
}

export function format(prog: Node[]): string {
  return prog.map((nd) =>
    nd.t === "move" ? nd.m : nd.t === "cond" ? `?${nd.ctrl.join(",")}:${nd.m}` : `(${format(nd.body)})${nd.n === 1 ? "" : nd.n}`).join(" ");
}
