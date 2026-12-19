import { Link } from 'react-router-dom'
import Avatar, { personColor } from '../components/Avatar.jsx'

const container = {
  maxWidth: 1120,
  width: '100%',
  margin: '0 auto',
  padding: '0 24px',
  boxSizing: 'border-box',
}

const h2Style = {
  fontFamily: 'var(--font-display)',
  fontWeight: 700,
  fontSize: 'clamp(30px, 4vw, 42px)',
  lineHeight: 1.1,
  letterSpacing: '-0.02em',
}

const leadStyle = { fontSize: 18, lineHeight: 1.55, color: '#4a4f5a' }

const cardStyle = {
  flex: '1 1 300px',
  minWidth: 0,
  background: '#fff',
  borderRadius: 20,
  boxShadow: '0 1px 0 var(--line)',
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
}

function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <circle cx="11" cy="15" r="9" fill="#2B5BD7" />
      <circle cx="19" cy="15" r="9" fill="#B84F08" fillOpacity="0.85" />
    </svg>
  )
}

function Arrow({ size = 16, color = '#5b606b' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

const heroPayments = [
  { from: 'Aarav', fromIndex: 0, to: 'Bhuvan', toIndex: 1, amount: '₹100' },
  { from: 'Chitra', fromIndex: 2, to: 'Bhuvan', toIndex: 1, amount: '₹600' },
  { from: 'Dev', fromIndex: 3, to: 'Bhuvan', toIndex: 1, amount: '₹400' },
]

const steps = [
  {
    title: 'Start a group',
    text: 'Name your trip and share one link. Friends join with just their name, so there is nothing to install or sign up for.',
  },
  {
    title: 'Log as you spend',
    text: "Amount, what it was, who paid. Two taps, any time, and you can add yesterday's lunch today without losing the date.",
  },
  {
    title: 'Settle up',
    text: "Trip Group adds up everyone's spending, works out each fair share, and shows who pays whom in the fewest payments.",
  },
]

const exampleRows = [
  { name: 'Aarav', index: 0, spent: '₹500', share: '₹600', result: 'owes ₹100', tone: 'owe' },
  { name: 'Bhuvan', index: 1, spent: '₹1,700', share: '₹600', result: 'gets ₹1,100', tone: 'get' },
  { name: 'Chitra', index: 2, spent: '₹0', share: '₹600', result: 'owes ₹600', tone: 'owe' },
  { name: 'Dev', index: 3, spent: '₹200', share: '₹600', result: 'owes ₹400', tone: 'owe' },
]

const icons = {
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  bell: <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0" />,
  people: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.6-3.5 3.2-5.5 6.5-5.5s5.9 2 6.5 5.5" />
      <circle cx="17.5" cy="9" r="2.5" />
      <path d="M17.5 14c2.5 0 4 1.5 4.5 4" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  history: (
    <>
      <path d="M3 12a9 9 0 109-9 9 9 0 00-7 3.5M3 4v4h4" />
      <path d="M12 8v4l3 2" />
    </>
  ),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
}

const features = [
  { icon: 'calendar', title: 'Log it on any day', text: "Forgot day 3's lunch? Add it on day 5 with the right date, and the totals fix themselves." },
  { icon: 'bell', title: 'An evening nudge', text: 'One gentle reminder each night: anything unlogged today? Easier than remembering five days later.' },
  { icon: 'people', title: 'Split among some', text: 'Someone skipped the dinner? Pick exactly who an expense includes. Everyone is selected by default.' },
  { icon: 'camera', title: 'Receipts attached', text: 'Snap a photo of the bill so nobody has to wonder what an entry was for.' },
  { icon: 'history', title: 'History everyone can see', text: 'Every entry shows who added it and when. Anyone can flag one that looks off.' },
  { icon: 'arrow', title: 'Pay with one tap', text: 'The settle-up screen gives you a UPI link for exactly what you owe, so it actually gets paid.' },
]

const th = (align) => ({
  textAlign: align,
  padding: '14px 16px',
  fontSize: 13,
  fontWeight: 600,
  color: 'var(--muted)',
  background: '#faf9f6',
  borderBottom: '1px solid var(--line)',
})

const td = (align, extra = {}) => ({
  textAlign: align,
  padding: '14px 16px',
  fontSize: 15,
  borderBottom: '1px solid var(--line-soft)',
  ...extra,
})

export default function Landing() {
  return (
    <div>
      {/* NAV */}
      <div
        style={{
          ...container,
          minHeight: 72,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <a href="#top" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Logo />
          <span className="display" style={{ fontSize: 20 }}>Trip Group</span>
        </a>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <a href="#how" style={{ padding: '0 14px', minHeight: 44, display: 'flex', alignItems: 'center', fontWeight: 500 }}>
            How it works
          </a>
          <a href="#features" style={{ padding: '0 14px', minHeight: 44, display: 'flex', alignItems: 'center', fontWeight: 500 }}>
            Features
          </a>
          <Link to="/new" className="btn btn-primary btn-small">Start a group</Link>
        </div>
      </div>

      {/* HERO */}
      <div
        id="top"
        style={{
          ...container,
          padding: '56px 24px 72px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 56,
        }}
      >
        <div style={{ flex: '1 1 480px', minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 20 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              height: 32,
              padding: '0 14px',
              borderRadius: 16,
              background: 'var(--primary-tint)',
              color: 'var(--primary)',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Expense splitter for trips
          </span>
          <h1
            className="display"
            style={{ fontSize: 'clamp(40px, 6vw, 64px)', lineHeight: 1.04, letterSpacing: '-0.03em' }}
          >
            Split trip costs without the awkward math.
          </h1>
          <p style={{ ...leadStyle, fontSize: 19, maxWidth: 540 }}>
            Everyone logs what they spend, whenever they spend it. Trip Group totals it all up and shows who pays whom, in the fewest payments.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 8 }}>
            <Link to="/new" className="btn btn-primary">Start a group</Link>
            <a href="#how" className="btn" style={{ border: '1.5px solid var(--field-border)' }}>
              See how it works
            </a>
          </div>
          <span className="muted" style={{ fontSize: 14 }}>
            No signup. Friends join with a link and their name.
          </span>
        </div>

        <div
          style={{
            flex: '1 1 360px',
            minWidth: 0,
            maxWidth: 480,
            background: 'var(--primary-tint)',
            borderRadius: 32,
            padding: 32,
          }}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: 24,
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
              boxShadow: '0 20px 50px rgba(22, 24, 29, 0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>Goa trip</span>
              <span className="muted" style={{ fontSize: 13 }}>Dec 17 to 21</span>
            </div>
            <span className="display" style={{ fontSize: 26, lineHeight: 1.15 }}>
              3 payments settle everyone
            </span>
            <div>
              {heroPayments.map((p, i) => (
                <div
                  key={p.from}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 0',
                    borderBottom: i < heroPayments.length - 1 ? '1px solid var(--line-soft)' : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 'none' }}>
                    <Avatar name={p.from} index={p.fromIndex} size={32} />
                    <Arrow />
                    <Avatar name={p.to} index={p.toIndex} size={32} />
                  </div>
                  <span style={{ flex: 1, fontSize: 15 }}>{p.from} pays {p.to}</span>
                  <span style={{ fontSize: 16, fontWeight: 600 }}>{p.amount}</span>
                </div>
              ))}
            </div>
            <div
              className="btn btn-primary"
              style={{ height: 48, borderRadius: 12, fontSize: 15 }}
              aria-hidden="true"
            >
              Pay ₹400 with UPI
            </div>
          </div>
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div id="how" style={{ ...container, padding: '72px 24px', display: 'flex', flexDirection: 'column', gap: 40 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 640 }}>
          <h2 style={h2Style}>Three steps, no spreadsheet</h2>
          <p style={leadStyle}>
            Built for the way trips actually go: different people paying at different times, and some forgetting to write it down.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
          {steps.map((s, i) => (
            <div key={s.title} style={{ ...cardStyle, padding: 28 }}>
              <div
                aria-hidden="true"
                className="display"
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  background: 'var(--primary)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 18,
                }}
              >
                {i + 1}
              </div>
              <h3 className="display" style={{ fontSize: 22 }}>{s.title}</h3>
              <p style={{ fontSize: 16, lineHeight: 1.55, color: '#4a4f5a' }}>{s.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* WORKED EXAMPLE */}
      <div style={{ background: '#fff', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
        <div
          style={{
            ...container,
            padding: '72px 24px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 56,
          }}
        >
          <div style={{ flex: '1 1 360px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary)' }}>A real example</span>
            <h2 style={h2Style}>Four friends. Uneven spending. One clear answer.</h2>
            <p style={leadStyle}>
              Aarav, Bhuvan, Chitra and Dev spent ₹2,400 between them, but not evenly. Everyone's fair share is ₹600, so Bhuvan, who paid the most, gets back ₹1,100 and the rest pay him.
            </p>
          </div>

          <div style={{ flex: '1 1 480px', minWidth: 0, overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'separate',
                borderSpacing: 0,
                overflow: 'clip',
                borderRadius: 16,
                background: '#fff',
                border: '1px solid var(--line)',
              }}
            >
              <thead>
                <tr>
                  <th scope="col" style={{ ...th('left'), width: '30%' }}>Friend</th>
                  <th scope="col" style={{ ...th('right'), width: '20%' }}>Spent</th>
                  <th scope="col" style={{ ...th('right'), width: '22%' }}>Fair share</th>
                  <th scope="col" style={{ ...th('right'), width: '28%' }}>Result</th>
                </tr>
              </thead>
              <tbody>
                {exampleRows.map((r) => (
                  <tr key={r.name}>
                    <th scope="row" style={td('left', { fontWeight: 500 })}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span
                          aria-hidden="true"
                          style={{ width: 10, height: 10, borderRadius: '50%', background: personColor(r.index) }}
                        />
                        {r.name}
                      </div>
                    </th>
                    <td style={td('right')}>{r.spent}</td>
                    <td style={td('right')}>{r.share}</td>
                    <td style={td('right', { fontWeight: 600, color: r.tone === 'get' ? 'var(--get)' : 'var(--owe)' })}>
                      {r.result}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" style={{ textAlign: 'left', padding: '14px 16px', fontSize: 15, fontWeight: 600, background: '#faf9f6' }}>Total</th>
                  <td style={{ textAlign: 'right', padding: '14px 16px', fontSize: 15, fontWeight: 600, background: '#faf9f6' }}>₹2,400</td>
                  <td style={{ textAlign: 'right', padding: '14px 16px', fontSize: 15, fontWeight: 600, background: '#faf9f6' }}>₹600 each</td>
                  <td style={{ textAlign: 'right', padding: '14px 16px', fontSize: 15, fontWeight: 600, background: '#faf9f6' }}>3 payments</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <div id="features" style={{ ...container, padding: '72px 24px', display: 'flex', flexDirection: 'column', gap: 40 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 640 }}>
          <h2 style={h2Style}>Made for trips that don't go to plan</h2>
          <p style={leadStyle}>
            Real trips have forgotten receipts, skipped dinners and five days of spending. These are the details that keep the numbers honest.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
          {features.map((f) => (
            <div key={f.title} style={{ ...cardStyle, padding: 24 }}>
              <div
                aria-hidden="true"
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: 'var(--primary-tint)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#2340c8"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {icons[f.icon]}
                </svg>
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>{f.title}</h3>
              <p style={{ fontSize: 15, lineHeight: 1.55, color: '#4a4f5a' }}>{f.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* FINAL CTA */}
      <div style={{ ...container, paddingBottom: 72 }}>
        <div
          style={{
            background: 'var(--primary)',
            borderRadius: 28,
            padding: '64px 40px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
            textAlign: 'center',
          }}
        >
          <h2
            className="display"
            style={{ fontSize: 'clamp(30px, 4.5vw, 46px)', lineHeight: 1.1, color: '#fff', maxWidth: 720 }}
          >
            Settle your next trip before you're even home.
          </h2>
          <p style={{ ...leadStyle, color: '#e8ecfb', maxWidth: 520 }}>
            Start a group, share the link, and let the numbers sort themselves out.
          </p>
          <Link to="/new" className="btn" style={{ background: '#fff', color: 'var(--primary)', marginTop: 8 }}>
            Start a group
          </Link>
        </div>
      </div>

      {/* FOOTER */}
      <div style={{ borderTop: '1px solid var(--line)' }}>
        <div
          style={{
            ...container,
            padding: '28px 24px 40px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Logo size={24} />
            <span className="display" style={{ fontSize: 16 }}>Trip Group</span>
          </div>
          <span className="muted" style={{ fontSize: 14 }}>
            For friends who'd rather not argue about who paid for the auto.
          </span>
        </div>
      </div>
    </div>
  )
}