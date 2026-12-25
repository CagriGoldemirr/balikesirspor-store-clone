# AGENTS.md — Proje Kuralları

## Proje Özeti
- Hedef site: Balıkesirspor Store (`https://www.balikesirsporstore.com/`)
- Amaç: Web Programlama dersi dönem projesi (eğitim amaçlı e-ticaret ön yüz klonu)

## Teknoloji Yığını
- Nuxt 3 + Vue 3 Composition API (`<script setup lang="ts">`)
- TypeScript (`strict: true`, açık `any` yasaktır)
- Pinia (global durum yönetimi)
- Tailwind CSS + CSS renk değişkenleri
- Veri kaynakları:
  - Katalog verisi: Yerel Express REST API + `.json` dosyaları (`server-api/`, port `3001`)
  - Kullanıcıya özel veri: Firebase Authentication + Cloud Firestore

## Atomic Design Kuralları
- `components/atoms/`: En küçük bağımsız parçalar. Store veya API çağrısı yapamaz.
- `components/molecules/`: Atom birleşimleri. Yalnızca `props` ve `emit` kullanır; store'a doğrudan erişemez.
- `components/organisms/`: Bağımsız arayüz bölümleri. Gerektiğinde store veya composable kullanabilir.
- `layouts/` (Templates): Yalnızca iskelet ve slot içerir; veri çekmez.
- `pages/`: Veriyi çeker (`useAsyncData`/`useFetch`) ve organism bileşenlerini birleştirir.
- Bağımlılık yönü yalnızca yukarı doğrudur: Atom -> Molecule -> Organism -> Template -> Page.

## İsimlendirme ve Kod Standartları
- Bileşen dosyaları PascalCase (`BaseButton.vue`, `ProductCard.vue`).
- Store, composable ve middleware dosyaları camelCase/kebab-case (`useProducts.ts`, `cart-not-empty.ts`).
- Tüm tip ve arayüzler `types/` klasöründe tutulur.
- Commit mesajları kısa, anlamlı ve Türkçe (`feat:`, `fix:`, `chore:`, `docs:`).

## Yapılmaması Gerekenler
- Options API kullanma.
- Açık `any` tipi kullanma.
- `json-server` gibi hazır mock sunucu araçları kullanma.
- Gerçek API anahtarlarını veya Firebase gizli bilgilerini Git reposuna ya da yapay zeka istemlerine koyma.
- Doğrulanmadan ve çalıştırılmadan büyük kod bloklarını tek commit'te gönderme.
