# Raqur Specification

**Version:** 0.1.0 (draft)
**License:** CC BY-SA 4.0 (this document) · AGPL-3.0-or-later (reference code)
**Status:** Experimental. The geometry, glyph, order and invariant claims in this document are checked by `ref/verify.ts`.
**Translation:** This is a translation of [SPEC.md](SPEC.md). The Turkish text is authoritative.

---

## 1. What is Raqur?

Raqur is a **reversible, information-preserving** language defined on the **geometry of the 3×3×3 cube**. It has three layers:

| Layer | Unit | Carries |
|---|---|---|
| **Glyph** | One face (3×3, black/white) | A symbol: a concept, word or sign |
| **Cube** | 6 faces, 54 cells | A state: the meaning held together by 6 glyphs |
| **Program** | A sequence of moves | A transformation from one state to another |

Raqur is being designed as the **action language** of [Runix](https://github.com/iskenderunic/runix) (§12). It is not Runix's language of thought and not a communication protocol, and Runix does not execute Raqur programs today.

The core idea: **running a program means turning the cube.** Turning destroys no information, so every Raqur program can be undone and always preserves certain quantities.

### 1.1 What Raqur is not

This specification does **not** claim any of the following:

- It is not **faster** than text-based languages or network protocols. A cube state is 54 bits (less than 7 bytes).
- It cannot be **mapped directly** to the internal representations (latent space) of AI models; those have thousands of dimensions and differ from model to model.
- It does not **eliminate** the compiler or interpreter; any table that ties a pattern to a meaning is an interpreter.
- It does not **correct** errors; the invariants in §5 **detect** them.

---

## 2. Geometry

### 2.1 Faces and cell numbers

Faces use Singmaster names and are stored in this order: **U R F D L B** (Up, Right, Front, Down, Left, Back).

On each face, cells are numbered 0–8 row by row, **looking at the face from outside**. Global index = `face_order × 9 + cell`.

```
                 ┌──────────┐
                 │  0  1  2 │
                 │  3  4  5 │  U
                 │  6  7  8 │
      ┌──────────┼──────────┼──────────┬──────────┐
      │ 36 37 38 │ 18 19 20 │  9 10 11 │ 45 46 47 │
    L │ 39 40 41 │ 21 22 23 │ 12 13 14 │ 48 49 50 │ B
      │ 42 43 44 │ 24 25 26 │ 15 16 17 │ 51 52 53 │
      └──────────┼──────────┼──────────┴──────────┘
                 │ 27 28 29 │
                 │ 30 31 32 │  D
                 │ 33 34 35 │
                 └──────────┘
                      F        R
```

In this net, the top edge of U faces B and the top edge of D faces F.

### 2.2 Cell classes

| Class | Cells | Position on the face | Piece |
|---|---|---|---|
| Center | 6 | 4 | 6 single-cell pieces |
| Edge | 24 | 1, 3, 5, 7 | 12 two-cell pieces |
| Corner | 24 | 0, 2, 6, 8 | 8 three-cell pieces |

A **piece** (cubie) is a group of cells that move together on a physical cube.

---

## 3. Glyph layer

A glyph is the 3×3 pattern of one face: 9 bits, **512** raw patterns. Bit `i` = cell `i`.

A person or camera reading a face often does not know which side is "up". Raqur therefore defines three reading modes (identifiers are kept in Turkish):

| Mode | Distinguishable glyphs | When |
|---|---|---|
| `ham` (raw) | 512 | Orientation is known (net drawing, digital transfer) |
| `dönmez` (rotation-invariant) | **140** | Orientation unknown; 90° rotations are equivalent |
| `dönmez+ayna` (rotation and mirror) | **102** | Orientation and mirroring unknown |

**Canonical form:** the **smallest**, as a 9-bit integer, of all rotated (and, if needed, mirrored) versions of the glyph. A clockwise 90° rotation maps `(row, column) → (column, 2 − row)`.

**Lexicon:** the table that maps canonical glyphs to concepts is **outside** this specification. Different communities may publish different lexicons (§8). 140 symbols are enough for a small basic vocabulary.

---

## 4. Cube layer

A **state** is a 54-bit vector: faces in U R F D L B order, cells 0–8 on each.

Text form (spaces and face labels are optional):

```
U:000010000 R:000010000 F:111111111 D:000010000 L:000010000 B:000010000
```

### 4.1 Centers = header

Basic moves (§6) **never** move the center cells. The 6 center bits therefore serve as a **header** that stays constant throughout a program: lexicon/profile id, version or compile-time flags (6 bits = 64 values).

### 4.2 Faces have no fixed roles

A face turn moves cells across the 4 neighbouring faces. A fixed assignment such as "F = data, B = operator" therefore loses its meaning after moves. If roles are needed, they must be defined over **sets of cells**, together with the program.

---

## 5. Invariants (integrity)

Whatever program runs, the following **do not change**:

- **D1, centers:** the 6 center bits.
- **D2, corner histogram:** how many of the 8 corner pieces carry 0, 1, 2 or 3 ones.
- **D3, edge histogram:** how many of the 12 edge pieces carry 0, 1 or 2 ones.

**Why:** basic moves carry pieces as a whole. A corner stays a corner, an edge stays an edge, and the cells of a piece never separate.

**Use:** the sender **also transmits** the (D1, D2, D3) values of the initial state along with the state; this is a small amount of extra data. The receiver compares the result with them. **Corruption of any single bit is always detected:** the corrupted bit changes either a center or the number of ones on exactly one piece, so D1, D2 or D3 changes.

**Limit:** when several bits are corrupted, the invariants may stay the same. For example, removing a `1` from one corner and adding a `1` to an empty corner goes unnoticed. The transmitted (D1, D2, D3) values must also arrive intact. The method detects errors, it does not correct them, and it offers no protection against deliberate tampering.

As a side effect, programs also preserve the total number of ones. In this sense Raqur is a **conservative** model of computation.

---

## 6. Program layer: basic moves

| Move | Meaning |
|---|---|
| `U R F D L B` | 90° clockwise, looking at the face from outside |
| `U' R' …` | 90° counterclockwise |
| `U2 R2 …` | 180° |

Each quarter turn moves exactly **20 cells** and is a pure **permutation**: it only relocates bits. It does not perform operations that lose information, such as AND or OR.

### 6.1 Grouping and repetition

```
(R U R' U')6
```

Parentheses form a group; the number after them is the repetition count. Group theory provides natural loops:

| Sequence | Order (repetitions until it returns to the start) |
|---|---|
| `R` | 4 |
| `R U R' U'` | 6 |
| `R U` | 105 |

### 6.2 Inverse program

The inverse of every program is obtained **mechanically**, by reversing the sequence and inverting each move:

```
(R U R' U')6 ?20:D   ⟶   ?20:D' (U R U' R')6
```

`run(inverse(P), run(P, s)) = s`. Undo is built into the language.

---

## 7. Conditional moves (computation)

On their own, plain moves only relocate bits. One rule is added for computation:

```
?20:R        apply R if cell 20 = 1
?20,33:R     apply R if cells 20 and 33 are both 1
```

### 7.1 Reversibility rule (mandatory)

> A control cell **cannot be one of the 20 cells moved** by the move it controls.

Thanks to this rule the move does not change its control bit. The inverse of `?c:M` is therefore `?c:M'`, and §6.2 holds unchanged. A program that breaks the rule is **rejected** (example: `?9:R`).

Center cells may be used as controls, but since they never change they act only as **compile-time switches**.

### 7.2 Properties

Conditional moves also carry pieces as a whole, so:

- the invariants in §5 are **preserved**,
- the program is **reversible**,
- the program is **deterministic**.

This resembles the **Fredkin gate** (controlled swap) of reversible computing: there one bit conditionally swaps two bits, here one or more cells conditionally permute 20 cells.

---

## 8. File formats

| Extension | Content |
|---|---|
| `.rqr` | Program: moves, groups, conditional moves; comments with `#` |
| `.rqs` | State: 54 bits (§4 text form) |
| `.rql.json` | Lexicon: `sozcukler` (words: root `k`, `kavram` = concept, `eylem` = action, `en`), `isaretler` (markers), `bos` (free roots) and `cumleler` (sentences). Example: `lexicon/core.rql.json` |

---

## 9. Physical layer

**Suggested route: a smart cube.** Bluetooth smart cubes send a stream of moves. The state is kept in software and the physical cube is an **input device**: every turn you make is a line of program.

**Reading with a camera** is an open problem:
- At most 3 faces are visible at once, so at least 2 images are needed.
- On a purely black/white cube the faces cannot be told apart. An orientation mark or a coloured frame is needed.

---

## 10. Open problems

1. **Universality:** with ancilla cells, can conditional moves build every reversible Boolean function within bounded memory? The similarity to Fredkin gates raises the question, but there is **neither a proof nor a disproof**. The invariants in §5 limit which states can be turned into one another, so a construction has to encode bits in a way compatible with them.
2. **Memory:** one cube is 54 bits. Multiple cubes (a cube tape) and moves between cubes need to be defined.
3. **Lexicon:** a first lexicon (30 words) is in `lexicon/core.rql.json`. Sentence structure is undefined, and learnability has not been tested with people.
4. **Error correction:** D1–D3 detect errors. Correction requires additional coding.
5. **Reading:** an orientation mark standard for reliable camera reading.

---

## 11. Prior work

Writing programs with cube moves is **not new**:

- **Singmaster notation:** the move notation devised by David Singmaster in December 1978. Raqur's move syntax is taken directly from it. [1]
- **Cubically:** an esoteric language whose memory is a cube and whose moves are written in this notation. Its conditional jump tests whether the cube is solved. [2]
- **Rubic, CubeCode, Cubestate, Cubik:** other esoteric languages based on the cube or on cube notation. [3]
- **Piet** (David Morgan-Mar): a language whose programs look like abstract paintings. [4]

Reversible computing and compensation:

- **Landauer (1961):** the minimum energy cost of erasing a bit. [5] Raqur claims no energy savings; its software runs on ordinary, irreversible hardware.
- **Fredkin and Toffoli (1982):** conservative and reversible logic. [6]
- **Janus** (Lutz and Derby, 1982; formal semantics: Yokoyama and Glück, 2007): a reversible programming language. [7] Inverting programs mechanically is not unique to Raqur.
- **Sagas** (Garcia-Molina and Salem, 1987): undoing long-running transactions with compensating actions (see §12). [8]

2D coding: **QR** and **Microsoft HCCB** (a barcode made of coloured triangles). [9]

**What differs in Raqur** is the combination: cells carry binary data, faces are read as glyphs, conditional moves are restricted so that reversibility holds, and the same structure is used to derive the compensation of action plans. On 2026-12-21, no cube-based language was seen among the titles of the 58 pages in the "Reversible computing" category of esolangs.org. This is not an exhaustive literature review; if you know of similar work, please open an issue.

**References**

1. D. Singmaster, *Notes on Rubik's "Magic Cube"*, Enslow, 1981 (first self-published in 1979). https://en.wikipedia.org/wiki/David_Singmaster
2. https://esolangs.org/wiki/Cubically
3. https://esolangs.org/wiki/Rubic · https://esolangs.org/wiki/CubeCode · https://esolangs.org/wiki/Cubestate · https://esolangs.org/wiki/Cubik
4. https://esolangs.org/wiki/Piet
5. R. Landauer, "Irreversibility and Heat Generation in the Computing Process", *IBM Journal of Research and Development* 5(3), 1961, pp. 183–191. https://doi.org/10.1147/rd.53.0183
6. E. Fredkin, T. Toffoli, "Conservative Logic", *International Journal of Theoretical Physics* 21(3–4), 1982, pp. 219–253. https://doi.org/10.1007/BF01857727
7. T. Yokoyama, R. Glück, "A reversible programming language and its invertible self-interpreter", *PEPM 2007*, pp. 144–153. https://doi.org/10.1145/1244381.1244404
8. H. Garcia-Molina, K. Salem, "Sagas", *ACM SIGMOD 1987*, pp. 249–259. Technical report: https://www.cs.princeton.edu/research/techreps/598
9. https://en.wikipedia.org/wiki/High_Capacity_Color_Barcode

"Rubik's Cube" is a registered trademark. Raqur is not affiliated with it and does not use it. The phrase "3×3×3 cube" describes the geometry.

---

## 12. Action profiles (Raqur → the real world)

An **action profile** maps moves to real actions. The first one is `profiles/runix-ops.ts`, modelled on Runix's site management tools (writing content, commit, deploy, backup). The profile is a **draft** and the planner only performs dry runs: no tool is called.

| Item | In Raqur | Rule |
|---|---|---|
| Action | Face turn `X` | Its inverse `X'` is a **compensating action**; without a compensation tool the plan is rejected |
| Observation | Center cell | Measured before the plan starts. Since centers never move, the condition stays the same in the inverse plan |
| Condition | `?saglik:U` | The action is applied if the observation is 1 (`saglik` = health) |
| Seal | `!yayinla` | An action with no inverse. Allowed only at the end of the plan, requires human approval, cannot be compensated (`yayinla` = publish) |
| Preparation | — | Work that must be done before an action for its compensation to work (e.g. taking a backup **before** a deploy). The planner lists these but cannot verify that they were done |
| Query | — | Tools that do not change state are not moves |

Half turns (`X2`) are forbidden in action profiles: doing an action twice does not undo it.

**Design principle:** *an action without a defined inverse cannot enter a plan as a move.* Such actions are possible only as a seal, at the end of the plan and with explicit approval.

**Limit:** cube mathematics guarantees reversibility at the **plan level**. In the real world, reversibility depends on every compensating action working correctly. The cube state at the end of a plan is its visual **trace**. The trace is not unique (different plans can produce the same one) and is not cryptographic evidence.

This approach resembles the **Saga** pattern in databases (Garcia-Molina & Salem, 1987). In Raqur's version the compensation plan is derived as the inverse of the program, observations are kept in cells no move can change, and the plan leaves a visual trace.

Dry run:

```bash
bun ref/plan.ts examples/yayin.rqr saglik=1 temiz=1 onay=1
```

---

## 13. Version history

**0.1.0 (draft, first published 2026-12-21):** first verified draft, written on 2026-10-01. The following claims from the earlier idea draft were found wrong or unfounded and were **rejected**:
- "2⁵⁴ × 4.3×10¹⁹ states": moves do not create new bits; the state space is 2⁵⁴.
- "Simultaneous optical reading of 6 faces in nanoseconds": at most 3 faces are visible at once (§9).
- "Direct mapping of latent space → 54 bits" and "running without a compiler".
- "Face turn = AND operation": a turn is a permutation.
- "Error correction through cube parity": replaced by the verified detection mechanism in §5.
- "Fixed face roles (data/operator/ECC…)": replaced by the header in §4.1 and by §4.2.
- "Integrity checking needs no extra data": the D1–D3 values must be transmitted separately (§5).
