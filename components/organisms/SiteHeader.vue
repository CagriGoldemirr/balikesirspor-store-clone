<script setup lang="ts">
const { showNavBar: showScrollNavBar } = useScrollNav()
watch(showScrollNavBar, (visible) => {
  if (visible) return
  if (typeof isCategoryMenuOpen !== 'undefined') isCategoryMenuOpen.value = false
  if (typeof isSafeShoppingMenuOpen !== 'undefined') isSafeShoppingMenuOpen.value = false
  if (typeof userMenuOpen !== 'undefined') userMenuOpen.value = false
})
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { API_BASE_URL } from '~/composables/useApi'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'
import type { ApiResponse, CategoryTreeNode, SearchSuggestion } from '~/types/catalog'
import { formatPrice } from '~/utils/format'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()
const favoritesStore = useFavoritesStore()

const { data: categoriesResponse } = await useFetch<ApiResponse<CategoryTreeNode[]>>(
  `${API_BASE_URL}/categories`,
  {
    key: 'site-header-categories',
    default: () => ({ success: true, data: [] })
  }
)

const categories = computed<CategoryTreeNode[]>(() => categoriesResponse.value?.data ?? [])
const isHome = computed(() => route.path === '/')

const searchQuery = ref('')
const suggestions = ref<SearchSuggestion[]>([])
const suggestionsLoading = ref(false)
const suggestionsOpen = ref(false)

const categoriesDropdownOpen = ref(false)
const safeShoppingOpen = ref(false)
const userMenuOpen = ref(false)

let searchTimer: ReturnType<typeof setTimeout> | null = null

const safeShoppingLinks = [
  { label: 'Aydınlatma Metni', to: '/aydinlatma-metni' },
  { label: 'Gizlilik Politikası', to: '/gizlilik-politikasi' },
  { label: 'Rıza Metni', to: '/riza-metni' },
  { label: 'Satış Sözleşmesi', to: '/satis-sozlesmesi' },
  { label: 'Teslimat ve İade', to: '/teslimat-ve-iade' },
  { label: 'Üyelik Sözleşmesi', to: '/uyelik-sozlesmesi' }
].sort((a, b) => a.label.localeCompare(b.label, 'tr-TR'))

async function fetchSuggestions(query: string): Promise<void> {
  if (query.length < 2) {
    suggestions.value = []
    suggestionsLoading.value = false
    return
  }
  suggestionsLoading.value = true
  try {
    const response = await $fetch<ApiResponse<SearchSuggestion[]>>(
      `${API_BASE_URL}/search/suggestions`,
      { query: { q: query } }
    )
    suggestions.value = response.data
  } catch {
    suggestions.value = []
  } finally {
    suggestionsLoading.value = false
  }
}

watch(searchQuery, (value) => {
  if (searchTimer) {
    clearTimeout(searchTimer)
  }
  const trimmed = value.trim()
  if (trimmed.length < 2) {
    suggestions.value = []
    suggestionsLoading.value = false
    return
  }
  searchTimer = setTimeout(() => {
    void fetchSuggestions(trimmed)
  }, 250)
})

watch(
  () => route.fullPath,
  () => {
    categoriesDropdownOpen.value = false
    safeShoppingOpen.value = false
    userMenuOpen.value = false
    suggestionsOpen.value = false
  }
)

onMounted(() => {
  cartStore.hydrate()
  favoritesStore.hydrate()
})

onBeforeUnmount(() => {
  if (searchTimer) {
    clearTimeout(searchTimer)
  }
})

function handleSearchSubmit(query: string): void {
  suggestionsOpen.value = false
  if (!query) {
    return
  }
  void router.push({ path: '/arama', query: { q: query } })
}

function handleSearchBlur(): void {
  suggestionsOpen.value = false
}

function toggleCategoriesMenu(): void {
  if (isHome.value) {
    return
  }
  categoriesDropdownOpen.value = !categoriesDropdownOpen.value
  safeShoppingOpen.value = false
  userMenuOpen.value = false
}

function toggleUserMenu(): void {
  userMenuOpen.value = !userMenuOpen.value
  safeShoppingOpen.value = false
}

function toggleSafeShopping(): void {
  safeShoppingOpen.value = !safeShoppingOpen.value
  userMenuOpen.value = false
}
</script>

