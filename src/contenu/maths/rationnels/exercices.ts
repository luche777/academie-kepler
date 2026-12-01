// Chapitre « Nombres rationnels » : les questions, fabriquées au hasard, et le diagnostic de chaque erreur.
// Chaque générateur est rattaché à un objectif officiel du programme (nombres-rationnels.1 à .3) ou à un automatisme (.a1 à .a3).
// Dans tout le chapitre, les fractions sont positives : les fractions négatives ne sont pas au programme de 5e.

import type { Generateur, Question } from '../../../moteur/types'
import { alea, choix, fmt, frac, irreductible, melange, pgcd, pile, ppcm } from '../../../moteur/nombres'
import { fraction, multi, numerique, qcm } from '../../../moteur/verif'
import { tirer } from '../../outils'

const O = (n: number | string) => `nombres-rationnels.${n}`

/** Les erreurs que le chapitre sait reconnaître, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  'rationnels-denominateur': {
    titre: 'Un grand dénominateur ne fait pas une grande fraction',
    conseil: 'Le dénominateur dit en combien de parts on partage : plus il est grand, plus chaque part est petite. Un huitième est plus petit qu\'un tiers.',
  },
  'rationnels-sans-reduire': {
    titre: 'Tu as comparé sans mettre au même dénominateur',
    conseil: 'On ne compare les numérateurs que si les parts ont la même taille : écris d\'abord les deux fractions avec le même dénominateur.',
  },
  'rationnels-comparaison': {
    titre: 'L\'ordre des fractions n\'est pas le bon',
    conseil: 'Écris les fractions avec le même dénominateur, puis compare les numérateurs.',
  },
  'rationnels-num-den': {
    titre: 'Tu as calculé en haut et en bas séparément',
    conseil: 'On n\'additionne et on ne soustrait jamais les dénominateurs : ils donnent la taille des parts. Mets les fractions au même dénominateur, puis calcule seulement avec les numérateurs.',
  },
  'rationnels-numerateur-oublie': {
    titre: 'Le dénominateur a changé, mais pas le numérateur',
    conseil: 'Quand tu multiplies le dénominateur par un nombre, multiplie aussi le numérateur par ce nombre : sinon, ce n\'est plus la même fraction.',
  },
  'rationnels-entier': {
    titre: 'L\'entier n\'a pas été transformé en fraction',
    conseil: 'Avant de calculer, écris l\'entier avec le bon dénominateur : avec des cinquièmes, 1 = 5/5, 2 = 10/5, 3 = 15/5.',
  },
  'rationnels-reste': {
    titre: 'Tu as trouvé la part déjà prise, pas ce qui reste',
    conseil: 'Relis la question. Pour trouver ce qui reste, il faut encore soustraire la part prise du tout, qui vaut 1.',
  },
  'rationnels-ajouter': {
    titre: 'Tu as ajouté au lieu de multiplier',
    conseil: 'Pour obtenir une fraction égale, on multiplie (ou on divise) le numérateur et le dénominateur par le même nombre. Ajouter le même nombre en haut et en bas change la fraction.',
  },
  'rationnels-virgule': {
    titre: 'Le trait de fraction n\'est pas une virgule',
    conseil: 'Le trait de fraction veut dire « divisé par » : 3/4, c\'est 3 ÷ 4 = 0,75, et non 3,4.',
  },
  'rationnels-inverse': {
    titre: 'Le numérateur et le dénominateur sont inversés',
    conseil: 'Le quotient de 7 par 3 s\'écrit 7/3 : le nombre que l\'on partage va en haut, le nombre de parts en bas.',
  },
  'rationnels-multiple': {
    titre: 'C\'est un multiple commun, mais pas le plus petit',
    conseil: 'Récite la table du plus grand des deux nombres et arrête-toi au premier résultat qui est aussi dans l\'autre table.',
  },
}

// ───────────────────────── Outils sur les fractions ─────────────────────────

/** Une fraction : [numérateur, dénominateur]. */
type Fr = [number, number]

const f = (x: Fr) => frac(x[0], x[1])
/** Positif si a > b, négatif si a < b, nul si les deux fractions sont égales. */
const croise = (a: Fr, b: Fr) => a[0] * b[1] - b[0] * a[1]
const signe = (a: Fr, b: Fr) => (croise(a, b) < 0 ? '<' : croise(a, b) > 0 ? '>' : '=')
/** La fraction a écrite avec le dénominateur m (m est un multiple de son dénominateur). */
const sur = (a: Fr, m: number): Fr => [a[0] * (m / a[1]), m]
/** Un numérateur au hasard, plus petit que d et sans diviseur commun avec lui : la fraction est irréductible. */
function num(d: number): number {
  let n = alea(1, d - 1)
  while (pgcd(n, d) !== 1) n = alea(1, d - 1)
  return n
}
const maj = (s: string) => s[0].toUpperCase() + s.slice(1)
const s = (n: number) => (n > 1 ? 's' : '')

/** « ‹6/8› = ‹3/4› » si la fraction se simplifie, « ‹5/6› » sinon. */
function ecrire(n: number, d: number): string {
  const [sn, sd] = irreductible(n, d)
  return sd === d ? frac(n, d) : `${frac(n, d)} = ${sd === 1 ? sn : frac(sn, sd)}`
}
const simplification = (n: number, d: number) => (irreductible(n, d)[1] === d ? '' : ` On peut simplifier : ${ecrire(n, d)}.`)

/** Dénominateurs dont l'un est un multiple simple de l'autre. */
const MULTIPLES_SIMPLES: Fr[] = [[2, 4], [2, 6], [2, 8], [3, 6], [4, 8], [5, 10], [2, 10], [3, 9]]
/** Dénominateurs « quelconques » : aucun n'est un multiple de l'autre. */
const QUELCONQUES: Fr[] = [[2, 3], [2, 5], [2, 7], [3, 4], [3, 5], [3, 7], [3, 8], [4, 5], [4, 7], [5, 6], [2, 9], [3, 10], [4, 9], [5, 8], [4, 6], [6, 8], [6, 9], [4, 10], [6, 10], [8, 12], [9, 12], [10, 15]]

/** Les deux fractions écrites avec leur plus petit dénominateur commun, et la phrase qui le dit. */
function auMemeDenominateur(a: Fr, b: Fr) {
  const m = ppcm(a[1], b[1])
  const A = sur(a, m), B = sur(b, m)
  const conv = (x: Fr, X: Fr) => (x[1] === m ? '' : `${f(x)} = ${f(X)} (numérateur et dénominateur multipliés par ${m / x[1]})`)
  return { m, A, B, phrase: [conv(a, A), conv(b, B)].filter(Boolean).join(' et ') }
}

// ───────────────────────── Objectif 1 : comparer des fractions ─────────────────────────

/**
 * Deux fractions à comparer. Niveau 1 : même dénominateur ou même numérateur. Niveau 2 : un dénominateur multiple de l'autre.
 * Niveau 3 : dénominateurs quelconques. « part » : deux parts d'un tout (numérateur d'au moins 2, fraction inférieure à 1).
 */
