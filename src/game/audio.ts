let context: AudioContext | null = null
let muted = false

export function setMuted(next: boolean) {
  muted = next
}

/** Create or resume audio from a user gesture (Start, Restart, Play again). */
export function unlockAudio() {
  if (!context) context = new AudioContext()
  if (context.state === 'suspended') void context.resume()
}

function beep(
  frequency: number,
  duration: number,
  type: OscillatorType,
  volume: number,
  slideTo?: number,
) {
  if (muted || !context) return

  const start = () => {
    if (muted || !context) return
    const now = context.currentTime
    const osc = context.createOscillator()
    const gain = context.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(frequency, now)
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration)
    }
    gain.gain.setValueAtTime(volume, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    osc.connect(gain)
    gain.connect(context.destination)
    osc.start(now)
    osc.stop(now + duration)
  }

  if (context.state === 'running') start()
  else void context.resume().then(start)
}

export function playHighlight() {
  beep(760, 0.14, 'sine', 0.12)
}

export function playCorrect() {
  beep(990, 0.09, 'sine', 0.1)
}

export function playWrong() {
  beep(196, 0.32, 'square', 0.08, 78)
}
