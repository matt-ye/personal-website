const DEAD = 0.15
// The idle axis must clearly win before a single-axis stick changes direction.
const SWITCH = 1.5

// Turn a finger offset into stick input. A single-axis stick lifts or turns, never both.
export function stickInput(dx, dy, radius, single = false, last = '') {
  const k = Math.max(radius, Math.hypot(dx, dy))
  let x = dx / k,
    y = dy / k,
    axis = ''
  if (Math.abs(x) < DEAD) x = 0
  if (Math.abs(y) < DEAD) y = 0
  if (single && (x || y)) {
    const wide = Math.abs(x),
      tall = Math.abs(y)
    axis =
      last === 'x'
        ? tall > wide * SWITCH
          ? 'y'
          : 'x'
        : last === 'y'
          ? wide > tall * SWITCH
            ? 'x'
            : 'y'
          : wide > tall
            ? 'x'
            : 'y'
    if (axis === 'x') y = 0
    else x = 0
  }
  return { x, y, axis }
}
