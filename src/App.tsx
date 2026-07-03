import { useEffect, useRef, useState } from 'react'
import './App.css'
import dragonIdle from './assets/dragon/south.png'
import dragonRight from './assets/dragon/east.png'
import dragonLeft from './assets/dragon/west.png'
import dragonJump from './assets/dragon/north.png'
import soldierSouth from './assets/enemies/soldier/south.png'
import soldierEast from './assets/enemies/soldier/east.png'
import soldierWest from './assets/enemies/soldier/west.png'
import soldierNorth from './assets/enemies/soldier/north.png'
import archerSouth from './assets/enemies/archer/south.png'
import archerEast from './assets/enemies/archer/east.png'
import archerWest from './assets/enemies/archer/west.png'
import archerNorth from './assets/enemies/archer/north.png'
import knightSouth from './assets/enemies/knight/south.png'
import knightEast from './assets/enemies/knight/east.png'
import knightWest from './assets/enemies/knight/west.png'
import knightNorth from './assets/enemies/knight/north.png'

type GameStatus = 'ready' | 'playing' | 'won' | 'lost'
type Facing = 'left' | 'right'
type EnemyKind = 'soldier' | 'archer' | 'knight'
type ProjectileKind = 'fireball' | 'arrow'

interface Player {
  x: number
  y: number
  w: number
  h: number
  vx: number
  vy: number
  facing: Facing
  grounded: boolean
  jumpsLeft: number
  hoverTimer: number
  health: number
  invulnerable: number
  fireCooldown: number
}

interface Platform {
  x: number
  y: number
  w: number
  h: number
}

interface Enemy {
  id: number
  kind: EnemyKind
  x: number
  y: number
  w: number
  h: number
  vx: number
  health: number
  alive: boolean
  cooldown: number
  facing: Facing
}

interface Projectile {
  id: number
  kind: ProjectileKind
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  damage: number
  alive: boolean
}

interface Tower {
  id: number
  x: number
  y: number
  w: number
  h: number
  cooldown: number
}

interface GameState {
  player: Player
  platforms: Platform[]
  enemies: Enemy[]
  projectiles: Projectile[]
  towers: Tower[]
  cameraX: number
  status: GameStatus
  score: number
  time: number
}

interface SpriteAssets {
  dragon: HTMLImageElement[]
  soldier: HTMLImageElement[]
  archer: HTMLImageElement[]
  knight: HTMLImageElement[]
}

const VIEW_WIDTH = 960
const VIEW_HEIGHT = 540
const WORLD_WIDTH = 5000
const GROUND_Y = 470
const GRAVITY = 0.20
const PLAYER_SPRITE_GROUND_OFFSET = 55
const ENEMY_SPRITE_GROUND_OFFSET = 55
const PLAYER_SPEED = 2.1
const JUMP_POWER = 6.4
const HOVER_FRAMES = 90
const FIREBALL_SPEED = 4.1
const ARROW_SPEED = 2.3

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by
}

