// Chapitre « Transformations » (le demi-tour, ou symétrie centrale) : les questions, fabriquées au hasard,
// et le diagnostic de chaque erreur. Objectifs officiels : transformations.1 (définir) et transformations.2 (propriétés).
// Automatismes : la symétrie axiale sur quadrillage (a1 : placer un symétrique ; a2 : reconnaître la figure symétrique).

import type { Cote, ElementGeo, Figure, Generateur, Pt, Question, Verdict } from '../../../moteur/types'
import { alea, arrondi, choix, egal, fmt, melange, nb, pile } from '../../../moteur/nombres'
import { lireCouple, multi, numerique, qcm } from '../../../moteur/verif'
import { tirer } from '../../outils'

const O = (n: number | string) => `transformations.${n}`

/** Les erreurs que le chapitre sait reconnaître, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  'transformations-axiale': {
    titre: 'Tu as confondu symétrie axiale et symétrie centrale',
    conseil: 'Symétrie axiale : on plie le long d\'une droite. Symétrie centrale : on fait un demi-tour autour d\'un point, et chaque point arrive juste en face, de l\'autre côté du centre.',
  },
  'transformations-milieu': {
    titre: 'Le centre n\'est pas au milieu',
    conseil: 'Le centre est toujours le milieu du segment qui joint un point à son symétrique : les trois points sont alignés, avec la même distance de chaque côté du centre.',
  },
  'transformations-quart': {
    titre: 'Tu as tourné d\'un quart de tour',
    conseil: 'Un demi-tour amène le point juste en face : le point, le centre et le symétrique sont alignés, avec le centre au milieu.',
  },
  'transformations-construction': {
    titre: 'Le symétrique n\'est pas au bon endroit',
    conseil: 'Compte le trajet du point jusqu\'au centre (carreaux sur le côté, puis carreaux vers le haut ou le bas), et refais exactement le même trajet à partir du centre.',
  },
  'transformations-correspondance': {
    titre: 'Tu n\'as pas associé les bons points',
    conseil: 'Chaque point a son image : A va sur A′, B sur B′, C sur C′. Le segment [AB] a donc pour image [A′B′], et pas un autre.',
  },
  'transformations-double': {
    titre: 'Tu as confondu la distance au centre et la distance entre les deux points',
    conseil: 'Le centre O est le milieu de [AA′] : AA′ est le double de OA, et OA est la moitié de AA′. Fais un petit schéma avec les trois points.',
  },
  'transformations-conserve': {
    titre: 'Tu as changé une mesure qui ne change pas',
    conseil: 'Un demi-tour déplace la figure sans la déformer : les longueurs, les angles, le périmètre et l\'aire restent exactement les mêmes.',
  },
  'transformations-sens': {
    titre: 'Tu as fait glisser la figure sans la retourner',
    conseil: 'Après un demi-tour, tout est inversé : ce qui allait vers la droite va vers la gauche, ce qui montait descend.',
  },
  'transformations-parallele': {
    titre: 'L\'image n\'est pas parallèle, ou pas de la même longueur',
    conseil: 'Le symétrique d\'un segment est un segment parallèle et de même longueur : refais le même trajet en carreaux, mais à l\'envers.',
  },
  'transformations-glisse': {
    titre: 'Une figure qui a glissé n\'a pas tourné',
    conseil: 'Regarde dans quel sens est la figure. Si elle est exactement dans le même sens, elle a seulement glissé : ce n\'est ni un pliage ni un demi-tour.',
  },
  'transformations-axe-centre': {
    titre: 'Tu as confondu axe de symétrie et centre de symétrie',
    conseil: 'Axe : la figure se superpose à elle-même quand on la plie. Centre : elle se superpose à elle-même quand on lui fait faire un demi-tour. Tourne ta feuille pour vérifier.',
  },
  'transformations-centre-figure': {
    titre: 'Le test du demi-tour est à refaire',
    conseil: 'Pour savoir si une figure a un centre de symétrie, fais-lui faire un demi-tour (tourne ta feuille tête en bas) : elle doit être exactement comme avant.',
  },
  'transformations-propriete': {
    titre: 'Une propriété du demi-tour à revoir',
    conseil: 'Relis la leçon : le demi-tour conserve les longueurs, les angles, les aires et l\'alignement ; une droite et sa symétrique sont parallèles.',
  },
  'transformations-axe-distance': {
    titre: 'Pas à la même distance de l\'axe',
    conseil: 'Un point et son symétrique sont à la même distance de l\'axe, chacun de son côté : compte les carreaux jusqu\'à l\'axe, puis autant de l\'autre côté.',
  },
  'transformations-axe-oblique': {
    titre: 'Tu n\'as pas traversé l\'axe à angle droit',
    conseil: 'Quand l\'axe est en diagonale, on le traverse en suivant l\'autre diagonale des carreaux, pas en allant tout droit.',
  },
  'transformations-axe': {
    titre: 'Le symétrique par rapport à la droite n\'est pas au bon endroit',
    conseil: 'Imagine que tu plies la feuille le long de l\'axe : le point et son symétrique doivent se toucher.',
  },
}

// ───────────────────────── Petits outils de géométrie sur quadrillage ─────────────────────────

type Vue = [number, number, number, number]
type PointGeo = Extract<ElementGeo, { t: 'point' }>
const VUE: Vue = [0, 0, 12, 8]
const PRIME = '′'

const signe = () => (pile() ? 1 : -1)
const sym = (p: Pt, o: Pt): Pt => [2 * o[0] - p[0], 2 * o[1] - p[1]]
const plus = (p: Pt, d: Pt): Pt => [p[0] + d[0], p[1] + d[1]]
const moins = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]]
const meme = (p: Pt, q: Pt) => egal(p[0], q[0]) && egal(p[1], q[1])
const croise = (u: Pt, v: Pt) => u[0] * v[1] - u[1] * v[0]
const milieu = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
const centreDe = (pts: Pt[]): Pt => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length]
/** Le point est dans la vue, à au moins un carreau du bord. */
const dans = (p: Pt, vue: Vue = VUE) => p[0] >= vue[0] + 1 && p[0] <= vue[2] - 1 && p[1] >= vue[1] + 1 && p[1] <= vue[3] - 1
const carreaux = (n: number) => `${n} carreau${n > 1 ? 'x' : ''}`

/** Un déplacement sur le quadrillage, dit avec des mots : « 3 carreaux vers la droite et 1 carreau vers le bas ». */
function trajet(d: Pt): string {
  const morceaux: string[] = []
  if (d[0] !== 0) morceaux.push(`${carreaux(Math.abs(d[0]))} vers la ${d[0] > 0 ? 'droite' : 'gauche'}`)
  if (d[1] !== 0) morceaux.push(`${carreaux(Math.abs(d[1]))} vers le ${d[1] > 0 ? 'haut' : 'bas'}`)
  return morceaux.join(' et ')
}

/** Le côté où écrire le nom d'un point pour qu'il parte dans la direction d. */
function versCote(d: Pt, defaut: Cote = 'ne'): Cote {
  const v = d[1] > 0.3 ? 'n' : d[1] < -0.3 ? 's' : ''
  const h = d[0] > 0.3 ? 'e' : d[0] < -0.3 ? 'o' : ''
  return ((v + h) || defaut) as Cote
}
/** Où écrire le nom du centre O quand le point A est dans la direction d : à l'écart de la droite (AO). */
const coteCentre = (d: Pt): Cote => (d[1] === 0 ? 'n' : d[0] === 0 ? 'e' : d[0] * d[1] > 0 ? 'se' : 'ne')

/** Tire au hasard jusqu'à obtenir un tirage convenable ; « secours » sert si le hasard s'entête. */
function jusqua<T>(tirage: () => T, bon: (t: T) => boolean, secours: T): T {
  for (let i = 0; i < 400; i++) { const t = tirage(); if (bon(t)) return t }
  return secours
}

/** Vérifie un clic sur le quadrillage et, s'il est faux, cherche l'erreur commise. */
const verifPoint = (solution: Pt, diagnostic: (r: Pt) => string, illisible = 'transformations-construction') => (rep: string): Verdict => {
  const r = lireCouple(rep)
  if (r && meme(r, solution)) return { ok: true }
  return { ok: false, err: r ? diagnostic(r) : illisible }
}

/** Les sommets nommés d'un polygone : chaque nom s'écrit à l'extérieur. */
function sommets(pts: Pt[], noms: string[], couleur: 'cyan' | 'orange'): ElementGeo[] {
  const g = centreDe(pts)
  return pts.map((p, i) => ({ t: 'point', p, nom: noms[i], cote: versCote(moins(p, g)), couleur }))
}

const NOMS_TRIANGLES = [['A', 'B', 'C'], ['E', 'F', 'G'], ['R', 'S', 'T'], ['L', 'M', 'N']]

// ───────────────────────── Objectif 1 : construire le symétrique d'un point ─────────────────────────

/** L'erreur commise en cherchant le symétrique de « a » par rapport à « o ». */
const diagnosticSymetrique = (a: Pt, o: Pt) => (r: Pt): string => {
  const d = moins(a, o), e = moins(r, o)
  if (d[0] !== 0 && d[1] !== 0 && (meme(e, [-d[0], d[1]]) || meme(e, [d[0], -d[1]]))) return 'transformations-axiale'
  if (meme(e, [-d[1], d[0]]) || meme(e, [d[1], -d[0]])) return 'transformations-quart'
  if (croise(d, e) === 0) return 'transformations-milieu'
  return 'transformations-construction'
}

const symPoint: Generateur = (niv) => {
  const o: Pt = [alea(5, 7), 4]
  const centre: PointGeo = { t: 'point', p: o, nom: 'O', couleur: 'jaune', croix: true }
  const indice = 'Compte les carreaux pour aller du point jusqu\'à O, puis continue du même trajet de l\'autre côté de O.'
  if (niv >= 3) {
    // Le symétrique d'un sommet d'un triangle, loin de O et en biais.
    const s = signe()
    const t = jusqua(
      () => ({ v: [0, 1, 2].map((): Pt => [s * alea(1, 4), alea(-3, 3)]), i: alea(0, 2) }),
      ({ v, i }) => Math.abs(croise(moins(v[1], v[0]), moins(v[2], v[0]))) >= 4 && Math.abs(v[i][0]) >= 2 && v[i][1] !== 0,
      { v: [[2 * s, 1], [4 * s, -1], [3 * s, 3]] as Pt[], i: 0 },
    )
    const noms = choix(NOMS_TRIANGLES), nom = noms[t.i], d = t.v[t.i]
    const pts = t.v.map((v) => plus(o, v)), a = pts[t.i]
    return {
      gen: 'sym-point', obj: O(1), kind: 'point',
      consigne: `Clique sur le symétrique du sommet ${nom} par rapport au point O.`,
      figure: { type: 'geo', vue: VUE, grille: true, elements: [{ t: 'polygone', pts, couleur: 'cyan', rempli: true }, ...sommets(pts, noms, 'cyan'), { ...centre, cote: coteCentre(d) }] },
      attendu: `À partir de O : ${trajet([-d[0], -d[1]])}`,
      solution: sym(a, o).join(';'),
      verifier: verifPoint(sym(a, o), diagnosticSymetrique(a, o)),
      explication: `Pour aller de ${nom} à O, on fait ${trajet([-d[0], -d[1]])}. On refait exactement le même trajet à partir de O et on arrive sur ${nom}${PRIME} : ainsi, O est le milieu de [${nom}${nom}${PRIME}].`,
      indice,
    }
  }
  const d: Pt = niv <= 1 ? (pile() ? [signe() * alea(1, 4), 0] : [0, signe() * alea(1, 3)]) : [signe() * alea(1, 4), signe() * alea(1, 3)]
  const a = plus(o, d)
  return {
    gen: 'sym-point', obj: O(1), kind: 'point',
    consigne: 'Clique sur le symétrique du point A par rapport au point O.',
    figure: { type: 'geo', vue: VUE, grille: true, elements: [{ t: 'point', p: a, nom: 'A', cote: versCote(d), couleur: 'cyan' }, { ...centre, cote: coteCentre(d) }] },
    attendu: `À partir de O : ${trajet([-d[0], -d[1]])}`,
    solution: sym(a, o).join(';'),
    verifier: verifPoint(sym(a, o), diagnosticSymetrique(a, o)),
    explication: `Pour aller de A à O, on fait ${trajet([-d[0], -d[1]])}. On refait exactement le même trajet à partir de O et on arrive sur A${PRIME} : ainsi, O est le milieu de [AA${PRIME}].`,
    indice,
  }
}

