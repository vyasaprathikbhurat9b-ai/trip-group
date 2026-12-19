// A coloured circle with a person's first letter.
// `index` is the order they joined in, so each friend always gets the same colour.
export function personColor(index) {
  return `var(--person-${index % 8})`
}

export default function Avatar({ name, index = 0, size = 36 }) {
  const initial = (name || '?').trim().charAt(0).toUpperCase()

  return (
    <span
      className="avatar"
      aria-hidden="true"
      style={{ '--size': `${size}px`, background: personColor(index) }}
    >
      {initial}
    </span>
  )
}