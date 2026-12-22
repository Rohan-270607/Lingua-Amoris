import { Link, NavLink } from 'react-router-dom'
import Hibiscus from './letter/Hibiscus'

export default function Nav() {
  return (
    <header className="nav">
      <Link className="nav-name" to="/">Lingua Amoris</Link>
      <nav aria-label="Pages">
        <NavLink to="/archive">Screen</NavLink>
        <NavLink to="/journal">Journal</NavLink>
        <NavLink to="/add">Add</NavLink>
        <NavLink className="nav-letter" to="/letter" aria-label="A letter"><Hibiscus wash={false} /></NavLink>
      </nav>
    </header>
  )
}
