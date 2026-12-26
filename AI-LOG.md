# AI-LOG.md — Yapay Zeka Kullanım Günlüğü

Bu dosyada proje boyunca kullanılan yapay zeka araçları, önemli istemler, çıktılar ve yapılan doğrulamalar/elle düzeltmeler kaydedilir.

---

## Kayıt 01 — Proje Mimarisi ve Faz 0 Kurulum Planı
- **Tarih:** 2026-12-25
- **Araç:** Gemini
- **Amaç / İstem Özeti:** Hedef site (`balikesirsporstore.com`) analizi, ödev gereksinimlerine göre sayfa/bileşen/store/API mimarisi tasarımı ve Fedora 44 üzerinde Faz 0 kurulum adımları.
- **Üretilen Çıktı:** Klasör yapısı, 29 sayfa + 1 sarmalayıcı planı, 18 atom / 15 molecule / 14 organism listesi, 14 Express endpoint tasarımı, `nuxt.config.ts`, `AGENTS.md` ve `AI-LOG.md` şablonları.
- **Kontrol / Not:** Şartnamedeki görsel telif maddesine dair öğretim üyesinin sözlü onayıyla öncelik orijinal site görsellerine verildi. Tek marka yapısına uygun olarak 8 seri/koleksiyon yapısı tanımlandı.



## Kayıt 02 — Faz 1 Express REST API ve Katalog Verisi
- **Tarih:** 2026-12-25
- **Araç:** Gemini
- **Amaç / İstem Özeti:** Merkezi katalog tipleri, deterministik 112 ürünlük JSON veri üreticisi, yerel SVG yer tutucular ve 14 GET uçlu Express sunucusunun yazılması.
- **Üretilen Çıktı:** `types/catalog.ts`, `server-api/src/generate-data.ts`, `server-api/data/*.json`, `public/images/placeholders/*.svg`, `server-api/src/index.ts`.
- **Kontrol / Düzeltme:**
  - `npm run api:typecheck` sırasında TypeScript 6.0'ın `node:fs`, `node:path` ve `process` tiplerini bulamadığı (`TS2591`) yakalandı; `server-api/tsconfig.json` dosyasına `"types": ["node"]` eklenerek çözüldü.
  - `server-api/src/index.ts` satır 374'te `if (typeRaw && !isValidFeaturedGroup(typeRaw))` sonrasında ternary içinde tip daraltma yapılmadığı için `TS2345` hatası alındı; koşul `if (typeRaw)` bloğuna ayrılıp `const group: ProductFeaturedGroup = typeRaw` ile güvenli daraltma yapıldı.
  - Tüm 14 GET endpoint `curl` ile test edildi (geçersiz vitrin tipi/sıralama için `400`, olmayan ürün için `404`, diğerleri `200`).

---

## Kayıt — Faz 4 & 5 Entegrasyon ve Doğrulama
- **Tarih:** 2026-12-26
- **Araç:** Gemini
- **Amaç / İstem Özeti:** Firebase Auth/Firestore composables ve senkronizasyonu, hesap/sipariş onay sayfaları, ödeme akışında `createOrder` -> `/siparis-onay/[orderNo]` yönlendirmesi, ürün detayında `useReviews` yorum entegrasyonu ve tip/derleme doğrulaması.
- **Üretilen Çıktı:** `pages/odeme.vue` ve `pages/urun/[slug].vue` entegrasyonu (`b95f6a9`), `npm run typecheck` ve `npm run api:typecheck` sıfır hata, `npm run build` ve `npm run generate` (181 prerendered rota) başarılı.
- **Kontrol / Not:** `authStore.user.fullName`, `Order.orderNumber` ve `useReviews` imzalarıyla tip uyumsuzlukları giderildi.
