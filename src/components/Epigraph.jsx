import { useState } from 'react'

export const EPIGRAPH = '« Il n’y a qu’un bonheur dans la vie, c’est d’aimer et d’être aimé. »'
export const EPIGRAPH_EN = 'There is only one happiness in this life: to love and be loved.'

export default function Epigraph() {
  const [shown, setShown] = useState(false)
  return (
    <div className="epigraph">
      <p className="epigraph-fr" lang="fr">{EPIGRAPH}</p>
      <p className="epigraph-by">
        George Sand
        <button type="button" className="textlink" aria-expanded={shown} onClick={() => setShown((v) => !v)}>
          {shown ? 'Hide translation' : 'See translation'}
        </button>
      </p>
      <div className="epigraph-en" data-open={shown || undefined} aria-hidden={!shown}>
        <p>{EPIGRAPH_EN}</p>
      </div>
    </div>
  )
}
