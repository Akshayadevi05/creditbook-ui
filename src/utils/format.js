
const moneyFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

// Format money
export const money = (n) => moneyFormat.format(Number(n || 0))

// Format date
export const dateText = (d) =>
  d
    ? new Date(d).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '-'

// Convert date to yyyy-MM-dd
export function toISO(date) {
  const shifted = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  )
  return shifted.toISOString().slice(0, 10)
}

export const todayISO = () => toISO(new Date())

// Add days to a date
export function addDays(iso, days) {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return toISO(d)
}

// Convert Axios error into readable message
export function errorMessage(err) {
  const data = err?.response?.data

  if (data?.errors && Object.keys(data.errors).length > 0) {
    return Object.values(data.errors).join('. ')
  }

  if (data?.message) return data.message

  if (err?.response) {
    return 'Something went wrong (' + err.response.status + ')'
  }

  return 'Cannot reach the server. Is the backend running?'
}