function createGame(): GameState {
  const platforms: Platform[] = [
    { x: 0, y: GROUND_Y, w: WORLD_WIDTH, h: 80 },
    { x: 420, y: 405, w: 190, h: 18 },
    { x: 760, y: 345, w: 180, h: 18 },
    { x: 1120, y: 400, w: 180, h: 18 },
    { x: 1460, y: 330, w: 180, h: 18 },
    { x: 1820, y: 395, w: 200, h: 18 },
    { x: 2200, y: 335, w: 180, h: 18 },
    { x: 2560, y: 395, w: 220, h: 18 },
    { x: 2960, y: 340, w: 180, h: 18 },
    { x: 3330, y: 395, w: 240, h: 18 },
    { x: 3760, y: 330, w: 190, h: 18 },
    { x: 4120, y: 395, w: 220, h: 18 },
  ]

  const enemies: Enemy[] = [
    { id: 1, kind: 'soldier', x: 330, y: GROUND_Y - 38, w: 34, h: 38, vx: -1.7, health: 2, alive: true, cooldown: 0, facing: 'left' },
    { id: 2, kind: 'soldier', x: 980, y: GROUND_Y - 38, w: 34, h: 38, vx: 1.3, health: 2, alive: true, cooldown: 0, facing: 'right' },
    { id: 3, kind: 'archer', x: 860, y: 345 - 36, w: 30, h: 36, vx: 0, health: 2, alive: true, cooldown: 120, facing: 'left' },
    { id: 4, kind: 'knight', x: 1500, y: GROUND_Y - 48, w: 44, h: 48, vx: 1.8, health: 3, alive: true, cooldown: 0, facing: 'right' },
    { id: 5, kind: 'soldier', x: 2260, y: GROUND_Y - 38, w: 34, h: 38, vx: -0.7, health: 2, alive: true, cooldown: 0, facing: 'left' },
    { id: 6, kind: 'archer', x: 2870, y: 340 - 36, w: 30, h: 36, vx: 0, health: 2, alive: true, cooldown: 110, facing: 'left' },
    { id: 7, kind: 'knight', x: 3680, y: GROUND_Y - 48, w: 44, h: 48, vx: 3.7, health: 3, alive: true, cooldown: 0, facing: 'right' },
  ]

  const towers: Tower[] = [
    { id: 1, x: 4300, y: 220, w: 70, h: 110, cooldown: 220 },
    { id: 2, x: 4560, y: 220, w: 70, h: 110, cooldown: 260 },
  ]

  return {
    player: {
      x: 80,
      y: GROUND_Y - 50,
      w: 54,
      h: 50,
      vx: 0,
      vy: 0,
      facing: 'right',
      grounded: true,
      jumpsLeft: 2,
      hoverTimer: 0,
      health: 100,
      invulnerable: 0,
      fireCooldown: 0,
    },
    platforms,
    enemies,
    projectiles: [],
    towers,
    cameraX: 0,
    status: 'ready',
    score: 0,
    time: 0,
  }
}

