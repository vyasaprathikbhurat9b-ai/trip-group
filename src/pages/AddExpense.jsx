import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ensureSession, supabase } from '../lib/supabase.js'
import { formatRupees, splitEqually, toPaise } from '../lib/money.js'
import PersonChip from '../components/PersonChip.jsx'

// Today's date as YYYY-MM-DD in the user's own timezone.
function todayKey() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export default function AddExpense() {
  const { groupId } = useParams()
  const navigate = useNavigate()

  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'missing'
  const [groupName, setGroupName] = useState('')
  const [members, setMembers] = useState([])
  const [meId, setMeId] = useState(null)

  const [amountText, setAmountText] = useState('')
  const [description, setDescription] = useState('')
  const [paidBy, setPaidBy] = useState(null)
  const [splitIds, setSplitIds] = useState([])
  const [date, setDate] = useState(todayKey())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      const session = await ensureSession()

      const [groupRes, membersRes] = await Promise.all([
        supabase.from('groups').select('name').eq('id', groupId).maybeSingle(),
        supabase.from('members').select('id, name, user_id').eq('group_id', groupId).order('created_at'),
      ])

      if (cancelled) return

      const me = membersRes.data?.find((m) => m.user_id === session.user.id)

      if (groupRes.error || !groupRes.data || membersRes.error || !me) {
        setStatus('missing')
        return
      }

      setGroupName(groupRes.data.name)
      setMembers(membersRes.data)
      setMeId(me.id)
      setPaidBy(me.id) // you paid, unless you pick someone else
      setSplitIds(membersRes.data.map((m) => m.id)) // everyone included by default
      setStatus('ready')
    }

    load()

    return () => {
      cancelled = true
    }
  }, [groupId])

  const amountPaise = toPaise(amountText)
  const allSelected = splitIds.length === members.length

  const canSave =
    amountPaise !== null &&
    description.trim() !== '' &&
    splitIds.length > 0 &&
    paidBy !== null &&
    date !== '' &&
    !saving

  let perPerson = '—'
  if (amountPaise !== null && splitIds.length > 0) {
    const shares = splitEqually(amountPaise, splitIds.length)
    const even = shares[0] === shares[shares.length - 1]
    perPerson = `${even ? '' : 'about '}${formatRupees(shares[0])} each`
  }

  function toggleSplit(id) {
    setSplitIds((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
    )
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSave) return

    setSaving(true)
    setError('')

    const { error: rpcError } = await supabase.rpc('add_expense', {
      p_group_id: groupId,
      p_description: description,
      p_amount_paise: amountPaise,
      p_paid_by: paidBy,
      p_expense_date: date,
      p_member_ids: members.filter((m) => splitIds.includes(m.id)).map((m) => m.id),
    })

    if (rpcError) {
      console.error(rpcError)
      setError("Couldn't save the expense. Please try again.")
      setSaving(false)
      return
    }

    navigate(`/g/${groupId}`)
  }

  if (status === 'loading') {
    return (
      <div className="screen" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <p className="muted">Loading...</p>
      </div>
    )
  }

  if (status === 'missing') {
    return (
      <div
        className="screen"
        style={{ justifyContent: 'center', alignItems: 'center', gap: 16, padding: 24, textAlign: 'center' }}
      >
        <h1 className="display" style={{ fontSize: 28 }}>We couldn't find this group</h1>
        <p className="muted">You may need an invite link from someone in the group.</p>
        <Link to="/" className="btn btn-outline">Go to the home page</Link>
      </div>
    )
  }

  return (
    <form className="screen" onSubmit={handleSubmit}>
      {/* app bar */}
      <div className="appbar">
        <Link to={`/g/${groupId}`} className="icon-btn" aria-label="Close">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </Link>
        <span className="appbar-title display" style={{ fontSize: 20 }}>Add expense</span>
        <span className="muted" style={{ fontSize: 13 }}>{groupName}</span>
      </div>

      <div className="screen-body" style={{ gap: 18 }}>
        {/* amount */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label className="field-label" htmlFor="amount">Amount</label>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              borderBottom: '2px solid var(--primary)',
              paddingBottom: 4,
            }}
          >
            <span className="display muted" style={{ fontSize: 36, fontWeight: 600 }}>₹</span>
            <input
              id="amount"
              type="text"
              inputMode="decimal"
              placeholder="0"
              autoFocus
              value={amountText}
              onChange={(e) => setAmountText(e.target.value)}
              className="display"
              style={{
                flex: 1,
                minWidth: 0,
                border: 0,
                outline: 0,
                background: 'transparent',
                fontSize: 56,
                lineHeight: 1.1,
                padding: 0,
              }}
            />
          </div>
          {amountText.trim() !== '' && amountPaise === null && (
            <p className="error-text">Enter an amount like 450 or 450.50</p>
          )}
        </div>

        {/* description */}
        <div className="field">
          <label className="field-label" htmlFor="description">What was it for?</label>
          <input
            id="description"
            className="input"
            type="text"
            placeholder="Lunch at the beach cafe"
            maxLength={120}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* paid by */}
        <div className="field">
          <span className="field-label">Paid by</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '12px 8px' }}>
            {members.map((m, i) => (
              <PersonChip
                key={m.id}
                name={m.name}
                index={i}
                isYou={m.id === meId}
                selected={paidBy === m.id}
                onClick={() => setPaidBy(m.id)}
              />
            ))}
          </div>
        </div>

        {/* split between */}
        <div className="field">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="field-label">Split between</span>
            <button
              type="button"
              onClick={() => setSplitIds(allSelected ? [] : members.map((m) => m.id))}
              style={{ border: 0, background: 'transparent', color: 'var(--primary)', fontSize: 13, fontWeight: 600, minHeight: 32 }}
            >
              {allSelected ? 'Clear all' : 'Select everyone'}
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '12px 8px' }}>
            {members.map((m, i) => (
              <PersonChip
                key={m.id}
                name={m.name}
                index={i}
                isYou={m.id === meId}
                showCheck
                selected={splitIds.includes(m.id)}
                onClick={() => toggleSplit(m.id)}
              />
            ))}
          </div>
          <div
            className="card"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              minHeight: 44,
              padding: '0 14px',
              borderRadius: 12,
            }}
          >
            <span className="muted" style={{ fontSize: 14 }}>
              Split equally between {splitIds.length}
            </span>
            <span style={{ fontSize: 15, fontWeight: 600 }}>{perPerson}</span>
          </div>
        </div>

        {/* date */}
        <div className="field">
          <label className="field-label" htmlFor="date">When</label>
          <input
            id="date"
            className="input"
            type="date"
            max={todayKey()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <span className="muted" style={{ fontSize: 12 }}>Forgot to log earlier? Pick any past day.</span>
        </div>

        {error && <p className="error-text" role="alert">{error}</p>}
      </div>

      <div className="bottom-bar">
        <button type="submit" className="btn btn-primary btn-block" disabled={!canSave}>
          {saving ? 'Saving...' : 'Save expense'}
        </button>
      </div>
    </form>
  )
}