// ───────────────────────── Objectif 1 : retrouver le centre ─────────────────────────

const symCentre: Generateur = (niv) => {
  if (niv >= 3) {
    // Un triangle et son symétrique : le centre est le milieu de [AA′], pas d'un segment pris au hasard.
    const vue: Vue = [0, 0, 14, 9]
    const o: Pt = [alea(6, 8), alea(4, 5)], s = signe()
    const v = jusqua(
      () => [0, 1, 2].map((): Pt => [s * alea(1, 5), alea(-3, 3)]),
      (t) => Math.abs(croise(moins(t[1], t[0]), moins(t[2], t[0]))) >= 6,
      [[s, -2], [4 * s, 0], [2 * s, 3]] as Pt[],
    )
    const noms = choix(NOMS_TRIANGLES), images = noms.map((n) => n + PRIME)
    const bleu = v.map((p) => plus(o, p)), orange = bleu.map((p) => sym(p, o))
    const [A, B, C] = noms
    const d: Pt = [-2 * v[0][0], -2 * v[0][1]]
    return {
      gen: 'sym-centre', obj: O(1), kind: 'point',
      consigne: `Le triangle orange ${images.join('')} est le symétrique du triangle bleu ${noms.join('')} par rapport à un point O qui a été effacé. Clique à l'endroit où se trouvait O.`,
      figure: {
        type: 'geo', vue, grille: true,
        elements: [
          { t: 'polygone', pts: bleu, couleur: 'cyan', rempli: true }, ...sommets(bleu, noms, 'cyan'),
          { t: 'polygone', pts: orange, couleur: 'orange', rempli: true }, ...sommets(orange, images, 'orange'),
        ],
      },
      attendu: `Le milieu du segment [${A}${A}${PRIME}]`,
      solution: o.join(';'),
      verifier: verifPoint(o, (r) => (bleu.some((p, i) => orange.some((q, j) => i !== j && meme(r, milieu(p, q)))) ? 'transformations-correspondance' : 'transformations-milieu'), 'transformations-milieu'),
      explication: `${A}${PRIME} est le symétrique de ${A} : O est donc le milieu de [${A}${A}${PRIME}]. De ${A} à ${A}${PRIME}, on fait ${trajet(d)} ; O est à la moitié du chemin, soit ${trajet([d[0] / 2, d[1] / 2])} à partir de ${A}. On retombe sur le même point avec le milieu de [${B}${B}${PRIME}] ou de [${C}${C}${PRIME}].`,
      indice: `Quel point est l'image de ${A} ? Le centre est au milieu du segment qui les joint.`,
    }
  }
  const o: Pt = [alea(5, 7), 4]
  const h: Pt = niv <= 1 ? (pile() ? [signe() * alea(1, 4), 0] : [0, signe() * alea(1, 3)]) : [signe() * alea(1, 4), signe() * alea(1, 3)]
  const a = plus(o, h), b = sym(a, o)
  return {
    gen: 'sym-centre', obj: O(1), kind: 'point',
    consigne: 'Le point B est le symétrique du point A par rapport à un point O qui a été effacé. Clique à l\'endroit où se trouvait O.',
    figure: {
      type: 'geo', vue: VUE, grille: true,
      elements: [{ t: 'point', p: a, nom: 'A', cote: versCote(h), couleur: 'cyan' }, { t: 'point', p: b, nom: 'B', cote: versCote([-h[0], -h[1]]), couleur: 'cyan' }],
    },
    attendu: 'Le milieu du segment [AB]',
    solution: o.join(';'),
    verifier: verifPoint(o, () => 'transformations-milieu', 'transformations-milieu'),
    explication: `O est le milieu du segment [AB]. Pour aller de A à B, on fait ${trajet([-2 * h[0], -2 * h[1]])} : on s'arrête à la moitié du chemin, soit ${trajet([-h[0], -h[1]])} à partir de A.`,
    indice: 'Le centre d\'une symétrie est toujours au milieu, entre un point et son symétrique.',
  }
}

// ───────────────────────── Objectif 1 : la définition, avec des longueurs ─────────────────────────

/** Trois points alignés A, O, B (O au milieu), avec la longueur connue écrite sur la figure. */
function figureAlignes(nomA: string, nomO: string, nomB: string, sur: 'moitie' | 'tout', txt: string): Figure {
  const aGauche = pile()
  const a: Pt = [aGauche ? 1 : 9, 1.6], o: Pt = [5, 1.6], b: Pt = [aGauche ? 9 : 1, 1.6]
  const elements: ElementGeo[] = [{ t: 'segment', a: [1, 1.6], b: [9, 1.6] }]
  if (sur === 'moitie') elements.push({ t: 'segment', a: aGauche ? a : o, b: aGauche ? o : a, couleur: 'cyan', etiquette: txt })
  else elements.push({ t: 'segment', a: [1, 0.7], b: [9, 0.7], couleur: 'gris', tirets: true, etiquette: txt })
  elements.push(
    { t: 'point', p: a, nom: nomA, cote: 'n', couleur: 'cyan' },
    { t: 'point', p: b, nom: nomB, cote: 'n', couleur: 'cyan' },
    { t: 'point', p: o, nom: nomO, cote: 'n', couleur: 'jaune', croix: true },
  )
  return { type: 'geo', vue: [0, 0, 10, 2.8], elements }
}

const TRIOS = [['A', 'B', 'O'], ['M', 'N', 'O'], ['E', 'F', 'I'], ['R', 'S', 'K'], ['C', 'D', 'J']]

const symMesure: Generateur = (niv) => {
  const base = { gen: 'sym-mesure', obj: O(1), kind: 'nombre' as const }
  if (niv >= 3) {
    const p = choix([
      () => {
        const m = 2 * alea(15, 39) + 1
        return {
          c: `Sur la station Kepler, les sas S et S${PRIME} sont symétriques par rapport au centre O de la station. Un robot va en ligne droite de S à S${PRIME} en passant par O : il parcourt ${m} m. À quelle distance du centre O se trouve le sas S ?`,
          v: m / 2, u: 'm', autre: [m, 2 * m],
          e: `O est le milieu du segment [SS${PRIME}] : OS = ${m} ÷ 2 = ${fmt(m / 2)} m.`,
        }
      },
      () => {
        const x = alea(12, 28) + 0.5
        return {
          c: `Sur une maquette de Saturne, deux points P et P${PRIME} du bord des anneaux sont symétriques par rapport au centre C de la planète. Le point P est à ${fmt(x)} cm de C. Quelle est la distance PP${PRIME} ?`,
          v: 2 * x, u: 'cm', autre: [x, x / 2],
          e: `C est le milieu de [PP${PRIME}] : CP${PRIME} = CP = ${fmt(x)} cm, donc PP${PRIME} = 2 × ${fmt(x)} = ${fmt(2 * x)} cm.`,
        }
      },
      () => ({
        c: `Le bord extérieur des grands anneaux de Saturne est à environ ${nb(137000)} km du centre de la planète. Deux points P et P${PRIME} de ce bord sont symétriques par rapport au centre. Quelle distance les sépare ?`,
        v: 274000, u: 'km', autre: [137000, 68500],
        e: `Le centre de Saturne est le milieu de [PP${PRIME}] : la distance est 2 × ${nb(137000)} = ${nb(274000)} km, soit plus de vingt fois le diamètre de la Terre.`,
      }),
      () => {
        const a = alea(3, 9) / 2 + (pile() ? 0 : 0.2)
        return {
          c: `Le point M${PRIME} est le symétrique du point M par rapport au point O, et OM = ${fmt(a)} cm. Le point N est le symétrique du point O par rapport au point M${PRIME}. Combien mesure le segment [MN] ?`,
          v: arrondi(3 * a), u: 'cm', autre: [] as number[],
          e: `Les points M, O, M${PRIME} et N sont alignés dans cet ordre. O est le milieu de [MM${PRIME}], donc OM${PRIME} = ${fmt(a)} cm. M${PRIME} est le milieu de [ON], donc M${PRIME}N = ${fmt(a)} cm. Ainsi MN = 3 × ${fmt(a)} = ${fmt(3 * a)} cm.`,
        }
      },
      () => {
        const m = choix([1.5, 1.7, 1.8, 1.9, 2.1, 2.3])
        return {
          c: `Une hélice d'avion a deux pales symétriques par rapport à son centre O. D'un bout à l'autre, l'hélice mesure ${fmt(m)} m. Quelle est la longueur d'une pale, du centre O jusqu'à son extrémité ?`,
          v: arrondi(m / 2), u: 'm', autre: [m, 2 * m],
          e: `O est le milieu du segment qui joint les deux extrémités : une pale mesure ${fmt(m)} ÷ 2 = ${fmt(m / 2)} m.`,
        }
      },
      () => {
        const x = alea(22, 37) + 0.5
        return {
          c: `Avant la joute, deux chevaliers se placent en A et A${PRIME}, deux points symétriques par rapport au centre O de la lice. Chacun est à ${fmt(x)} m de O. Quelle distance sépare les deux chevaliers ?`,
          v: 2 * x, u: 'm', autre: [x, x / 2],
          e: `O est le milieu de [AA${PRIME}] : AA${PRIME} = 2 × ${fmt(x)} = ${fmt(2 * x)} m.`,
        }
      },
    ])()
    return {
      ...base,
      consigne: p.c, unite: p.u,
      attendu: `${nb(p.v)} ${p.u}`,
      verifier: numerique(p.v, (r) => (p.autre.some((x) => egal(r, x)) ? 'transformations-double' : undefined)),
      explication: p.e,
      indice: 'Fais un schéma : place les points sur une même droite, le centre de la symétrie au milieu.',
    }
  }
  const [A, B, I] = choix(TRIOS)
  const debut = `Le point ${B} est le symétrique du point ${A} par rapport au point ${I}.`
  const forme = niv <= 1 ? alea(1, 3) : alea(2, 3)
  const n = niv <= 1 ? alea(2, 9) : pile() ? alea(2, 9) + 0.5 : jusqua(() => alea(12, 68) / 10, (x) => !Number.isInteger(x), 3.7)
  const total = arrondi(2 * n)
  if (forme === 1)
    return {
      ...base, unite: 'cm',
      consigne: `${debut} On sait que ${I}${A} = ${fmt(n)} cm. Combien mesure le segment [${I}${B}] ?`,
      figure: figureAlignes(A, I, B, 'moitie', `${fmt(n)} cm`),
      attendu: `${fmt(n)} cm`,
      verifier: numerique(n, (r) => (egal(r, total) || egal(r, n / 2) ? 'transformations-double' : undefined)),
      explication: `${I} est le milieu du segment [${A}${B}] : il est à la même distance de ${A} et de ${B}. Donc ${I}${B} = ${I}${A} = ${fmt(n)} cm.`,
      indice: `Que sais-tu du point ${I} sur le segment [${A}${B}] ?`,
    }
  if (forme === 2)
    return {
      ...base, unite: 'cm',
      consigne: `${debut} On sait que ${I}${A} = ${fmt(n)} cm. Combien mesure le segment [${A}${B}] ?`,
      figure: figureAlignes(A, I, B, 'moitie', `${fmt(n)} cm`),
      attendu: `${fmt(total)} cm`,
      verifier: numerique(total, (r) => (egal(r, n) || egal(r, n / 2) ? 'transformations-double' : undefined)),
      explication: `${I} est le milieu du segment [${A}${B}] : ${I}${B} = ${I}${A} = ${fmt(n)} cm. Donc ${A}${B} = 2 × ${fmt(n)} = ${fmt(total)} cm.`,
      indice: `Que sais-tu du point ${I} sur le segment [${A}${B}] ?`,
    }
  return {
    ...base, unite: 'cm',
    consigne: `${debut} On sait que ${A}${B} = ${fmt(total)} cm. Combien mesure le segment [${I}${A}] ?`,
    figure: figureAlignes(A, I, B, 'tout', `${fmt(total)} cm`),
    attendu: `${fmt(n)} cm`,
    verifier: numerique(n, (r) => (egal(r, total) || egal(r, 2 * total) ? 'transformations-double' : undefined)),
    explication: `${I} est le milieu du segment [${A}${B}] : ${I}${A} est la moitié de ${A}${B}. Donc ${I}${A} = ${fmt(total)} ÷ 2 = ${fmt(n)} cm.`,
    indice: `Que sais-tu du point ${I} sur le segment [${A}${B}] ?`,
  }
}

