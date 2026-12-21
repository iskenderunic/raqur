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

## Faz 2: Sözlük İlkeleri (sürüyor)

Tek tek sözcüklerden önce kurallar belirlenir. **Beş karar açıktır:**

1. **Merkez biti ne anlatır?** Taslaktaki eğilim: 0 = kavram, 1 = eylem.
2. **Yön ne anlatır?** Eğilim: çekim. Bir yüzü çevirmek o yüzün glifini tam 90° döndürür.
3. **Olumsuzluk nasıl gösterilir?** Eğilim: 8 dış hücrenin tümleyeni “değil”, ayna “karşı yön”.
4. **6 öz-tümleyen kök ne işe yarar?** Eğilim: kendi karşıtını içeren kavramlar (denge, sınır, geçiş).
5. **Glif anlamına benzemeli mi?** Eğilim: çekirdek ikonik, gerisi kurallı.

Seçenekler gerçek gliflerle [`atlas/kararlar.html`](https://mustafaiskender.com/projects/raqur/kararlar.html) sayfasında karşılaştırılır.

**Çıktı:** `LEXICON_PRINCIPLES.md`. **Bitti ölçütü:** Her kural için bir örnek sözcük çifti ve bir karşı örnek.

## Faz 3: Çekirdek Sözlük v0

70 kökün ilk 30–40'ı: işleçler, temel varlıklar, temel eylemler. Geri kalanı dilin büyümesi için boş bırakılır.

**Çıktı:** `lexicon/core.rql.json` (Türkçe ve İngilizce etiketli) ve Faz 2 kurallarını denetleyen bir doğrulayıcı. **Bitti ölçütü:** Doğrulayıcı hatasız geçer ve sözlükle 10 örnek cümle yazılabilir.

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

Phases 0 (specification, reference interpreter) and 1 (glyph atlas) are complete. **Phase 2 is in progress:** five lexicon rules are open. What does the center bit mean (leaning: concept/action)? What does orientation mean (inflection)? How is negation shown (complement of the 8 outer cells; mirror for opposite direction)? What are the 6 self-complementary roots for? Should glyphs resemble their meanings (a mix)? None of these is final. Next come a core lexicon of 30–40 roots, sentence structure, tools, and Runix integration, where the planner moves from dry runs to approved real execution. Open research: universality of conditional moves, and multi-cube memory.
