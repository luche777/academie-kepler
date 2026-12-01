// Chapitre « Parallélogrammes » : les questions, fabriquées au hasard, et le diagnostic de chaque erreur.
// Chaque générateur est rattaché à un objectif officiel du programme (parallelogrammes.1 à .8) ou à un automatisme (.a1, .a2).
// Les figures sont dessinées à l'échelle des longueurs annoncées (triplets de Pythagore pour les côtés penchés).

import type { Cote, Couleur, ElementGeo, Figure, Generateur, Pt, Question, Verdict } from '../../../moteur/types'
import { alea, arrondi, choix, egal, melange, nb, pile } from '../../../moteur/nombres'
import { lireCouple, numerique, qcm, texte } from '../../../moteur/verif'
import { tirer } from '../../outils'

const O = (n: number | string) => `parallelogrammes.${n}`
const E = (nom: string) => `parallelogrammes-${nom}`
/** Un nombre écrit à la française (virgule, espaces des milliers), sans erreur d'arrondi. */
const N = (x: number) => nb(arrondi(x, 4), 6)

/** Les erreurs que le logiciel sait reconnaître dans ce chapitre, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  [E('oppose')]: {
    titre: 'Côtés opposés et côtés consécutifs confondus',
    conseil: 'Deux côtés opposés sont face à face : ils ne se touchent pas. Ce sont eux qui sont parallèles et de même longueur.',
  },
  [E('diagonale-cote')]: {
    titre: 'Côté et diagonale confondus',
    conseil: 'Un côté joint deux sommets voisins. Une diagonale joint deux sommets opposés et traverse la figure.',
  },
  [E('nom')]: {
    titre: 'L\'ordre des lettres n\'est pas le bon',
    conseil: 'On nomme un quadrilatère en faisant le tour : deux lettres qui se suivent sont toujours les extrémités d\'un côté.',
  },
  [E('deux-paires')]: {
    titre: 'Une seule paire de côtés parallèles ne suffit pas',
    conseil: 'Vérifie les deux paires de côtés opposés. Sur quadrillage, compare les déplacements d\'un sommet à l\'autre.',
  },
  [E('milieu')]: {
    titre: 'La propriété des diagonales est mal utilisée',
    conseil: 'Le centre O est le milieu de chaque diagonale : OA = OC et OB = OD. Mais OA et OB peuvent être différentes.',
  },
  [E('deux-cotes')]: {
    titre: 'Tu as oublié que les côtés vont par deux',
    conseil: 'Un parallélogramme a deux paires de côtés égaux : périmètre = 2 × (un côté + le côté voisin).',
  },
  [E('perimetre')]: {
    titre: 'Périmètre et aire confondus',
    conseil: 'Le périmètre est la longueur du tour : on additionne des longueurs. L\'aire mesure la surface : on multiplie une base par une hauteur.',
  },
  [E('ordre')]: {
    titre: 'Un parallélogramme, mais pas dans l\'ordre demandé',
    conseil: 'Lis le nom en tournant : dans ABCD, les voisins de D sont C et A, et le sommet opposé à D est B.',
  },
  [E('deplacement')]: {
    titre: 'Le point n\'est pas au bon endroit',
    conseil: 'Compte le déplacement le long d\'un côté (tant de carreaux sur le côté, tant vers le haut) et refais exactement le même à partir du sommet d\'en face.',
  },
  [E('une-paire')]: {
    titre: 'Une seule information ne suffit pas',
    conseil: 'Il faut les deux paires de côtés opposés, ou les deux diagonales coupées en leur milieu. Pense au trapèze et au cerf-volant, qui trompent.',
  },
  [E('propriete')]: {
    titre: 'La bonne conclusion, mais pas la bonne propriété',
    conseil: 'Cite la propriété qui correspond exactement à ce qui est donné : les diagonales, les longueurs des côtés ou les parallèles.',
  },
  [E('reconnaitre')]: {
    titre: 'Tu as manqué une propriété qui suffit',
    conseil: 'Trois façons de reconnaître un parallélogramme : côtés opposés parallèles, côtés opposés de même longueur, diagonales qui se coupent en leur milieu.',
  },
  [E('reciproque')]: {
    titre: 'La propriété est prise à l\'envers',
    conseil: 'Une propriété part de ce que l\'on sait (« si… ») et arrive à ce que l\'on veut prouver (« alors… »).',
  },
  [E('inclusion')]: {
    titre: 'Les familles de quadrilatères s\'emboîtent',
    conseil: 'Un carré est un rectangle particulier et un losange particulier. Mais un rectangle ou un losange n\'est pas toujours un carré.',
  },
  [E('toujours')]: {
    titre: 'Toujours, parfois ou jamais ?',
    conseil: 'Cherche un exemple où c\'est vrai et un exemple où c\'est faux. Si tu trouves les deux, la réponse est « parfois ».',
  },
  [E('codage')]: {
    titre: 'Le codage est mal lu',
    conseil: 'Petit carré : angle droit. Mêmes traits sur des côtés : même longueur. Quatre angles droits : rectangle. Quatre côtés égaux : losange. Les deux : carré.',
  },
  [E('dessin')]: {
    titre: 'Tu t\'es fié au dessin',
    conseil: 'Un dessin peut tromper. Seuls le codage et les informations de l\'énoncé permettent d\'affirmer quelque chose.',
  },
  [E('carre-les-deux')]: {
    titre: 'Pour un carré, il faut les deux',
    conseil: 'Un carré est à la fois un rectangle et un losange : il faut la propriété du rectangle ET celle du losange.',
  },
  [E('diag-confusion')]: {
    titre: 'Les propriétés du rectangle et du losange sont mélangées',
    conseil: 'Diagonales de même longueur (ou un angle droit) : rectangle. Diagonales perpendiculaires (ou deux côtés consécutifs égaux) : losange.',
  },
  [E('milieu-oublie')]: {
    titre: 'Ce n\'est pas un parallélogramme',
    conseil: 'Avant de parler de rectangle ou de losange, vérifie que les diagonales se coupent en leur milieu.',
  },
  [E('angle')]: {
    titre: 'Un angle droit à utiliser',
    conseil: 'Repère l\'angle droit de la figure (coin du rectangle, diagonales du losange) : les autres angles se partagent ce qui reste.',
  },
  [E('cotes')]: {
    titre: 'Tu as multiplié deux côtés',
    conseil: 'Aire du parallélogramme = base × hauteur. La hauteur est perpendiculaire à la base : ce n\'est pas le côté penché.',
  },
  [E('hauteur')]: {
    titre: 'Cette hauteur ne va pas avec cette base',
    conseil: 'Une hauteur est perpendiculaire à sa base. Repère l\'angle droit pour savoir à quel côté elle correspond.',
  },
  [E('moitie')]: {
    titre: 'Tu as divisé par 2, comme pour un triangle',
    conseil: 'Base × hauteur ÷ 2, c\'est l\'aire d\'un triangle. Pour un parallélogramme : base × hauteur, sans diviser.',
  },
  [E('triangle')]: {
    titre: 'L\'aire du triangle est à revoir',
    conseil: 'Aire d\'un triangle = base × hauteur ÷ 2 : n\'oublie pas de diviser par 2.',
  },
  [E('decoupage')]: {
    titre: 'Le découpage de la figure est à reprendre',
    conseil: 'Découpe la figure en figures simples, écris les dimensions de chacune, puis additionne (ou soustrais) les aires.',
  },
  [E('contour')]: {
    titre: 'Le périmètre, c\'est seulement le tour',
    conseil: 'Suis le contour avec ton doigt : un segment tracé à l\'intérieur de la figure ne compte pas.',
  },
  [E('conversion-aire')]: {
    titre: 'Une aire convertie comme une longueur',
    conseil: '1 m = 100 cm, mais 1 m² = 100 × 100 = 10 000 cm² : pour les aires, le nombre de la conversion des longueurs sert deux fois.',
  },
  [E('conversion-sens')]: {
    titre: 'La conversion est faite dans le mauvais sens',
    conseil: 'Vers une unité plus petite, il en faut davantage : on multiplie. Vers une unité plus grande, on divise.',
  },
  [E('polygone')]: {
    titre: 'Le nom du polygone est à revoir',
    conseil: 'Compte les côtés : 3, triangle ; 4, quadrilatère ; 5, pentagone ; 6, hexagone.',
  },
}

// ───────────────────────── Outils de géométrie et de dessin ─────────────────────────

type Vue = [number, number, number, number]
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]]
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]]
const fois = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k]
const mil = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
const croix = (a: Pt, b: Pt) => a[0] * b[1] - a[1] * b[0]
const norme = (a: Pt) => Math.hypot(a[0], a[1])
const rad = (deg: number) => (deg * Math.PI) / 180
const polaire = (r: number, deg: number): Pt => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))]
const centreDe = (pts: Pt[]): Pt => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length]
const memePoint = (a: Pt, b: Pt) => egal(a[0], b[0]) && egal(a[1], b[1])
/** Fait tourner des points autour de leur centre. */
function tourner(P: Pt[], deg: number): Pt[] {
  const c = centreDe(P), co = Math.cos(rad(deg)), si = Math.sin(rad(deg))
  return P.map((p) => [c[0] + (p[0] - c[0]) * co - (p[1] - c[1]) * si, c[1] + (p[0] - c[0]) * si + (p[1] - c[1]) * co])
}
/** Un parallélogramme : côté a à l'horizontale, côté b incliné de « deg » degrés. Sommets dans l'ordre. */
function formePara(a: number, b: number, deg: number): Pt[] {
  const v = polaire(b, deg)
  return [[0, 0], [a, 0], [a + v[0], v[1]], v]
}

/** Met des points à l'échelle de la figure et calcule la vue (toujours plus large que haute). */
function page(bruts: Pt[], o: { cible?: number; mx?: number; my?: number } = {}) {
  const xs = bruts.map((p) => p[0]), ys = bruts.map((p) => p[1])
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0
  const s = (o.cible ?? 9) / Math.max(w, 1.5 * h, 1e-6)
  const mx = o.mx ?? 1.9, my = o.my ?? 1.25
  let vue: Vue = [-mx, -my, w * s + mx, h * s + my]
  const manque = 1.9 * (vue[3] - vue[1]) - (vue[2] - vue[0])
  if (manque > 0) vue = [vue[0] - manque / 2, vue[1], vue[2] + manque / 2, vue[3]]
  vue = vue.map((v) => arrondi(v, 2)) as Vue
  const T = (p: Pt): Pt => [arrondi((p[0] - x0) * s, 3), arrondi((p[1] - y0) * s, 3)]
  return { T, vue, k: 604 / (vue[2] - vue[0]) }
}

type Batisseur = (T: (p: Pt) => Pt, k: number, c: Pt) => ElementGeo[]
/** Une figure « geo » : « bruts » sont les sommets de la figure (ils donnent son centre), « autres » les points à garder dans le cadre. */
function dessin(bruts: Pt[], construire: Batisseur, autres: Pt[] = [], o: { cible?: number; mx?: number; my?: number } = {}): Figure {
  const { T, vue, k } = page([...bruts, ...autres], o)
  return { type: 'geo', vue, elements: construire(T, k, centreDe(bruts.map(T))) }
}

/** De quel côté écrire le nom d'un point pour qu'il s'éloigne du centre « c ». */
function coteDe(p: Pt, c: Pt): Cote {
  const dx = p[0] - c[0], dy = p[1] - c[1]
  const h = Math.abs(dx) < 0.3 * Math.abs(dy) ? '' : dx > 0 ? 'e' : 'o'
  const v = Math.abs(dy) < 0.3 * Math.abs(dx) ? '' : dy > 0 ? 'n' : 's'
  return ((v + h) || 'ne') as Cote
}
const pt = (p: Pt, nom: string, c: Pt, couleur?: Couleur): ElementGeo => ({ t: 'point', p, nom, cote: coteDe(p, c), couleur })
/** Le côté d'un nom pour une direction donnée en degrés. */
const coteVers = (deg: number): Cote => (['e', 'ne', 'n', 'no', 'o', 'so', 's', 'se'] as Cote[])[((Math.round(deg / 45) % 8) + 8) % 8]

/**
 * Une étiquette de longueur le long du segment [ab], écrite du côté opposé au point « loin »
 * (ou du même côté si « pres »). La distance tient compte de la largeur du texte : rien ne chevauche le trait.
 */
function etiq(k: number, a: Pt, b: Pt, loin: Pt, txt: string, couleur?: Couleur, pres = false): ElementGeo {
  const m = mil(a, b), d = sub(b, a), l = norme(d) || 1
  let n: Pt = [-d[1] / l, d[0] / l]
  const versLoin = n[0] * (loin[0] - m[0]) + n[1] * (loin[1] - m[1]) > 0
  if (versLoin !== pres) n = [-n[0], -n[1]]
  const dist = (Math.abs(n[0]) * (txt.length * 4.4 + 4) + Math.abs(n[1]) * 11 + 6) / k
  return { t: 'texte', p: [arrondi(m[0] + n[0] * dist, 3), arrondi(m[1] + n[1] * dist, 3)], txt, couleur }
}
const seg = (a: Pt, b: Pt, o: { couleur?: Couleur; tirets?: boolean; codage?: 1 | 2 | 3 } = {}): ElementGeo => ({ t: 'segment', a, b, ...o })
const droit = (s: Pt, a: Pt, b: Pt, couleur: Couleur = 'orange'): ElementGeo => ({ t: 'angle', s, a, b, droit: true, couleur })
const plein = (pts: Pt[], couleur: Couleur = 'cyan'): ElementGeo => ({ t: 'polygone', pts, couleur, rempli: true })

// ───────────────────────── Noms des sommets ─────────────────────────

const JEUX = ['ABCD', 'EFGH', 'IJKL', 'MNPQ', 'RSTU']
const lettres = () => choix(JEUX).split('')
/**
 * Répartit les quatre lettres autour d'un quadrilatère dessiné : rend la lettre de chaque sommet du dessin.
 * Les lettres se suivent en tournant, à partir d'un sommet et dans un sens tirés au hasard.
 */
function repartir(L: string[]): string[] {
  const s = alea(0, 3), sens = pile() ? 1 : -1
  return [0, 1, 2, 3].map((j) => L[((((j - s) * sens) % 4) + 4) % 4])
}
const deux = (x: string, y: string) => (x < y ? x + y : y + x)
const sg = (x: string, y: string) => `[${deux(x, y)}]`
const dr = (x: string, y: string) => `(${deux(x, y)})`

/** Un déplacement sur quadrillage, dit en mots : « 3 carreaux vers la droite et 2 carreaux vers le haut ». */
function depl(d: Pt): string {
  const mot = (n: number) => `${Math.abs(n)} carreau${Math.abs(n) > 1 ? 'x' : ''}`
  const h = d[0] === 0 ? '' : `${mot(d[0])} vers la ${d[0] > 0 ? 'droite' : 'gauche'}`
  const v = d[1] === 0 ? '' : `${mot(d[1])} vers le ${d[1] > 0 ? 'haut' : 'bas'}`
  return [h, v].filter(Boolean).join(' et ')
}

/** Une longueur : entière au niveau 1, au demi près au niveau 2, au dixième près au niveau 3. */
const longueur = (niv: number, min: number, max: number) => (niv <= 1 ? alea(min, max) : niv === 2 ? alea(min * 2, max * 2) / 2 : alea(min * 10, max * 10) / 10)

// ───────────────────────── Objectif 1 : définir le parallélogramme ─────────────────────────

