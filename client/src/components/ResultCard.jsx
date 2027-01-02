import { Card, CardContent, Typography } from '@mui/material'
import { formatAmount, formatDate, formatRate } from '../utils/format.js'

export default function ResultCard({ amount, from, to, rate, result, date, decimals = 2 }) {
  return (
    <Card>
      <CardContent>
        <Typography color="text.secondary">
          {formatAmount(amount, from)} equals
        </Typography>
        <Typography variant="h4" component="p" sx={{ my: 1, overflowWrap: 'anywhere' }}>
          {formatAmount(result, to, decimals)}
        </Typography>
        <Typography>1 {from} = {formatRate(rate)} {to}</Typography>
        <Typography variant="body2" color="text.secondary">
          Rate date: {formatDate(date)}
        </Typography>
      </CardContent>
    </Card>
  )
}