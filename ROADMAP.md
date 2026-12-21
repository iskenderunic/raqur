# Raqur Yol Haritası

Raqur bir taslaktır. Her fazın bir çıktısı ve bir bitti ölçütü vardır; ölçüt sağlanmadan faz kapanmaz. *A short English summary is at the end.*

## Faz 0: Temel (tamamlandı, 2026-10-01)

Şartname v0.1.0, referans yorumlayıcı ve `runix-ops` eylem profili (kuru çalıştırma). Şartnamedeki sayısal iddialar `ref/verify.ts` ile doğrulanır.

## Faz 1: Glif Atlası (tamamlandı, 2026-10-01)

Sözcük seçmeden önce alfabenin tamamını görmek gerekir. `ref/atlas.ts` 140 glifi üretir ve aşağıdaki sayıları her çalıştırmada yeniden doğrular.

Küpte her yüzün merkez hücresi sabittir (SPEC §4.1). Bu yüzden bir glif, 8 dış hücreden oluşan bir **kök** ve merkez bitinin taşıdığı bir **kip** olarak ele alınır: 70 kök × 2 kip = 140 glif.

| Özellik | Glif (140) | Kök (70) |
|---|---|---|
| Tam simetrik (döndürünce değişmez) | 8 | 4 (K01–K04) |
| Yarı simetrik (180°'de değişmez) | 12 | 6 (K05–K10) |
| Dört yönlü | 120 | 60 (K11–K70) |
| Ayna çifti | 38 | 19 |
| Tümleyen çifti (siyah↔beyaz) | 70 | 32 |
| Öz-tümleyen | 0 | 6 (K07, K08, K33, K34, K41, K46) |

Öz-tümleyen köklerde siyah↔beyaz çevrilince aynı kök çıkar, yalnızca kip değişir. Olumsuzluk kuralı seçilirken bunlara özel bir rol gerekir.

## Faz 2: Sözlük İlkeleri (tamamlandı, 2026-12-21)

Beş karar verildi; kurallar, örnekler ve karşı örnekler [`LEXICON_PRINCIPLES.md`](LEXICON_PRINCIPLES.md) belgesinde. Kararlardan önce 243 varyasyonun tamamı `ref/varyasyon.ts` ile denendi; sonuçlar `atlas/varyasyonlar.html` sayfasında.

1. **Merkez biti:** 0 = kavram, 1 = eylem.
2. **Yön:** zaman.
3. **Olumsuzluk:** 8 dış hücrenin tümleyeni “değil”, ayna “karşı yön”.
4. **6 öz-tümleyen kök:** yapı işareti.
5. **Benzerlik:** çekirdek ikonik, gerisi kurallı.

## Faz 3: Çekirdek Sözlük v0 (tamamlandı, 2026-12-21)

Kurallar 32 temel sözcüklük yer ve 6 yapı işareti bırakır. Sözlük v0 bunların 30'unu kullanır; K25–K27 karşıt çifti dilin büyümesi için boştur. Glifler `atlas/sozluk.html` sayfasında. Öğrenme kolaylığı insanlarla denenmedi.

**Çıktı:** `lexicon/core.rql.json` (Türkçe ve İngilizce etiketli) ve Faz 2 kurallarını denetleyen `ref/sozluk.ts`. **Bitti ölçütü:** Doğrulayıcı hatasız geçer ve sözlükle 10 örnek cümle yazılabilir.

## Faz 4: Cümle Yapısı

Altı yüzün hangi sırayla okunacağı ve hamlelerin cümleyi anlamlı biçimde dönüştürüp dönüştürmeyeceği belirlenir. **Çıktı:** SPEC'e “Cümle” bölümü.

## Faz 5: Araçlar

Görselleştirici, kavram listesinden küp durumu üreten yazıcı, isteğe bağlı akıllı küp girişi.

## Faz 6: Runix Entegrasyonu

Eksik telafi araçları (günlük kaydı, yedek ve içerik silme) eklenir. Planlayıcı kuru çalıştırmadan, her adımı onaylı gerçek çalıştırmaya geçer.

## Açık araştırma

- Koşullu hamlelerin evrenselliği (SPEC §10.1).
- Birden çok küpten oluşan bellek.

---

## English summary

Phases 0 (specification, reference interpreter), 1 (glyph atlas), 2 (lexicon rules) and 3 (core lexicon v0, 30 base words with Turkish and English labels) are complete. The five rules are in [`LEXICON_PRINCIPLES.md`](LEXICON_PRINCIPLES.md), chosen after testing all 243 combinations. Next come sentence structure, tools, and Runix integration, where the planner moves from dry runs to approved real execution. Open research: universality of conditional moves, and multi-cube memory.
