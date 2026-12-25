export const CAROUSEL_PHYSICS = Object.freeze({
  cruiseSpeed: 62,
  rtlDecaySeconds: 0.55,
  ltrBrakeSeconds: 0.4,
  stopSpeed: 2.5,
  dwellSeconds: 0.42,
  trainStartSeconds: 1.1,
  maxFlingSpeed: 2600,
  cruiseSnapSpeed: 0.35,
  velocityWindowMs: 90,
  ltrFlingMinimumSpeed: 24,
})

export const CAROUSEL_SPEED_PX_PER_SECOND = CAROUSEL_PHYSICS.cruiseSpeed

export function wrapPosition(position, period) {
  if (!Number.isFinite(period) || period <= 0 || !Number.isFinite(position)) return 0
  const wrapped = position % period
  return wrapped < 0 ? wrapped + period : wrapped
}

export function createCruiseState(config = CAROUSEL_PHYSICS) {
  return { mode: 'cruise', velocity: config.cruiseSpeed, elapsed: 0 }
}

export function createTrainStartState() {
  return { mode: 'start', velocity: 0, elapsed: 0 }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function computeContentFlingVelocity(samples, config = CAROUSEL_PHYSICS) {
  if (!Array.isArray(samples) || samples.length < 2) return 0
  const valid = samples.filter(
    (sample) => Number.isFinite(sample?.x) && Number.isFinite(sample?.t),
  )
  if (valid.length < 2) return 0
  const last = valid[valid.length - 1]
  const cutoff = last.t - config.velocityWindowMs
  const first = valid.find((sample) => sample.t >= cutoff) ?? last
  const elapsedMs = last.t - first.t
  if (!(elapsedMs > 0)) return 0
  const contentVelocity = ((first.x - last.x) / elapsedMs) * 1000
  if (!Number.isFinite(contentVelocity)) return 0
  return clamp(contentVelocity, -config.maxFlingSpeed, config.maxFlingSpeed)
}

export function flingStateFromVelocity(velocity, config = CAROUSEL_PHYSICS) {
  const clamped = Number.isFinite(velocity)
    ? clamp(velocity, -config.maxFlingSpeed, config.maxFlingSpeed)
    : 0
  if (clamped > 0) {
    return { mode: 'rtl', velocity: clamped, elapsed: 0 }
  }
  if (clamped < -config.ltrFlingMinimumSpeed) {
    return { mode: 'brake', velocity: clamped, elapsed: 0 }
  }
  return createTrainStartState()
}

function smoothStartDistance(u, config) {
  const clamped = clamp(u, 0, 1)
  return (
    config.cruiseSpeed *
    config.trainStartSeconds *
    (clamped * clamped * clamped - 0.5 * clamped * clamped * clamped * clamped)
  )
}

function smoothStartVelocity(u, config) {
  const clamped = clamp(u, 0, 1)
  return (
    config.cruiseSpeed *
    (3 * clamped * clamped - 2 * clamped * clamped * clamped)
  )
}

export function stepCarouselPhysics(state, dt, config = CAROUSEL_PHYSICS) {
  if (!Number.isFinite(dt) || dt <= 0) {
    return { state, distance: 0 }
  }
  const cruiseSpeed = config.cruiseSpeed
  let current =
    state && typeof state.mode === 'string'
      ? state
      : createCruiseState(config)
  let remaining = dt
  let distance = 0
  let guard = 0

  while (remaining > 1e-9 && guard < 8) {
    guard += 1

    if (current.mode === 'cruise') {
      distance += cruiseSpeed * remaining
      current = { mode: 'cruise', velocity: cruiseSpeed, elapsed: 0 }
      remaining = 0
      break
    }

    if (current.mode === 'rtl') {
      const tau = config.rtlDecaySeconds
      const offset = current.velocity - cruiseSpeed
      const decay = Math.exp(-remaining / tau)
      const nextVelocity = cruiseSpeed + offset * decay
      distance +=
        cruiseSpeed * remaining + offset * tau * (1 - decay)
      current =
        Math.abs(nextVelocity - cruiseSpeed) <= config.cruiseSnapSpeed
          ? { mode: 'cruise', velocity: cruiseSpeed, elapsed: 0 }
          : { mode: 'rtl', velocity: nextVelocity, elapsed: 0 }
      remaining = 0
      break
    }

    if (current.mode === 'brake') {
      const tau = config.ltrBrakeSeconds
      const velocity = current.velocity
      if (!Number.isFinite(velocity) || velocity >= 0) {
        current = { mode: 'dwell', velocity: 0, elapsed: 0 }
        continue
      }
      const speed = Math.abs(velocity)
      if (speed <= config.stopSpeed) {
        current = { mode: 'dwell', velocity: 0, elapsed: 0 }
        continue
      }
      const timeToStop = tau * Math.log(speed / config.stopSpeed)
      if (remaining >= timeToStop) {
        distance += velocity * tau * (1 - Math.exp(-timeToStop / tau))
        remaining = Math.max(0, remaining - timeToStop)
        current = { mode: 'dwell', velocity: 0, elapsed: 0 }
        continue
      }
      const decay = Math.exp(-remaining / tau)
      distance += velocity * tau * (1 - decay)
      current = { mode: 'brake', velocity: velocity * decay, elapsed: 0 }
      remaining = 0
      break
    }

    if (current.mode === 'dwell') {
      const dwellLeft = Math.max(0, config.dwellSeconds - current.elapsed)
      if (remaining < dwellLeft) {
        current = {
          mode: 'dwell',
          velocity: 0,
          elapsed: current.elapsed + remaining,
        }
        remaining = 0
        break
      }
      remaining -= dwellLeft
      current = { mode: 'start', velocity: 0, elapsed: 0 }
      continue
    }

    if (current.mode === 'start') {
      const duration = config.trainStartSeconds
      if (!(duration > 0)) {
        current = { mode: 'cruise', velocity: cruiseSpeed, elapsed: 0 }
        continue
      }
      const left = Math.max(0, duration - current.elapsed)
      const consume = Math.min(remaining, left)
      const startU = clamp(current.elapsed / duration, 0, 1)
      const endU = clamp((current.elapsed + consume) / duration, 0, 1)
      distance += smoothStartDistance(endU, config) - smoothStartDistance(startU, config)
      const velocity = smoothStartVelocity(endU, config)
      const elapsed = current.elapsed + consume
      remaining = Math.max(0, remaining - consume)
      current =
        elapsed >= duration - 1e-9
          ? { mode: 'cruise', velocity: cruiseSpeed, elapsed: 0 }
          : { mode: 'start', velocity, elapsed }
      continue
    }

    current = { mode: 'cruise', velocity: cruiseSpeed, elapsed: 0 }
  }

  return { state: current, distance }
}
