<template>
  <div class="flex min-h-screen flex-col bg-[var(--color-surface-page)] text-[var(--color-text-primary)]">
    <header class="border-b border-[var(--color-border-subtle)] bg-[#141414]">
      <div class="site-container flex h-16 items-center justify-between gap-4">
        <NuxtLink to="/" class="flex items-center gap-3 text-sm font-bold tracking-wide text-white">
          <img
            src="/images/brand/logo.png"
            alt="Balıkesirspor Store"
            class="h-10 w-10 bg-white p-0.5 object-contain"
          >
          <span>BALIKESİRSPOR <span class="text-[var(--color-brand-primary-text)]">STORE</span></span>
        </NuxtLink>
        <NuxtLink
          to="/"
          class="text-xs text-[var(--color-text-secondary)] transition-colors hover:text-[#111827]"
        >
          ← Mağazaya Dön
        </NuxtLink>
      </div>
    </header>

    <main class="flex flex-1 items-center justify-center px-4 py-10">
      <div class="w-full max-w-md">
        <slot />
      </div>
    </main>

    <footer class="border-t border-[var(--color-border-subtle)] py-4 text-center text-xs text-[var(--color-text-muted)]">
      Balıkesirspor Store · Eğitim amaçlı e-ticaret klonu
    </footer>
  </div>
</template>
