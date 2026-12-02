#  https://yilbasi-cekilisi-sigma.vercel.app/
# 🎄 Yılbaşı Çekilişi (Gizli Noel Baba)

**Canlı site:** https://yilbasi-cekilisi-sigma.vercel.app/

Bir kişi oda kurup isimleri girer, tek bir linki gruba paylaşır. Herkes linkten kendi ismini seçer,
bir PIN belirler ve kağıdını çeker. Herkes **yalnızca kendi** hediye alacağı kişiyi görür;
organizatör dahil kimse başkasının eşleşmesini göremez.

## Nasıl çalışır

- Eşleşme oda kurulurken yapılır ve kilitlenir; kimse kendine çıkmaz. Kimin önce çektiği sonucu değiştirmez.
- Bir ismi ilk seçen kişi 4-6 haneli bir PIN belirler. Kağıdına tekrar bakmak için aynı PIN gerekir.
- 5 hatalı PIN denemesinden sonra isim kilitlenir.
- Organizatör linkiyle kilitli ya da yanlışlıkla seçilmiş bir isim sıfırlanabilir. Eşleşme değişmez.
- Odalar 90 gün sonra kendiliğinden silinir.

## Yayına alma

Proje GitHub'dan Vercel'e bağlı; `main` dalına her push otomatik deploy edilir.

İlk kurulumda Vercel'de projeye **Storage → Upstash for Redis → Connect** ile veritabanı bağlanmalı.
Veritabanı olmadan canlı ortamda oda oluşturulamaz.

## Yerelde çalıştırma

Node 20 veya üstü gerekir.

```bash
npm install
npm run dev    # http://localhost:3000, veritabanı olmadan bellekte çalışır
npm test
```

## Kod yapısı

```
src/
  domain/          Çekiliş kuralları (eşleştirme, oda, PIN)
  application/     Use case'ler ve portlar
  adapters/http/   İstek doğrulama ve hata → HTTP kodu eşlemesi
  infrastructure/  Redis, şifreleme; container.ts bağımlılıkları birleştirir
  app/             Next.js sayfaları ve API route'ları
  ui/              React bileşenleri ve çekiliş animasyonu
```
