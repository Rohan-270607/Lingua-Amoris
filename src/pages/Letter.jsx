import { useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import SealedEnvelope from '../components/letter/SealedEnvelope'
import LoveLetter from '../components/letter/LoveLetter'
import { openLetter, saveLetter } from '../lib/letter'

/** The password, kept for this visit only so a reload doesn't seal the letter again. */
const KEY = 'lingua-amoris.letter.key'

const readKey = () => {
  try {
    return window.sessionStorage.getItem(KEY) || ''
  } catch {
    return ''
  }
}
const writeKey = (value) => {
  try {
    if (value) window.sessionStorage.setItem(KEY, value)
    else window.sessionStorage.removeItem(KEY)
  } catch {
    /* the envelope simply asks again next time */
  }
}

/**
 * A letter behind a password, kept by a hibiscus. The letter itself lives online, so it reads the
 * same on every device; the database checks the password before it hands the letter over or takes
 * a new version. Once opened it stays open for this visit: closing the tab, or folding it away,
 * gives it back to the envelope.
 */
export default function Letter() {
  const key = useRef(readKey())
  const [letter, setLetter] = useState(null)
  const [opened, setOpened] = useState(false)
  // Reopening after a reload, with the password from earlier in this visit.
  const [resuming, setResuming] = useState(() => Boolean(key.current))
  // True when the envelope is shown because the letter was just folded away (so it plays sealing).
  const [sealing, setSealing] = useState(false)

  useEffect(() => {
    if (!key.current) return undefined
    let alive = true
    openLetter(key.current)
      .then((result) => {
        if (!alive) return
        if (result) {
          setLetter(result.letter)
          setOpened(true)
        } else {
          key.current = ''
          writeKey('')
        }
      })
      .catch(() => {
        /* can't reach it: show the envelope, and let the password be tried again */
      })
      .finally(() => alive && setResuming(false))
    return () => {
      alive = false
    }
  }, [])

  /** Ask the database. True if the password is right; throws if the letter can't be reached. */
  const tryOpen = async (word) => {
    const result = await openLetter(word)
    if (!result) return false
    key.current = word
    writeKey(word)
    setLetter(result.letter)
    return true
  }

  /** Keep a new version. Resolves true once it is safely saved. */
  const save = async (draft) => {
    try {
      setLetter(await saveLetter(key.current, draft))
      return true
    } catch {
      return false
    }
  }

  const fold = () => {
    key.current = ''
    writeKey('')
    setSealing(true)
    setOpened(false)
    window.scrollTo({ top: 0 })
  }

  if (resuming) {
    return <p className="hush font-hand py-24 text-center text-[1.6rem] text-umber">Unfolding the letter…</p>
  }

  return (
    <div className="pt-8 pb-6 sm:pt-12">
      <AnimatePresence mode="wait" initial={false} onExitComplete={() => !opened && setLetter(null)}>
        {opened && letter ? (
          <LoveLetter key="letter" letter={letter} onSave={save} onLock={fold} />
        ) : (
          <SealedEnvelope
            key="lock"
            sealing={sealing}
            onTry={tryOpen}
            onUnlock={() => {
              setSealing(false)
              setOpened(true)
              window.scrollTo({ top: 0 })
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
