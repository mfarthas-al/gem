/** Indicative LKR rate for the prototype. */
export const LKR_RATE = 300

export const usd = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

export const lkr = (n: number) =>
  `LKR ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n * LKR_RATE)}`

export const ct = (n: number) => `${n.toFixed(2)} ct`

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
