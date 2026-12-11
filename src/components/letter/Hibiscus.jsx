/**
 * A hibiscus drawn like a botanical plate in ink: five broad petals with ruffled edges and fine
 * veins, a dark eye at the heart, and the long column of stamens curving out from the middle.
 * Each petal is its own group (`data-petal`) and the column is `data-column`, so the flower can
 * bloom open or flinch closed. Pass `wash={false}` for a plain ink stamp with no colour.
 */
const INK = '#5e1a28'
const PETAL =
  'M100 100C92 92 72 78 66 58C60 40 66 26 78 21C84 18 88 22 93 18C98 14 104 17 108 15C114 13 120 17 124 22C134 32 135 50 127 64C119 78 106 90 100 100Z'
const VEINS =
  'M100 95C94 80 84 57 75 31M100 95C97 78 93 55 90 25M100 95C101 77 103 53 105 21M100 95C104 78 111 56 117 27M100 95C107 82 118 65 127 46M86 66C83 60 81 52 79 46M112 60C114 52 117 45 120 40'
const EYE = 'M100 100C97 95 94 89 95 83C97 80 103 80 105 83C106 89 103 95 100 100Z'
const STREAKS = 'M98 86C95 79 92 72 89 64M100 84C100 77 101 70 102 62M102 86C105 79 109 73 113 66M97 90C93 85 89 80 85 75M103 90C107 86 112 82 117 78'
const RUFFLE = 'M78 21C80 25 84 25 86 21M93 18C95 22 100 22 102 17M108 15C110 19 115 20 118 17'

export default function Hibiscus({ className = '', wash = true, ...rest }) {
  const fill = wash ? '#ecc8bd' : 'none'
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className} {...rest}>
      <g strokeLinecap="round" strokeLinejoin="round">
        {[0, 72, 144, 216, 288].map((angle, i) => (
          <g key={angle} data-petal>
            <g transform={`rotate(${angle + (i % 2 ? 3 : -2)} 100 100)`}>
              <path d={PETAL} fill={fill} stroke={INK} strokeWidth="1.3" />
              <path d={VEINS} fill="none" stroke={INK} strokeWidth="0.6" strokeOpacity="0.55" />
              <path d={RUFFLE} fill="none" stroke={INK} strokeWidth="0.6" strokeOpacity="0.5" />
              <path d={STREAKS} fill="none" stroke={INK} strokeWidth="1.1" strokeOpacity={wash ? 0.7 : 0.55} />
              <path d={EYE} fill={INK} fillOpacity={wash ? 0.9 : 0.7} />
            </g>
          </g>
        ))}

        {/* the staminal column: a long tube, little anthers along it, and the stigma at its tip */}
        <g data-column>
          <path d="M100 100C112 88 126 72 143 49" fill="none" stroke={INK} strokeWidth="4.2" />
          <path d="M100 100C112 88 126 72 143 49" fill="none" stroke={wash ? '#d79a8e' : '#f7f0dd'} strokeWidth="1.8" />
          {[
            [117, 82, 111, 78],
            [120, 79, 125, 84],
            [123, 75, 116, 71],
            [126, 71, 132, 76],
            [129, 67, 122, 63],
            [132, 63, 139, 67],
            [135, 59, 129, 55],
            [137, 57, 143, 60],
          ].map(([x1, y1, x2, y2]) => (
            <g key={`${x1}-${y1}`}>
              <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={INK} strokeWidth="0.8" />
              <circle cx={x2} cy={y2} r="2.5" fill={wash ? '#c28f33' : 'none'} stroke={INK} strokeWidth="0.7" />
            </g>
          ))}
          {[
            [143, 44],
            [148, 46.5],
            [148, 51.5],
            [143.5, 53.5],
            [139.5, 49],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.6" fill={INK} />
          ))}
        </g>
      </g>
    </svg>
  )
}
