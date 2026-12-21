# Raqur Şartnamesi

**Sürüm:** 0.1.0 (taslak)
**Lisans:** CC BY-SA 4.0 (bu belge) · AGPL-3.0-or-later (referans kod)
**Durum:** Deneysel. Bu belgedeki geometri, glif, mertebe ve değişmez iddiaları `ref/verify.ts` ile doğrulanır.
**Çeviri:** [English](SPEC.en.md). Asıl metin Türkçe olandır.

---

## 1. Raqur nedir?

Raqur, **3×3×3 küp geometrisi üzerinde tanımlı, tersinir ve bilgiyi koruyan** bir dildir. Üç katmanı vardır:

| Katman | Birim | Ne taşır |
|---|---|---|
| **Glif** | Tek yüz (3×3 siyah/beyaz) | Bir sembol — bir kavram, kelime ya da işaret |
| **Küp** | 6 yüz, 54 hücre | Bir durum — 6 glifin bir arada tuttuğu anlam |
| **Program** | Hamle dizisi | Bir dönüşüm — durumu başka bir duruma götüren işlem |

Raqur, [Runix](https://github.com/iskenderunic/runix)'in **eylem dili** olarak tasarlanmaktadır (§12). Runix'in düşünme dili ya da bir iletişim protokolü değildir ve Runix bugün Raqur programı çalıştırmaz.

Temel fikir: **bir programı çalıştırmak, küpü çevirmektir.** Çevirmek hiçbir bilgiyi yok etmez; dolayısıyla her Raqur programı geri alınabilir ve belirli nicelikleri daima korur.

### 1.1 Raqur ne değildir?

Bu şartname aşağıdakileri **iddia etmez**:

- Metin tabanlı dillerden veya ağ protokollerinden **daha hızlı** değildir. Bir küp durumu 54 bittir (7 byte'tan az).
- Yapay zekâ modellerinin iç temsillerine (latent space) **doğrudan eşlenemez**; bu temsiller binlerce boyutludur ve modelden modele farklıdır.
- Derleyiciyi veya yorumlayıcıyı **ortadan kaldırmaz**; bir deseni bir anlama bağlayan her tablo bir yorumlayıcıdır.
- Hata **düzeltmez**; §5'teki değişmezler hatayı **tespit eder**.

---

## 2. Geometri

### 2.1 Yüzler ve hücre numaraları

Yüzler Singmaster adlarıyla anılır ve bu sırayla saklanır: **U R F D L B** (Üst, Sağ, Ön, Alt, Sol, Arka).

Her yüzde hücreler, yüze **dışarıdan bakarken** satır satır 0–8 numaralanır. Global indeks = `yüz_sırası × 9 + hücre`.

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

Açılımda U'nun üst kenarı B'ye, D'nin üst kenarı F'ye bakar.

### 2.2 Hücre sınıfları

| Sınıf | Hücre sayısı | Yüz içindeki konum | Parça |
|---|---|---|---|
| Merkez | 6 | 4 | 6 tek-hücreli parça |
| Kenar | 24 | 1, 3, 5, 7 | 12 iki-hücreli parça |
| Köşe | 24 | 0, 2, 6, 8 | 8 üç-hücreli parça |

Bir **parça** (cubie), fiziksel küpte birlikte hareket eden hücre grubudur.

---

## 3. Glif katmanı

Bir glif, tek bir yüzün 3×3 desenidir: 9 bit, **512** ham desen. Bit `i` = hücre `i`.

Bir yüzü okuyan kişi ya da kamera çoğu zaman yüzün hangi tarafının "yukarı" olduğunu bilmez. Bu yüzden Raqur üç okuma kipi tanımlar:

| Kip | Ayırt edilebilir glif | Ne zaman |
|---|---|---|
| `ham` | 512 | Yön bilinir (açılım çizimi, dijital aktarım) |
| `dönmez` | **140** | Yön bilinmez, 90° döndürmeler aynı sayılır |
| `dönmez+ayna` | **102** | Yön ve aynalama bilinmez |

**Kanonik form:** Glifin tüm dönmüş (ve gerekirse aynalanmış) hallerinin 9 bitlik tamsayı olarak **en küçüğü**. Saat yönünde 90° dönme `(satır, sütun) → (sütun, 2 − satır)` şeklindedir.

**Sözlük (lexicon):** Kanonik gliflerin kavramlara eşlendiği tablo bu şartnamenin **dışındadır**. Farklı topluluklar farklı sözlükler yayımlayabilir (§8). 140 sembol, küçük bir temel kelime dağarcığı için yeterli bir büyüklüktür.

---

## 4. Küp katmanı

Bir **durum**, 54 bitlik bir vektördür: U R F D L B sırasıyla, her yüz 0–8 hücreleriyle.

Metin gösterimi (boşluk ve yüz etiketleri isteğe bağlıdır):

```
U:000010000 R:000010000 F:111111111 D:000010000 L:000010000 B:000010000
```

### 4.1 Merkezler = başlık

Temel hamleler (§6) merkez hücreleri **asla** hareket ettirmez. Bu yüzden 6 merkez biti, program boyunca değişmeyen bir **başlık** olarak kullanılır: sözlük/profil kimliği, sürüm veya derleme zamanı bayrakları (6 bit = 64 değer).

### 4.2 Yüzlerin sabit rolü yoktur

Bir yüz çevirmesi 4 komşu yüzden hücreleri yer değiştirir. Dolayısıyla "F = veri, B = operatör" gibi sabit rol ataması hamlelerden sonra anlamını yitirir. Roller, gerekiyorsa **hücre kümeleri** üzerinden ve programla birlikte tanımlanmalıdır.

---

## 5. Değişmezler (bütünlük)

Hangi program çalışırsa çalışsın aşağıdakiler **değişmez**:

- **D1 — Merkezler:** 6 merkez biti.
- **D2 — Köşe parça histogramı:** 8 köşe parçasından kaçının 0, 1, 2, 3 tane `1` taşıdığı.
- **D3 — Kenar parça histogramı:** 12 kenar parçasından kaçının 0, 1, 2 tane `1` taşıdığı.

**Neden:** Temel hamleler parçaları bütün olarak taşır. Köşe parçası köşede, kenar parçası kenarda kalır ve bir parçanın hücreleri birbirinden ayrılmaz.

**Kullanım:** Gönderen, başlangıç durumunun (D1, D2, D3) değerlerini durumla birlikte **ayrıca iletir**; bu küçük bir ek veridir. Alıcı sonucu bu değerlerle karşılaştırır. **Herhangi tek bir bitin bozulması her durumda tespit edilir:** bozulan bit ya bir merkezi ya da tek bir parçanın `1` sayısını değiştirir, dolayısıyla D1, D2 veya D3 değişir.

**Sınır:** Birden çok bit bozulduğunda değişmezler aynı kalabilir. Örneğin bir köşeden bir `1` silinip boş bir köşeye bir `1` eklenirse fark görülmez. İletilen (D1, D2, D3) değerlerinin de sağlam ulaşması gerekir. Bu yöntem hatayı tespit eder, düzeltmez; kasıtlı değişikliğe karşı koruma sağlamaz.

Bir yan etki olarak, programlar `1`'lerin toplam sayısını da korur. Raqur bu anlamda **korunumlu (conservative)** bir hesaplama modelidir.

---

## 6. Program katmanı — temel hamleler

| Hamle | Anlamı |
|---|---|
| `U R F D L B` | Yüze dışarıdan bakınca saat yönünde 90° |
| `U' R' …` | Saat yönünün tersine 90° |
| `U2 R2 …` | 180° |

Her yüz çevirmesi tam **20 hücreyi** yer değiştirir ve saf bir **permütasyondur**, yani bitleri yalnızca yer değiştirir. VE, VEYA gibi bilgi kaybettiren işlemleri yapmaz.

### 6.1 Gruplama ve tekrar

```
(R U R' U')6
```

Parantez bir grubu, ardından gelen sayı tekrarı belirtir. Grup teorisi burada doğal döngüler sunar:

| Dizi | Mertebe (kaç tekrarda başa döner) |
|---|---|
| `R` | 4 |
| `R U R' U'` | 6 |
| `R U` | 105 |

### 6.2 Ters program

Her programın tersi, sırayı ters çevirip her hamleyi tersine çevirerek **mekanik olarak** elde edilir:

```
(R U R' U')6 ?20:D   ⟶   ?20:D' (U R U' R')6
```

`çalıştır(ters(P), çalıştır(P, s)) = s`. Geri alma (undo) dile yerleşiktir.

---

## 7. Koşullu hamleler (hesaplama)

Saf hamleler tek başına yalnızca bitlerin yerini değiştirir. Hesaplama için bir kural eklenir:

```
?20:R        hücre 20 = 1 ise R uygula
?20,33:R     hücre 20 ve 33'ün ikisi de 1 ise R uygula
```

### 7.1 Tersinirlik kuralı (zorunlu)

> Kontrol hücresi, koşullandırdığı hamlenin **hareket ettirdiği 20 hücreden biri olamaz.**

Bu kural sayesinde hamle kontrol bitini değiştirmez. Dolayısıyla `?c:M` işleminin tersi `?c:M'` olur ve §6.2 aynen geçerli kalır. Kuralı ihlal eden program **reddedilir** (örnek: `?9:R`).

Merkez hücreler kontrol olarak kullanılabilir, ancak hiç değişmedikleri için yalnızca **derleme zamanı anahtarı** işlevi görürler.

### 7.2 Özellikler

Koşullu hamleler de parçaları bütün olarak taşıdığı için:

- §5'teki değişmezler **korunur**,
- program **tersinirdir**,
- program **deterministiktir**.

Bu, tersinir hesaplamadaki **Fredkin kapısı**na (koşullu yer değiştirme) benzer: orada bir bit iki biti, burada bir ya da daha çok hücre 20 hücreyi koşula bağlı olarak yer değiştirir.

---

## 8. Dosya biçimleri

| Uzantı | İçerik |
|---|---|
| `.rqr` | Program: hamleler, gruplar, koşullu hamleler; `#` ile yorum |
| `.rqs` | Durum: 54 bit (§4 metin gösterimi) |
| `.rql.json` | Sözlük: `sozcukler` (kök `k`, `kavram`, `eylem`, `en`), `isaretler`, `bos` ve `cumleler`. Örnek: `lexicon/core.rql.json` |

---

## 9. Fiziksel katman

**Önerilen yol: akıllı küp.** Bluetooth'lu akıllı küpler hamle akışı gönderir. Durum yazılımda tutulur ve fiziksel küp bir **giriş aygıtı** olarak kullanılır: elinle çevirdiğin her hamle bir program satırıdır.

**Kamerayla okuma** açık bir problemdir:
- Tek bakışta en fazla 3 yüz görünür, bu yüzden en az 2 görüntü gerekir.
- Tamamen siyah/beyaz bir küpte yüzlerin kimliği ayırt edilemez. Bir yön işaretine veya renkli çerçeveye ihtiyaç vardır.

---

## 10. Açık problemler

1. **Evrensellik:** Koşullu hamleler, yardımcı (ancilla) hücrelerle birlikte, sınırlı bellek içinde her tersinir Boole fonksiyonunu kurabilir mi? Fredkin benzerliği soruyu akla getirir, ama **bir ispat ya da karşı ispat yoktur**. §5'teki değişmezler hangi durumların birbirine dönüşebileceğini sınırlar; bu yüzden bir kurulum, bitleri değişmezlerle uyumlu biçimde kodlamak zorundadır.
2. **Bellek:** Bir küp 54 bittir. Çoklu küp (küp şeridi) ve küpler arası hamle tanımı gerekir.
3. **Sözlük:** İlk sözlük (30 sözcük) `lexicon/core.rql.json` dosyasındadır. Cümle yapısı tanımlı değildir ve öğrenme kolaylığı insanlarla denenmemiştir.
4. **Hata düzeltme:** D1–D3 hatayı tespit eder. Düzeltme için ek kodlama gerekir.
5. **Okuma:** Kamerayla güvenilir okuma için yön işareti standardı.

---

## 11. Önceki çalışmalar

Küp hamleleriyle program yazmak **yeni değildir**:

- **Singmaster notasyonu:** David Singmaster'ın Aralık 1978'de geliştirdiği hamle yazımı. Raqur'un hamle sözdizimi doğrudan buradan alınmıştır. [1]
- **Cubically:** Belleği küp olan ve hamleleri bu notasyonla yazılan ezoterik dil. Koşullu atlaması küpün çözülmüş olup olmadığına bakar. [2]
- **Rubic, CubeCode, Cubestate, Cubik:** Küpten ya da küp notasyonundan yola çıkan diğer ezoterik diller. [3]
- **Piet** (David Morgan-Mar): Programları soyut resim gibi görünen dil. [4]

Tersinir hesaplama ve telafi:

- **Landauer (1961):** Bir biti silmenin en düşük enerji maliyeti. [5] Raqur enerji tasarrufu iddia etmez; yazılımı sıradan, tersinir olmayan donanımda çalışır.
- **Fredkin ve Toffoli (1982):** Korunumlu ve tersinir mantık. [6]
- **Janus** (Lutz ve Derby, 1982; biçimsel anlambilim: Yokoyama ve Glück, 2007): Tersinir programlama dili. [7] Programı mekanik olarak tersine çevirme fikri Raqur'a özgü değildir.
- **Sagas** (Garcia-Molina ve Salem, 1987): Uzun işlemleri telafi eylemleriyle geri alma (bkz. §12). [8]

2B kodlama: **QR** ve **Microsoft HCCB** (renkli üçgenlerden oluşan barkod). [9]

**Raqur'un farkı** şu birleşimdir: hücreler ikili veri taşır, yüzler glif olarak okunur, koşullu hamleler tersinirliği koruyacak biçimde kısıtlanır ve aynı yapı eylem planlarının telafisini türetmek için kullanılır. 2026-12-21'de esolangs.org'un "Reversible computing" kategorisindeki 58 sayfanın başlıkları arasında küp tabanlı bir dil görülmedi. Bu, kapsamlı bir literatür taraması değildir; benzer bir çalışma biliyorsan issue açabilirsin.

**Kaynaklar**

1. D. Singmaster, *Notes on Rubik's "Magic Cube"*, Enslow, 1981 (ilk baskı yazarın kendi yayını, 1979). https://en.wikipedia.org/wiki/David_Singmaster
2. https://esolangs.org/wiki/Cubically
3. https://esolangs.org/wiki/Rubic · https://esolangs.org/wiki/CubeCode · https://esolangs.org/wiki/Cubestate · https://esolangs.org/wiki/Cubik
4. https://esolangs.org/wiki/Piet
5. R. Landauer, "Irreversibility and Heat Generation in the Computing Process", *IBM Journal of Research and Development* 5(3), 1961, s. 183–191. https://doi.org/10.1147/rd.53.0183
6. E. Fredkin, T. Toffoli, "Conservative Logic", *International Journal of Theoretical Physics* 21(3–4), 1982, s. 219–253. https://doi.org/10.1007/BF01857727
7. T. Yokoyama, R. Glück, "A reversible programming language and its invertible self-interpreter", *PEPM 2007*, s. 144–153. https://doi.org/10.1145/1244381.1244404
8. H. Garcia-Molina, K. Salem, "Sagas", *ACM SIGMOD 1987*, s. 249–259. Teknik rapor: https://www.cs.princeton.edu/research/techreps/598
9. https://en.wikipedia.org/wiki/High_Capacity_Color_Barcode

"Rubik's Cube" tescilli bir markadır. Raqur bu markayla bağlantılı değildir ve markayı kullanmaz. "3×3×3 küp" ifadesi geometriyi tanımlar.

---

## 12. Eylem profilleri (Raqur → gerçek dünya)

Bir **eylem profili**, hamleleri gerçek eylemlere eşler. İlk profil `profiles/runix-ops.ts`'dir; Runix'in site yönetim araçlarını (içerik yazma, commit, deploy, yedek) örnek alır. Profil **taslaktır** ve planlayıcı yalnızca kuru çalıştırma yapar: hiçbir araç çağrılmaz.

| Öğe | Raqur karşılığı | Kural |
|---|---|---|
| Eylem | Yüz çevirmesi `X` | Tersi `X'` bir **telafi eylemidir**; telafi aracı yoksa plan reddedilir |
| Gözlem | Merkez hücre | Plan başlamadan ölçülür. Merkezler hiç hareket etmediği için koşul, ters planda da aynı kalır |
| Koşul | `?saglik:U` | Gözlem 1 ise eylem uygulanır |
| Mühür | `!yayinla` | Tersi olmayan eylem. Yalnızca planın sonunda yer alır, insan onayı ister, telafi edilemez |
| Hazırlık | — | Telafinin çalışması için eylemden önce yapılması gereken iş (ör. deploy'dan **önce** yedek almak). Planlayıcı bunları listeler ama yapıldığını doğrulayamaz |
| Sorgu | — | Durumu değiştirmeyen araçlar hamle değildir |

Yarım tur (`X2`) eylem profillerinde yasaktır: bir eylemi iki kez yapmak onu geri almak anlamına gelmez.

**Tasarım ilkesi:** *Tersi tanımlı olmayan eylem plana hamle olarak giremez.* Böyle eylemler yalnızca mühür olarak, planın sonunda ve açık onayla yapılabilir.

**Sınır:** Küp matematiği tersinirliği **plan düzeyinde** garanti eder. Gerçek dünyada tersinirlik, her telafi eyleminin doğru çalışmasına bağlıdır. Plan bittiğinde oluşan küp durumu planın görsel **izidir**. Bu iz benzersiz değildir (farklı planlar aynı izi verebilir) ve kriptografik bir kanıt sayılmaz.

Bu yaklaşım veritabanlarındaki **Saga** desenine (Garcia-Molina & Salem, 1987) benzer. Raqur'daki uygulamada telafi planı programın tersi olarak türetilir, gözlemler hiçbir hamlenin değiştiremediği hücrelerde tutulur ve planın görsel bir izi oluşur.

Kuru çalıştırma:

```bash
bun ref/plan.ts examples/yayin.rqr saglik=1 temiz=1 onay=1
```

---

## 13. Sürüm geçmişi

**0.1.0 (taslak, ilk yayın 2026-12-21):** İlk doğrulanmış taslak, 2026-10-01'de yazıldı. Önceki fikir taslağındaki şu iddialar yanlış ya da dayanaksız bulunduğu için **reddedildi**:
- "2⁵⁴ × 4,3×10¹⁹ durum": hamleler yeni bit üretmez, durum uzayı 2⁵⁴'tür.
- "6 yüzün nanosaniyede eşzamanlı optik okunması": tek bakışta en fazla 3 yüz görünür (§9).
- "Latent space → 54 bit doğrudan eşleme" ve "derleyicisiz çalışma"
- "Yüz çevirmesi = VE işlemi": çevirme permütasyondur.
- "Küp paritesiyle hata düzeltme": yerine §5'teki doğrulanmış tespit mekanizması konuldu.
- "Sabit yüz rolleri (veri/operatör/ECC…)": yerine §4.1 başlık ve §4.2 geldi.
- "Bütünlük denetimi ek kontrol verisi gerektirmez": D1–D3 değerleri ayrıca iletilmelidir (§5).