// ───────────────────────── Une figure et ses trois « cousines » : pliée, retournée, glissée ─────────────────────────

/** Des formes sans aucune symétrie, dessinées dans un quart du quadrillage (à 1 carreau au moins du centre). */
const FORMES: Pt[][] = [
  [[1, 1], [4, 1], [1, 3]],
  [[1, 1], [4, 1], [4, 2], [2, 2], [2, 3], [1, 3]],
  [[1, 1], [4, 1], [2, 3], [1, 3]],
  [[1, 1], [5, 2], [2, 3]],
  [[1, 1], [3, 1], [3, 2], [5, 2], [5, 3], [1, 3]],
]
const CENTRE: Pt = [6, 4]

/**
 * Une figure bleue dans un quart du quadrillage et, dans les trois autres quarts, ce qu'elle devient :
 * V = pliage le long de la droite verticale passant par O, H = pliage le long de la droite horizontale,
 * C = demi-tour autour de O. « glisse » donne la figure simplement glissée à la place de V, H ou C.
 */
function scene() {
  const forme = choix(FORMES), sx = signe(), sy = signe()
  const bleu = forme.map(([x, y]): Pt => [6 + sx * x, 4 + sy * y])
  const xs = bleu.map((p) => p[0]), ys = bleu.map((p) => p[1])
  const tx = 12 - Math.min(...xs) - Math.max(...xs), ty = 8 - Math.min(...ys) - Math.max(...ys)
  return {
    bleu,
    V: bleu.map(([x, y]): Pt => [12 - x, y]),
    H: bleu.map(([x, y]): Pt => [x, 8 - y]),
    C: bleu.map(([x, y]): Pt => [12 - x, 8 - y]),
    glisse: {
      V: bleu.map(([x, y]): Pt => [x + tx, y]),
      H: bleu.map(([x, y]): Pt => [x, y + ty]),
      C: bleu.map(([x, y]): Pt => [x + tx, y + ty]),
    },
  }
}
type Place = 'V' | 'H' | 'C'

const polygone = (pts: Pt[], couleur: 'cyan' | 'orange'): ElementGeo => ({ t: 'polygone', pts, couleur, rempli: true })
/** Le nom d'une figure, écrit juste au-dessus ou au-dessous d'elle, du côté du bord. */
function nomFigure(pts: Pt[], txt: string): ElementGeo {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
  const enHaut = Math.max(...ys) > 4
  return { t: 'texte', p: [(Math.min(...xs) + Math.max(...xs)) / 2, enHaut ? Math.max(...ys) + 0.55 : Math.min(...ys) - 0.55], txt, couleur: 'orange' }
}
const pointO: ElementGeo = { t: 'point', p: CENTRE, nom: 'O', cote: 'ne', couleur: 'jaune', croix: true }
const axe = (vertical: boolean): ElementGeo => (vertical ? { t: 'droite', a: [6, 0.4], b: [6, 7.6], nom: '(d)' } : { t: 'droite', a: [0.4, 4], b: [11.6, 4], nom: '(d)' })

const symReconnaitre: Generateur = (niv) => {
  const base = { gen: 'sym-reconnaitre', obj: O(1), kind: 'qcm' as const }
  if (niv <= 1) {
    // Quatre points candidats : le bon, deux symétriques par rapport à une droite, un point aligné mais mal placé.
    const o: Pt = [alea(5, 7), 4]
    const t = jusqua(
      () => {
        const d: Pt = [signe() * alea(1, 3), signe() * alea(1, 2)]
        const loin: Pt[] = [[-2 * d[0], -2 * d[1]]]
        if (d[0] % 2 === 0 && d[1] % 2 === 0) loin.push([-d[0] / 2, -d[1] / 2])
        return { d, faux: loin.filter((c) => dans(plus(o, c))) }
      },
      (x) => x.faux.length > 0,
      { d: [1, 1] as Pt, faux: [[-2, -2]] as Pt[] },
    )
    const d = t.d
    const noms = melange(['M', 'N', 'P', 'R'])
    const places: Pt[] = [[-d[0], -d[1]], [-d[0], d[1]], [d[0], -d[1]], choix(t.faux)]
    const point = (n: string) => `Le point ${n}`
    return {
      ...base,
      consigne: 'Quel point est le symétrique du point A par rapport au point O ?',
      figure: {
        type: 'geo', vue: VUE, grille: true,
        elements: [
          { t: 'point', p: plus(o, d), nom: 'A', cote: versCote(d), couleur: 'cyan' },
          { t: 'point', p: o, nom: 'O', cote: coteCentre(d), couleur: 'jaune', croix: true },
          ...places.map((p, i): ElementGeo => ({ t: 'point', p: plus(o, p), nom: noms[i], cote: versCote(p), couleur: 'orange' })),
        ],
      },
      choix: [...noms].sort().map(point),
      attendu: point(noms[0]),
      verifier: qcm(point(noms[0]), 'transformations-construction', { [point(noms[1])]: 'transformations-axiale', [point(noms[2])]: 'transformations-axiale', [point(noms[3])]: 'transformations-milieu' }),
      explication: `Le symétrique de A est juste en face de A, de l'autre côté de O et à la même distance. De A à O, on fait ${trajet([-d[0], -d[1]])} ; on refait ce trajet à partir de O et on arrive sur ${noms[0]}. Les points ${noms[1]} et ${noms[2]} seraient obtenus en pliant la feuille le long d'une droite passant par O (symétrie axiale). Le point ${noms[3]} est bien aligné avec A et O, mais pas à la bonne distance de O.`,
      indice: 'Le point cherché est aligné avec A et O, et O est au milieu.',
    }
  }
  const s = scene()
  if (niv === 2) {
    // Trois figures orange : une seule est le symétrique par rapport à O.
    const ordre = melange<Place>(['V', 'H', 'C'])
    const nom = (p: Place) => `Figure ${ordre.indexOf(p) + 1}`
    return {
      ...base,
      consigne: 'Quelle figure orange est le symétrique de la figure bleue par rapport au point O ?',
      figure: { type: 'geo', vue: VUE, grille: true, elements: [polygone(s.bleu, 'cyan'), ...ordre.flatMap((p) => [polygone(s[p], 'orange'), nomFigure(s[p], nom(p))]), pointO] },
      choix: ['Figure 1', 'Figure 2', 'Figure 3'],
      attendu: nom('C'),
      verifier: qcm(nom('C'), 'transformations-axiale'),
      explication: `La ${nom('C').toLowerCase()} est la figure bleue « tête en bas » : chaque sommet a fait un demi-tour autour de O et se retrouve juste en face, à la même distance. Les deux autres sont retournées comme dans un miroir : on les obtient en pliant le long d'une droite (symétrie axiale), pas en tournant autour de O.`,
      indice: 'Imagine que tu fais tourner la feuille d\'un demi-tour autour de O : où arrive la figure bleue, et dans quel sens ?',
    }
  }
  // Niveau 3 : une seule figure orange. Pliage le long de (d), demi-tour autour de O, ou simple glissement ?
  const vertical = pile()
  const cas = choix(['centrale', 'axiale', 'glisse'] as const)
  const miroir: Place = vertical ? 'V' : 'H'
  const place: Place = cas === 'centrale' ? 'C' : cas === 'axiale' ? miroir : pile() ? 'C' : miroir
  const orange = cas === 'glisse' ? s.glisse[place] : s[place]
  const C1 = 'La symétrie centrale de centre O', C2 = 'La symétrie axiale d\'axe (d)', C3 = 'Ni l\'une ni l\'autre'
  const echange = vertical ? 'la gauche et la droite sont échangées, mais pas le haut et le bas' : 'le haut et le bas sont échangés, mais pas la gauche et la droite'
  return {
    ...base,
    consigne: 'Quelle transformation fait passer de la figure bleue à la figure orange ?',
    figure: { type: 'geo', vue: VUE, grille: true, elements: [axe(vertical), polygone(s.bleu, 'cyan'), polygone(orange, 'orange'), pointO] },
    choix: [C1, C2, C3],
    attendu: cas === 'centrale' ? C1 : cas === 'axiale' ? C2 : C3,
    verifier: qcm(cas === 'centrale' ? C1 : cas === 'axiale' ? C2 : C3, cas === 'glisse' ? 'transformations-glisse' : 'transformations-axiale', cas === 'glisse' ? {} : { [C3]: 'transformations-glisse' }),
    explication:
      cas === 'centrale' ? 'La figure orange est la figure bleue « tête en bas » : la gauche et la droite sont échangées, le haut et le bas aussi. Chaque sommet est aligné avec O et son image, à la même distance de O : c\'est un demi-tour autour de O.'
      : cas === 'axiale' ? `Si on plie la feuille le long de (d), les deux figures se superposent : ${echange}. Chaque sommet est en face de son image, à la même distance de (d) : c'est une symétrie axiale.`
      : 'La figure orange est exactement dans le même sens que la figure bleue : elle a seulement glissé. Un pliage l\'aurait retournée comme dans un miroir, un demi-tour l\'aurait mise tête en bas.',
    indice: 'Compare le sens des deux figures : retournée comme dans un miroir, tête en bas, ou dans le même sens ?',
  }
}

// ───────────────────────── Objectif 2 : les mesures ne changent pas ─────────────────────────

