/* One stroke throughout. */
const I = ({ d, fill = 'none', ...p }) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill={fill} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d={d} />
  </svg>
)
export const CloseIcon = (p) => <I d="M6 6l12 12M18 6 6 18" {...p} />
export const ArrowIcon = (p) => <I d="M4 12h16M14 6l6 6-6 6" {...p} />
export const BackIcon = (p) => <I d="M20 12H4M10 6l-6 6 6 6" {...p} />
export const UpIcon = (p) => <I d="M12 20V4M6 10l6-6 6 6" {...p} />
export const RibbonIcon = ({ on, ...p }) => <I d="M7 4h10v16l-5-4-5 4z" fill={on ? 'currentColor' : 'none'} {...p} />
