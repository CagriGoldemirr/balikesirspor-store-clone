const tryNumberFormatter = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})

const trDateFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: '2-digit',
  month: 'long',
  year: 'numeric'
})

export function formatPrice(amount: number): string {
  return `${tryNumberFormatter.format(amount)} ₺`
}

export function formatDate(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) {
    return isoDate
  }
  return trDateFormatter.format(date)
}

export function calculateDiscountRate(price: number, discountPrice: number | null): number {
  if (discountPrice === null || price <= 0 || discountPrice >= price) {
    return 0
  }
  return Math.round(((price - discountPrice) / price) * 100)
}