function paireAComparer(niv: number, part = false): [Fr, Fr] {
  const nMin = part ? 2 : 1
  for (let essai = 0; essai < 400; essai++) {
    let a: Fr, b: Fr
    if (niv <= 1) {
      if (pile()) {
        const d = alea(part ? 5 : 3, 12)
        a = [alea(nMin, part ? d - 1 : d + 2), d]; b = [alea(nMin, part ? d - 1 : d + 2), d]
      } else {
        const n = alea(nMin, part ? 5 : 7)
        a = [n, alea(2, 12)]; b = [n, alea(2, 12)]
      }
    } else if (niv === 2) {
      const d = alea(part ? 3 : 2, 6), k = alea(2, 4), n = alea(nMin, part ? d - 1 : d + 1)
      a = [n, d]; b = [n * k + choix([-2, -1, -1, 0, 1, 1, 2]), d * k]
    } else if (!part && alea(1, 4) === 1) {
      // L'une est plus grande que 1, l'autre plus petite : inutile de chercher un dénominateur commun.
      const [d1, d2] = choix(QUELCONQUES)
      a = [d1 + alea(1, d1 - 1), d1]; b = [alea(1, d2 - 1), d2]
    } else {
      const [d1, d2] = melange(choix(QUELCONQUES))
      const n = alea(nMin, d1 - 1)
      a = [n, d1]; b = [Math.round((n * d2) / d1) + choix([-1, 0, 1]), d2]
    }
    const correcte = (x: Fr) => x[0] >= nMin && x[0] !== x[1] && (!part || x[0] < x[1])
    if (!correcte(a) || !correcte(b) || (a[0] === b[0] && a[1] === b[1])) continue
    return pile() ? [a, b] : [b, a]
  }
  return [[2, 3], [3, 4]]
}

function expliquerComparaison(a: Fr, b: Fr): string {
  const sg = signe(a, b)
  const fin = `${f(a)} ${sg} ${f(b)}`
  if (a[1] === b[1]) return `Les deux fractions ont le même dénominateur : les parts ont la même taille, il suffit de comparer les numérateurs. ${a[0]} ${sg} ${b[0]}, donc ${fin}.`
  if (a[0] === b[0]) {
    const petit = Math.min(a[1], b[1]), grand = Math.max(a[1], b[1])
    return `Les deux fractions ont le même numérateur : ${a[0]} part${s(a[0])} de chaque côté. Mais quand on partage en ${grand}, les parts sont plus petites que quand on partage en ${petit}. Donc ${fin}.`
  }
  if ((a[0] - a[1]) * (b[0] - b[1]) < 0) {
    const [haut, bas] = a[0] > a[1] ? [a, b] : [b, a]
    return `${f(haut)} est plus grand que 1 (car ${haut[0]} > ${haut[1]}) et ${f(bas)} est plus petit que 1 (car ${bas[0]} < ${bas[1]}). Donc ${fin}.`
  }
  const { m, A, B, phrase } = auMemeDenominateur(a, b)
  return `On écrit les fractions avec le même dénominateur, ${m} : ${phrase}. ${sg === '=' ? `Les numérateurs sont égaux, donc ${fin}.` : `Comme ${A[0]} ${sg} ${B[0]}, on a ${fin}.`}`
}

/** Pour chaque mauvais signe, l'erreur qu'il révèle. */
function diagnosticComparaison(a: Fr, b: Fr): Record<string, string> {
  const bonne = signe(a, b)
  const parDen = a[1] < b[1] ? '<' : a[1] > b[1] ? '>' : ''
  const parNum = a[0] < b[0] ? '<' : a[0] > b[0] ? '>' : ''
  const e: Record<string, string> = {}
  for (const c of ['<', '>', '=']) {
    if (c === bonne) continue
    e[c] = a[0] === b[0] && c === parDen ? 'rationnels-denominateur'
      : a[1] !== b[1] && (c === parNum || c === parDen) ? 'rationnels-sans-reduire'
      : 'rationnels-comparaison'
  }
  return e
}

const indiceComparaison = (a: Fr, b: Fr) =>
  a[1] === b[1] ? 'Les parts ont la même taille : qui en a le plus ?'
  : a[0] === b[0] ? 'Il y a autant de parts de chaque côté. Mais lesquelles sont les plus grandes ?'
  : 'Écris les deux fractions avec le même dénominateur, ou compare chacune à 1.'

const comparer: Generateur = (niv) => {
  const [a, b] = paireAComparer(niv)
  const bonne = signe(a, b)
  return {
    gen: 'comparer', obj: O(1), kind: 'qcm',
    consigne: 'Quel signe faut-il mettre entre ces deux fractions ?',
    calcul: `${f(a)} … ${f(b)}`,
    choix: ['<', '>', '='],
    attendu: `${f(a)} ${bonne} ${f(b)}`,
    solution: bonne,
    verifier: qcm(bonne, 'rationnels-comparaison', diagnosticComparaison(a, b)),
    explication: expliquerComparaison(a, b),
    indice: indiceComparaison(a, b),
  }
}

const DUELS: { t: (A: string, B: string) => string; n1: string; n2: string; eg: string }[] = [
  { t: (A, B) => `Deux réservoirs d'eau identiques : le réservoir Alpha est rempli aux ${A}, le réservoir Bêta aux ${B}. Lequel contient le plus d'eau ?`, n1: 'le réservoir Alpha', n2: 'le réservoir Bêta', eg: 'ils contiennent autant d\'eau' },
  { t: (A, B) => `Lina et Noé jouent au même jeu vidéo. Lina a terminé les ${A} de la quête, Noé les ${B}. Qui est le plus avancé ?`, n1: 'Lina', n2: 'Noé', eg: 'ils en sont au même point' },
  { t: (A, B) => `Pendant le même match de foot, Sacha a joué les ${A} du temps et Malo les ${B}. Qui a joué le plus longtemps ?`, n1: 'Sacha', n2: 'Malo', eg: 'ils ont joué aussi longtemps' },
  { t: (A, B) => `Deux pizzas de même taille. Yuki a mangé les ${A} de la sienne, Tom les ${B} de la sienne. Qui a mangé le plus de pizza ?`, n1: 'Yuki', n2: 'Tom', eg: 'ils en ont mangé autant' },
  { t: (A, B) => `Deux drakkars font la même traversée. Celui de Ragnar a parcouru les ${A} du trajet, celui de Freya les ${B}. Lequel est le plus avancé ?`, n1: 'le drakkar de Ragnar', n2: 'le drakkar de Freya', eg: 'ils sont au même point' },
  { t: (A, B) => `Deux apprentis samouraïs répètent le même enchaînement au sabre. Kenji en connaît les ${A}, Aiko les ${B}. Qui en connaît le plus ?`, n1: 'Kenji', n2: 'Aiko', eg: 'ils en connaissent autant' },
  { t: (A, B) => `Deux rovers identiques partent avec la batterie pleine. Le soir, il reste les ${A} de la batterie au rover Cyan et les ${B} au rover Ocre. Lequel a le plus d'énergie en réserve ?`, n1: 'le rover Cyan', n2: 'le rover Ocre', eg: 'ils en ont autant' },
]

