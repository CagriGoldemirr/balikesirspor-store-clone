<script setup lang="ts">
const message: string = 'Balıkesirspor Store Klonu - Kurulum Başarılı!'
</script>

<template>
  <main class="min-h-screen flex items-center justify-center bg-[var(--color-brand-bg)] p-6">
    <div class="bg-white border border-[var(--color-brand-border)] rounded-lg p-8 text-center shadow-sm max-w-md w-full">
      <h1 class="text-2xl font-bold text-[var(--color-brand-primary)] mb-2">
        {{ message }}
      </h1>
      <p class="text-sm text-[var(--color-brand-gray)]">
        Nuxt 3 · Vue 3 · TypeScript (strict) · Pinia · Tailwind CSS hazır.
      </p>
    </div>
  </main>
</template>
