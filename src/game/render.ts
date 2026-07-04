import {
  ENEMY_SPRITE_GROUND_OFFSET,
  PLAYER_SPRITE_GROUND_OFFSET,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  WORLD_WIDTH,
} from './constants'
import type { GameState, Player, Enemy, SpriteAssets } from './types'
import { clamp } from './logic'

export function drawScene(context: CanvasRenderingContext2D, state: GameState, time: number, sprites: SpriteAssets) {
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

export function drawPlayer(context: CanvasRenderingContext2D, player: Player, time: number, sprites: SpriteAssets) {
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

export function drawEnemy(context: CanvasRenderingContext2D, enemy: Enemy, time: number, sprites: SpriteAssets) {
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
