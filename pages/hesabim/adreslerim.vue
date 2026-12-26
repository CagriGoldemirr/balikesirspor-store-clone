<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useAddresses } from '~/composables/useAddresses'
import type { Address } from '~/types/user'

definePageMeta({
  layout: 'account',
  middleware: 'auth'
})

useSeoMeta({
  title: 'Adreslerim | Balıkesirspor Store'
})

const { addresses, loading, error, loadAddresses, saveAddress, deleteAddress, setDefaultAddress } =
  useAddresses()

const formOpen = ref(false)
const editingId = ref<string | undefined>(undefined)
const formError = ref('')
const saving = ref(false)

const form = reactive({
  title: '',
  fullName: '',
  phone: '',
  city: '',
  district: '',
  addressLine: '',
  postalCode: '',
  isDefault: false
})

onMounted(() => {
  void loadAddresses()
})

function resetForm(): void {
  editingId.value = undefined
  formError.value = ''
  form.title = ''
  form.fullName = ''
  form.phone = ''
  form.city = ''
  form.district = ''
  form.addressLine = ''
  form.postalCode = ''
  form.isDefault = false
}

function openCreate(): void {
  resetForm()
  formOpen.value = true
}

function openEdit(address: Address): void {
  editingId.value = address.id
  formError.value = ''
  form.title = address.title
  form.fullName = address.fullName
  form.phone = address.phone
  form.city = address.city
  form.district = address.district
  form.addressLine = address.addressLine
  form.postalCode = address.postalCode
  form.isDefault = address.isDefault
  formOpen.value = true
}

async function handleSubmit(): Promise<void> {
  formError.value = ''
  if (!form.title.trim() || !form.fullName.trim() || !form.phone.trim() || !form.city.trim() || !form.district.trim() || !form.addressLine.trim()) {
    formError.value = 'Lütfen posta kodu dışındaki tüm alanları doldurun.'
    return
  }

  saving.value = true
  try {
    const ok = await saveAddress(
      {
        title: form.title.trim(),
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        district: form.district.trim(),
        addressLine: form.addressLine.trim(),
        postalCode: form.postalCode.trim(),
        isDefault: form.isDefault
      },
      editingId.value
    )
    if (ok) {
      formOpen.value = false
      resetForm()
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="space-y-5">
    <div class="border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-6">
      <div class="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-3">
        <h1 class="text-lg font-bold text-white">Kayıtlı Adreslerim</h1>
        <button
          type="button"
          class="bg-[var(--color-brand-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-brand-primary-dark)]"
          @click="openCreate"
        >
          + Yeni Adres Ekle
        </button>
      </div>

      <AtomsBaseAlert v-if="error" variant="warning" :title="error" class="mb-4" />

      <form
        v-if="formOpen"
        class="mb-6 space-y-3 border border-[var(--color-border-subtle)] bg-black/20 p-4"
        @submit.prevent="handleSubmit"
      >
        <p class="text-sm font-semibold text-white">
          {{ editingId ? 'Adresi Düzenle' : 'Yeni Adres' }}
        </p>

        <div class="grid gap-3 sm:grid-cols-2">
          <input v-model="form.title" placeholder="Adres Başlığı (Ev, İş)" class="h-9 border border-[#3e3e3e] bg-[#161616] px-3 text-xs text-white focus:outline-none">
          <input v-model="form.fullName" placeholder="Alıcı Ad Soyad" class="h-9 border border-[#3e3e3e] bg-[#161616] px-3 text-xs text-white focus:outline-none">
          <input v-model="form.phone" placeholder="Telefon" class="h-9 border border-[#3e3e3e] bg-[#161616] px-3 text-xs text-white focus:outline-none">
          <input v-model="form.postalCode" placeholder="Posta Kodu (opsiyonel)" class="h-9 border border-[#3e3e3e] bg-[#161616] px-3 text-xs text-white focus:outline-none">
          <input v-model="form.city" placeholder="İl" class="h-9 border border-[#3e3e3e] bg-[#161616] px-3 text-xs text-white focus:outline-none">
          <input v-model="form.district" placeholder="İlçe" class="h-9 border border-[#3e3e3e] bg-[#161616] px-3 text-xs text-white focus:outline-none">
        </div>

        <textarea
          v-model="form.addressLine"
          rows="2"
          placeholder="Açık adres"
          class="w-full border border-[#3e3e3e] bg-[#161616] p-3 text-xs text-white focus:outline-none"
        />

        <label class="flex cursor-pointer items-center gap-2 text-xs text-[#374151]">
          <input v-model="form.isDefault" type="checkbox" class="accent-[var(--color-brand-primary)]">
          Varsayılan teslimat adresi yap
        </label>

        <p v-if="formError" class="text-xs text-[#f87171]">{{ formError }}</p>

        <div class="flex gap-2">
          <button
            type="submit"
            :disabled="saving"
            class="bg-[var(--color-brand-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-brand-primary-dark)] disabled:opacity-60"
          >
            {{ saving ? 'Kaydediliyor...' : 'Kaydet' }}
          </button>
          <button
            type="button"
            class="border border-[#4a4a4a] bg-[#222222] px-4 py-2 text-xs text-[#1f2937] hover:text-[#111827]"
            @click="formOpen = false; resetForm()"
          >
            Vazgeç
          </button>
        </div>
      </form>

      <div v-if="loading" class="grid gap-3 md:grid-cols-2">
        <AtomsBaseSkeleton v-for="n in 2" :key="n" height="120px" />
      </div>

      <div v-else-if="addresses.length > 0" class="grid gap-3 md:grid-cols-2">
        <div
          v-for="address in addresses"
          :key="address.id"
          class="flex flex-col justify-between border p-4 text-xs"
          :class="address.isDefault ? 'border-[var(--color-brand-primary)] bg-black/30' : 'border-[var(--color-border-subtle)] bg-black/20'"
        >
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2">
              <p class="font-bold text-white">{{ address.title }}</p>
              <span v-if="address.isDefault" class="bg-[var(--color-brand-primary)] px-2 py-0.5 text-[10px] font-semibold text-white">
                Varsayılan
              </span>
            </div>
            <p class="text-[#374151]">{{ address.fullName }} · {{ address.phone }}</p>
            <p class="text-[var(--color-text-secondary)]">{{ address.addressLine }}</p>
            <p class="text-[var(--color-text-secondary)]">{{ address.district }} / {{ address.city }} {{ address.postalCode }}</p>
          </div>

          <div class="mt-4 flex flex-wrap gap-3 border-t border-[var(--color-border-subtle)] pt-3">
            <button type="button" class="text-[#1f2937] hover:text-[#111827]" @click="openEdit(address)">Düzenle</button>
            <button
              v-if="!address.isDefault"
              type="button"
              class="text-emerald-400 hover:underline"
              @click="setDefaultAddress(address.id)"
            >
              Varsayılan Yap
            </button>
            <button type="button" class="ml-auto text-[#f87171] hover:underline" @click="deleteAddress(address.id)">
              Sil
            </button>
          </div>
        </div>
      </div>

      <MoleculesEmptyState v-else title="Kayıtlı adresiniz bulunmuyor" />
    </div>
  </div>
</template>
