import type { CSSProperties } from 'react'

const TILE_COLORS = [
  '#ff2bd6',
  '#ff4d6d',
  '#ff6b2c',
  '#ffd60a',
  '#c6ff3a',
  '#3dff8a',
  '#2de2e6',
  '#3d8bff',
  '#7a5cff',
  '#c77dff',
  '#ff4fa3',
  '#ff9e00',
  '#00f0ff',
  '#b8ff3c',
  '#ff5af1',
  '#4dffc8',
]

type BoardProps = {
  highlighted: number | null
  interactive: boolean
  onPress: (index: number) => void
}

export function Board({ highlighted, interactive, onPress }: BoardProps) {
  return (
    <div className="board" role="group" aria-label="Memory tiles">
      {TILE_COLORS.map((color, index) => {
        const lit = highlighted === index
        return (
          <button
            key={color}
            type="button"
            className={lit ? 'tile lit' : 'tile'}
            style={{ '--tile': color } as CSSProperties}
            aria-label={`Tile ${index + 1}`}
            aria-pressed={lit}
            disabled={!interactive}
            onClick={() => onPress(index)}
          />
        )
      })}
    </div>
  )
}
