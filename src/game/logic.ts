import {
  ARROW_SPEED,
  FIREBALL_SPEED,
  GRAVITY,
  GROUND_Y,
  HOVER_FRAMES,
  JUMP_POWER,
  PLAYER_SPEED,
  WORLD_WIDTH,
} from './constants'
import type { GameState, InputState, Platform, Player, Projectile, Tower, Enemy } from './types'

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

export function rectsOverlap(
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

export function createInputState(): InputState {
  return {
    left: false,
    right: false,
    jumpPressed: false,
    jumpHeld: false,
    firePressed: false,
  }
}

export function createGame(): GameState {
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
    { id: 3, kind: 'archer', x: 860, y: 345 - 36, w: 54, h: 54, vx: 0, health: 2, alive: true, cooldown: 120, facing: 'left' },
    { id: 4, kind: 'knight', x: 1500, y: GROUND_Y - 48, w: 44, h: 48, vx: 1.8, health: 3, alive: true, cooldown: 0, facing: 'right' },
    { id: 5, kind: 'soldier', x: 2260, y: GROUND_Y - 38, w: 34, h: 38, vx: -0.7, health: 2, alive: true, cooldown: 0, facing: 'left' },
    { id: 6, kind: 'archer', x: 2870, y: 340 - 36, w: 54, h: 54, vx: 0, health: 2, alive: true, cooldown: 110, facing: 'left' },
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

export function updateGame(state: GameState, input: InputState) {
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