const definition: Generateur = (niv) => {
  const L = lettres(), nom = L.join('')
  if (niv >= 3) {
    // Les huit noms possibles : on part d'un sommet quelconque et on tourne dans un sens ou dans l'autre.
    const valides = new Set<string>()
    for (let s = 0; s < 4; s++) {
      const r = [0, 1, 2, 3].map((j) => L[(j + s) % 4])
      valides.add(r.join('')); valides.add([...r].reverse().join(''))
    }
    valides.delete(nom)
    const toutes: string[] = []
    for (const a of L) for (const b of L) for (const c of L) for (const d of L) if (new Set([a, b, c, d]).size === 4) toutes.push(a + b + c + d)
    const fausses = melange(toutes.filter((x) => !valides.has(x) && x !== nom)).slice(0, 3)
    const bonne = choix([...valides])
    const f = fausses[0]
    const j = [0, 1, 2, 3].find((i) => Math.abs(L.indexOf(f[i]) - L.indexOf(f[(i + 1) % 4])) === 2)!
    return {
      gen: 'definition', obj: O(1), kind: 'qcm',
      consigne: `${nom} est un parallélogramme. Lequel de ces noms désigne aussi ce parallélogramme ?`,
      choix: melange([bonne, ...fausses]),
      attendu: bonne,
      verifier: qcm(bonne, E('nom')),
      explication: `On nomme un quadrilatère en faisant le tour : deux lettres qui se suivent (et la dernière avec la première) sont les extrémités d'un côté. ${bonne} convient. Dans ${f}, les lettres ${f[j]} et ${f[(j + 1) % 4]} se suivent, alors que ${sg(f[j], f[(j + 1) % 4])} est une diagonale.`,
      indice: `Les côtés de ${nom} sont ${sg(L[0], L[1])}, ${sg(L[1], L[2])}, ${sg(L[2], L[3])} et ${sg(L[3], L[0])}. Un nom correct ne fait se suivre que les extrémités d'un côté.`,
    }
  }
  const i = alea(0, 3)
  const [X, Y, Z, W] = [L[i], L[(i + 1) % 4], L[(i + 2) % 4], L[(i + 3) % 4]]
  const forme = niv <= 1 ? choix(['oppose', 'parallele']) : choix(['oppose', 'parallele', 'diagonale'])
  let figure: Figure | undefined
  if (niv <= 1) {
    const P = formePara(alea(50, 70) / 10, alea(30, 42) / 10, choix([58, 66, 74, 108, 118]))
    const nd = repartir(L)
    figure = dessin(P, (T, _k, c) => [plein(P.map(T)), ...P.map((p, j) => pt(T(p), nd[j], c))])
  }
  const formes = (x: string, y: string) => [x + y, y + x].flatMap((s) => [s, `[${s}]`, `(${s})`])
  const paire = (r: string, x: string, y: string) => r === (x + y).toLowerCase() || r === (y + x).toLowerCase()
  const piege = (rep: string) => {
    const r = rep.replace(/[^a-z]/g, '')
    if (paire(r, Y, Z) || paire(r, W, X) || paire(r, X, Y)) return E('oppose')
    if (paire(r, X, Z) || paire(r, Y, W)) return E('diagonale-cote')
    return undefined
  }
  const commun = { gen: 'definition', obj: O(1), kind: 'texte' as const, figure, touches: ['[', ']', '(', ')'] }
  if (forme === 'diagonale')
    return {
      ...commun,
      consigne: `${nom} est un parallélogramme. Écris le nom de l'une de ses deux diagonales.`,
      aide: 'ex. [VW]',
      attendu: `${sg(L[0], L[2])} ou ${sg(L[1], L[3])}`,
      solution: sg(L[0], L[2]),
      verifier: texte([...formes(L[0], L[2]), ...formes(L[1], L[3])], 'vocabulaire', (rep) => (/^[\[(]?[a-z]{2}[\])]?$/.test(rep) ? E('diagonale-cote') : undefined)),
      explication: `Une diagonale joint deux sommets opposés, c'est-à-dire deux lettres qui ne se suivent pas dans le nom ${nom} : les diagonales sont ${sg(L[0], L[2])} et ${sg(L[1], L[3])}.`,
      indice: 'Une diagonale traverse la figure : elle joint deux sommets qui ne sont pas voisins.',
    }
  const droites = forme === 'parallele'
  return {
    ...commun,
    consigne: droites
      ? `${nom} est un parallélogramme. Quelle droite est parallèle à la droite ${dr(X, Y)} ?`
      : `${nom} est un parallélogramme. Quel est le côté opposé au côté ${sg(X, Y)} ?`,
    aide: droites ? 'ex. (VW)' : 'ex. [VW]',
    attendu: droites ? dr(Z, W) : sg(Z, W),
    verifier: texte(formes(Z, W), 'vocabulaire', piege),
    explication: `On fait le tour du parallélogramme dans l'ordre des lettres : ${L.join(', ')}. Les côtés ${sg(X, Y)} et ${sg(Z, W)} sont face à face : ce sont des côtés opposés. Dans un parallélogramme, les côtés opposés sont parallèles.`,
    indice: niv <= 1 ? 'Deux côtés opposés ne se touchent pas : ils sont face à face.' : `Fais un croquis : place les lettres ${L.join(', ')} en tournant.`,
  }
}

/** Un quadrilatère à sommets entiers : parallélogramme, trapèze ou quadrilatère quelconque. */
function quadriSurGrille(niv: number): { P: Pt[]; type: 'para' | 'trapeze' | 'rien' } {
  for (let essai = 0; essai < 400; essai++) {
    const type = choix(['para', 'para', 'trapeze', 'trapeze', 'rien'] as const)
    let u: Pt, v: Pt
    if (niv <= 1) { u = [alea(3, 5), 0]; v = [choix([-2, -1, 1, 2]), alea(2, 3)] }
    else if (niv === 2) { u = type === 'trapeze' ? [alea(3, 5), 0] : choix<Pt>([[4, 1], [4, -1], [3, 1], [5, -1], [3, -1], [5, 1]]); v = [choix([-2, -1, 0, 1, 2]), alea(2, 4)] }
    else { u = choix<Pt>([[4, 2], [4, -2], [2, 2], [2, -2]]); v = choix<Pt>([[1, 3], [-1, 3], [0, 3], [-2, 3], [2, 3], [1, 4]]) }
    if (croix(u, v) < 6) continue                                                      // pas de figure trop aplatie
    let dc: Pt = u, w: Pt = [0, 0]
    if (type === 'trapeze') dc = niv <= 2 ? [u[0] + choix([-2, -1, 1, 2]), 0] : fois(u, choix([0.5, 1.5]))
    if (type === 'rien') w = choix<Pt>([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]])
    const A: Pt = [0, 0], B = u, D = v, C = add(add(D, dc), w)
    const P = [A, B, C, D]
    const aretes = P.map((p, i) => sub(P[(i + 1) % 4], p))
    if (aretes.some((a, i) => croix(a, aretes[(i + 1) % 4]) <= 0)) continue          // convexe, sommets dans l'ordre
    const p1 = croix(sub(B, A), sub(C, D)) === 0, p2 = croix(sub(D, A), sub(C, B)) === 0
    if (type === 'para' ? !(p1 && p2) : type === 'trapeze' ? p1 === p2 : p1 || p2) continue
    const xs = P.map((p) => p[0]), ys = P.map((p) => p[1])
    if (Math.max(...xs) - Math.min(...xs) > 9 || Math.max(...ys) - Math.min(...ys) > 5) continue
    return { P, type }
  }
  return { P: [[0, 0], [4, 0], [5, 3], [1, 3]], type: 'para' }
}

/** Installe un quadrilatère à sommets entiers dans un quadrillage de 12 carreaux de large au moins. */
function surGrille(P: Pt[]): { Q: Pt[]; vue: Vue } {
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1])
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys)
  const L = Math.max(12, w + 2)
  const dx = Math.floor((L - w) / 2) - Math.min(...xs), dy = 1 - Math.min(...ys)
  return { Q: P.map((p) => add(p, [dx, dy])), vue: [0, 0, L, h + 2] }
}

const OUI_PARA = 'Oui : ses côtés opposés sont parallèles deux à deux.'
const NON_UNE = 'Non : une seule paire de côtés est parallèle.'
const NON_ZERO = 'Non : aucun côté n\'est parallèle à un autre.'

/** Compare deux côtés opposés sur quadrillage, en mots. */
function comparer(X: string, Y: string, W: string, Z: string, d1: Pt, d2: Pt): string {
  if (memePoint(d1, d2)) return `De ${X} à ${Y} comme de ${W} à ${Z} : ${depl(d1)}. Même déplacement : ${sg(X, Y)} et ${sg(W, Z)} sont parallèles (et de même longueur).`
  const debut = `De ${X} à ${Y} : ${depl(d1)}. De ${W} à ${Z} : ${depl(d2)}.`
  if (croix(d1, d2) === 0) return `${debut} ${d1[1] === 0 ? 'Les deux côtés suivent les lignes du quadrillage' : 'Les deux déplacements sont proportionnels, la direction est la même'} : ${sg(X, Y)} et ${sg(W, Z)} sont parallèles, mais pas de la même longueur.`
  return `${debut} Ce n'est pas la même direction : ${sg(X, Y)} et ${sg(W, Z)} ne sont pas parallèles.`
}

const quadrillage: Generateur = (niv) => {
  const { P, type } = quadriSurGrille(niv)
  const { Q, vue } = surGrille(P)
  const L = lettres(), nd = repartir(L), nom = L.join(''), c = centreDe(Q)
  const bonne = type === 'para' ? OUI_PARA : type === 'trapeze' ? NON_UNE : NON_ZERO
  const fin = type === 'para' ? `Les deux paires de côtés opposés sont parallèles : ${nom} est un parallélogramme.`
    : type === 'trapeze' ? `Une seule paire de côtés parallèles : ${nom} n'est pas un parallélogramme (c'est un trapèze).`
    : `Aucune paire de côtés parallèles : ${nom} n'est pas un parallélogramme.`
  return {
    gen: 'quadrillage', obj: O(1), kind: 'qcm',
    consigne: `Le quadrilatère ${nom} est-il un parallélogramme ? Sers-toi du quadrillage.`,
    figure: { type: 'geo', vue, grille: true, elements: [plein(Q), ...Q.map((p, j) => pt(p, nd[j], c))] },
    choix: [OUI_PARA, NON_UNE, NON_ZERO],
    attendu: bonne,
    verifier: qcm(bonne, 'lecture', type === 'trapeze' ? { [OUI_PARA]: E('deux-paires') } : {}),
    explication: `${comparer(nd[0], nd[1], nd[3], nd[2], sub(Q[1], Q[0]), sub(Q[2], Q[3]))} ${comparer(nd[0], nd[3], nd[1], nd[2], sub(Q[3], Q[0]), sub(Q[2], Q[1]))} ${fin}`,
    indice: 'Pour chaque côté, compte les carreaux : combien sur le côté, combien vers le haut ? Deux côtés parallèles ont la même direction.',
  }
}

// ───────────────────────── Objectif 3 : côtés opposés et diagonales ─────────────────────────

/** Parallélogramme dessiné à partir de ses demi-diagonales x et y et de l'angle entre elles. Rend aussi le centre. */
function figDiagonales(x: number, y: number, angle: number, nd: string[]): Figure {
  const P: Pt[] = [polaire(x, 195), polaire(y, 195 + angle), polaire(x, 15), polaire(y, 15 + angle)]
  return dessin(P, (T, _k, c) => {
    const Q = P.map(T)
    return [
      plein(Q), seg(Q[0], Q[2], { couleur: 'gris', tirets: true }), seg(Q[1], Q[3], { couleur: 'gris', tirets: true }),
      ...Q.map((p, j) => pt(p, nd[j], c)),
      { t: 'point', p: c, nom: 'O', cote: coteVers(15 + angle / 2), couleur: 'orange' },
    ]
  })
}

const longueurs: Generateur = (niv) => {
  const L = lettres(), nom = L.join(''), nd = repartir(L)
  const u = choix(['cm', 'cm', 'm', 'dm'])
  const forme = niv <= 1 ? choix(['cote', 'demi']) : niv === 2 ? choix(['moitie', 'double', 'perimetre']) : choix(['manquant', 'triangle', 'perimetre'])
  const base = { gen: 'longueurs', obj: O(3), kind: 'nombre' as const, unite: u }

  if (forme === 'cote' || forme === 'perimetre' || forme === 'manquant') {
    const a = longueur(niv, 6, 12)
    let b = longueur(niv, 3, 7)
    if (b >= a) b = arrondi(a - 2, 1)
    const P = formePara(a, b, choix([58, 66, 74, 108, 116]))
    const figure = (textes: [string, string]) => dessin(P, (T, k, c) => {
      const Q = P.map(T)
      return [plein(Q), ...Q.map((p, j) => pt(p, nd[j], c)), etiq(k, Q[0], Q[1], c, textes[0]), etiq(k, Q[1], Q[2], c, textes[1])]
    })
    if (forme === 'cote') {
      const grand = pile()
      const [X, Y] = grand ? [nd[3], nd[2]] : [nd[0], nd[3]]
      const [X2, Y2] = grand ? [nd[0], nd[1]] : [nd[1], nd[2]]
      const v = grand ? a : b
      return {
        ...base,
        consigne: `${nom} est un parallélogramme. Combien mesure le côté ${sg(X, Y)} ?`,
        figure: figure([`${N(a)} ${u}`, `${N(b)} ${u}`]),
        attendu: `${N(v)} ${u}`,
        verifier: numerique(v, (r) => (egal(r, grand ? b : a) ? E('oppose') : undefined)),
        explication: `Dans un parallélogramme, les côtés opposés ont la même longueur. ${sg(X, Y)} est le côté opposé à ${sg(X2, Y2)} : il mesure aussi ${N(v)} ${u}.`,
        indice: `Cherche le côté qui se trouve en face de ${sg(X, Y)}.`,
      }
    }
    const p = arrondi(2 * (a + b), 2)
    if (forme === 'perimetre')
      return {
        ...base,
        consigne: `${nom} est un parallélogramme. Quel est son périmètre ?`,
        figure: figure([`${N(a)} ${u}`, `${N(b)} ${u}`]),
        attendu: `${N(p)} ${u}`,
        verifier: numerique(p, (r) => (egal(r, a + b) ? E('deux-cotes') : egal(r, a * b) ? E('perimetre') : undefined)),
        explication: `Les côtés opposés ont la même longueur : il y a deux côtés de ${N(a)} ${u} et deux côtés de ${N(b)} ${u}. Périmètre : 2 × (${N(a)} + ${N(b)}) = 2 × ${N(a + b)} = ${N(p)} ${u}.`,
        indice: 'Les deux longueurs écrites servent chacune pour deux côtés.',
      }
    return {
      ...base,
      consigne: `Le parallélogramme ${nom} a un périmètre de ${N(p)} ${u}. Le côté ${sg(nd[0], nd[1])} mesure ${N(a)} ${u}. Combien mesure le côté ${sg(nd[1], nd[2])} ?`,
      figure: figure([`${N(a)} ${u}`, '?']),
      attendu: `${N(b)} ${u}`,
      verifier: numerique(b, (r) => (egal(r, p - 2 * a) || egal(r, p - a) ? E('deux-cotes') : egal(r, a) ? E('oppose') : undefined)),
      explication: `Les côtés opposés ont la même longueur : deux côtés mesurent ${N(a)} ${u}, soit ${N(2 * a)} ${u} à eux deux. Il reste ${N(p)} − ${N(2 * a)} = ${N(p - 2 * a)} ${u} pour les deux autres côtés, qui sont égaux : ${N(p - 2 * a)} ÷ 2 = ${N(b)} ${u}.`,
      indice: 'Dans le périmètre, chaque longueur est comptée deux fois.',
    }
  }

  // Les formes qui portent sur les diagonales : x = OA, y = OB (sommets du dessin n° 0 et n° 1).
  let x = 0, y = 0, cote = 0, angle = 0
  do {
    x = niv <= 1 ? alea(3, 7) : alea(5, 13) / 2
    y = niv <= 1 ? alea(2, 6) : alea(4, 11) / 2
    cote = alea(Math.ceil(Math.abs(x - y) + 1.5), Math.floor(x + y - 1.5))
    angle = forme === 'triangle' ? (Math.acos((x * x + y * y - cote * cote) / (2 * x * y)) * 180) / Math.PI : choix([65, 75, 100, 110, 120])
  } while (x === y || !(angle >= 50 && angle <= 130))
  const [A, B, C, D] = nd
  const AC = deux(A, C), BD = deux(B, D)
  const figure = figDiagonales(x, y, angle, nd)
  const intro = `Les diagonales du parallélogramme ${nom} se coupent en O.`
  if (forme === 'demi') {
    const surAC = pile()
    const v = surAC ? x : y
    return {
      ...base, figure,
      consigne: `${intro} On sait que O${A} = ${N(x)} ${u} et O${B} = ${N(y)} ${u}. Combien mesure le segment [O${surAC ? C : D}] ?`,
      attendu: `${N(v)} ${u}`,
      verifier: numerique(v, (r) => (egal(r, surAC ? y : x) || egal(r, x + y) ? E('milieu') : undefined)),
      explication: `Les diagonales d'un parallélogramme se coupent en leur milieu : O est le milieu de [${surAC ? AC : BD}], donc O${surAC ? C : D} = O${surAC ? A : B} = ${N(v)} ${u}.`,
      indice: `Sur quelle diagonale se trouve le point ${surAC ? C : D} ? O est le milieu de cette diagonale.`,
    }
  }
  if (forme === 'moitie') {
    const surAC = pile()
    const v = surAC ? x : y
    return {
      ...base, figure,
      consigne: `${intro} On sait que ${AC} = ${N(2 * x)} ${u} et ${BD} = ${N(2 * y)} ${u}. Combien mesure le segment [O${surAC ? A : B}] ?`,
      attendu: `${N(v)} ${u}`,
      verifier: numerique(v, (r) => (egal(r, surAC ? y : x) || egal(r, 2 * x) || egal(r, 2 * y) ? E('milieu') : undefined)),
      explication: `O est le milieu de la diagonale [${surAC ? AC : BD}], qui mesure ${N(surAC ? 2 * x : 2 * y)} ${u} : O${surAC ? A : B} = ${N(surAC ? 2 * x : 2 * y)} ÷ 2 = ${N(v)} ${u}.`,
      indice: `Le point ${surAC ? A : B} est une extrémité de quelle diagonale ?`,
    }
  }
  if (forme === 'double') {
    const surAC = pile()
    const v = surAC ? 2 * x : 2 * y
    return {
      ...base, figure,
      consigne: `${intro} On sait que O${A} = ${N(x)} ${u} et O${B} = ${N(y)} ${u}. Combien mesure la diagonale [${surAC ? AC : BD}] ?`,
      attendu: `${N(v)} ${u}`,
      verifier: numerique(v, (r) => (egal(r, surAC ? 2 * y : 2 * x) || egal(r, x) || egal(r, y) || egal(r, x + y) ? E('milieu') : undefined)),
      explication: `O est le milieu de [${surAC ? AC : BD}] : cette diagonale mesure deux fois O${surAC ? A : B}, soit 2 × ${N(surAC ? x : y)} = ${N(v)} ${u}.`,
      indice: 'Le centre partage chaque diagonale en deux segments de même longueur.',
    }
  }
  const v = arrondi(x + y + cote, 2)
  return {
    ...base, figure,
    consigne: `${intro} On sait que ${AC} = ${N(2 * x)} ${u}, ${BD} = ${N(2 * y)} ${u} et ${deux(A, B)} = ${N(cote)} ${u}. Quel est le périmètre du triangle ${A}O${B} ?`,
    attendu: `${N(v)} ${u}`,
    verifier: numerique(v, (r) => (egal(r, 2 * x + 2 * y + cote) ? E('milieu') : undefined)),
    explication: `O est le milieu des deux diagonales : O${A} = ${N(2 * x)} ÷ 2 = ${N(x)} ${u} et O${B} = ${N(2 * y)} ÷ 2 = ${N(y)} ${u}. Périmètre du triangle : ${N(x)} + ${N(y)} + ${N(cote)} = ${N(v)} ${u}.`,
    indice: `Les côtés du triangle sont [O${A}], [O${B}] et ${sg(A, B)}. Les deux premiers sont des demi-diagonales.`,
  }
}

type TPJ = 'Toujours vrai' | 'Parfois vrai' | 'Jamais vrai'
const [TJ, PF, JM]: TPJ[] = ['Toujours vrai', 'Parfois vrai', 'Jamais vrai']
interface Affirmation { t: string; v: TPJ; e: string; niv: number; err?: string }

