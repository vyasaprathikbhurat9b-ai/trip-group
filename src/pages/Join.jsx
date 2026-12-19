import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import Avatar from '../components/Avatar.jsx'

function describeMembers(names) {
  if (names.length === 0) return ''
  if (names.length === 1) return `${names[0]} is already in.`
  if (names.length === 2) return `${names[0]} and ${names[1]} are already in.`
  if (names.length === 3) return `${names[0]}, ${names[1]} and ${names[2]} are already in.`
  return `${names[0]}, ${names[1]} and ${names.length - 2} others are already in.`
}

export default function Join() {
  const { code } = useParams()
  const navigate = useNavigate()

  // undefined = still loading, null = invite not found
  const [preview, setPreview] = useState(undefined)
  const [yourName, setYourName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    supabase.rpc('preview_group', { p_invite_code: code }).then(({ data, error: rpcError }) => {
      if (cancelled) return
      if (rpcError) console.error(rpcError)
      setPreview(rpcError ? null : data)
    })

    return () => {
      cancelled = true
    }
  }, [code])

  const canSubmit = yourName.trim() !== '' && !saving

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSubmit) return

    setSaving(true)
    setError('')

    const { data: groupId, error: rpcError } = await supabase.rpc('join_group', {
      p_invite_code: code,
      p_member_name: yourName,
    })

    if (rpcError) {
      console.error(rpcError)
      setError("Couldn't join the group. Please try again.")
      setSaving(false)
      return
    }

    navigate(`/g/${groupId}`)
  }

  if (preview === undefined) {
    return (
      <div className="screen" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <p className="muted">Loading invite...</p>
      </div>
    )
  }

  if (preview === null) {
    return (
      <div
        className="screen"
        style={{ justifyContent: 'center', alignItems: 'center', gap: 16, padding: 24, textAlign: 'center' }}
      >
        <h1 className="display" style={{ fontSize: 28 }}>This invite link isn't valid</h1>
        <p className="muted">Ask your friend to send the link again.</p>
        <Link to="/" className="btn btn-outline">Go to the home page</Link>
      </div>
    )
  }

  const names = preview.members ?? []

  return (
    <div className="screen" style={{ padding: '32px 24px' }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
          <circle cx="11" cy="15" r="9" fill="#2B5BD7" />
          <circle cx="19" cy="15" r="9" fill="#B84F08" fillOpacity="0.85" />
        </svg>
        <span className="display" style={{ fontSize: 19 }}>Trip Group</span>
      </Link>

      <form
        onSubmit={handleSubmit}
        style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 30 }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <p className="muted">
            {names[0] ? `${names[0]} invited you to join` : 'You are invited to join'}
          </p>
          <h1 className="display" style={{ fontSize: 52, lineHeight: 1.02, letterSpacing: '-0.03em' }}>
            {preview.name}
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {names.slice(0, 4).map((name, i) => (
              <span
                key={i}
                style={{
                  marginLeft: i === 0 ? 0 : -12,
                  border: '3px solid var(--bg)',
                  borderRadius: '50%',
                  display: 'flex',
                }}
              >
                <Avatar name={name} index={i} size={40} />
              </span>
            ))}
            <span
              aria-hidden="true"
              style={{
                marginLeft: names.length === 0 ? 0 : -12,
                width: 46,
                height: 46,
                borderRadius: '50%',
                border: '2px dashed var(--person-3)',
                color: 'var(--person-3)',
                background: 'var(--bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                fontSize: 18,
              }}
            >
              ?
            </span>
          </div>
          <p className="muted" style={{ fontSize: 14 }}>
            {describeMembers(names)} You're next.
          </p>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="your-name">Your name</label>
          <input
            id="your-name"
            className="input"
            type="text"
            placeholder="Your name"
            maxLength={40}
            value={yourName}
            onChange={(e) => setYourName(e.target.value)}
          />
        </div>

        {error && <p className="error-text" role="alert">{error}</p>}

        <button type="submit" className="btn btn-primary btn-block" disabled={!canSubmit}>
          {saving ? 'Joining...' : 'Join group'}
        </button>

        <p className="muted" style={{ fontSize: 13 }}>No signup, no password. Your name is all we need.</p>
      </form>
    </div>
  )
}