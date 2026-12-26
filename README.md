# Balıkesirspor Store — Nuxt 3 Ön Yüz Klonu (Eğitim Projesi)

Bu depo, Web Programlama dersi dönem projesi kapsamında geliştirilen **Balıkesirspor Store** e-ticaret ön yüz klonudur.

## Hedef Site ve Seçim Gerekçesi
- **Hedef URL:** https://www.balikesirsporstore.com/
- **Gerekçe:** Kulüp temalı koyu/kırmızı-beyaz e-ticaret düzeni; dikey kategori menüsü, vitrin kaydırıcıları, filtreli kategori sayfaları, hızlı önizleme modalı, sepet/favori akışları ve yasal bilgilendirme sayfaları ile Nuxt 3 + Pinia + TypeScript mimarisini göstermek için uygun bir kapsam sunar.
- **Görsel / Etik Notu:** Otomatik veri çekme yapılmamış; katalog verisi yerel JSON/API katmanında tutulmaktadır. Ödeme adımı eğitim amaçlı simülasyondur.

## Teknoloji Yığını
- **Çerçeve:** Nuxt 3 + Vue 3 Composition API (`<script setup lang="ts">`)
- **Dil & Tip Güvenliği:** TypeScript (`strict: true`), `npm run typecheck`, `npm run api:typecheck`
- **Durum Yönetimi:** Pinia (`auth`, `cart`, `favorites`, `catalog`, `ui`)
- **Stil:** Tailwind CSS + CSS değişkenleri (`assets/css/main.css`)
- **Katalog API:** Yerel Express REST API (`server-api/`, port `3001`, `.json` veri kaynakları)
- **Kullanıcı Verisi:** Firebase Authentication + Cloud Firestore (`plugins/firebase.client.ts`, `plugins/firebase-sync.client.ts`, `localStorage` fallback)

## Klasör Yapısı
- `assets/` — Global stiller ve CSS değişkenleri
- `components/` — Atomic Design bileşenleri (`atoms/`, `molecules/`, `organisms/`)
- `composables/` — API, arama, sepet/favori, adres, sipariş, yorum ve toast yardımcıları
- `layouts/` — Sayfa yerleşimleri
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

## Kullanılan Başlıca Sayfalar
- **Vitrin & Katalog:** `/`, `/kategori/[slug]`, `/urun/[slug]`, `/arama`, `/kampanyalar`, `/kampanyalar/[slug]`, `/ui-preview`
- **Sepet & Sipariş:** `/sepet`, `/begendiklerim`, `/odeme`, `/siparis-onay/[orderNo]`
- **Hesap & Kimlik:** `/giris`, `/kayit`, `/sifre-sifirla`, `/hesabim`, `/hesabim/siparislerim`, `/hesabim/adreslerim`, `/hesabim/favoriler`, `/hesabim/yorumlarim`
- **Kurumsal & Yasal:** `/hakkimizda`, `/iletisim`, `/sss`, `/guvenli-alisveris`, `/aydinlatma-metni`, `/gizlilik-politikasi`, `/riza-metni`, `/satis-sozlesmesi`, `/teslimat-ve-iade`, `/uyelik-sozlesmesi`

## Çalıştırma
```bash
# Terminal 1: Katalog REST API
npm run api

# Terminal 2: Nuxt geliştirme sunucusu
npm run dev

# Doğrulama & üretim çıktıları
npm run typecheck
npm run api:typecheck
npm run build
npm run generate
```

## Ortam Değişkenleri
`.env.example` dosyasını `.env` olarak kopyalayıp `NUXT_PUBLIC_API_BASE` ve isteğe bağlı `NUXT_PUBLIC_FIREBASE_*` değerlerini tanımlayın. Gerçek gizli anahtarlar repoya eklenmez.

## Bilinen Eksikler ve Notlar
- Katalogda şu an 18 kategori ve 48 ürün kayıtlıdır; görsel yollarında eksik dosya bulunmamaktadır.
- Vite üretim derlemesinde büyük istemci chunk boyutu uyarısı (`mHHA9P3_.js`) alınmaktadır; işlevselliği engellemez.
- Teslim öncesi tarayıcı konsol/hidrasyon, responsive ve temiz `npm install` kontrolleri tamamlanmalıdır.
