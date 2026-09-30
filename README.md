# Raqur

**Küp çevirerek hesaplayan, tersinir ve bilgiyi koruyan bir dil — Runix'in dili.**

Bir yüz bir sembol (glif), altı yüz bir anlam (durum), bir hamle dizisi bir programdır.

```rqr
# Raqur programı
(R U R' U')6      # 6 tekrarda başa dönen döngü
?20:D             # hücre 20 = 1 ise D uygula
```

## Neden ilginç?

- **Geri alma yerleşiktir:** Her programın tersi mekanik olarak üretilir.
- **Bütünlük kontrolü geometriden bedava gelir:** Tek bitlik her bozulma tespit edilir, ek kontrol verisi gerekmez.
- **Küçük ama gerçek bir alfabe:** 140 yönden bağımsız glif.
- **Elle programlanabilir:** Akıllı bir küp, bir programlama klavyesine dönüşür.

Neyi iddia etmediği için bkz. [SPEC.md §1.1](SPEC.md).

## Runix'te Raqur

**Runix, tersi tanımlı olmayan hiçbir eylemi yapmaz.** Her plan Raqur ile yazılır. Telafi planı mekanik olarak türetilir; tersi olmayan eylemler yalnızca planın sonunda, onayla uygulanabilen *mühür*lerdir. Bkz. [SPEC.md §12](SPEC.md).

```bash
bun ref/plan.ts examples/yayin.rqr saglik=1 temiz=1 onay=1
```

## Hızlı başlangıç

```bash
bun ref/verify.ts
```

Şartnamedeki her sayısal iddiayı çalıştırarak doğrular.

## İçerik

| Yol | |
|---|---|
| [SPEC.md](SPEC.md) | Şartname |
| `ref/cube.ts` | Geometri, hamleler, glifler, değişmezler |
| `ref/program.ts` | Ayrıştırıcı, yorumlayıcı, ters alma |
| `ref/verify.ts` | İddiaların doğrulaması |
| `ref/plan.ts` | Planlayıcı: eylem planını kuru çalıştırır, telafi planını üretir |
| `profiles/runix-ops.ts` | Runix eylem profili (iskender-ops araçları) |
| `examples/*.rqr` | Örnek planlar |
| `ref/atlas.ts` → `atlas/atlas.html` | Glif atlası: 70 kök × 2 kip, ayna ve tümleyen ilişkileri |
| [ROADMAP.md](ROADMAP.md) | Yol haritası |

## Lisans

- Şartname ve dokümanlar: **CC BY-SA 4.0**
- Kod: **GPL-3.0-or-later**

Ayrıntılar için bkz. [LICENSE.md](LICENSE.md).

Katkıda bulunmak serbesttir. Türetilen çalışmalar aynı özgürlükle paylaşılmalıdır.
