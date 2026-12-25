import fs from 'node:fs'
import path from 'node:path'
import cors from 'cors'
import express, { type NextFunction, type Request, type Response } from 'express'
import type {
  ApiResponse,
  Banner,
  Campaign,
  Category,
  CategoryTreeNode,
  Collection,
  PaginatedResponse,
  PaginationMeta,
  Product,
  ProductFeaturedGroup,
  ProductSize,
  ProductSortOption,
  SearchSuggestion
} from '../../types/catalog'

const PORT = Number(process.env.API_PORT) || 3001
const DATA_DIR = path.join(process.cwd(), 'server-api', 'data')

function loadJson<T>(filename: string): T {
  const filePath = path.join(DATA_DIR, filename)
  const raw = fs.readFileSync(filePath, 'utf-8')
  return JSON.parse(raw) as T
}

const categories = loadJson<Category[]>('categories.json')
const collections = loadJson<Collection[]>('collections.json')
const campaigns = loadJson<Campaign[]>('campaigns.json')
const banners = loadJson<Banner[]>('banners.json')
const products = loadJson<Product[]>('products.json')

const VALID_SIZES = new Set<string>([
  'XS',
  'S',
  'M',
  'L',
  'XL',
  'XXL',
  '2XL',
  '3XL',
  '4XL',
  '5XL',
  '116',
  '128',
  '140',
  '152',
  '164',
  '4-5 Yaş',
  '6-7 Yaş',
  '8-9 Yaş',
  '10-11 Yaş',
  '12-13 Yaş',
  'Standart'
])

const VALID_SORTS = new Set<string>(['newest', 'price_asc', 'price_desc', 'popular'])
const VALID_FEATURED_GROUPS = new Set<string>(['formalar', 'atki', 'kislik'])

function isValidSize(value: string): value is ProductSize {
  return VALID_SIZES.has(value)
}

function isValidSort(value: string): value is ProductSortOption {
  return VALID_SORTS.has(value)
}

function isValidFeaturedGroup(value: string): value is ProductFeaturedGroup {
  return VALID_FEATURED_GROUPS.has(value)
}

function getParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? ''
  }
  return value ?? ''
}

function getQueryString(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim()
    return trimmed.length > 0 ? trimmed : undefined
  }
  if (Array.isArray(value) && typeof value[0] === 'string') {
    const trimmed = value[0].trim()
    return trimmed.length > 0 ? trimmed : undefined
  }
  return undefined
}

function parseOptionalNumber(
  value: unknown
): { ok: true; value: number | undefined } | { ok: false } {
  const str = getQueryString(value)
  if (!str) {
    return { ok: true, value: undefined }
  }
  const num = Number(str)
  if (!Number.isFinite(num) || num < 0) {
    return { ok: false }
  }
  return { ok: true, value: num }
}

function parseOptionalBoolean(value: unknown): boolean | undefined {
  const str = getQueryString(value)?.toLowerCase()
  if (str === 'true' || str === '1') {
    return true
  }
  if (str === 'false' || str === '0') {
    return false
  }
  return undefined
}

function parsePagination(query: Request['query']):
  | { ok: true; page: number; limit: number }
  | { ok: false; message: string } {
  const pageRaw = getQueryString(query.page)
  const limitRaw = getQueryString(query.limit)

  const page = pageRaw ? Number(pageRaw) : 1
  const limit = limitRaw ? Number(limitRaw) : 12

  if (!Number.isInteger(page) || page < 1) {
    return { ok: false, message: 'Geçersiz page parametresi. 1 veya üzeri tam sayı olmalıdır.' }
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return { ok: false, message: 'Geçersiz limit parametresi. 1-100 arası tam sayı olmalıdır.' }
  }

  return { ok: true, page, limit }
}

function normalizeForSearch(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
}

function getEffectivePrice(product: Product): number {
  return product.discountPrice ?? product.price
}

function matchesSearch(product: Product, rawQuery: string): boolean {
  const needle = normalizeForSearch(rawQuery)
  const haystack = normalizeForSearch(
    [
      product.name,
      product.sku,
      product.shortDescription,
      product.categorySlug,
      product.collectionSlug,
      product.tags.join(' ')
    ].join(' ')
  )
  return haystack.includes(needle)
}

function paginateItems<T>(
  items: T[],
  page: number,
  limit: number
): { items: T[]; pagination: PaginationMeta } {
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * limit
  return {
    items: items.slice(start, start + limit),
    pagination: {
      page: safePage,
      limit,
      total,
      totalPages
    }
  }
}

