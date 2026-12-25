<script setup lang="ts">
import { ref } from 'vue'

interface Props {
  title: string
  defaultOpen?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  defaultOpen: true
})

const isOpen = ref(props.defaultOpen)
</script>

<template>
  <section class="border-b border-[var(--color-border-subtle)] last:border-b-0">
    <button
      type="button"
      :aria-expanded="isOpen"
      class="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-[var(--color-text-primary)] hover:bg-[#1f1f1f] transition-colors"
      @click="isOpen = !isOpen"
    >
      <span>{{ props.title }}</span>
      <AtomsBaseIcon
        :name="isOpen ? 'chevron-up' : 'chevron-down'"
        :size="15"
        class="text-[var(--color-text-secondary)]"
      />
    </button>
    <div v-show="isOpen" class="px-4 pb-4 pt-1">
      <slot />
    </div>
  </section>
</template>
