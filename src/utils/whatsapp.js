
import { money } from './format'

export function reminderText(customer, shopName) {
  const firstName = customer.name.split(' ')[0]

  return (
    `Vanakkam ${firstName},\n` +
    `Your pending balance at ${shopName} is ${money(customer.pendingBalance)} ` +
    `(including late fine). Please pay at your convenience. Nandri!`
  )
}

export function reminderLink(customer, shopName) {
  const text = encodeURIComponent(reminderText(customer, shopName))
  return `https://wa.me/91${customer.phone}?text=${text}`
}
