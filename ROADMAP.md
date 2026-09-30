# Raqur Yol Haritası

Her fazın bir **çıktısı**, bir **bitti kriteri** ve senin vermen gereken **kararları** var. Bir faz, bitti kriteri sağlanmadan kapanmaz.

---

## Faz 0: Temel ✅ (2026-10-01)

- Şartname v0.1, her sayısal iddia kodla doğrulandı (13/13).
- Referans yorumlayıcı ve `runix-ops` eylem profili (dry-run).
- Sitede admin'e özel konsept sayfası: `/konseptler/raqur`.

---

## Faz 1: Glif Atlası ✅ (2026-10-01)

Sözcük seçmeden önce alfabenin tamamını **görmek** gerekiyor.

**Doğrulanmış yapı:**

| Özellik | Sayı | Olası dilsel rol |
|---|---|---|
| Yönden bağımsız glif | **140** | Tüm alfabe |
| Dış halka şekli (merkez hariç) | **70** | Kök sayısı: merkez biti ayrı bir anlam taşıyabilir |
| Tam simetrik (dönünce değişmeyen) | **8** | Çekirdek işleçler: ve, değil, ben, hiç… |
| Yarı simetrik (180°'de değişmeyen) | **12** | 2 biçimli sözcükler |
| Asimetrik | **120** | 4 yönlü, çekimlenebilir sözcükler |
| Ayna çifti | **38** | Karşıt anlamlar: ver/al, aç/kapa |
| Tümleyen çifti (siyah↔beyaz) | **70** | Olumsuzluk: her glifin tam bir tersi var, kendi tersi olan glif yok |

**Önemli tutarlılık notu:** Küp üzerinde her yüzün merkez hücresi, programın başlığı veya gözlem bitidir (SPEC §4.1). Bu yüzden küpteki bir yüzün **içeriğini 8 dış hücre** taşır; merkez bit ise yüzün **kipi** olur. 140 = 70 kök × 2 kip.

**Çıktı:**
- `ref/atlas.ts`: her glif için kanonik kimlik, yörünge boyu, ayna eşi ve tümleyen eşi.
- `atlas.html`: 140 glifin görsel tablosu.

**Bitti kriteri:** Atlas otomatik üretiliyor ve yukarıdaki sayıları kodla tekrar doğruluyor. ✅

**Kök düzeyinde bulgular (atlas ile ortaya çıktı):**

| Özellik | Kök sayısı | Anlamı |
|---|---|---|
| Tam simetrik kök | **4** (K01–K04) | İki tümleyen çifti oluşturur: K01 boş ↔ K04 dolu, K02 kenarlar ↔ K03 köşeler. 2 kiple 8 simetrik glif. |
| Yarı simetrik kök | **6** (K05–K10) | |
| Dört yönlü kök | **60** (K11–K70) | |
| Ayna çifti | **19** (38 kök) | 32 kök aynaya simetrik: ayna eşi kendisi |
| Tümleyen çifti | **32** (64 kök) | |
| **Öz-tümleyen kök** | **6**: K07, K08, K33, K34, K41, K46 | Siyah↔beyaz çevrilince aynı kök çıkar, yalnızca kip değişir. "Tümleyen = değil" kuralı bu 6 kökte "merkez = kip" kuralıyla **çakışır.** |

Glif düzeyinde her glifin tümleyeni kendisinden farklıdır (70 çift). Kök düzeyinde ise 6 istisna var; Faz 2'de bunlara özel bir rol verilmeli.

---

## Faz 2: Sözlük İlkeleri (dilin grameri)

Tek tek sözcüklerden önce **kurallar** belirlenir. Kurallar olmadan seçilen sözcükler rastgele ve ezberlenemez olur.

**Karar verilecek seçenekler:**

1. **Merkez biti ne anlatır?** Örnek: 0 = kavram (isim), 1 = eylem (fiil). Böylece aynı dış şekil hem "yazı" hem "yaz" olabilir.
2. **Yön ne anlatır?** Asimetrik bir glifin 4 yönü çekim ekleri olabilir (zaman, kişi, kip) ya da hiçbir şey anlatmayabilir.
3. **Ayna mı, tümleyen mi olumsuzluk?** İkisi aynı anda "karşıt" anlamına gelirse çakışırlar. Öneri: **dış halka tümleyeni = değil** (tüm glifi çevirmek merkezi de çevirir ve kipi bozar; bu yüzden yalnızca 8 dış hücre çevrilir, 32 kök çifti), **ayna = karşı yön** (19 kök çifti: ver/al, gir/çık).
   - **Alt karar, 6 öz-tümleyen kök:** Bunların "değil"i aynı kökün öbür kipidir. Öneri: kendi karşıtını içeren kavramlara ayrılmaları (denge, sınır, geçiş, döngü) ya da yapısal işaretler (cümle başı/sonu) olarak kullanılmaları.
4. **Görsel benzerlik = anlam yakınlığı mı?** Tek hücre farkı olan glifler yakın kavramlar olabilir (örn. "görmek"/"bakmak").
5. **İkonik mi, soyut mu?** Glif, anlamına görsel olarak benzesin mi (ok, çizgi, halka), yoksa tamamen kurala mı dayansın?

**Karşılaştırma aracı:** `atlas/kararlar.html`. Her karar için seçenekler gerçek gliflerle, artı/eksi ve öneriyle karşılaştırılır; seçimler JSON olarak dışa aktarılır.

**Çıktı:** `LEXICON_PRINCIPLES.md`

**Bitti kriteri:** Her kural için bir örnek sözcük çifti ve bir karşı örnek var.

---

## Faz 3: Çekirdek Sözlük v0

70 kökün tamamı değil, **ilk 30–40 kök** seçilir. Geri kalan boşluk, dilin büyümesi için bilinçli olarak bırakılır.

| Alan | Örnek | Neden önce bu |
|---|---|---|
| Çekirdek işleçler (4 simetrik kök × 2 kip = 8 glif) | hiç/hep (K01/K04), ve, veya, eğer, tekrar | Mantık ve program akışı |
| Runix eylemleri | yaz, kaydet, yayınla, geri al, gözle, onayla | Mevcut eylem profiliyle bağ kurar |
| Senin kavramların | C3, Wise-Tech, Bridge, Logos, CODNA | Raqur'u sitenin kavram evrenine bağlar |
| Temel varlıklar | ben, sen, sistem, içerik, zaman | Cümle kurmak için gerekli |

**Çıktı:**
- `lexicon/core.rql.json`: glif → kavram, Türkçe ve İngilizce etiketlerle.
- Faz 2 kurallarını otomatik denetleyen bir doğrulayıcı. Örneğin "değil" ile eşleşen iki kavram gerçekten tümleyen gliflerde mi?

**Bitti kriteri:** Doğrulayıcı hatasız geçiyor ve sözlükle 10 örnek cümle yazılabiliyor.

---

## Faz 4: Cümle Yapısı

Altı yüzün bir cümleyi nasıl oluşturacağı ve hamlelerin cümleyi nasıl dönüştüreceği belirlenir.

**Karar verilecekler:**
- **Okuma sırası:** U R F D L B (şartname sırası) mı, yoksa anlamsal bir sıra (özne → eylem → nesne…) mı?
- **Hamleler cümlede ne yapar?** Bir hamle yüzlerin kenarlarını karıştırdığı için cümle "başka bir cümleye" dönüşür. Bu dönüşümün anlamlı olması hedeflenir mi, yoksa hamleler sadece hesaplama katmanında mı kalır?

**Çıktı:** SPEC'e "Cümle" bölümü ve `examples/` altında cümle örnekleri.

---

## Faz 5: Araçlar

- **Görselleştirici:** küp açılımı, hamle animasyonu, "tersine çalıştır" düğmesi. Sitede önce admin'e özel.
- **Yazıcı:** Türkçe kavram listesinden küp durumu üretir, tersini de yapar.
- **İsteğe bağlı:** akıllı küp (Bluetooth) ile giriş.

---

## Faz 6: Runix Entegrasyonu

- Eksik ters araçlar iskender-ops'a eklenir: `journal_remove_last`, `restore_point_delete`, içerik silme.
- Planlayıcı dry-run'dan **gerçek çalıştırmaya** geçer. Her adım onaylı olur ve hata anında telafi planı otomatik çalışır.
- Runix'in her eylem planı, glif mührüyle Logos (Hakikat Katmanı) sayfasına kaydedilir.

---

## Faz 7: Yayın

- GitHub reposu, lisans metinleri, önceki çalışmalar (prior art) listesi.
- Sitedeki konsept sayfası herkese açılır.

**Zamanlama önerisi:** Yayını sona bırakma. Copyleft ve önceki teknik kaydı açısından **tarih önemli**. Faz 1 biter bitmez şartname ve atlas yayınlanabilir; sözlük sonradan eklenir.

---

## Sürekli: Açık Araştırma

- Koşullu hamlelerin evrenselliğinin ispatı (SPEC §10.1).
- Çoklu küp belleği.

---

## Sıradaki Adım

**Faz 2:** Sözlük ilkeleri. Atlası (`atlas/atlas.html`) inceleyip karar vermek. Atlastaki anlam notları JSON olarak dışa aktarılabilir ve sözlük taslağına girdi olur.
