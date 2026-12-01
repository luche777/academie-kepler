// Chapitre « Angles » : les figures de base, construites à partir de vraies directions (en degrés).
// Les mesures écrites sont calculées sur les coordonnées de la figure : le dessin et les nombres concordent toujours.

import type { Couleur, ElementGeo, Figure, Pt } from '../../../moteur/types'

const RAD = Math.PI / 180
const vers = (t: number): Pt => [Math.cos(t * RAD), Math.sin(t * RAD)]
const plus = (p: Pt, v: Pt, k = 1): Pt => [p[0] + k * v[0], p[1] + k * v[1]]

/** Mesure, en degrés et arrondie au demi-degré, de l'angle de sommet s et de côtés [s a) et [s b). */
export function mesureAngle(s: Pt, a: Pt, b: Pt): number {
  const d = Math.abs(Math.atan2(a[1] - s[1], a[0] - s[0]) - Math.atan2(b[1] - s[1], b[0] - s[0])) / RAD
  return Math.round(Math.min(d, 360 - d) * 2) / 2
}

/** Un petit angle est marqué plus loin du sommet, pour que sa mesure reste lisible. */
const rayonPour = (mesure: number) => (mesure < 45 ? 46 : mesure < 65 ? 36 : 27)

// ───────────── Deux droites coupées par une sécante ─────────────

/**
 * Les quatre angles d'un croisement, nommés comme sur une carte :
 * N = du côté où la sécante monte, S = du côté où elle descend, E = à droite de la sécante, O = à gauche.
 */
export type Coin = 'NE' | 'NO' | 'SO' | 'SE'
/** A : croisement de la sécante avec (d₁), la droite du haut. B : croisement avec (d₂), la droite du bas. */
export type Sommet = 'A' | 'B'

export const COINS: Coin[] = ['NE', 'NO', 'SO', 'SE']
export const OPPOSE: Record<Coin, Coin> = { NE: 'SO', NO: 'SE', SO: 'NE', SE: 'NO' }
export const VOISINS: Record<Coin, [Coin, Coin]> = { NE: ['NO', 'SE'], NO: ['NE', 'SO'], SO: ['NO', 'SE'], SE: ['NE', 'SO'] }
export const AUTRE: Record<Sommet, Sommet> = { A: 'B', B: 'A' }
export const NOM_DROITE: Record<Sommet, string> = { A: '(d₁)', B: '(d₂)' }

/** Un angle est « interne » s'il est entre les deux droites. */
export const interne = (s: Sommet, c: Coin) => (s === 'A' ? c[0] === 'S' : c[0] === 'N')

export type Relation = 'correspondants' | 'alternes internes' | 'alternes externes' | 'internes du même côté' | 'autre'

/** Position relative de l'angle « coinA » du croisement A et de l'angle « coinB » du croisement B. */
export function relation(coinA: Coin, coinB: Coin): Relation {
  if (coinA === coinB) return 'correspondants'
  const intA = interne('A', coinA), intB = interne('B', coinB)
  const memeCote = coinA[1] === coinB[1]
  if (intA && intB) return memeCote ? 'internes du même côté' : 'alternes internes'
  if (!intA && !intB && !memeCote) return 'alternes externes'
  return 'autre'
}

/** Même chose pour deux angles donnés avec leur sommet (un en A, un en B, dans n'importe quel ordre). */
export const relationEntre = (s1: Sommet, c1: Coin, c2: Coin): Relation => (s1 === 'A' ? relation(c1, c2) : relation(c2, c1))

/** Directions, en degrés : t1 pour (d₁), t2 pour (d₂), phi pour la sécante (de B vers A). Il faut 0 < phi − t < 180. */
export interface Croisement { t1: number; t2: number; phi: number; ecart?: number; centre?: Pt }

export interface MarqueAngle { s: Sommet; coin: Coin; etiquette?: string; couleur?: Couleur }

export function sommets(c: Croisement): Record<Sommet, Pt> {
  const centre = c.centre ?? [6, 3.5]
  const longueur = (c.ecart ?? 2.8) / Math.sin((c.phi - (c.t1 + c.t2) / 2) * RAD)
  return { A: plus(centre, vers(c.phi), longueur / 2), B: plus(centre, vers(c.phi), -longueur / 2) }
}

/** Les deux points qui, avec le sommet, délimitent un angle : un sur la sécante, un sur la droite. */
function cotes(c: Croisement, s: Sommet, coin: Coin): [Pt, Pt, Pt] {
  const sommet = sommets(c)[s]
  const surSecante = plus(sommet, vers(c.phi), coin[0] === 'N' ? 1 : -1)
  const surDroite = plus(sommet, vers(s === 'A' ? c.t1 : c.t2), coin[1] === 'E' ? 1 : -1)
  return [sommet, surSecante, surDroite]
}

export const mesure = (c: Croisement, s: Sommet, coin: Coin) => mesureAngle(...cotes(c, s, coin))

/** Un point de la droite, vers la droite de la figure, qui reste dans le cadre : c'est là que s'écrit son nom. */
function boutVisible(p: Pt, t: number, vue: [number, number, number, number]): Pt {
  const v = vers(t)
  let k = (vue[2] - 0.6 - p[0]) / v[0]
  if (v[1] > 1e-9) k = Math.min(k, (vue[3] - 0.9 - p[1]) / v[1])
  if (v[1] < -1e-9) k = Math.min(k, (vue[1] + 0.35 - p[1]) / v[1])
  return plus(p, v, k)
}