function updateGame(state: GameState, input: InputState) {
  if (state.status !== 'playing') {
    return
  }

  state.time += 1
  const player = state.player

  if (player.grounded) {
    player.jumpsLeft = 2
  }

  if (input.left) {
    player.vx = -PLAYER_SPEED
    player.facing = 'left'
  } else if (input.right) {
    player.vx = PLAYER_SPEED
    player.facing = 'right'
  } else {
    player.vx *= 0.84
  }

  if (input.jumpPressed) {
    if (player.grounded) {
      player.vy = -JUMP_POWER
      player.grounded = false
      player.jumpsLeft = 1
    } else if (player.jumpsLeft > 0) {
      player.vy = -JUMP_POWER
      player.grounded = false
      player.jumpsLeft -= 1
    }
    player.hoverTimer = HOVER_FRAMES
    input.jumpPressed = false
  }

  if (player.hoverTimer > 0 && input.jumpHeld) {
    player.vy = Math.min(player.vy, -0.5)
    player.hoverTimer -= 1
  } else if (!input.jumpHeld) {
    player.hoverTimer = 0
  }

  player.vy += GRAVITY
  player.x += player.vx
  player.y += player.vy

  if (player.x < 0) {
    player.x = 0
  }
  if (player.x + player.w > WORLD_WIDTH) {
    player.x = WORLD_WIDTH - player.w
  }

  player.grounded = false
  for (const platform of state.platforms) {
    if (
      rectsOverlap(
        player.x,
        player.y + player.h,
        player.w,
        6,
        platform.x,
        platform.y,
        platform.w,
        platform.h,
      ) && player.vy >= 0
    ) {
      player.y = platform.y - player.h
      player.vy = 0
      player.grounded = true
      break
    }
  }

  if (player.y + player.h >= GROUND_Y && player.vy >= 0) {
    player.y = GROUND_Y - player.h
    player.vy = 0
    player.grounded = true
  }

  player.invulnerable = Math.max(0, player.invulnerable - 1)
  player.fireCooldown = Math.max(0, player.fireCooldown - 1)

  if (input.firePressed && player.fireCooldown === 0) {
    const fireball: Projectile = {
      id: state.time,
      kind: 'fireball',
      x: player.facing === 'right' ? player.x + player.w : player.x - 12,
      y: player.y + player.h / 2 - 8,
      vx: player.facing === 'right' ? FIREBALL_SPEED : -FIREBALL_SPEED,
      vy: 0,
      w: 16,
      h: 12,
      damage: 1,
      alive: true,
    }
    state.projectiles.push(fireball)
    player.fireCooldown = 24
    input.firePressed = false
  }

  for (let i = state.projectiles.length - 1; i >= 0; i -= 1) {
    const projectile = state.projectiles[i]
    if (!projectile.alive) {
      state.projectiles.splice(i, 1)
      continue
    }

    projectile.x += projectile.vx
    projectile.y += projectile.vy

    if (projectile.kind === 'fireball') {
      if (projectile.x < -50 || projectile.x > WORLD_WIDTH + 50) {
        projectile.alive = false
        continue
      }
    } else {
      if (projectile.x < -80 || projectile.x > WORLD_WIDTH + 80) {
        projectile.alive = false
        continue
      }
    }

    for (const enemy of state.enemies) {
      if (!enemy.alive) {
        continue
      }
      if (rectsOverlap(projectile.x, projectile.y, projectile.w, projectile.h, enemy.x, enemy.y, enemy.w, enemy.h)) {
        if (projectile.kind === 'fireball') {
          enemy.health -= projectile.damage
          if (enemy.health <= 0) {
            enemy.alive = false
            state.score += 40
          }
          projectile.alive = false
          break
        }
      }
    }
  }

  for (const enemy of state.enemies) {
    if (!enemy.alive) {
      continue
    }

    if (enemy.kind === 'soldier') {
      enemy.x += enemy.vx
      if (enemy.x < 50 || enemy.x + enemy.w > WORLD_WIDTH - 50) {
        enemy.vx *= -1
        enemy.facing = enemy.vx > 0 ? 'right' : 'left'
      }
      enemy.facing = enemy.vx > 0 ? 'right' : 'left'
    } else if (enemy.kind === 'knight') {
      enemy.x += enemy.vx
      if (enemy.x < 60 || enemy.x + enemy.w > WORLD_WIDTH - 60) {
        enemy.vx *= -1
        enemy.facing = enemy.vx > 0 ? 'right' : 'left'
      }
      enemy.facing = enemy.vx > 0 ? 'right' : 'left'
    } else if (enemy.kind === 'archer') {
      enemy.cooldown -= 1
      if (enemy.cooldown <= 0) {
        state.projectiles.push({
          id: state.time + enemy.id,
          kind: 'arrow',
          x: enemy.x + (enemy.facing === 'right' ? enemy.w : -6),
          y: enemy.y + 10,
          vx: enemy.facing === 'right' ? ARROW_SPEED : -ARROW_SPEED,
          vy: 0,
          w: 12,
          h: 6,
          damage: 10,
          alive: true,
        })
        enemy.cooldown = 220
      }
    }

    if (rectsOverlap(player.x, player.y, player.w, player.h, enemy.x, enemy.y, enemy.w, enemy.h) && player.invulnerable === 0) {
      player.health -= 12
      player.invulnerable = 45
    }
  }

  for (const tower of state.towers) {
    tower.cooldown -= 1
    if (tower.cooldown <= 0 && player.x + 220 > tower.x && player.x < tower.x + 220) {
      state.projectiles.push({
        id: state.time + tower.id,
        kind: 'arrow',
        x: tower.x + 20,
        y: tower.y + 20,
        vx: -ARROW_SPEED,
        vy: 0,
        w: 12,
        h: 6,
        damage: 10,
        alive: true,
      })
      tower.cooldown = 260
    }
  }

  for (const projectile of state.projectiles) {
    if (!projectile.alive) {
      continue
    }
    if (projectile.kind === 'arrow' && rectsOverlap(player.x, player.y, player.w, player.h, projectile.x, projectile.y, projectile.w, projectile.h) && player.invulnerable === 0) {
      player.health -= projectile.damage
      player.invulnerable = 40
      projectile.alive = false
    }
  }

  if (player.health <= 0) {
    state.status = 'lost'
  }

  if (player.x >= 4520) {
    state.status = 'won'
  }
}

