/**
 * Detección de ingredientes. DEMO: devuelve una lista de ejemplo, NO analiza la foto.
 * Sustituir por el servicio de visión cuando esté disponible.
 */
export const DEMO_VISION = true

export async function detectIngredients(_photo: Blob): Promise<string[]> {
  await new Promise((r) => setTimeout(r, 900))
  return ['Tomates', 'Huevos', 'Queso', 'Ajo', 'Albahaca', 'Leche', 'Limón', 'Mantequilla']
}
