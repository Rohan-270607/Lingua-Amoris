import Sketch from './Sketch'

/**
 * A postage stamp: burgundy paper with a perforated edge, and a pencil study of a place inside.
 * Width and height are kept to multiples of ten so the perforations meet the corners cleanly.
 */
export default function Stamp({ place, w = 80, h, tone, label = 'one verse', className = '', style }) {
  const width = Math.round(w / 10) * 10
  const height = Math.round((h ?? width * 1.25) / 10) * 10

  return (
    // The shadow sits on a wrapper: a mask on the stamp itself would cut it away.
    <div
      aria-hidden="true"
      className={className}
      style={{ width, height, filter: 'drop-shadow(0 6px 5px rgba(40, 20, 15, 0.35))', ...style }}
    >
      <div className="stamp flex h-full w-full flex-col" style={tone ? { backgroundColor: tone } : undefined}>
        <div className="relative min-h-0 flex-1 overflow-hidden bg-parch-2">
          <Sketch place={place} aspect={width / (height * 0.78)} fill feather="vignette" delay={0.3} />
        </div>
        <p className="font-title mt-[3px] truncate text-center text-[9px] leading-none tracking-[0.12em] text-parch-3 uppercase">
          {label}
        </p>
      </div>
    </div>
  )
}
