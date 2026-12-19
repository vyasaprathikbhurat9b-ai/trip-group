import Avatar from './Avatar.jsx'
import { formatRupees } from '../lib/money.js'

// One expense in the list: who paid, what it was, how it was split, and the amount.
export default function ExpenseRow({
  description,
  amountPaise,
  payerName,
  payerIndex,
  isYou,
  splitCount,
  flagged,
}) {
  return (
    <div className="row">
      <Avatar name={payerName} index={payerIndex} size={34} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 15,
            fontWeight: 500,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {description}
        </div>
        <div className="muted" style={{ fontSize: 12 }}>
          Paid by {isYou ? 'you' : payerName} · split {splitCount}{' '}
          {splitCount === 1 ? 'way' : 'ways'}
          {flagged && <span className="owe"> · flagged</span>}
        </div>
      </div>

      <span style={{ fontSize: 15, fontWeight: 600 }}>{formatRupees(amountPaise)}</span>
    </div>
  )
}