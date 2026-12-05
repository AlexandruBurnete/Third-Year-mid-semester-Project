import { useState } from 'react'
import { Button, IconButton, Stack, TextField } from '@mui/material'
import { SwapHoriz } from '@mui/icons-material'
import CurrencySelect from './CurrencySelect.jsx'
import { parseAmount } from '../utils/parseAmount.js'
import FavoriteButton from './FavoriteButton.jsx'

export default function ConverterForm({ currencies, initialFrom, initialAmount, initialTo, disabled, onSubmit, onChange }) {
  const [values, setValues] = useState({ amount: initialAmount, from: initialFrom, to: initialTo })
  const [errors, setErrors] = useState({})

  function update(changes) {
    setValues((current) => ({ ...current, ...changes }))
    setErrors({})
    onChange()
  }

  function handleSubmit(event) {
    event.preventDefault()
    const parsed = parseAmount(values.amount)
    const nextErrors = {
      amount: parsed.error,
      from: values.from ? undefined : 'Select a currency.',
      to: values.to ? undefined : 'Select a currency.',
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return
    onSubmit({ amount: parsed.amount, from: values.from, to: values.to })
  }

  return (
    <Stack component="form" noValidate onSubmit={handleSubmit} spacing={2}>
      <TextField
        label="Amount"
        value={values.amount}
        disabled={disabled}
        onChange={(event) => update({ amount: event.target.value })}
        error={Boolean(errors.amount)}
        helperText={errors.amount}
        slotProps={{ htmlInput: { inputMode: 'decimal' } }}
      />
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { xs: 'stretch', md: 'center' } }}>
        <CurrencySelect label="From" value={values.from} options={currencies}
          disabled={disabled} error={errors.from} onChange={(from) => update({ from })} />
        <IconButton aria-label="Swap currencies" disabled={disabled} sx={{ alignSelf: 'center', transform: { xs: 'rotate(90deg)', md: 'none' } }}
          onClick={() => update({ from: values.to, to: values.from })}>
          <SwapHoriz />
        </IconButton>
        <CurrencySelect label="To" value={values.to} options={currencies}
          disabled={disabled} error={errors.to} onChange={(to) => update({ to })} />
      </Stack>
          <Button type="submit" variant="contained" size="large" disabled={disabled}>
        Convert
      </Button>
      <FavoriteButton from={values.from} to={values.to} disabled={disabled} />
    </Stack>
  )
}