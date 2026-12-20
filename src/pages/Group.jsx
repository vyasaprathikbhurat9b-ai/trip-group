import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ensureSession, supabase } from '../lib/supabase.js'
import { formatRupees } from '../lib/money.js'
import { summarize } from '../lib/settle.js'
import Avatar from '../components/Avatar.jsx'
import ExpenseRow from '../components/ExpenseRow.jsx'
import TripTabs from '../components/TripTabs.jsx'

// ---------- date helpers ----------
function toDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function dayLabel(key) {
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)

  if (key === toDateKey(today)) return 'Today'
  if (key === toDateKey(yesterday)) return 'Yesterday'

  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

// ---------- the screen, once the data has loaded ----------
function GroupView({ group, members, expenses, myUserId }) {
  const [copied, setCopied] = useState(false)

  const me = members.find((m) => m.user_id === myUserId)

  const indexById = useMemo(
    () => Object.fromEntries(members.map((m, i) => [m.id, i])),
    [members]
  )
  const memberById = useMemo(
    () => Object.fromEntries(members.map((m) => [m.id, m])),
    [members]
  )

  const { totals, totalPaise } = useMemo(
    () => summarize(members, expenses),
    [members, expenses]
  )
  const mine = (me && totals[me.id]) || { paid: 0, share: 0, balance: 0 }

  // Expenses arrive newest first, so same-day ones sit together.
  const days = useMemo(() => {
    const result = []
    for (const e of expenses) {
      let day = result[result.length - 1]
      if (!day || day.key !== e.expense_date) {
        day = { key: e.expense_date, items: [], total: 0 }
        result.push(day)
      }
      day.items.push(e)
      day.total += e.amount_paise
    }
    return result
  }, [expenses])

  const inviteLink = `${window.location.origin}/join/${group.invite_code}`

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(inviteLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this invite link:', inviteLink)
    }
  }

  let headline = "You're all settled"
  let headlineAmount = formatRupees(0)
  let headlineClass = 'muted'
  if (mine.balance < 0) {
    headline = 'You owe, as of now'
    headlineAmount = formatRupees(-mine.balance)
    headlineClass = 'owe'
  } else if (mine.balance > 0) {
    headline = 'You get back, as of now'
    headlineAmount = formatRupees(mine.balance)
    headlineClass = 'get'
  }

  return (
    <div className="screen">
      {/* app bar */}
      <div className="appbar">
        <Link to="/" className="icon-btn" aria-label="Back to home">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>
        <div className="appbar-title">
          <div className="display" style={{ fontSize: 20, lineHeight: 1.15 }}>{group.name}</div>
          <div className="muted" style={{ fontSize: 13 }}>
            {members.length} {members.length === 1 ? 'friend' : 'friends'}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', flex: 'none' }}>
          {members.slice(0, 4).map((m, i) => (
            <span
              key={m.id}
              style={{ marginLeft: i === 0 ? 0 : -8, border: '2px solid var(--bg)', borderRadius: '50%', display: 'flex' }}
            >
              <Avatar name={m.name} index={i} size={30} />
            </span>
          ))}
        </div>
      </div>
      <TripTabs groupId={group.id} active="expenses" />
      <div className="screen-body" style={{ gap: 10, paddingTop: 12 }}>
        {/* balance summary */}
        <div className="card" style={{ borderRadius: 20, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="muted" style={{ fontSize: 13 }}>{headline}</span>
              <span className={`display ${headlineClass}`} style={{ fontSize: 36, lineHeight: 1.1 }}>
                {headlineAmount}
              </span>
            </div>
            <Link to={`/g/${group.id}/settle`} className="btn btn-outline btn-small">Settle up</Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 8,
              borderTop: '1px solid var(--line)',
              paddingTop: 12,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="muted" style={{ fontSize: 12 }}>Trip total</span>
              <span style={{ fontSize: 15, fontWeight: 600 }}>{formatRupees(totalPaise)}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="muted" style={{ fontSize: 12 }}>Your share</span>
              <span style={{ fontSize: 15, fontWeight: 600 }}>{formatRupees(mine.share)}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="muted" style={{ fontSize: 12 }}>You paid</span>
              <span style={{ fontSize: 15, fontWeight: 600 }}>{formatRupees(mine.paid)}</span>
            </div>
          </div>
        </div>

        {/* invite */}
        <div
          className="card"
          style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 10px 10px 14px' }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>Invite friends</div>
            <div
              className="muted"
              style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              {inviteLink}
            </div>
          </div>
          <button type="button" className="btn btn-outline btn-small" onClick={copyLink}>
            {copied ? 'Copied!' : 'Copy link'}
          </button>
        </div>

        {/* expenses */}
        {days.length === 0 && (
          <div className="card" style={{ padding: 24, textAlign: 'center' }}>
            <p style={{ fontWeight: 600 }}>No expenses yet</p>
            <p className="muted" style={{ fontSize: 14, marginTop: 4 }}>
              Add the first one when someone pays for something.
            </p>
          </div>
        )}

        {days.map((day) => (
          <div key={day.key} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '2px 4px 0' }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{dayLabel(day.key)}</span>
              <span className="muted" style={{ fontSize: 13 }}>{formatRupees(day.total)}</span>
            </div>
            <div className="card">
              {day.items.map((e) => {
                const payer = memberById[e.paid_by]
                return (
                  <ExpenseRow
                    key={e.id}
                    description={e.description}
                    amountPaise={e.amount_paise}
                    payerName={payer ? payer.name : 'Someone'}
                    payerIndex={indexById[e.paid_by] ?? 0}
                    isYou={me ? e.paid_by === me.id : false}
                    splitCount={e.splits.length}
                    flagged={e.is_flagged}
                  />
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* bottom bar */}
      <div className="bottom-bar">
        <Link to={`/g/${group.id}/add`} className="btn btn-primary btn-block">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add expense
        </Link>
      </div>
    </div>
  )
}

// ---------- loads the data and keeps it live ----------
export default function Group() {
  const { groupId } = useParams()
  const [state, setState] = useState({ status: 'loading' })

  const load = useCallback(async () => {
    const session = await ensureSession()

    const [groupRes, membersRes, expensesRes] = await Promise.all([
      supabase.from('groups').select('id, name, invite_code').eq('id', groupId).maybeSingle(),
      supabase.from('members').select('id, name, user_id, created_at').eq('group_id', groupId).order('created_at'),
      supabase
        .from('expenses')
        .select('id, description, amount_paise, paid_by, expense_date, is_flagged, created_at, expense_splits(member_id, share_paise)')
        .eq('group_id', groupId)
        .order('expense_date', { ascending: false })
        .order('created_at', { ascending: false }),
    ])

    if (groupRes.error || !groupRes.data) {
      setState({ status: 'missing' })
      return
    }

    if (membersRes.error || expensesRes.error) {
      console.error(membersRes.error || expensesRes.error)
      setState({ status: 'error' })
      return
    }

    setState({
      status: 'ready',
      group: groupRes.data,
      members: membersRes.data,
      expenses: expensesRes.data.map((e) => ({ ...e, splits: e.expense_splits ?? [] })),
      myUserId: session.user.id,
    })
  }, [groupId])

  useEffect(() => {
    load()

    // Reload whenever anyone in the group adds, changes or removes something.
    const channel = supabase
      .channel(`group-${groupId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'expenses', filter: `group_id=eq.${groupId}` }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'members', filter: `group_id=eq.${groupId}` }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'expense_splits' }, load)
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [groupId, load])

  if (state.status === 'loading') {
    return (
      <div className="screen" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <p className="muted">Loading...</p>
      </div>
    )
  }

  if (state.status === 'missing' || state.status === 'error') {
    return (
      <div
        className="screen"
        style={{ justifyContent: 'center', alignItems: 'center', gap: 16, padding: 24, textAlign: 'center' }}
      >
        <h1 className="display" style={{ fontSize: 28 }}>
          {state.status === 'missing' ? "We couldn't find this group" : 'Something went wrong'}
        </h1>
        <p className="muted">
          {state.status === 'missing'
            ? 'You may need an invite link from someone in the group.'
            : 'Please reload the page and try again.'}
        </p>
        <Link to="/" className="btn btn-outline">Go to the home page</Link>
      </div>
    )
  }

  return (
    <GroupView
      group={state.group}
      members={state.members}
      expenses={state.expenses}
      myUserId={state.myUserId}
    />
  )
}