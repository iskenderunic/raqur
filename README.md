# Raqur

**Küp çevirerek hesaplayan, tersinir ve bilgiyi koruyan deneysel bir dil. Runix'in eylem dili olarak tasarlanıyor.**

*English below.* · Tanıtım ve deneme sayfası: https://mustafaiskender.com/raqur

> **Durum: taslak (v0.1.0).** Geometri, program katmanı ve değişmezler çalışan kodla doğrulandı. 30 sözcüklük ilk [sözlük](lexicon/core.rql.json) [kurallarıyla](LEXICON_PRINCIPLES.md) birlikte hazır; cümle yapısı henüz yok. Runix bu dili henüz çalıştırmıyor; planlayıcı yalnızca kuru çalıştırma yapar.

Bir yüz bir sembol (glif), altı yüz bir durum, bir hamle dizisi bir programdır. Programı çalıştırmak küpü çevirmektir.

```
(R U R' U')6      # 6 tekrarda başa dönen döngü
?20:D             # hücre 20 = 1 ise D uygula
```

## Öne çıkanlar

- **Geri alma yerleşiktir.** Her programın tersi mekanik olarak üretilir.
- **Bütünlük denetimi geometriden gelir.** Hiçbir program üç değişmezi bozamaz. Başlangıç değerleri durumla birlikte iletilirse tek bitlik her bozulma tespit edilir. Birden çok bitin bozulması gözden kaçabilir; bu bir hata düzeltme yöntemi değildir.
- **Küçük bir alfabe.** Yönden bağımsız 140 glif.
- **Bilinen bir yazım.** Hamleler Singmaster notasyonuyla yazılır.

Neyi iddia etmediği: [SPEC.md §1.1](SPEC.md#11-raqur-ne-değildir).

## Çalıştır

[Bun](https://bun.sh) gerekir, başka bağımlılık yoktur.

```bash
bun ref/verify.ts    # şartnamedeki sayısal iddiaları doğrular
bun ref/atlas.ts     # glif atlasını üretir ve sayılarını doğrular
bun ref/plan.ts examples/yayin.rqr saglik=1 temiz=1 onay=1   # eylem planı (kuru çalıştırma)
```

## İçerik

| Yol | |
|---|---|
| [SPEC.md](SPEC.md) · [SPEC.en.md](SPEC.en.md) | Şartname (Türkçe asıl metin, İngilizce çeviri) |
| [ROADMAP.md](ROADMAP.md) | Yol haritası |
| [LEXICON_PRINCIPLES.md](LEXICON_PRINCIPLES.md) | Sözlük kuralları |
| `ref/cube.ts` | Geometri, hamleler, glifler, değişmezler |
| `ref/program.ts` | Ayrıştırıcı, yorumlayıcı, ters alma |
| `ref/verify.ts` | İddiaların doğrulaması |
| `ref/plan.ts`, `profiles/runix-ops.ts` | Eylem planlayıcı ve ilk eylem profili (taslak) |
| `atlas/atlas.html` | Glif atlası: 70 kök × 2 kip. [Tarayıcıda aç](https://mustafaiskender.com/projects/raqur/atlas.html) |
| `lexicon/core.rql.json`, `ref/sozluk.ts`, `atlas/sozluk.html` | Çekirdek sözlük v0, denetleyicisi ve glifleri. [Tarayıcıda aç](https://mustafaiskender.com/projects/raqur/sozluk.html) |
| `atlas/varyasyonlar.html`, `ref/varyasyon.ts` | Beş kararın 243 birleşiminin denemesi |
| `atlas/kararlar.html` | Sözlük kararlarını karşılaştırma aracı. [Tarayıcıda aç](https://mustafaiskender.com/projects/raqur/kararlar.html) |

`atlas/*.html` ve `atlas/atlas.json` üretilen dosyalardır; değişiklik `*.template.html` dosyalarına yapılır.

## Lisans

| Kapsam | Lisans | Dosya |
|---|---|---|
| Kod (`ref/`, `profiles/`, `examples/`, `atlas/*.html`, `.github/`) | AGPL-3.0-or-later | [LICENSE](LICENSE) |
| Şartname, belgeler, glif verisi (`*.md`, `atlas/atlas.json`) ve sözlükler (`lexicon/`) | CC BY-SA 4.0 | [LICENSE-CONTENT](LICENSE-CONTENT) |

Copyright © 2026 Mustafa İskender ve Raqur katkıcıları.

Katkıya açıktır: [CONTRIBUTING.md](CONTRIBUTING.md). “Rubik's Cube” tescilli bir markadır; Raqur bu markayla bağlantılı değildir.

---

# English

**An experimental, reversible, information-preserving language that computes by turning a cube. Being designed as the action language of [Runix](https://github.com/iskenderunic/runix).**

Introduction and playground: https://mustafaiskender.com/en/raqur

> **Status: draft (v0.1.0).** The geometry, the program layer and the invariants are verified by running code. A first [lexicon](lexicon/core.rql.json) of 30 words exists along with its [rules](LEXICON_PRINCIPLES.md); sentence structure is not defined yet. Runix does not execute this language yet; the planner only performs dry runs.

One face is a symbol (glyph), six faces are a state, a sequence of moves is a program. Running a program means turning the cube.

- **Undo is built in.** The inverse of every program is derived mechanically.
- **Integrity checking comes from the geometry.** No program can change three invariants. If their initial values are sent along with the state, every single-bit corruption is detected. Multi-bit corruption can go unnoticed; this is not error correction.
- **A small alphabet.** 140 orientation-independent glyphs.
- **Familiar notation.** Moves are written in Singmaster notation.

Full specification: [SPEC.en.md](SPEC.en.md). What Raqur does not claim: [§1.1](SPEC.en.md#11-what-raqur-is-not).

```bash
bun ref/verify.ts    # checks every numeric claim in the specification
bun ref/atlas.ts     # generates the glyph atlas and checks its numbers
bun ref/plan.ts examples/yayin.rqr saglik=1 temiz=1 onay=1   # action plan (dry run)
```

Only [Bun](https://bun.sh) is required. Program output and the atlas pages are in Turkish.

**License:** code (`ref/`, `profiles/`, `examples/`, `atlas/*.html`, `.github/`) under AGPL-3.0-or-later ([LICENSE](LICENSE)); specification, documents and glyph data (`*.md`, `atlas/atlas.json`) under CC BY-SA 4.0 ([LICENSE-CONTENT](LICENSE-CONTENT)). Copyright © 2026 Mustafa İskender and Raqur contributors. “Rubik's Cube” is a registered trademark; Raqur is not affiliated with it.