const propMesure: Generateur = (niv) => {
  const base = { gen: 'prop-mesure', obj: O(2), kind: 'nombre' as const }
  const conserve = (v: number, autres: number[] = []) => numerique(v, (r) => (autres.some((x) => egal(r, x)) ? 'transformations-correspondance' : egal(r, 2 * v) || egal(r, v / 2) ? 'transformations-conserve' : undefined))
  const [A, B, C] = choix(NOMS_TRIANGLES)
  const [A2, B2, C2] = [A + PRIME, B + PRIME, C + PRIME]
  const triangles = `Le triangle ${A2}${B2}${C2} est le symétrique du triangle ${A}${B}${C} par rapport à un point O (${A2} est le symétrique de ${A}, ${B2} celui de ${B} et ${C2} celui de ${C}).`
  if (niv <= 1) {
    const forme = alea(1, 5)
    if (forme === 1) {
      const x = alea(4, 24) / 2
      return {
        ...base, unite: 'cm',
        consigne: `Le segment [${A2}${B2}] est le symétrique du segment [${A}${B}] par rapport à un point O. Le segment [${A}${B}] mesure ${fmt(x)} cm. Combien mesure le segment [${A2}${B2}] ?`,
        attendu: `${fmt(x)} cm`, verifier: conserve(x),
        explication: `Un demi-tour déplace la figure sans la déformer : il conserve les longueurs. Le segment [${A2}${B2}] mesure donc ${fmt(x)} cm, comme [${A}${B}].`,
      }
    }
    if (forme === 2) {
      const a = jusqua(() => alea(20, 160), (x) => x !== 90, 37)
      return {
        ...base, unite: '°',
        consigne: `Un angle mesure ${a}°. On construit son symétrique par rapport à un point O. Combien mesure l'angle obtenu ?`,
        attendu: `${a}°`, verifier: numerique(a, (r) => (egal(r, 180 - a) || egal(r, 2 * a) || egal(r, 360 - a) ? 'transformations-conserve' : undefined)),
        explication: `Un demi-tour conserve les angles : le symétrique d'un angle de ${a}° est un angle de ${a}°. La figure a tourné, mais elle ne s'est pas déformée.`,
      }
    }
    if (forme === 3) {
      const r = alea(3, 17) / 2
      return {
        ...base, unite: 'cm',
        consigne: `Un cercle a pour rayon ${fmt(r)} cm. On construit son symétrique par rapport à un point O. Quel est le rayon du cercle obtenu ?`,
        attendu: `${fmt(r)} cm`, verifier: conserve(r),
        explication: `Le symétrique d'un cercle par rapport à un point est un cercle de même rayon : ${fmt(r)} cm. Seul son centre change de place.`,
      }
    }
    if (forme === 4) {
      const x = alea(12, 30)
      return {
        ...base, unite: 'cm',
        consigne: `Sur le blason d'un chevalier, une épée peinte mesure ${x} cm de long. Le peintre ajoute le symétrique de cette épée par rapport au centre du blason. Combien mesure la deuxième épée ?`,
        attendu: `${x} cm`, verifier: conserve(x),
        explication: `Un demi-tour conserve les longueurs : la deuxième épée est tête en bas, mais elle mesure aussi ${x} cm.`,
      }
    }
    const s = alea(8, 60)
    return {
      ...base, unite: 'cm²',
      consigne: `Une figure a une aire de ${s} cm². On construit son symétrique par rapport à un point O. Quelle est l'aire de la figure obtenue ?`,
      attendu: `${s} cm²`, verifier: conserve(s),
      explication: `Une figure et son symétrique par rapport à un point sont superposables : elles ont la même aire, ${s} cm².`,
    }
  }
  if (niv === 2) {
    const forme = alea(1, 3)
    if (forme === 3) {
      const [x, y] = jusqua(() => [alea(30, 80), alea(30, 80)], ([p, q]) => p !== q && 180 - p - q >= 25 && 180 - p - q !== p && 180 - p - q !== q, [50, 60])
      const angles = [x, y, 180 - x - y], i = alea(0, 2), s = [A, B, C][i]
      return {
        ...base, unite: '°',
        consigne: `Dans le triangle ${A}${B}${C}, l'angle de sommet ${A} mesure ${angles[0]}°, l'angle de sommet ${B} mesure ${angles[1]}° et l'angle de sommet ${C} mesure ${angles[2]}°. ${triangles} Combien mesure l'angle de sommet ${s}${PRIME} ?`,
        attendu: `${angles[i]}°`,
        verifier: numerique(angles[i], (r) => (angles.some((a) => egal(r, a)) ? 'transformations-correspondance' : egal(r, 180 - angles[i]) ? 'transformations-conserve' : undefined)),
        explication: `L'angle de sommet ${s}${PRIME} est le symétrique de l'angle de sommet ${s}. Un demi-tour conserve les angles : il mesure donc ${angles[i]}°.`,
        indice: `De quel sommet le point ${s}${PRIME} est-il le symétrique ?`,
      }
    }
    const [a, b, c] = jusqua(() => [alea(6, 18) / 2, alea(6, 18) / 2, alea(6, 18) / 2], ([p, q, r]) => p !== q && q !== r && p !== r && p < q + r && q < p + r && r < p + q, [5, 3.5, 4])
    const donnees = `On sait que ${A}${B} = ${fmt(a)} cm, ${B}${C} = ${fmt(b)} cm et ${A}${C} = ${fmt(c)} cm.`
    if (forme === 1) {
      const [nom, image, v] = choix<[string, string, number]>([[`${A}${B}`, `${A2}${B2}`, a], [`${B}${C}`, `${B2}${C2}`, b], [`${A}${C}`, `${A2}${C2}`, c]])
      return {
        ...base, unite: 'cm',
        consigne: `${triangles} ${donnees} Combien mesure le segment [${image}] ?`,
        attendu: `${fmt(v)} cm`, verifier: conserve(v, [a, b, c].filter((x) => x !== v)),
        explication: `Le segment [${image}] est le symétrique du segment [${nom}]. Un demi-tour conserve les longueurs : ${image} = ${nom} = ${fmt(v)} cm.`,
        indice: `De quel segment [${image}] est-il le symétrique ?`,
      }
    }
    const p = arrondi(a + b + c)
    return {
      ...base, unite: 'cm',
      consigne: `${triangles} ${donnees} Quel est le périmètre du triangle ${A2}${B2}${C2} ?`,
      attendu: `${fmt(p)} cm`, verifier: conserve(p),
      explication: `Chaque côté du triangle ${A2}${B2}${C2} a la même longueur que le côté dont il est le symétrique. Le périmètre est donc le même : ${fmt(a)} + ${fmt(b)} + ${fmt(c)} = ${fmt(p)} cm.`,
      indice: 'Que deviennent les longueurs des côtés après un demi-tour ?',
    }
  }
  const forme = alea(1, 4)
  if (forme === 1) {
    const L = alea(4, 9), l = alea(2, L - 1) + (pile() ? 0.5 : 0), aire = arrondi(L * l)
    return {
      ...base, unite: 'cm²',
      consigne: `Un rectangle mesure ${L} cm de long et ${fmt(l)} cm de large. On construit son symétrique par rapport à un point O. Quelle est l'aire du rectangle obtenu ?`,
      attendu: `${fmt(aire)} cm²`,
      verifier: numerique(aire, (r) => (egal(r, 2 * (L + l)) ? 'modele' : egal(r, 2 * aire) || egal(r, aire / 2) ? 'transformations-conserve' : undefined)),
      explication: `Un demi-tour conserve les longueurs et les aires : le rectangle obtenu mesure aussi ${L} cm sur ${fmt(l)} cm. Son aire est ${L} × ${fmt(l)} = ${fmt(aire)} cm².`,
      indice: 'Le rectangle obtenu a les mêmes dimensions que le premier.',
    }
  }
  if (forme === 2) {
    const c = alea(3, 12) + (pile() ? 0.5 : 0)
    return {
      ...base, unite: 'cm',
      consigne: `Un carré a des côtés de ${fmt(c)} cm. On construit son symétrique par rapport à un point O. Quel est le périmètre du carré obtenu ?`,
      attendu: `${fmt(4 * c)} cm`,
      verifier: numerique(4 * c, (r) => (egal(r, c * c) ? 'modele' : egal(r, 8 * c) || egal(r, 2 * c) ? 'transformations-conserve' : undefined)),
      explication: `Un demi-tour conserve les longueurs : le carré obtenu a aussi des côtés de ${fmt(c)} cm. Son périmètre est 4 × ${fmt(c)} = ${fmt(4 * c)} cm.`,
      indice: 'Le carré obtenu a des côtés de même longueur que le premier.',
    }
  }
  if (forme === 3) {
    const r = alea(2, 9) + (pile() ? 0.5 : 0)
    return {
      ...base, unite: 'cm',
      consigne: `Un cercle a pour rayon ${fmt(r)} cm. On construit son symétrique par rapport à un point O. Quel est le diamètre du cercle obtenu ?`,
      attendu: `${fmt(2 * r)} cm`,
      verifier: numerique(2 * r, (x) => (egal(x, 4 * r) ? 'transformations-conserve' : undefined)),
      explication: `Le symétrique d'un cercle est un cercle de même rayon : ${fmt(r)} cm. Son diamètre est le double du rayon : 2 × ${fmt(r)} = ${fmt(2 * r)} cm.`,
      indice: 'Le cercle obtenu a le même rayon. Et le diamètre ?',
    }
  }
  const [a, b, c] = jusqua(() => [alea(6, 18) / 2, alea(6, 18) / 2, alea(6, 18) / 2], ([p, q, r]) => p !== q && q !== r && p !== r && p < q + r && q < p + r && r < p + q, [5, 3.5, 4])
  const p = arrondi(a + b + c)
  return {
    ...base, unite: 'cm',
    consigne: `${triangles} Le périmètre du triangle ${A}${B}${C} est ${fmt(p)} cm, ${A}${B} = ${fmt(a)} cm et ${B}${C} = ${fmt(b)} cm. Combien mesure le segment [${A2}${C2}] ?`,
    attendu: `${fmt(c)} cm`,
    verifier: numerique(c, (r) => (egal(r, a) || egal(r, b) ? 'transformations-correspondance' : undefined)),
    explication: `Dans le triangle ${A}${B}${C} : ${A}${C} = ${fmt(p)} − ${fmt(a)} − ${fmt(b)} = ${fmt(c)} cm. Le segment [${A2}${C2}] est le symétrique de [${A}${C}] et un demi-tour conserve les longueurs : ${A2}${C2} = ${fmt(c)} cm.`,
    indice: `Calcule d'abord ${A}${C}, puis cherche quel segment est son symétrique.`,
  }
}

// ───────────────────────── Objectif 2 : vrai ou faux ? ─────────────────────────

const AFFIRMATIONS: { n: number; t: string; v: boolean; e: string }[] = [
  { n: 1, t: 'Le symétrique d\'un segment de 5 cm par rapport à un point est un segment de 5 cm.', v: true, e: 'Le demi-tour conserve les longueurs : un segment et son symétrique ont la même longueur.' },
  { n: 1, t: 'Une figure et son symétrique par rapport à un point ont la même aire.', v: true, e: 'Le demi-tour ne déforme pas la figure : son aire ne change pas.' },
  { n: 1, t: 'Le symétrique d\'un angle de 40° par rapport à un point est un angle de 140°.', v: false, e: 'Le demi-tour conserve les angles : le symétrique d\'un angle de 40° est un angle de 40°.' },
  { n: 1, t: 'Le symétrique d\'un triangle par rapport à un point est un triangle plus petit.', v: false, e: 'Le demi-tour conserve les longueurs : le triangle obtenu a exactement les mêmes dimensions.' },
  { n: 1, t: 'Le symétrique d\'un cercle de rayon 3 cm par rapport à un point est un cercle de rayon 3 cm.', v: true, e: 'Le symétrique d\'un cercle est un cercle de même rayon. Seul le centre change de place.' },
  { n: 1, t: 'Une figure et son symétrique par rapport à un point sont superposables.', v: true, e: 'Il suffit de faire tourner la figure d\'un demi-tour autour du centre pour la poser exactement sur son symétrique.' },
  { n: 1, t: 'Le symétrique d\'un carré par rapport à un point peut être un rectangle qui n\'est pas un carré.', v: false, e: 'Le demi-tour conserve les longueurs et les angles : le symétrique d\'un carré est un carré de même côté.' },
  { n: 1, t: 'Quand on construit le symétrique d\'une figure par rapport à un point, son périmètre double.', v: false, e: 'Chaque côté garde sa longueur, donc le périmètre ne change pas.' },
  { n: 2, t: 'Une droite et sa symétrique par rapport à un point sont parallèles.', v: true, e: 'C\'est une propriété du demi-tour : la symétrique d\'une droite est une droite parallèle.' },
  { n: 2, t: 'Une droite et sa symétrique par rapport à un point sont perpendiculaires.', v: false, e: 'Après un demi-tour, une droite garde la même direction : la droite et sa symétrique sont parallèles.' },
  { n: 2, t: 'Si trois points sont alignés, leurs symétriques par rapport à un point sont aussi alignés.', v: true, e: 'Le demi-tour conserve l\'alignement : une droite devient une droite.' },
  { n: 2, t: 'Le symétrique d\'un segment par rapport à un point est un segment parallèle et de même longueur.', v: true, e: 'Le segment obtenu a la même longueur, et il est porté par une droite parallèle.' },
  { n: 2, t: 'Si M′ est le symétrique de M par rapport à O, alors OM = OM′.', v: true, e: 'O est le milieu de [MM′] : il est à la même distance de M et de M′.' },
  { n: 2, t: 'Si M′ est le symétrique de M par rapport à O, alors les points M, O et M′ sont alignés.', v: true, e: 'O est le milieu de [MM′] : il est sur le segment, donc les trois points sont alignés.' },
  { n: 2, t: 'Les symétriques de deux droites parallèles par rapport à un point sont deux droites sécantes.', v: false, e: 'Chaque droite devient une droite qui lui est parallèle : les deux droites obtenues sont encore parallèles entre elles.' },
  { n: 2, t: 'Le symétrique d\'un triangle rectangle par rapport à un point est un triangle rectangle.', v: true, e: 'Le demi-tour conserve les angles : l\'angle droit reste un angle droit.' },
  { n: 3, t: 'Le symétrique du point O par rapport au point O est le point O lui-même.', v: true, e: 'Quand on tourne autour de O, le point O ne bouge pas : c\'est le seul point qui est son propre symétrique.' },
  { n: 3, t: 'Si une droite passe par le centre O, sa symétrique par rapport à O est la droite elle-même.', v: true, e: 'La symétrique est une droite parallèle qui passe encore par O (O ne bouge pas) : c\'est donc la même droite.' },
  { n: 3, t: 'Si OM = OM′, alors M′ est forcément le symétrique de M par rapport à O.', v: false, e: 'Il faut aussi que M, O et M′ soient alignés. Tous les points d\'un cercle de centre O sont à la même distance de O, mais un seul est en face de M.' },
  { n: 3, t: 'Si on applique deux fois de suite la même symétrie centrale, chaque point revient à sa place.', v: true, e: 'Deux demi-tours font un tour complet : tout revient au point de départ.' },
  { n: 3, t: 'Une figure et son symétrique par rapport à un point sont retournés l\'un par rapport à l\'autre, comme dans un miroir.', v: false, e: 'C\'est la symétrie axiale qui retourne comme un miroir. Le demi-tour fait seulement tourner la figure : inutile de retourner le papier calque.' },
  { n: 3, t: 'Le symétrique du milieu d\'un segment est le milieu du segment symétrique.', v: true, e: 'Le demi-tour conserve l\'alignement et les longueurs : le milieu reste à égale distance des deux extrémités.' },
  { n: 3, t: 'Si A′ et B′ sont les symétriques de A et B par rapport à O, alors les droites (AB) et (A′B′) sont parallèles.', v: true, e: 'La droite (A′B′) est la symétrique de la droite (AB) : une droite et sa symétrique sont parallèles.' },
  { n: 3, t: 'Le symétrique d\'un cercle de centre A par rapport à un point O, différent de A, est un cercle de centre A.', v: false, e: 'Le cercle obtenu a le même rayon, mais son centre est A′, le symétrique de A par rapport à O.' },
]