function applyFilterSortPaginate(
  source: Product[],
  query: Request['query']
):
  | { ok: true; data: Product[]; pagination: PaginationMeta }
  | { ok: false; message: string } {
  const paginationResult = parsePagination(query)
  if (!paginationResult.ok) {
    return paginationResult
  }

  const category = getQueryString(query.category)
  const collection = getQueryString(query.collection)
  const q = getQueryString(query.q)
  const sizeRaw = getQueryString(query.size)
  const sortRaw = getQueryString(query.sort) ?? 'newest'
  const discount = parseOptionalBoolean(query.discount)
  const inStock = parseOptionalBoolean(query.inStock)

  const minPriceResult = parseOptionalNumber(query.minPrice)
  if (!minPriceResult.ok) {
    return { ok: false, message: 'Geçersiz minPrice parametresi.' }
  }
  const maxPriceResult = parseOptionalNumber(query.maxPrice)
  if (!maxPriceResult.ok) {
    return { ok: false, message: 'Geçersiz maxPrice parametresi.' }
  }
  if (
    minPriceResult.value !== undefined &&
    maxPriceResult.value !== undefined &&
    minPriceResult.value > maxPriceResult.value
  ) {
    return { ok: false, message: 'minPrice değeri maxPrice değerinden büyük olamaz.' }
  }

  if (sizeRaw && !isValidSize(sizeRaw)) {
    return { ok: false, message: `Geçersiz beden (size) parametresi: ${sizeRaw}` }
  }
  if (!isValidSort(sortRaw)) {
    return { ok: false, message: `Geçersiz sıralama (sort) parametresi: ${sortRaw}` }
  }

  let filtered = source.slice()

  if (category) {
    filtered = filtered.filter(
      (p) => p.categorySlug === category || p.parentCategorySlug === category
    )
  }
  if (collection) {
    filtered = filtered.filter((p) => p.collectionSlug === collection)
  }
  if (q) {
    filtered = filtered.filter((p) => matchesSearch(p, q))
  }
  if (minPriceResult.value !== undefined) {
    const min = minPriceResult.value
    filtered = filtered.filter((p) => getEffectivePrice(p) >= min)
  }
  if (maxPriceResult.value !== undefined) {
    const max = maxPriceResult.value
    filtered = filtered.filter((p) => getEffectivePrice(p) <= max)
  }
  if (discount === true) {
    filtered = filtered.filter((p) => p.discountRate > 0)
  } else if (discount === false) {
    filtered = filtered.filter((p) => p.discountRate === 0)
  }
  if (inStock === true) {
    filtered = filtered.filter((p) => p.inStock)
  } else if (inStock === false) {
    filtered = filtered.filter((p) => !p.inStock)
  }
  if (sizeRaw) {
    filtered = filtered.filter((p) =>
      p.variants.some((v) => v.size === sizeRaw && (inStock === true ? v.stock > 0 : true))
    )
  }

  filtered.sort((a, b) => {
    switch (sortRaw) {
      case 'price_asc':
        return getEffectivePrice(a) - getEffectivePrice(b)
      case 'price_desc':
        return getEffectivePrice(b) - getEffectivePrice(a)
      case 'popular':
        return b.reviewCount * b.rating - a.reviewCount * a.rating
      case 'newest':
      default:
        return b.createdAt.localeCompare(a.createdAt) || b.id - a.id
    }
  })

  const paginated = paginateItems(filtered, paginationResult.page, paginationResult.limit)
  return {
    ok: true,
    data: paginated.items,
    pagination: paginated.pagination
  }
}

function buildCategoryTree(): CategoryTreeNode[] {
  const roots = categories
    .filter((c) => c.parentSlug === null)
    .sort((a, b) => a.order - b.order)

  return roots.map((root) => ({
    ...root,
    children: categories
      .filter((child) => child.parentSlug === root.slug)
      .sort((a, b) => a.order - b.order)
  }))
}

interface CategoryDetailData {
  category: Category
  parent: Category | null
  children: Category[]
  products: Product[]
  pagination: PaginationMeta
}

interface CollectionDetailData {
  collection: Collection
  products: Product[]
  pagination: PaginationMeta
}

interface CampaignDetailData {
  campaign: Campaign
  products: Product[]
  pagination: PaginationMeta
}

const app = express()

const allowedOrigins = new Set<string>([
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  ...(process.env.CORS_ORIGIN ? [process.env.CORS_ORIGIN] : [])
])

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true)
        return
      }
      callback(null, false)
    }
  })
)
app.use(express.json())

