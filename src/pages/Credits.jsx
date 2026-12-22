import { MARBLE, ROSES, SILK } from '../lib/roses'

export default function Credits() {
  return (
    <main className="page">
      <h1>Pictures and credits</h1>
      <p className="lede">The roses are Redouté’s own engravings, cut from their pages and repainted on your device. Every picture comes from Wikimedia Commons.</p>
      <ul className="credits-list">
        {[...ROSES, SILK, MARBLE].map((p) => (
          <li key={p.name}><a href={p.page} target="_blank" rel="noreferrer">{p.name}</a>, {p.by} ({/^CC/.test(p.lic) ? p.lic : 'public domain'})</li>
        ))}
      </ul>
    </main>
  )
}