const propVraiFaux: Generateur = (niv) => {
  const a = choix(AFFIRMATIONS.filter((x) => x.n === Math.min(3, Math.max(1, niv))))
  return {
    gen: 'prop-vrai-faux', obj: O(2), kind: 'qcm',
    consigne: `Vrai ou faux ? « ${a.t} »`,
    choix: ['Vrai', 'Faux'],
    attendu: a.v ? 'Vrai' : 'Faux',
    verifier: qcm(a.v ? 'Vrai' : 'Faux', 'transformations-propriete'),
    explication: a.e,
  }
}

// ───────────────────────── Objectif 2 : terminer un symétrique sans voir le centre ─────────────────────────

const propSegment: Generateur = (niv) => {
  const base = { gen: 'prop-segment', obj: O(2), kind: 'point' as const }
  const aGauche = (p: Pt) => p[0] >= 1 && p[0] <= 5 && p[1] >= 1 && p[1] <= 7
  const aDroite = (p: Pt) => p[0] >= 7 && p[0] <= 11 && p[1] >= 1 && p[1] <= 7
  const diagnostic = (a2: Pt, d: Pt) => (r: Pt) => (meme(r, plus(a2, d)) ? 'transformations-sens' : 'transformations-parallele')
  const indice = 'Après un demi-tour, un segment devient un segment parallèle, de même longueur, mais parcouru dans l\'autre sens.'
  if (niv >= 3) {
    const t = jusqua(
      () => {
        const a: Pt = [alea(1, 5), alea(1, 7)], b: Pt = [alea(1, 5), alea(1, 7)], c: Pt = [alea(1, 5), alea(1, 7)], a2: Pt = [alea(7, 11), alea(1, 7)]
        return { a, b, c, a2, b2: moins(a2, moins(b, a)), c2: moins(a2, moins(c, a)) }
      },
      (x) => Math.abs(croise(moins(x.b, x.a), moins(x.c, x.a))) >= 5 && aDroite(x.b2) && aDroite(x.c2),
      { a: [2, 2] as Pt, b: [5, 3] as Pt, c: [3, 6] as Pt, a2: [10, 6] as Pt, b2: [7, 5] as Pt, c2: [9, 2] as Pt },
    )
    const [A, B, C] = choix(NOMS_TRIANGLES)
    const d = moins(t.c, t.a)
    const bleu = [t.a, t.b, t.c]
    const g2 = centreDe([t.a2, t.b2, t.c2])
    return {
      ...base,
      consigne: `Le triangle ${A}${PRIME}${B}${PRIME}${C}${PRIME} est le symétrique du triangle ${A}${B}${C} par rapport à un point qui n'est pas dessiné : ${A}${PRIME} est le symétrique de ${A}, ${B}${PRIME} celui de ${B} et ${C}${PRIME} celui de ${C}. Le côté [${A}${PRIME}${B}${PRIME}] est déjà tracé. Clique sur le sommet ${C}${PRIME}.`,
      figure: {
        type: 'geo', vue: VUE, grille: true,
        elements: [
          { t: 'polygone', pts: bleu, couleur: 'cyan', rempli: true }, ...sommets(bleu, [A, B, C], 'cyan'),
          { t: 'segment', a: t.a2, b: t.b2, couleur: 'orange' },
          { t: 'point', p: t.a2, nom: A + PRIME, cote: versCote(moins(t.a2, g2)), couleur: 'orange' },
          { t: 'point', p: t.b2, nom: B + PRIME, cote: versCote(moins(t.b2, g2)), couleur: 'orange' },
        ],
      },
      attendu: `À partir de ${A}${PRIME} : ${trajet([-d[0], -d[1]])}`,
      solution: t.c2.join(';'),
      verifier: verifPoint(t.c2, diagnostic(t.a2, d), 'transformations-parallele'),
      explication: `De ${A} à ${C}, on fait ${trajet(d)}. Après un demi-tour, tout est inversé : de ${A}${PRIME} à ${C}${PRIME}, on fait ${trajet([-d[0], -d[1]])}. Le côté [${A}${PRIME}${C}${PRIME}] est alors parallèle à [${A}${C}] et de même longueur. (Autre méthode : le centre est le milieu de [${A}${A}${PRIME}].)`,
      indice,
    }
  }
  const t = jusqua(
    () => {
      const d: Pt = niv <= 1 ? (pile() ? [signe() * alea(2, 4), 0] : [0, signe() * alea(2, 4)]) : [signe() * alea(1, 4), signe() * alea(1, 4)]
      const a: Pt = [alea(1, 5), alea(1, 7)], a2: Pt = [alea(7, 11), alea(1, 7)]
      return { d, a, b: plus(a, d), a2, b2: moins(a2, d) }
    },
    (x) => aGauche(x.b) && aDroite(x.b2),
    { d: [3, 0] as Pt, a: [1, 5] as Pt, b: [4, 5] as Pt, a2: [10, 2] as Pt, b2: [7, 2] as Pt },
  )
  const d = t.d
  return {
    ...base,
    consigne: `Le segment [A${PRIME}B${PRIME}] est le symétrique du segment [AB] par rapport à un point qui n'est pas dessiné. Le point A${PRIME}, symétrique de A, est déjà placé. Clique sur le point B${PRIME}, symétrique de B.`,
    figure: {
      type: 'geo', vue: VUE, grille: true,
      elements: [
        { t: 'segment', a: t.a, b: t.b, couleur: 'cyan' },
        { t: 'point', p: t.a, nom: 'A', cote: versCote([-d[0], -d[1]]), couleur: 'cyan' },
        { t: 'point', p: t.b, nom: 'B', cote: versCote(d), couleur: 'cyan' },
        { t: 'point', p: t.a2, nom: `A${PRIME}`, cote: versCote(d), couleur: 'orange' },
      ],
    },
    attendu: `À partir de A${PRIME} : ${trajet([-d[0], -d[1]])}`,
    solution: t.b2.join(';'),
    verifier: verifPoint(t.b2, diagnostic(t.a2, d), 'transformations-parallele'),
    explication: `Le symétrique d'un segment est un segment parallèle et de même longueur, mais tout est inversé par le demi-tour. De A à B, on fait ${trajet(d)} ; de A${PRIME} à B${PRIME}, on fait donc ${trajet([-d[0], -d[1]])}. (Autre méthode : le centre est le milieu de [AA${PRIME}].)`,
    indice,
  }
}

// ───────────────────────── Objectif 2 : le centre de symétrie d'une figure ─────────────────────────

/** Un dessin au trait dans une boîte de 2 sur 3 (centre en (1 ; 1,5)), avec ce qu'on sait de ses symétries. */
export interface Motif {
  /** « N », « carré », « hélice à 3 pales »… */
  court: string
  /** Avec l'article : « le N », « l'hélice à 3 pales ». */
  le: string
  il: 'il' | 'elle'
  centre: boolean
  /** Ses axes de symétrie, dits avec des mots, ou null s'il n'en a pas. */
  axes: string | null
  traits: Pt[][]
  rond?: boolean
}

const lettre = (nom: string, centre: boolean, axes: string | null, traits: Pt[][]): Motif => ({ court: nom, le: `le ${nom}`, il: 'il', centre, axes, traits })
const autour = (n: number, rayon: number, depart = 90, cy = 1.5): Pt[] =>
  Array.from({ length: n }, (_, k): Pt => {
    const t = ((depart + (360 * k) / n) * Math.PI) / 180
    return [arrondi(1 + rayon * Math.cos(t), 2), arrondi(cy + rayon * Math.sin(t), 2)]
  })
const ferme = (pts: Pt[]): Pt[][] => [[...pts, pts[0]]]
/** Une hélice dont toutes les pales « tournent » dans le même sens : elle n'a aucun axe de symétrie. */
const helice = (n: number): Pt[][] =>
  Array.from({ length: n }, (_, k) => {
    const t = Math.PI / 2 + (2 * Math.PI * k) / n
    const p = (a: number, d: number): Pt => [arrondi(1 + d * Math.cos(a), 2), arrondi(1.5 + d * Math.sin(a), 2)]
    return [[1, 1.5], p(t, 1.15), p(t - 0.8, 0.7), [1, 1.5]]
  })

const UN_AXE = 'un axe de symétrie', DEUX_AXES = '2 axes de symétrie'
export const LETTRES: Motif[] = [
  lettre('H', true, DEUX_AXES, [[[0, 0], [0, 3]], [[2, 0], [2, 3]], [[0, 1.5], [2, 1.5]]]),
  lettre('I', true, DEUX_AXES, [[[0, 0], [2, 0]], [[0, 3], [2, 3]], [[1, 0], [1, 3]]]),
  lettre('O', true, DEUX_AXES, ferme([[0.5, 0], [1.5, 0], [2, 0.5], [2, 2.5], [1.5, 3], [0.5, 3], [0, 2.5], [0, 0.5]])),
  lettre('X', true, DEUX_AXES, [[[0, 0], [2, 3]], [[0, 3], [2, 0]]]),
  lettre('N', true, null, [[[0, 0], [0, 3], [2, 0], [2, 3]]]),
  lettre('S', true, null, [[[2, 3], [0, 3], [0, 1.5], [2, 1.5], [2, 0], [0, 0]]]),
  lettre('Z', true, null, [[[0, 3], [2, 3], [0, 0], [2, 0]]]),
  lettre('A', false, UN_AXE, [[[0, 0], [1, 3], [2, 0]], [[0.5, 1.5], [1.5, 1.5]]]),
  lettre('E', false, UN_AXE, [[[2, 0], [0, 0], [0, 3], [2, 3]], [[0, 1.5], [1.5, 1.5]]]),
  lettre('T', false, UN_AXE, [[[0, 3], [2, 3]], [[1, 3], [1, 0]]]),
  lettre('M', false, UN_AXE, [[[0, 0], [0, 3], [1, 1.5], [2, 3], [2, 0]]]),
  lettre('U', false, UN_AXE, [[[0, 3], [0, 0.5], [0.5, 0], [1.5, 0], [2, 0.5], [2, 3]]]),
  lettre('V', false, UN_AXE, [[[0, 3], [1, 0], [2, 3]]]),
  lettre('Y', false, UN_AXE, [[[0, 3], [1, 1.5], [2, 3]], [[1, 1.5], [1, 0]]]),
  lettre('C', false, UN_AXE, [[[2, 3], [0, 3], [0, 0], [2, 0]]]),
  lettre('K', false, UN_AXE, [[[0, 0], [0, 3]], [[2, 3], [0, 1.5], [2, 0]]]),
  lettre('F', false, null, [[[0, 0], [0, 3], [2, 3]], [[0, 1.5], [1.5, 1.5]]]),
  lettre('L', false, null, [[[0, 3], [0, 0], [2, 0]]]),
  lettre('P', false, null, [[[0, 0], [0, 3], [2, 3], [2, 1.5], [0, 1.5]]]),
  lettre('R', false, null, [[[0, 0], [0, 3], [2, 3], [2, 1.5], [0, 1.5], [2, 0]]]),
]

