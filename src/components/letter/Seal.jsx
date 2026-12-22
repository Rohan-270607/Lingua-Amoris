import { useEffect, useRef, useState } from 'react'
import Hibiscus from './Hibiscus'
import { reduced } from '../../hooks/useMedia'

const SAYS = {
  checking: 'The hibiscus is listening',
  opening: 'The hibiscus opens',
  wrong: 'That is not the word',
  trouble: 'The letter can’t be reached just now. Try again',
}

/** The hibiscus that keeps the letter. The right word opens it; a wrong one makes it draw closed. */
export default function Seal({ closing, onTry, onOpen }) {
  const [word, setWord] = useState('')
  const [state, setState] = useState(closing ? 'opening' : 'shut')
  const input = useRef(null)
  const alive = useRef(true)

  // Just folded away: the flower is still open, and closes now.
  useEffect(() => {
    alive.current = true
    const t = closing ? setTimeout(() => setState('shut'), 60) : undefined
    return () => {
      alive.current = false
      clearTimeout(t)
    }
  }, [closing])

  // The password is checked by the database, never here: the site's code doesn't contain it.
  const submit = async (e) => {
    e.preventDefault()
    if (!word.trim() || busy) return
    setState('checking')
    let right
    try {
      right = await onTry(word.trim())
    } catch {
      if (alive.current) setState('trouble')
      return
    }
    if (!alive.current) return
    if (right) {
      setState('opening')
      setTimeout(() => alive.current && onOpen(), reduced() ? 0 : 1500)
      return
    }
    setState('wrong')
    setWord('')
    setTimeout(() => input.current?.focus(), 0)
  }
  const busy = state === 'checking' || state === 'opening'

  return (
    <main className="page letter-shut" data-state={state}>
      <div className="seal">
        <div className="seal-flower"><Hibiscus wash={false} /></div>
        <form onSubmit={submit}>
          <label htmlFor="letter-password">Tell the hibiscus the password</label>
          <div className="seal-row">
            <input
              id="letter-password" ref={input} type="password" inputMode="numeric" autoComplete="off" value={word} disabled={busy}
              onChange={(e) => {
                setWord(e.target.value)
                setState('shut')
              }}
            />
            <button className="btn btn-main" disabled={!word.trim() || busy}>Open</button>
          </div>
          <p className="seal-say" role="status">{SAYS[state] ?? ''}</p>
        </form>
      </div>
    </main>
  )
}