interface InputState {
  left: boolean
  right: boolean
  jumpPressed: boolean
  jumpHeld: boolean
  firePressed: boolean
}

function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const inputRef = useRef<InputState>({ left: false, right: false, jumpPressed: false, jumpHeld: false, firePressed: false })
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

    const loadSprite = (src: string) => {
      const image = new Image()
      image.src = src
      return image
    }

    spriteAssetsRef.current = {
      dragon: [loadSprite(dragonIdle), loadSprite(dragonRight), loadSprite(dragonLeft), loadSprite(dragonJump)],
      soldier: [loadSprite(soldierSouth), loadSprite(soldierEast), loadSprite(soldierWest), loadSprite(soldierNorth)],
      archer: [loadSprite(archerSouth), loadSprite(archerEast), loadSprite(archerWest), loadSprite(archerNorth)],
      knight: [loadSprite(knightSouth), loadSprite(knightEast), loadSprite(knightWest), loadSprite(knightNorth)],
    }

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
      if (context) {
        const state = gameRef.current
        if (state.status === 'playing') {
          updateGame(state, inputRef.current)
          setHud({ health: Math.round(state.player.health), score: state.score })
          setStatus(state.status)
        }
        drawScene(context, state, time, spriteAssetsRef.current)
      }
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

function drawScene(context: CanvasRenderingContext2D, state: GameState, time: number, sprites: SpriteAssets) {
  context.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT)

  const sky = context.createLinearGradient(0, 0, 0, VIEW_HEIGHT)
  sky.addColorStop(0, '#3a2a6b')
  sky.addColorStop(0.4, '#5b7cff')
  sky.addColorStop(1, '#d6c284')
  context.fillStyle = sky
  context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT)

  context.save()
  context.translate(-state.cameraX * 0.25, 0)
  for (let i = 0; i < 6; i += 1) {
    context.fillStyle = i % 2 === 0 ? '#5f7a3d' : '#4c6732'
    context.fillRect(i * 900 + (time / 10) % 900, 340, 420, 180)
  }
  context.restore()

  context.save()
  context.translate(-state.cameraX * 0.5, 0)
  context.fillStyle = '#8ca3b8'
  context.fillRect(1100, 280, 260, 140)
  context.fillRect(1450, 250, 220, 180)
  context.restore()

  context.save()
  context.translate(-state.cameraX, 0)
  drawCastle(context, state)
  for (const platform of state.platforms) {
    context.fillStyle = '#7c6b5f'
    context.fillRect(platform.x, platform.y, platform.w, platform.h)
    context.fillStyle = '#a98d74'
    context.fillRect(platform.x, platform.y + 4, platform.w, 4)
  }

  for (const tower of state.towers) {
    context.fillStyle = '#696a7a'
    context.fillRect(tower.x, tower.y, tower.w, tower.h)
    context.fillStyle = '#7f839d'
    context.fillRect(tower.x + 10, tower.y + 18, tower.w - 20, tower.h - 28)
    context.fillStyle = '#f3d76a'
    context.fillRect(tower.x + 18, tower.y + 18, 14, 10)
  }

  for (const enemy of state.enemies) {
    if (!enemy.alive) {
      continue
    }
    drawEnemy(context, enemy, time, sprites)
  }

  for (const projectile of state.projectiles) {
    if (!projectile.alive) {
      continue
    }
    if (projectile.kind === 'fireball') {
      context.fillStyle = '#ffcc33'
      context.fillRect(projectile.x, projectile.y, projectile.w, projectile.h)
      context.fillStyle = '#ff6b35'
      context.fillRect(projectile.x + 2, projectile.y + 2, projectile.w - 4, projectile.h - 4)
    } else {
      context.fillStyle = '#e3d2a4'
      context.fillRect(projectile.x, projectile.y, projectile.w, projectile.h)
    }
  }

  drawPlayer(context, state.player, time, sprites)
  context.restore()

  context.fillStyle = '#f9e8b2'
  context.font = '20px monospace'
  context.fillText('Castle gate ahead', 720, 40)

  if (state.status === 'ready') {
    context.fillStyle = 'rgba(6, 8, 22, 0.78)'
    context.fillRect(150, 130, 660, 220)
    context.fillStyle = '#fff2bc'
    context.font = '28px monospace'
    context.fillText('Dragon Attack', 330, 190)
    context.font = '18px monospace'
    context.fillText('Storm the castle and burn the defenders.', 250, 230)
    context.fillText('Press Enter or the button to begin.', 250, 265)
  }

  if (state.status === 'won') {
    context.fillStyle = 'rgba(6, 8, 22, 0.78)'
    context.fillRect(180, 150, 600, 180)
    context.fillStyle = '#59ff93'
    context.font = '28px monospace'
    context.fillText('Castle breached!', 320, 215)
    context.font = '18px monospace'
    context.fillText('Press restart to fly again.', 300, 255)
  }

  if (state.status === 'lost') {
    context.fillStyle = 'rgba(6, 8, 22, 0.78)'
    context.fillRect(210, 150, 540, 180)
    context.fillStyle = '#ff7a7a'
    context.font = '28px monospace'
    context.fillText('The dragon fell.', 310, 215)
    context.font = '18px monospace'
    context.fillText('Press restart to try again.', 300, 255)
  }
}

