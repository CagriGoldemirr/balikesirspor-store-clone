<script setup lang="ts">
import { ref } from 'vue'
import type { CategoryTreeNode } from '~/types/catalog'

interface Props {
  categories: CategoryTreeNode[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  select: []
}>()

const activeParentSlug = ref<string | null>(null)

function handleEnter(category: CategoryTreeNode): void {
  activeParentSlug.value = category.children.length > 0 ? category.slug : null
}

function handleLeave(): void {
  activeParentSlug.value = null
}

function handleSelect(): void {
  activeParentSlug.value = null
  emit('select')
}
</script>

<template>
  <nav
    aria-label="Kategoriler"
    class="relative h-full w-full border-x border-b border-black/15 bg-[var(--color-brand-primary)] text-white shadow-[0_8px_18px_rgba(0,0,0,0.35)]"
    @mouseleave="handleLeave"
  >
    <ul class="py-1.5">
      <li
        v-for="category in props.categories"
        :key="category.slug"
        class="relative"
        @mouseenter="handleEnter(category)"
      >
        <NuxtLink
          :to="`/kategori/${category.slug}`"
          class="flex items-center justify-between gap-2 px-4 py-2.5 text-[12px] font-medium uppercase tracking-wide text-white transition-colors hover:bg-[var(--color-brand-primary-dark)]"
          :class="activeParentSlug === category.slug ? 'bg-[var(--color-brand-primary-dark)]' : ''"
          @click="handleSelect"
        >
          <span class="leading-snug">{{ category.name }}</span>
          <AtomsBaseIcon
            v-if="category.children.length > 0"
            name="chevron-right"
            :size="13"
            class="text-white/90"
          />
        </NuxtLink>

        <div
          v-if="category.children.length > 0 && activeParentSlug === category.slug"
          class="absolute left-full top-0 z-40 hidden min-w-[205px] border border-black/15 bg-[var(--color-brand-primary)] py-1.5 text-white shadow-[0_8px_18px_rgba(0,0,0,0.35)] sm:block"
        >
          <NuxtLink
            v-for="child in category.children"
            :key="child.slug"
            :to="`/kategori/${child.slug}`"
            class="block px-4 py-2 text-[12px] font-medium tracking-wide text-white transition-colors hover:bg-[var(--color-brand-primary-dark)]"
            @click="handleSelect"
          >
            {{ child.name }}
          </NuxtLink>
        </div>
      </li>
    </ul>
    <div v-if="props.categories.length === 0" class="px-4 py-3 text-xs text-white/80">
      Kategoriler yükleniyor...
    </div>
  </nav>
</template>