const duel: Generateur = (niv) => {
  const [a, b] = paireAComparer(niv, true)
  const d = choix(DUELS)
  const sg = signe(a, b)
  const bonne = sg === '>' ? d.n1 : sg === '<' ? d.n2 : d.eg
  const diag = diagnosticComparaison(a, b)
  const parChoix: Record<string, string> = {}
  for (const [c, nom] of [['>', d.n1], ['<', d.n2], ['=', d.eg]]) if (diag[c]) parChoix[maj(nom)] = diag[c]
  return {
    gen: 'duel', obj: O(1), kind: 'qcm',
    consigne: d.t(f(a), f(b)),
    choix: [maj(d.n1), maj(d.n2), maj(d.eg)],
    attendu: maj(bonne),
    verifier: qcm(maj(bonne), 'rationnels-comparaison', parChoix),
    explication: `${expliquerComparaison(a, b)} Réponse : ${bonne}.`,
    indice: indiceComparaison(a, b),
  }
}

/** Trois dénominateurs dont le plus grand est un multiple des deux autres. */
const CHAINES = [[2, 4, 8], [3, 6, 12], [2, 6, 12], [5, 10, 20], [3, 9, 18], [2, 4, 12], [4, 8, 16], [2, 10, 20], [3, 6, 18], [2, 3, 6], [3, 4, 12], [2, 5, 10]]
/** Trois dénominateurs quelconques, avec un dénominateur commun raisonnable. */
const TRIOS = [[2, 3, 4], [3, 4, 6], [2, 3, 5], [3, 4, 8], [4, 5, 10], [3, 5, 6], [6, 8, 12], [2, 3, 8], [4, 6, 9], [4, 6, 8], [2, 5, 6], [6, 9, 12]]

const CONTEXTES_TROIS = {
  grande: [
    'Trois réservoirs identiques : voici la fraction de chacun qui est remplie d\'eau. Quelle fraction est celle du réservoir le plus rempli ?',
    'Trois joueurs font la même quête : voici la fraction de la quête que chacun a terminée. Quelle fraction est celle du joueur le plus avancé ?',
    'Trois chevaliers assiègent le même château : voici la fraction du rempart que chacun a franchie. Quelle fraction est celle du chevalier le plus avancé ?',
  ],
  petite: [
    'Trois vaisseaux identiques : voici la fraction du réservoir de carburant qui reste à chacun. Quelle fraction est celle du vaisseau qui a le moins de carburant ?',
    'Trois archers tirent le même nombre de flèches : voici la fraction des flèches que chacun a mises dans la cible. Quelle fraction est celle de l\'archer le moins précis ?',
    'Trois pizzas de même taille : voici la fraction de chacune qui a été mangée. Quelle fraction est celle de la pizza la moins entamée ?',
  ],
}

const plusGrande: Generateur = (niv) => {
  const grande = pile()
  let fs: Fr[] = [[1, 2], [2, 3], [3, 4]], m = 12
  for (let essai = 0; essai < 400; essai++) {
    let t: Fr[]
    if (niv <= 1) {
      if (pile()) { const d = alea(4, 12); t = [0, 1, 2].map(() => [alea(1, d + 2), d]) }
      else { const n = alea(1, 6); t = [0, 1, 2].map(() => [n, alea(2, 12)]) }
    } else t = choix(niv === 2 ? CHAINES : TRIOS).map((d) => [alea(1, d - 1), d])
    const mm = t.reduce((x, y) => ppcm(x, y[1]), 1)
    const v = t.map((x) => sur(x, mm)[0])
    if (new Set(v).size < 3 || t.some((x) => x[0] === x[1])) continue
    if (niv >= 2 && Math.max(...v) - Math.min(...v) > mm / 2) continue
    fs = melange(t); m = mm
    break
  }
  const ranges = [...fs].sort(croise)
  const bonne = grande ? ranges[2] : ranges[0]
  const memeDen = fs.every((x) => x[1] === fs[0][1]), memeNum = fs.every((x) => x[0] === fs[0][0])
  const denExtreme = grande ? Math.max(...fs.map((x) => x[1])) : Math.min(...fs.map((x) => x[1]))
  const numExtreme = grande ? Math.max(...fs.map((x) => x[0])) : Math.min(...fs.map((x) => x[0]))
  const parChoix: Record<string, string> = {}
  for (const x of fs) {
    if (x === bonne) continue
    parChoix[f(x)] = memeNum && x[1] === denExtreme ? 'rationnels-denominateur'
      : !memeDen && !memeNum && (x[1] === denExtreme || x[0] === numExtreme) ? 'rationnels-sans-reduire'
      : 'rationnels-comparaison'
  }
  const mot = grande ? 'grand' : 'petit'
  const explication = memeDen
    ? `Les trois fractions ont le même dénominateur : on compare les numérateurs. Le plus ${mot} est ${bonne[0]}, donc la plus ${mot}e fraction est ${f(bonne)}.`
    : memeNum
      ? `Les trois fractions ont le même numérateur (${bonne[0]}). Plus le dénominateur est grand, plus les parts sont petites : la plus ${mot}e fraction est celle qui a le plus ${grande ? 'petit' : 'grand'} dénominateur, ${f(bonne)}.`
      : `On écrit les trois fractions avec le même dénominateur, ${m} : ${fs.map((x) => (x[1] === m ? f(x) : `${f(x)} = ${f(sur(x, m))}`)).join(' ; ')}. Le plus ${mot} numérateur est ${sur(bonne, m)[0]} : la réponse est ${f(bonne)}.`
  const contexte = niv >= 2 && pile()
  return {
    gen: 'plus-grande', obj: O(1), kind: 'qcm',
    consigne: contexte ? choix(CONTEXTES_TROIS[grande ? 'grande' : 'petite']) : `Quelle est la plus ${mot}e de ces trois fractions ?`,
    choix: fs.map(f),
    attendu: f(bonne),
    verifier: qcm(f(bonne), 'rationnels-comparaison', parChoix),
    explication,
    indice: memeDen ? 'Même dénominateur : les parts ont la même taille.' : memeNum ? 'Même nombre de parts : cherche où les parts sont les plus grandes.' : `Écris les trois fractions avec le dénominateur ${m}.`,
  }
}