function drawCastle(context: CanvasRenderingContext2D, state: GameState) {
  const gateX = 4700
  context.fillStyle = '#55606f'
  context.fillRect(gateX - 120, 280, 280, 210)
  context.fillStyle = '#7d8aa0'
  context.fillRect(gateX - 90, 300, 220, 180)
  context.fillStyle = '#4c5368'
  context.fillRect(gateX - 30, 320, 100, 140)
  context.fillRect(gateX + 90, 320, 40, 140)
  context.fillStyle = '#9aa4b7'
  context.fillRect(gateX - 150, 250, 320, 30)

  const towers = [
    { x: 4380, y: 180, w: 80, h: 140 },
    { x: 4600, y: 180, w: 80, h: 140 },
  ]

  for (const tower of towers) {
    context.fillStyle = '#6f748d'
    context.fillRect(tower.x, tower.y, tower.w, tower.h)
    context.fillStyle = '#8b93aa'
    context.fillRect(tower.x + 10, tower.y + 15, tower.w - 20, tower.h - 30)
  }

  state.cameraX = clamp(state.player.x - 320, 0, WORLD_WIDTH - VIEW_WIDTH)
}

function drawPlayer(context: CanvasRenderingContext2D, player: Player, time: number, sprites: SpriteAssets) {
  if (player.invulnerable > 0 && Math.floor(time / 4) % 2 === 0) {
    return
  }

  const frame = player.grounded && player.vx === 0
    ? 0
    : player.vy < 0
      ? 3
      : player.facing === 'right'
        ? 1
        : 2
  const image = sprites.dragon[frame] ?? sprites.dragon[0]
  const spriteWidth = 192
  const spriteHeight = 192
  const x = player.x - (spriteWidth - player.w) / 2
  const y = player.y + player.h - spriteHeight + PLAYER_SPRITE_GROUND_OFFSET

  if (!image) {
    context.save()
    if (player.facing === 'left') {
      context.translate(player.x + player.w, player.y)
      context.scale(-1, 1)
      context.translate(-player.w, 0)
    } else {
      context.translate(player.x, player.y)
    }
    context.fillStyle = '#2b1f2a'
    context.fillRect(8, 4, 36, 20)
    context.fillRect(14, 20, 24, 20)
    context.fillRect(8, 38, 20, 8)
    context.fillRect(28, 38, 20, 8)
    context.fillStyle = '#ff7f3c'
    context.fillRect(12, 12, 18, 12)
    context.fillRect(18, 28, 16, 12)
    context.fillStyle = '#ffcc33'
    context.fillRect(24, 14, 10, 8)
    context.fillRect(0, 18, 10, 8)
    context.fillStyle = '#ef3d3d'
    context.fillRect(2, 20, 10, 4)
    context.restore()
    return
  }

  const sourceWidth = image.naturalWidth || image.width || spriteWidth
  const sourceHeight = image.naturalHeight || image.height || spriteHeight

  context.save()
  context.imageSmoothingEnabled = false
  context.translate(x, y)
  context.drawImage(image, 0, 0, sourceWidth, sourceHeight, 0, 0, spriteWidth, spriteHeight)
  context.restore()
}

