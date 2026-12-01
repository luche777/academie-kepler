// Chapitre « Triangles » : la petite géométrie qui sert à dessiner les figures des questions.
// Les figures sont construites à partir des mesures de l'énoncé : le dessin ne contredit jamais les nombres.

import type { Cote, Couleur, ElementGeo, Figure, Pt } from '../../../moteur/types'

export const RAD = Math.PI / 180

/** Arrondi au millième : des coordonnées propres, sans « −0 ». */
const a3 = (x: number) => { const v = Math.round(x * 1000) / 1000; return v === 0 ? 0 : v }
export const pt = (x: number, y: number): Pt => [a3(x), a3(y)]
/** Le point situé à la fraction f du chemin de a vers b (f = 0,5 : le milieu). */
export const vers = (a: Pt, b: Pt, f: number): Pt => pt(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
export const milieu = (a: Pt, b: Pt) => vers(a, b, 0.5)
export const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1])
export const centre = (ps: Pt[]): Pt => pt(ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length)

/** Le pied de la perpendiculaire menée de p à la droite (a b). */
export function pied(p: Pt, a: Pt, b: Pt): Pt {
  const t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / dist(a, b) ** 2
  return vers(a, b, t)
}

/** Le point d'intersection des droites (a b) et (c d). */
export function croisement(a: Pt, b: Pt, c: Pt, d: Pt): Pt {
  const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0])
  const u = a[0] * b[1] - a[1] * b[0], v = c[0] * d[1] - c[1] * d[0]
  return pt((u * (c[0] - d[0]) - (a[0] - b[0]) * v) / den, (u * (c[1] - d[1]) - (a[1] - b[1]) * v) / den)
}

/** Fait tourner une figure autour de l'origine (en degrés), après un retournement gauche-droite si « miroir ». */
export function poser(ps: Pt[], rotation = 0, miroir = false): Pt[] {
  const c = Math.cos(rotation * RAD), s = Math.sin(rotation * RAD)
  return ps.map((p) => { const x = miroir ? -p[0] : p[0]; return pt(x * c - p[1] * s, x * s + p[1] * c) })
}

/** Le triangle dont le côté [AB] mesure « c » et dont les angles en A et en B valent alpha et beta (en degrés). Rend [A, B, C]. */
export function triangleAngles(alpha: number, beta: number, c = 10): Pt[] {
  const b = (c * Math.sin(beta * RAD)) / Math.sin((180 - alpha - beta) * RAD)
  return [pt(0, 0), pt(c, 0), pt(b * Math.cos(alpha * RAD), b * Math.sin(alpha * RAD))]
}

const COTES: [Cote, number][] = [['ne', 45], ['no', 135], ['se', 315], ['so', 225], ['n', 90], ['s', 270], ['e', 0], ['o', 180]]
const ecartAngles = (u: number, v: number) => Math.abs(((((u - v) % 360) + 540) % 360) - 180)

/** Où écrire le nom du point p pour qu'il s'éloigne du point g (le centre de la figure, en général). */
export function coteDe(p: Pt, g: Pt): Cote {
  const t = Math.atan2(p[1] - g[1], p[0] - g[0]) / RAD
  return [...COTES].sort((x, y) => ecartAngles(x[1], t) - ecartAngles(y[1], t))[0][0]
}

/** Où écrire le nom du point p pour qu'il ne touche aucun des traits qui partent de p vers les « voisins ». */
export function coteLibre(p: Pt, voisins: Pt[]): Cote {
  const dirs = voisins.filter((v) => dist(v, p) > 1e-6).map((v) => Math.atan2(v[1] - p[1], v[0] - p[0]) / RAD)
  let meilleur: Cote = 'ne', score = -1
  for (const [c, t] of COTES) {
    const s = Math.min(180, ...dirs.map((d) => ecartAngles(d, t)))
    if (s > score + 1e-6) { score = s; meilleur = c }
  }
  return meilleur
}

/** Un élément de figure, ou une fonction qui le fabrique une fois l'échelle connue (k = nombre de pixels par unité). */
export type Calque = ElementGeo | ((k: number) => ElementGeo)