export const FORMES_CONNUES: Motif[] = [
  { court: 'carré', le: 'le carré', il: 'il', centre: true, axes: '4 axes de symétrie', traits: ferme([[0, 0.5], [2, 0.5], [2, 2.5], [0, 2.5]]) },
  { court: 'rectangle', le: 'le rectangle', il: 'il', centre: true, axes: DEUX_AXES, traits: ferme([[0, 0.8], [2, 0.8], [2, 2.2], [0, 2.2]]) },
  { court: 'losange', le: 'le losange', il: 'il', centre: true, axes: DEUX_AXES, traits: ferme([[1, 0], [2, 1.5], [1, 3], [0, 1.5]]) },
  { court: 'parallélogramme', le: 'le parallélogramme', il: 'il', centre: true, axes: null, traits: ferme([[0, 0.5], [1.4, 0.5], [2, 2.5], [0.6, 2.5]]) },
  { court: 'cercle', le: 'le cercle', il: 'il', centre: true, axes: 'une infinité d\'axes de symétrie (tous ses diamètres)', traits: [], rond: true },
  { court: 'hexagone régulier', le: 'l\'hexagone régulier', il: 'il', centre: true, axes: '6 axes de symétrie', traits: ferme(autour(6, 1, 0)) },
  { court: 'croix', le: 'la croix', il: 'elle', centre: true, axes: '4 axes de symétrie', traits: ferme([[0.7, 0.5], [1.3, 0.5], [1.3, 1.2], [2, 1.2], [2, 1.8], [1.3, 1.8], [1.3, 2.5], [0.7, 2.5], [0.7, 1.8], [0, 1.8], [0, 1.2], [0.7, 1.2]]) },
  { court: 'hélice à 2 pales', le: 'l\'hélice à 2 pales', il: 'elle', centre: true, axes: null, traits: helice(2) },
  { court: 'hélice à 4 pales', le: 'l\'hélice à 4 pales', il: 'elle', centre: true, axes: null, traits: helice(4) },
  { court: 'triangle équilatéral', le: 'le triangle équilatéral', il: 'il', centre: false, axes: '3 axes de symétrie', traits: ferme([[0, 0.63], [2, 0.63], [1, 2.36]]) },
  { court: 'triangle isocèle', le: 'le triangle isocèle', il: 'il', centre: false, axes: UN_AXE, traits: ferme([[0.3, 0], [1.7, 0], [1, 3]]) },
  { court: 'triangle rectangle', le: 'le triangle rectangle', il: 'il', centre: false, axes: null, traits: ferme([[0, 0.25], [2, 0.25], [0, 2.75]]) },
  { court: 'pentagone régulier', le: 'le pentagone régulier', il: 'il', centre: false, axes: '5 axes de symétrie', traits: ferme(autour(5, 1.05, 90, 1.45)) },
  { court: 'éolienne à 3 pales', le: 'l\'éolienne à 3 pales', il: 'elle', centre: false, axes: '3 axes de symétrie', traits: autour(3, 1.2).map((p): Pt[] => [[1, 1.5], p]) },
  { court: 'hélice à 3 pales', le: 'l\'hélice à 3 pales', il: 'elle', centre: false, axes: null, traits: helice(3) },
  { court: 'flèche', le: 'la flèche', il: 'elle', centre: false, axes: UN_AXE, traits: ferme([[1, 3], [2, 1.8], [1.4, 1.8], [1.4, 0], [0.6, 0], [0.6, 1.8], [0, 1.8]]) },
]

/** Les traits d'un motif, posés en (x0 ; y0) et agrandis « e » fois. */
export function dessinMotif(m: Motif, x0: number, y0: number, e = 1, couleur: 'cyan' | 'orange' = 'cyan'): ElementGeo[] {
  const place = (p: Pt): Pt => [arrondi(x0 + e * p[0], 3), arrondi(y0 + e * p[1], 3)]
  const traits = m.traits.flatMap((t) => t.slice(1).map((p, i): ElementGeo => ({ t: 'segment', a: place(t[i]), b: place(p), couleur })))
  return m.rond ? [...traits, { t: 'cercle', c: place([1, 1.5]), r: e, couleur }] : traits
}

const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
/** « le » ou « la », pour reprendre un motif par un pronom. */
const m1 = (m: Motif) => (m.il === 'il' ? 'le' : 'la')
const liste = (mots: string[]) => (mots.length <= 1 ? mots.join('') : `${mots.slice(0, -1).join(', ')} et ${mots[mots.length - 1]}`)

const centreFigure: Generateur = (niv) => {
  const base = { gen: 'centre-figure', obj: O(2) }
  if (niv >= 3) {
    // Une seule figure : centre, axes, les deux, ou rien ?
    const m = choix([...LETTRES, ...FORMES_CONNUES])
    const estLettre = LETTRES.includes(m)
    const C1 = 'Un centre de symétrie et un ou plusieurs axes de symétrie', C2 = 'Un centre de symétrie, mais aucun axe de symétrie'
    const C3 = 'Un ou plusieurs axes de symétrie, mais pas de centre de symétrie', C4 = 'Ni centre ni axe de symétrie'
    const bonne = m.centre ? (m.axes ? C1 : C2) : m.axes ? C3 : C4
    const Il = maj(m.il), meme2 = m.il === 'il' ? 'le même' : 'la même', retourne = m.il === 'il' ? 'retourné' : 'retournée'
    return {
      ...base, kind: 'qcm',
      consigne: `Que possède ${estLettre ? `cette lettre ${m.court}` : `cette figure (${m.court})`}, telle qu'elle est dessinée ?`,
      figure: { type: 'geo', vue: [-3.5, -0.4, 5.5, 3.4], elements: dessinMotif(m, 0, 0) },
      choix: [C1, C2, C3, C4],
      attendu: bonne,
      verifier: qcm(bonne, 'transformations-axe-centre'),
      explication:
        m.centre && m.axes ? `Après un demi-tour autour de son milieu, ${m.le} est exactement ${meme2} : ${m.il} a un centre de symétrie. ${Il} a aussi ${m.axes}.`
        : m.centre ? `Après un demi-tour autour de son milieu, ${m.le} est exactement ${meme2} : ${m.il} a un centre de symétrie. Mais aucun pliage ne superpose ses deux moitiés : ${m.il} n'a pas d'axe de symétrie.`
        : m.axes ? `${maj(m.le)} a ${m.axes}. Mais après un demi-tour, ${m.il} se retrouve ${retourne} et ne se superpose plus à ${m.il === 'il' ? 'lui' : 'elle'}-même : pas de centre de symétrie.`
        : `Aucun pliage ne superpose les deux moitiés de cette figure, et après un demi-tour ${m.le} ne se superpose pas à ${m.il === 'il' ? 'lui' : 'elle'}-même : ni axe ni centre de symétrie.`,
      indice: 'Fais deux tests dans ta tête : plier la figure en deux, puis la faire tourner d\'un demi-tour.',
    }
  }
  // Quatre dessins : cocher ceux qui ont un centre de symétrie.
  const source = niv <= 1 ? LETTRES : FORMES_CONNUES
  const combien = alea(1, 3)
  const pris = melange([...melange(source.filter((m) => m.centre)).slice(0, combien), ...melange(source.filter((m) => !m.centre)).slice(0, 4 - combien)])
  const nom = (m: Motif) => (niv <= 1 ? m.court : `Figure ${pris.indexOf(m) + 1} : ${m.court}`)
  const bons = pris.filter((m) => m.centre), autres = pris.filter((m) => !m.centre), pieges = autres.filter((m) => m.axes)
  const juste = multi(bons.map(nom), 'transformations-centre-figure')
  const elements = pris.flatMap((m, i): ElementGeo[] => [
    ...dessinMotif(m, 0.5 + 3.2 * i, 0),
    ...(niv <= 1 ? [] : [{ t: 'texte', p: [1.5 + 3.2 * i, -0.65], txt: `${i + 1}`, couleur: 'jaune' } as ElementGeo]),
  ])
  return {
    ...base, kind: 'multi',
    consigne: niv <= 1 ? 'Coche les lettres qui ont un centre de symétrie, telles qu\'elles sont dessinées.' : 'Coche les figures qui ont un centre de symétrie.',
    figure: { type: 'geo', vue: [0, niv <= 1 ? -0.4 : -1.1, 12.6, 3.4], elements },
    choix: pris.map(nom),
    attendu: bons.map(nom).join('|'),
    verifier: (rep) => {
      const v = juste(rep)
      if (v.ok) return v
      return { ok: false, err: rep.split('|').some((c) => pieges.some((m) => nom(m) === c)) ? 'transformations-axe-centre' : 'transformations-centre-figure' }
    },
    explication: `Fais faire un demi-tour à chaque dessin dans ta tête. ${bons.length > 1 ? 'Restent exactement les mêmes' : 'Reste exactement le même'} : ${liste(bons.map((m) => m.le))}. ${autres.length > 1 ? 'Changent d\'aspect' : 'Change d\'aspect'} : ${liste(autres.map((m) => m.le))}.${pieges.length ? ` Attention : ${liste(pieges.map((m) => m.le))} ${pieges.length > 1 ? 'ont' : 'a'} bien au moins un axe de symétrie (on peut ${pieges.length > 1 ? 'les' : m1(pieges[0])} plier en deux), mais pas de centre de symétrie.` : ''}`,
    indice: 'Tourne la tête (ou l\'écran) pour voir chaque dessin tête en bas : est-il exactement comme avant ?',
  }
}

// ───────────────────────── Objectif 2 : problèmes ─────────────────────────

/** Le triangle ABC et son symétrique CDA par rapport au milieu O de [AC] : ensemble, ils forment le quadrilatère ABCD. */
function figureQuadrilatere(textes: { ab?: string; bc?: string; angle?: string }): Figure {
  const A: Pt = [1, 1], B: Pt = [3, 3.5], C: Pt = [8, 1], D: Pt = [6, -1.5], I: Pt = [4.5, 1]
  const elements: ElementGeo[] = [
    { t: 'polygone', pts: [A, B, C], couleur: 'cyan', rempli: true },
    { t: 'polygone', pts: [C, D, A], couleur: 'orange', rempli: true },
    { t: 'segment', a: B, b: D, couleur: 'gris', tirets: true },
  ]
  if (textes.ab) elements.push({ t: 'texte', p: [1.3, 2.7], txt: textes.ab, couleur: 'cyan' })
  if (textes.bc) elements.push({ t: 'texte', p: [6.2, 2.8], txt: textes.bc, couleur: 'cyan' })
  if (textes.angle) elements.push({ t: 'angle', s: B, a: A, b: C, couleur: 'cyan' }, { t: 'texte', p: [2.9, 2.45], txt: textes.angle, couleur: 'cyan' })
  elements.push(
    { t: 'point', p: A, nom: 'A', cote: 'o', couleur: 'cyan' }, { t: 'point', p: B, nom: 'B', cote: 'n', couleur: 'cyan' },
    { t: 'point', p: C, nom: 'C', cote: 'e', couleur: 'cyan' }, { t: 'point', p: D, nom: 'D', cote: 's', couleur: 'orange' },
    { t: 'point', p: I, nom: 'O', cote: 'ne', couleur: 'jaune', croix: true },
  )
  return { type: 'geo', vue: [-2, -2.4, 11, 4.4], elements }
}

