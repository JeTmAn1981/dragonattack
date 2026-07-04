export type GameStatus = 'ready' | 'playing' | 'won' | 'lost'
export type Facing = 'left' | 'right'
export type EnemyKind = 'soldier' | 'archer' | 'knight'
export type ProjectileKind = 'fireball' | 'arrow'

export interface Player {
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

export interface Platform {
  x: number
  y: number
  w: number
  h: number
}

export interface Enemy {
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

export interface Projectile {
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

export interface Tower {
  id: number
  x: number
  y: number
  w: number
  h: number
  cooldown: number
}

export interface GameState {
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

export interface InputState {
  left: boolean
  right: boolean
  jumpPressed: boolean
  jumpHeld: boolean
  firePressed: boolean
}

export interface SpriteAssets {
  dragon: HTMLImageElement[]
  soldier: HTMLImageElement[]
  archer: HTMLImageElement[]
  knight: HTMLImageElement[]
}
