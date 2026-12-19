import Avatar from './Avatar.jsx'

// A tappable friend: their coloured circle and name.
// `selected` highlights it. `showCheck` adds the little tick badge,
// which the "Split between" row uses so several people can be selected.
export default function PersonChip({
  name,
  index,
  selected,
  onClick,
  showCheck = false,
  isYou = false,
}) {
  return (
    <button
      type="button"
      className="chip"
      aria-pressed={selected}
      onClick={onClick}
      style={{ position: 'relative', minWidth: 0 }}
    >
      {showCheck && selected && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: -7,
            right: -5,
            width: 20,
            height: 20,
            borderRadius: '50%',
            background: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12l5 5 9-10" />
          </svg>
        </span>
      )}

      <Avatar name={name} index={index} />

      <span
        style={{
          maxWidth: '100%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {isYou ? 'You' : name}
      </span>
    </button>
  )
}