interface Probleme { c: string; v: number; u: string; e: string; figure?: Figure; piege?: (r: number) => string | undefined; indice?: string }

const SITUATION = 'Sur la figure, O est le milieu de [AC] et D est le symétrique de B par rapport à O.'
const IMAGES = 'Par la symétrie de centre O, A a pour image C (car O est le milieu de [AC]), C a pour image A et B a pour image D.'

const PROBLEMES: Record<1 | 2 | 3, (() => Probleme)[]> = {
  1: [
    () => {
      const a = alea(40, 150)
      return {
        c: `Sur son bouclier, un chevalier fait peindre un lion dont l'aire est ${a} cm², puis le symétrique de ce lion par rapport au centre du bouclier. Les deux lions ne se touchent pas. Quelle est l'aire totale des deux lions ?`,
        v: 2 * a, u: 'cm²', piege: (r) => (egal(r, a) ? 'modele' : undefined),
        e: `Un demi-tour conserve les aires : le deuxième lion a aussi une aire de ${a} cm². En tout : 2 × ${a} = ${2 * a} cm².`,
      }
    },
    () => {
      const p = alea(60, 180)
      return {
        c: `Sur la voile d'un drakkar viking, un motif en forme de triangle a un périmètre de ${p} cm. On coud aussi son symétrique par rapport au centre de la voile, sans que les deux triangles se touchent. Quelle longueur de galon faut-il pour border les deux triangles ?`,
        v: 2 * p, u: 'cm', piege: (r) => (egal(r, p) ? 'modele' : undefined),
        e: `Un demi-tour conserve les longueurs : le deuxième triangle a aussi un périmètre de ${p} cm. Il faut 2 × ${p} = ${2 * p} cm de galon.`,
      }
    },
    () => {
      const a = alea(6, 10) / 2
      return {
        c: `${SITUATION} On sait que AB = ${fmt(a)} cm. Combien mesure le segment [CD] ?`,
        v: a, u: 'cm', figure: figureQuadrilatere({ ab: `${fmt(a)} cm` }),
        piege: (r) => (egal(r, 2 * a) || egal(r, a / 2) ? 'transformations-conserve' : undefined),
        e: `${IMAGES} Le segment [AB] a donc pour image le segment [CD]. Un demi-tour conserve les longueurs : CD = AB = ${fmt(a)} cm.`,
        indice: 'Quelle est l\'image de A ? Et celle de B ?',
      }
    },
    () => {
      const x = alea(96, 108)
      return {
        c: `${SITUATION} L'angle de sommet B du triangle ABC mesure ${x}°. Combien mesure l'angle de sommet D du triangle CDA ?`,
        v: x, u: '°', figure: figureQuadrilatere({ angle: `${x}°` }),
        piege: (r) => (egal(r, 180 - x) ? 'transformations-conserve' : undefined),
        e: `${IMAGES} L'angle de sommet B, formé par [BA] et [BC], a pour image l'angle de sommet D, formé par [DC] et [DA]. Un demi-tour conserve les angles : il mesure aussi ${x}°.`,
        indice: 'Quelle est l\'image du point B ? Que devient un angle après un demi-tour ?',
      }
    },
  ],
  2: [
    () => {
      const a = alea(6, 10) / 2, b = a + choix([2, 2.5, 3])
      return {
        c: `${SITUATION} On sait que AB = ${fmt(a)} cm et BC = ${fmt(b)} cm. Quel est le périmètre du quadrilatère ABCD ?`,
        v: 2 * (a + b), u: 'cm', figure: figureQuadrilatere({ ab: `${fmt(a)} cm`, bc: `${fmt(b)} cm` }),
        piege: (r) => (egal(r, a + b) ? 'modele' : undefined),
        e: `${IMAGES} Donc [AB] a pour image [CD] et [BC] a pour image [DA] : CD = ${fmt(a)} cm et DA = ${fmt(b)} cm. Périmètre : ${fmt(a)} + ${fmt(b)} + ${fmt(a)} + ${fmt(b)} = ${fmt(2 * (a + b))} cm.`,
        indice: 'Cherche les images des côtés [AB] et [BC] : tu connaîtras les quatre côtés.',
      }
    },
    () => {
      const s = alea(18, 40) / 2
      return {
        c: `${SITUATION} Le triangle ABC a une aire de ${fmt(s)} cm². Quelle est l'aire du quadrilatère ABCD ?`,
        v: 2 * s, u: 'cm²', figure: figureQuadrilatere({}),
        piege: (r) => (egal(r, s) ? 'modele' : undefined),
        e: `${IMAGES} Le triangle ABC a donc pour image le triangle CDA, qui a la même aire : ${fmt(s)} cm². Les deux triangles forment le quadrilatère ABCD : son aire est 2 × ${fmt(s)} = ${fmt(2 * s)} cm².`,
        indice: 'Le quadrilatère est formé du triangle ABC et de son symétrique.',
      }
    },
    () => {
      const L = choix([90, 100, 105, 110, 120])
      return {
        c: `Sur un terrain de foot, le point central O est le centre de symétrie du terrain, et les deux points de penalty sont symétriques par rapport à O. Chaque point de penalty est à 11 m de sa ligne de but. Sur un terrain long de ${L} m, quelle distance sépare les deux points de penalty ?`,
        v: L - 22, u: 'm', piege: (r) => (egal(r, L - 11) ? 'modele' : undefined),
        e: `Les deux points de penalty sont alignés avec O, dans le sens de la longueur. Il faut enlever 11 m de chaque côté : ${L} − 11 − 11 = ${L - 22} m.`,
        indice: 'Fais un schéma du terrain vu de dessus, avec les deux lignes de but et les deux points de penalty.',
      }
    },
    () => {
      const x = alea(12, 45) * 10
      return {
        c: `Dans un jeu vidéo, l'arène est symétrique par rapport à son centre O : la base ennemie est le symétrique de ta base. Ta base est à ${x} m de O. Tu vas en ligne droite jusqu'à la base ennemie, puis tu reviens à ta base par le même chemin. Quelle distance parcours-tu ?`,
        v: 4 * x, u: 'm', piege: (r) => (egal(r, 2 * x) ? 'modele' : egal(r, x) ? 'transformations-double' : undefined),
        e: `O est le milieu du segment qui joint les deux bases : elles sont à 2 × ${x} = ${2 * x} m l'une de l'autre. Aller et retour : 2 × ${2 * x} = ${nb(4 * x)} m.`,
        indice: 'Calcule d\'abord la distance entre les deux bases.',
      }
    },
  ],
  3: [
    () => {
      const L = choix([95, 105, 115])
      return {
        c: `Sur un terrain de foot, le point central O est le centre de symétrie du terrain. Chaque point de penalty est à 11 m de sa ligne de but. Sur un terrain long de ${L} m, à quelle distance du point central O se trouve chaque point de penalty ?`,
        v: L / 2 - 11, u: 'm', piege: (r) => (egal(r, L - 22) || egal(r, L - 11) || egal(r, L / 2) ? 'modele' : undefined),
        e: `O est au milieu du terrain : il est à ${L} ÷ 2 = ${fmt(L / 2)} m de chaque ligne de but. Le point de penalty est 11 m avant la ligne de but : ${fmt(L / 2)} − 11 = ${fmt(L / 2 - 11)} m.`,
        indice: 'À quelle distance de chaque ligne de but se trouve le point central ?',
      }
    },
    () => {
      const d = choix([3.5, 4, 4.5, 5]), r = choix([1, 1.5, 2].filter((x) => x <= d - 2))
      const A: Pt = [-d, 0], A2: Pt = [d, 0]
      return {
        c: `Le cercle orange est le symétrique du cercle bleu par rapport au point O. Le cercle bleu a pour centre A et pour rayon ${fmt(r)} cm, et OA = ${fmt(d)} cm. Sur le segment [AA${PRIME}], quelle longueur sépare les deux cercles ?`,
        v: 2 * d - 2 * r, u: 'cm',
        figure: {
          type: 'geo', vue: [-d - r - 0.7, -r - 1.5, d + r + 0.7, r + 1],
          elements: [
            { t: 'cercle', c: A, r, couleur: 'cyan' }, { t: 'cercle', c: A2, r, couleur: 'orange' },
            { t: 'segment', a: A, b: A2, couleur: 'gris', tirets: true },
            { t: 'segment', a: A, b: [-d, r], couleur: 'cyan' },
            { t: 'texte', p: [-d, r + 0.45], txt: `rayon : ${fmt(r)} cm`, couleur: 'cyan' },
            { t: 'segment', a: [-d, -r - 0.75], b: [0, -r - 0.75], couleur: 'gris', etiquette: `OA = ${fmt(d)} cm` },
            { t: 'segment', a: [-d, -r - 0.95], b: [-d, -r - 0.55], couleur: 'gris' }, { t: 'segment', a: [0, -r - 0.95], b: [0, -r - 0.55], couleur: 'gris' },
            { t: 'point', p: A, nom: 'A', cote: 'so', couleur: 'cyan' }, { t: 'point', p: A2, nom: `A${PRIME}`, cote: 'se', couleur: 'orange' },
            { t: 'point', p: [0, 0], nom: 'O', cote: 's', couleur: 'jaune', croix: true },
          ],
        },
        piege: (x) => (egal(x, 2 * d) || egal(x, 2 * d - r) ? 'modele' : egal(x, d - r) ? 'transformations-double' : undefined),
        e: `O est le milieu de [AA${PRIME}] : AA${PRIME} = 2 × ${fmt(d)} = ${fmt(2 * d)} cm. Le cercle orange a le même rayon que le bleu, ${fmt(r)} cm. On enlève un rayon de chaque côté : ${fmt(2 * d)} − ${fmt(r)} − ${fmt(r)} = ${fmt(2 * d - 2 * r)} cm.`,
        indice: `Calcule d'abord AA${PRIME}. Quel est le rayon du cercle orange ?`,
      }
    },
    () => {
      const a = alea(6, 10) / 2, b = a + choix([2, 2.5, 3]), p = 2 * (a + b)
      return {
        c: `${SITUATION} Le périmètre du quadrilatère ABCD est ${fmt(p)} cm et AB = ${fmt(a)} cm. Combien mesure le segment [BC] ?`,
        v: b, u: 'cm', figure: figureQuadrilatere({ ab: `${fmt(a)} cm` }),
        piege: (r) => (egal(r, p - a) || egal(r, p - 2 * a) ? 'modele' : undefined),
        e: `${IMAGES} Donc CD = AB = ${fmt(a)} cm et DA = BC. Les deux côtés [BC] et [DA] mesurent ensemble ${fmt(p)} − 2 × ${fmt(a)} = ${fmt(p - 2 * a)} cm, donc BC = ${fmt(p - 2 * a)} ÷ 2 = ${fmt(b)} cm.`,
        indice: 'Quels côtés du quadrilatère ont la même longueur ?',
      }
    },
    () => {
      const x = alea(13, 29) + 0.5, n = alea(3, 5)
      return {
        c: `Sur la station Kepler, les modules A et A${PRIME} sont symétriques par rapport au centre O. Le module A est à ${fmt(x)} m de O. Un robot de maintenance fait ${n} trajets en ligne droite d'un module à l'autre. Quelle distance parcourt-il en tout ?`,
        v: arrondi(2 * x * n), u: 'm', piege: (r) => (egal(r, x * n) ? 'transformations-double' : egal(r, 2 * x) ? 'modele' : undefined),
        e: `O est le milieu de [AA${PRIME}] : AA${PRIME} = 2 × ${fmt(x)} = ${fmt(2 * x)} m. Pour ${n} trajets : ${n} × ${fmt(2 * x)} = ${fmt(2 * x * n)} m.`,
        indice: 'Calcule d\'abord la distance entre les deux modules.',
      }
    },
  ],
}

