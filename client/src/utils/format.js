export function formatAmount(value, currency, decimals = 2) {
  const number = new Intl.NumberFormat('en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
  return `${number} ${currency}`
}

export function formatRate(rate) {
  return new Intl.NumberFormat('en-GB', { maximumSignificantDigits: 6 }).format(rate)
}

export function formatDate(isoDate) {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(isoDate))
}