import { useEffect, useRef, useState } from 'react'
import { playCorrect, playHighlight, playWrong, unlockAudio } from './audio'

export type Phase = 'idle' | 'showing' | 'input' | 'gameover'

const TILE_COUNT = 16
const LIT_MS = 400
const GAP_MS = 200
const BEST_KEY = 'mind-rush-best'

function randomTile() {
  return Math.floor(Math.random() * TILE_COUNT)
}

function readBest() {
  try {
    const raw = localStorage.getItem(BEST_KEY)
    if (!raw) return 0
    const value = Number.parseInt(raw, 10)
    return Number.isFinite(value) && value > 0 ? value : 0
  } catch {
    return 0
  }
}

function writeBest(value: number) {
  try {
    localStorage.setItem(BEST_KEY, String(value))
  } catch {
    // Ignore private-mode or blocked storage.
  }
}

export function useGame() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [sequence, setSequence] = useState<number[]>([])
  const [highlighted, setHighlighted] = useState<number | null>(null)
  const [inputIndex, setInputIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(1)
  const [best, setBest] = useState(readBest)

  const phaseRef = useRef<Phase>('idle')
  const sequenceRef = useRef<number[]>([])
  const inputIndexRef = useRef(0)
  const scoreRef = useRef(0)
  const levelRef = useRef(1)
  const bestRef = useRef(best)
  const timersRef = useRef<number[]>([])
  const runRef = useRef(0)

  function clearPlayback() {
    runRef.current += 1
    for (const id of timersRef.current) window.clearTimeout(id)
    timersRef.current = []
  }

  useEffect(() => {
    return () => {
      runRef.current += 1
      for (const id of timersRef.current) window.clearTimeout(id)
      timersRef.current = []
    }
  }, [])

  function rememberBest(candidate: number) {
    if (candidate <= bestRef.current) return
    bestRef.current = candidate
    writeBest(candidate)
    setBest(candidate)
  }

  function playSequence(seq: number[]) {
    clearPlayback()
    const run = runRef.current

    const later = (ms: number, fn: () => void) => {
      const id = window.setTimeout(() => {
        if (runRef.current !== run) return
        fn()
      }, ms)
      timersRef.current.push(id)
    }

    seq.forEach((tile, index) => {
      const onAt = index * (LIT_MS + GAP_MS)
      later(onAt, () => {
        setHighlighted(tile)
        playHighlight()
      })
      later(onAt + LIT_MS, () => {
        setHighlighted(null)
        if (index === seq.length - 1) {
          phaseRef.current = 'input'
          setPhase('input')
        }
      })
    })
  }

  function beginRun() {
    unlockAudio()
    const seq = [randomTile(), randomTile(), randomTile()]
    sequenceRef.current = seq
    inputIndexRef.current = 0
    scoreRef.current = 0
    levelRef.current = 1
    phaseRef.current = 'showing'
    setSequence(seq)
    setInputIndex(0)
    setScore(0)
    setLevel(1)
    setHighlighted(null)
    setPhase('showing')
    playSequence(seq)
  }

  function pressTile(index: number) {
    if (phaseRef.current !== 'input') return

    const seq = sequenceRef.current
    if (index !== seq[inputIndexRef.current]) {
      playWrong()
      clearPlayback()
      phaseRef.current = 'gameover'
      setHighlighted(null)
      setPhase('gameover')
      rememberBest(scoreRef.current)
      return
    }

    playCorrect()
    const nextIndex = inputIndexRef.current + 1
    if (nextIndex < seq.length) {
      inputIndexRef.current = nextIndex
      setInputIndex(nextIndex)
      return
    }

    const nextScore = scoreRef.current + 1
    scoreRef.current = nextScore
    setScore(nextScore)
    rememberBest(nextScore)

    const nextLevel = levelRef.current + 1
    levelRef.current = nextLevel
    const grown = [...seq, randomTile()]
    sequenceRef.current = grown
    inputIndexRef.current = 0
    phaseRef.current = 'showing'
    setSequence(grown)
    setInputIndex(0)
    setLevel(nextLevel)
    setHighlighted(null)
    setPhase('showing')
    playSequence(grown)
  }

  return {
    phase,
    sequence,
    highlighted,
    inputIndex,
    score,
    level,
    best,
    start: beginRun,
    restart: beginRun,
    pressTile,
  }
}