const tri: Generateur = (niv) => {
  const plus = pile()
  let ref: Fr = [1, 2], cs: Fr[] = [[1, 3], [2, 3], [3, 5], [2, 5], [5, 8]]
  for (let essai = 0; essai < 400; essai++) {
    let r: Fr, t: Fr[]
    if (niv <= 1) {
      r = [1, 1]
      t = [0, 1, 2, 3, 4].map(() => { const d = alea(2, 9); return [alea(1, 2 * d - 1), d] })
    } else if (niv === 2) {
      r = [1, 2]
      t = [0, 1, 2, 3, 4].map(() => { const d = alea(3, 12); return [Math.floor(d / 2) + choix([-1, 0, 1, 2]), d] })
    } else {
      const d = choix([3, 4, 5, 6])
      r = [num(d), d]
      t = melange([1, 2, 3, 4, 5]).map((k) => [r[0] * k + choix([-2, -1, 1, 2]), d * k])
    }
    const bons = t.filter((x) => (plus ? croise(x, r) > 0 : croise(x, r) < 0)).length
    if (t.some((x) => x[0] < 1 || x[0] === x[1] || croise(x, r) === 0) || new Set(t.map(f)).size < 5 || bons < 1 || bons > 4) continue
    ref = r; cs = t
    break
  }
  const bons = cs.filter((x) => (plus ? croise(x, ref) > 0 : croise(x, ref) < 0))
  const mot = plus ? 'plus grandes' : 'plus petites'
  const reference = niv <= 1 ? '1' : f(ref)
  const explication =
    niv <= 1 ? `Une fraction est plus grande que 1 quand son numérateur est plus grand que son dénominateur, et plus petite que 1 dans le cas contraire. ${bons.length === 1 ? `La seule fraction ${plus ? 'plus grande' : 'plus petite'} que 1 est donc ${f(bons[0])}` : `Les fractions ${mot} que 1 sont donc : ${bons.map(f).join(' ; ')}`}.`
    : niv === 2 ? `On compare chaque numérateur à la moitié du dénominateur : ${cs.map((x) => `${f(x)} ${signe(x, ref)} ${f(ref)} car ${x[0]} ${signe(x, ref)} ${fmt(x[1] / 2)}`).join(' ; ')}.`
    : `On écrit ${f(ref)} avec le dénominateur de chaque fraction, puis on compare les numérateurs : ${cs.map((x) => `${f(x)} ${signe(x, ref)} ${f(sur(ref, x[1]))}`).join(' ; ')}.`
  return {
    gen: 'tri', obj: O(1), kind: 'multi',
    consigne: `Coche toutes les fractions ${mot} que ${reference}.`,
    choix: cs.map(f),
    attendu: bons.map(f).join('|'),
    verifier: multi(bons.map(f), 'rationnels-comparaison'),
    explication,
    indice: niv <= 1 ? 'Dans chaque fraction, compare le numérateur et le dénominateur.' : niv === 2 ? 'Pour chaque fraction : le numérateur dépasse-t-il la moitié du dénominateur ?' : `Écris ${f(ref)} avec le même dénominateur que la fraction que tu examines.`,
  }
}

// ───────────────────────── Objectif 2 : additionner et soustraire ─────────────────────────

/**
 * Deux fractions à additionner ou soustraire. Niveau 1 : même dénominateur, ou un dénominateur multiple simple de l'autre.
 * Niveau 2 : un dénominateur multiple de l'autre. Niveau 3 : dénominateurs quelconques.
 */
function paireACalculer(niv: number): [Fr, Fr] {
  if (niv <= 1 && pile()) {
    const d = alea(3, 12)
    return [[alea(1, d - 1), d], [alea(1, d - 1), d]]
  }
  const [b, d] = niv <= 1 ? choix(MULTIPLES_SIMPLES) : niv === 2 ? (() => { const x = alea(2, 6); return [x, x * alea(2, 4)] })() : choix(QUELCONQUES)
  const p: Fr[] = [[num(b), b], [num(d), d]]
  return pile() ? [p[0], p[1]] : [p[1], p[0]]
}

function expliquerCalcul(a: Fr, b: Fr, op: '+' | '−'): string {
  const { m, A, B, phrase } = auMemeDenominateur(a, b)
  const N = op === '+' ? A[0] + B[0] : A[0] - B[0]
  if (a[1] === b[1])
    return `Les deux fractions ont le même dénominateur : on ${op === '+' ? 'additionne' : 'soustrait'} les numérateurs et on garde le dénominateur. ${f(a)} ${op} ${f(b)} = ${frac(`${a[0]} ${op} ${b[0]}`, m)} = ${frac(N, m)}.${simplification(N, m)}`
  const debut = m === a[1] || m === b[1]
    ? `${m} est un multiple de ${m === a[1] ? b[1] : a[1]} : on écrit ${phrase}`
    : `On écrit d'abord les fractions avec le même dénominateur, ${m} (un multiple de ${a[1]} et de ${b[1]}) : ${phrase}`
  return `${debut}. Puis ${f(A)} ${op} ${f(B)} = ${frac(N, m)}.${simplification(N, m)}`
}

/** Reconnaît les deux erreurs classiques : calcul séparé « en haut » et « en bas », ou dénominateur changé sans le numérateur. */
function piegeCalcul(a: Fr, b: Fr, op: '+' | '−') {
  const sg = op === '+' ? 1 : -1
  const m = ppcm(a[1], b[1])
  const n = a[0] + sg * b[0]
  return ([rn, rd]: [number, number]) =>
    rn === n && rd === Math.abs(a[1] + sg * b[1]) ? 'rationnels-num-den'
    : a[1] !== b[1] && rn === n && (rd === m || rd === a[1] * b[1]) ? 'rationnels-numerateur-oublie'
    : undefined
}

function calculDeFractions(gen: string, a: Fr, b: Fr, op: '+' | '−'): Question {
  const { m, A, B } = auMemeDenominateur(a, b)
  const N = op === '+' ? A[0] + B[0] : A[0] - B[0]
  return {
    gen, obj: O(2), kind: 'fraction',
    consigne: 'Calcule. Donne le résultat sous forme de fraction.',
    calcul: `${f(a)} ${op} ${f(b)}`,
    attendu: ecrire(N, m),
    solution: `${N}/${m}`,
    verifier: fraction(N, m, { piege: piegeCalcul(a, b, op) }),
    explication: expliquerCalcul(a, b, op),
    indice: a[1] === b[1] ? 'Les parts ont déjà la même taille : il suffit de les compter.' : 'On ne calcule qu\'avec des parts de même taille : écris d\'abord les deux fractions avec le même dénominateur.',
  }
}

const somme: Generateur = (niv) => {
  const [a, b] = paireACalculer(niv)
  return calculDeFractions('somme', a, b, '+')
}

const difference: Generateur = (niv) => {
  let [a, b] = paireACalculer(niv)
  while (croise(a, b) === 0) [a, b] = paireACalculer(niv)
  if (croise(a, b) < 0) [a, b] = [b, a]
  return calculDeFractions('difference', a, b, '−')
}

