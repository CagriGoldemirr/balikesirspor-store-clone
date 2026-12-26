# Balıkesirspor Store — Nuxt 3 Ön Yüz Klonu (Eğitim Projesi)

Bu depo, Web Programlama dersi dönem projesi kapsamında geliştirilen **Balıkesirspor Store** e-ticaret ön yüz klonudur.

## Hedef Site ve Seçim Gerekçesi
- **Hedef URL:** https://www.balikesirsporstore.com/
- **Gerekçe:** Kulüp temalı kırmızı-beyaz-siyah e-ticaret düzeni; dikey kategori menüsü, vitrin kaydırıcıları, filtreli kategori sayfaları, hızlı önizleme modalı, sepet/favori akışları, kullanıcı menüsü ve yasal metinler ile Nuxt 3 + Pinia + TypeScript mimarisini göstermek için uygundur.
- **Not:** Otomatik veri çekme (scraping) yapılmamıştır; katalog verisi yerel JSON/API katmanında tutulmaktadır. Ödeme adımı eğitim amaçlı simülasyondur.

## Teknoloji Yığını
- **Çerçeve:** Nuxt 3 + Vue 3 Composition API (`<script setup lang="ts">`)
- **Dil & Tip Güvenliği:** TypeScript (`strict: true`), `npm run typecheck`, `npm run api:typecheck`
- **Durum Yönetimi:** Pinia (`auth`, `cart`, `favorites`, `catalog`, `ui`)
- **Stil:** Tailwind CSS + CSS değişkenleri (`assets/css/main.css`)
- **Katalog API:** Yerel Express REST API (`server-api/`, 14 GET uç, port `3001`)
- **Kullanıcı Verisi:** Firebase Authentication + Cloud Firestore (`plugins/firebase.client.ts`, `plugins/firebase-sync.client.ts`, `localStorage` fallback)

## Klasör Yapısı
- `assets/` — Global stiller ve CSS değişkenleri
- `components/` — Atomic Design bileşenleri (`atoms/`, `molecules/`, `organisms/`)
- `composables/` — API, arama, sepet/favori, adres, sipariş, yorum ve toast yardımcıları
- `layouts/` — `default`, `auth`, `checkout`, `account` yerleşimleri
- `middleware/` — Rota koruma ve sepet/kimlik kontrolü
- `pages/` — Katalog, ürün detay, arama, sepet, ödeme, sipariş onay, hesap ve kurumsal sayfalar
- `plugins/` — Firebase istemci ve senkronizasyon eklentileri
- `server-api/` — Express REST API (`src/`, `data/`)
- `stores/` — Pinia mağazaları
- `types/` — Merkezi TypeScript arayüzleri

## Render Stratejisi (routeRules)
| Rota / Grup | Render Modu | Açıklama |
| --- | --- | --- |
| `/`, `/kategori/**`, `/urun/**`, `/arama`, `/kampanyalar/**` | SSR | Dinamik katalog ve SEO odaklı sayfalar |
| `/hakkimizda`, `/iletisim`, `/sss`, `/guvenli-alisveris`, sözleşmeler | SSG / Prerender | Statik kurumsal ve yasal metinler |
| `/hesabim/**`, `/sepet`, `/odeme`, `/siparis-onay/**` | CSR | Kullanıcı oturumu ve istemci durumuna bağlı akışlar |

## Temiz Kurulum ve Çalıştırma
```bash
# Temiz kurulum (50 puan sınırı için zorunlu doğrulama)
npm install
npm run typecheck
npm run api:typecheck
npm run build

# Terminal 1: Katalog REST API
npm run api

# Terminal 2: Nuxt geliştirme sunucusu
npm run dev
```

## Ortam Değişkenleri
`.env.example` dosyasını `.env` olarak kopyalayıp `NUXT_PUBLIC_API_BASE` ve isteğe bağlı `NUXT_PUBLIC_FIREBASE_*` değerlerini tanımlayın. Gerçek gizli anahtarlar repoya eklenmez.

## Bilinen Eksikler ve Katalog/Görsel Notu
- **Katalog ve görsel durumu:** Katalogda 18 kategori ve 48 ürün kayıtlıdır; diskte eksik/404 verecek görsel yolu bulunmamaktadır. Önceki temizliklerde yer tutucu (`/placeholders/`) kayıtlar çıkarıldığı için sayı raporun 100+ örneğinin altında kalmıştır.
- **Derleme uyarısı:** Vite üretim derlemesinde büyük istemci chunk boyutu uyarısı (`mHHA9P3_.js`) alınmaktadır; işlevselliği engellemez.
- **Teslim öncesi kalanlar:** Demo videosu ve en fazla 2 sayfalık kısa rapor video çekimi aşamasında tamamlanacaktır.
