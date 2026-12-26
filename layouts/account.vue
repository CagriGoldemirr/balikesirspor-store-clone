<script setup lang="ts">
const route = useRoute()

const menuItems = [
  { label: 'Profilim', to: '/hesabim' },
  { label: 'Siparişlerim', to: '/hesabim/siparislerim' },
  { label: 'Adreslerim', to: '/hesabim/adreslerim' },
  { label: 'Beğendiklerim', to: '/begendiklerim' },
  { label: 'Yorumlarım', to: '/hesabim/yorumlarim' }
]
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[var(--color-surface-page)] text-[var(--color-text-primary)]">
    <OrganismsSiteHeader />

    <main class="site-container flex-1 py-8">
      <div class="grid gap-6 md:grid-cols-12">
        <aside class="md:col-span-3">
          <nav
            aria-label="Hesap menüsü"
            class="border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]"
          >
            <div class="border-b border-[var(--color-border-subtle)] px-4 py-3 text-sm font-semibold text-white">
              Hesabım
            </div>
            <ul class="divide-y divide-[var(--color-border-subtle)] text-xs">
              <li v-for="item in menuItems" :key="item.to">
                <NuxtLink
                  :to="item.to"
                  class="block px-4 py-3 transition-colors"
                  :class="
                    route.path === item.to
                      ? 'bg-[var(--color-brand-primary)] font-semibold text-white'
                      : 'text-[#374151] hover:bg-[#222222] hover:text-[#111827]'
                  "
                >
                  {{ item.label }}
                </NuxtLink>
              </li>
            </ul>
          </nav>
        </aside>

        <section class="min-w-0 md:col-span-9">
          <slot />
        </section>
      </div>
    </main>

    <OrganismsSiteFooter />
  </div>
</template>