const probleme: Generateur = (niv) => {
  const p = choix(PROBLEMES[niv <= 1 ? 1 : niv === 2 ? 2 : 3])()
  return {
    gen: 'probleme', obj: O(2), kind: 'nombre',
    consigne: p.c, unite: p.u, figure: p.figure,
    attendu: p.u === '°' ? `${fmt(p.v)}°` : `${nb(p.v)} ${p.u}`,
    verifier: numerique(p.v, p.piege),
    explication: p.e,
    indice: p.indice ?? 'Fais un schéma, puis demande-toi quelles mesures le demi-tour conserve.',
  }
}

// ───────────────────────── Automatisme 1 : placer un symétrique par rapport à une droite ─────────────────────────

const autoAxialePoint: Generateur = (niv) => {
  const base = { gen: 'auto-axiale-point', obj: O('a1'), kind: 'point' as const }
  if (niv >= 3) {
    // L'axe est une diagonale du quadrillage.
    const cx = alea(5, 7), monte = pile()
    const [u, v] = jusqua(() => [alea(-3, 3), alea(-3, 3)], ([x, y]) => { const e = monte ? x - y : x + y; return e !== 0 && e % 2 === 0 }, [-3, 1])
    const a: Pt = [cx + u, 4 + v]
    const image: Pt = monte ? [cx + v, 4 + u] : [cx - v, 4 - u]
    const pas = Math.abs(monte ? u - v : u + v) / 2
    const tordus: Pt[] = monte ? [[cx + 2 * v - u, 4 + v], [cx + u, 4 + 2 * u - v]] : [[cx - 2 * v - u, 4 + v], [cx + u, 4 - 2 * u - v]]
    const dessus = monte ? v > u : u + v > 0
    return {
      ...base,
      consigne: 'Clique sur le symétrique du point A par rapport à la droite (d).',
      figure: {
        type: 'geo', vue: VUE, grille: true,
        elements: [
          monte ? { t: 'droite', a: [cx - 3.6, 0.4], b: [cx + 2.7, 6.7], nom: '(d)', couleur: 'jaune' } : { t: 'droite', a: [cx + 3.6, 0.4], b: [cx - 3.6, 7.6], couleur: 'jaune' },
          ...(monte ? [] : [{ t: 'texte', p: [cx - 2.1, 6.95], txt: '(d)', couleur: 'jaune' } as ElementGeo]),
          { t: 'point', p: a, nom: 'A', cote: monte ? (dessus ? 'no' : 'se') : dessus ? 'ne' : 'so', couleur: 'cyan' },
        ],
      },
      attendu: `À partir de A : ${trajet(moins(image, a))}`,
      solution: image.join(';'),
      verifier: verifPoint(image, (r) => {
        if (tordus.some((t) => meme(r, t))) return 'transformations-axe-oblique'
        const e = moins(r, a)
        return (monte ? e[0] + e[1] === 0 : e[0] - e[1] === 0) ? 'transformations-axe-distance' : 'transformations-axe'
      }, 'transformations-axe'),
      explication: `La droite (d) est en diagonale : on la traverse à angle droit, en suivant l'autre diagonale des carreaux. De A jusqu'à (d), on traverse ${carreaux(pas)} en diagonale ; on en traverse autant de l'autre côté. En partant de A, cela fait ${trajet(moins(image, a))}.`,
      indice: 'Pars de A en suivant la diagonale des carreaux qui coupe (d) à angle droit, et compte les carreaux traversés.',
    }
  }
  const vertical = pile()
  const c = vertical ? alea(5, 7) : 4
  const axeD: ElementGeo = vertical ? { t: 'droite', a: [c, 0.4], b: [c, 7.6], nom: '(d)', couleur: 'jaune' } : { t: 'droite', a: [0.4, 4], b: [11.6, 4], nom: '(d)', couleur: 'jaune' }
  const reflet = (p: Pt): Pt => (vertical ? [2 * c - p[0], p[1]] : [p[0], 8 - p[1]])
  const ecart = (p: Pt) => Math.abs(vertical ? p[0] - c : p[1] - 4)
  const diagnostic = (a: Pt) => (r: Pt) => ((vertical ? r[1] === a[1] : r[0] === a[0]) ? 'transformations-axe-distance' : 'transformations-axe')
  const indice = 'Le symétrique est juste en face, de l\'autre côté de la droite, à la même distance.'
  if (niv <= 1) {
    const k = signe() * alea(1, vertical ? 4 : 3)
    const a: Pt = vertical ? [c + k, alea(1, 7)] : [alea(1, 11), 4 + k]
    return {
      ...base,
      consigne: 'Clique sur le symétrique du point A par rapport à la droite (d).',
      figure: { type: 'geo', vue: VUE, grille: true, elements: [axeD, { t: 'point', p: a, nom: 'A', cote: vertical ? (k > 0 ? 'ne' : 'no') : k > 0 ? 'ne' : 'se', couleur: 'cyan' }] },
      attendu: `En face de A, à ${carreaux(Math.abs(k))} de l'autre côté de (d)`,
      solution: reflet(a).join(';'),
      verifier: verifPoint(reflet(a), diagnostic(a), 'transformations-axe'),
      explication: `Le point A est à ${carreaux(Math.abs(k))} de la droite (d). Son symétrique est juste en face, de l'autre côté de (d), à ${carreaux(Math.abs(k))} aussi : si on pliait la feuille le long de (d), les deux points se toucheraient.`,
      indice,
    }
  }
  // Niveau 2 : le sommet d'un triangle.
  const s = signe()
  const t = jusqua(
    () => ({ pts: [0, 1, 2].map((): Pt => (vertical ? [c + s * alea(1, 4), alea(1, 7)] : [alea(2, 10), 4 + s * alea(1, 3)])), i: alea(0, 2) }),
    (x) => Math.abs(croise(moins(x.pts[1], x.pts[0]), moins(x.pts[2], x.pts[0]))) >= 4 && ecart(x.pts[x.i]) >= 2,
    { pts: (vertical ? [[c + s, 2], [c + 3 * s, 3], [c + 2 * s, 6]] : [[3, 4 + s], [7, 4 + 2 * s], [5, 4 + 3 * s]]) as Pt[], i: 1 },
  )
  const noms = choix(NOMS_TRIANGLES), nom = noms[t.i], a = t.pts[t.i], k = ecart(a)
  return {
    ...base,
    consigne: `Clique sur le symétrique du sommet ${nom} par rapport à la droite (d).`,
    figure: { type: 'geo', vue: VUE, grille: true, elements: [axeD, { t: 'polygone', pts: t.pts, couleur: 'cyan', rempli: true }, ...sommets(t.pts, noms, 'cyan')] },
    attendu: `En face de ${nom}, à ${carreaux(k)} de l'autre côté de (d)`,
    solution: reflet(a).join(';'),
    verifier: verifPoint(reflet(a), diagnostic(a), 'transformations-axe'),
    explication: `Le sommet ${nom} est à ${carreaux(k)} de la droite (d). Son symétrique est juste en face, de l'autre côté de (d), à ${carreaux(k)} aussi : si on pliait la feuille le long de (d), les deux points se toucheraient.`,
    indice,
  }
}

// ───────────────────────── Automatisme 2 : reconnaître le symétrique par rapport à une droite ─────────────────────────

const autoAxialeFigure: Generateur = (niv) => {
  const s = scene()
  const vertical = niv <= 1 ? true : pile()
  const miroir: Place = vertical ? 'V' : 'H', autre: Place = vertical ? 'H' : 'V'
  const AUCUNE = 'Aucune des trois'
  // Niveau 3 : une fois sur trois environ, la figure placée en face a seulement glissé, et aucune ne convient.
  const piege = niv >= 3 && Math.random() < 0.35
  const dessins: Record<Place, Pt[]> = { V: s.V, H: s.H, C: s.C }
  if (piege) dessins[miroir] = s.glisse[miroir]
  else if (niv >= 2) dessins[autre] = s.glisse[autre]
  const ordre = melange<Place>(['V', 'H', 'C'])
  const nom = (p: Place) => `Figure ${ordre.indexOf(p) + 1}`
  const bonne = piege ? AUCUNE : nom(miroir)
  const erreurs: Record<string, string> = { [nom('C')]: 'transformations-axiale', [nom(autre)]: niv >= 2 && !piege ? 'transformations-glisse' : 'transformations-axe' }
  if (piege) erreurs[nom(miroir)] = 'transformations-glisse'
  return {
    gen: 'auto-axiale-figure', obj: O('a2'), kind: 'qcm',
    consigne: 'Quelle figure orange est le symétrique de la figure bleue par rapport à la droite (d) ?',
    figure: { type: 'geo', vue: VUE, grille: true, elements: [axe(vertical), polygone(s.bleu, 'cyan'), ...ordre.flatMap((p) => [polygone(dessins[p], 'orange'), nomFigure(dessins[p], nom(p))])] },
    choix: niv >= 3 ? ['Figure 1', 'Figure 2', 'Figure 3', AUCUNE] : ['Figure 1', 'Figure 2', 'Figure 3'],
    attendu: bonne,
    verifier: qcm(bonne, 'transformations-axe', erreurs),
    explication: piege
      ? `La ${nom(miroir).toLowerCase()} est bien en face de la figure bleue, mais elle est exactement dans le même sens : elle a seulement glissé, alors qu'un pliage l'aurait retournée comme dans un miroir. Les deux autres ne sont pas en face de la figure bleue, de l'autre côté de (d). Aucune ne convient.`
      : `Si on plie la feuille le long de (d), la figure bleue vient se poser exactement sur la ${nom(miroir).toLowerCase()} : chaque sommet est en face de son image, à la même distance de (d). La ${nom('C').toLowerCase()} est la figure bleue après un demi-tour (symétrie centrale), pas après un pliage.${niv >= 2 ? ` La ${nom(autre).toLowerCase()} est dans le même sens que la figure bleue : elle a seulement glissé.` : ''}`,
    indice: 'Imagine que tu plies la feuille le long de (d) : où se pose la figure bleue, et dans quel sens ?',
  }
}

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  'sym-point': symPoint, 'sym-centre': symCentre, 'sym-mesure': symMesure, 'sym-reconnaitre': symReconnaitre,
  'prop-mesure': propMesure, 'prop-vrai-faux': propVraiFaux, 'prop-segment': propSegment, 'centre-figure': centreFigure, probleme,
  'auto-axiale-point': autoAxialePoint, 'auto-axiale-figure': autoAxialeFigure,
}

/** Pour chaque objectif, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['sym-point', 'sym-centre', 'sym-mesure', 'sym-reconnaitre'],
  [O(2)]: ['prop-mesure', 'prop-vrai-faux', 'prop-segment', 'centre-figure', 'probleme'],
  [O('a1')]: ['auto-axiale-point'],
  [O('a2')]: ['auto-axiale-figure'],
}

export const AUTOMATISMES = [O('a1'), O('a2')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les dix questions du test de départ : les grandes idées du chapitre, aux niveaux 1 et 2. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O(1), 1, 'sym-point'), questionPour(O(1), 2, 'sym-point'), questionPour(O(1), 1, 'sym-centre'),
    questionPour(O(1), 1, 'sym-mesure'), questionPour(O(1), 2, 'sym-reconnaitre'),
    questionPour(O(2), 1, 'prop-mesure'), questionPour(O(2), 2, 'prop-mesure'), questionPour(O(2), 2, 'prop-vrai-faux'),
    questionPour(O(2), 1, 'centre-figure'), questionPour(O(2), 1, 'probleme'),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'Construire un symétrique par demi-tour',
  [O(2)]: 'Utiliser les propriétés du demi-tour',
  [O('a1')]: 'Symétrie axiale : placer un symétrique',
  [O('a2')]: 'Symétrie axiale : reconnaître la figure',
}
