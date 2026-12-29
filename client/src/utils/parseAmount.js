export function parseAmount(text) {
  const value = text.trim()
  if (!value) return { error: 'Enter an amount.' }
  if (!/^\d+([.,]\d{1,2})?$/.test(value)) {
    return { error: 'Use digits with up to 2 decimals and no thousands separators.' }
  }
  const amount = Number(value.replace(',', '.'))
  if (amount <= 0) return { error: 'The amount must be greater than 0.' }
  if (amount > 1_000_000_000_000) return { error: 'The maximum amount is 1,000,000,000.000.' }
  return { amount }
}