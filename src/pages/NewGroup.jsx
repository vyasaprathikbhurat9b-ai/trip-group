import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'

export default function NewGroup() {
  const navigate = useNavigate()
  const [groupName, setGroupName] = useState('')
  const [yourName, setYourName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const canSubmit = groupName.trim() !== '' && yourName.trim() !== '' && !saving

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSubmit) return

    setSaving(true)
    setError('')

    const { data, error: rpcError } = await supabase.rpc('create_group', {
      p_group_name: groupName,
      p_member_name: yourName,
    })

    if (rpcError) {
      console.error(rpcError)
      setError("Couldn't create the group. Please try again.")
      setSaving(false)
      return
    }

    navigate(`/g/${data.group_id}`)
  }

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
        style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28 }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h1 className="display" style={{ fontSize: 40, lineHeight: 1.05, letterSpacing: '-0.03em' }}>
            Start a group
          </h1>
          <p className="muted">
            Name your trip, then share the invite link with your friends. They only need their name to join.
          </p>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="group-name">Trip name</label>
          <input
            id="group-name"
            className="input"
            type="text"
            placeholder="Goa trip"
            maxLength={60}
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="your-name">Your name</label>
          <input
            id="your-name"
            className="input"
            type="text"
            placeholder="Dev"
            maxLength={40}
            value={yourName}
            onChange={(e) => setYourName(e.target.value)}
          />
        </div>

        {error && <p className="error-text" role="alert">{error}</p>}

        <button type="submit" className="btn btn-primary btn-block" disabled={!canSubmit}>
          {saving ? 'Creating...' : 'Create group'}
        </button>
      </form>
    </div>
  )
}