const entierFraction: Generateur = (niv) => {
  const base = { gen: 'entier-fraction', obj: O(2), kind: 'fraction' as const, consigne: 'Calcule. Donne le résultat sous forme de fraction.' }
  if (niv >= 3 && pile()) {
    // 1 − a/b − c/d : ce qui reste d'un tout quand on en a pris deux parts.
    let [a, b] = paireACalculer(3)
    while (a[0] * b[1] + b[0] * a[1] >= a[1] * b[1]) [a, b] = paireACalculer(3)
    const { m, A, B } = auMemeDenominateur(a, b)
    const N = m - A[0] - B[0]
    return {
      ...base,
      calcul: `1 − ${f(a)} − ${f(b)}`,
      attendu: ecrire(N, m),
      solution: `${N}/${m}`,
      verifier: fraction(N, m),
      explication: `On écrit tout avec le dénominateur ${m} : 1 = ${frac(m, m)}, ${f(a)} = ${f(A)} et ${f(b)} = ${f(B)}. Donc 1 − ${f(a)} − ${f(b)} = ${frac(`${m} − ${A[0]} − ${B[0]}`, m)} = ${frac(N, m)}.${simplification(N, m)}`,
      indice: `Cherche un dénominateur commun à ${a[1]} et ${b[1]}, puis écris 1 avec ce dénominateur.`,
    }
  }
  let e: number, n: number, d: number, plus = false
  if (niv <= 1) { e = 1; d = alea(3, 12); n = alea(1, d - 1) }
  else if (niv === 2) { e = alea(2, 5); d = alea(2, 9); n = num(d); plus = pile() }
  else { e = alea(2, 4); d = alea(2, 8); n = d + num(d) }
  const N = plus ? e * d + n : e * d - n
  const op = plus ? '+' : '−'
  const calcul = plus && pile() ? `${f([n, d])} + ${e}` : `${e} ${op} ${f([n, d])}`
  const naif = Math.abs(plus ? e + n : e - n)
  return {
    ...base,
    calcul,
    attendu: ecrire(N, d),
    solution: `${N}/${d}`,
    verifier: fraction(N, d, { piege: ([rn, rd]) => (rn === naif && rd === d ? 'rationnels-entier' : undefined) }),
    explication: `On écrit ${e} avec le dénominateur ${d} : ${e} = ${frac(e * d, d)}${e === 1 ? ` (${d} parts sur ${d})` : ` (car ${e} × ${d} = ${e * d})`}. Le calcul devient ${plus ? `${frac(e * d, d)} + ${f([n, d])}` : `${frac(e * d, d)} − ${f([n, d])}`} = ${frac(N, d)}.${simplification(N, d)}`,
    indice: `Écris d'abord ${e} comme une fraction de dénominateur ${d}.`,
  }
}

const PRENOMS = ['Ada', 'Bilal', 'Chloé', 'Dario', 'Emi', 'Farid', 'Gaëlle', 'Hugo', 'Inès', 'Jules', 'Kenza', 'Liam', 'Maya', 'Nils']

const quiARaison: Generateur = (niv) => {
  const moins = niv >= 3 && pile()
  const op = moins ? '−' : '+'
  const sg = moins ? -1 : 1
  let a: Fr = [3, 4], b: Fr = [1, 3]
  for (let essai = 0; essai < 400; essai++) {
    let [x, y] = paireACalculer(niv)
    if (croise(x, y) < 0) [x, y] = [y, x]
    if (x[1] === y[1] || (moins && x[0] <= y[0])) continue
    const mm = ppcm(x[1], y[1])
    // Les trois résultats proposés doivent avoir trois valeurs différentes.
    const juste: Fr = [sur(x, mm)[0] + sg * sur(y, mm)[0], mm]
    const f1: Fr = [x[0] + sg * y[0], Math.abs(x[1] + sg * y[1])], f2: Fr = [x[0] + sg * y[0], mm]
    if (croise(juste, f1) === 0 || croise(juste, f2) === 0 || croise(f1, f2) === 0) continue
    ;[a, b] = moins || pile() ? [x, y] : [y, x]
    break
  }
  const { m, A, B, phrase } = auMemeDenominateur(a, b)
  const N = A[0] + sg * B[0]
  const n = a[0] + sg * b[0]
  const [p1, p2, p3] = melange(PRENOMS)
  const bonne = `${p1} : ${frac(N, m)}`
  const fausse1 = `${p2} : ${frac(n, Math.abs(a[1] + sg * b[1]))}`
  const fausse2 = `${p3} : ${frac(n, m)}`
  const grand = croise(a, b) > 0 ? a : b
  return {
    gen: 'qui-a-raison', obj: O(2), kind: 'qcm',
    consigne: `Trois cadets ont calculé ${f(a)} ${op} ${f(b)}. Voici leurs résultats. Qui a raison ?`,
    choix: melange([bonne, fausse1, fausse2]),
    attendu: bonne,
    verifier: qcm(bonne, 'calcul', { [fausse1]: 'rationnels-num-den', [fausse2]: 'rationnels-numerateur-oublie' }),
    explication: `On ne calcule qu'avec des parts de même taille : ${phrase}. Donc ${f(a)} ${op} ${f(b)} = ${f(A)} ${op} ${f(B)} = ${frac(N, m)} : ${p1} a raison. ${p2} a ${moins ? 'soustrait' : 'additionné'} les numérateurs entre eux et les dénominateurs entre eux${moins ? '' : ` : c'est impossible, car son résultat est plus petit que ${f(grand)}, alors qu'on a ajouté quelque chose à ${f(grand)}`}. ${p3} a changé le dénominateur sans changer les numérateurs.`,
    indice: 'Avant de calculer, les deux fractions doivent avoir le même dénominateur. Et le résultat doit être plausible.',
  }
}

// ───────────────────────── Objectif 3 : problèmes ─────────────────────────

/** « ‹1/4› » ou « les ‹3/4› » : la fraction telle qu'on la lit dans une phrase. */
const les = (x: Fr) => (x[0] === 1 ? f(x) : `les ${f(x)}`)
const aux = (x: Fr) => (x[0] === 1 ? `au ${f(x)}` : `aux ${f(x)}`)

/** Deux fractions du niveau demandé qui respectent une condition (par exemple : leur somme est inférieure à 1). */
function deuxParts(niv: number, condition: (a: Fr, b: Fr) => boolean): [Fr, Fr] {
  for (let essai = 0; essai < 400; essai++) {
    const [a, b] = paireACalculer(niv)
    if (condition(a, b)) return [a, b]
  }
  return [[1, 2], [1, 3]]
}
const totalSousUn = (a: Fr, b: Fr) => a[0] * b[1] + b[0] * a[1] < a[1] * b[1]
const premiereSuperieure = (a: Fr, b: Fr) => croise(a, b) > 0

/** Les erreurs d'un problème en une étape : mauvaise opération, ou erreur de technique. */
function piegeProbleme(a: Fr, b: Fr, op: '+' | '−') {
  const { m, A, B } = auMemeDenominateur(a, b)
  const autre: Fr = [op === '+' ? Math.abs(A[0] - B[0]) : A[0] + B[0], m]
  const technique = piegeCalcul(a, b, op)
  return (r: [number, number]) => (croise(r, autre) === 0 ? 'modele' : technique(r))
}

const SOMMES: { t: (a: Fr, b: Fr) => string; de: string }[] = [
  { t: (a, b) => `À midi, l'équipage mange ${les(a)} d'une pizza géante. Le soir, il en mange encore ${les(b)}. Quelle fraction de la pizza a été mangée en tout ?`, de: 'de la pizza' },
  { t: (a, b) => `La serre de la base utilise ${les(a)} de la réserve d'eau, et l'équipage ${les(b)}. Quelle fraction de la réserve est utilisée en tout ?`, de: 'de la réserve' },
  { t: (a, b) => `Hier, tu as exploré ${les(a)} de la carte d'un jeu vidéo. Aujourd'hui, tu explores ${les(b)} de la carte, dans des zones nouvelles. Quelle fraction de la carte as-tu explorée en tout ?`, de: 'de la carte' },
  { t: (a, b) => `Des bâtisseurs élèvent le rempart d'un château fort : ${les(a)} du rempart la première année, ${les(b)} la deuxième. Quelle fraction du rempart est construite au bout de deux ans ?`, de: 'du rempart' },
  { t: (a, b) => `Dans la soute d'un vaisseau cargo, les vivres occupent ${les(a)} de la place et le matériel ${les(b)}. Quelle fraction de la soute est occupée ?`, de: 'de la soute' },
  { t: (a, b) => `Pour un gâteau, le cuisinier de la base utilise ${les(a)} d'une tablette de chocolat, puis ${les(b)} de la même tablette pour le glaçage. Quelle fraction de la tablette a-t-il utilisée ?`, de: 'de la tablette' },
]

