<script setup lang="ts">
import { ref } from 'vue'

const search = ref('')
const note = ref('')
const sort = ref('newest')
const sizeChecked = ref(true)
const payment = ref('kredi_karti')
const rating = ref(4)

const sortOptions = [
  { value: 'newest', label: 'Varsayılan' },
  { value: 'price_asc', label: 'Fiyat (Artan)' },
  { value: 'price_desc', label: 'Fiyat (Azalan)' }
]
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 py-10 space-y-8">
    <AtomsBaseHeading :level="1" size="xl" uppercase>
      Atom Bileşen Önizlemesi (18/18)
    </AtomsBaseHeading>

    <AtomsBaseAlert variant="empty">
      Ürün Bulunamadı...
    </AtomsBaseAlert>

    <section class="grid gap-6 md:grid-cols-2 border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-5">
      <div class="space-y-4">
        <AtomsBaseHeading :level="2" size="md">Butonlar &amp; Rozetler</AtomsBaseHeading>
        <div class="flex flex-wrap gap-2">
          <AtomsBaseButton variant="primary">Filtrele</AtomsBaseButton>
          <AtomsBaseButton variant="secondary">Temizle</AtomsBaseButton>
          <AtomsBaseButton variant="outline">İncele</AtomsBaseButton>
          <AtomsBaseButton variant="primary" loading>Ekleniyor</AtomsBaseButton>
          <AtomsBaseButton variant="white" size="sm">Beyaz</AtomsBaseButton>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <AtomsBaseBadge variant="local">YERLİ ÜRETİM</AtomsBaseBadge>
          <AtomsBaseBadge variant="primary">%20 İNDİRİM</AtomsBaseBadge>
          <AtomsBaseBadge variant="success">STOKTA</AtomsBaseBadge>
          <AtomsBaseBadge variant="warning">SON 3 ADET</AtomsBaseBadge>
          <AtomsBaseTag active>Kışlık</AtomsBaseTag>
          <AtomsBaseTag removable>Beden: L</AtomsBaseTag>
        </div>
        <div class="flex items-center gap-4">
          <AtomsBasePrice :amount="1250" strikethrough emphasis="muted" size="sm" />
          <AtomsBasePrice :amount="1000" size="lg" />
          <AtomsBaseRating :rating="rating" interactive @select="rating = $event" />
          <AtomsBaseSpinner size="sm" />
        </div>
        <div class="flex items-center gap-3">
          <AtomsBaseAvatar name="Balıkesirspor Taraftar" />
          <AtomsBaseSkeleton width="120px" height="14px" variant="text" />
        </div>
      </div>

      <div class="space-y-4">
        <AtomsBaseHeading :level="2" size="md">Form Elemanları</AtomsBaseHeading>
        <div>
          <AtomsBaseLabel html-for="demo-search" required>Arama</AtomsBaseLabel>
          <AtomsBaseInput id="demo-search" v-model="search" placeholder="Arama yap" />
        </div>
        <div>
          <AtomsBaseLabel html-for="demo-sort">Sırala</AtomsBaseLabel>
          <AtomsBaseSelect id="demo-sort" v-model="sort" :options="sortOptions" />
        </div>
        <div>
          <AtomsBaseLabel html-for="demo-note">Sipariş Notu</AtomsBaseLabel>
          <AtomsBaseTextarea id="demo-note" v-model="note" :rows="2" placeholder="Notunuzu yazın..." />
        </div>
        <div class="flex flex-wrap gap-6">
          <AtomsBaseCheckbox v-model="sizeChecked" label="L Beden" />
          <AtomsBaseRadio v-model="payment" name="pay" value="kredi_karti" label="Kredi Kartı" />
          <AtomsBaseRadio v-model="payment" name="pay" value="havale" label="Havale / EFT" />
        </div>
      </div>
    </section>

    <AtomsBaseDivider label="İkon Seti" />

    <div class="flex flex-wrap items-center gap-4 text-[var(--color-text-primary)]">
      <AtomsBaseIcon name="search" />
      <AtomsBaseIcon name="heart" />
      <AtomsBaseIcon name="heart-filled" class="text-[var(--color-brand-primary-text)]" />
      <AtomsBaseIcon name="cart" />
      <AtomsBaseIcon name="user" />
      <AtomsBaseIcon name="menu" />
      <AtomsBaseIcon name="grid" />
      <AtomsBaseIcon name="list" />
      <AtomsBaseIcon name="truck" />
      <AtomsBaseIcon name="shield" />
      <AtomsBaseIcon name="instagram" />
      <AtomsBaseIcon name="phone" />
    </div>
  </div>
</template>
