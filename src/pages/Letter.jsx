import { useEffect, useRef, useState } from 'react'
import LoveLetter from '../components/letter/LoveLetter'
import Seal from '../components/letter/Seal'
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
    /* the hibiscus simply asks again next time */
  }
}

/**
 * A letter behind a password, kept by a hibiscus. The letter itself lives online, so it reads the
 * same on every device; the database checks the password before it hands the letter over or takes
 * a new version. Once opened it stays open for this visit, until it is folded away.
 */
export default function Letter() {
  const key = useRef(readKey())
  const [letter, setLetter] = useState(null)
  const [opened, setOpened] = useState(false)
  // Reopening after a reload, with the password from earlier in this visit.
  const [resuming, setResuming] = useState(() => Boolean(key.current))
  // True when the flower is shown because the letter was just folded away (so it plays closing).
  const [closing, setClosing] = useState(false)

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
        /* can't reach it: show the flower, and let the password be tried again */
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
    setClosing(true)
    setOpened(false)
    setLetter(null)
    window.scrollTo(0, 0)
  }

  if (resuming) return <main className="page"><p className="nothing hush" role="status">Unfolding the letter…</p></main>
  if (opened && letter) return <LoveLetter letter={letter} onSave={save} onFold={fold} />
  return (
    <Seal
      closing={closing}
      onTry={tryOpen}
      onOpen={() => {
        setOpened(true)
        window.scrollTo(0, 0)
      }}
    />
  )
}
