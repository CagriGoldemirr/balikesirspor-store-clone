import fs from 'node:fs'
import path from 'node:path'
import type {
  Banner,
  Campaign,
  Category,
  Collection,
  Product,
  ProductFeaturedGroup,
  ProductSize,
  ProductVariant
} from '../../types/catalog'

const DATA_DIR = path.join(process.cwd(), 'server-api', 'data')
const PLACEHOLDER_DIR = path.join(process.cwd(), 'public', 'images', 'placeholders')

function slugify(text: string): string {
  return text
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function writeJson<T>(filename: string, payload: T): void {
  const filePath = path.join(DATA_DIR, filename)
  fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf-8')
}

function createPlaceholderSvg(
  filename: string,
  title: string,
  subtitle: string,
  bgColor: string,
  accentColor: string,
  width = 600,
  height = 600
): void {
  const safeTitle = escapeXml(title)
  const safeSubtitle = escapeXml(subtitle)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bgColor}" />
      <stop offset="100%" stop-color="${accentColor}" />
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)" />
  <rect x="24" y="24" width="${width - 48}" height="${height - 48}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2" rx="16" />
  <circle cx="${width / 2}" cy="${height * 0.4}" r="${Math.min(width, height) * 0.13}" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.45)" stroke-width="2" />
  <text x="${width / 2}" y="${height * 0.42}" text-anchor="middle" fill="#ffffff" font-family="system-ui, sans-serif" font-size="${Math.round(Math.min(width, height) * 0.08)}" font-weight="800">1966</text>
  <text x="${width / 2}" y="${height * 0.65}" text-anchor="middle" fill="#ffffff" font-family="system-ui, sans-serif" font-size="${Math.round(Math.min(width, height) * 0.055)}" font-weight="700">${safeTitle}</text>
  <text x="${width / 2}" y="${height * 0.72}" text-anchor="middle" fill="rgba(255,255,255,0.85)" font-family="system-ui, sans-serif" font-size="${Math.round(Math.min(width, height) * 0.032)}">${safeSubtitle}</text>
