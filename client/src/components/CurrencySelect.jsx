import { Autocomplete, TextField } from '@mui/material'

export default function CurrencySelect({ label, value, options, onChange, error, disabled }) {
  return (
    <Autocomplete
      fullWidth
      disabled={disabled}
      options={options}
      value={options.find((option) => option.code === value) ?? null}
      onChange={(event, option) => onChange(option?.code ?? '')}
      getOptionLabel={(option) => `${option.code} - ${option.name}`}
      isOptionEqualToValue={(option, selected) => option.code === selected.code}
      renderInput={(params) => (
        <TextField {...params} label={label} error={Boolean(error)} helperText={error} />
      )}
    />
  )
}