const DIFFERENCES: { t: (a: Fr, b: Fr) => string; de: string }[] = [
  { t: (a, b) => `Ce matin, le réservoir d'oxygène était rempli ${aux(a)}. Ce soir, il n'est plus rempli qu'${aux(b)}. Quelle fraction du réservoir a été consommée dans la journée ?`, de: 'du réservoir' },
  { t: (a, b) => `Sacha a joué ${les(a)} du match de foot, Malo seulement ${les(b)}. Quelle fraction du match Sacha a-t-il jouée de plus que Malo ?`, de: 'du match' },
  { t: (a, b) => `La barre de vie de ton héros est remplie ${aux(a)}. Un coup de l'ennemi lui fait perdre ${les(b)} de la barre entière. À quelle fraction la barre est-elle remplie maintenant ?`, de: 'de la barre' },
  { t: (a, b) => `Ce soir, un drakkar a parcouru ${les(a)} de sa traversée. Hier soir, il n'en avait parcouru que ${les(b)}. Quelle fraction de la traversée a-t-il parcourue aujourd'hui ?`, de: 'de la traversée' },
  { t: (a, b) => `Au départ d'une sortie sur Mars, ta gourde est remplie ${aux(a)}. Pendant la sortie, tu bois ${les(b)} de la gourde entière. À quelle fraction la gourde est-elle encore remplie ?`, de: 'de la gourde' },
]

const probleme: Generateur = (niv) => {
  const plus = pile()
  const [a, b] = deuxParts(niv, plus ? totalSousUn : premiereSuperieure)
  const p = choix(plus ? SOMMES : DIFFERENCES)
  const op = plus ? '+' : '−'
  const { m, A, B } = auMemeDenominateur(a, b)
  const N = plus ? A[0] + B[0] : A[0] - B[0]
  return {
    gen: 'probleme', obj: O(3), kind: 'fraction',
    consigne: p.t(a, b),
    attendu: `${ecrire(N, m)} ${p.de}`,
    solution: `${N}/${m}`,
    verifier: fraction(N, m, { piege: piegeProbleme(a, b, op) }),
    explication: `${plus ? 'On réunit deux parts du même tout : c\'est une addition' : 'On cherche un écart entre deux parts du même tout : c\'est une soustraction'}, ${f(a)} ${op} ${f(b)}. ${expliquerCalcul(a, b, op)}`,
    indice: 'Fais un schéma : une bande pour le tout, et colorie les parts. Faut-il les réunir ou chercher un écart ?',
  }
}

const RESTES: { t: (a: Fr, b: Fr) => string; de: string }[] = [
  { t: (a, b) => `On partage une pizza. Yuki en mange ${les(a)} et Tom ${les(b)}. Quelle fraction de la pizza reste-t-il ?`, de: 'de la pizza' },
  { t: (a, b) => `La serre utilise ${les(a)} de la réserve d'eau de la base et l'équipage ${les(b)}. Quelle fraction de la réserve reste-t-il ?`, de: 'de la réserve' },
  { t: (a, b) => `Pendant un match de foot, Sacha joue ${les(a)} du temps en attaque et ${les(b)} du temps en défense. Le reste du temps, il est sur le banc des remplaçants. Pendant quelle fraction du match est-il sur le banc ?`, de: 'du match' },
  { t: (a, b) => `Trois vikings se partagent un trésor. Ragnar en prend ${les(a)}, Freya ${les(b)}, et Olaf reçoit tout le reste. Quelle fraction du trésor revient à Olaf ?`, de: 'du trésor' },
  { t: (a, b) => `Un apprenti samouraï partage sa journée d'entraînement : ${les(a)} du temps au sabre, ${les(b)} au tir à l'arc, et le reste à la calligraphie. Quelle fraction de sa journée consacre-t-il à la calligraphie ?`, de: 'de la journée' },
  { t: (a, b) => `Hier, l'ordinateur de bord a téléchargé ${les(a)} d'une mise à jour. Ce matin, il en a téléchargé encore ${les(b)}. Quelle fraction de la mise à jour reste-t-il à télécharger ?`, de: 'de la mise à jour' },
  { t: (a, b) => `Dans la serre, les tomates occupent ${les(a)} de la surface et les salades ${les(b)}. Le reste est planté de pommes de terre. Quelle fraction de la serre est plantée de pommes de terre ?`, de: 'de la serre' },
]

const problemeReste: Generateur = (niv) => {
  const [a, b] = deuxParts(niv, totalSousUn)
  const p = choix(RESTES)
  const { m, A, B, phrase } = auMemeDenominateur(a, b)
  const S = A[0] + B[0], R = m - S
  const technique = piegeCalcul(a, b, '+')
  return {
    gen: 'probleme-reste', obj: O(3), kind: 'fraction',
    consigne: p.t(a, b),
    attendu: `${ecrire(R, m)} ${p.de}`,
    solution: `${R}/${m}`,
    verifier: fraction(R, m, { piege: (r) => (croise(r, [S, m]) === 0 ? 'rationnels-reste' : technique(r)) }),
    explication: `Part déjà prise : ${f(a)} + ${f(b)} = ${phrase ? `${f(A)} + ${f(B)} = ` : ''}${frac(S, m)}. Le tout vaut 1 = ${frac(m, m)}. Il reste donc ${frac(m, m)} − ${frac(S, m)} = ${frac(R, m)}.${simplification(R, m)}`,
    indice: 'Deux étapes : calcule d\'abord la part déjà prise, puis pense que le tout vaut 1.',
  }
}

const HEURES = (a: Fr, b: Fr) => [a[1], b[1]].every((d) => [2, 3, 4, 6, 12].includes(d))
const MESURES: { plus: boolean; u: string; t: (A: string, B: string) => string; si?: (a: Fr, b: Fr) => boolean }[] = [
  { plus: true, u: 'km', t: (A, B) => `Un rover roule ${A} km le matin, puis ${B} km l'après-midi. Quelle distance parcourt-il en tout ?` },
  { plus: true, u: 'L', t: (A, B) => `Une recette de crêpes demande ${A} L de lait et ${B} L d'eau. Quel volume de liquide faut-il en tout ?` },
  { plus: true, u: 'kg', t: (A, B) => `Pour forger une épée, un forgeron fait fondre ${A} kg de fer, puis il en ajoute ${B} kg. Quelle masse de fer utilise-t-il en tout ?` },
  { plus: true, u: 'h', t: (A, B) => `Tu t'entraînes à la guitare ${A} h le matin et ${B} h le soir. Combien de temps t'es-tu entraîné en tout ?`, si: HEURES },
  { plus: false, u: 'm', t: (A, B) => `Un câble de ${A} m relie deux modules de la base. On en coupe un morceau de ${B} m. Quelle longueur de câble reste-t-il ?` },
  { plus: false, u: 'L', t: (A, B) => `Une gourde contient ${A} L d'eau. Tu en bois ${B} L. Quel volume d'eau reste-t-il dans la gourde ?` },
  { plus: false, u: 'km', t: (A, B) => `Deux robots font la course. En dix minutes, Atlas parcourt ${A} km et Bolt ${B} km. Quelle est l'avance d'Atlas sur Bolt au bout de ces dix minutes ?` },
  { plus: false, u: 'h', t: (A, B) => `L'entraînement de foot dure ${A} h. L'échauffement prend ${B} h. Combien de temps reste-t-il pour jouer ?`, si: HEURES },
]

