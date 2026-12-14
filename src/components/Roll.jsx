// A button label split into letters. On hover each letter rolls up, one after another,
// and its copy (a text-shadow, so it always matches) rolls in from below. Screen readers get the plain text.
export default function Roll({ children }) {
  const text = String(children)
  return (
    <span className="btn-t">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {[...text].map((c, i) => (
          <span key={i} className="btn-c" style={{ '--i': i }}>{c === ' ' ? '\u00a0' : c}</span>
        ))}
      </span>
    </span>
  )
}