/** Cadre la figure autour des points donnés (avec une marge pour les noms) et fabrique les éléments. */
export function cadrer(cadre: Pt[], calques: Calque[], marge = 0.16): Figure {
  const xs = cadre.map((p) => p[0]), ys = cadre.map((p) => p[1])
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  const m = marge * Math.max(x1 - x0, 1.7 * (y1 - y0))
  x0 -= m; x1 += m; y0 -= m; y1 += m
  const manque = 1.7 * (y1 - y0) - (x1 - x0)
  if (manque > 0) { x0 -= manque / 2; x1 += manque / 2 }
  const k = 604 / (x1 - x0)
  return { type: 'geo', vue: [a3(x0), a3(y0), a3(x1), a3(y1)], elements: calques.map((c) => (typeof c === 'function' ? c(k) : c)) }
}

export const seg = (a: Pt, b: Pt, o: { couleur?: Couleur; tirets?: boolean; codage?: 1 | 2 | 3; epais?: boolean } = {}): ElementGeo => ({ t: 'segment', a, b, ...o })
export const nomP = (p: Pt, nom: string, cote: Cote, couleur?: Couleur): ElementGeo => ({ t: 'point', p, nom, cote, ...(couleur ? { couleur } : {}) })
export const droit = (s: Pt, a: Pt, b: Pt, couleur?: Couleur): ElementGeo => ({ t: 'angle', s, a, b, droit: true, ...(couleur ? { couleur } : {}) })

/** Un angle marqué par un arc. Plus l'angle est petit (ou son étiquette longue), plus l'arc est grand : la mesure reste lisible. */
export function arc(s: Pt, a: Pt, b: Pt, etiquette: string, mesure: number, couleur: Couleur = 'cyan', o: { rempli?: boolean; rayon?: number } = {}): ElementGeo {
  // L'étiquette s'écrit 17 pixels au-delà de l'arc : on choisit le rayon pour qu'elle tienne entre les deux côtés de l'angle.
  const large = etiquette.length * 8.8 + 10
  const rayon = o.rayon ?? Math.max(26, Math.min(74, Math.ceil(large / (2 * Math.sin((Math.min(mesure, 170) / 2) * RAD)) - 17)))
  return { t: 'angle', s, a, b, etiquette, couleur, rayon, ...(o.rempli ? { rempli: true } : {}) }
}

/**
 * Un texte écrit le long du segment [a b], sans le toucher : du côté du point « cible », ou de l'autre côté si « oppose ».
 * Sert aux longueurs (« 5 cm ») et aux noms de droites.
 */
export function longueur(a: Pt, b: Pt, txt: string, cible: Pt, oppose = false, couleur?: Couleur, f = 0.5): Calque {
  return (k) => {
    const d = dist(a, b) || 1
    let n: Pt = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]
    const cote = (cible[0] - a[0]) * n[0] + (cible[1] - a[1]) * n[1]
    if (cote < 0 !== oppose) n = [-n[0], -n[1]]
    const ecart = (11 + txt.length * 4.3 * Math.abs(n[0]) + 9 * Math.abs(n[1])) / k
    const m = vers(a, b, f)
    return { t: 'texte', p: pt(m[0] + n[0] * ecart, m[1] + n[1] * ecart), txt, ...(couleur ? { couleur } : {}) }
  }
}

/** La distance du point p au segment [a b]. */
export function distSegment(p: Pt, a: Pt, b: Pt): number {
  const l2 = dist(a, b) ** 2
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l2))
  return dist(p, [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])])
}

/** Comme « longueur », mais le texte se place tout seul du côté du segment où il est le plus loin des « obstacles » (d'autres segments). */
export function longueurLibre(a: Pt, b: Pt, txt: string, obstacles: [Pt, Pt][], couleur?: Couleur, f = 0.5): Calque {
  const gauche = pt(a[0] - (b[1] - a[1]), a[1] + (b[0] - a[0]))
  return (k) => {
    const essais = [false, true].map((oppose) => (longueur(a, b, txt, gauche, oppose, couleur, f) as (k: number) => ElementGeo)(k))
    const libre = (e: ElementGeo) => Math.min(...obstacles.map(([u, v]) => distSegment((e as { p: Pt }).p, u, v)))
    return libre(essais[0]) >= libre(essais[1]) ? essais[0] : essais[1]
  }
}

/** Une figure sur quadrillage (12 carreaux sur 8), pour les questions où l'on clique un point. */
export const quadrillage = (elements: ElementGeo[]): Figure => ({ type: 'geo', vue: [0, 0, 12, 8], grille: true, elements })
