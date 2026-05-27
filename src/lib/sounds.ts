/** Lightweight UI sounds via Web Audio — no external assets */
let ctx: AudioContext | null = null

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext()
  return ctx
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.08
) {
  const ac = getCtx()
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = type
  osc.frequency.value = freq
  gain.gain.value = volume
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration)
  osc.connect(gain)
  gain.connect(ac.destination)
  osc.start()
  osc.stop(ac.currentTime + duration)
}

export function playSaveSound() {
  tone(523, 0.1)
  setTimeout(() => tone(659, 0.12), 80)
}

export function playCorrectSound() {
  tone(440, 0.08)
  setTimeout(() => tone(554, 0.08), 60)
  setTimeout(() => tone(659, 0.15), 120)
}

export function playWrongSound() {
  tone(220, 0.2, "triangle", 0.06)
}

export function playStreakSound() {
  ;[523, 659, 784, 1047].forEach((f, i) =>
    setTimeout(() => tone(f, 0.1), i * 90)
  )
}
