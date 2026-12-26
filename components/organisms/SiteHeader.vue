<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { API_BASE_URL } from '~/composables/useApi'
import { useCartStore } from '~/stores/cart'
import { useAuthStore } from '~/stores/auth'
import { useFavoritesStore } from '~/stores/favorites'
import type { ApiResponse, CategoryTreeNode, SearchSuggestion } from '~/types/catalog'
import { formatPrice } from '~/utils/format'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()
const authStore = useAuthStore()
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
  document.addEventListener('click', handleDocumentClick)
  cartStore.hydrate()
  favoritesStore.hydrate()
  authStore.hydrate()
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick)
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

async function handleLogout(): Promise<void> {
  await authStore.logout()
  userMenuOpen.value = false
  await navigateTo('/giris')
}


const userMenuContainerRef = ref<HTMLElement | null>(null)

function handleDocumentClick(event: MouseEvent): void {
  const target = event.target as Node | null
  if (!target) return
  if (userMenuContainerRef.value?.contains(target)) return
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
  <header class="relative z-40 w-full bg-[var(--color-surface-header)]">
    <!-- Üst satır: Logo / Arama / Müşteri Temsilcisi -->
    <div class="site-container relative z-10 flex h-[76px] items-center justify-between gap-4">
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
        <p class="text-[11px] text-[#374151]">Müşteri Temsilcisi</p>
        <a
          href="tel:02662431966"
          class="text-[15px] font-bold tabular-nums tracking-wide text-[#e11d24] transition-colors hover:text-[#f43f45]"
        >
          02662431966
        </a>
      </div>
    </div>

    <!-- Kırmızı navigasyon barı -->
    <div class=" z-40 w-full bg-[var(--color-brand-primary)] transition-transform duration-150 ease-out will-change-transform">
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
            class="whitespace-nowrap text-[12px] font-semibold uppercase tracking-wide text-white/95 transition-colors hover:text-[#111827]"
          >
            ANASAYFA
          </NuxtLink>

          <div class="relative flex h-full items-center">
            <button
              type="button"
              class="flex items-center gap-1 whitespace-nowrap text-[12px] font-semibold uppercase tracking-wide text-white/95 transition-colors hover:text-[#111827]"
              :aria-expanded="safeShoppingOpen"
              @click="toggleSafeShopping"
            >
              <span>GÜVENLİ ALIŞVERİŞ</span>
              <AtomsBaseIcon name="chevron-down" :size="12" />
            </button>

            <div
              v-if="safeShoppingOpen"
              class="absolute left-0 top-full z-50 min-w-[220px] border border-[#e5e7eb] bg-white py-1 shadow-xl"
            >
              <NuxtLink
                v-for="link in safeShoppingLinks"
                :key="link.to"
                :to="link.to"
                class="block px-4 py-2 text-xs text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-brand-primary)] hover:text-[#111827]"
                @click="safeShoppingOpen = false"
              >
                {{ link.label }}
              </NuxtLink>
            </div>
          </div>

          <NuxtLink
            to="/iletisim"
            class="whitespace-nowrap text-[12px] font-semibold uppercase tracking-wide text-white/95 transition-colors hover:text-[#111827]"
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

          <div ref="userMenuContainerRef" class="relative z-50">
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
              @click.stop
              class="absolute right-0 top-full z-50 mt-1 w-72 border border-[#e5e7eb] bg-white text-[#1f2937] shadow-2xl"
            >
              <template v-if="authStore.isAuthenticated && authStore.user">
                <div class="flex items-center gap-3.5 border-b border-[#e5e7eb] px-4 py-4">
                  <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111827] text-white">
                    <svg class="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12Zm0 2.25c-4.14 0-7.5 2.24-7.5 5v.75h15v-.75c0-2.76-3.36-5-7.5-5Z" />
                    </svg>
                  </div>
                  <div class="min-w-0">
                    <p class="truncate text-[14px] font-semibold leading-tight text-[#111827]">
                      {{ authStore.user.fullName }}
                    </p>
                    <p class="mt-0.5 truncate text-[12px] text-[#6b7280]">
                      {{ authStore.user.email }}
                    </p>
                  </div>
                </div>

                <div class="divide-y divide-[#f3f4f6] py-1">
                  <NuxtLink
                    to="/hesabim"
                    class="flex items-center gap-3 px-4 py-2.5 text-[13px] font-medium text-[#374151] transition-colors hover:bg-[#f3f4f6] hover:text-[#111827]"
                    @click="userMenuOpen = false"
                  >
                    <svg class="h-4 w-4 shrink-0 text-[#111827]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-3.87 0-7 2.01-7 4.5V20h14v-1.5c0-2.49-3.13-4.5-7-4.5Z" />
                    </svg>
                    <span>Profil Bilgilerim</span>
                  </NuxtLink>

                  <NuxtLink
                    to="/begendiklerim"
                    class="flex items-center gap-3 px-4 py-2.5 text-[13px] font-medium text-[#374151] transition-colors hover:bg-[#f3f4f6] hover:text-[#111827]"
                    @click="userMenuOpen = false"
                  >
                    <svg class="h-4 w-4 shrink-0 text-[#111827]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="m12 21.35-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z" />
                    </svg>
                    <span>Beğendiklerim</span>
                  </NuxtLink>

                  <NuxtLink
                    to="/hesabim/siparislerim"
                    class="flex items-center gap-3 px-4 py-2.5 text-[13px] font-medium text-[#374151] transition-colors hover:bg-[#f3f4f6] hover:text-[#111827]"
                    @click="userMenuOpen = false"
                  >
                    <svg class="h-4 w-4 shrink-0 text-[#111827]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M7 18a2 2 0 1 0 2 2 2 2 0 0 0-2-2Zm10 0a2 2 0 1 0 2 2 2 2 0 0 0-2-2ZM6.2 6l.94 2H20a1 1 0 0 1 .96 1.28l-1.8 6A1 1 0 0 1 18.2 16H8.53a1 1 0 0 1-.96-.72L5.1 6.5 4.2 4H2V2h3.5a1 1 0 0 1 .95.68L6.2 6Z" />
                    </svg>
                    <span>Siparişlerim</span>
                  </NuxtLink>

                  <NuxtLink
                    to="/hesabim/parapuan"
                    class="flex items-center gap-3 px-4 py-2.5 text-[13px] font-medium text-[#374151] transition-colors hover:bg-[#f3f4f6] hover:text-[#111827]"
                    @click="userMenuOpen = false"
                  >
                    <svg class="h-4 w-4 shrink-0 text-[#111827]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4H4V6h16v2ZM4 18v-7h16v7H4Z" />
                    </svg>
                    <span>Parapuan İşlemlerim</span>
                  </NuxtLink>
                </div>

                <div class="border-t border-[#e5e7eb] py-1">
                  <button
                    type="button"
                    class="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[13px] font-medium text-[#374151] transition-colors hover:bg-[#f3f4f6] hover:text-[#111827]"
                    @click="handleLogout"
                  >
                    <span>Çıkış Yap</span>
                  </button>
                </div>
              </template>

              <template v-else>
                <div class="py-1">
                  <NuxtLink
                    to="/giris"
                    class="flex items-center gap-3 px-4 py-2.5 text-[13px] font-medium text-[#374151] transition-colors hover:bg-[#f3f4f6] hover:text-[#111827]"
                    @click="userMenuOpen = false"
                  >
                    <span>Giriş Yap</span>
                  </NuxtLink>
                  <NuxtLink
                    to="/kayit"
                    class="flex items-center gap-3 px-4 py-2.5 text-[13px] font-medium text-[#374151] transition-colors hover:bg-[#f3f4f6] hover:text-[#111827]"
                    @click="userMenuOpen = false"
                  >
                    <span>Üye Ol</span>
                  </NuxtLink>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<!-- bks-header-menus-light -->
<style scoped>
:deep(.safe-shopping-dropdown),
:deep(.user-menu-dropdown) {
  background-color: #ffffff !important;
  color: #374151 !important;
  border-color: #e5e7eb !important;
}
:deep(.safe-shopping-dropdown a),
:deep(.user-menu-dropdown a),
:deep(.user-menu-dropdown button) {
  color: #374151 !important;
}
:deep(.safe-shopping-dropdown a:hover),
:deep(.user-menu-dropdown a:hover),
:deep(.user-menu-dropdown button:hover) {
  background-color: #f3f4f6 !important;
  color: #111827 !important;
}
</style>
<!-- /bks-header-menus-light -->
