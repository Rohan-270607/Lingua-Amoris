import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { reduced } from '../hooks/useMedia'
import { readKeeper } from '../lib/journal'
import { H, W, drawBack, drawFront, drawMark, together } from '../lib/postcard'
import { ROSES } from '../lib/roses'
import { roseOf } from '../lib/verses'
import { useQuotes } from '../store/QuotesContext'
import { CloseIcon } from './icons'
import { Cut } from './pictures'

const SendCtx = createContext(() => {})
/** `send(quote)` opens the writing table, where a verse becomes a postcard. */
export const useSend = () => useContext(SendCtx)

function Side({ pic, over, label, className }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!pic) return
    const c = ref.current.getContext('2d')
    c.clearRect(0, 0, W, H)
    c.drawImage(pic, 0, 0)
  }, [pic])
  return <div className={'pc-side ' + className}><canvas ref={ref} width={W} height={H} role="img" aria-label={label} />{over}</div>
}

function Mark({ pic }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current.getContext('2d')
    c.clearRect(0, 0, W, H)
    c.drawImage(pic, 0, 0)
  }, [pic])
  return <canvas ref={ref} className="pc-mark" width={W} height={H} aria-hidden="true" />
}

const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)

function Table({ quote, close }) {
  const { numbers } = useQuotes()
  const [at, setAt] = useState(() => roseOf(numbers, quote.id))
  const [words, setWords] = useState(() => ({ to: '', from: readKeeper(), message: '' }))
  const [turned, setTurned] = useState(false)
  const [front, setFront] = useState(null)
  const [back, setBack] = useState(null)
  const [mark, setMark] = useState(null)
  const [state, setState] = useState('')
  const [broken, setBroken] = useState(false)
  const [again, setAgain] = useState(0)
  const box = useRef(null)
  const stage = useRef(null)
  const [room, setRoom] = useState(null)

  useEffect(() => {
    let on = true
    setBroken(false)
    drawFront(at).then((f) => on && setFront(f), () => on && setBroken(true))
    return () => {
      on = false
    }
  }, [at, again])

  const making = useRef(0)
  useEffect(() => {
    const mine = ++making.current
    drawBack({ quote, at, ...words }).then((b) => making.current === mine && setBack(b))
  }, [quote, at, words])

  useEffect(() => {
    const el = stage.current
    const ro = new ResizeObserver(() => setRoom({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // The page behind holds still, and focus goes back to the button that opened the table.
  useEffect(() => {
    const opener = document.activeElement
    box.current.focus({ preventScroll: true })
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = before
      if (opener instanceof HTMLElement && document.contains(opener)) opener.focus({ preventScroll: true })
    }
  }, [])
  const keys = (e) => {
    e.stopPropagation() // the book and the archive behind also listen for arrows and Escape
    if (e.key === 'Escape') close()
    if (e.key !== 'Tab') return
    const all = [...box.current.querySelectorAll('button, input, textarea')].filter((n) => !n.disabled)
    const [first, last] = [all[0], all.at(-1)]
    if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const write = (key) => ({
    value: words[key],
    onFocus: () => setTurned(true),
    onChange: (e) => {
      setMark(null)
      setState('')
      setTurned(true)
      setWords({ ...words, [key]: e.target.value })
    },
  })
  const choose = (i) => {
    setMark(null)
    setState('')
    setTurned(false)
    setAt(i)
  }

  const ready = front && back && !broken
  const name = 'postcard-' + (slug(quote.author) || 'verse') + '.jpg'
  const strike = () => {
    const m = mark ?? drawMark(quote)
    setMark(m)
    setTurned(true)
    return m
  }
  const save = async () => {
    const m = strike()
    setState('making')
    try {
      const [blob] = await Promise.all([
        together({ front, back, mark: m }),
        new Promise((r) => setTimeout(r, reduced() ? 0 : 1300)),
      ])
      const url = URL.createObjectURL(blob)
      Object.assign(document.createElement('a'), { href: url, download: name }).click()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
      setState('saved')
    } catch {
      setState('failed')
    }
  }
  const canShare = useMemo(() => {
    try {
      return Boolean(navigator.canShare?.({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] }))
    } catch {
      return false
    }
  }, [])
  const share = async () => {
    const m = strike()
    setState('making')
    try {
      const blob = await together({ front, back, mark: m })
      await navigator.share({ files: [new File([blob], name, { type: 'image/jpeg' })] })
      setState('')
    } catch (e) {
      setState(e?.name === 'AbortError' ? '' : 'failed')
    }
  }

  const wide = room ? Math.min(room.w, (room.h * W) / H) : 0
  return createPortal(
    <div className="pc" ref={box} role="dialog" aria-modal="true" aria-label="Send this verse as a postcard" tabIndex={-1} onKeyDown={keys}>
      <div className="pc-table">
        <div className="pc-stage" ref={stage}>
          {broken ? (
            <div className="pc-broken" role="alert">
              <p>This picture couldn’t be reached.</p>
              <button type="button" onClick={() => setAgain((n) => n + 1)}>Try again</button>
            </div>
          ) : room && (
            <div className="pc-lift" data-in={ready ? '' : undefined}>
              <div className="pc-card" style={{ width: wide, height: (wide * H) / W, transform: turned ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
                <Side className="pc-front" pic={front} label={`Front of the card: ${ROSES[at].name}`} />
                <Side className="pc-back" pic={back} label="Back of the card, with the verse, a stamp and the address" over={mark && <Mark pic={mark} />} />
              </div>
            </div>
          )}
          {!ready && !broken && <p className="pc-wait hush">Printing the card…</p>}
        </div>
        <button type="button" className="pc-turn" onClick={() => setTurned((t) => !t)}>{turned ? 'See the front' : 'Turn it over'}</button>
      </div>

      <div className="pc-desk">
        <button type="button" className="pc-close" aria-label="Close" onClick={close}><CloseIcon /></button>
        <h2>Send it as a postcard</h2>
        <div className="pc-names">
          <label><span>To</span><input {...write('to')} maxLength={40} autoComplete="off" /></label>
          <label><span>From</span><input {...write('from')} maxLength={40} autoComplete="off" /></label>
        </div>
        <label><span>A few words of your own, if you like</span>
          <textarea rows={4} maxLength={120} {...write('message')} />
        </label>
        <fieldset>
          <legend>Picture on the front</legend>
          <div className="pc-pics">
            {ROSES.map((p, i) => (
              <button key={p.name} type="button" aria-pressed={i === at} aria-label={p.name} title={p.name} onClick={() => choose(i)}><Cut p={p} /></button>
            ))}
          </div>
        </fieldset>
        <div className="pc-send">
          <button type="button" className="pc-main" disabled={!ready || state === 'making'} onClick={save}>Save the picture</button>
          {canShare && <button type="button" disabled={!ready || state === 'making'} onClick={share}>Share</button>}
        </div>
        <p className="pc-say" role="status">
          {state === 'making' ? 'Stamping it…' : state === 'saved' ? 'Saved, with both sides in one picture. It’s ready to send.' : state === 'failed' ? 'That didn’t work. Please try again.' : 'Both sides are saved together in one picture.'}
        </p>
      </div>
    </div>,
    document.body,
  )
}

export function PostcardHost({ children }) {
  const [quote, setQuote] = useState(null)
  const close = useCallback(() => setQuote(null), [])
  return (
    <SendCtx.Provider value={setQuote}>
      {children}
      {quote && <Table key={quote.id} quote={quote} close={close} />}
    </SendCtx.Provider>
  )
}
