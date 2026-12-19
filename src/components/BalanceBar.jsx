import Avatar from './Avatar.jsx'
import { formatRupees } from '../lib/money.js'

// One person's balance: "gets back ₹1,100" or "owes ₹600", with a bar
// that shows how big it is compared with the biggest balance in the group.
export default function BalanceBar({ name, index, balancePaise, maxPaise, isYou }) {
  const amount = Math.abs(balancePaise)
  const isSettled = balancePaise === 0
  const gets = balancePaise > 0

  const label = isSettled
    ? 'all settled'
    : gets
      ? `${isYou ? 'get back' : 'gets back'} ${formatRupees(amount)}`
      : `${isYou ? 'owe' : 'owes'} ${formatRupees(amount)}`

  // The biggest balance fills the bar. Small ones still get a sliver so they're visible.
  const percent = isSettled || maxPaise === 0 ? 0 : Math.max(3, (amount / maxPaise) * 100)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Avatar name={name} index={index} size={26} />
        <span style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>{isYou ? 'You' : name}</span>
        <span
          className={isSettled ? 'muted' : gets ? 'get' : 'owe'}
          style={{ fontSize: 14, fontWeight: 600 }}
        >
          {label}
        </span>
      </div>

      <div
        aria-hidden="true"
        style={{ height: 6, borderRadius: 3, background: '#eceae3' }}
      >
        <div
          style={{
            width: `${percent}%`,
            height: 6,
            borderRadius: 3,
            background: gets ? 'var(--get)' : 'var(--owe)',
          }}
        />
      </div>
    </div>
  )
}