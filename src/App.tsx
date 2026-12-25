import { useState } from 'react'
import { Board } from './components/Board'
import { setMuted } from './game/audio'
import { useGame } from './game/useGame'

function statusFor(phase: string) {
  if (phase === 'showing') return 'Watch the sequence'
  if (phase === 'input') return 'Your turn — repeat it'
  if (phase === 'gameover') return 'Game over'
  return 'Follow the lights, then repeat them'
}

export default function App() {
  const { phase, highlighted, score, level, best, start, restart, pressTile } = useGame()
  const [muted, setMutedState] = useState(false)

  function toggleMute() {
    const next = !muted
    setMuted(next)
    setMutedState(next)
  }

  const playing = phase === 'showing' || phase === 'input'

  return (
    <div className="app">
      <header className="top">
        <div>
          <p className="eyebrow">Neon memory</p>
          <h1>Mind Rush</h1>
          <p className="subtitle">The Memory Challenge</p>
        </div>
        <button
          type="button"
          className={muted ? 'mute is-muted' : 'mute'}
          aria-pressed={muted}
          onClick={toggleMute}
        >
          {muted ? 'Muted' : 'Sound'}
        </button>
      </header>

      <section className="dashboard" aria-label="Scoreboard">
        <div className="stat">
          <span>Score</span>
          <strong>{score}</strong>
        </div>
        <div className="stat">
          <span>Best</span>
          <strong>{best}</strong>
        </div>
        <div className="stat">
          <span>Level</span>
          <strong>{level}</strong>
        </div>
      </section>

      <p className="status" aria-live="polite">
        {statusFor(phase)}
      </p>

      <div className="stage">
        <Board
          highlighted={highlighted}
          interactive={phase === 'input'}
          onPress={pressTile}
        />
        {phase === 'gameover' && (
          <div className="overlay" role="dialog" aria-label="Game over">
            <p className="overlay-kicker">Game over</p>
            <h2>That tile was wrong</h2>
            <p className="overlay-score">
              You cleared <strong>{score}</strong> {score === 1 ? 'round' : 'rounds'}
            </p>
            <p className="overlay-best">Best {best}</p>
            <button type="button" className="btn btn-primary" onClick={start}>
              Play again
            </button>
          </div>
        )}
      </div>

      <div className="actions">
        {phase === 'idle' && (
          <button type="button" className="btn btn-primary" onClick={start}>
            Start Game
          </button>
        )}
        {playing && (
          <button type="button" className="btn btn-ghost" onClick={restart}>
            Restart
          </button>
        )}
        {phase === 'gameover' && (
          <button type="button" className="btn btn-ghost" onClick={restart}>
            Restart
          </button>
        )}
      </div>
    </div>
  )
}
