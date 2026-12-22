import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Epigraph from '../components/Epigraph'
import { UpIcon } from '../components/icons'
import { Bloom, Painting } from '../components/pictures'
import { reduced, useNarrow } from '../hooks/useMedia'
import { useOpenGesture } from '../hooks/useOpenGesture'
import { sprig } from '../lib/mural'

/* [rose, where along the wall in %, height in % of it, lean]. The tall ones stand behind the name,
   so they are the pale ones: their blooms reach the letters and their leaves stay below. */
const HEDGE = [
  [5, -1, 76, -5], [9, 14, 87, 5], [6, 35, 86, -4], [15, 56, 86, 4], [0, 74, 87, -5], [12, 94, 77, -3],
  [1, 25, 56, -4], [3, 41, 46, 5], [14, 48, 48, -6], [8, 62, 44, 5], [10, 66, 54, 4], [13, 84, 64, 3], [7, 103, 62, 5],
]
const HEDGE_SMALL = [[5, 2, 62, -6], [15, 47, 60, 4], [12, 96, 57, -4], [9, 24, 42, 5], [3, 52, 34, -4], [13, 74, 42, 4]]
/** The roses on the far side of the glass. */
const BEYOND = [
  sprig(4, 0.09, 1.12, 0.98, -6), sprig(6, 0.24, 1.16, 0.86, 5), sprig(12, 0.39, 1.2, 0.84, -4), sprig(7, 0.56, 1.2, 0.84, 5),
  sprig(5, 0.7, 1.18, 0.88, -5), sprig(15, 0.86, 1.12, 0.98, 6),
]
const BEYOND_SMALL = [sprig(4, 0.14, 1.05, 0.62, -6), sprig(6, 0.52, 1.1, 0.56, 4), sprig(15, 0.9, 1.05, 0.64, 6)]

/** The glass as one wall, a hedge in front of it and another behind. The hedge parts to let you in. */
export default function Cover() {
  const navigate = useNavigate()
  const narrow = useNarrow()
  const [leaving, setLeaving] = useState(false)
  const leave = () => setLeaving(true)
  useOpenGesture(leave, !leaving)
  useEffect(() => {
    if (!leaving) return undefined
    const t = setTimeout(() => navigate('/archive'), reduced() ? 0 : 1350)
    return () => clearTimeout(t)
  }, [leaving, navigate])
  return (
    <main className="rg-cover" data-leaving={leaving || undefined}>
      <Painting sprigs={narrow ? BEYOND_SMALL : BEYOND} seed={2} behind />
      <h1><span>Lingua</span> <span>Amoris</span></h1>
      <div className="rg-hedge" aria-hidden="true">
        {(narrow ? HEDGE_SMALL : HEDGE).map(([rose, x, tall, lean]) => (
          <span key={rose} style={{ left: x + '%', height: tall + '%', zIndex: 100 - tall, '--k': Math.abs(x - 50) / 11, '--away': (x < 50 ? -1 : 1) * (64 - Math.abs(x - 50) * 0.5) + 'vw' }}>
            <Bloom rose={rose} tall={(tall / 100) * window.innerHeight} style={{ rotate: lean + 'deg' }} />
          </span>
        ))}
      </div>
      <div className="rg-foot">
        <Epigraph />
        <button type="button" className="btn btn-main" onClick={leave}>Swipe up to walk in <UpIcon /></button>
      </div>
    </main>
  )
}
