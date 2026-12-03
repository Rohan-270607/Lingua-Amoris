// How hard each kind of drawing is pressed. Shared by the worker and the page.
export const PROFILES = {
  // the main drawing: darker, hatched in the shadows
  dark: { W: 900, r: 5, tone: 0.2, gamma: 1.3, gain: 1.75, hatch: 1, floor: 22, alpha: 1 },
  // the faint drawing underneath: softer, fewer lines
  ghost: { W: 700, r: 16, tone: 0.12, gamma: 1.1, gain: 0.7, hatch: 0, alpha: 0.5 },
}
