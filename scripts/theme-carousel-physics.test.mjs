import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CAROUSEL_PHYSICS,
  CAROUSEL_SPEED_PX_PER_SECOND,
  computeContentFlingVelocity,
  createCruiseState,
  createTrainStartState,
  flingStateFromVelocity,
  stepCarouselPhysics,
  wrapPosition,
} from '../src/components/themeCarouselPhysics.js'

const DT = 1 / 120

function simulate(initial, seconds, dt = DT, config = CAROUSEL_PHYSICS) {
  let state = initial
  let position = 0
  const frames = Math.round(seconds / dt)
  const speeds = [Math.abs(state.velocity)]
  for (let index = 0; index < frames; index += 1) {
    const step = stepCarouselPhysics(state, dt, config)
    state = step.state
    position += step.distance
    speeds.push(Math.abs(state.velocity))
  }
  return { state, position, speeds }
}

test('default cruise runs at the original speed', () => {
  assert.equal(CAROUSEL_SPEED_PX_PER_SECOND, 62)
  const start = createCruiseState()
  const step = stepCarouselPhysics(start, 1)
  assert.equal(step.state.mode, 'cruise')
  assert.equal(step.state.velocity, 62)
  assert.ok(Math.abs(step.distance - 62) < 1e-9)
})

test('wrapPosition wraps both directions and guards invalid periods', () => {
  assert.equal(wrapPosition(120, 100), 20)
  assert.equal(wrapPosition(-1, 100), 99)
  assert.equal(wrapPosition(-120, 100), 80)
  assert.equal(wrapPosition(50, 0), 0)
  assert.equal(wrapPosition(Number.NaN, 100), 0)
})

test('leftward pointer samples produce positive RTL velocity', () => {
  assert.equal(
    computeContentFlingVelocity([
      { x: 300, t: 0 },
      { x: 200, t: 50 },
    ]),
    2000,
  )
  assert.equal(
    computeContentFlingVelocity([
      { x: 100, t: 0 },
      { x: 200, t: 50 },
    ]),
    -2000,
  )
})

test('fling velocity uses only the recent sample window', () => {
  const velocity = computeContentFlingVelocity([
    { x: 400, t: 0 },
    { x: 350, t: 50 },
    { x: 340, t: 100 },
    { x: 330, t: 120 },
  ])
  assert.ok(Math.abs(velocity - 20 / 0.07) < 1e-6)
  assert.equal(
    computeContentFlingVelocity([
      { x: 300, t: 0 },
      { x: 200, t: 10 },
      { x: 200, t: 300 },
    ]),
    0,
  )
})

test('fling velocity clamps to the configured maximum', () => {
  assert.equal(
    computeContentFlingVelocity([
      { x: 1000, t: 0 },
      { x: 0, t: 1 },
    ]),
    CAROUSEL_PHYSICS.maxFlingSpeed,
  )
  assert.equal(
    computeContentFlingVelocity([
      { x: 0, t: 0 },
      { x: 1000, t: 1 },
    ]),
    -CAROUSEL_PHYSICS.maxFlingSpeed,
  )
})

test('right-to-left fling slows to the default speed and keeps moving', () => {
  const initial = flingStateFromVelocity(1400)
  assert.equal(initial.mode, 'rtl')
  assert.equal(initial.velocity, 1400)
  const { state, position, speeds } = simulate(initial, 8)
  assert.equal(state.mode, 'cruise')
  assert.equal(state.velocity, CAROUSEL_SPEED_PX_PER_SECOND)
  assert.ok(position > 0)
  for (let index = 1; index < speeds.length; index += 1) {
    assert.ok(speeds[index] <= speeds[index - 1] + 1e-9)
    assert.ok(speeds[index] >= CAROUSEL_SPEED_PX_PER_SECOND - 1e-9)
  }
  assert.ok(speeds[60] > CAROUSEL_SPEED_PX_PER_SECOND * 2)
  const afterCruise = stepCarouselPhysics(state, 0.5)
  assert.ok(Math.abs(afterCruise.distance - 31) < 1e-9)
})

test('slow leftward release eases up to default without overshoot', () => {
  const { state, speeds } = simulate(flingStateFromVelocity(20), 4)
  assert.equal(state.mode, 'cruise')
  assert.equal(state.velocity, CAROUSEL_SPEED_PX_PER_SECOND)
  for (let index = 1; index < speeds.length; index += 1) {
    assert.ok(speeds[index] >= speeds[index - 1] - 1e-9)
    assert.ok(speeds[index] <= CAROUSEL_SPEED_PX_PER_SECOND + 1e-9)
  }
})