// 1. Sağlık kontrolü
app.get('/api/health', (_req: Request, res: Response) => {
  const payload: ApiResponse<{ status: string; productCount: number; timestamp: string }> = {
    success: true,
    data: {
      status: 'ok',
      productCount: products.length,
      timestamp: new Date().toISOString()
    }
  }
  res.json(payload)
})

// 2. Ürün listesi (filtre + sıralama + sayfalama)
app.get('/api/products', (req: Request, res: Response) => {
  const result = applyFilterSortPaginate(products, req.query)
  if (!result.ok) {
    res.status(400).json({ success: false, message: result.message })
    return
  }
  const payload: PaginatedResponse<Product> = {
    success: true,
    data: result.data,
    pagination: result.pagination
  }
  res.json(payload)
})

// 3. Vitrin / öne çıkan ürünler (:slug rotasından önce gelmeli)
app.get('/api/products/featured', (req: Request, res: Response) => {
  const typeRaw = getQueryString(req.query.type)
  let featured = products.filter((p) => p.isFeatured)

  if (typeRaw) {
    if (!isValidFeaturedGroup(typeRaw)) {
      res.status(400).json({
        success: false,
        message: 'Geçersiz vitrin tipi. Kullanılabilir değerler: formalar, atki, kislik.'
      })
      return
    }
    const group: ProductFeaturedGroup = typeRaw
    featured = products.filter((p) => p.featuredGroups.includes(group))
  }

  const payload: ApiResponse<Product[]> = {
    success: true,
    data: featured
  }
  res.json(payload)
})

// 4. Benzer ürünler
app.get('/api/products/:id/related', (req: Request, res: Response) => {
  const rawId = getParam(req.params.id)
  if (!/^\d+$/.test(rawId)) {
    res.status(400).json({ success: false, message: 'Geçersiz ürün ID değeri.' })
    return
  }

  const productId = Number(rawId)
  const target = products.find((p) => p.id === productId)
  if (!target) {
    res.status(404).json({ success: false, message: 'Ürün bulunamadı.' })
    return
  }

  const sameCategory = products.filter(
    (p) => p.id !== target.id && p.categorySlug === target.categorySlug
  )
  const sameCollection = products.filter(
    (p) =>
      p.id !== target.id &&
      p.categorySlug !== target.categorySlug &&
      (p.collectionSlug === target.collectionSlug ||
        (target.parentCategorySlug !== null && p.parentCategorySlug === target.parentCategorySlug))
  )

  const related = [...sameCategory, ...sameCollection].slice(0, 8)
  const payload: ApiResponse<Product[]> = {
    success: true,
    data: related
  }
  res.json(payload)
})

// 5. Ürün detayı (slug ile)
app.get('/api/products/:slug', (req: Request, res: Response) => {
  const slug = getParam(req.params.slug)
  const product = products.find((p) => p.slug === slug)
  if (!product) {
    res.status(404).json({ success: false, message: 'Ürün bulunamadı.' })
    return
  }
  const payload: ApiResponse<Product> = {
    success: true,
    data: product
  }
  res.json(payload)
})

// 6. Hiyerarşik kategori ağacı
app.get('/api/categories', (_req: Request, res: Response) => {
  const payload: ApiResponse<CategoryTreeNode[]> = {
    success: true,
    data: buildCategoryTree()
  }
  res.json(payload)
})

// 7. Kategori detayı ve ürünleri (filtre + sıralama + sayfalama)
app.get('/api/categories/:slug', (req: Request, res: Response) => {
  const slug = getParam(req.params.slug)
  const category = categories.find((c) => c.slug === slug)
  if (!category) {
    res.status(404).json({ success: false, message: 'Kategori bulunamadı.' })
    return
  }

  const categoryProducts = products.filter(
    (p) => p.categorySlug === slug || p.parentCategorySlug === slug
  )
  const result = applyFilterSortPaginate(categoryProducts, req.query)
  if (!result.ok) {
    res.status(400).json({ success: false, message: result.message })
    return
  }

  const parent = category.parentSlug
    ? categories.find((c) => c.slug === category.parentSlug) ?? null
    : null
  const children = categories
    .filter((c) => c.parentSlug === category.slug)
    .sort((a, b) => a.order - b.order)

  const payload: ApiResponse<CategoryDetailData> = {
    success: true,
    data: {
      category,
      parent,
      children,
      products: result.data,
      pagination: result.pagination
    }
  }
  res.json(payload)
})

// 8. Koleksiyon / seri listesi
app.get('/api/collections', (_req: Request, res: Response) => {
  const payload: ApiResponse<Collection[]> = {
    success: true,
    data: collections.slice().sort((a, b) => a.order - b.order)
  }
  res.json(payload)
})