function drawEnemy(context: CanvasRenderingContext2D, enemy: Enemy, time: number, sprites: SpriteAssets) {
  const bob = Math.sin((time + enemy.id * 12) / 12) * 2
  const spriteWidth = 192
  const spriteHeight = 192
  const orientationFrame = enemy.facing === 'right' ? 1 : 2
  const image = enemy.kind === 'soldier'
    ? sprites.soldier[orientationFrame] ?? sprites.soldier[0] ?? null
    : enemy.kind === 'archer'
      ? sprites.archer[orientationFrame] ?? sprites.archer[0] ?? null
      : sprites.knight[orientationFrame] ?? sprites.knight[0] ?? null

  if (!image) {
    context.save()
    if (enemy.facing === 'left') {
      context.translate(enemy.x + enemy.w, enemy.y)
      context.scale(-1, 1)
      context.translate(-enemy.w, 0)
    } else {
      context.translate(enemy.x, enemy.y)
    }
    if (enemy.kind === 'soldier') {
      context.fillStyle = '#182031'
      context.fillRect(8, 0, 18, 20)
      context.fillRect(6, 18, 22, 18)
      context.fillStyle = '#ecf0f1'
      context.fillRect(10, 4, 12, 8)
      context.fillStyle = '#c0392b'
      context.fillRect(12, 18, 14, 8)
    } else if (enemy.kind === 'archer') {
      context.fillStyle = '#3b2a23'
      context.fillRect(6, 0, 18, 18)
      context.fillRect(4, 16, 22, 18)
      context.fillStyle = '#7f8c8d'
      context.fillRect(8, 2, 12, 8)
      context.fillStyle = '#e67e22'
      context.fillRect(16, 4, 10, 8)
    } else {
      context.fillStyle = '#2e1e14'
      context.fillRect(8, 0, 24, 22)
      context.fillRect(4, 20, 28, 24)
      context.fillStyle = '#d4b789'
      context.fillRect(10, 6, 16, 8)
      context.fillRect(12, 28, 14, 10)
    }
    context.restore()
    return
  }

  const sourceWidth = image.naturalWidth || image.width || 192
  const sourceHeight = image.naturalHeight || image.height || 192

  context.save()
  context.imageSmoothingEnabled = false
  const drawX = enemy.x - (spriteWidth - enemy.w) / 2
  const drawY = enemy.y + enemy.h - spriteHeight + bob + ENEMY_SPRITE_GROUND_OFFSET
  if (enemy.facing === 'left') {
    context.translate(drawX + spriteWidth, drawY)
    context.scale(-1, 1)
    context.translate(-spriteWidth, 0)
  } else {
    context.translate(drawX, drawY)
  }
  context.drawImage(image, 0, 0, sourceWidth, sourceHeight, 0, 0, spriteWidth, spriteHeight)
  context.restore()
}

export default App