test('left-to-right fling brakes to rest, dwells, then starts like a train', () => {
  const initial = flingStateFromVelocity(-900)
  assert.equal(initial.mode, 'brake')
  let state = initial
  let elapsed = 0
  let position = 0
  let brakeSpeed = Number.POSITIVE_INFINITY
  let brakeTime = 0
  let sawDwell = false
  let dwellStart = -1
  let dwellEnd = -1
  let startStart = -1
  let startEnd = -1
  let maxAcceleration = 0
  let previousVelocity = 0

  while (elapsed < 6 && state.mode !== 'cruise') {
    const step = stepCarouselPhysics(state, DT)
    const previousMode = state.mode
    state = step.state
    position += step.distance
    elapsed += DT

    if (state.mode === 'brake') {
      const speed = Math.abs(state.velocity)
      assert.ok(speed <= brakeSpeed + 1e-9)
      brakeSpeed = speed
      brakeTime = elapsed
    } else if (previousMode === 'brake') {
      assert.ok(state.mode === 'dwell')
      brakeTime = elapsed
    }

    if (state.mode === 'dwell') {
      sawDwell = true
      if (dwellStart < 0) dwellStart = elapsed
      if (previousMode === 'dwell') assert.ok(Math.abs(step.distance) < 1e-9)
      assert.equal(step.state.velocity, 0)
    }

    if (previousMode === 'dwell' && state.mode === 'start') {
      dwellEnd = elapsed
    }

    if (state.mode === 'start') {
      if (startStart < 0) startStart = elapsed
      const acceleration = Math.abs(state.velocity - previousVelocity) / DT
      maxAcceleration = Math.max(maxAcceleration, acceleration)
      previousVelocity = state.velocity
    }

    if (previousMode === 'start' && state.mode === 'cruise') {
      startEnd = elapsed
    }
  }

  assert.ok(brakeTime > 0.5)
  assert.ok(position < 0)
  assert.ok(sawDwell)
  assert.ok(dwellStart > 0)
  assert.ok(dwellEnd > dwellStart)
  assert.ok(Math.abs(dwellEnd - dwellStart - CAROUSEL_PHYSICS.dwellSeconds) < 0.04)
  assert.ok(startStart > 0)
  assert.ok(startEnd > startStart)
  assert.ok(Math.abs(startEnd - startStart - CAROUSEL_PHYSICS.trainStartSeconds) < 0.04)
  assert.equal(state.mode, 'cruise')
  assert.equal(state.velocity, CAROUSEL_SPEED_PX_PER_SECOND)
  assert.ok(maxAcceleration < CAROUSEL_SPEED_PX_PER_SECOND * 2)
})

test('rest release starts smoothly and stops accelerating at default speed', () => {
  const initial = flingStateFromVelocity(0)
  assert.equal(initial.mode, 'start')
  assert.equal(initial.velocity, 0)
  let state = initial
  let velocity = 0
  let previous = 0
  let total = 0
  let elapsed = 0
  let reachedCruise = false
  while (elapsed < 4) {
    const step = stepCarouselPhysics(state, DT)
    state = step.state
    total += step.distance
    elapsed += DT
    if (state.mode === 'cruise') {
      reachedCruise = true
      assert.equal(state.velocity, CAROUSEL_SPEED_PX_PER_SECOND)
      break
    }
    if (elapsed > 0.02) {
      assert.ok(state.velocity >= previous - 1e-9)
      assert.ok(state.velocity <= CAROUSEL_SPEED_PX_PER_SECOND + 1e-9)
    }
    previous = state.velocity
  }
  assert.ok(reachedCruise)
  assert.ok(Math.abs(elapsed - CAROUSEL_PHYSICS.trainStartSeconds) < 0.03)
  assert.ok(total > 0)
  const firstStep = stepCarouselPhysics(createTrainStartState(), DT)
  assert.ok(firstStep.state.velocity < 0.1)
  const cruiseStep = stepCarouselPhysics(state, DT)
  assert.ok(Math.abs(cruiseStep.distance - CAROUSEL_PHYSICS.cruiseSpeed * DT) < 1e-9)
})

test('a slow rightward drift resumes the loop without a long brake', () => {
  const state = flingStateFromVelocity(-10)
  assert.equal(state.mode, 'start')
  const fastRightFling = flingStateFromVelocity(-CAROUSEL_PHYSICS.ltrFlingMinimumSpeed - 1)
  assert.equal(fastRightFling.mode, 'brake')
})

test('one large frame can cross dwell into train start without losing time', () => {
  const dwell = { mode: 'dwell', velocity: 0, elapsed: CAROUSEL_PHYSICS.dwellSeconds - 0.02 }
  const step = stepCarouselPhysics(dwell, 0.06)
  assert.equal(step.state.mode, 'start')
  assert.ok(step.state.elapsed > 0.039)
  assert.ok(step.state.velocity > 0)
  assert.ok(step.distance > 0)
})

test('dwell holds the exact position for the configured pause', () => {
  let state = { mode: 'dwell', velocity: 0, elapsed: 0 }
  let distance = 0
  const frames = Math.floor(CAROUSEL_PHYSICS.dwellSeconds / DT)
  for (let index = 0; index < frames; index += 1) {
    const step = stepCarouselPhysics(state, DT)
    state = step.state
    distance += step.distance
  }
  assert.equal(distance, 0)
  assert.equal(state.mode, 'dwell')
})