const AFF_PARA: Affirmation[] = [
  { niv: 1, v: TJ, t: 'Dans un parallélogramme, les côtés opposés sont parallèles.', e: 'C\'est la définition du parallélogramme : c\'est vrai pour tous.' },
  { niv: 1, v: TJ, t: 'Dans un parallélogramme, les côtés opposés ont la même longueur.', e: 'C\'est une propriété de tous les parallélogrammes.' },
  { niv: 1, v: TJ, t: 'Dans un parallélogramme, les diagonales se coupent en leur milieu.', e: 'C\'est une propriété de tous les parallélogrammes. Ce milieu s\'appelle le centre.' },
  { niv: 1, v: JM, t: 'Dans un parallélogramme, deux côtés opposés se coupent.', e: 'Deux côtés opposés sont parallèles : même prolongés, ils ne se coupent jamais.' },
  { niv: 1, v: JM, t: 'Dans un parallélogramme, les deux diagonales sont parallèles.', e: 'Les diagonales d\'un parallélogramme se coupent toujours (en leur milieu) : elles ne peuvent pas être parallèles.' },
  { niv: 2, v: PF, t: 'Dans un parallélogramme, les deux diagonales ont la même longueur.', e: 'C\'est vrai seulement quand le parallélogramme est un rectangle. Dans un parallélogramme « penché », une diagonale est plus longue que l\'autre.' },
  { niv: 2, v: PF, t: 'Dans un parallélogramme, deux côtés consécutifs ont la même longueur.', e: 'C\'est vrai seulement pour les losanges. En général, seuls les côtés opposés ont la même longueur.' },
  { niv: 2, v: PF, t: 'Dans un parallélogramme, les diagonales sont perpendiculaires.', e: 'C\'est vrai seulement pour les losanges. En général, les diagonales se coupent sans former d\'angle droit.' },
  { niv: 2, v: TJ, t: 'Dans un parallélogramme, le centre est à la même distance de deux sommets opposés.', e: 'Le centre est le milieu de chaque diagonale : il est donc à la même distance de ses deux extrémités.' },
  { niv: 2, v: PF, t: 'Un parallélogramme a quatre angles droits.', e: 'C\'est vrai seulement quand le parallélogramme est un rectangle.' },
  { niv: 3, v: PF, t: 'Dans un parallélogramme, le centre est à la même distance des quatre sommets.', e: 'Il faudrait que les deux diagonales aient la même longueur : c\'est vrai seulement pour les rectangles.' },
  { niv: 3, v: PF, t: 'Un quadrilatère qui a deux côtés opposés de même longueur est un parallélogramme.', e: 'Il faut les deux paires de côtés opposés. Un trapèze peut avoir deux côtés opposés de même longueur sans être un parallélogramme.' },
  { niv: 3, v: TJ, t: 'Un quadrilatère dont les diagonales se coupent en leur milieu est un parallélogramme.', e: 'C\'est la propriété qui permet de reconnaître un parallélogramme grâce à ses diagonales.' },
  { niv: 3, v: PF, t: 'Un quadrilatère qui a deux côtés parallèles est un parallélogramme.', e: 'Il faut deux paires de côtés parallèles. Avec une seule, c\'est seulement un trapèze.' },
  { niv: 3, v: JM, t: 'Un parallélogramme a exactement un angle droit.', e: 'Un parallélogramme qui a un angle droit est un rectangle : il a alors quatre angles droits, pas un seul.' },
]

const AFF_PARTICULIERS: Affirmation[] = [
  { niv: 1, v: TJ, err: 'vocabulaire', t: 'Un rectangle a quatre angles droits.', e: 'C\'est la définition du rectangle.' },
  { niv: 1, v: TJ, err: 'vocabulaire', t: 'Un losange a quatre côtés de même longueur.', e: 'C\'est la définition du losange.' },
  { niv: 1, v: TJ, err: 'vocabulaire', t: 'Un carré a quatre angles droits et quatre côtés de même longueur.', e: 'Un carré est à la fois un rectangle (quatre angles droits) et un losange (quatre côtés de même longueur).' },
  { niv: 1, v: JM, err: 'vocabulaire', t: 'Un losange a quatre côtés de longueurs toutes différentes.', e: 'C\'est le contraire : les quatre côtés d\'un losange ont la même longueur.' },
  { niv: 1, v: JM, err: 'vocabulaire', t: 'Un rectangle a un angle aigu.', e: 'Les quatre angles d\'un rectangle sont droits : aucun n\'est aigu.' },
  { niv: 1, v: JM, err: 'vocabulaire', t: 'Un carré a deux côtés de longueurs différentes.', e: 'Un carré est un losange : ses quatre côtés ont la même longueur.' },
  { niv: 2, v: TJ, t: 'Un carré est un rectangle.', e: 'Un carré a quatre angles droits : c\'est un rectangle particulier.' },
  { niv: 2, v: TJ, t: 'Un carré est un losange.', e: 'Un carré a quatre côtés de même longueur : c\'est un losange particulier.' },
  { niv: 2, v: PF, t: 'Un rectangle est un carré.', e: 'C\'est vrai seulement quand ses quatre côtés ont la même longueur. Un terrain de foot est un rectangle, pas un carré.' },
  { niv: 2, v: PF, t: 'Un losange est un carré.', e: 'C\'est vrai seulement quand ses angles sont droits.' },
  { niv: 2, v: TJ, t: 'Un rectangle est un parallélogramme.', e: 'Un rectangle est un parallélogramme particulier : ses côtés opposés sont parallèles.' },
  { niv: 2, v: TJ, t: 'Un losange est un parallélogramme.', e: 'Un losange est un parallélogramme particulier : ses côtés opposés sont parallèles.' },
  { niv: 3, v: PF, t: 'Un rectangle a quatre côtés de même longueur.', e: 'C\'est vrai seulement quand ce rectangle est un carré.' },
  { niv: 3, v: PF, t: 'Un losange a un angle droit.', e: 'C\'est vrai seulement quand ce losange est un carré : il a alors quatre angles droits.' },
  { niv: 3, v: PF, t: 'Un parallélogramme est un losange.', e: 'C\'est vrai seulement quand ses quatre côtés ont la même longueur.' },
  { niv: 3, v: PF, t: 'Un rectangle est un losange.', e: 'C\'est vrai seulement quand ce rectangle est un carré.' },
  { niv: 3, v: TJ, t: 'Un quadrilatère qui est à la fois un rectangle et un losange est un carré.', e: 'C\'est la définition du carré.' },
  { niv: 3, v: TJ, t: 'Un carré est un parallélogramme.', e: 'Un carré est un rectangle, et tout rectangle est un parallélogramme.' },
]

const toujours: Generateur = (niv, obj) => {
  const propre = obj === O(3)
  const a = choix((propre ? AFF_PARA : AFF_PARTICULIERS).filter((x) => x.niv === Math.min(3, Math.max(1, niv))))
  return {
    gen: 'toujours', obj: propre ? O(3) : O(5), kind: 'qcm',
    consigne: 'Toujours vrai, parfois vrai ou jamais vrai ?',
    calcul: a.t,
    choix: [TJ, PF, JM],
    attendu: a.v,
    verifier: qcm(a.v, a.err ?? (propre ? E('toujours') : E('inclusion'))),
    explication: a.e,
    indice: 'Imagine plusieurs figures très différentes : un carré, un rectangle allongé, un parallélogramme très penché…',
  }
}

// ───────────────────────── Objectif 2 : construire ─────────────────────────

const quatrieme: Generateur = (niv) => {
  const L = lettres()
  for (;;) {
    const u: Pt = niv <= 1 ? [alea(3, 5) * (pile() ? 1 : -1), 0] : [alea(2, 5) * (pile() ? 1 : -1), choix([-2, -1, 1, 2])]
    const v: Pt = [choix([-2, -1, 0, 1, 2, 3]), alea(2, 4) * (niv >= 2 && pile() ? -1 : 1)]
    if (Math.abs(croix(u, v)) < 6) continue
    // q : le sommet opposé au sommet cherché ; p et r : ses deux voisins ; x : le sommet cherché.
    const bruts: Pt[] = [[0, 0], u, v, add(u, v)]
    const xs = bruts.map((b) => b[0]), ys = bruts.map((b) => b[1])
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys)
    if (w > 9 || h > 5) continue
    const d: Pt = [alea(1, 11 - w) - Math.min(...xs), alea(1, 7 - h) - Math.min(...ys)]
    const [q, p, r, x] = bruts.map((b) => add(b, d))
    const forme = niv >= 3 ? choix(['ABDC', 'ADBC']) : 'ABCD'
    // Les lettres : nP, nQ, nR pour les trois points donnés, nX pour le point cherché.
    const [nP, nQ, nR, nX, nom] = forme === 'ABCD' ? [L[0], L[1], L[2], L[3], L.join('')]
      : forme === 'ABDC' ? [L[1], L[0], L[2], L[3], L[0] + L[1] + L[3] + L[2]]
      : [L[0], L[2], L[1], L[3], L[0] + L[3] + L[1] + L[2]]
    const c = centreDe([q, p, r, x])
    const autres = [add(q, sub(u, v)), add(q, sub(v, u))]
    return {
      gen: 'quatrieme-sommet', obj: O(2), kind: 'point',
      consigne: `Place le point ${nX} pour que ${nom} soit un parallélogramme.${niv >= 3 ? ' Attention à l\'ordre des lettres.' : ''}`,
      figure: {
        type: 'geo', vue: [0, 0, 12, 8], grille: true,
        elements: [
          ...(niv >= 3 ? [] : [seg(p, q, { couleur: 'cyan' }), seg(q, r, { couleur: 'cyan' })]),
          pt(p, nP, c), pt(q, nQ, c), pt(r, nR, c),
        ],
      },
      attendu: `Le point ${nX} : à partir de ${nR}, ${depl(u)}.`,
      solution: `${x[0]};${x[1]}`,
      verifier: (rep): Verdict => {
        const pose = lireCouple(rep)
        if (pose && memePoint(pose, x)) return { ok: true }
        return { ok: false, err: pose && autres.some((a) => memePoint(a, pose)) ? E('ordre') : E('deplacement') }
      },
      explication: `${niv >= 3 ? `Dans ${nom}, on tourne dans l'ordre ${nom.split('').join(', ')} : ${nX} est entre ${nP} et ${nR}, en face de ${nQ}. ` : ''}Les côtés ${sg(nQ, nP)} et ${sg(nR, nX)} sont opposés : même direction, même longueur. De ${nQ} à ${nP} : ${depl(u)}. On refait ce déplacement à partir de ${nR} et on arrive en ${nX}.`,
      indice: niv >= 3 ? `Fais le tour dans l'ordre des lettres de ${nom} : quels sont les deux sommets voisins de ${nX} ?` : `Le côté ${sg(nR, nX)} doit être parallèle à ${sg(nQ, nP)} et de même longueur.`,
    }
  }
}

const compas: Generateur = (niv) => {
  const L = lettres(), nom = L.join(''), [A, B, C, D] = L
  const base = { gen: 'compas', obj: O(2), kind: 'nombre' as const, unite: 'cm' }
  const forme = niv <= 1 ? 'cotes' : niv === 2 ? choix(['cotes', 'diagonales']) : choix(['diagonales', 'losange', 'rectangle'])
  if (forme === 'cotes') {
    const a = longueur(niv, 6, 10)
    let b = longueur(niv, 3, 6)
    if (b >= a) b = arrondi(a - 2, 1)
    const depuisA = pile()
    const v = depuisA ? b : a
    // Sommets du dessin : A, B, C placés, D à construire.
    const P = formePara(a, b, choix([60, 70, 110, 118]))
    return {
      ...base,
      consigne: `Tu construis le parallélogramme ${nom} : les côtés ${sg(A, B)} et ${sg(B, C)} sont déjà tracés. Pour placer ${D}, tu traces un arc de cercle de centre ${depuisA ? A : C}. Quel écartement (rayon) donnes-tu au compas ?`,
      figure: dessin(P, (T, k, c) => {
        const [a0, b0, c0, d0] = P.map(T)
        return [
          seg(a0, b0, { couleur: 'cyan' }), seg(b0, c0, { couleur: 'cyan' }),
          seg(a0, d0, { couleur: depuisA ? 'orange' : 'gris', tirets: true }), seg(c0, d0, { couleur: depuisA ? 'gris' : 'orange', tirets: true }),
          pt(a0, A, c), pt(b0, B, c), pt(c0, C, c), pt(d0, D, c, 'gris'),
          etiq(k, a0, b0, c, `${N(a)} cm`), etiq(k, b0, c0, c, `${N(b)} cm`),
          depuisA ? etiq(k, a0, d0, c, '?', 'orange') : etiq(k, c0, d0, c, '?', 'orange'),
        ]
      }),
      attendu: `${N(v)} cm`,
      verifier: numerique(v, (r) => (egal(r, depuisA ? a : b) ? E('oppose') : undefined)),
      explication: depuisA
        ? `Le côté ${sg(A, D)} est opposé à ${sg(B, C)} : il doit avoir la même longueur. ${D} est donc à ${N(b)} cm de ${A} : le rayon est ${N(b)} cm. Un second arc, de centre ${C} et de rayon ${N(a)} cm, coupe le premier en ${D}.`
        : `Le côté ${sg(C, D)} est opposé à ${sg(A, B)} : il doit avoir la même longueur. ${D} est donc à ${N(a)} cm de ${C} : le rayon est ${N(a)} cm. Un second arc, de centre ${A} et de rayon ${N(b)} cm, coupe le premier en ${D}.`,
      indice: `Le rayon est la longueur du côté qui part de ${depuisA ? A : C} et arrive en ${D}. À quel côté déjà tracé est-il opposé ?`,
    }
  }
  const p = niv <= 2 ? 2 * alea(4, 7) : alea(13, 25)
  let q = niv <= 2 ? 2 * alea(2, 5) : alea(7, 19)
  if (q === p) q = p - 2
  const AC = deux(A, C), BD = deux(B, D)
  if (forme === 'rectangle')
    return {
      ...base,
      consigne: `Tu construis un rectangle ${nom} dont les diagonales mesurent ${N(p)} cm. Tu as tracé la diagonale [${AC}] et placé son milieu O. Les sommets ${B} et ${D} se trouvent sur un cercle de centre O : quel est son rayon ?`,
      attendu: `${N(p / 2)} cm`,
      verifier: numerique(p / 2, (r) => (egal(r, p) ? E('milieu') : undefined)),
      explication: `Dans un rectangle, les diagonales ont la même longueur et se coupent en leur milieu : O${A} = O${B} = O${C} = O${D} = ${N(p)} ÷ 2 = ${N(p / 2)} cm. Les quatre sommets sont sur le cercle de centre O et de rayon ${N(p / 2)} cm.`,
      indice: 'Dans un rectangle, les deux diagonales ont la même longueur et le même milieu.',
    }
  const losange = forme === 'losange'
  return {
    ...base,
    consigne: losange
      ? `Tu construis un losange ${nom} dont les diagonales mesurent ${AC} = ${N(p)} cm et ${BD} = ${N(q)} cm. Tu as tracé [${AC}], son milieu O, puis la perpendiculaire à (${AC}) passant par O. À quelle distance de O places-tu ${B} et ${D} sur cette droite ?`
      : `Tu construis un parallélogramme ${nom} dont les diagonales mesurent ${AC} = ${N(p)} cm et ${BD} = ${N(q)} cm. Tu as tracé [${AC}] et placé son milieu O. À quelle distance de O dois-tu placer les points ${B} et ${D} ?`,
    attendu: `${N(q / 2)} cm`,
    verifier: numerique(q / 2, (r) => (egal(r, q) || egal(r, p / 2) || egal(r, p) ? E('milieu') : undefined)),
    explication: `Les diagonales ${losange ? 'd\'un losange, comme celles de tout parallélogramme,' : 'd\'un parallélogramme'} se coupent en leur milieu : O doit aussi être le milieu de [${BD}]. O${B} = O${D} = ${N(q)} ÷ 2 = ${N(q / 2)} cm.`,
    indice: `O doit être le milieu de la diagonale [${BD}].`,
  }
}

// ───────────────────────── Objectif 4 : reconnaître un parallélogramme, justifier ─────────────────────────

const OUI_DIAG = 'Oui : ses diagonales se coupent en leur milieu.'
const OUI_COTES = 'Oui : ses côtés opposés ont la même longueur.'
const OUI_PAR = 'Oui : ses côtés opposés sont parallèles.'
const NON = 'Non : ces informations ne suffisent pas.'

