# Balıkesirspor Store — Nuxt 3 Ön Yüz Klonu (Eğitim Projesi)

Bu depo, Web Programlama dersi dönem projesi kapsamında geliştirilen **Balıkesirspor Store** e-ticaret ön yüz klonudur.

## Teknoloji Yığını
- **Çerçeve:** Nuxt 3 + Vue 3 Composition API (`<script setup lang="ts">`)
- **Dil & Tip Güvenliği:** TypeScript (`strict: true`), `npm run typecheck`, `npm run api:typecheck`
- **Durum Yönetimi:** Pinia (`auth`, `cart`, `favorites`, `catalog`, `ui`)
- **Stil:** Tailwind CSS + CSS değişkenleri (`assets/css/main.css`)
- **Katalog API:** Yerel Express REST API (`server-api/`, port `3001`, `.json` veri kaynakları)
- **Kullanıcı Verisi:** Firebase Authentication + Cloud Firestore (`plugins/firebase.client.ts`, `plugins/firebase-sync.client.ts`, `localStorage` fallback)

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

## Not
Bu çalışma eğitim amaçlı ön yüz klonudur; ödeme adımı simülasyon niteliğindedir.