const problemeMesure: Generateur = (niv) => {
  const plus = pile()
  let [a, b] = deuxParts(niv, plus ? () => true : premiereSuperieure)
  // Au niveau 3, la première grandeur peut dépasser l'unité.
  if (niv >= 3 && pile()) a = [a[0] + a[1], a[1]]
  const p = choix(MESURES.filter((x) => x.plus === plus && (!x.si || x.si(a, b))))
  const op = plus ? '+' : '−'
  const { m, A, B } = auMemeDenominateur(a, b)
  const N = plus ? A[0] + B[0] : A[0] - B[0]
  return {
    gen: 'probleme-mesure', obj: O(3), kind: 'fraction',
    consigne: `${p.t(f(a), f(b))} Réponds par une fraction.`,
    unite: p.u,
    attendu: `${ecrire(N, m)} ${p.u}`,
    solution: `${N}/${m}`,
    verifier: fraction(N, m, { piege: piegeProbleme(a, b, op) }),
    explication: `${plus ? 'On ajoute deux grandeurs' : 'On retire une grandeur d\'une autre'} : ${f(a)} ${op} ${f(b)}. ${expliquerCalcul(a, b, op)} Réponse : ${frac(N, m)} ${p.u}${N > m ? ', c\'est plus que 1 ' + p.u : ''}.`,
    indice: 'Écris le calcul qui traduit la situation, puis mets les deux fractions au même dénominateur.',
  }
}

// ───────────────────────── Automatismes du chapitre ─────────────────────────

const COMMUNS: Fr[] = [[2, 3], [3, 4], [2, 5], [4, 6], [6, 8], [3, 5], [4, 10], [6, 9], [2, 7], [3, 8], [4, 5], [6, 10], [8, 12], [5, 6], [9, 12], [3, 7], [3, 6], [4, 8], [5, 10], [4, 12]]

const autoTables: Generateur = () => {
  const forme = alea(1, 3)
  const a = alea(3, 9), b = alea(3, 9)
  if (forme === 1)
    return {
      gen: 'auto-tables', obj: O('a1'), kind: 'nombre',
      consigne: 'Calcule de tête.',
      calcul: `${a} × ${b}`,
      attendu: `${a * b}`,
      verifier: numerique(a * b),
      explication: `${a} × ${b} = ${a * b}. Si tu hésites, pars d'un résultat que tu connais : ${a} × ${b - 1} = ${a * (b - 1)}, puis ajoute ${a}.`,
    }
  if (forme === 2)
    return {
      gen: 'auto-tables', obj: O('a1'), kind: 'nombre',
      consigne: 'Quel nombre complète l\'égalité ?',
      calcul: `${a} × … = ${a * b}`,
      attendu: `${b}`,
      verifier: numerique(b),
      explication: `On cherche dans la table de ${a} : ${a} × ${b} = ${a * b}. C'est aussi le résultat de la division ${a * b} ÷ ${a} = ${b}.`,
    }
  const [x, y] = choix(COMMUNS)
  const m = ppcm(x, y)
  return {
    gen: 'auto-tables', obj: O('a1'), kind: 'nombre',
    consigne: `Quel est le plus petit nombre, autre que 0, qui est à la fois dans la table de ${x} et dans la table de ${y} ?`,
    attendu: `${m}`,
    verifier: numerique(m, (r) => (r > 0 && Number.isInteger(r) && r % x === 0 && r % y === 0 ? 'rationnels-multiple' : undefined)),
    explication: `Table de ${y} : ${Array.from({ length: m / y }, (_, i) => y * (i + 1)).join(', ')}… Le premier de ces nombres qui est aussi dans la table de ${x} est ${m}, car ${x} × ${m / x} = ${m}. C'est lui qui sert de dénominateur commun à des fractions de dénominateurs ${x} et ${y}.`,
    indice: `Récite la table de ${y} et arrête-toi dès qu'un résultat est aussi dans la table de ${x}.`,
  }
}

const autoEgales: Generateur = (niv) => {
  const d = alea(2, 9), n = num(d), k = alea(2, niv >= 3 ? 9 : 5)
  const forme = alea(1, 4)
  const base = { gen: 'auto-egales', obj: O('a2') }
  if (forme === 1)
    return {
      ...base, kind: 'nombre',
      consigne: 'Quel nombre manque pour que les deux fractions soient égales ?',
      calcul: `${frac(n, d)} = ${frac('…', d * k)}`,
      attendu: `${n * k}`,
      verifier: numerique(n * k, (r) => (r === n + d * k - d ? 'rationnels-ajouter' : undefined)),
      explication: `Pour passer de ${d} à ${d * k}, on multiplie par ${k}. On multiplie donc aussi le numérateur par ${k} : ${n} × ${k} = ${n * k}. Ainsi ${frac(n, d)} = ${frac(n * k, d * k)}.`,
      indice: `Par combien faut-il multiplier ${d} pour obtenir ${d * k} ?`,
    }
  if (forme === 2)
    return {
      ...base, kind: 'nombre',
      consigne: 'Quel nombre manque pour que les deux fractions soient égales ?',
      calcul: `${frac(n, d)} = ${frac(n * k, '…')}`,
      attendu: `${d * k}`,
      verifier: numerique(d * k, (r) => (r === d + n * k - n ? 'rationnels-ajouter' : undefined)),
      explication: `Pour passer de ${n} à ${n * k}, on multiplie par ${k}. On multiplie donc aussi le dénominateur par ${k} : ${d} × ${k} = ${d * k}. Ainsi ${frac(n, d)} = ${frac(n * k, d * k)}.`,
      indice: `Par combien faut-il multiplier ${n} pour obtenir ${n * k} ?`,
    }
  if (forme === 3)
    return {
      ...base, kind: 'nombre',
      consigne: 'Quel nombre manque pour que les deux fractions soient égales ?',
      calcul: `${frac(n * k, d * k)} = ${frac('…', d)}`,
      attendu: `${n}`,
      verifier: numerique(n, (r) => (r === n * k - (d * k - d) ? 'rationnels-ajouter' : undefined)),
      explication: `Pour passer de ${d * k} à ${d}, on divise par ${k}. On divise donc aussi le numérateur par ${k} : ${n * k} ÷ ${k} = ${n}. Ainsi ${frac(n * k, d * k)} = ${frac(n, d)}.`,
      indice: `Par combien faut-il diviser ${d * k} pour obtenir ${d} ?`,
    }
  const bonne = frac(n * k, d * k), ajout = frac(n + k, d + k), autre = frac(n * k, d * (k + 1))
  return {
    ...base, kind: 'qcm',
    consigne: `Laquelle de ces fractions est égale à ${frac(n, d)} ?`,
    choix: melange([bonne, ajout, autre]),
    attendu: bonne,
    verifier: qcm(bonne, 'calcul', { [ajout]: 'rationnels-ajouter' }),
    explication: `${frac(n, d)} = ${bonne} : on a multiplié le numérateur et le dénominateur par ${k}. Dans ${ajout}, on a ajouté ${k} en haut et en bas, ce qui change la fraction. Dans ${autre}, on n'a pas multiplié en haut et en bas par le même nombre.`,
  }
}

