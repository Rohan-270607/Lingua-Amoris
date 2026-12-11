import { Route, Routes } from 'react-router-dom'
import RootLayout from './components/layout/RootLayout'
import Cover from './pages/Cover'
import Archive from './pages/Archive'
import Add from './pages/Add'
import Journal from './pages/Journal'
import Letter from './pages/Letter'
import Credits from './pages/Credits'
import NotFound from './pages/NotFound'

/**
 * The cover at "/" stands outside the layout: it is just the map's title block. Everything else
 * hangs off the one layout route, so the header persists while only the page itself transitions.
 * New pages go here.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Cover />} />

      <Route element={<RootLayout />}>
        <Route path="archive" element={<Archive />} />
        <Route path="journal" element={<Journal />} />
        <Route path="letter" element={<Letter />} />
        <Route path="add" element={<Add />} />
        <Route path="credits" element={<Credits />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
