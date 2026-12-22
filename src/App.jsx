import { useEffect } from 'react'
import { Link, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import Nav from './components/Nav'
import { WriteNotice } from './components/Notices'
import { Night } from './components/pictures'
import { PostcardHost } from './components/Postcard'
import Cover from './pages/Cover'
import Archive from './pages/Archive'
import Add from './pages/Add'
import Journal from './pages/Journal'
import Letter from './pages/Letter'
import Credits from './pages/Credits'
import NotFound from './pages/NotFound'

/** How plainly the night garden shows: brightest around the letter, faint behind a page of reading. */
const NIGHTS = { '/letter': 0.62, '/credits': 0.2 }

/** The header and footer every page shares, except the cover and the screen, which fill the window. */
function Shell() {
  const { pathname } = useLocation()
  return (
    <>
      <Night strength={NIGHTS[pathname] ?? 0.4} />
      <Nav />
      <Outlet />
      <footer className="foot"><Link to="/credits">Pictures and credits</Link></footer>
    </>
  )
}

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <PostcardHost>
      <div className="look">
        <Routes>
          <Route path="/" element={<Cover />} />
          <Route path="archive" element={<Archive />} />
          <Route element={<Shell />}>
            <Route path="journal" element={<Journal />} />
            <Route path="letter" element={<Letter />} />
            <Route path="add" element={<Add />} />
            <Route path="credits" element={<Credits />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
        <WriteNotice />
      </div>
    </PostcardHost>
  )
}
