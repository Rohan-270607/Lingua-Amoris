import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import LetterLock from '../components/letter/LetterLock'
import LoveLetter from '../components/letter/LoveLetter'
import { useLetter } from '../hooks/useLetter'

const OPEN_KEY = 'lingua-amoris.letter.open'

const readOpen = () => {
  try {
    return window.sessionStorage.getItem(OPEN_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * A letter behind a four-digit code. Once opened it stays open for this visit only: closing the tab
 * (or choosing "Seal it again") puts the wax back.
 */
export default function Letter() {
  const { letter, save } = useLetter()
  const [opened, setOpened] = useState(readOpen)

  const set = (value) => {
    try {
      if (value) window.sessionStorage.setItem(OPEN_KEY, '1')
      else window.sessionStorage.removeItem(OPEN_KEY)
    } catch {
      /* the seal simply returns on the next visit */
    }
    setOpened(value)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="pt-8 pb-6 sm:pt-12">
      <AnimatePresence mode="wait" initial={false}>
        {opened ? (
          <LoveLetter key="letter" letter={letter} onSave={save} onLock={() => set(false)} />
        ) : (
          <LetterLock key="lock" onUnlock={() => set(true)} />
        )}
      </AnimatePresence>
    </div>
  )
}
