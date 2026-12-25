<template>
  <div class="flex min-h-screen flex-col bg-[var(--color-surface-page)] text-[var(--color-text-primary)]">
    <OrganismsSiteHeader />
    <main class="flex-1">
      <slot />
    </main>
    <OrganismsSiteFooter />
  </div>
</template>