<template>
  <header class="w-full bg-[var(--color-surface-header)]">
    <!-- Üst satır: Logo / Arama / Müşteri Temsilcisi -->
    <div class="site-container flex h-[76px] items-center justify-between gap-4">
      <div class="flex h-full shrink-0 items-center justify-start sm:w-[195px] sm:justify-center md:w-[210px] lg:w-[220px]">
        <NuxtLink
          to="/"
          aria-label="Balıkesirspor Store Ana Sayfa"
          class="flex h-full w-[64px] items-center justify-center bg-white p-1"
        >
          <img
            src="/images/brand/logo.png"
            alt="Balıkesirspor Store"
            class="h-full w-full object-contain"
          >
        </NuxtLink>
      </div>

      <div class="relative mx-auto w-full max-w-[440px]">
        <MoleculesSearchBar
          v-model="searchQuery"
          placeholder="Arama yap"
          @submit="handleSearchSubmit"
          @focus="suggestionsOpen = true"
          @blur="handleSearchBlur"
        />

        <div
          v-if="suggestionsOpen && searchQuery.trim().length >= 2"
          class="absolute left-0 right-0 top-full z-50 mt-1 border border-[var(--color-border-subtle)] bg-[#262626] shadow-2xl"
          @mousedown.prevent
        >
          <p v-if="suggestionsLoading" class="px-4 py-3 text-xs text-[var(--color-text-secondary)]">
            Aranıyor...
          </p>
          <ul v-else-if="suggestions.length > 0" class="divide-y divide-[var(--color-border-subtle)]">
            <li v-for="item in suggestions" :key="item.id">
              <NuxtLink
                :to="`/urun/${item.slug}`"
                class="flex items-center gap-3 px-3 py-2 transition-colors hover:bg-[#323232]"
                @click="suggestionsOpen = false"
              >
                <img
                  :src="item.image"
                  :alt="item.name"
                  class="h-9 w-9 shrink-0 bg-white object-contain"
                >
                <div class="min-w-0 flex-1">
                  <p class="truncate text-xs font-medium uppercase text-[var(--color-text-primary)]">
                    {{ item.name }}
                  </p>
                  <p class="text-xs tabular-nums text-[var(--color-text-secondary)]">
                    {{ formatPrice(item.discountPrice ?? item.price) }}
                  </p>
                </div>
              </NuxtLink>
            </li>
          </ul>
          <p v-else class="px-4 py-3 text-xs text-[var(--color-text-muted)]">
            Eşleşen ürün bulunamadı.
          </p>
        </div>
      </div>

      <div class="hidden shrink-0 text-right md:block">
        <p class="text-[11px] text-[#cfcfcf]">Müşteri Temsilcisi</p>
        <a
          href="tel:02662431966"
          class="text-[15px] font-bold tabular-nums tracking-wide text-[#e11d24] transition-colors hover:text-[#f43f45]"
        >
          02662431966
        </a>
      </div>
    </div>

    <!-- Kırmızı navigasyon barı -->
    <div class="sticky top-0 z-40 w-full bg-[var(--color-brand-primary)] transition-transform duration-150 ease-out will-change-transform" :style="{ transform: showScrollNavBar ? 'translateY(0)' : 'translateY(-100%)' }">
      <div class="site-container relative flex h-11 items-center">
        <!-- Kategoriler başlığı: Ana sayfada sürekli açık ve sabit, alt sayfalarda açılır-kapanır -->
        <div class="relative h-full shrink-0 sm:w-[195px] md:w-[210px] lg:w-[220px]">
          <div
            v-if="isHome"
            class="flex h-full w-full select-none items-center justify-between gap-2 border-x border-black/15 bg-[var(--color-brand-primary)] px-4 text-[12px] font-semibold tracking-wide text-white shadow-[0_0_12px_rgba(0,0,0,0.2)]"
          >
            <span class="flex items-center gap-2 whitespace-nowrap">
              <AtomsBaseIcon name="menu" :size="16" />
              <span>Kategoriler</span>
            </span>
            <AtomsBaseIcon name="chevron-up" :size="13" />
          </div>

          <button
            v-else
            type="button"
            class="flex h-full w-full items-center justify-between gap-2 bg-[#ae0e15] px-3 text-[12px] font-semibold tracking-wide text-white transition-colors hover:bg-[var(--color-brand-primary-dark)] sm:px-4"
            :aria-expanded="categoriesDropdownOpen"
            @click="toggleCategoriesMenu"
          >
            <span class="flex items-center gap-2 whitespace-nowrap">
              <AtomsBaseIcon name="menu" :size="16" />
              <span>Kategoriler</span>
            </span>
            <AtomsBaseIcon
              :name="categoriesDropdownOpen ? 'chevron-up' : 'chevron-down'"
              :size="13"
            />
          </button>

          <div
            v-if="!isHome && categoriesDropdownOpen"
            class="absolute left-0 top-full z-50 w-[230px] sm:w-[195px] md:w-[210px] lg:w-[220px]"
          >
            <OrganismsCategorySidebarMenu
              :categories="categories"
              @select="categoriesDropdownOpen = false"
            />
          </div>
        </div>

        <nav aria-label="Ana menü" class="hidden h-full items-center gap-5 pl-4 md:flex lg:gap-6 lg:pl-5">
          <NuxtLink
            to="/"
            class="whitespace-nowrap text-[12px] font-semibold uppercase tracking-wide text-white/95 transition-colors hover:text-white"
          >
            ANASAYFA
          </NuxtLink>

          <div class="relative flex h-full items-center">
            <button
              type="button"
              class="flex items-center gap-1 whitespace-nowrap text-[12px] font-semibold uppercase tracking-wide text-white/95 transition-colors hover:text-white"
              :aria-expanded="safeShoppingOpen"
              @click="toggleSafeShopping"
            >
              <span>GÜVENLİ ALIŞVERİŞ</span>
              <AtomsBaseIcon name="chevron-down" :size="12" />
            </button>

            <div
              v-if="safeShoppingOpen"
              class="absolute left-0 top-full z-50 min-w-[220px] border border-[var(--color-border-subtle)] bg-[#262626] py-1 shadow-xl"
            >
              <NuxtLink
                v-for="link in safeShoppingLinks"
                :key="link.to"
                :to="link.to"
                class="block px-4 py-2 text-xs text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-brand-primary)] hover:text-white"
                @click="safeShoppingOpen = false"
              >
                {{ link.label }}
              </NuxtLink>
            </div>
          </div>

          <NuxtLink
            to="/iletisim"
            class="whitespace-nowrap text-[12px] font-semibold uppercase tracking-wide text-white/95 transition-colors hover:text-white"
          >
            İLETİŞİM
          </NuxtLink>
        </nav>

        <div class="ml-auto flex h-full items-center gap-1">
          <NuxtLink
            to="/begendiklerim"
            aria-label="Beğendiklerim"
            class="flex h-9 w-9 items-center justify-center rounded-sm text-white transition-colors hover:bg-[var(--color-brand-primary-dark)]"
          >
            <AtomsBaseIcon name="heart" :size="19" />
          </NuxtLink>

          <NuxtLink
            to="/sepet"
            aria-label="Sepetim"
            class="relative flex h-9 w-9 items-center justify-center rounded-sm text-white transition-colors hover:bg-[var(--color-brand-primary-dark)]"
          >
            <AtomsBaseIcon name="cart" :size="19" />
            <span
              v-if="cartStore.totalItems > 0"
              class="absolute right-0 top-0 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#222222] px-1 text-[10px] font-bold leading-none text-white tabular-nums"
            >
              {{ cartStore.totalItems > 99 ? '99+' : cartStore.totalItems }}
            </span>
          </NuxtLink>

          <div class="relative">
            <button
              type="button"
              aria-label="Hesabım"
              :aria-expanded="userMenuOpen"
              class="flex h-9 w-9 items-center justify-center rounded-sm text-white transition-colors hover:bg-[var(--color-brand-primary-dark)]"
              :class="userMenuOpen ? 'bg-[var(--color-brand-primary-dark)]' : ''"
              @click="toggleUserMenu"
            >
              <AtomsBaseIcon name="user" :size="19" />
            </button>

            <div
              v-if="userMenuOpen"
              class="absolute right-0 top-full z-50 mt-0.5 w-44 border border-[var(--color-border-subtle)] bg-[#262626] py-1.5 shadow-2xl"
            >
              <NuxtLink
                to="/giris"
                class="flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#e5e5e5] transition-colors hover:bg-[#323232] hover:text-white"
                @click="userMenuOpen = false"
              >
                <svg
                  class="h-4 w-4 shrink-0 text-[#d4d4d4]"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
                </svg>
                <span>Giriş Yap</span>
              </NuxtLink>
              <NuxtLink
                to="/kayit"
                class="flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#e5e5e5] transition-colors hover:bg-[#323232] hover:text-white"
                @click="userMenuOpen = false"
              >
                <svg
                  class="h-4 w-4 shrink-0 text-[#d4d4d4]"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M9.5 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-3.87 0-7 2.02-7 4.5V20h14v-1.5c0-2.48-3.13-4.5-7-4.5Zm9.5-4V7h-2v3h-3v2h3v3h2v-3h3v-2Z" />
                </svg>
                <span>Üye Ol</span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>
