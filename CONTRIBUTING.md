# Katkı

- Sayısal bir iddia, onu doğrulayan kod olmadan belgelere girmez. Yeni iddia için `ref/verify.ts` ya da `ref/atlas.ts` içine kontrol ekle.
- SPEC §13'te listelenen reddedilmiş iddialar geri getirilmez.
- Göndermeden önce `bun ref/verify.ts` ve `bun ref/atlas.ts` çalıştır; üretilen `atlas/` dosyalarını da commit'le.
- Sözlük kararları (ROADMAP, Faz 2) ve evrensellik sorusu (SPEC §10.1) için issue açman yeterli.
- Katkının telif hakkı sende kalır. Kod AGPL-3.0-or-later, belgeler CC BY-SA 4.0 ile verilmiş sayılır.

# Contributing

- No numeric claim enters the documents without code that verifies it. Add a check to `ref/verify.ts` or `ref/atlas.ts`.
- Claims rejected in SPEC §13 are not reintroduced.
- Run `bun ref/verify.ts` and `bun ref/atlas.ts` before submitting, and commit the generated `atlas/` files.
- For the lexicon decisions (ROADMAP, phase 2) and the universality question (SPEC §10.1), opening an issue is enough.
- You keep the copyright of your contribution. Code is given under AGPL-3.0-or-later, documents under CC BY-SA 4.0.