const reconnaitre: Generateur = (niv) => {
  type Cas = 'diag' | 'cotes' | 'paralleles' | 'une-diag' | 'un-cote' | 'une-parallele' | 'consecutifs'
  const positifs: Cas[] = ['diag', 'cotes', 'paralleles']
  const cas: Cas = niv <= 1 ? choix<Cas>([...positifs, 'un-cote', 'une-parallele'])
    : niv === 2 ? choix<Cas>([...positifs, 'une-diag', 'un-cote', 'une-parallele', 'consecutifs'])
    : choix<Cas>(['diag', 'cotes', 'une-diag', 'une-diag', 'un-cote', 'un-cote', 'une-parallele', 'consecutifs'])
  const positif = positifs.includes(cas)
  /** Au niveau 3, la figure d'un cas négatif ressemble à un parallélogramme : seul le codage compte. */
  const sosie = !positif && niv >= 3
  const a = alea(50, 68) / 10, d = alea(12, 24) / 10, h = alea(30, 38) / 10
  let P: Pt[] = [[0, 0], [a, 0], [a + d, h], [d, h]]
  let centre: Pt | null = null
  if (cas === 'consecutifs') P = sosie ? [[0, 0], [5, 0], [8, 4], [3, 4]] : [[0, 0], [1.7, -2.3], [6.6, 0], [1.7, 2.3]]
  else if (!sosie && cas === 'une-diag') {
    const dir = alea(-12, 12)
    P = [polaire(3.2, 188), polaire(4.3, 270 + dir), polaire(3.2, 8), polaire(1.7, 90 + dir)]
    centre = [0, 0]
  } else if (!sosie && cas === 'un-cote') P = [[0, 0], [a + 1.5, 0], [a + 1.5 - d, h], [d, h]]
  else if (!sosie && cas === 'une-parallele') P = [[0, 0], [a + 1.5, 0], [a + 0.4, h], [1.1, h]]
  const mx = pile() ? -1 : 1, my = pile() ? -1 : 1
  P = P.map((p) => [p[0] * mx, p[1] * my])
  if (centre === null) centre = centreDe(P)
  const L = lettres(), nd = repartir(L), nom = L.join('')
  const [n0, n1, n2, n3] = nd
  const avecDiagonales = cas === 'diag' || cas === 'une-diag'
  const figure = dessin(P, (T, _k, c) => {
    const Q = P.map(T), o = T(centre!)
    const codes: ElementGeo[] =
      cas === 'diag' ? [seg(o, Q[0], { couleur: 'gris', tirets: true, codage: 1 }), seg(o, Q[2], { couleur: 'gris', tirets: true, codage: 1 }), seg(o, Q[1], { couleur: 'gris', tirets: true, codage: 2 }), seg(o, Q[3], { couleur: 'gris', tirets: true, codage: 2 })]
      : cas === 'une-diag' ? [seg(o, Q[0], { couleur: 'gris', tirets: true, codage: 1 }), seg(o, Q[2], { couleur: 'gris', tirets: true, codage: 1 }), seg(Q[1], Q[3], { couleur: 'gris', tirets: true })]
      : cas === 'cotes' ? [seg(Q[0], Q[1], { couleur: 'cyan', codage: 1 }), seg(Q[3], Q[2], { couleur: 'cyan', codage: 1 }), seg(Q[1], Q[2], { couleur: 'cyan', codage: 2 }), seg(Q[0], Q[3], { couleur: 'cyan', codage: 2 })]
      : cas === 'un-cote' ? [seg(Q[1], Q[2], { couleur: 'cyan', codage: 1 }), seg(Q[0], Q[3], { couleur: 'cyan', codage: 1 })]
      : cas === 'consecutifs' ? [seg(Q[0], Q[1], { couleur: 'cyan', codage: 1 }), seg(Q[0], Q[3], { couleur: 'cyan', codage: 1 }), seg(Q[2], Q[1], { couleur: 'cyan', codage: 2 }), seg(Q[2], Q[3], { couleur: 'cyan', codage: 2 })]
      : []
    return [plein(Q), ...codes, ...Q.map((p, j) => pt(p, nd[j], c)), ...(avecDiagonales ? [{ t: 'point', p: o, nom: 'O', cote: coteDe(o, mil(Q[0], Q[1])), couleur: 'orange' } as ElementGeo] : [])]
  })
  const fiche: Record<Cas, { bonne: string; info?: string; e: string; err: Record<string, string> }> = {
    diag: {
      bonne: OUI_DIAG,
      e: `Le codage montre que O est le milieu de ${sg(n0, n2)} et aussi le milieu de ${sg(n1, n3)}. Or un quadrilatère dont les diagonales se coupent en leur milieu est un parallélogramme.`,
      err: { [NON]: E('reconnaitre'), [OUI_COTES]: E('propriete'), [OUI_PAR]: E('propriete') },
    },
    cotes: {
      bonne: OUI_COTES,
      e: `Le codage montre que ${deux(n0, n1)} = ${deux(n3, n2)} et ${deux(n1, n2)} = ${deux(n0, n3)}. Or un quadrilatère (non croisé) dont les côtés opposés ont la même longueur est un parallélogramme.`,
      err: { [NON]: E('reconnaitre'), [OUI_DIAG]: E('propriete'), [OUI_PAR]: E('propriete') },
    },
    paralleles: {
      bonne: OUI_PAR,
      info: `${dr(n0, n1)} // ${dr(n3, n2)} et ${dr(n0, n3)} // ${dr(n1, n2)}`,
      e: 'Les côtés opposés sont parallèles deux à deux : c\'est la définition même du parallélogramme.',
      err: { [NON]: E('reconnaitre'), [OUI_DIAG]: E('propriete'), [OUI_COTES]: E('propriete') },
    },
    'une-diag': {
      bonne: NON,
      e: `Le codage montre seulement que O est le milieu de ${sg(n0, n2)}. Il faudrait que O soit aussi le milieu de ${sg(n1, n3)}. ${sosie ? 'Le dessin ressemble à un parallélogramme, mais un dessin ne prouve rien : seul le codage compte.' : 'Ici, on voit bien que ce n\'est pas le cas.'}`,
      err: { [OUI_DIAG]: E('une-paire'), [OUI_COTES]: E('dessin'), [OUI_PAR]: E('dessin') },
    },
    'un-cote': {
      bonne: NON,
      e: `Le codage montre une seule égalité : ${deux(n1, n2)} = ${deux(n0, n3)}. Une seule paire de côtés opposés de même longueur ne suffit pas : ${sosie ? 'un trapèze peut porter exactement le même codage. Le dessin ressemble à un parallélogramme, mais seul le codage compte' : 'cette figure est un trapèze, pas un parallélogramme'}. Il faudrait aussi ${deux(n0, n1)} = ${deux(n3, n2)}.`,
      err: { [OUI_COTES]: E('une-paire'), [OUI_DIAG]: E('dessin'), [OUI_PAR]: E('dessin') },
    },
    'une-parallele': {
      bonne: NON,
      info: `${dr(n0, n1)} // ${dr(n3, n2)}`,
      e: `Une seule paire de côtés parallèles ne suffit pas : on sait seulement que ${nom} est un trapèze. Il faudrait aussi ${dr(n0, n3)} // ${dr(n1, n2)}.${sosie ? ' Le dessin ressemble à un parallélogramme, mais un dessin ne prouve rien.' : ''}`,
      err: { [OUI_PAR]: E('une-paire'), [OUI_DIAG]: E('dessin'), [OUI_COTES]: E('dessin') },
    },
    consecutifs: {
      bonne: NON,
      e: `Les côtés de même longueur sont des côtés consécutifs (ils se touchent) : ${deux(n0, n1)} = ${deux(n0, n3)} et ${deux(n2, n1)} = ${deux(n2, n3)}. Pour un parallélogramme, ce sont les côtés opposés qui doivent avoir la même longueur. ${sosie ? 'Un cerf-volant porte exactement ce codage sans être un parallélogramme.' : 'Cette figure est un cerf-volant.'}`,
      err: { [OUI_COTES]: E('oppose'), [OUI_DIAG]: E('dessin'), [OUI_PAR]: E('dessin') },
    },
  }
  const f = fiche[cas]
  return {
    gen: 'reconnaitre', obj: O(4), kind: 'qcm',
    consigne: f.info
      ? `On sait seulement que ${f.info}. Peut-on affirmer que ${nom} est un parallélogramme ? Choisis la réponse et sa justification.`
      : `Avec les seules informations codées sur la figure, peut-on affirmer que ${nom} est un parallélogramme ? Choisis la réponse et sa justification.`,
    figure,
    choix: [OUI_DIAG, OUI_COTES, OUI_PAR, NON],
    attendu: f.bonne,
    verifier: qcm(f.bonne, E('reconnaitre'), f.err),
    explication: f.e,
    indice: 'Fais la liste de ce qui est vraiment donné (codage ou énoncé), sans te fier à l\'allure du dessin.',
  }
}

const centreSommet: Generateur = (niv) => {
  const L = lettres(), nom = L.join(''), [A, B, C, D] = L
  for (;;) {
    const o: Pt = [alea(5, 7), 4]
    const a: Pt = niv <= 1 ? (pile() ? [-alea(2, 4), 0] : [0, -alea(2, 3)]) : [-alea(1, 4), choix([-2, -1, 1, 2])]
    const b: Pt = niv <= 1 && a[0] === 0 ? [alea(2, 4), choix([-1, 0, 1])] : [alea(-2, 3), -alea(1, 3)]
    if (Math.abs(croix(a, b)) < 4) continue
    const [pa, pb, pc, pd] = [add(o, a), add(o, b), sub(o, a), sub(o, b)]
    const c = o
    const base = { gen: 'centre', obj: O(4), kind: 'point' as const }
    if (niv >= 3 && pile()) {
      // Trois sommets donnés (A, B, D) : placer le centre, milieu de la diagonale [BD].
      const faux = [mil(pa, pb), mil(pa, pd)]
      return {
        ...base,
        consigne: `${nom} est un parallélogramme : trois de ses sommets sont placés. Place son centre O, le point où se coupent ses diagonales.`,
        figure: { type: 'geo', vue: [0, 0, 12, 8], grille: true, elements: [seg(pa, pb, { couleur: 'cyan' }), seg(pa, pd, { couleur: 'cyan' }), pt(pa, A, c), pt(pb, B, c), pt(pd, D, c)] },
        attendu: `Le point O : le milieu de la diagonale ${sg(B, D)}.`,
        solution: `${o[0]};${o[1]}`,
        verifier: (rep): Verdict => {
          const pose = lireCouple(rep)
          if (pose && memePoint(pose, o)) return { ok: true }
          return { ok: false, err: pose && faux.some((f) => memePoint(f, pose)) ? E('diagonale-cote') : E('milieu') }
        },
        explication: `Le centre est le milieu des deux diagonales. La diagonale ${sg(B, D)} joint deux sommets déjà placés. De ${B} à ${D} : ${depl(sub(pd, pb))}. O est à mi-chemin : à partir de ${B}, ${depl(sub(o, pb))}.`,
        indice: `Les diagonales sont ${sg(A, C)} et ${sg(B, D)}. Laquelle peux-tu déjà tracer ?`,
      }
    }
    const versC = niv <= 1 || pile()                                                // au niveau 1, le sommet connu et O sont alignés sur le quadrillage
    const [cible, nCible, depart, nDepart, autre] = versC ? [pc, C, pa, A, pd] : [pd, D, pb, B, pc]
    return {
      ...base,
      consigne: `Les diagonales du parallélogramme ${nom} se coupent en O. Place le point ${nCible}.`,
      figure: {
        type: 'geo', vue: [0, 0, 12, 8], grille: true,
        elements: [seg(pa, pb, { couleur: 'cyan' }), seg(pa, o, { couleur: 'gris', tirets: true }), seg(pb, o, { couleur: 'gris', tirets: true }), pt(pa, A, c), pt(pb, B, c), { t: 'point', p: o, nom: 'O', cote: 'n', couleur: 'orange', croix: true }],
      },
      attendu: `Le point ${nCible} : à partir de O, ${depl(sub(o, depart))}.`,
      solution: `${cible[0]};${cible[1]}`,
      verifier: (rep): Verdict => {
        const pose = lireCouple(rep)
        if (pose && memePoint(pose, cible)) return { ok: true }
        return { ok: false, err: pose && memePoint(pose, autre) ? E('ordre') : E('milieu') }
      },
      explication: `O est le milieu de la diagonale ${sg(nDepart, nCible)} : ${nCible} est le symétrique de ${nDepart} par rapport à O. De ${nDepart} à O : ${depl(sub(o, depart))}. On refait le même déplacement à partir de O et on arrive en ${nCible}.`,
      indice: `Le sommet opposé à ${nCible} est ${nDepart}. O est le milieu de ${sg(nDepart, nCible)}.`,
    }
  }
}

const P_DIAG_D = 'Si un quadrilatère est un parallélogramme, alors ses diagonales se coupent en leur milieu.'
const P_DIAG_R = 'Si les diagonales d\'un quadrilatère se coupent en leur milieu, alors c\'est un parallélogramme.'
const P_COTE_D = 'Si un quadrilatère est un parallélogramme, alors ses côtés opposés ont la même longueur.'
const P_COTE_R = 'Si les côtés opposés d\'un quadrilatère non croisé ont la même longueur, alors c\'est un parallélogramme.'
const P_PAR_D = 'Si un quadrilatère est un parallélogramme, alors ses côtés opposés sont parallèles.'
const P_PAR_R = 'Si les côtés opposés d\'un quadrilatère sont parallèles, alors c\'est un parallélogramme.'
const P_RECT_R = 'Si un parallélogramme a ses diagonales de même longueur, alors c\'est un rectangle.'
const P_RECT_D = 'Si un quadrilatère est un rectangle, alors ses diagonales ont la même longueur.'
const P_LOS_R = 'Si un parallélogramme a ses diagonales perpendiculaires, alors c\'est un losange.'
const P_LOS_D = 'Si un quadrilatère est un losange, alors ses diagonales sont perpendiculaires.'
const P_RECT_A = 'Si un parallélogramme a un angle droit, alors c\'est un rectangle.'
const P_RECT_AD = 'Si un quadrilatère est un rectangle, alors il a quatre angles droits.'
const P_LOS_C = 'Si un parallélogramme a deux côtés consécutifs de même longueur, alors c\'est un losange.'
const P_LOS_CD = 'Si un quadrilatère est un losange, alors ses quatre côtés ont la même longueur.'

const justifier: Generateur = (niv, obj) => {
  const L = lettres(), nom = L.join(''), [A, B, C, D] = L
  const AC = deux(A, C), BD = deux(B, D)
  type Demo = { sais: string; donc: string; bonne: string; envers: string; autre: string }
  const para: Demo[][] = [
    [
      { sais: `${nom} est un parallélogramme de centre O`, donc: `O est le milieu de [${pile() ? AC : BD}]`, bonne: P_DIAG_D, envers: P_DIAG_R, autre: P_COTE_D },
      { sais: `${nom} est un parallélogramme`, donc: pile() ? `${deux(A, B)} = ${deux(C, D)}` : `${deux(A, D)} = ${deux(B, C)}`, bonne: P_COTE_D, envers: P_COTE_R, autre: P_DIAG_D },
      { sais: `${nom} est un parallélogramme`, donc: pile() ? `${dr(A, D)} // ${dr(B, C)}` : `${dr(A, B)} // ${dr(C, D)}`, bonne: P_PAR_D, envers: P_PAR_R, autre: P_COTE_D },
    ],
    [
      { sais: `O est le milieu de [${AC}] et de [${BD}]`, donc: `${nom} est un parallélogramme`, bonne: P_DIAG_R, envers: P_DIAG_D, autre: P_COTE_R },
      { sais: `dans le quadrilatère non croisé ${nom}, ${deux(A, B)} = ${deux(C, D)} et ${deux(A, D)} = ${deux(B, C)}`, donc: `${nom} est un parallélogramme`, bonne: P_COTE_R, envers: P_COTE_D, autre: P_DIAG_R },
      { sais: `${dr(A, B)} // ${dr(C, D)} et ${dr(A, D)} // ${dr(B, C)}`, donc: `${nom} est un parallélogramme`, bonne: P_PAR_R, envers: P_PAR_D, autre: P_DIAG_R },
    ],
  ]
  const part: Demo[][] = [
    [
      { sais: `${nom} est un parallélogramme et ${AC} = ${BD}`, donc: `${nom} est un rectangle`, bonne: P_RECT_R, envers: P_RECT_D, autre: P_LOS_R },
      { sais: `${nom} est un parallélogramme et (${AC}) ⊥ (${BD})`, donc: `${nom} est un losange`, bonne: P_LOS_R, envers: P_LOS_D, autre: P_RECT_R },
    ],
    [
      { sais: `${nom} est un rectangle`, donc: `${AC} = ${BD}`, bonne: P_RECT_D, envers: P_RECT_R, autre: P_LOS_D },
      { sais: `${nom} est un losange`, donc: `(${AC}) ⊥ (${BD})`, bonne: P_LOS_D, envers: P_LOS_R, autre: P_RECT_D },
    ],
    [
      { sais: `${nom} est un parallélogramme et l'angle ${A}${B}${C} est droit`, donc: `${nom} est un rectangle`, bonne: P_RECT_A, envers: P_RECT_AD, autre: P_LOS_C },
      { sais: `${nom} est un parallélogramme et ${deux(A, B)} = ${deux(B, C)}`, donc: `${nom} est un losange`, bonne: P_LOS_C, envers: P_LOS_CD, autre: P_RECT_A },
    ],
  ]
  const particuliers = obj === O(6)
  const banque = particuliers
    ? (niv <= 1 ? part[0] : niv === 2 ? [...part[0], ...part[1]] : part.flat())
    : (niv <= 1 ? para[0] : niv === 2 ? para[1] : para.flat())
  const d = choix(banque)
  return {
    gen: 'justifier', obj: particuliers ? O(6) : O(4), kind: 'qcm',
    consigne: `Voici une démonstration à trou : « Je sais que ${d.sais}. Or… Donc ${d.donc}. » Quelle propriété faut-il écrire après « Or » ?`,
    choix: melange([d.bonne, d.envers, d.autre]),
    attendu: d.bonne,
    verifier: qcm(d.bonne, E('propriete'), { [d.envers]: E('reciproque') }),
    explication: `La propriété doit partir de ce que l'on sait (« ${d.sais} ») et arriver à la conclusion (« ${d.donc} »). C'est donc : « ${d.bonne} » La phrase « ${d.envers} » dit l'inverse : elle part de la conclusion.`,
    indice: 'Le début de la propriété (« Si… ») doit correspondre à ce que l\'on sait, et sa fin (« alors… ») à ce que l\'on veut prouver.',
  }
}

// ───────────────────────── Objectif 5 : rectangle, losange, carré (définitions) ─────────────────────────

const N_RECT = 'un rectangle', N_LOS = 'un losange', N_CAR = 'un carré', N_PARA = 'seulement un parallélogramme', N_PAS = 'ce n\'est pas un parallélogramme'