// 9. Koleksiyon detayı ve ürünleri
app.get('/api/collections/:slug', (req: Request, res: Response) => {
  const slug = getParam(req.params.slug)
  const collection = collections.find((c) => c.slug === slug)
  if (!collection) {
    res.status(404).json({ success: false, message: 'Koleksiyon bulunamadı.' })
    return
  }

  const collectionProducts = products.filter((p) => p.collectionSlug === slug)
  const result = applyFilterSortPaginate(collectionProducts, req.query)
  if (!result.ok) {
    res.status(400).json({ success: false, message: result.message })
    return
  }

  const payload: ApiResponse<CollectionDetailData> = {
    success: true,
    data: {
      collection,
      products: result.data,
      pagination: result.pagination
    }
  }
  res.json(payload)
})

// 10. Kampanya listesi
app.get('/api/campaigns', (_req: Request, res: Response) => {
  const payload: ApiResponse<Campaign[]> = {
    success: true,
    data: campaigns.filter((c) => c.isActive)
  }
  res.json(payload)
})

// 11. Kampanya detayı ve dahil ürünler
app.get('/api/campaigns/:slug', (req: Request, res: Response) => {
  const slug = getParam(req.params.slug)
  const campaign = campaigns.find((c) => c.slug === slug)
  if (!campaign) {
    res.status(404).json({ success: false, message: 'Kampanya bulunamadı.' })
    return
  }

  const matching = products.filter((p) => {
    if (campaign.targetCollectionSlug && p.collectionSlug !== campaign.targetCollectionSlug) {
      return false
    }
    if (
      campaign.targetCategorySlug &&
      p.categorySlug !== campaign.targetCategorySlug &&
      p.parentCategorySlug !== campaign.targetCategorySlug
    ) {
      return false
    }
    if (campaign.minDiscountRate !== null && p.discountRate < campaign.minDiscountRate) {
      return false
    }
    return true
  })

  const result = applyFilterSortPaginate(matching, req.query)
  if (!result.ok) {
    res.status(400).json({ success: false, message: result.message })
    return
  }

  const payload: ApiResponse<CampaignDetailData> = {
    success: true,
    data: {
      campaign,
      products: result.data,
      pagination: result.pagination
    }
  }
  res.json(payload)
})

// 12. Bannerlar
app.get('/api/banners', (req: Request, res: Response) => {
  const position = getQueryString(req.query.position)
  const active = banners
    .filter((b) => b.isActive && (!position || b.position === position))
    .sort((a, b) => a.order - b.order)

  const payload: ApiResponse<Banner[]> = {
    success: true,
    data: active
  }
  res.json(payload)
})

// 13. Canlı arama önerileri
app.get('/api/search/suggestions', (req: Request, res: Response) => {
  const q = getQueryString(req.query.q)
  if (!q || q.length < 2) {
    const empty: ApiResponse<SearchSuggestion[]> = { success: true, data: [] }
    res.json(empty)
    return
  }

  const suggestions: SearchSuggestion[] = products
    .filter((p) => matchesSearch(p, q))
    .slice(0, 6)
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      categorySlug: p.categorySlug,
      price: p.price,
      discountPrice: p.discountPrice,
      image: p.images[0] ?? '/images/placeholders/formalar.svg'
    }))

  const payload: ApiResponse<SearchSuggestion[]> = {
    success: true,
    data: suggestions
  }
  res.json(payload)
})

// 14. Arama sonuçları (filtre + sıralama + sayfalama)
app.get('/api/search', (req: Request, res: Response) => {
  const q = getQueryString(req.query.q)
  if (!q) {
    const empty: PaginatedResponse<Product> = {
      success: true,
      data: [],
      pagination: { page: 1, limit: 12, total: 0, totalPages: 1 }
    }
    res.json(empty)
    return
  }

  const result = applyFilterSortPaginate(products, req.query)
  if (!result.ok) {
    res.status(400).json({ success: false, message: result.message })
    return
  }

  const payload: PaginatedResponse<Product> = {
    success: true,
    data: result.data,
    pagination: result.pagination
  }
  res.json(payload)
})

// Bilinmeyen uç için 404
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'İstenen API ucu bulunamadı.'
  })
})

// Genel hata yakalayıcı
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[API ERROR]', err.message)
  res.status(500).json({
    success: false,
    message: 'Sunucu hatası oluştu.'
  })
})

app.listen(PORT, () => {
  console.log(`Balıkesirspor Store API hazır: http://localhost:${PORT}/api`)
  console.log(`Yüklü ürün sayısı: ${products.length}`)
})
