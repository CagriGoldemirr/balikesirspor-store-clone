<script setup lang="ts">
definePageMeta({
  alias: ['/hesabim/favorilerim']
})

await navigateTo('/begendiklerim', { replace: true })
</script>

<template>
  <div class="site-container py-10 text-center text-xs text-[var(--color-text-secondary)]">
    Beğendiklerim sayfasına yönlendiriliyorsunuz...
  </div>
</template>
