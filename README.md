#  https://yilbasi-cekilisi-sigma.vercel.app/
# 🎄 Yılbaşı Çekilişi (Gizli Noel Baba)

Bir kişi oda kurup isimleri girer, tek bir linki gruba paylaşır. Herkes linkten kendi ismini seçer,
kendine bir PIN belirler ve "Çekilişi başlat" der. İsimler çuvalda karışır, bir kağıt gelir; açınca
**yalnızca kendi** hediye alacağı kişiyi görür. Organizatör dahil kimse başkasının eşleşmesini göremez.

## Nasıl çalışır

- **Eşleşme oda kurulurken** sunucuda, kriptografik rastgelelikle yapılır ve kimse kendine çıkmaz.
  Animasyon görsel bir efekt; sonuç önceden kilitlidir, yani kimin önce çektiği bir şey değiştirmez.
- **İsim sahiplenme:** Bir ismi ilk seçen kişi 4-6 haneli bir PIN belirler. Kağıdına daha sonra tekrar
  bakmak için aynı PIN gerekir (cihaz bunu hatırlar). PIN'ler tuzlanıp scrypt ile hash'lenerek saklanır.
- **Kaba kuvvete karşı:** 5 hatalı PIN denemesinden sonra isim kilitlenir.
- **Organizatör linki** (`/oda/<id>/yonet#anahtar=…`) ile kilitli ya da yanlış sahiplenilmiş bir isim
  sıfırlanabilir. Sıfırlama eşleşmeyi değiştirmez; isim yeni bir PIN ile tekrar seçilebilir hale gelir.
- Odalar 90 gün sonra kendiliğinden silinir.

## Geliştirme

```bash
npm install
npm run dev        # http://localhost:3000 (veritabanı yoksa bellekte çalışır)
npm test           # tüm testler
npm run typecheck
```

Node 20 veya üstü gerekir.

## Vercel'e yükleme

1. Projeyi deploy et:
   ```bash
   npx vercel          # ilk seferde giriş yapıp projeyi bağlar
   ```
   Ya da projeyi GitHub'a push'layıp vercel.com → **Add New → Project** ile içe aktar.
2. Veritabanını bağla: Vercel'de proje → **Storage** → **Upstash for Redis** (ücretsiz plan yeterli)
   → **Connect**. `KV_REST_API_URL` / `KV_REST_API_TOKEN` ortam değişkenleri otomatik eklenir.
   (Kendi Upstash hesabın varsa `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` de olur.)
3. Production'a al:
   ```bash
   npx vercel --prod
   ```

Production ortamında veritabanı ayarlı değilse API anlaşılır bir hata verir; bellekte çalışmaya geçmez,
çünkü serverless ortamda bellek istekler arasında kalıcı değildir.

## Mimari

Clean Architecture; bağımlılıklar sadece içe doğru (`src/architecture.test.ts` bunu test eder).

```
src/
  domain/          Çekiliş kuralları: eşleştirme (kimse kendine çıkmaz), oda, isim sahiplenme, PIN
  application/     Use case'ler + portlar (RoomRepository, PinHasher, IdentityGenerator, Clock)
  adapters/http/   İstek doğrulama, hata → HTTP durum kodu eşlemesi (framework'ten bağımsız)
  infrastructure/  Upstash Redis, scrypt, crypto; container.ts = composition root
  app/             Next.js sayfaları ve ince route handler'lar
  ui/              React bileşenleri, çekiliş animasyonu durum makinesi, tarayıcı gateway'leri
```

### API

| Metot | Yol | Açıklama |
|---|---|---|
| POST | `/api/rooms` | `{ title, participantNames[] }` → `{ roomId, organizerKey }` |
| GET | `/api/rooms/:id` | Oda özeti (isimler, kim çekti). `x-organizer-key` başlığı varsa `isOrganizer` |
| POST | `/api/rooms/:id/reveal` | `{ participantId, pin }` → `{ giverName, receiverName }` |
| POST | `/api/rooms/:id/participants/:pid/reset` | `{ organizerKey }` → 204 |