/** La figure : deux droites (d₁) et (d₂), une sécante, et les angles marqués. */
export function figureCroisement(c: Croisement, marques: MarqueAngle[], options: { paralleles?: boolean } = {}): Figure {
  const vue: [number, number, number, number] = [0, 0, 12, 7]
  const { A, B } = sommets(c)
  const elements: ElementGeo[] = [
    { t: 'droite', a: A, b: boutVisible(A, c.t1, vue), nom: '(d₁)' },
    { t: 'droite', a: B, b: boutVisible(B, c.t2, vue), nom: '(d₂)' },
    { t: 'droite', a: B, b: A, couleur: 'gris' },
  ]
  for (const m of marques) {
    const [s, a, b] = cotes(c, m.s, m.coin)
    elements.push({ t: 'angle', s, a, b, etiquette: m.etiquette, couleur: m.couleur ?? 'orange', rempli: true, rayon: rayonPour(mesureAngle(s, a, b)) })
  }
  // Le rappel « (d₁) // (d₂) » s'écrit dans le coin que la sécante ne traverse pas.
  if (options.paralleles) elements.push({ t: 'texte', p: Math.cos(c.phi * RAD) > 0 ? [1.6, 6.55] : [1.6, 0.45], txt: '(d₁) // (d₂)', petit: true })
  return { type: 'geo', vue, elements }
}

// ───────────── Des droites qui se coupent en un même point ─────────────

export interface MarqueSecteur { secteur: number; etiquette?: string; couleur?: Couleur }

/** Les demi-droites issues du centre, dans l'ordre où on les rencontre en tournant (directions en degrés). */
function demiDroites(directions: number[]): number[] {
  return [...directions, ...directions.map((t) => t + 180)]
}

/** Mesures des angles formés par des droites concourantes : le secteur k est entre la demi-droite k et la suivante. */
export function secteurs(directions: number[]): number[] {
  const r = demiDroites(directions)
  return r.map((t, k) => Math.round(((k + 1 < r.length ? r[k + 1] : r[0] + 360) - t) * 2) / 2)
}

/** Deux ou trois droites qui se coupent en un point, avec des angles marqués. Les directions sont croissantes, sur moins de 180°. */
export function figureEtoile(directions: number[], marques: MarqueSecteur[], options: { noms?: string[]; point?: string } = {}): Figure {
  const centre: Pt = [6, 3.2]
  const vue: [number, number, number, number] = [0, 0, 12, 6.4]
  const r = demiDroites(directions)
  const mes = secteurs(directions)
  const elements: ElementGeo[] = directions.map((t, i) => ({ t: 'droite', a: centre, b: boutVisible(centre, t > 90 ? t - 180 : t, vue), nom: options.noms?.[i] }))
  for (const m of marques) {
    const k = ((m.secteur % r.length) + r.length) % r.length
    elements.push({ t: 'angle', s: centre, a: plus(centre, vers(r[k])), b: plus(centre, vers(r[(k + 1) % r.length])), etiquette: m.etiquette, couleur: m.couleur ?? 'orange', rempli: true, rayon: rayonPour(mes[k]) })
  }
  return { type: 'geo', vue, elements }
}

// ───────────── Des demi-droites de même origine ─────────────

export interface MarqueOuverture { de: number; a: number; etiquette?: string; couleur?: Couleur; droit?: boolean; rayon?: number }

/**
 * Des demi-droites issues d'un même point O (directions en degrés), avec des angles marqués entre deux d'entre elles.
 * « noms » écrit une lettre au bout de chaque demi-droite ; « points » y place un point nommé à la place.
 */
export function figureRayons(directions: number[], marques: MarqueOuverture[], options: { noms?: string[]; points?: string[]; origine?: Pt; nomOrigine?: string; hauteur?: number } = {}): Figure {
  const O = options.origine ?? [6, 1.2]
  const vue: [number, number, number, number] = [0, 0, 12, options.hauteur ?? 6.6]
  const elements: ElementGeo[] = []
  directions.forEach((t, i) => {
    elements.push({ t: 'demi-droite', a: O, b: plus(O, vers(t)) })
    if (options.noms?.[i]) elements.push({ t: 'texte', p: plus(plus(O, vers(t), 4.6), vers(t + 90), 0.32), txt: options.noms[i] })
    if (options.points?.[i]) elements.push({ t: 'point', p: plus(O, vers(t), 4.2), nom: options.points[i], cote: Math.sin(t * RAD) > 0.5 ? 'e' : 's' })
  })
  for (const m of marques) {
    const a = plus(O, vers(directions[m.de])), b = plus(O, vers(directions[m.a]))
    elements.push({ t: 'angle', s: O, a, b, etiquette: m.etiquette, couleur: m.couleur ?? 'orange', rempli: !m.droit, droit: m.droit, rayon: m.rayon ?? rayonPour(mesureAngle(O, a, b)) })
  }
  elements.push({ t: 'point', p: O, nom: options.nomOrigine ?? 'O', cote: 's' })
  return { type: 'geo', vue, elements }
}