const codage: Generateur = (niv, obj) => {
  const type = choix(['rect', 'los', 'car', 'para'] as const)
  const tour = niv <= 1 ? 0 : choix([0, 25, -25, 40])
  let P: Pt[]
  if (type === 'rect') { const w = alea(52, 68) / 10; P = formePara(w, niv >= 3 ? w - 0.5 : alea(28, 36) / 10, 90) }
  else if (type === 'car') { P = formePara(4.4, 4.4, 90) }
  else if (type === 'los') { const t = niv >= 3 ? choix([80, 84, 97]) : choix([52, 60, 68]); P = tourner(formePara(4.6, 4.6, t), niv <= 1 ? -t / 2 : pile() ? -t / 2 : 0) }
  else P = formePara(alea(52, 66) / 10, alea(30, 38) / 10, choix([60, 70, 112, 120]))
  P = tourner(P, type === 'car' && niv >= 2 ? choix([45, 45, 20, -30]) : tour)
  const angles = type === 'rect' || type === 'car', cotes = type === 'los' || type === 'car'
  const figure = dessin(P, (T) => {
    const Q = P.map(T)
    return [
      plein(Q),
      ...(cotes ? Q.map((p, i) => seg(p, Q[(i + 1) % 4], { couleur: 'cyan', codage: 1 })) : []),
      ...(type === 'para' ? Q.map((p, i) => seg(p, Q[(i + 1) % 4], { couleur: 'cyan', codage: i % 2 === 0 ? 1 : 2 })) : []),
      ...(angles ? Q.map((p, i) => droit(p, Q[(i + 3) % 4], Q[(i + 1) % 4])) : []),
    ]
  }, [], { cible: 7.5 })
  const fiche = {
    rect: { bonne: N_RECT, e: 'Le codage montre quatre angles droits : c\'est un rectangle. Rien n\'indique que ses côtés ont tous la même longueur : on ne peut pas affirmer que c\'est un carré.', err: { [N_CAR]: niv >= 3 ? E('dessin') : E('carre-les-deux') } },
    los: { bonne: N_LOS, e: 'Les quatre côtés portent le même codage : ils ont la même longueur. C\'est un losange. Aucun angle droit n\'est codé : on ne peut pas affirmer que c\'est un carré.', err: { [N_CAR]: niv >= 3 ? E('dessin') : E('carre-les-deux') } },
    car: { bonne: N_CAR, e: 'Le codage montre quatre angles droits (c\'est un rectangle) et quatre côtés de même longueur (c\'est un losange) : c\'est un carré, quelle que soit la façon dont il est tourné.', err: { [N_RECT]: E('carre-les-deux'), [N_LOS]: E('carre-les-deux') } },
    para: { bonne: N_PARA, e: 'Les côtés opposés portent le même codage, deux à deux : ils ont la même longueur. C\'est un parallélogramme. Il n\'y a ni angle droit codé, ni quatre côtés égaux : rien de plus.', err: {} as Record<string, string> },
  }[type]
  return {
    gen: 'codage', obj: obj === O(5) ? O(5) : O('a2'), kind: 'qcm',
    consigne: 'D\'après le codage, quelle est la nature de ce quadrilatère ? Choisis la réponse la plus précise dont on peut être sûr.',
    figure,
    choix: [N_RECT, N_LOS, N_CAR, N_PARA],
    attendu: fiche.bonne,
    verifier: qcm(fiche.bonne, E('codage'), fiche.err),
    explication: fiche.e,
    indice: 'Petit carré dans un coin : angle droit. Mêmes petits traits sur deux côtés : même longueur.',
  }
}

const particuliers: Generateur = (niv) => {
  const base = { gen: 'particuliers', obj: O(5), kind: 'nombre' as const }
  const forme = niv <= 1 ? choix(['perim-losange', 'cote-carre', 'angle']) : niv === 2 ? choix(['perim-losange', 'cote-losange', 'largeur']) : choix(['contour', 'largeur', 'contour'])
  if (forme === 'angle') {
    const L = lettres(), i = alea(0, 3)
    return {
      ...base, unite: '°',
      consigne: `${L.join('')} est un rectangle. Combien mesure l'angle ${L[i]}${L[(i + 1) % 4]}${L[(i + 2) % 4]} ?`,
      attendu: '90°',
      verifier: numerique(90, (r) => (egal(r, 180) || egal(r, 360) ? E('angle') : undefined)),
      explication: `Un rectangle est un quadrilatère qui a quatre angles droits. L'angle ${L[i]}${L[(i + 1) % 4]}${L[(i + 2) % 4]}, de sommet ${L[(i + 1) % 4]}, est l'un d'eux : il mesure 90°.`,
    }
  }
  if (forme === 'perim-losange') {
    const c = niv <= 1 ? alea(4, 15) : alea(9, 31) / 2
    const s = choix([
      { c: `Un bouclier a la forme d'un losange de ${N(c)} dm de côté. Quelle longueur de bordure en métal faut-il pour en faire le tour ?`, u: 'dm', k: 1 },
      { c: `Un cerf-volant a la forme d'un losange de ${N(c * 5)} cm de côté. Quelle longueur de ruban faut-il pour border tout son tour ?`, u: 'cm', k: 5 },
      { c: `Dans une mosaïque, chaque pièce est un losange de ${N(c)} cm de côté. Quel est le périmètre d'une pièce ?`, u: 'cm', k: 1 },
    ])
    const cote = c * s.k
    return {
      ...base, unite: s.u,
      consigne: s.c,
      attendu: `${N(4 * cote)} ${s.u}`,
      verifier: numerique(4 * cote, (r) => (egal(r, 2 * cote) ? E('deux-cotes') : egal(r, cote * cote) ? E('perimetre') : undefined)),
      explication: `Un losange a quatre côtés de même longueur. Son périmètre est 4 × ${N(cote)} = ${N(4 * cote)} ${s.u}.`,
      indice: 'Combien de côtés a un losange ? Que sait-on de leurs longueurs ?',
    }
  }
  if (forme === 'cote-carre' || forme === 'cote-losange') {
    const c = forme === 'cote-carre' ? alea(3, 12) : alea(7, 25) / 2
    const mot = forme === 'cote-carre' ? 'carré' : 'losange'
    return {
      ...base, unite: 'cm',
      consigne: `Un ${mot} a un périmètre de ${N(4 * c)} cm. Combien mesure chacun de ses côtés ?`,
      attendu: `${N(c)} cm`,
      verifier: numerique(c, (r) => (egal(r, 2 * c) ? E('deux-cotes') : undefined)),
      explication: `Un ${mot} a quatre côtés de même longueur : chacun mesure ${N(4 * c)} ÷ 4 = ${N(c)} cm.`,
      indice: 'Le périmètre est partagé entre quatre côtés égaux.',
    }
  }
  if (forme === 'largeur') {
    const l = niv <= 2 ? alea(3, 8) : alea(25, 85) / 10
    const Lg = arrondi(l + (niv <= 2 ? alea(2, 7) : alea(15, 60) / 10), 1)
    const p = arrondi(2 * (Lg + l), 1)
    const s = choix([
      `Un terrain rectangulaire a un périmètre de ${N(p)} m. Sa longueur est ${N(Lg)} m. Quelle est sa largeur ?`,
      `Le tour d'un écran rectangulaire mesure ${N(p)} m. L'écran a une longueur de ${N(Lg)} m. Quelle est sa largeur ?`,
    ])
    return {
      ...base, unite: 'm',
      consigne: s,
      attendu: `${N(l)} m`,
      verifier: numerique(l, (r) => (egal(r, p - 2 * Lg) || egal(r, p - Lg) ? E('deux-cotes') : undefined)),
      explication: `Un rectangle a deux longueurs et deux largeurs. Les deux longueurs font 2 × ${N(Lg)} = ${N(2 * Lg)} m. Il reste ${N(p)} − ${N(2 * Lg)} = ${N(p - 2 * Lg)} m pour les deux largeurs : chacune mesure ${N(p - 2 * Lg)} ÷ 2 = ${N(l)} m.`,
      indice: 'Dans le périmètre d\'un rectangle, la longueur et la largeur comptent chacune deux fois.',
    }
  }
  // Contour d'une figure faite d'un carré et d'un losange collés par un côté.
  const c = alea(3, 9) + (pile() ? 0.5 : 0)
  const v = polaire(c, choix([55, 62, 118, 125]))
  const P: Pt[] = [[0, 0], [c, 0], [c, c], add([c, c], v), add([0, c], v), [0, c]]
  const noms = ['A', 'B', 'C', 'E', 'F', 'D']
  return {
    ...base, unite: 'cm',
    consigne: `ABCD est un carré de côté ${N(c)} cm et DCEF est un losange. Quel est le périmètre de la figure entière (le polygone ABCEFD) ?`,
    figure: dessin(P, (T, k, cen) => {
      const Q = P.map(T)
      return [plein(Q), seg(Q[5], Q[2], { couleur: 'gris', tirets: true }), ...Q.map((p, i) => pt(p, noms[i], cen)), etiq(k, Q[0], Q[1], cen, `${N(c)} cm`)]
    }),
    attendu: `${N(6 * c)} cm`,
    verifier: numerique(6 * c, (r) => (egal(r, 8 * c) || egal(r, 7 * c) ? E('contour') : undefined)),
    explication: `Le carré a quatre côtés de ${N(c)} cm. Le losange a aussi quatre côtés égaux, et l'un d'eux est [CD] : ses côtés mesurent donc ${N(c)} cm. Le contour suit 6 segments, [AB], [BC], [CE], [EF], [FD] et [DA] (le segment [CD] est à l'intérieur) : 6 × ${N(c)} = ${N(6 * c)} cm.`,
    indice: 'Le losange partage le côté [CD] avec le carré : que sait-on alors de tous ses côtés ?',
  }
}

// ───────────────────────── Objectif 6 : propriétés caractéristiques des parallélogrammes particuliers ─────────────────────────

const nature: Generateur = (niv) => {
  const L = lettres(), nom = L.join(''), [A, B, C, D] = L
  const AC = deux(A, C), BD = deux(B, D)
  const errPour = (bonne: string): Record<string, string> =>
    bonne === N_CAR ? { [N_RECT]: E('carre-les-deux'), [N_LOS]: E('carre-les-deux') }
    : bonne === N_PAS ? { [N_RECT]: E('milieu-oublie'), [N_LOS]: E('milieu-oublie'), [N_CAR]: E('milieu-oublie'), [N_PARA]: E('milieu-oublie') }
    : bonne === N_PARA ? {}
    : { [N_CAR]: E('carre-les-deux') }
  const question = (consigne: string, bonne: string, e: string, figure?: Figure): Question => ({
    gen: 'nature', obj: O(6), kind: 'qcm',
    consigne: `${consigne} Quelle est la nature de ${nom} ? Choisis la réponse la plus précise dont on peut être sûr.`,
    figure,
    choix: niv >= 3 ? [N_RECT, N_LOS, N_CAR, N_PARA, N_PAS] : [N_RECT, N_LOS, N_CAR, N_PARA],
    attendu: bonne,
    verifier: qcm(bonne, E('diag-confusion'), errPour(bonne)),
    explication: e,
    indice: 'Diagonales de même longueur : rectangle. Diagonales perpendiculaires : losange. Les deux à la fois : carré.',
  })
  const p = alea(5, 12), q = p + alea(2, 5), c = alea(3, 9)
  if (niv <= 1) {
    const cas = choix([
      { t: `ses diagonales ont la même longueur : ${AC} = ${BD} = ${p} cm.`, b: N_RECT, e: 'Un parallélogramme dont les diagonales ont la même longueur est un rectangle. Rien ne dit qu\'elles sont perpendiculaires : on ne peut pas affirmer que c\'est un carré.' },
      { t: 'ses diagonales sont perpendiculaires.', b: N_LOS, e: 'Un parallélogramme dont les diagonales sont perpendiculaires est un losange.' },
      { t: `ses diagonales sont perpendiculaires et ont la même longueur : ${AC} = ${BD} = ${p} cm.`, b: N_CAR, e: 'Diagonales de même longueur : c\'est un rectangle. Diagonales perpendiculaires : c\'est un losange. À la fois rectangle et losange : c\'est un carré.' },
      { t: `l'angle ${A}${B}${C} est droit.`, b: N_RECT, e: 'Un parallélogramme qui a un angle droit est un rectangle : ses trois autres angles sont alors droits eux aussi.' },
      { t: `deux côtés consécutifs ont la même longueur : ${deux(A, B)} = ${deux(B, C)} = ${c} cm.`, b: N_LOS, e: `Un parallélogramme qui a deux côtés consécutifs de même longueur est un losange : comme les côtés opposés sont égaux, les quatre côtés mesurent ${c} cm.` },
      { t: 'ses diagonales se coupent en leur milieu.', b: N_PARA, e: 'Les diagonales de tous les parallélogrammes se coupent en leur milieu : cette information n\'apprend rien de plus.' },
      { t: `ses côtés opposés ont la même longueur : ${deux(A, B)} = ${deux(C, D)} et ${deux(A, D)} = ${deux(B, C)}.`, b: N_PARA, e: 'Dans tous les parallélogrammes, les côtés opposés ont la même longueur : cette information n\'apprend rien de plus.' },
    ])
    return question(`${nom} est un parallélogramme. On sait de plus que ${cas.t}`, cas.b, cas.e)
  }
  if (niv === 2) {
    // Figure codée : les demi-diagonales et, parfois, l'angle droit en O.
    const type = choix(['rect', 'los', 'car', 'para'] as const)
    const nd = repartir(L)
    let P: Pt[] = type === 'rect' ? [polaire(4, 180 + 30), polaire(4, -30), polaire(4, 30), polaire(4, 150)]
      : type === 'los' ? [[-4.6, 0], [0, -2.6], [4.6, 0], [0, 2.6]]
      : type === 'car' ? [[-3.2, 0], [0, -3.2], [3.2, 0], [0, 3.2]]
      : [polaire(4.6, 195), polaire(2.7, 300), polaire(4.6, 15), polaire(2.7, 120)]
    P = tourner(P, choix([0, 0, 18, -18]))
    const perp = type === 'los' || type === 'car', egales = type === 'rect' || type === 'car'
    const figure = dessin(P, (T, _k, cen) => {
      const Q = P.map(T)
      return [
        plein(Q),
        ...Q.map((s, i) => seg(cen, s, { couleur: 'gris', tirets: true, codage: egales || i % 2 === 0 ? 1 : 2 })),
        ...(perp ? [droit(cen, Q[2], Q[3])] : []),
        ...Q.map((s, i) => pt(s, nd[i], cen)),
        { t: 'point', p: cen, nom: 'O', cote: perp ? 'so' : coteDe(cen, mil(Q[0], Q[1])), couleur: 'orange' } as ElementGeo,
      ]
    })
    const debut = `Le codage montre que O est le milieu des deux diagonales : ${nom} est un parallélogramme.`
    const fiche = {
      rect: { b: N_RECT, e: `${debut} Les quatre demi-diagonales ont la même longueur, donc les deux diagonales aussi : c'est un rectangle. Aucun angle droit n'est codé en O : on ne peut pas affirmer que c'est un carré.` },
      los: { b: N_LOS, e: `${debut} Ses diagonales sont perpendiculaires : c'est un losange. Rien ne dit qu'elles ont la même longueur : on ne peut pas affirmer que c'est un carré.` },
      car: { b: N_CAR, e: `${debut} Ses diagonales ont la même longueur (rectangle) et sont perpendiculaires (losange) : c'est un carré.` },
      para: { b: N_PARA, e: `${debut} Rien n'est codé de plus : ni diagonales de même longueur, ni angle droit.` },
    }[type]
    return question('Observe le codage des diagonales.', fiche.b, fiche.e, figure)
  }
  const cas = choix([
    { t: `Les diagonales du quadrilatère ${nom} se coupent en leur milieu, sont perpendiculaires et mesurent ${p} cm et ${q} cm.`, b: N_LOS, e: 'Diagonales qui se coupent en leur milieu : c\'est un parallélogramme. Diagonales perpendiculaires : c\'est un losange. Elles n\'ont pas la même longueur : ce n\'est pas un carré.' },
    { t: `Les diagonales du quadrilatère ${nom} se coupent en leur milieu et mesurent toutes les deux ${p} cm.`, b: N_RECT, e: 'Diagonales qui se coupent en leur milieu : c\'est un parallélogramme. Diagonales de même longueur : c\'est un rectangle. Rien ne dit qu\'elles sont perpendiculaires : on ne peut pas affirmer que c\'est un carré.' },
    { t: `Les diagonales du quadrilatère ${nom} se coupent en leur milieu, sont perpendiculaires et mesurent toutes les deux ${p} cm.`, b: N_CAR, e: 'Même milieu : parallélogramme. Même longueur : rectangle. Perpendiculaires : losange. À la fois rectangle et losange : c\'est un carré.' },
    { t: `Les diagonales du quadrilatère ${nom} ont la même longueur (${p} cm), mais elles ne se coupent pas en leur milieu.`, b: N_PAS, e: 'Dans un parallélogramme, les diagonales se coupent toujours en leur milieu. Ici ce n\'est pas le cas : ce n\'est pas un parallélogramme, donc pas un rectangle non plus. La propriété « diagonales de même longueur » ne sert que pour un parallélogramme.' },
    { t: `Les diagonales du quadrilatère ${nom} sont perpendiculaires, mais elles ne se coupent pas en leur milieu.`, b: N_PAS, e: 'Dans un parallélogramme, les diagonales se coupent toujours en leur milieu. Ici ce n\'est pas le cas : ce n\'est pas un parallélogramme, donc pas un losange non plus. Un cerf-volant, par exemple, a des diagonales perpendiculaires.' },
    { t: `Les diagonales du quadrilatère ${nom} se coupent en leur milieu, mesurent ${p} cm et ${q} cm et forment un angle de ${choix([40, 55, 70])}°.`, b: N_PARA, e: 'Diagonales qui se coupent en leur milieu : c\'est un parallélogramme. Elles n\'ont pas la même longueur (pas un rectangle) et ne sont pas perpendiculaires (pas un losange).' },
    { t: `${nom} est un losange et l'angle ${A}${B}${C} est droit.`, b: N_CAR, e: 'Un losange est un parallélogramme. Avec un angle droit, c\'est aussi un rectangle. À la fois losange et rectangle : c\'est un carré.' },
    { t: `${nom} est un rectangle et ${deux(A, B)} = ${deux(B, C)}.`, b: N_CAR, e: 'Un rectangle est un parallélogramme. Avec deux côtés consécutifs de même longueur, c\'est aussi un losange. À la fois rectangle et losange : c\'est un carré.' },
  ])
  return question(cas.t, cas.b, cas.e)
}

