<template>
  <div class="flex min-h-screen flex-col bg-[var(--color-surface-page)] text-[var(--color-text-primary)]">
    <header class="border-b border-[var(--color-brand-primary)] bg-[#141414]">
      <div class="site-container flex h-16 items-center justify-between gap-4">
        <NuxtLink to="/" class="flex items-center gap-3 text-sm font-bold tracking-wide text-white">
          <img
            src="/images/brand/logo.png"
            alt="Balıkesirspor Store"
            class="h-10 w-10 bg-white p-0.5 object-contain"
          >
          <span>BALIKESİRSPOR <span class="text-[var(--color-brand-primary-text)]">STORE</span></span>
        </NuxtLink>
        <div class="flex items-center gap-4 text-xs">
          <span class="hidden text-emerald-400 sm:inline">Güvenli Ödeme Simülasyonu</span>
          <NuxtLink
            to="/sepet"
            class="border border-[#3a3a3a] bg-[#1f1f1f] px-3 py-1.5 text-[#374151] transition-colors hover:text-[#111827]"
          >
            Sepete Dön
          </NuxtLink>
        </div>
      </div>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer class="border-t border-[var(--color-border-subtle)] py-4 text-center text-xs text-[var(--color-text-muted)]">
      Demo ödeme akışıdır; gerçek kart bilgisi işlenmez.
    </footer>
  </div>
</template>