const SIMPLES: Fr[] = [[1, 2], [1, 4], [3, 4], [3, 2], [4, 2], [5, 2], [1, 10], [100, 100], [7, 1], [3, 10], [1, 5], [2, 5], [3, 5], [4, 5], [7, 10], [5, 4], [7, 2], [12, 10], [6, 5], [25, 100], [50, 100], [75, 100], [9, 10], [7, 4], [10, 10], [6, 2], [9, 2], [1, 100], [10, 100], [9, 1]]

const autoDecimal: Generateur = () => {
  const forme = alea(1, 4)
  const base = { gen: 'auto-decimal', obj: O('a3') }
  if (forme === 1) {
    const [n, d] = choix(SIMPLES)
    const v = n / d
    const pourquoi =
      d === 1 ? `Diviser par 1 ne change rien : ${frac(n, 1)} = ${n}.`
      : n === d ? `Quand le numérateur est égal au dénominateur, la fraction vaut 1 : ${n} ÷ ${d} = 1.`
      : d === 2 ? `${frac(n, 2)}, c'est ${n} ÷ 2, la moitié de ${n} : ${fmt(v)}.`
      : d === 4 ? `Un quart vaut 0,25 (la moitié de 0,5). Donc ${frac(n, 4)} = ${n} × 0,25 = ${fmt(v)}.`
      : d === 5 ? `Un cinquième vaut 0,2 (car 5 × 0,2 = 1). Donc ${frac(n, 5)} = ${n} × 0,2 = ${fmt(v)}.`
      : d === 10 ? `${frac(n, 10)}, c'est ${n} dixième${s(n)} : ${fmt(v)}.`
      : `${frac(n, 100)}, c'est ${n} centième${s(n)} : ${fmt(v)}.`
    return {
      ...base, kind: 'nombre',
      consigne: 'Écris ce nombre sous forme décimale.',
      calcul: frac(n, d),
      attendu: fmt(v),
      verifier: numerique(v, (r) => (r === Number(`${n}.${d}`) ? 'rationnels-virgule' : undefined)),
      explication: pourquoi,
      indice: `Le trait de fraction veut dire « divisé par » : calcule ${n} ÷ ${d}.`,
    }
  }
  if (forme === 2) {
    const d = alea(2, 9), q = alea(1, 5), r = alea(1, d - 1), n = q * d + r
    const entier = pile()
    return {
      ...base, kind: 'nombre',
      consigne: 'Quel nombre manque ?',
      calcul: entier ? `${frac(n, d)} = … + ${frac(r, d)}` : `${frac(n, d)} = ${q} + ${frac('…', d)}`,
      attendu: `${entier ? q : r}`,
      verifier: numerique(entier ? q : r),
      explication: `Dans ${n}, il y a ${q} fois ${d} (${q} × ${d} = ${q * d}), et il reste ${r}. Donc ${frac(n, d)} = ${frac(q * d, d)} + ${frac(r, d)} = ${q} + ${frac(r, d)}.`,
      indice: `Combien de fois ${d} dans ${n} ? Et combien reste-t-il ?`,
    }
  }
  if (forme === 3) {
    const b = alea(2, 9)
    let a = alea(1, 20)
    while (a % b === 0) a = alea(1, 20)
    return {
      ...base, kind: 'fraction',
      consigne: 'Quel nombre complète cette égalité ? Réponds par une fraction.',
      calcul: `${b} × … = ${a}`,
      attendu: frac(a, b),
      solution: `${a}/${b}`,
      verifier: fraction(a, b, { piege: ([rn, rd]) => (rn * a === rd * b ? 'rationnels-inverse' : undefined) }),
      explication: `Le nombre qui, multiplié par ${b}, donne ${a} est le quotient de ${a} par ${b} : c'est la fraction ${frac(a, b)}. On a bien ${b} × ${frac(a, b)} = ${a}.`,
      indice: `C'est le résultat de la division de ${a} par ${b}, écrit avec un trait de fraction.`,
    }
  }
  const [n, d] = choix(SIMPLES.filter(([x, y]) => x % y !== 0))
  const v = n / d
  const dix = Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 ? 10 : 100
  const haut = Math.round(v * dix)
  const [sn, sd] = irreductible(haut, dix)
  return {
    ...base, kind: 'fraction',
    consigne: 'Écris ce nombre décimal sous forme de fraction.',
    calcul: fmt(v),
    attendu: sd === dix ? frac(haut, dix) : `${frac(haut, dix)} ou ${frac(sn, sd)}`,
    solution: `${haut}/${dix}`,
    verifier: fraction(haut, dix),
    explication: `${fmt(v)}, c'est ${haut} ${dix === 10 ? 'dixième' : 'centième'}${s(haut)} : ${frac(haut, dix)}.${sd === dix ? '' : ` En simplifiant, on obtient ${frac(sn, sd)}. Les deux réponses sont justes.`}`,
    indice: 'Lis le nombre à voix haute : combien de dixièmes, ou de centièmes ?',
  }
}

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  comparer, duel, 'plus-grande': plusGrande, tri,
  somme, difference, 'entier-fraction': entierFraction, 'qui-a-raison': quiARaison,
  probleme, 'probleme-reste': problemeReste, 'probleme-mesure': problemeMesure,
  'auto-tables': autoTables, 'auto-egales': autoEgales, 'auto-decimal': autoDecimal,
}

/** Pour chaque objectif, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['comparer', 'duel', 'plus-grande', 'tri'],
  [O(2)]: ['somme', 'difference', 'entier-fraction', 'qui-a-raison'],
  [O(3)]: ['probleme', 'probleme-reste', 'probleme-mesure'],
  [O('a1')]: ['auto-tables'],
  [O('a2')]: ['auto-egales'],
  [O('a3')]: ['auto-decimal'],
}

export const AUTOMATISMES = [O('a1'), O('a2'), O('a3')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les dix questions du test de départ : comparer, calculer, résoudre un problème. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O(1), 1, 'comparer'), questionPour(O(1), 2, 'comparer'), questionPour(O(1), 2, 'duel'),
    questionPour(O(2), 1, 'somme'), questionPour(O(2), 2, 'somme'), questionPour(O(2), 2, 'difference'), questionPour(O(2), 1, 'entier-fraction'),
    questionPour(O(3), 1, 'probleme'), questionPour(O(3), 1, 'probleme-reste'), questionPour(O(3), 2, 'probleme-mesure'),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'Comparer des fractions',
  [O(2)]: 'Additionner et soustraire des fractions',
  [O(3)]: 'Résoudre des problèmes de fractions',
  [O('a1')]: 'Calcul mental : tables et multiples communs',
  [O('a2')]: 'Calcul mental : les fractions égales',
  [O('a3')]: 'Calcul mental : fractions et décimaux',
}