const mesures: Generateur = (niv) => {
  const L = lettres(), nom = L.join(''), nd = repartir(L)
  const [A, B, C, D] = nd
  const base = { gen: 'mesures', obj: O(6), kind: 'nombre' as const }
  const forme = niv <= 1 ? choix(['rect-diag', 'los-demi', 'los-perp']) : niv === 2 ? choix(['rect-demi', 'rect-angle', 'carre']) : choix(['los-triangle', 'rect-isocele', 'rect-angle'])
  const rectangle = (l: number, h: number): Pt[] => [[0, 0], [l, 0], [l, h], [0, h]]
  /** « coteO » : où écrire le nom du centre (au nord entre les diagonales d'un rectangle, au nord-est pour un losange). */
  const avecDiagonales = (P: Pt[], coteO: Cote, plus: (Q: Pt[], o: Pt) => ElementGeo[] = () => []): Figure => dessin(P, (T, _k, c) => {
    const Q = P.map(T)
    return [plein(Q), seg(Q[0], Q[2], { couleur: 'gris', tirets: true }), seg(Q[1], Q[3], { couleur: 'gris', tirets: true }), ...plus(Q, c), ...Q.map((p, j) => pt(p, nd[j], c)), { t: 'point', p: c, nom: 'O', cote: coteO, couleur: 'orange' }]
  })
  const u = 'cm'
  if (forme === 'rect-diag' || forme === 'rect-demi') {
    const p = forme === 'rect-diag' ? alea(6, 15) : alea(7, 19)
    const v = forme === 'rect-diag' ? p : p / 2
    return {
      ...base, unite: u,
      consigne: forme === 'rect-diag'
        ? `${nom} est un rectangle. Sa diagonale ${sg(A, C)} mesure ${N(p)} cm. Combien mesure la diagonale ${sg(B, D)} ?`
        : `${nom} est un rectangle de centre O. Sa diagonale ${sg(A, C)} mesure ${N(p)} cm. Combien mesure le segment [O${B}] ?`,
      figure: avecDiagonales(rectangle(7, 4), 'n'),
      attendu: `${N(v)} cm`,
      verifier: numerique(v, (r) => (forme === 'rect-demi' && (egal(r, p) || egal(r, 2 * p)) ? E('milieu') : undefined)),
      explication: forme === 'rect-diag'
        ? `Les diagonales d'un rectangle ont la même longueur : ${deux(B, D)} = ${deux(A, C)} = ${N(p)} cm.`
        : `Les diagonales d'un rectangle ont la même longueur : ${deux(B, D)} = ${deux(A, C)} = ${N(p)} cm. Elles se coupent en leur milieu : O${B} = ${N(p)} ÷ 2 = ${N(v)} cm.`,
      indice: forme === 'rect-diag' ? 'Que sait-on des deux diagonales d\'un rectangle ?' : `Trouve d'abord la longueur de la diagonale ${sg(B, D)}.`,
    }
  }
  const losange = (p: number, q: number): Pt[] => [[-p, 0], [0, -q], [p, 0], [0, q]]
  if (forme === 'los-demi') {
    const x = alea(3, 8), y = x - alea(1, 2)
    const surAC = pile()
    return {
      ...base, unite: u,
      consigne: `${nom} est un losange de centre O. Ses diagonales mesurent ${deux(A, C)} = ${2 * x} cm et ${deux(B, D)} = ${2 * y} cm. Combien mesure le segment [O${surAC ? A : B}] ?`,
      figure: avecDiagonales(losange(x, y), 'so', (Q, o) => [droit(o, Q[2], Q[3])]),
      attendu: `${surAC ? x : y} cm`,
      verifier: numerique(surAC ? x : y, (r) => (egal(r, surAC ? y : x) || egal(r, 2 * x) || egal(r, 2 * y) ? E('milieu') : undefined)),
      explication: `Un losange est un parallélogramme : ses diagonales se coupent en leur milieu. O${surAC ? A : B} = ${surAC ? 2 * x : 2 * y} ÷ 2 = ${surAC ? x : y} cm.`,
      indice: `Le point ${surAC ? A : B} est une extrémité de quelle diagonale ?`,
    }
  }
  if (forme === 'los-perp') {
    const i = alea(0, 3)
    return {
      ...base, unite: '°',
      consigne: `${nom} est un losange de centre O. Combien mesure l'angle ${nd[i]}O${nd[(i + 1) % 4]} ?`,
      figure: avecDiagonales(losange(alea(42, 50) / 10, alea(24, 30) / 10), 'ne'),
      attendu: '90°',
      verifier: numerique(90, (r) => (egal(r, 45) || egal(r, 180) ? E('angle') : undefined)),
      explication: `Les diagonales d'un losange sont perpendiculaires : elles se coupent en formant quatre angles droits. L'angle ${nd[i]}O${nd[(i + 1) % 4]} mesure 90°.`,
      indice: 'Comment se coupent les diagonales d\'un losange ?',
    }
  }
  if (forme === 'carre') {
    // Dans un carré, le triangle formé par le centre et deux sommets voisins est rectangle et isocèle.
    const i = alea(0, 3), j = (i + (pile() ? 1 : 3)) % 4
    const [S, V] = [nd[i], nd[j]]
    return {
      ...base, unite: '°',
      consigne: `${nom} est un carré de centre O. Combien mesure l'angle O${S}${V} ?`,
      figure: avecDiagonales(rectangle(5, 5), 'n', (Q, o) => [{ t: 'angle', s: Q[i], a: o, b: Q[j], etiquette: '?', couleur: 'orange', rayon: 30 }]),
      attendu: '45°',
      verifier: numerique(45, (r) => (egal(r, 90) || egal(r, 60) ? E('angle') : undefined)),
      explication: `Les diagonales d'un carré sont perpendiculaires, ont la même longueur et se coupent en leur milieu. Le triangle ${S}O${V} est donc rectangle en O et isocèle (O${S} = O${V}). Ses deux autres angles sont égaux et se partagent 180° − 90° = 90° : chacun mesure 45°.`,
      indice: `Regarde le triangle ${S}O${V} : que sait-on de l'angle en O, et des côtés [O${S}] et [O${V}] ?`,
    }
  }
  const x = alea(25, 40)
  if (forme === 'rect-angle') {
    const P = rectangle(8, 8 * Math.tan(rad(x)))
    return {
      ...base, unite: '°',
      consigne: `${nom} est un rectangle. L'angle ${B}${A}${C} mesure ${x}°. Combien mesure l'angle ${C}${A}${D} ?`,
      figure: dessin(P, (T, _k, c) => {
        const Q = P.map(T)
        return [
          plein(Q), seg(Q[0], Q[2], { couleur: 'gris', tirets: true }),
          { t: 'angle', s: Q[0], a: Q[1], b: Q[2], etiquette: `${x}°`, rayon: 54 },
          { t: 'angle', s: Q[0], a: Q[2], b: Q[3], etiquette: '?', couleur: 'orange', rayon: 30 },
          droit(Q[1], Q[0], Q[2], 'blanc'),
          ...Q.map((p, j) => pt(p, nd[j], c)),
        ]
      }),
      attendu: `${90 - x}°`,
      verifier: numerique(90 - x, (r) => (egal(r, 180 - x) || egal(r, x) ? E('angle') : undefined)),
      explication: `Dans un rectangle, les quatre angles sont droits : l'angle ${B}${A}${D} mesure 90°. La diagonale ${sg(A, C)} le partage en deux angles : ${C}${A}${D} = 90° − ${x}° = ${90 - x}°.`,
      indice: `Les angles ${B}${A}${C} et ${C}${A}${D} forment à eux deux un angle du rectangle.`,
    }
  }
  if (forme === 'los-triangle') {
    const P = losange(4.6, 4.6 * Math.tan(rad(x)))
    return {
      ...base, unite: '°',
      consigne: `${nom} est un losange de centre O. L'angle O${A}${B} mesure ${x}°. Combien mesure l'angle O${B}${A} ?`,
      figure: avecDiagonales(P, 'ne', (Q, o) => [
        droit(o, Q[0], Q[1]),
        { t: 'angle', s: Q[0], a: o, b: Q[1], etiquette: `${x}°`, rayon: 54 },
        { t: 'angle', s: Q[1], a: o, b: Q[0], etiquette: '?', couleur: 'orange', rayon: 30 },
      ]),
      attendu: `${90 - x}°`,
      verifier: numerique(90 - x, (r) => (egal(r, 180 - x) || egal(r, x) ? E('angle') : undefined)),
      explication: `Les diagonales d'un losange sont perpendiculaires : le triangle ${A}O${B} est rectangle en O. La somme des angles d'un triangle vaut 180° : O${B}${A} = 180° − 90° − ${x}° = ${90 - x}°.`,
      indice: `Regarde le triangle ${A}O${B} : que sait-on de l'angle en O ?`,
    }
  }
  // Rectangle : le triangle AOB est isocèle en O.
  const P = rectangle(8, 8 * Math.tan(rad(x)))
  return {
    ...base, unite: '°',
    consigne: `${nom} est un rectangle de centre O. L'angle O${A}${B} mesure ${x}°. Combien mesure l'angle ${A}O${B} ?`,
    figure: avecDiagonales(P, 'n', (Q, o) => [
      { t: 'angle', s: Q[0], a: Q[1], b: o, etiquette: `${x}°`, rayon: 54 },
      { t: 'angle', s: o, a: Q[0], b: Q[1], etiquette: '?', couleur: 'orange', rayon: 24 },
    ]),
    attendu: `${180 - 2 * x}°`,
    verifier: numerique(180 - 2 * x, (r) => (egal(r, 180 - x) || egal(r, 90 - x) || egal(r, 90) ? E('angle') : undefined)),
    explication: `Les diagonales d'un rectangle ont la même longueur et se coupent en leur milieu : O${A} = O${B}. Le triangle ${A}O${B} est isocèle en O, donc ses angles à la base sont égaux : O${B}${A} = ${x}°. La somme des angles vaut 180° : ${A}O${B} = 180° − 2 × ${x}° = ${180 - 2 * x}°.`,
    indice: `Compare O${A} et O${B} : quelle est la nature du triangle ${A}O${B} ?`,
  }
}

// ───────────────────────── Objectif 7 : aires ─────────────────────────

/** Parallélogramme de base b, de hauteur h, décalé de d : le côté penché mesure √(d² + h²). */
function figAire(b: number, d: number, h: number, t: { base?: string; hauteur?: string; cote?: string }, dehors: boolean, miroir: boolean): Figure {
  const M = (p: Pt): Pt => (miroir ? [-p[0], p[1]] : p)
  const [A, B, C, D]: Pt[] = ([[0, 0], [b, 0], [b + d, h], [d, h]] as Pt[]).map(M)
  const S = dehors ? C : D, H: Pt = M([dehors ? b + d : d, 0])
  return dessin([A, B, C, D], (T, k, c) => {
    const [a, bb, cc, dd, s, hh] = [A, B, C, D, S, H].map(T)
    return [
      plein([a, bb, cc, dd]),
      ...(dehors ? [seg(bb, hh, { couleur: 'gris', tirets: true })] : []),
      seg(s, hh, { couleur: 'orange', tirets: true }),
      droit(hh, dehors ? bb : a, s),
      ...(t.base ? [etiq(k, a, bb, c, t.base)] : []),
      ...(t.hauteur ? [etiq(k, s, hh, c, t.hauteur, 'orange', !dehors)] : []),
      ...(t.cote ? [dehors ? etiq(k, a, dd, c, t.cote) : etiq(k, bb, cc, c, t.cote)] : []),
    ]
  }, [H])
}

/** Le même parallélogramme, avec la hauteur relative au côté penché (de longueur c). */
function figAutreBase(b: number, d: number, h: number, c: number, t: { base: string; hauteur: string; cote: string }): Figure {
  const A: Pt = [0, 0], B: Pt = [b, 0], C: Pt = [b + d, h], D: Pt = [d, h]
  const r = (b * d) / (c * c)
  const F: Pt = [r * d, r * h], bout: Pt = r > 1 ? [(r + 0.1) * d, (r + 0.1) * h] : F
  // La partie de la hauteur située à l'intérieur de la figure : c'est le long d'elle qu'on écrit la longueur.
  const dedans: Pt = r > 1 ? [b + (F[0] - b) / r, F[1] / r] : F
  return dessin([A, B, C, D], (T, k, cen) => {
    const [a, bb, cc, dd, f, bt, de] = [A, B, C, D, F, bout, dedans].map(T)
    return [
      plein([a, bb, cc, dd]),
      ...(r > 1 ? [seg(dd, bt, { couleur: 'gris', tirets: true })] : []),
      seg(bb, f, { couleur: 'orange', tirets: true }),
      droit(f, a, bb),
      etiq(k, a, bb, cen, t.base), etiq(k, bb, cc, cen, t.cote), etiq(k, bb, de, a, t.hauteur, 'orange'),
    ]
  }, [F, bout])
}

const TRIPLETS_1: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]]
const TRIPLETS_2: [number, number, number][] = [[1.5, 2, 2.5], [4.5, 6, 7.5], [6, 4.5, 7.5], [2.5, 6, 6.5], [7.5, 4, 8.5], [4, 7.5, 8.5], [3, 4, 5], [4, 3, 5]]

const aire: Generateur = (niv) => {
  const u = choix(['cm', 'cm', 'm', 'dm'])
  const base = { gen: 'aire', obj: O(7), kind: 'nombre' as const, unite: `${u}²` }
  const forme = niv <= 1 ? 'directe' : niv === 2 ? choix(['directe', 'autre-base']) : choix(['inverse', 'deuxieme', 'deuxieme'])
  if (forme === 'directe') {
    const [d, h, c] = choix(niv <= 1 ? TRIPLETS_1 : TRIPLETS_2)
    // Au niveau 2, un seul des deux nombres à multiplier est décimal.
    const b = niv <= 1 ? d + alea(2, 6) : Math.ceil(d) + alea(2, 6) + (Number.isInteger(h) && pile() ? 0.5 : 0)
    const v = arrondi(b * h, 2)
    const dehors = niv >= 2 && pile()
    return {
      ...base,
      consigne: 'Calcule l\'aire de ce parallélogramme.',
      figure: figAire(b, d, h, { base: `${N(b)} ${u}`, hauteur: `${N(h)} ${u}`, cote: `${N(c)} ${u}` }, dehors, pile()),
      attendu: `${N(v)} ${u}²`,
      verifier: numerique(v, (r) => (egal(r, b * c) ? E('cotes') : egal(r, 2 * (b + c)) ? E('perimetre') : egal(r, v / 2) ? E('moitie') : egal(r, c * h) ? E('hauteur') : undefined)),
      explication: `Aire du parallélogramme = base × hauteur. La hauteur est le segment en pointillés, perpendiculaire à la base : ${N(b)} × ${N(h)} = ${N(v)} ${u}². Le côté penché de ${N(c)} ${u} ne sert pas.`,
      indice: 'Repère l\'angle droit : il te montre la hauteur et la base qui vont ensemble.',
    }
  }
  if (forme === 'inverse') {
    const b = alea(4, 12) + (pile() ? 0.5 : 0), h = alea(3, 9)
    const s = arrondi(b * h, 2)
    const chercheH = pile()
    const v = chercheH ? h : b
    const ctx = choix([
      chercheH ? `Un panneau solaire en forme de parallélogramme a une aire de ${N(s)} m² et une base de ${N(b)} m. Quelle est la hauteur relative à cette base ?` : `Un panneau solaire en forme de parallélogramme a une aire de ${N(s)} m². Sa hauteur est ${N(h)} m. Quelle est la longueur de la base correspondante ?`,
      chercheH ? `Une parcelle en forme de parallélogramme a une aire de ${N(s)} m². Un de ses côtés mesure ${N(b)} m. Quelle est la hauteur relative à ce côté ?` : `Une parcelle en forme de parallélogramme a une aire de ${N(s)} m². La distance entre deux côtés opposés (la hauteur) est ${N(h)} m. Combien mesurent ces côtés ?`,
    ])
    return {
      ...base, unite: 'm',
      consigne: ctx,
      attendu: `${N(v)} m`,
      verifier: numerique(v, (r) => (egal(r, s * (chercheH ? b : h)) || egal(r, s - (chercheH ? b : h)) ? 'modele' : egal(r, 2 * v) ? E('moitie') : undefined)),
      explication: `Aire = base × hauteur, donc ${chercheH ? `${N(b)} × hauteur = ${N(s)}` : `base × ${N(h)} = ${N(s)}`}. On cherche le nombre manquant d'une multiplication : ${N(s)} ÷ ${N(chercheH ? b : h)} = ${N(v)} m.`,
      indice: 'Écris la formule de l\'aire avec un trou à la place du nombre cherché.',
    }
  }
  // Les deux bases : côté penché c, hauteur correspondante h2 = b × h ÷ c.
  let d = 0, h = 0, c = 0, b = 0, h2 = 0
  do {
    [d, h, c] = choix<[number, number, number]>([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [1.5, 2, 2.5], [4.5, 6, 7.5], [6, 4.5, 7.5]])
    b = c * choix([0.5, 1.5, 2])
    h2 = (b * h) / c
  } while (b < 4 || b > 15 || !egal(b, arrondi(b, 1)) || !egal(h2, arrondi(h2, 1)) || egal(h2, h))
  const s = arrondi(b * h, 2)
  if (forme === 'autre-base')
    return {
      ...base,
      consigne: 'Calcule l\'aire de ce parallélogramme. Attention : regarde bien à quel côté la hauteur est perpendiculaire.',
      figure: figAutreBase(b, d, h, c, { base: `${N(b)} ${u}`, cote: `${N(c)} ${u}`, hauteur: `${N(h2)} ${u}` }),
      attendu: `${N(s)} ${u}²`,
      verifier: numerique(s, (r) => (egal(r, b * h2) ? E('hauteur') : egal(r, b * c) ? E('cotes') : egal(r, s / 2) ? E('moitie') : egal(r, 2 * (b + c)) ? E('perimetre') : undefined)),
      explication: `La hauteur en pointillés est perpendiculaire aux côtés de ${N(c)} ${u} : c'est ce côté qu'il faut prendre comme base. Aire = ${N(c)} × ${N(h2)} = ${N(s)} ${u}². Le côté de ${N(b)} ${u} ne va pas avec cette hauteur.`,
      indice: 'Suis le petit carré de l\'angle droit : sur quelle droite la hauteur tombe-t-elle ?',
    }
  return {
    ...base, unite: u,
    consigne: `On peut calculer l'aire de ce parallélogramme avec l'une ou l'autre base. Quelle est la hauteur relative aux côtés de ${N(c)} ${u}, c'est-à-dire la distance entre ces deux côtés ?`,
    figure: figAire(b, d, h, { base: `${N(b)} ${u}`, hauteur: `${N(h)} ${u}`, cote: `${N(c)} ${u}` }, d > b - 1, pile()),
    attendu: `${N(h2)} ${u}`,
    verifier: numerique(h2, (r) => (egal(r, h) ? E('hauteur') : egal(r, s) ? 'consigne' : undefined)),
    explication: `Avec la base de ${N(b)} ${u} : aire = ${N(b)} × ${N(h)} = ${N(s)} ${u}². Avec l'autre base, on doit trouver la même aire : ${N(c)} × hauteur = ${N(s)}, donc hauteur = ${N(s)} ÷ ${N(c)} = ${N(h2)} ${u}.`,
    indice: 'Calcule d\'abord l\'aire avec la base et la hauteur dessinées. L\'aire ne dépend pas de la base choisie.',
  }
}