</svg>`
  fs.writeFileSync(path.join(PLACEHOLDER_DIR, filename), svg, 'utf-8')
}

const categories: Category[] = [
  { id: 1, slug: 'formalar', name: 'Formalar', description: 'Lisanslı Balıkesirspor maç, nostalji ve çocuk formaları.', parentSlug: null, image: '/images/placeholders/formalar.svg', order: 1 },
  { id: 2, slug: 'kislik', name: 'Kışlık', description: 'Sweatshirt, mont, polar ve yağmurluk koleksiyonları.', parentSlug: null, image: '/images/placeholders/kislik.svg', order: 2 },
  { id: 3, slug: 'sweatshirt', name: 'Sweatshirt', description: 'Kışlık kapüşonlu ve bisiklet yaka sweatshirt modelleri.', parentSlug: 'kislik', image: '/images/placeholders/sweatshirt.svg', order: 3 },
  { id: 4, slug: 'sweat', name: 'Sweat', description: 'Günlük ve tribün uyumlu lisanslı sweat modelleri.', parentSlug: 'kislik', image: '/images/placeholders/sweat.svg', order: 4 },
  { id: 5, slug: 'halfzip', name: 'Halfzip', description: 'Yarım fermuarlı sıcak tutan taraftar üstleri.', parentSlug: 'kislik', image: '/images/placeholders/halfzip.svg', order: 5 },
  { id: 6, slug: 'kolej-mont', name: 'Kolej Mont', description: 'Kırmızı-beyaz klasik kesim kolej montları.', parentSlug: 'kislik', image: '/images/placeholders/kolej-mont.svg', order: 6 },
  { id: 7, slug: 'softshell-mont', name: 'Softshell Mont', description: 'Rüzgara ve soğuğa dayanıklı softshell montlar.', parentSlug: 'kislik', image: '/images/placeholders/softshell-mont.svg', order: 7 },
  { id: 8, slug: 'polar', name: 'Polar', description: 'Yumuşak dokulu fermuarlı ve dik yaka polarlar.', parentSlug: 'kislik', image: '/images/placeholders/polar.svg', order: 8 },
  { id: 9, slug: 'yagmurluk', name: 'Yağmurluk', description: 'Maç günleri için su itici hafif yağmurluklar.', parentSlug: 'kislik', image: '/images/placeholders/yagmurluk.svg', order: 9 },
  { id: 10, slug: 'bebek-cocuk', name: 'Bebek - Çocuk Ürünleri', description: 'Minik taraftarlar için lisanslı giyim ve setler.', parentSlug: null, image: '/images/placeholders/bebek-cocuk.svg', order: 10 },
  { id: 11, slug: 'tisort', name: 'Tişört', description: 'Pamuklu günlük ve tribün tişört modelleri.', parentSlug: null, image: '/images/placeholders/tisort.svg', order: 11 },
  { id: 12, slug: 'atki-bere-eldiven', name: 'Atkı - Bere - Eldiven - Boyunluk', description: 'Tribünlerin vazgeçilmez kışlık taraftar aksesuarları.', parentSlug: null, image: '/images/placeholders/atki-bere-eldiven.svg', order: 12 },
  { id: 13, slug: 'promosyon-hediyelik', name: 'Promosyon - Hediyelik', description: 'Balıkesirspor lisanslı hediyelik ve hatıra ürünleri.', parentSlug: null, image: '/images/placeholders/promosyon-hediyelik.svg', order: 13 },
  { id: 14, slug: 'anahtarliklar', name: 'Anahtarlıklar', description: 'Metal, deri ve arma detaylı anahtarlık çeşitleri.', parentSlug: 'promosyon-hediyelik', image: '/images/placeholders/anahtarliklar.svg', order: 14 },
  { id: 15, slug: 'hediyelik', name: 'Hediyelik', description: 'Taraftar hediye kutuları ve koleksiyon parçaları.', parentSlug: 'promosyon-hediyelik', image: '/images/placeholders/hediyelik.svg', order: 15 },
  { id: 16, slug: 'cakmaklar', name: 'Çakmaklar', description: 'Özel baskılı metal ve koleksiyon çakmaklar.', parentSlug: 'promosyon-hediyelik', image: '/images/placeholders/cakmaklar.svg', order: 16 },
  { id: 17, slug: 'kalemler', name: 'Kalemler', description: 'Ofis ve okul için lisanslı kalem setleri.', parentSlug: 'promosyon-hediyelik', image: '/images/placeholders/kalemler.svg', order: 17 },
  { id: 18, slug: 'kupa-bardak', name: 'Kupa Bardak', description: 'Porselen, seramik ve termos kupa çeşitleri.', parentSlug: null, image: '/images/placeholders/kupa-bardak.svg', order: 18 }
]

const collections: Collection[] = [
  { id: 1, slug: '1966-nostalji', name: '1966 Nostalji', description: 'Kulübün kuruluş yılından ilham alan retro ve hatıra tasarımlar.', image: '/images/placeholders/formalar.svg', order: 1 },
  { id: 2, slug: 'mysia-serisi', name: 'Mysia Serisi', description: 'Balıkesir tarihini modern çizgilerle buluşturan özel maç ve giyim serisi.', image: '/images/placeholders/formalar.svg', order: 2 },
  { id: 3, slug: 'assuwa-serisi', name: 'Assuwa Serisi', description: 'Dinamik desenleri ve yüksek konforlu kumaşlarıyla Assuwa koleksiyonu.', image: '/images/placeholders/formalar.svg', order: 3 },
  { id: 4, slug: 'balkes-kislik', name: 'Balkes Kışlık', description: 'Soğuk tribün günleri için tasarlanmış kalın ve sıcak dış giyim serisi.', image: '/images/placeholders/sweatshirt.svg', order: 4 },
  { id: 5, slug: 'balkes-classic', name: 'Balkes Classic', description: 'Her gün giyilebilen sade, zamansız kırmızı-beyaz-siyah ürünler.', image: '/images/placeholders/tisort.svg', order: 5 },
  { id: 6, slug: 'cocuk-akademi', name: 'Çocuk Akademi', description: 'Geleceğin taraftarları için çocuk ve bebek özel koleksiyonu.', image: '/images/placeholders/bebek-cocuk.svg', order: 6 },
  { id: 7, slug: 'taraftar-aksesuar', name: 'Taraftar Aksesuar', description: 'Atkı, bere, boyunluk ve eldivenlerden oluşan maç günü tamamlayıcıları.', image: '/images/placeholders/atki-bere-eldiven.svg', order: 7 },
  { id: 8, slug: 'lisansli-hediyelik', name: 'Lisanslı Hediyelik', description: 'Kupa, anahtarlık, kalem ve özel hediyelik koleksiyon parçaları.', image: '/images/placeholders/hediyelik.svg', order: 8 }
]

const campaigns: Campaign[] = [
  {
    id: 1,
    slug: 'kislik-yeni-sezon-firsatlari',
    title: 'Kışlık Yeni Sezon Fırsatları',
    subtitle: 'Seçili sweat, halfzip ve montlarda %20’ye varan indirim',
    description: 'Soğuk maç akşamlarında hem sıcak kal hem de takımının renklerini taşı. Balkes Kışlık koleksiyonundaki seçili ürünlerde sezon indirimi başladı.',
    discountLabel: '%20’ye Varan İndirim',
    bannerImage: '/images/placeholders/campaign-1.svg',
    targetCollectionSlug: 'balkes-kislik',
    targetCategorySlug: null,
    minDiscountRate: 10,
    startDate: '2026-12-01',
    endDate: '2027-02-28',
    isActive: true
  },
  {
    id: 2,
    slug: '1966-nostalji-ozel',
    title: '1966 Nostalji Özel Kampanyası',
    subtitle: 'Çubuklu nostalji forması ve retro seride özel fiyatlar',
    description: '1966’dan bugüne uzanan kırmızı-beyaz mirası kutlayan nostalji serisinde sınırlı süre indirim fırsatı.',
    discountLabel: '%20 İndirim',
    bannerImage: '/images/placeholders/campaign-2.svg',
    targetCollectionSlug: '1966-nostalji',
    targetCategorySlug: null,
    minDiscountRate: null,
    startDate: '2026-11-15',
    endDate: '2027-01-31',
    isActive: true
  },
  {
    id: 3,
    slug: 'tribun-atki-bere-seti',
    title: 'Tribün Atkı & Bere Günleri',
    subtitle: 'Maç günü aksesuarlarında sepette avantaj',
    description: '60. Yıl şal atkı, polar atkılar, siyah bere ve eldivenlerde avantajlı fiyatlar seni bekliyor.',
    discountLabel: 'Seçili Aksesuarlarda İndirim',
    bannerImage: '/images/placeholders/campaign-3.svg',
    targetCollectionSlug: null,
    targetCategorySlug: 'atki-bere-eldiven',
    minDiscountRate: null,
    startDate: '2026-12-10',
    endDate: '2027-03-01',
    isActive: true
  },
  {
    id: 4,
    slug: 'lisansli-hediyelik-firsatlari',
    title: 'Lisanslı Hediyelik Fırsatları',
    subtitle: 'Kupa, anahtarlık ve kalem setlerinde özel fiyatlar',
    description: 'Sevdiklerine Balıkesirspor lisanslı anlamlı hediyeler vermek için seçili promosyon ve kupa ürünlerini keşfet.',
    discountLabel: '%15 İndirim',
    bannerImage: '/images/placeholders/campaign-4.svg',
    targetCollectionSlug: 'lisansli-hediyelik',
    targetCategorySlug: null,
    minDiscountRate: null,
    startDate: '2026-12-01',
    endDate: '2027-02-15',
    isActive: true
  }
]

const banners: Banner[] = [
  {
    id: 1,
    title: '2026-2027 Sezon Formaları',
    subtitle: 'Mysia, Assuwa ve Çubuklu Nostalji formaları şimdi mağazada.',
    ctaText: 'Formaları Keşfet',
    ctaLink: '/kategori/formalar',
    image: '/images/banners/site-kapak2-11796679517.jpg',
    position: 'hero',
    order: 1,
    isActive: true
  },
  {
    id: 2,
    title: 'Kışlık Yeni Ürünler',
    subtitle: '1966 Sweat, Arma-10 Halfzip ve kolej mont modelleriyle tribüne hazır ol.',
    ctaText: 'Kışlık Koleksiyon',
    ctaLink: '/kategori/kislik',
    image: '/images/banners/site-kapak2-11796679517.jpg',
    position: 'hero',
    order: 2,
    isActive: true
  },
  {
    id: 3,
    title: 'Tribün Atkı - Bere Serisi',
    subtitle: '60. Yıl şal atkılar, polar atkılar ve kışlık aksesuarlar.',
    ctaText: 'Aksesuarları Gör',
    ctaLink: '/kategori/atki-bere-eldiven',
    image: '/images/placeholders/banner-3.svg',
    position: 'mid',
    order: 3,
    isActive: true
  }
]

interface SeedItem {
  name: string
  price: number
  discountPrice?: number
  collectionSlug: string
  sizeMode: 'adult' | 'kids' | 'standard'
  isNew?: boolean
  featuredGroups?: ProductFeaturedGroup[]
}

interface CategorySeed {
  categorySlug: string
  parentCategorySlug: string | null
  prefix: string
  items: SeedItem[]
}

const seeds: CategorySeed[] = [
  {
    categorySlug: 'formalar',
    parentCategorySlug: null,
    prefix: 'FRM',
    items: [
      { name: 'Çocuk Forması (Tam Set)', price: 1250, collectionSlug: 'cocuk-akademi', sizeMode: 'kids', isNew: true, featuredGroups: ['formalar'] },
      { name: 'Mysia', price: 2250, collectionSlug: 'mysia-serisi', sizeMode: 'adult', isNew: true, featuredGroups: ['formalar'] },
      { name: 'Çubuklu Nostalji Forması', price: 1250, discountPrice: 1000, collectionSlug: '1966-nostalji', sizeMode: 'adult', featuredGroups: ['formalar'] },
      { name: 'Assuwa', price: 2250, collectionSlug: 'assuwa-serisi', sizeMode: 'adult', isNew: true, featuredGroups: ['formalar'] },
      { name: 'Kırmızı İç Saha Maç Forması', price: 2150, collectionSlug: 'mysia-serisi', sizeMode: 'adult', featuredGroups: ['formalar'] },
      { name: 'Beyaz Deplasman Maç Forması', price: 2150, discountPrice: 1850, collectionSlug: 'assuwa-serisi', sizeMode: 'adult', featuredGroups: ['formalar'] },
      { name: 'Siyah Üçüncü Forma', price: 2200, collectionSlug: 'balkes-classic', sizeMode: 'adult', featuredGroups: ['formalar'] },
      { name: '1966 Özel Seri Retro Forma', price: 1650, discountPrice: 1320, collectionSlug: '1966-nostalji', sizeMode: 'adult', featuredGroups: ['formalar'] },
      { name: 'Kaleci Forması (Neon Sarı)', price: 2050, collectionSlug: 'mysia-serisi', sizeMode: 'adult' },
      { name: 'Antrenman Maç Üstü Forması', price: 1450, collectionSlug: 'balkes-classic', sizeMode: 'adult' }
    ]
  },
  {
    categorySlug: 'sweatshirt',
    parentCategorySlug: 'kislik',
    prefix: 'SWT',
    items: [
      { name: 'Balkes Kapüşonlu Sweatshirt Kırmızı', price: 1350, discountPrice: 1150, collectionSlug: 'balkes-kislik', sizeMode: 'adult', isNew: true, featuredGroups: ['kislik'] },
      { name: 'Arma Nakışlı Sweatshirt Siyah', price: 1300, collectionSlug: 'balkes-classic', sizeMode: 'adult' },
      { name: '1966 Baskılı Kapüşonlu Sweatshirt', price: 1400, discountPrice: 1190, collectionSlug: '1966-nostalji', sizeMode: 'adult' },
      { name: 'Mysia Detaylı Bisiklet Yaka Sweatshirt', price: 1280, collectionSlug: 'mysia-serisi', sizeMode: 'adult' },
      { name: 'Assuwa Fermuarlı Kapüşonlu Sweatshirt', price: 1480, collectionSlug: 'assuwa-serisi', sizeMode: 'adult' },
      { name: 'Kırmızı-Beyaz Şeritli Sweatshirt', price: 1290, collectionSlug: 'balkes-kislik', sizeMode: 'adult' },
      { name: 'Minimal Logo Oversize Sweatshirt', price: 1320, discountPrice: 1100, collectionSlug: 'balkes-classic', sizeMode: 'adult' },
      { name: 'Tribün Ruhu Kanguru Cepli Sweatshirt', price: 1390, collectionSlug: 'balkes-kislik', sizeMode: 'adult' }
    ]
  },
  {
    categorySlug: 'sweat',
    parentCategorySlug: 'kislik',
    prefix: 'SW',
    items: [
      { name: '1966 Sweat', price: 1200, collectionSlug: '1966-nostalji', sizeMode: 'adult', isNew: true, featuredGroups: ['kislik'] },
      { name: "Atatürk'ün İzinde Armanın Peşinde", price: 1200, collectionSlug: '1966-nostalji', sizeMode: 'adult', isNew: true, featuredGroups: ['kislik'] },
      { name: 'Klasik Armalı Sweat Siyah', price: 1150, collectionSlug: 'balkes-classic', sizeMode: 'adult' },
      { name: 'Balıkesirspor Şeritli Sweat Beyaz', price: 1180, discountPrice: 990, collectionSlug: 'balkes-kislik', sizeMode: 'adult' },
      { name: 'Mysia Desenli Günlük Sweat', price: 1220, collectionSlug: 'mysia-serisi', sizeMode: 'adult' },
      { name: 'Assuwa Kırmızı Bisiklet Yaka Sweat', price: 1220, discountPrice: 1030, collectionSlug: 'assuwa-serisi', sizeMode: 'adult' },
      { name: '10 Numara Balkes Sweat Antrasit', price: 1190, collectionSlug: 'balkes-kislik', sizeMode: 'adult' },
      { name: 'Retro Tipografi Sweat Bordo', price: 1250, collectionSlug: '1966-nostalji', sizeMode: 'adult' }
    ]
  },
  {
    categorySlug: 'halfzip',
    parentCategorySlug: 'kislik',
    prefix: 'HLF',
    items: [
      { name: 'Arma-10 Halfzip', price: 1250, collectionSlug: 'balkes-kislik', sizeMode: 'adult', isNew: true, featuredGroups: ['kislik'] },
      { name: 'Balkes-1966', price: 1250, collectionSlug: '1966-nostalji', sizeMode: 'adult', isNew: true, featuredGroups: ['kislik'] },
      { name: 'Siyah Teknik Halfzip Üst', price: 1350, discountPrice: 1150, collectionSlug: 'balkes-kislik', sizeMode: 'adult' },
      { name: 'Kırmızı Dik Yaka Halfzip', price: 1300, collectionSlug: 'balkes-classic', sizeMode: 'adult' },
      { name: 'Mysia Performans Halfzip', price: 1420, collectionSlug: 'mysia-serisi', sizeMode: 'adult' },
      { name: 'Assuwa Antrenman Halfzip', price: 1420, discountPrice: 1200, collectionSlug: 'assuwa-serisi', sizeMode: 'adult' }
    ]
  },
  {
    categorySlug: 'kolej-mont',
    parentCategorySlug: 'kislik',
    prefix: 'KLJ',
    items: [
      { name: 'Kırmızı-Beyaz Klasik Kolej Mont', price: 2450, discountPrice: 2080, collectionSlug: 'balkes-kislik', sizeMode: 'adult', featuredGroups: ['kislik'] },
      { name: '1966 Deri Kollu Kolej Mont', price: 2850, collectionSlug: '1966-nostalji', sizeMode: 'adult' },
      { name: 'Siyah-Kırmızı Armalı Kolej Mont', price: 2490, collectionSlug: 'balkes-classic', sizeMode: 'adult' },
      { name: 'Balkes Varsity Kolej Mont', price: 2550, discountPrice: 2190, collectionSlug: 'balkes-kislik', sizeMode: 'adult' },
      { name: 'Mysia Özel Baskılı Kolej Mont', price: 2690, collectionSlug: 'mysia-serisi', sizeMode: 'adult' },
      { name: 'Assuwa Premium Kolej Mont', price: 2790, collectionSlug: 'assuwa-serisi', sizeMode: 'adult' }
    ]
  },
  {
    categorySlug: 'softshell-mont',
    parentCategorySlug: 'kislik',
    prefix: 'SFT',
    items: [
      { name: 'Siyah Softshell Taraftar Mont', price: 2290, discountPrice: 1945, collectionSlug: 'balkes-kislik', sizeMode: 'adult', featuredGroups: ['kislik'] },
      { name: 'Kırmızı Fermuarlı Softshell Mont', price: 2350, collectionSlug: 'balkes-kislik', sizeMode: 'adult' },
      { name: 'Kapüşonlu Teknik Softshell Mont', price: 2490, collectionSlug: 'mysia-serisi', sizeMode: 'adult' },
      { name: 'Assuwa Rüzgar Geçirmez Softshell', price: 2550, discountPrice: 2150, collectionSlug: 'assuwa-serisi', sizeMode: 'adult' },
      { name: 'Antrasit Armalı Softshell Mont', price: 2250, collectionSlug: 'balkes-classic', sizeMode: 'adult' },
      { name: 'Kamp Serisi Softshell Mont', price: 2390, collectionSlug: 'balkes-kislik', sizeMode: 'adult' }
    ]
  },
  {
    categorySlug: 'polar',
    parentCategorySlug: 'kislik',
    prefix: 'PLR',
    items: [
      { name: 'Tam Fermuarlı Kırmızı Polar', price: 980, collectionSlug: 'balkes-kislik', sizeMode: 'adult', featuredGroups: ['kislik'] },
      { name: 'Siyah Dik Yaka Nakışlı Polar', price: 950, discountPrice: 790, collectionSlug: 'balkes-classic', sizeMode: 'adult' },
      { name: '1966 Şerit Detaylı Polar', price: 1050, collectionSlug: '1966-nostalji', sizeMode: 'adult' },
      { name: 'Yarım Fermuarlı Polar Antrasit', price: 920, collectionSlug: 'balkes-kislik', sizeMode: 'adult' },
      { name: 'Mysia Outdoor Polar Ceket', price: 1120, collectionSlug: 'mysia-serisi', sizeMode: 'adult' },
      { name: 'Assuwa Kalın Dokulu Polar', price: 1150, discountPrice: 975, collectionSlug: 'assuwa-serisi', sizeMode: 'adult' }
    ]
  },
  {
    categorySlug: 'yagmurluk',
    parentCategorySlug: 'kislik',
    prefix: 'YGM',
    items: [
      { name: 'Maç Günü Hafif Yağmurluk Kırmızı', price: 1190, collectionSlug: 'balkes-kislik', sizeMode: 'adult' },
      { name: 'Su İtici Siyah Yağmurluk', price: 1250, discountPrice: 1050, collectionSlug: 'balkes-classic', sizeMode: 'adult' },
      { name: 'Rüzgarlık Kesim Kamp Yağmurluğu', price: 1390, collectionSlug: 'mysia-serisi', sizeMode: 'adult' },
      { name: 'Assuwa Fermuarlı Yağmurluk', price: 1420, collectionSlug: 'assuwa-serisi', sizeMode: 'adult' },
      { name: 'Katlanabilir Cepli Yağmurluk', price: 1090, collectionSlug: 'balkes-kislik', sizeMode: 'adult' },
      { name: 'Reflektör Şeritli Tribün Yağmurluğu', price: 1350, discountPrice: 1140, collectionSlug: 'balkes-kislik', sizeMode: 'adult' }
    ]
  },
  {
    categorySlug: 'bebek-cocuk',
    parentCategorySlug: null,
    prefix: 'CCK',
    items: [
      { name: 'Bebek Çubuklu Body Seti', price: 590, collectionSlug: 'cocuk-akademi', sizeMode: 'kids', isNew: true },
      { name: 'Minik Taraftar Zıbın Takımı', price: 650, discountPrice: 540, collectionSlug: 'cocuk-akademi', sizeMode: 'kids' },
      { name: 'Çocuk Kırmızı Eşofman Takımı', price: 1190, collectionSlug: 'cocuk-akademi', sizeMode: 'kids' },
      { name: 'Çocuk Kapüşonlu Sweatshirt', price: 890, collectionSlug: 'cocuk-akademi', sizeMode: 'kids' },
      { name: 'Çocuk Armalı Tişört Beyaz', price: 450, collectionSlug: 'cocuk-akademi', sizeMode: 'kids' },
      { name: 'Çocuk 1966 Baskılı Tişört Kırmızı', price: 480, discountPrice: 390, collectionSlug: '1966-nostalji', sizeMode: 'kids' },
      { name: 'Çocuk Polar Ceket Siyah', price: 790, collectionSlug: 'cocuk-akademi', sizeMode: 'kids' },
      { name: 'Çocuk Atkı Bere Seti', price: 390, collectionSlug: 'taraftar-aksesuar', sizeMode: 'standard' }
    ]
  },
  {
    categorySlug: 'tisort',
    parentCategorySlug: null,
    prefix: 'TSR',
    items: [
      { name: 'Klasik Armalı Pamuklu Tişört Kırmızı', price: 550, collectionSlug: 'balkes-classic', sizeMode: 'adult' },
      { name: 'Klasik Armalı Pamuklu Tişört Beyaz', price: 550, discountPrice: 460, collectionSlug: 'balkes-classic', sizeMode: 'adult' },
      { name: '1966 Kuruluş Baskılı Tişört Siyah', price: 590, collectionSlug: '1966-nostalji', sizeMode: 'adult', isNew: true },
      { name: 'Mysia Polo Yaka Tişört', price: 790, collectionSlug: 'mysia-serisi', sizeMode: 'adult' },
      { name: 'Assuwa Polo Yaka Tişört Siyah', price: 790, discountPrice: 670, collectionSlug: 'assuwa-serisi', sizeMode: 'adult' },
      { name: 'Balkes Oversize Günlük Tişört', price: 620, collectionSlug: 'balkes-classic', sizeMode: 'adult' },
      { name: 'Tribün Tipografi Tişört Kırmızı', price: 560, collectionSlug: 'balkes-classic', sizeMode: 'adult' },
      { name: '10 Numara Şehir Tişörtü Beyaz', price: 580, collectionSlug: '1966-nostalji', sizeMode: 'adult' }
    ]
  },
  {
    categorySlug: 'atki-bere-eldiven',
    parentCategorySlug: null,
    prefix: 'ATK',
    items: [
      { name: '60. Yıl Şal Atkı', price: 250, collectionSlug: '1966-nostalji', sizeMode: 'standard', isNew: true, featuredGroups: ['atki'] },
      { name: 'Çizgili Şal Atkı', price: 250, collectionSlug: 'taraftar-aksesuar', sizeMode: 'standard', featuredGroups: ['atki'] },
      { name: 'Siyah Bere', price: 150, collectionSlug: 'taraftar-aksesuar', sizeMode: 'standard', featuredGroups: ['atki'] },
      { name: 'Siyah Boyunluk', price: 150, collectionSlug: 'taraftar-aksesuar', sizeMode: 'standard', featuredGroups: ['atki'] },
      { name: 'Eldiven', price: 200, collectionSlug: 'taraftar-aksesuar', sizeMode: 'standard', featuredGroups: ['atki'] },
      { name: 'Balkes Polar Atkı', price: 300, discountPrice: 255, collectionSlug: 'taraftar-aksesuar', sizeMode: 'standard', featuredGroups: ['atki'] },
      { name: 'Desenli Polar Atkı', price: 300, collectionSlug: 'taraftar-aksesuar', sizeMode: 'standard', featuredGroups: ['atki'] },
      { name: 'Çizgili Balıkesirspor Polar Atkı', price: 300, collectionSlug: 'taraftar-aksesuar', sizeMode: 'standard', featuredGroups: ['atki'] },
      { name: 'Damalı Polar Atkı', price: 300, discountPrice: 255, collectionSlug: 'taraftar-aksesuar', sizeMode: 'standard', featuredGroups: ['atki'] },
      { name: 'Damalı Dokuma Atkı', price: 300, collectionSlug: '1966-nostalji', sizeMode: 'standard', featuredGroups: ['atki'] }
    ]
  },
  {
    categorySlug: 'anahtarliklar',
    parentCategorySlug: 'promosyon-hediyelik',
    prefix: 'ANH',
    items: [
      { name: 'Metal Arma Anahtarlık', price: 140, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: 'Deri Şeritli Balıkesirspor Anahtarlık', price: 160, discountPrice: 135, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: '1966 Forma Figürlü Anahtarlık', price: 120, collectionSlug: '1966-nostalji', sizeMode: 'standard' },
      { name: 'Silikon Logo Anahtarlık Kırmızı', price: 95, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: 'Dönen Armalı Krom Anahtarlık', price: 180, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: 'Açacaklı Taraftar Anahtarlık', price: 130, collectionSlug: 'taraftar-aksesuar', sizeMode: 'standard' }
    ]
  },
  {
    categorySlug: 'hediyelik',
    parentCategorySlug: 'promosyon-hediyelik',
    prefix: 'HDY',
    items: [
      { name: 'Taraftar Özel Hediye Kutusu', price: 650, discountPrice: 550, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard', isNew: true },
      { name: '1966 Masaüstü Bayrak Seti', price: 320, collectionSlug: '1966-nostalji', sizeMode: 'standard' },
      { name: 'Araba Dikiz Aynası Arma Süsü', price: 190, collectionSlug: 'taraftar-aksesuar', sizeMode: 'standard' },
      { name: 'Lisanslı Rozet Seti (3lü)', price: 210, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: 'Kırmızı-Beyaz Duvar Flaması', price: 280, discountPrice: 235, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: 'Koleksiyon Çerçeveli Mini Forma', price: 420, collectionSlug: 'mysia-serisi', sizeMode: 'standard' }
    ]
  },
  {
    categorySlug: 'cakmaklar',
    parentCategorySlug: 'promosyon-hediyelik',
    prefix: 'CKM',
    items: [
      { name: 'Mat Siyah Lazer İşlemeli Çakmak', price: 260, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: 'Kırmızı Metal Armalı Çakmak', price: 250, discountPrice: 210, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: '1966 Hatıra Metal Çakmak', price: 290, collectionSlug: '1966-nostalji', sizeMode: 'standard' },
      { name: 'Krom Kaplama Klasik Çakmak', price: 240, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: 'Kutulu Hediye Çakmak Seti', price: 350, discountPrice: 295, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: 'Çizgili Desenli Koleksiyon Çakmak', price: 270, collectionSlug: 'assuwa-serisi', sizeMode: 'standard' }
    ]
  },
  {
    categorySlug: 'kalemler',
    parentCategorySlug: 'promosyon-hediyelik',
    prefix: 'KLM',
    items: [
      { name: 'Metal Tükenmez Kalem Siyah', price: 150, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: 'Kırmızı Kutulu Roller Kalem', price: 220, discountPrice: 185, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: '1966 İmzalı Ofis Kalem Seti', price: 310, collectionSlug: '1966-nostalji', sizeMode: 'standard' },
      { name: 'Mat Dokulu Dokunmatik Uçlu Kalem', price: 170, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: 'Ahşap Kutulu Özel Seri Kalem', price: 340, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: 'Günlük Okul Kalem Seti (3lü)', price: 130, collectionSlug: 'cocuk-akademi', sizeMode: 'standard' }
    ]
  },
  {
    categorySlug: 'kupa-bardak',
    parentCategorySlug: null,
    prefix: 'KUP',
    items: [
      { name: 'Klasik Armalı Porselen Kupa', price: 240, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: '1966 Çubuklu Seramik Kupa', price: 260, discountPrice: 220, collectionSlug: '1966-nostalji', sizeMode: 'standard', isNew: true },
      { name: 'Sihirli Isı Duyarlı Taraftar Kupa', price: 320, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: 'Siyah Mat Kulplu Kupa Bardak', price: 250, collectionSlug: 'balkes-classic', sizeMode: 'standard' },
      { name: 'Çelik Seyahat Termos Kupa', price: 540, discountPrice: 460, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' },
      { name: 'Kırmızı-Beyaz Şeritli Espresso Kupa', price: 210, collectionSlug: 'lisansli-hediyelik', sizeMode: 'standard' }
    ]
  }
]

function buildVariants(sku: string, sizeMode: SeedItem['sizeMode'], seedIndex: number): ProductVariant[] {
  const sizes: ProductSize[] =
    sizeMode === 'adult'
      ? ['XS', 'S', 'M', 'L', 'XL', 'XXL']
      : sizeMode === 'kids'
        ? ['4-5 Yaş', '6-7 Yaş', '8-9 Yaş', '10-11 Yaş', '12-13 Yaş']
        : ['Standart']

  return sizes.map((size, idx) => {
    const outOfStockDemo = seedIndex % 17 === 0 && idx === 0
    const stock = outOfStockDemo ? 0 : 4 + ((seedIndex * 3 + idx * 5) % 18)
    return {
      sku: `${sku}-${slugify(size).toUpperCase()}`,
      size,
      stock
    }
  })
}

function generateProducts(): Product[] {
  const products: Product[] = []
  let currentId = 1
  const baseDate = new Date('2026-12-20T10:00:00Z').getTime()

  for (const group of seeds) {
    group.items.forEach((item, indexInGroup) => {
      const id = currentId++
      const sku = `BKS-${group.prefix}-${String(indexInGroup + 1).padStart(3, '0')}`
      const slug = `${slugify(item.name)}-${id}`
      const discountPrice = item.discountPrice ?? null
      const discountRate =
        discountPrice !== null ? Math.round(((item.price - discountPrice) / item.price) * 100) : 0
      const variants = buildVariants(sku, item.sizeMode, id)
      const inStock = variants.some((v) => v.stock > 0)
      const createdAt = new Date(baseDate - id * 86_400_000).toISOString().slice(0, 10)
      const rating = Number((4.1 + ((id * 7) % 9) * 0.1).toFixed(1))
      const reviewCount = 3 + ((id * 11) % 42)
      const featuredGroups = item.featuredGroups ?? []
      const placeholderPath = `/images/placeholders/${group.categorySlug}.svg`

      products.push({
        id,
        sku,
        slug,
        name: item.name,
        shortDescription: `Balıkesirspor lisanslı ${item.name} — yüksek kalite ve rahat kullanım.`,
        description: `${item.name}, Balıkesirspor taraftarları için özel olarak hazırlanmış lisanslı bir üründür. Günlük kullanımda ve maç günlerinde kulüp renklerini gururla taşımanız için özenli işçilik ve dayanıklı malzeme ile üretilmiştir.`,
        categorySlug: group.categorySlug,
        parentCategorySlug: group.parentCategorySlug,
        collectionSlug: item.collectionSlug,
        price: item.price,
        discountPrice,
        discountRate,
        currency: 'TRY',
        images: [placeholderPath],
        variants,
        rating,
        reviewCount,
        inStock,
        isNew: item.isNew ?? false,
        isFeatured: featuredGroups.length > 0,
        featuredGroups,
        tags: [group.categorySlug, item.collectionSlug, ...(discountRate > 0 ? ['indirim'] : [])],
        createdAt
      })
    })
  }

  return products
}

function generatePlaceholders(): void {
  const palette: ReadonlyArray<[string, string]> = [
    ['#d71920', '#7a0b10'],
    ['#18181b', '#3f3f46'],
    ['#b91c1c', '#111827'],
    ['#991b1b', '#450a0a']
  ]

  categories.forEach((cat, idx) => {
    const colors = palette[idx % palette.length] ?? ['#d71920', '#7a0b10']
    createPlaceholderSvg(
      `${cat.slug}.svg`,
      cat.name.slice(0, 22),
      'Balıkesirspor Store Örnek Görsel',
      colors[0],
      colors[1]
    )
  })

  banners.forEach((banner, idx) => {
    const colors = palette[idx % palette.length] ?? ['#d71920', '#18181b']
    createPlaceholderSvg(
      `banner-${banner.id}.svg`,
      banner.title,
      banner.subtitle.slice(0, 48),
      colors[0],
      colors[1],
      1280,
      500
    )
  })

  campaigns.forEach((campaign, idx) => {
    const colors = palette[(idx + 1) % palette.length] ?? ['#991b1b', '#111827']
    createPlaceholderSvg(
      `campaign-${campaign.id}.svg`,
      campaign.title,
      campaign.discountLabel,
      colors[0],
      colors[1],
      1200,
      460
    )
  })
}

function run(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  fs.mkdirSync(PLACEHOLDER_DIR, { recursive: true })

  const products = generateProducts()
  generatePlaceholders()

  writeJson('categories.json', categories)
  writeJson('collections.json', collections)
  writeJson('campaigns.json', campaigns)
  writeJson('banners.json', banners)
  writeJson('products.json', products)

  console.log(`Kategoriler: ${categories.length} (16 yaprak + 2 üst)`)
  console.log(`Seriler/Koleksiyonlar: ${collections.length}`)
  console.log(`Kampanyalar: ${campaigns.length}`)
  console.log(`Bannerlar: ${banners.length}`)
  console.log(`Ürünler: ${products.length}`)
  console.log('Yerel SVG yer tutucular oluşturuldu: public/images/placeholders/')
}

run()
