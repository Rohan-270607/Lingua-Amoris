/** A compass rose, drawn in a few strokes. It turns very slowly, as if the map were being read. */
export default function Compass({ className = '', turning = true }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      className={className}
    >
      <g className={turning ? 'compass-turn' : ''} style={{ transformOrigin: '50% 50%' }}>
        <circle cx="50" cy="50" r="30" strokeWidth="1" />
        <circle cx="50" cy="50" r="22" strokeWidth="0.8" strokeDasharray="2 3" />
        <path d="M50 4l6 40 40 6-40 6-6 40-6-40-40-6 40-6z" fill="currentColor" fillOpacity="0.14" strokeWidth="1" />
        <path d="M50 18l3 29 29 3-29 3-3 29-3-29-29-3 29-3z" fill="currentColor" fillOpacity="0.34" strokeWidth="0.8" />
      </g>
      <text
        x="50"
        y="11"
        textAnchor="middle"
        fontSize="9"
        fill="currentColor"
        stroke="none"
        fontFamily="IM Fell English SC, serif"
      >
        N
      </text>
    </svg>
  )
}
