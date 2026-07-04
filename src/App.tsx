import { useEffect, useRef, useState } from 'react'
import './App.css'
import { loadSpriteAssets } from './game/assets'
import { VIEW_WIDTH, VIEW_HEIGHT } from './game/constants'
import { createGame, createInputState, updateGame } from './game/logic'
import { drawScene } from './game/render'
import type { GameState, InputState, GameStatus, SpriteAssets } from './game/types'

function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const inputRef = useRef<InputState>(createInputState())
  const gameRef = useRef<GameState>(createGame())
  const spriteAssetsRef = useRef<SpriteAssets>({ dragon: [], soldier: [], archer: [], knight: [] })
  const [status, setStatus] = useState<GameStatus>('ready')
  const [hud, setHud] = useState({ health: 100, score: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }

    const context = canvas.getContext('2d')
    if (!context) {
      return
    }

    spriteAssetsRef.current = loadSpriteAssets()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') {
        inputRef.current.left = true
        event.preventDefault()
      }
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
        inputRef.current.right = true
        event.preventDefault()
      }
      if (event.key === 'ArrowUp' || event.key === ' ' || event.key.toLowerCase() === 'w') {
        if (!inputRef.current.jumpHeld) {
          inputRef.current.jumpPressed = true
        }
        inputRef.current.jumpHeld = true
        event.preventDefault()
      }
      if (event.key.toLowerCase() === 'f' || event.key.toLowerCase() === 'x') {
        inputRef.current.firePressed = true
        event.preventDefault()
      }
      if (event.key === 'Enter' && gameRef.current.status !== 'playing') {
        startGame()
      }
    }

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') {
        inputRef.current.left = false
      }
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
        inputRef.current.right = false
      }
      if (event.key === 'ArrowUp' || event.key === ' ' || event.key.toLowerCase() === 'w') {
        inputRef.current.jumpHeld = false
      }
    }

    const startGame = () => {
      gameRef.current = createGame()
      gameRef.current.status = 'playing'
      setStatus('playing')
      setHud({ health: 100, score: 0 })
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    const render = (time: number) => {
      const state = gameRef.current
      if (state.status === 'playing') {
        updateGame(state, inputRef.current)
        setHud({ health: Math.round(state.player.health), score: state.score })
        setStatus(state.status)
      }
      drawScene(context, state, time, spriteAssetsRef.current)
      window.requestAnimationFrame(render)
    }

    render(0)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  return (
    <main className="app-shell">
      <section className="game-card">
        <header className="title-bar">
          <div>
            <p className="eyebrow">Retro arcade prototype</p>
            <h1>Dragon Attack</h1>
          </div>
          <div className="hud">
            <span>HP {hud.health}</span>
            <span>Score {hud.score}</span>
          </div>
        </header>

        <canvas ref={canvasRef} width={VIEW_WIDTH} height={VIEW_HEIGHT} className="game-canvas" />

        <footer className="controls">
          <div>
            <strong>Controls</strong>
            <p>Move with A / D or ← / → • Jump with W / ↑ / Space • Fire with F / X</p>
          </div>
          <button type="button" onClick={() => {
            gameRef.current = createGame()
            gameRef.current.status = 'playing'
            setStatus('playing')
            setHud({ health: 100, score: 0 })
          }}>
            {status === 'playing' ? 'Restart run' : 'Start assault'}
          </button>
        </footer>
      </section>
    </main>
  )
}

export default App
