// Raqur planlayıcı: bir eylem profiliyle .rqr planını KURU çalıştırır (hiçbir araç çağrılmaz).
//   bun ref/plan.ts examples/yayin.rqr saglik=1 temiz=1 onay=1
// SPDX-License-Identifier: AGPL-3.0-or-later

import { FACES, MOVES, apply, formatState, invariants, type State } from "./cube.ts";
import { format, inverse, parse, type Node } from "./program.ts";
import { PROFILE } from "../profiles/runix-ops.ts";

// --- Ön işleme: gözlem adları → merkez hücre, mühürler ayrılır ---
export function compile(src: string) {
  let text = src.replace(/#.*$/gm, "");
  const seals: string[] = [];
  text = text.replace(/!(\w+)/g, (_, name) => {
    if (!PROFILE.seals[name]) throw new Error(`Bilinmeyen mühür: !${name}`);
    seals.push(name);
    return "\u0000";
  });
  if (/\u0000[^\u0000]*[^\s\u0000]/.test(text)) throw new Error("Mühürler yalnızca planın sonunda yer alabilir");
  text = text.replace(/\u0000/g, "");
  text = text.replace(/\?([\w,]+):/g, (_, names: string) =>
    "?" + names.split(",").map((n) => {
      const o = PROFILE.observations[n];
      if (!o) throw new Error(`Bilinmeyen gözlem: ${n}`);
      return o.cell;
    }).join(",") + ":");
  const prog = parse(text);
  const check = (ns: Node[]) => ns.forEach((nd) => {
    if (nd.t === "group") return check(nd.body);
    if (nd.m.endsWith("2")) throw new Error(`${nd.m}: eylem profillerinde yarım tur yoktur`);
    if (!PROFILE.moves[nd.m[0]]) throw new Error(`${nd.m[0]} yüzüne eylem atanmamış`);
  });
  check(prog);
  return { prog, seals };
}

// Başlangıç durumu: gözlemler merkezlerde, diğer 48 hücre sabit bir "Runix deseni".
function initialState(obs: Record<string, number>): State {
  let h = 2166136261; // FNV-1a("runix") ile tohumlanan basit üreteç
  for (const ch of "runix") h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const s = Uint8Array.from({ length: 54 }, () => ((h = Math.imul(h ^ (h >>> 13), 0x5bd1e995)) >>> 31) & 1);
  FACES.forEach((_, k) => (s[k * 9 + 4] = 0));
  for (const [n, v] of Object.entries(obs)) s[PROFILE.observations[n].cell] = v ? 1 : 0;
  return s;
}

// İz: hangi adım çalıştı, hangisi koşul tutmadığı için atlandı.
type Step = { m: string; fired: boolean; cond?: string };
function trace(prog: Node[], s: State, out: Step[]): State {
  for (const nd of prog) {
    if (nd.t === "group") { for (let i = 0; i < nd.n; i++) s = trace(nd.body, s, out); continue; }
    const fired = nd.t === "move" || nd.ctrl.every((k) => s[k] === 1);
    const cond = nd.t === "cond"
      ? nd.ctrl.map((k) => Object.entries(PROFILE.observations).find(([, o]) => o.cell === k)![0]).join(" ∧ ")
      : undefined;
    out.push({ m: nd.m, fired, cond });
    if (fired) s = apply(s, MOVES[nd.m]);
  }
  return s;
}

const named = (t: string) => t.replace(/\?([\d,]+):/g, (_, cs: string) => "?" + cs.split(",").map((c) =>
  Object.entries(PROFILE.observations).find(([, o]) => o.cell === Number(c))?.[0] ?? c).join(",") + ":");
const describe = (m: string) => {
  const a = PROFILE.moves[m[0]];
  return m.endsWith("'") ? `${a.inverse}${a.inverseReady ? "" : "  ⚠ ARAÇ YOK"}` : `${a.tool} — ${a.what}`;
};
const glyphs = (s: State) => {
  const rows = [0, 1, 2].map((r) => FACES.map((_, k) =>
    [0, 1, 2].map((c) => (s[k * 9 + r * 3 + c] ? "■" : "□")).join("")).join("  "));
  return [FACES.map((f) => ` ${f} `).join("  "), ...rows].map((l) => "    " + l).join("\n");
};

export function plan(src: string, obs: Record<string, number>) {
  const { prog, seals } = compile(src);
  const s0 = initialState(obs);
  const fwd: Step[] = [], back: Step[] = [];
  const s1 = trace(prog, s0, fwd);
  const inv = inverse(prog);
  const s2 = trace(inv, s1, back);

  console.log(`Plan     : ${named(format(prog))}${seals.map((x) => " !" + x).join("")}`);
  console.log(`Ters plan: ${named(format(inv))}\n`);
  console.log("Gözlemler (plan öncesi, merkezlerde):");
  for (const [n, o] of Object.entries(PROFILE.observations)) console.log(`  ${n.padEnd(7)} = ${s0[o.cell]}   ${o.what} (${o.tool})`);

  const prep = [...new Set(fwd.filter((st) => st.fired).map((st) => st.m[0]))].filter((m) => PROFILE.moves[m].before);
  if (prep.length) {
    console.log("\nHazırlık (hamle değildir; ilgili adımdan ÖNCE yapılmazsa telafi çalışmaz):");
    prep.forEach((m) => console.log(`  ${m}: ${PROFILE.moves[m].before}`));
  }

  console.log("\nİleri:");
  fwd.forEach((st, i) => console.log(`  ${String(i + 1).padStart(2)}. ${st.fired ? "▶" : "·"} ${st.m.padEnd(3)} ${describe(st.m)}${st.cond ? `   [koşul: ${st.cond}${st.fired ? "" : " — tutmadı, atlandı"}]` : ""}`));
  for (const x of seals) {
    const ok = s0[PROFILE.observations.onay.cell] === 1;
    console.log(`   ${ok ? "■" : "✗"} !${x} ${PROFILE.seals[x].tool} — ${PROFILE.seals[x].what}${ok ? "" : "   [ONAY YOK — mühür uygulanmaz]"}`);
  }

  console.log("\nTelafi (bir adım başarısız olursa, o adıma kadar olanlar tersten):");
  back.filter((st) => st.fired).forEach((st, i) => console.log(`  ${String(i + 1).padStart(2)}. ◀ ${st.m.padEnd(3)} ${describe(st.m)}`));
  if (seals.length) console.log("     (mühürler telafi edilemez — bu yüzden planın en sonundadır)");

  const gaps = [...new Set(fwd.filter((st) => st.fired && !PROFILE.moves[st.m[0]].inverseReady).map((st) => st.m[0]))];
  const back2start = s2.every((b, i) => b === s0[i]);
  const invOk = JSON.stringify(invariants(s1)) === JSON.stringify(invariants(s0));
  console.log(`\nPlan izi (plan sonrası küp durumu; benzersiz değildir):\n${glyphs(s1)}\n    ${formatState(s1)}`);
  console.log(`\nKontroller:`);
  console.log(`  ${invOk ? "✓" : "✗"} değişmezler korundu`);
  console.log(`  ${back2start ? "✓" : "✗"} plan + ters plan = başlangıç durumu`);
  console.log(`  ${gaps.length ? "✗" : "✓"} her ileri adımın telafi aracı var${gaps.length ? ` — eksik: ${gaps.map((g) => PROFILE.moves[g].inverse).join(", ")}` : ""}`);
  const ok = invOk && back2start && gaps.length === 0;
  console.log(`\nKarar: ${ok ? "PLAN KABUL — her adımın tersi tanımlı" : "PLAN REDDEDİLDİ — telafi aracı eksik"}`);
  return ok;
}

if (import.meta.main) {
  const [file, ...args] = process.argv.slice(2);
  if (!file) { console.error("Kullanım: bun ref/plan.ts <plan.rqr> [saglik=1 temiz=1 onay=1]"); process.exit(2); }
  const obs = Object.fromEntries(args.map((a) => { const [k, v] = a.split("="); return [k, Number(v)]; }));
  const bad = args.find((a) => !/^(\w+)=[01]$/.test(a) || !PROFILE.observations[a.split("=")[0]]);
  if (bad) { console.error(`Hata: geçersiz gözlem "${bad}"`); process.exit(2); }
  try { process.exit(plan(await Bun.file(file).text(), obs) ? 0 : 1); }
  catch (e) { console.error(`Hata: ${(e as Error).message}`); process.exit(2); }
}
