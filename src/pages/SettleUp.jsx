import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ensureSession, supabase } from '../lib/supabase.js'
import { formatRupees } from '../lib/money.js'
import { summarize } from '../lib/settle.js'
import Avatar from '../components/Avatar.jsx'
import BalanceBar from '../components/BalanceBar.jsx'

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5b606b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

export default function SettleUp() {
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
          .select('id, paid_by, amount_paise, expense_splits(member_id, share_paise)')
          .eq('group_id', groupId),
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

  const balances = members
    .map((m) => ({ member: m, index: indexById[m.id], balance: totals[m.id].balance }))
    .sort((a, b) => b.balance - a.balance)
  const maxPaise = Math.max(0, ...balances.map((b) => Math.abs(b.balance)))

  const youPay = payments.filter((p) => p.from === me.id)
  const others = payments.filter((p) => p.from !== me.id)

  function sentence(p) {
    const from = memberById[p.from]
    const to = memberById[p.to]
    if (p.from === me.id) return `You pay ${to.name}`
    if (p.to === me.id) return `${from.name} pays you`
    return `${from.name} pays ${to.name}`
  }

  let heading = 'Nothing to settle yet'
  if (expenses.length > 0 && payments.length === 0) heading = "Everyone's settled up"
  if (payments.length === 1) heading = '1 payment settles everyone'
  if (payments.length > 1) heading = `${payments.length} payments settle everyone`

  return (
    <div className="screen">
      {/* app bar */}
      <div className="appbar">
        <Link to={`/g/${groupId}`} className="icon-btn" aria-label="Back to the group">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>
        <span className="appbar-title display" style={{ fontSize: 20 }}>Settle up</span>
        <span className="muted" style={{ fontSize: 13 }}>{groupName}</span>
      </div>

      <div className="screen-body" style={{ gap: 14, paddingTop: 6 }}>
        {/* heading */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '0 2px' }}>
          <h1 className="display" style={{ fontSize: 28, lineHeight: 1.1 }}>{heading}</h1>
          <p className="muted" style={{ fontSize: 14 }}>
            {expenses.length === 0
              ? 'Add an expense first, then come back here.'
              : 'Based on everything logged so far, in the fewest payments.'}
          </p>
        </div>

        {/* who pays whom */}
        {payments.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="field-label" style={{ padding: '0 2px' }}>Who pays whom</span>

            {youPay.map((p) => (
              <div
                key={`${p.from}-${p.to}`}
                className="card"
                style={{ border: '2px solid var(--primary)', borderRadius: 18, padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 'none' }}>
                    <Avatar name={memberById[p.from].name} index={indexById[p.from]} size={34} />
                    <Arrow />
                    <Avatar name={memberById[p.to].name} index={indexById[p.to]} size={34} />
                  </div>
                  <span style={{ flex: 1, fontSize: 15, fontWeight: 500 }}>{sentence(p)}</span>
                  <span className="display" style={{ fontSize: 22 }}>{formatRupees(p.amount_paise)}</span>
                </div>
                <p className="muted" style={{ fontSize: 13 }}>
                  Pay {memberById[p.to].name} {formatRupees(p.amount_paise)} in your UPI app.
                </p>
              </div>
            ))}

            {others.length > 0 && (
              <div className="card">
                {others.map((p) => (
                  <div key={`${p.from}-${p.to}`} className="row" style={{ minHeight: 54 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 'none' }}>
                      <Avatar name={memberById[p.from].name} index={indexById[p.from]} size={30} />
                      <Arrow />
                      <Avatar name={memberById[p.to].name} index={indexById[p.to]} size={30} />
                    </div>
                    <span style={{ flex: 1, fontSize: 14 }}>{sentence(p)}</span>
                    <span style={{ fontSize: 15, fontWeight: 600 }}>{formatRupees(p.amount_paise)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* balances */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="field-label" style={{ padding: '0 2px' }}>Where everyone stands</span>
          <div className="card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {balances.map((b) => (
              <BalanceBar
                key={b.member.id}
                name={b.member.name}
                index={b.index}
                balancePaise={b.balance}
                maxPaise={maxPaise}
                isYou={b.member.id === me.id}
              />
            ))}
          </div>
        </div>

        {/* how it adds up */}
        <p className="muted" style={{ fontSize: 13, padding: '0 4px' }}>
          Total spent: {formatRupees(totalPaise)}. Each balance is what that person paid, minus their share of everything. Every entry is visible to everyone in the group.
        </p>
      </div>
    </div>
  )
}