interface Compo { consigne: string; figure: Figure; v: number; u: string; e: string; indice: string; pieges: [number, string][] }

function composee(niv: number): Compo {
  const forme = niv <= 1 ? choix(['rect-para', 'maison']) : niv === 2 ? choix(['L', 'allee', 'maison']) : choix(['coin', 'terrain', 'allee'])
  if (forme === 'rect-para') {
    const [d, h2, c] = choix<[number, number, number]>([[3, 4, 5], [4, 3, 5]])
    const b = alea(5, 9), h1 = alea(2, 4), u = choix(['cm', 'dm'])
    const R: Pt[] = [[0, 0], [b, 0], [b, h1], [0, h1]], Pp: Pt[] = [[0, h1], [b, h1], [b + d, h1 + h2], [d, h1 + h2]]
    const v = b * h1 + b * h2
    return {
      consigne: `${choix(['Cette pièce de coque', 'Ce morceau de vitrail', 'Cette voile'])} se compose d'un rectangle et d'un parallélogramme. Quelle est son aire ?`,
      figure: dessin([...R, ...Pp], (T, k, cen) => {
        const r = R.map(T), p = Pp.map(T), pied = T([d, h1])
        return [
          plein(r), plein(p, 'vert'), seg(p[3], pied, { couleur: 'orange', tirets: true }), droit(pied, p[0], p[3]),
          etiq(k, r[0], r[1], cen, `${b} ${u}`), etiq(k, r[0], r[3], cen, `${h1} ${u}`),
          etiq(k, p[3], pied, p[0], `${h2} ${u}`, 'orange'), etiq(k, p[1], p[2], cen, `${c} ${u}`),
        ]
      }),
      v, u: `${u}²`,
      e: `On découpe la figure en deux. Rectangle : ${b} × ${h1} = ${b * h1} ${u}². Parallélogramme : base × hauteur = ${b} × ${h2} = ${b * h2} ${u}² (le côté penché de ${c} ${u} ne sert pas). Total : ${b * h1} + ${b * h2} = ${v} ${u}².`,
      indice: 'Calcule l\'aire de chaque morceau, puis additionne. La base du parallélogramme est le côté qu\'il partage avec le rectangle.',
      pieges: [[b * h1 + b * c, E('cotes')], [b * h1 + (b * h2) / 2, E('moitie')]],
    }
  }
  if (forme === 'maison') {
    const Lg = niv <= 1 ? 2 * alea(3, 5) : alea(5, 9), l = alea(3, 5), t = alea(2, 4), u = choix(['m', 'm', 'dm'])
    const ax = choix([Lg / 2, Lg / 2, 2, Lg - 2])
    const R: Pt[] = [[0, 0], [Lg, 0], [Lg, l], [0, l]], Tr: Pt[] = [[0, l], [Lg, l], [ax, l + t]]
    const v = arrondi(Lg * l + (Lg * t) / 2, 2)
    return {
      consigne: `${choix(['La façade d\'une cabane', 'Le mur d\'un hangar', 'La face d\'une tente'])} se compose d'un rectangle surmonté d'un triangle. Quelle est son aire ?`,
      figure: dessin([...R, ...Tr], (T, k, cen) => {
        const r = R.map(T), tr = Tr.map(T), pied = T([ax, l])
        // Le codage de l'angle droit va du côté le plus étroit du toit, la longueur de la hauteur du côté le plus large.
        const etroit = ax > Lg / 2 ? tr[1] : tr[0]
        return [
          plein(r), plein(tr, 'vert'), seg(tr[2], pied, { couleur: 'orange', tirets: true }), droit(pied, etroit, tr[2]),
          etiq(k, r[0], r[1], cen, `${Lg} ${u}`), etiq(k, r[0], r[3], cen, `${l} ${u}`), etiq(k, mil(tr[2], pied), pied, etroit, `${t} ${u}`, 'orange'),
        ]
      }),
      v, u: `${u}²`,
      e: `Rectangle : ${Lg} × ${l} = ${Lg * l} ${u}². Triangle : base × hauteur ÷ 2 = ${Lg} × ${t} ÷ 2 = ${N((Lg * t) / 2)} ${u}². Total : ${Lg * l} + ${N((Lg * t) / 2)} = ${N(v)} ${u}².`,
      indice: 'La base du triangle est le côté qu\'il partage avec le rectangle. N\'oublie pas la formule de l\'aire du triangle.',
      pieges: [[Lg * l + Lg * t, E('triangle')]],
    }
  }
  if (forme === 'L') {
    const W = alea(7, 10), H = alea(5, 7), w = alea(2, 4), h = alea(2, 3)
    const P: Pt[] = [[0, 0], [W, 0], [W, h], [w, h], [w, H], [0, H]]
    const v = w * H + (W - w) * h
    return {
      consigne: 'Voici le plan d\'une salle de la station, en forme de L (tous les angles sont droits). Quelle est son aire ?',
      figure: dessin(P, (T, k, cen) => {
        const q = P.map(T)
        return [
          plein(q), seg(q[3], T([w, 0]), { couleur: 'gris', tirets: true }),
          etiq(k, q[0], q[1], cen, `${W} m`), etiq(k, q[5], q[0], cen, `${H} m`), etiq(k, q[4], q[5], cen, `${w} m`), etiq(k, q[1], q[2], cen, `${h} m`),
        ]
      }),
      v, u: 'm²',
      e: `On découpe la salle en deux rectangles, le long du trait en pointillés. À gauche : ${w} × ${H} = ${w * H} m². À droite, la longueur est ${W} − ${w} = ${W - w} m : ${W - w} × ${h} = ${(W - w) * h} m². Total : ${w * H} + ${(W - w) * h} = ${v} m².`,
      indice: 'Découpe le L en deux rectangles. Attention : une des longueurs n\'est pas écrite, il faut la calculer.',
      pieges: [[W * H, E('decoupage')], [w * H + W * h, E('decoupage')], [2 * (W + H), E('perimetre')]],
    }
  }
  if (forme === 'allee') {
    const [s, H, c] = niv >= 3 ? choix<[number, number, number]>([[3, 4, 5], [6, 8, 10], [4.5, 6, 7.5]]) : [alea(2, 4), alea(4, 8), 0]
    const W = Math.ceil(s) + alea(8, 12), p = niv >= 3 ? choix([1.5, 2, 2.5]) : alea(2, 3), a = alea(1, 3)
    const R: Pt[] = [[0, 0], [W, 0], [W, H], [0, H]], Al: Pt[] = [[a, 0], [a + p, 0], [a + s + p, H], [a + s, H]]
    const v = arrondi(W * H - p * H, 2)
    return {
      consigne: 'Un jardin rectangulaire est traversé par une allée en forme de parallélogramme. Quelle est l\'aire de la pelouse (en vert) ?',
      figure: dessin(R, (T, k, cen) => {
        const r = R.map(T), al = Al.map(T)
        return [
          plein(r, 'vert'), { t: 'polygone', pts: al, couleur: 'blanc', rempli: true },
          etiq(k, r[3], r[2], cen, `${W} m`), etiq(k, r[0], r[3], cen, `${N(H)} m`), etiq(k, al[0], al[1], cen, `${N(p)} m`),
          ...(c ? [etiq(k, al[1], al[2], al[0], `${N(c)} m`)] : []),
        ]
      }),
      v, u: 'm²',
      e: `Jardin entier : ${W} × ${N(H)} = ${N(W * H)} m². L'allée est un parallélogramme de base ${N(p)} m et de hauteur ${N(H)} m (la largeur du jardin) : ${N(p)} × ${N(H)} = ${N(p * H)} m²${c ? ` (son côté penché de ${N(c)} m ne sert pas)` : ''}. Pelouse : ${N(W * H)} − ${N(p * H)} = ${N(v)} m².`,
      indice: 'Calcule l\'aire du jardin entier, puis enlève celle de l\'allée. Quelle est la hauteur de l\'allée ?',
      pieges: [[W * H, 'modele'], [W * H + p * H, 'modele'], ...(c ? [[W * H - p * c, E('cotes')] as [number, string]] : []), [W * H - (p * H) / 2, E('moitie')]],
    }
  }
  if (forme === 'coin') {
    const W = alea(8, 12), H = alea(5, 8), a = alea(2, 4), b = alea(2, 4), u = choix(['cm', 'dm'])
    const P: Pt[] = [[0, 0], [W, 0], [W, H - b], [W - a, H], [0, H]], coin: Pt = [W, H]
    const v = arrondi(W * H - (a * b) / 2, 2)
    return {
      consigne: 'On a coupé un coin d\'une plaque de métal rectangulaire (le coin retiré est en pointillés). Quelle est l\'aire de la plaque qui reste ?',
      figure: dessin([...P, coin], (T, k, cen) => {
        const q = P.map(T), cn = T(coin)
        return [
          plein(q), seg(q[3], cn, { couleur: 'gris', tirets: true }), seg(cn, q[2], { couleur: 'gris', tirets: true }), droit(cn, q[3], q[2], 'gris'),
          etiq(k, q[0], q[1], cen, `${W} ${u}`), etiq(k, q[4], q[0], cen, `${H} ${u}`), etiq(k, q[3], cn, cen, `${a} ${u}`), etiq(k, cn, q[2], cen, `${b} ${u}`),
        ]
      }),
      v, u: `${u}²`,
      e: `Rectangle entier : ${W} × ${H} = ${W * H} ${u}². Le coin retiré est un triangle rectangle : ${a} × ${b} ÷ 2 = ${N((a * b) / 2)} ${u}². Plaque : ${W * H} − ${N((a * b) / 2)} = ${N(v)} ${u}².`,
      indice: 'Pars du rectangle entier et enlève le triangle. Aire d\'un triangle : base × hauteur ÷ 2.',
      pieges: [[W * H - a * b, E('triangle')], [W * H, 'modele'], [W * H + (a * b) / 2, 'modele']],
    }
  }
  const W = choix([50, 60, 70, 80]), H = choix([30, 40, 50]), a = choix([16, 20, 24]), b = choix([6, 8, 10])
  const R: Pt[] = [[0, 0], [W, 0], [W, H], [0, H]]
  const G: Pt[] = [[0, (H - a) / 2], [b, (H - a) / 2], [b, (H + a) / 2], [0, (H + a) / 2]], Dr: Pt[] = G.map((p) => [W - p[0], p[1]])
  const v = W * H - 2 * a * b
  return {
    consigne: `Un terrain d'entraînement mesure ${W} m sur ${H} m. Devant chaque but, une surface rectangulaire de ${a} m sur ${b} m est réservée au gardien. Quelle est l'aire du terrain en dehors de ces deux surfaces ?`,
    figure: dessin(R, (T, k, cen) => {
      const r = R.map(T), g = G.map(T), dd = Dr.map(T)
      return [
        plein(r, 'vert'), { t: 'polygone', pts: g, couleur: 'blanc', rempli: true }, { t: 'polygone', pts: dd, couleur: 'blanc', rempli: true },
        seg(T([W / 2, 0]), T([W / 2, H]), { couleur: 'gris' }),
        etiq(k, r[0], r[1], cen, `${W} m`), etiq(k, r[1], r[2], cen, `${H} m`), etiq(k, g[1], g[2], g[0], `${a} m`), etiq(k, g[3], g[2], g[0], `${b} m`),
      ]
    }),
    v, u: 'm²',
    e: `Terrain entier : ${W} × ${H} = ${N(W * H)} m². Une surface : ${a} × ${b} = ${a * b} m² ; il y en a deux : 2 × ${a * b} = ${2 * a * b} m². Reste : ${N(W * H)} − ${2 * a * b} = ${N(v)} m².`,
    indice: 'Calcule l\'aire du grand rectangle, puis enlève les deux petits.',
    pieges: [[W * H - a * b, 'lecture'], [W * H, 'modele'], [W * H + 2 * a * b, 'modele']],
  }
}

const aireComposee: Generateur = (niv) => {
  const f = composee(niv)
  return {
    gen: 'aire-composee', obj: O(7), kind: 'nombre', unite: f.u,
    consigne: f.consigne,
    figure: f.figure,
    attendu: `${N(f.v)} ${f.u}`,
    verifier: numerique(f.v, (r) => f.pieges.find(([x]) => egal(r, x))?.[1]),
    explication: f.e,
    indice: f.indice,
  }
}

// ───────────────────────── Objectif 8 : conversions et problèmes ─────────────────────────

/** [grande unité, petite unité, nombre de petites dans une grande, rappel sur les longueurs] */
const CONV_LONGUEURS: [string, string, number][] = [['km', 'm', 1000], ['m', 'cm', 100], ['m', 'mm', 1000], ['cm', 'mm', 10], ['m', 'dm', 10], ['dm', 'cm', 10]]
const CONV_AIRES: [string, string, number, string][] = [
  ['m²', 'cm²', 10000, '1 m = 100 cm, donc 1 m² = 100 × 100 = 10 000 cm²'],
  ['m²', 'dm²', 100, '1 m = 10 dm, donc 1 m² = 10 × 10 = 100 dm²'],
  ['dm²', 'cm²', 100, '1 dm = 10 cm, donc 1 dm² = 10 × 10 = 100 cm²'],
  ['cm²', 'mm²', 100, '1 cm = 10 mm, donc 1 cm² = 10 × 10 = 100 mm²'],
  ['ha', 'm²', 10000, '1 hectare est l\'aire d\'un carré de 100 m de côté : 1 ha = 100 × 100 = 10 000 m²'],
  ['km²', 'm²', 1000000, '1 km = 1 000 m, donc 1 km² = 1 000 × 1 000 = 1 000 000 m²'],
  ['km²', 'ha', 100, '1 km² = 1 000 000 m² et 1 ha = 10 000 m², donc 1 km² = 100 ha'],
]

const convertir: Generateur = (niv) => {
  const aires = niv >= 2
  const [grande, petite, f, rappel] = aires ? choix(niv === 2 ? CONV_AIRES.slice(0, 5) : CONV_AIRES) : [...choix(CONV_LONGUEURS), '']
  const versPetite = niv === 2 ? true : niv >= 3 ? Math.random() < 0.3 : pile()
  // « n » est le nombre dans la grande unité, « n × f » le même dans la petite.
  const n = niv <= 1 ? choix([alea(2, 12), alea(11, 95) / 10, alea(2, 9) / 10]) : niv === 2 ? choix([alea(2, 9), alea(11, 95) / 10, alea(2, 9) / 10]) : choix([alea(11, 95) / 10, alea(2, 9) / 10, alea(11, 99) / 100, alea(2, 30)])
  const [de, vers, x, v] = versPetite ? [grande, petite, n, arrondi(n * f, 4)] : [petite, grande, arrondi(n * f, 4), n]
  const lin = Math.sqrt(f)
  return {
    gen: 'convertir', obj: O(8), kind: 'nombre', unite: vers,
    consigne: 'Complète la conversion.',
    calcul: `${N(x)} ${de} = … ${vers}`,
    attendu: `${N(v)} ${vers}`,
    verifier: numerique(v, (r) =>
      aires && Number.isInteger(lin) && egal(r, versPetite ? x * lin : x / lin) ? E('conversion-aire')
      : egal(r, versPetite ? x / f : x * f) ? E('conversion-sens')
      : 'unite'),
    explication: `${aires ? `${rappel}. ` : `1 ${grande} = ${N(f)} ${petite}. `}${versPetite ? `On passe à une unité plus petite, il en faut davantage : ${N(x)} × ${N(f)} = ${N(v)} ${vers}.` : `On passe à une unité plus grande, il en faut moins : ${N(x)} ÷ ${N(f)} = ${N(v)} ${vers}.`}`,
    indice: aires ? 'Pour les aires, le nombre qui sert à convertir les longueurs est utilisé deux fois (longueur × largeur).' : `Combien de ${petite} dans 1 ${grande} ?`,
  }
}

interface Probleme { c: string; v: number; u: string; e: string; pieges: [number, string][]; indice: string }

