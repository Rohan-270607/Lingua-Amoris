import { useState } from 'react'

const SAYS = {
  busy: 'Putting your notes away…',
  on: 'Your notes are kept online, on every device you link.',
  waiting: 'Your notes are safe on this device, but couldn’t be sent online just now.',
}
const TROUBLE = {
  wrong: 'That isn’t the password. Your notes are still safe on this device.',
  failed: 'The archive couldn’t be reached. Your notes are still safe on this device.',
  missing: 'Online notes haven’t been switched on in the database yet. Your notes are still safe on this device.',
}

/** Where the notes live: on this device only, or online behind the letter's password. */
export default function KeepOnline({ journal: { online, link, unlink, retry } }) {
  const [asking, setAsking] = useState(false)
  const [word, setWord] = useState('')
  const [state, setState] = useState('')
  if (online === 'unavailable') return null

  if (online !== 'off') {
    return (
      <p className="bk-online" role="status">
        {SAYS[online]}{' '}
        {online === 'waiting' && <button type="button" className="textlink" onClick={retry}>Try again</button>}
        {online === 'on' && <button type="button" className="textlink" onClick={unlink}>Stop on this device</button>}
      </p>
    )
  }

  const stop = () => {
    setAsking(false)
    setWord('')
    setState('')
  }
  const submit = async (e) => {
    e.preventDefault()
    if (!word.trim() || state === 'trying') return
    setState('trying')
    try {
      if (await link(word.trim())) stop()
      else setState('wrong')
    } catch (error) {
      // PGRST202: the database has not been given the journal's shelf yet.
      setState(error?.code === 'PGRST202' ? 'missing' : 'failed')
    }
  }
  if (!asking) {
    return <p className="bk-online">Your notes are only on this device. <button type="button" className="textlink" onClick={() => setAsking(true)}>Keep them online</button></p>
  }
  return (
    <div className="bk-online">
      <form onSubmit={submit}>
        <label><span>The password of your letter</span>
          <input autoFocus type="password" inputMode="numeric" autoComplete="off" value={word} onChange={(e) => { setWord(e.target.value); setState('') }} />
        </label>
        <button className="btn" disabled={!word.trim() || state === 'trying'}>{state === 'trying' ? 'Linking…' : 'Keep them online'}</button>
        <button type="button" className="textlink" onClick={stop}>Not now</button>
      </form>
      {TROUBLE[state] && <p role="alert">{TROUBLE[state]}</p>}
    </div>
  )
}
