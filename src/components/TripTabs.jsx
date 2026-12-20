import { Link } from 'react-router-dom'

// The Expenses / Summary tab strip shown at the top of the group screens.
export default function TripTabs({ groupId, active }) {
  const tab = (key, label, to) => {
    const isActive = active === key
    return (
      <Link
        to={to}
        aria-current={isActive ? 'page' : undefined}
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: 44,
          fontSize: 15,
          fontWeight: isActive ? 600 : 500,
          color: isActive ? 'var(--primary)' : 'var(--muted)',
          borderBottom: isActive ? '3px solid var(--primary)' : '3px solid transparent',
        }}
      >
        {label}
      </Link>
    )
  }

  return (
    <nav
      className="no-print"
      aria-label="Trip sections"
      style={{ display: 'flex', padding: '0 20px', borderBottom: '1px solid var(--line)' }}
    >
      {tab('expenses', 'Expenses', `/g/${groupId}`)}
      {tab('summary', 'Summary', `/g/${groupId}/summary`)}
    </nav>
  )
}