function problemeAuHasard(niv: number): Probleme {
  const forme = niv <= 1 ? choix(['ruban', 'drapeau', 'tours']) : niv === 2 ? choix(['hectares', 'panneau', 'mixte', 'mosaique']) : choix(['dalles', 'ble', 'blocs'])
  switch (forme) {
    case 'ruban': {
      const c = choix([35, 40, 45, 55, 60, 75])
      return {
        c: `Un cerf-volant a la forme d'un losange de ${c} cm de côté. On colle un ruban sur tout son tour. Quelle longueur de ruban faut-il, en mètres ?`,
        v: (4 * c) / 100, u: 'm',
        e: `Un losange a quatre côtés de même longueur : 4 × ${c} = ${4 * c} cm. Or 1 m = 100 cm : ${4 * c} ÷ 100 = ${N((4 * c) / 100)} m.`,
        pieges: [[4 * c, 'unite'], [(4 * c) / 10, 'unite'], [c / 100, 'calcul']],
        indice: 'Calcule d\'abord le périmètre en centimètres, puis convertis en mètres.',
      }
    }
    case 'drapeau': {
      const L = alea(2, 4), l = choix([50, 60, 80, 120, 150])
      return {
        c: `Un drapeau rectangulaire mesure ${L} m de long et ${l} cm de large. Quelle est son aire, en m² ?`,
        v: (L * l) / 100, u: 'm²',
        e: `Avant de multiplier, on met les deux longueurs dans la même unité : ${l} cm = ${N(l / 100)} m. Aire : ${L} × ${N(l / 100)} = ${N((L * l) / 100)} m².`,
        pieges: [[L * l, 'unite'], [(L * l) / 10000, E('conversion-aire')]],
        indice: 'Les deux dimensions ne sont pas dans la même unité : convertis la largeur en mètres.',
      }
    }
    case 'tours': {
      const L = choix([90, 100, 105, 110, 120]), l = choix([45, 50, 60, 68, 70, 75]), t = alea(2, 5)
      const p = 2 * (L + l)
      return {
        c: `Un terrain de foot rectangulaire mesure ${L} m sur ${l} m. Pour t'échauffer, tu en fais ${t} fois le tour. Quelle distance parcours-tu, en kilomètres ?`,
        v: (p * t) / 1000, u: 'km',
        e: `Un tour : 2 × (${L} + ${l}) = ${p} m. En ${t} tours : ${t} × ${p} = ${N(p * t)} m. Or 1 km = 1 000 m : ${N(p * t)} ÷ 1 000 = ${N((p * t) / 1000)} km.`,
        pieges: [[p * t, 'unite'], [(L * l * t) / 1000, E('perimetre')], [((L + l) * t) / 1000, E('deux-cotes')], [p / 1000, 'lecture']],
        indice: 'Un tour de terrain, c\'est son périmètre. Pense à convertir les mètres en kilomètres à la fin.',
      }
    }
    case 'hectares': {
      const L = choix([90, 100, 105, 110, 120]), l = choix([45, 50, 60, 68, 70, 75])
      return {
        c: `Un terrain de foot rectangulaire mesure ${L} m sur ${l} m. Quelle est son aire, en hectares ? (1 ha = 10 000 m²)`,
        v: (L * l) / 10000, u: 'ha',
        e: `Aire : ${L} × ${l} = ${N(L * l)} m². Or 1 ha = 10 000 m² : ${N(L * l)} ÷ 10 000 = ${N((L * l) / 10000)} ha.`,
        pieges: [[L * l, 'unite'], [(L * l) / 100, E('conversion-aire')], [(L * l) / 1000, E('conversion-aire')]],
        indice: 'Calcule l\'aire en m², puis cherche combien de fois 10 000 m² elle contient.',
      }
    }
    case 'panneau': {
      const B = choix([120, 150, 160, 180, 200, 250]), H = choix([50, 60, 80, 90, 110, 120])
      return {
        c: `Un panneau solaire a la forme d'un parallélogramme de base ${B} cm et de hauteur ${H} cm. Quelle est son aire, en m² ?`,
        v: (B * H) / 10000, u: 'm²',
        e: `Aire : ${B} × ${H} = ${N(B * H)} cm². Or 1 m² = 100 × 100 = 10 000 cm² : ${N(B * H)} ÷ 10 000 = ${N((B * H) / 10000)} m². (On peut aussi convertir d'abord : ${N(B / 100)} m × ${N(H / 100)} m.)`,
        pieges: [[B * H, 'unite'], [(B * H) / 100, E('conversion-aire')], [(B * H) / 1000, E('conversion-aire')]],
        indice: 'Convertis les deux longueurs en mètres avant de multiplier, ou bien convertis l\'aire : 1 m² = 10 000 cm².',
      }
    }
    case 'mixte': {
      const b = choix([0.8, 1.2, 1.5, 1.6, 2.4]), h = choix([25, 30, 45, 50, 60])
      return {
        c: `Un parallélogramme a une base de ${N(b)} m et une hauteur de ${h} cm. Quelle est son aire, en cm² ?`,
        v: arrondi(b * 100 * h, 2), u: 'cm²',
        e: `On met d'abord les longueurs dans la même unité : ${N(b)} m = ${N(b * 100)} cm. Aire = base × hauteur = ${N(b * 100)} × ${h} = ${N(b * 100 * h)} cm².`,
        pieges: [[arrondi(b * h, 2), 'unite'], [arrondi(b * 10 * h, 2), 'unite'], [arrondi((b * 100 * h) / 2, 2), E('moitie')]],
        indice: 'Les deux longueurs doivent être dans la même unité avant de multiplier.',
      }
    }
    case 'mosaique': {
      const c = choix([120, 150, 180, 250, 300, 350])
      return {
        c: `Une mosaïque romaine carrée mesure ${c} cm de côté. Quelle est son aire, en m² ?`,
        v: arrondi((c * c) / 10000, 4), u: 'm²',
        e: `${c} cm = ${N(c / 100)} m. Un carré est un rectangle dont les côtés sont égaux : aire = ${N(c / 100)} × ${N(c / 100)} = ${N((c * c) / 10000)} m². (Ou bien : ${c} × ${c} = ${N(c * c)} cm², et 1 m² = 10 000 cm².)`,
        pieges: [[c * c, 'unite'], [(c * c) / 100, E('conversion-aire')], [(4 * c) / 100, E('perimetre')]],
        indice: 'Convertis le côté en mètres avant de calculer l\'aire.',
      }
    }
    case 'dalles': {
      const L = alea(3, 8), l = alea(2, 5), c = choix([10, 20, 25, 50])
      const n = L * l * (100 / c) ** 2
      return {
        c: `Sur la base de Titan, le sol d'un hangar rectangulaire de ${L} m sur ${l} m est recouvert de dalles carrées de ${c} cm de côté. Combien de dalles a-t-il fallu ?`,
        v: n, u: 'dalles',
        e: `Aire du sol : ${L} × ${l} = ${L * l} m², soit ${L * l} × 10 000 = ${N(L * l * 10000)} cm². Aire d'une dalle : ${c} × ${c} = ${N(c * c)} cm². Nombre de dalles : ${N(L * l * 10000)} ÷ ${N(c * c)} = ${N(n)}.`,
        pieges: [[(L * l * 100) / (c * c), E('conversion-aire')], [(L * l * 100) / c, E('conversion-aire')]],
        indice: 'Mets l\'aire du sol et l\'aire d\'une dalle dans la même unité (en cm², par exemple), puis divise.',
      }
    }
    case 'ble': {
      const [B, H] = choix<[number, number]>([[250, 120], [200, 150], [400, 125], [500, 90], [300, 150], [250, 200], [400, 200]]), r = alea(6, 8)
      const ha = (B * H) / 10000
      return {
        c: `Un champ de blé a la forme d'un parallélogramme de base ${B} m et de hauteur ${H} m. On y récolte ${r} tonnes de blé par hectare. Combien de tonnes de blé récolte-t-on dans ce champ ? (1 ha = 10 000 m²)`,
        v: arrondi(ha * r, 2), u: 'tonnes',
        e: `Aire du champ : ${B} × ${H} = ${N(B * H)} m², soit ${N(B * H)} ÷ 10 000 = ${N(ha)} ha. Récolte : ${N(ha)} × ${r} = ${N(ha * r)} tonnes.`,
        pieges: [[ha, 'lecture'], [arrondi((B * H * r) / 100, 2), E('conversion-aire')], [arrondi((B * H * r) / 1000, 2), E('conversion-aire')], [B * H * r, 'unite']],
        indice: 'Trois étapes : l\'aire en m², puis en hectares, puis la récolte.',
      }
    }
    default: {
      // n1 ≥ n2 : la longueur n'est jamais plus petite que la largeur.
      const c = choix([25, 50]), n1 = choix([12, 16, 20, 24, 32]), n2 = choix([8, 12, 16, 20].filter((k) => k < n1))
      const L = (n1 * c) / 100, l = (n2 * c) / 100
      return {
        c: `Dans un jeu de construction, chaque bloc vu de dessus est un carré de ${c} cm de côté. Tu poses une plateforme rectangulaire de ${n1} blocs sur ${n2} blocs. Quelle est son aire, en m² ?`,
        v: arrondi(L * l, 4), u: 'm²',
        e: `Longueur : ${n1} × ${c} = ${N(n1 * c)} cm = ${N(L)} m. Largeur : ${n2} × ${c} = ${N(n2 * c)} cm = ${N(l)} m. Aire : ${N(L)} × ${N(l)} = ${N(L * l)} m².`,
        pieges: [[n1 * n2, 'modele'], [(n1 * c * n2 * c) / 100, E('conversion-aire')], [n1 * c * n2 * c, 'unite'], [2 * (L + l), E('perimetre')]],
        indice: 'Calcule d\'abord la longueur et la largeur de la plateforme en mètres.',
      }
    }
  }
}

const probleme: Generateur = (niv) => {
  const p = problemeAuHasard(niv)
  return {
    gen: 'probleme', obj: O(8), kind: 'nombre', unite: p.u,
    consigne: p.c,
    attendu: `${N(p.v)} ${p.u}`,
    verifier: numerique(p.v, (r) => p.pieges.find(([x]) => egal(r, x))?.[1]),
    explication: p.e,
    indice: p.indice,
  }
}

// ───────────────────────── Automatismes ─────────────────────────

const POLYGONES: Record<number, string> = { 3: 'un triangle', 4: 'un quadrilatère', 5: 'un pentagone', 6: 'un hexagone' }
const NOMS_POLYGONES = [3, 4, 5, 6].map((n) => POLYGONES[n])

/** Un polygone quelconque à n côtés, sans angle presque plat (pour que les côtés se comptent sans hésiter). */
function polygoneAuHasard(n: number, creux: boolean): Pt[] {
  for (;;) {
    const depart = alea(0, 359)
    const P = Array.from({ length: n }, (_, i): Pt => {
      const p = polaire(alea(creux ? 16 : 26, 38) / 10, depart + (360 / n) * i + alea(-12, 12))
      return [p[0] * 1.5, p[1]]
    })
    const net = P.every((p, i) => {
      const a = sub(p, P[(i + n - 1) % n]), b = sub(P[(i + 1) % n], p)
      return Math.abs(croix(a, b)) / (norme(a) * norme(b)) > 0.5 && norme(b) > 1.2
    })
    if (net) return P
  }
}

const polygones: Generateur = (niv) => {
  const base = { gen: 'polygones', obj: O('a1') }
  const forme = niv <= 1 ? choix(['nommer', 'nommer', 'compter']) : niv === 2 ? choix(['nommer', 'morceau', 'compter']) : choix(['morceau', 'morceau', 'grille'])
  if (forme === 'compter') {
    const n = alea(3, 6), quoi = pile() ? 'côtés' : 'sommets'
    return {
      ...base, kind: 'nombre',
      consigne: `Combien de ${quoi} a ${POLYGONES[n]} ?`,
      attendu: `${n}`,
      verifier: numerique(n, () => E('polygone')),
      explication: `Un${POLYGONES[n].slice(2)} a ${n} côtés et ${n} sommets : un polygone a toujours autant de sommets que de côtés.`,
    }
  }
  if (forme === 'nommer') {
    const n = alea(3, 6)
    const P = polygoneAuHasard(n, niv >= 2)
    return {
      ...base, kind: 'qcm',
      consigne: 'Quel est le nom de ce polygone ?',
      figure: dessin(P, (T) => [plein(P.map(T))]),
      choix: NOMS_POLYGONES,
      attendu: POLYGONES[n],
      verifier: qcm(POLYGONES[n], E('polygone')),
      explication: `Ce polygone a ${n} côtés : c'est ${POLYGONES[n]}.`,
      indice: 'Compte les côtés en posant ton doigt sur chacun.',
    }
  }
  if (forme === 'grille') {
    // Un trapèze ou un parallélogramme sur quadrillage : le nom le plus précis.
    const trapeze = pile()
    const b = alea(4, 6), d = alea(1, 2), h = alea(2, 3)
    const P: Pt[] = trapeze ? [[0, 0], [b + 2, 0], [b + 2 - choix([1, 3]), h], [d, h]] : [[0, 0], [b, 0], [b + d, h], [d, h]]
    const { Q, vue } = surGrille(pile() ? P : P.map((p) => [-p[0], p[1]]))
    const bonne = trapeze ? 'un trapèze' : 'un parallélogramme'
    return {
      ...base, kind: 'qcm',
      consigne: 'Quel est le nom le plus précis de ce quadrilatère ? Sers-toi du quadrillage.',
      figure: { type: 'geo', vue, grille: true, elements: [plein(Q)] },
      choix: trapeze ? ['un trapèze', 'un parallélogramme', 'un rectangle', 'un losange'] : ['un parallélogramme', 'un rectangle', 'un losange', 'un carré'],
      attendu: bonne,
      verifier: qcm(bonne, trapeze ? E('deux-paires') : 'vocabulaire'),
      explication: trapeze
        ? 'Les deux côtés horizontaux sont parallèles, mais pas les deux autres : il y a une seule paire de côtés parallèles. C\'est un trapèze, pas un parallélogramme.'
        : 'Les côtés opposés sont parallèles deux à deux : c\'est un parallélogramme. Il n\'a pas d\'angle droit (pas un rectangle) et ses côtés n\'ont pas tous la même longueur (pas un losange).',
      indice: 'Combien de paires de côtés parallèles vois-tu ?',
    }
  }
  // Un rectangle découpé en deux morceaux par un trait droit : le morceau coloré.
  const W = 9, H = 5
  const coupe = choix(['coin', 'coin', 'travers'])
  const a = alea(3, 6), b = alea(2, 3)
  const [morceau, reste]: Pt[][] = coupe === 'coin'
    ? [[[a, H], [W, H], [W, b]], [[0, 0], [W, 0], [W, b], [a, H], [0, H]]]
    : [[[0, 0], [a, 0], [a + choix([-2, 2]), H], [0, H]], []]
  if (coupe === 'travers') reste.push(morceau[1], [W, 0], [W, H], morceau[2])
  const colore = pile() ? morceau : reste
  const n = colore.length
  const miroir = pile()
  const M = (P: Pt[]) => P.map((p): Pt => (miroir ? [W - p[0], p[1]] : p))
  return {
    ...base, kind: 'qcm',
    consigne: 'Un rectangle a été découpé en deux morceaux d\'un coup de ciseaux bien droit. Quel est le nom du morceau coloré en orange ?',
    figure: dessin([[0, 0], [W, 0], [W, H], [0, H]], (T) => [
      { t: 'polygone', pts: M(colore === morceau ? reste : morceau).map(T), couleur: 'gris' },
      plein(M(colore).map(T), 'orange'),
    ]),
    choix: NOMS_POLYGONES,
    attendu: POLYGONES[n],
    verifier: qcm(POLYGONES[n], E('polygone')),
    explication: `Le morceau orange a ${n} côtés : c'est ${POLYGONES[n]}.${n === 4 ? ' C\'est même un trapèze : ses deux côtés qui viennent des bords opposés du rectangle sont parallèles.' : ''}`,
    indice: 'Compte les côtés du morceau orange, y compris le trait de ciseaux.',
  }
}

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  definition, quadrillage, longueurs, toujours, 'quatrieme-sommet': quatrieme, compas, reconnaitre, centre: centreSommet, justifier,
  codage, particuliers, nature, mesures, aire, 'aire-composee': aireComposee, convertir, probleme, polygones,
}

/** Pour chaque objectif, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['definition', 'quadrillage'],
  [O(2)]: ['quatrieme-sommet', 'compas'],
  [O(3)]: ['longueurs', 'toujours'],
  [O(4)]: ['reconnaitre', 'centre', 'justifier'],
  [O(5)]: ['codage', 'toujours', 'particuliers'],
  [O(6)]: ['nature', 'mesures', 'justifier'],
  [O(7)]: ['aire', 'aire-composee'],
  [O(8)]: ['convertir', 'probleme'],
  [O('a1')]: ['polygones'],
  [O('a2')]: ['codage'],
}

export const AUTOMATISMES = [O('a1'), O('a2')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les dix questions du test de départ : une ou deux par grande idée du chapitre. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O(1), 1, 'definition'), questionPour(O(1), 1, 'quadrillage'), questionPour(O(3), 1, 'longueurs'), questionPour(O(3), 2, 'longueurs'),
    questionPour(O(2), 1, 'quatrieme-sommet'), questionPour(O(4), 1, 'reconnaitre'), questionPour(O(5), 1, 'codage'), questionPour(O(6), 1, 'nature'),
    questionPour(O(7), 1, 'aire'), questionPour(O(8), 2, 'convertir'),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'Définir un parallélogramme',
  [O(2)]: 'Construire un parallélogramme',
  [O(3)]: 'Côtés opposés et diagonales',
  [O(4)]: 'Prouver que c\'est un parallélogramme',
  [O(5)]: 'Rectangle, losange, carré : définitions',
  [O(6)]: 'Les reconnaître grâce aux diagonales',
  [O(7)]: 'Aire du parallélogramme, figures complexes',
  [O(8)]: 'Problèmes et conversions d\'unités',
  [O('a1')]: 'Nommer un polygone',
  [O('a2')]: 'Lire le codage d\'une figure',
}
