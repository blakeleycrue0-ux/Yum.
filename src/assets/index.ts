// Registro único de recursos gráficos. Todos proceden de las ilustraciones originales
// (ver tools/process-assets.py). Las dimensiones evitan saltos de maquetación.
import botanicals from './art/botanicals.webp'
import dinner from './art/dinner.webp'
import logoBlue from './art/logo-blue.png'
import logoCream from './art/logo-cream.png'
import bag from './art/bag.webp'
import fridge from './art/fridge.webp'
import garlic from './art/garlic.webp'
import cheese from './art/cheese.webp'
import garlicInv from './art/garlic-inv.webp'
import tomato from './art/tomato.webp'
import tomatoInv from './art/tomato-inv.webp'
import skillet from './art/skillet.webp'
import whisk from './art/whisk.webp'
import knife from './art/knife.webp'

export type Art = { src: string; w: number; h: number }
const a = (src: string, w: number, h: number): Art => ({ src, w, h })

export const art = {
  botanicals: a(botanicals, 1700, 673),
  dinner: a(dinner, 1122, 832),
  logoBlue: a(logoBlue, 1200, 448),
  logoCream: a(logoCream, 1200, 448),
  bag: a(bag, 643, 900),
  fridge: a(fridge, 1042, 1400),
  garlic: a(garlic, 620, 700),
  cheese: a(cheese, 700, 557),
  garlicInv: a(garlicInv, 620, 700),
  tomato: a(tomato, 800, 704),
  tomatoInv: a(tomatoInv, 800, 704),
  skillet: a(skillet, 726, 1100),
  whisk: a(whisk, 415, 1100),
  knife: a(knife, 621, 1100),
} as const
