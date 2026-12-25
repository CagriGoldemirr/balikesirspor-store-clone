export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: true },

  modules: ['@pinia/nuxt', '@nuxtjs/tailwindcss'],

  css: ['~/assets/css/main.css'],

  typescript: {
    strict: true,
    typeCheck: false
  },

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:3001/api',
      firebaseApiKey: process.env.NUXT_PUBLIC_FIREBASE_API_KEY || '',
      firebaseAuthDomain: process.env.NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
      firebaseProjectId: process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID || '',
      firebaseStorageBucket: process.env.NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
      firebaseMessagingSenderId: process.env.NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
      firebaseAppId: process.env.NUXT_PUBLIC_FIREBASE_APP_ID || ''
    }
  },

  routeRules: {
    // SSR (sunucuda render): SEO ve sık değişen katalog sayfaları
    '/': { ssr: true },
    '/kategori/**': { ssr: true },
    '/urun/**': { ssr: true },
    '/arama': { ssr: true },
    '/koleksiyon/**': { ssr: true },
    '/kampanyalar': { ssr: true },
    '/kampanyalar/**': { ssr: true },

    // SSG (statik HTML / prerender): nadiren değişen kurumsal ve yasal sayfalar
    '/hakkimizda': { prerender: true },
    '/sss': { prerender: true },
    '/guvenli-alisveris': { prerender: true },
    '/iletisim': { prerender: true },
    '/gizlilik-politikasi': { prerender: true },
    '/aydinlatma-metni': { prerender: true },
    '/riza-metni': { prerender: true },
    '/satis-sozlesmesi': { prerender: true },
    '/teslimat-ve-iade': { prerender: true },
    '/uyelik-sozlesmesi': { prerender: true },

    // CSR (istemci tarafında render): kullanıcıya özel ve oturum gerektiren sayfalar
    '/sepet': { ssr: false },
    '/odeme': { ssr: false },
    '/begendiklerim': { ssr: false },
    '/giris': { ssr: false },
    '/kayit': { ssr: false },
    '/sifre-sifirla': { ssr: false },
    '/siparis-onay/**': { ssr: false },
    '/hesabim': { ssr: false },
    '/hesabim/**': { ssr: false }
  },

  app: {
    head: {
      htmlAttrs: { lang: 'tr' },
      title: 'Balıkesirspor Store | Resmi Taraftar Mağazası (Eğitim Projesi)',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'Balıkesirspor lisanslı forma, kışlık giyim, atkı-bere ve hediyelik ürünler.'
        }
      ]
    }
  }
})