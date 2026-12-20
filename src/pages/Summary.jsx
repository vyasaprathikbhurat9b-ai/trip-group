import { Fragment, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ensureSession, supabase } from '../lib/supabase.js'
import { formatRupees } from '../lib/money.js'
import { summarize } from '../lib/settle.js'
import Avatar from '../components/Avatar.jsx'
import TripTabs from '../components/TripTabs.jsx'

function formatDate(key, withYear = false) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
  })
}

function formatDay(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

// Each group gets one feel-good line. It's picked from the group id, so it
// looks random but stays the same every time that group's summary is opened.
function pickTagline(seed, count) {
  const friends = count === 1 ? 'one friend' : `${count} friends`
  const people = count === 1 ? '1 person' : `${count} people`

  const lines = [
    `A lifetime memory of ${friends}`,
    `${people} and unlimited fun`,
    'An unforgettable experience',
    'Good company, great memories',
    'Better together, every mile',
    'Memories made, bills sorted',
    'Same crew, new stories',
    'One trip, endless stories',
  ]

  let hash = 0
  for (const ch of String(seed)) hash = (hash * 31 + ch.charCodeAt(0)) % 100003
  return lines[hash % lines.length]
}

const th = (align) => ({
  textAlign: align,
  padding: '10px 12px',
  fontSize: 12,
  fontWeight: 600,
  color: 'var(--muted)',
  background: '#faf9f6',
  borderBottom: '1px solid var(--line)',
})

const td = (align, extra = {}) => ({
  textAlign: align,
  padding: '10px 12px',
  fontSize: 14,
  borderBottom: '1px solid var(--line-soft)',
  ...extra,
})

// Cells of the expense table are a little tighter, so the name gets more room.
const tight = { padding: '10px 10px', whiteSpace: 'nowrap' }

const dayCell = (align) => ({
  textAlign: align,
  padding: '8px 10px',
  fontSize: 12,
  fontWeight: 600,
  color: 'var(--muted)',
  background: '#f3f1ea',
  borderBottom: '1px solid var(--line-soft)',
})

function Section({ title, children, keepTogether = true }) {
  return (
    <section
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        breakInside: keepTogether ? 'avoid' : 'auto',
      }}
    >
      <h2 className="field-label" style={{ padding: '0 2px' }}>{title}</h2>
      {children}
    </section>
  )
}

// The two overlapping circles from the favicon.
function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <circle cx="11" cy="15" r="9" fill="#2B5BD7" />
      <circle cx="19" cy="15" r="9" fill="#B84F08" fillOpacity="0.85" />
    </svg>
  )
}

// A row of small overlapping coloured circles, one per person.
function AvatarStack({ ids, memberById, indexById }) {
  const max = 6
  const shown = ids.slice(0, max)
  const extra = ids.length - shown.length
  const names = ids.map((id) => memberById[id]?.name ?? 'Someone').join(', ')

  return (
    <span role="img" aria-label={names} style={{ display: 'inline-flex', alignItems: 'center' }}>
      {shown.map((id, i) => (
        <span
          key={id}
          title={memberById[id]?.name}
          style={{
            marginLeft: i === 0 ? 0 : -6,
            border: '2px solid #fff',
            borderRadius: '50%',
            display: 'flex',
          }}
        >
          <Avatar name={memberById[id]?.name} index={indexById[id] ?? 0} size={24} />
        </span>
      ))}
      {extra > 0 && (
        <span className="muted" style={{ fontSize: 12, marginLeft: 6 }}>+{extra}</span>
      )}
    </span>
  )
}

