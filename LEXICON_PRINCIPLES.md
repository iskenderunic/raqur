# Raqur Sözlük İlkeleri

Karar tarihi: 2026-12-21. Beş kural da aşağıda bir örnek ve bir karşı örnekle verilir. Bu kurallarla yazılmış ilk sözlük: [`lexicon/core.rql.json`](lexicon/core.rql.json). Sayılar `bun ref/varyasyon.ts` ve `bun ref/atlas.ts` ile yeniden üretilir. *English summary at the end.*

## 1. Merkez = kip

Merkez boşsa kavram, doluysa eylem.

```
K21 boş   K21 dolu
■□■       ■□■
■□□       ■■□
□□□       □□□
giriş     gir
```

**Karşı örnek:** Merkezi soru için kullanmak. Soru ayrı bir işaretle yazılır (kural 4).

## 2. Yön = zaman

Glif 90° dönünce eylem geçmiş zamana geçer. 180° ve 270° henüz atanmadı.

```
gir       girdi
■□■       □■■
■■□       □■□
□□□       □□■
```

**Karşı örnek:** Yukarı ve aşağı ok çizmek. İkisi aynı kökün (K26) 0° ve 180° halidir, ayrı sözcük olamaz.

K01/K04, K02/K03, K05/K10 ve K06/K09 dört yönlü değildir; zaman alması gerekmeyen sözcüklere verilir.

## 3. Olumsuzluk = dış halkanın tümleyeni, karşı yön = ayna

Yalnızca 8 dış hücrenin rengi çevrilir; merkez aynı kalır.

```
gir       girme     çık (ayna)
■□■       □■□       ■□■
■■□       □■■       □■■
□□□       ■■■       □□□
```

**Karşı örnek:** Dokuz hücreyi birden çevirmek. Merkez de değişir ve eylem kavrama dönüşür.

Karşı yön yalnızca 8 sözcük çiftinde vardır: K13–K15, K17–K18, K21–K24, K22–K23, K25–K27, K29–K30, K35–K37, K42–K48. Gir/çık, ver/al gibi sözcükler bunlara ayrılır.

## 4. Altı öz-tümleyen kök = yapı işareti

K07, K08, K33, K34, K41 ve K46 sözcük olmaz; nesne eki ve soru gibi işaretlere ayrılır. İşaretler olumsuzlanmaz ve zaman almaz.

```
K07       tümleyeni   90° dönmüşü
□□■       ■■□         ■■□
■□■       □□□         □□□
■□□       □■■         □■■
```

**Karşı örnek:** K07'yi "denge" sözcüğü yapmak. "Denge değil" ile dönmüş "denge" aynı görünür, okuyan ayıramaz.

## 5. Benzerlik = karma

Açık bir benzerlik varsa kullanılır, yoksa zorlanmaz. Örnek: boş çerçeve K01 "boş", dolu çerçeve K04 "dolu"; bu çift kural 3'e de uyar.

**Karşı örnek:** K49 gibi bir şeye benzemeyen köke zorlama bir benzetme uydurmak.

## Sonuç

- 64 kök → **32 sözcüklük yer**, her birinin olumsuz hali ve iki kipi var. 28'i zaman alabilir.
- Çekirdek sözlük v0 bunların 30'unu kullanır; K25–K27 çifti büyüme için boştur.
- 24 temel şekil ezberlenir; kalan 8 sözcük aynayla türetilir.
- Dört örnek cümle en çok 5 yüz tuttu, hepsi tek küpe sığdı.

Bilinen sınırlar: Öğrenme kolaylığı insanlarla denenmedi. Bir yüz çevrildiğinde komşu yüzlerin kenar hücreleri de değişir; hamlelerin cümleye etkisi Faz 4'ün konusudur.

## English summary

Decided on 2026-12-21. (1) The center is the mode: empty = concept, filled = action. (2) Orientation is tense: a 90° turn means past; 180° and 270° are unassigned. (3) Complementing the 8 outer cells negates; mirroring gives the opposite direction, available for 8 word pairs. (4) The six self-complementary roots (K07, K08, K33, K34, K41, K46) are structural markers, not words, because their negation looks like a rotation of themselves. (5) Resemblance is used where it is obvious and never forced. The result is room for 32 base words from 64 roots, 28 of which can take tense. The core lexicon v0 ([`lexicon/core.rql.json`](lexicon/core.rql.json)) uses 30 of them and leaves the pair K25–K27 free. Learnability has not been tested with people.
