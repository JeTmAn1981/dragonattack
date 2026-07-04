import dragonIdle from '../assets/dragon/south.png'
import dragonRight from '../assets/dragon/east.png'
import dragonLeft from '../assets/dragon/west.png'
import dragonJump from '../assets/dragon/north.png'
import soldierSouth from '../assets/enemies/soldier/south.png'
import soldierEast from '../assets/enemies/soldier/east.png'
import soldierWest from '../assets/enemies/soldier/west.png'
import soldierNorth from '../assets/enemies/soldier/north.png'
import archerSouth from '../assets/enemies/archer/south.png'
import archerEast from '../assets/enemies/archer/east.png'
import archerWest from '../assets/enemies/archer/west.png'
import archerNorth from '../assets/enemies/archer/north.png'
import knightSouth from '../assets/enemies/knight/south.png'
import knightEast from '../assets/enemies/knight/east.png'
import knightWest from '../assets/enemies/knight/west.png'
import knightNorth from '../assets/enemies/knight/north.png'
import type { SpriteAssets } from './types'

export function loadSpriteAssets(): SpriteAssets {
  const loadSprite = (src: string) => {
    const image = new Image()
    image.src = src
    return image
  }

  return {
    dragon: [loadSprite(dragonIdle), loadSprite(dragonRight), loadSprite(dragonLeft), loadSprite(dragonJump)],
    soldier: [loadSprite(soldierSouth), loadSprite(soldierEast), loadSprite(soldierWest), loadSprite(soldierNorth)],
    archer: [loadSprite(archerSouth), loadSprite(archerEast), loadSprite(archerWest), loadSprite(archerNorth)],
    knight: [loadSprite(knightSouth), loadSprite(knightEast), loadSprite(knightWest), loadSprite(knightNorth)],
  }
}