export default function Summary() {
  const { groupId } = useParams()
  const [state, setState] = useState({ status: 'loading' })

  useEffect(() => {
    let cancelled = false

    async function load() {
      const session = await ensureSession()

      const [groupRes, membersRes, expensesRes] = await Promise.all([
        supabase.from('groups').select('name').eq('id', groupId).maybeSingle(),
        supabase.from('members').select('id, name, user_id').eq('group_id', groupId).order('created_at'),
        supabase
          .from('expenses')
          .select('id, description, paid_by, amount_paise, expense_date, is_flagged, created_at, expense_splits(member_id, share_paise)')
          .eq('group_id', groupId)
          .order('expense_date', { ascending: true })
          .order('created_at', { ascending: true }),
      ])

      if (cancelled) return

      const me = membersRes.data?.find((m) => m.user_id === session.user.id)

      if (groupRes.error || !groupRes.data || membersRes.error || !me) {
        setState({ status: 'missing' })
        return
      }

      if (expensesRes.error) {
        console.error(expensesRes.error)
        setState({ status: 'error' })
        return
      }

      setState({
        status: 'ready',
        groupName: groupRes.data.name,
        members: membersRes.data,
        me,
        expenses: expensesRes.data.map((e) => ({ ...e, splits: e.expense_splits ?? [] })),
      })
    }

    load()

    return () => {
      cancelled = true
    }
  }, [groupId])

  const summary = useMemo(
    () => (state.status === 'ready' ? summarize(state.members, state.expenses) : null),
    [state]
  )

  if (state.status === 'loading') {
    return (
      <div className="screen" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <p className="muted">Loading...</p>
      </div>
    )
  }

  if (state.status !== 'ready') {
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

  const { members, me, groupName, expenses } = state
  const { totals, payments, totalPaise } = summary

  const indexById = Object.fromEntries(members.map((m, i) => [m.id, i]))
  const memberById = Object.fromEntries(members.map((m) => [m.id, m]))

  const people = members
    .map((m) => ({ member: m, index: indexById[m.id], ...totals[m.id] }))
    .sort((a, b) => b.balance - a.balance)

  // Expenses are already oldest first, so same-day ones sit together.
  const days = []
  for (const e of expenses) {
    let day = days[days.length - 1]
    if (!day || day.key !== e.expense_date) {
      day = { key: e.expense_date, items: [], total: 0 }
      days.push(day)
    }
    day.items.push(e)
    day.total += e.amount_paise
  }

  let dateRange = ''
  if (days.length === 1) {
    dateRange = formatDate(days[0].key, true)
  } else if (days.length > 1) {
    dateRange = `${formatDate(days[0].key)} to ${formatDate(days[days.length - 1].key, true)}`
  }

  const tagline = pickTagline(groupId, members.length)

  return (
    <div className="screen">
      {/* app bar */}
      <div className="appbar no-print">
        <Link to="/" className="icon-btn" aria-label="Back to home">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>
        <span className="appbar-title display" style={{ fontSize: 20 }}>{groupName}</span>
      </div>

      <TripTabs groupId={groupId} active="summary" />

      <div className="screen-body" style={{ gap: 18, paddingTop: 16 }}>
        {/* header: trip name and tagline on the left, Trip Group brand at the top right */}
        <header style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h1 className="display" style={{ fontSize: 32, lineHeight: 1.1 }}>{groupName}</h1>
            <p style={{ fontSize: 15, fontWeight: 500, color: 'var(--primary)', marginTop: 6 }}>{tagline}</p>
            {dateRange && (
              <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>{dateRange}</p>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 'none' }}>
            <Logo />
            <span className="display" style={{ fontSize: 18, fontWeight: 700 }}>Trip Group</span>
          </div>
        </header>

        {/* headline numbers */}
        <div
          className="card"
          style={{
            padding: 16,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: 8,
            breakInside: 'avoid',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="muted" style={{ fontSize: 12 }}>Total spent</span>
            <span className="display" style={{ fontSize: 22 }}>{formatRupees(totalPaise)}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="muted" style={{ fontSize: 12 }}>Expenses</span>
            <span className="display" style={{ fontSize: 22 }}>{expenses.length}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="muted" style={{ fontSize: 12 }}>Per person</span>
            <span className="display" style={{ fontSize: 22 }}>
              {formatRupees(members.length > 0 ? Math.round(totalPaise / members.length) : 0)}
            </span>
          </div>
        </div>

        {/* per person */}
        <Section title="Who paid what">
          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
              <thead>
                <tr>
                  <th scope="col" style={th('left')}>Friend</th>
                  <th scope="col" style={th('right')}>Paid</th>
                  <th scope="col" style={th('right')}>Share</th>
                  <th scope="col" style={th('right')}>Balance</th>
                </tr>
              </thead>
              <tbody>
                {people.map((p) => (
                  <tr key={p.member.id}>
                    <th scope="row" style={td('left', { fontWeight: 500 })}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Avatar name={p.member.name} index={p.index} size={24} />
                        {p.member.id === me.id ? `${p.member.name} (you)` : p.member.name}
                      </div>
                    </th>
                    <td style={td('right')}>{formatRupees(p.paid)}</td>
                    <td style={td('right')}>{formatRupees(p.share)}</td>
                    <td
                      style={td('right', {
                        fontWeight: 600,
                        color: p.balance > 0 ? 'var(--get)' : p.balance < 0 ? 'var(--owe)' : 'var(--muted)',
                      })}
                    >
                      {p.balance > 0 ? '+' : p.balance < 0 ? '-' : ''}
                      {formatRupees(Math.abs(p.balance))}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" style={{ ...td('left', { fontWeight: 600 }), background: '#faf9f6', borderBottom: 0 }}>Total</th>
                  <td style={{ ...td('right', { fontWeight: 600 }), background: '#faf9f6', borderBottom: 0 }}>{formatRupees(totalPaise)}</td>
                  <td style={{ ...td('right', { fontWeight: 600 }), background: '#faf9f6', borderBottom: 0 }}>{formatRupees(totalPaise)}</td>
                  <td style={{ ...td('right', { fontWeight: 600 }), background: '#faf9f6', borderBottom: 0 }}>₹0</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Section>

        {/* settle up */}
        <Section title="To settle up">
          <div className="card">
            {payments.length === 0 && (
              <div className="row">
                <span className="muted" style={{ fontSize: 14 }}>
                  {expenses.length === 0 ? 'Nothing to settle yet.' : "Everyone's settled up."}
                </span>
              </div>
            )}
            {payments.map((p) => (
              <div key={`${p.from}-${p.to}`} className="row" style={{ minHeight: 50 }}>
                <span style={{ flex: 1, fontSize: 14 }}>
                  {memberById[p.from].name} pays {memberById[p.to].name}
                </span>
                <span style={{ fontSize: 15, fontWeight: 600 }}>{formatRupees(p.amount_paise)}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* every expense, one table, oldest first */}
        <Section title="Every expense, day by day" keepTogether={false}>
          {days.length === 0 && <p className="muted" style={{ fontSize: 14 }}>No expenses yet.</p>}

          {days.length > 0 && (
            <div className="card" style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
                <thead>
                  <tr>
                    <th scope="col" style={{ ...th('left'), padding: '10px 10px' }}>Name</th>
                    <th scope="col" style={{ ...th('center'), ...tight }}>Paid by</th>
                    <th scope="col" style={{ ...th('left'), ...tight }}>Split with</th>
                    <th scope="col" style={{ ...th('right'), ...tight }}>Amt</th>
                  </tr>
                </thead>
                <tbody>
                  {days.map((day, dayIndex) => (
                    <Fragment key={day.key}>
                      <tr>
                        <th scope="colgroup" colSpan={3} style={dayCell('left')}>{formatDay(day.key)}</th>
                        <td style={dayCell('right')}>{formatRupees(day.total)}</td>
                      </tr>

                      {day.items.map((e, i) => {
                        const payer = memberById[e.paid_by]
                        const splitIds = e.splits
                          .map((s) => s.member_id)
                          .sort((a, b) => (indexById[a] ?? 0) - (indexById[b] ?? 0))
                        const isLast = dayIndex === days.length - 1 && i === day.items.length - 1
                        const line = isLast ? 'none' : '1px solid var(--line-soft)'

                        return (
                          <tr key={e.id}>
                            <th scope="row" style={td('left', { fontWeight: 500, padding: '10px 10px', borderBottom: line })}>
                              {e.description}
                              {e.is_flagged && (
                                <span className="owe" style={{ fontSize: 12, fontWeight: 400 }}> · flagged</span>
                              )}
                            </th>
                            <td style={td('center', { ...tight, borderBottom: line })}>
                              <span
                                role="img"
                                aria-label={payer?.name ?? 'Someone'}
                                title={payer?.name}
                                style={{ display: 'inline-flex' }}
                              >
                                <Avatar name={payer?.name} index={indexById[e.paid_by] ?? 0} size={24} />
                              </span>
                            </td>
                            <td style={td('left', { ...tight, borderBottom: line })}>
                              <AvatarStack ids={splitIds} memberById={memberById} indexById={indexById} />
                            </td>
                            <td style={td('right', { ...tight, fontWeight: 600, borderBottom: line })}>
                              {formatRupees(e.amount_paise)}
                            </td>
                          </tr>
                        )
                      })}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>

        <p className="muted" style={{ fontSize: 12 }}>
          Balance = what a person paid, minus their share of everything.
        </p>
      </div>

      {/* bottom bar */}
      <div className="bottom-bar no-print">
        <button type="button" className="btn btn-primary btn-block" onClick={() => window.print()}>
          Save as PDF
        </button>
        <p className="muted" style={{ fontSize: 12, textAlign: 'center', marginTop: 8 }}>
          In the window that opens, choose "Save as PDF" as the destination.
        </p>
      </div>
    </div>
  )
}