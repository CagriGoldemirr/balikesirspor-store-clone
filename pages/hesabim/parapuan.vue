<script setup lang="ts">
definePageMeta({
  layout: 'account',
  middleware: 'auth'
})

useSeoMeta({
  title: 'Parapuan İşlemlerim — Balıkesirspor Store'
})
</script>

<template>
  <section class="border border-[#e5e7eb] bg-white p-6 text-[#1f2937]">
    <h1 class="mb-2 text-lg font-semibold text-[#111827]">Parapuan İşlemlerim</h1>
    <p class="mb-4 text-sm text-[#4b5563]">
      Mevcut kampanya ve siparişlerinizden kazanılan parapuan özetiniz aşağıda listelenir.
    </p>
    <div class="border border-[#e5e7eb] bg-[#f9fafb] p-4 text-sm text-[#374151]">
      Güncel Parapuan Bakiyesi: <strong class="text-[#111827]">0,00 Puan</strong>
    </div>
  </section>
</template>
