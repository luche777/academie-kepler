// Chapitre « Angles » : les questions, fabriquées au hasard, et le diagnostic de chaque erreur.
// Un objectif officiel (angles.1 : parallélisme et angles) et trois automatismes (angles.a1 à angles.a3).
// Toutes les figures sont en vraie grandeur : les mesures écrites sont celles du dessin.

import type { Couleur, Generateur, Question } from '../../../moteur/types'
import { alea, choix, fmt, melange, pile } from '../../../moteur/nombres'
import { multi, numerique, qcm } from '../../../moteur/verif'
import { tirer } from '../../outils'
import {
  AUTRE, COINS, NOM_DROITE, OPPOSE, VOISINS, figureCroisement, figureEtoile, figureRayons, interne, mesure, mesureAngle, relationEntre, secteurs,
  type Coin, type Croisement, type MarqueAngle, type Sommet,
} from './geometrie'

const O = (n: number | string) => `angles.${n}`
const deg = (x: number) => `${fmt(x)}°`

/** Les erreurs que le logiciel sait reconnaître, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  'angles-confusion': {
    titre: 'Tu as confondu alternes internes et correspondants',
    conseil: 'Alternes internes : entre les deux droites, de part et d\'autre de la sécante. Correspondants : du même côté de la sécante, à la même place à chaque croisement.',
  },
  'angles-position': {
    titre: 'La position des deux angles est à revoir',
    conseil: 'Pose-toi trois questions : ont-ils le même sommet ? Sont-ils du même côté de la sécante ? Sont-ils entre les deux droites ?',
  },
  'angles-supplementaire': {
    titre: 'Tu as donné l\'angle supplémentaire au lieu de l\'angle égal',
    conseil: 'Cherche d\'abord quel angle forme avec l\'angle demandé une paire d\'angles alternes internes ou correspondants : c\'est celui-là qui lui est égal.',
  },
  'angles-egalite': {
    titre: 'Des angles différents, donc des droites non parallèles',
    conseil: 'Compare les deux mesures au degré près : si deux angles alternes internes (ou correspondants) ne sont pas égaux, les droites ne sont pas parallèles, même si elles en ont l\'air.',
  },
  'angles-reciproque': {
    titre: 'Des angles égaux prouvent que les droites sont parallèles',
    conseil: 'Si deux angles alternes internes (ou deux angles correspondants) sont égaux, alors les deux droites sont parallèles : deux mesures suffisent pour conclure.',
  },
  'angles-paire': {
    titre: 'Ces deux angles ne se comparent pas directement',
    conseil: 'Avant de comparer deux mesures, regarde la position des angles : seuls deux angles alternes internes ou correspondants (un à chaque croisement) permettent de conclure.',
  },
  'angles-sens': {
    titre: 'Tu as utilisé la propriété dans le mauvais sens',
    conseil: 'Demande-toi ce que tu sais au départ : si ce sont les droites parallèles, tu en déduis des angles égaux ; si ce sont les angles égaux, tu en déduis des droites parallèles.',
  },
  'angles-etape': {
    titre: 'Il manque une étape au raisonnement',
    conseil: 'Avance d\'un angle à la fois : écris la mesure de chaque angle intermédiaire sur ta figure avant de calculer l\'angle demandé.',
  },
  'angles-nature': {
    titre: 'La nature de l\'angle est à revoir',
    conseil: 'Compare la mesure à 90° et à 180° : moins de 90°, aigu ; 90°, droit ; entre 90° et 180°, obtus ; 180°, plat ; 360°, plein.',
  },
  'angles-equerre': {
    titre: 'Les angles de l\'équerre',
    conseil: 'Regarde tes deux équerres : l\'une a pour angles 30°, 60° et 90° ; l\'autre 45°, 45° et 90°.',
  },
  'angles-180': {
    titre: 'Deux angles supplémentaires : la somme vaut 180°',
    conseil: 'Pense à l\'angle plat : deux angles supplémentaires, mis côte à côte, forment une droite, donc 180° en tout.',
  },
  'angles-bissectrice': {
    titre: 'La bissectrice partage l\'angle en deux angles égaux',
    conseil: 'Demande-toi si l\'on cherche l\'angle entier (le double) ou l\'une de ses deux moitiés (la moitié).',
  },
  'angles-oppose': {
    titre: 'Opposés par le sommet ou adjacents ?',
    conseil: 'Deux angles opposés par le sommet se font face et sont égaux ; deux angles adjacents sont côte à côte et, sur deux droites qui se coupent, leur somme vaut 180°.',
  },
}

// ───────────────────────── Outils pour les figures ─────────────────────────

const NOM_COULEUR: Record<string, string> = { orange: 'orange', cyan: 'bleu', vert: 'vert', rose: 'rose', jaune: 'jaune' }
const cote = (c: Coin) => (c[1] === 'E' ? 'à droite' : 'à gauche')
/** Où se trouve un angle, avec des mots : « au-dessus de (d₁), à droite de la sécante ». */
const place = (s: Sommet, c: Coin) => `${c[0] === 'N' ? 'au-dessus' : 'au-dessous'} de ${NOM_DROITE[s]}, ${cote(c)} de la sécante`

const AI = 'alternes internes', CO = 'correspondants', OPP = 'opposés par le sommet', ADJ = 'adjacents'
const POURQUOI: Record<string, string> = {
  [AI]: 'entre les deux droites, de part et d\'autre de la sécante',
  [CO]: 'du même côté de la sécante, à la même place à chaque croisement',
}

/** Une mesure lisible sur la figure : ni trop petite, ni trop proche de l'angle droit. */
const lisible = (x: number) => (x >= 38 && x <= 82) || (x >= 98 && x <= 142)

/**
 * Deux droites et une sécante. Niveau 1 : (d₁) horizontale ; ensuite, figure penchée.
 * « delta » : de combien de degrés (d₂) s'écarte de la direction de (d₁) (0 = droites parallèles). « demi » : mesures en demi-degrés.
 */
function croisementAuHasard(niv: number, delta = 0, demi = false): Croisement {
  for (;;) {
    const t1 = niv <= 1 ? 0 : choix([-10, -8, -6, -4, 4, 6, 8, 10])
    const alpha = choix([alea(42, 78), alea(102, 138)]) + (demi ? 0.5 : 0)
    if (Math.abs(t1 + delta) > 16 || !lisible(alpha - delta)) continue
    return { t1, t2: t1 + delta, phi: t1 + alpha }
  }
}

/** Une paire d'angles alternes internes ou correspondants : un angle au croisement A, un au croisement B. */
function paireDirecte(type = pile() ? AI : CO): { type: string; coinA: Coin; coinB: Coin } {
  const coinA = type === AI ? choix<Coin>(['SO', 'SE']) : choix(COINS)
  return { type, coinA, coinB: type === AI ? OPPOSE[coinA] : coinA }
}

const SECANTE = 'Deux droites (d₁) et (d₂) sont coupées par une sécante (en gris).'
const PARALLELES = 'Les droites (d₁) et (d₂) sont parallèles. Une sécante (en gris) les coupe.'

// ───────────────────────── Objectif 1 : reconnaître la position de deux angles ─────────────────────────

function positionParmiQuatre(): Question {
  const c = croisementAuHasard(3, pile() ? 0 : choix([-10, -7, 7, 10]))
  const demande = pile() ? AI : CO
  const s1 = choix<Sommet>(['A', 'B']), s2 = AUTRE[s1]
  const c1 = choix(COINS.filter((k) => demande === CO || interne(s1, k)))
  const numeros = melange([2, 3, 4, 5])
  const couleurs: Record<number, Couleur> = { 2: 'cyan', 3: 'vert', 4: 'rose', 5: 'jaune' }
  const candidats = COINS.map((coin, i) => ({ coin, n: numeros[i], rel: relationEntre(s1, c1, coin) }))
  const bon = candidats.find((k) => k.rel === demande)!
  const autre = candidats.find((k) => k.rel === (demande === AI ? CO : AI))
  const erreurs = Object.fromEntries(candidats.filter((k) => k !== bon).map((k) => [`angle ${k.n}`, k === autre ? 'angles-confusion' : 'angles-position']))
  const marques: MarqueAngle[] = [{ s: s1, coin: c1, etiquette: '1', couleur: 'orange' }, ...candidats.map((k) => ({ s: s2, coin: k.coin, etiquette: String(k.n), couleur: couleurs[k.n] }))]
  const explication = demande === AI
    ? `L'angle 1 est entre les deux droites, ${cote(c1)} de la sécante. L'angle alterne interne avec lui est aussi entre les deux droites, mais à l'autre croisement et de l'autre côté de la sécante (${cote(bon.coin)}) : c'est l'angle ${bon.n}.${autre ? ` L'angle ${autre.n}, lui, est son angle correspondant.` : ''}`
    : `L'angle 1 est ${place(s1, c1)}. Son angle correspondant occupe la même place à l'autre croisement : ${place(s2, c1)}. C'est l'angle ${bon.n}.${autre ? ` L'angle ${autre.n}, lui, est alterne interne avec l'angle 1.` : ''}`
  return {
    gen: 'angles-position', obj: O(1), kind: 'qcm',
    consigne: `${SECANTE} Quel angle forme avec l'angle 1 une paire d'angles ${demande} ?`,
    figure: figureCroisement(c, marques),
    choix: [2, 3, 4, 5].map((n) => `angle ${n}`),
    attendu: `angle ${bon.n}`,
    verifier: qcm(`angle ${bon.n}`, 'angles-position', erreurs),
    explication,
    indice: demande === AI ? 'Alternes : de part et d\'autre de la sécante. Internes : entre les deux droites.' : 'Deux angles correspondants sont à la même place, chacun à son croisement.',
  }
}

const anglesPosition: Generateur = (niv) => {
  if (niv >= 3) return positionParmiQuatre()
  const possibles = niv <= 1 ? [AI, CO, OPP] : [AI, CO, OPP, ADJ]
  const type = niv <= 1 ? choix([AI, AI, CO, CO, OPP]) : choix(possibles)
  const paralleles = niv <= 1 || pile()
  const c = croisementAuHasard(niv, paralleles ? 0 : choix([-12, -9, -7, 7, 9, 12]))
  const s = choix<Sommet>(['A', 'B']), coin = choix(COINS)
  const directe = paireDirecte(type === AI ? AI : CO)
  const deux: [Sommet, Coin][] =
    type === AI || type === CO ? [['A', directe.coinA], ['B', directe.coinB]]
    : type === OPP ? [[s, coin], [s, OPPOSE[coin]]]
    : [[s, coin], [s, choix(VOISINS[coin])]]
  const [m1, m2] = melange(deux)
  const remarque = paralleles ? '' : ' Remarque : ces noms décrivent seulement la position des angles. Ils s\'emploient même quand les droites ne sont pas parallèles, comme ici.'
  const explication =
    type === AI ? `Les angles 1 et 2 sont entre les deux droites (ils sont « internes ») et de part et d'autre de la sécante (ils sont « alternes ») : ce sont des angles alternes internes.${remarque}`
    : type === CO ? `Les angles 1 et 2 sont du même côté de la sécante (${cote(m1[1])}) et tous les deux ${m1[1][0] === 'N' ? 'au-dessus' : 'au-dessous'} de leur droite : ils occupent la même place, chacun à son croisement. Ce sont des angles correspondants.${remarque}`
    : type === OPP ? 'Les angles 1 et 2 ont le même sommet et se font face : les côtés de l\'un prolongent les côtés de l\'autre. Ils sont opposés par le sommet.'
    : 'Les angles 1 et 2 ont le même sommet et un côté commun, et ils sont situés de part et d\'autre de ce côté : ils sont adjacents.'
  const erreurs = Object.fromEntries(possibles.filter((p) => p !== type).map((p) => [p, (type === AI || type === CO) && (p === AI || p === CO) ? 'angles-confusion' : 'angles-position']))
  return {
    gen: 'angles-position', obj: O(1), kind: 'qcm',
    consigne: `${SECANTE} Comment appelle-t-on les deux angles marqués 1 et 2 ?`,
    figure: figureCroisement(c, [{ s: m1[0], coin: m1[1], etiquette: '1', couleur: 'orange' }, { s: m2[0], coin: m2[1], etiquette: '2', couleur: 'cyan' }]),
    choix: possibles,
    attendu: type,
    verifier: qcm(type, 'angles-position', erreurs),
    explication,
    indice: 'Ont-ils le même sommet ? Sinon : sont-ils du même côté de la sécante, ou de part et d\'autre ?',
  }
}

// ───────────────────────── Objectif 1 : calculer un angle quand les droites sont parallèles ─────────────────────────

const CONTEXTES = [
  'Sur le pas de tir, les deux rails (d₁) et (d₂) du lanceur sont parallèles. Une passerelle (en gris) les coupe en biais.',
  'Les deux lignes de touche (d₁) et (d₂) d\'un terrain de foot sont parallèles. Un tir raté (en gris) traverse tout le terrain en ligne droite et coupe les deux lignes.',
  'Deux faisceaux laser (d₁) et (d₂) sont parallèles. Un troisième faisceau (en gris) les coupe.',
  'Les deux bords (d₁) et (d₂) d\'une voie romaine sont parallèles. Un fossé rectiligne (en gris) la traverse en biais.',
  'Dans un jeu vidéo, deux murs (d₁) et (d₂) sont parallèles. Un rayon lumineux (en gris) les traverse en ligne droite.',
  'Deux vaisseaux suivent des trajectoires parallèles (d₁) et (d₂). La trajectoire d\'une comète (en gris) les coupe toutes les deux.',
]

const anglesCalcul: Generateur = (niv) => {
  const c = croisementAuHasard(niv, 0, niv >= 3)
  const s2 = choix<Sommet>(['A', 'B']), s1 = AUTRE[s2]
  const c2 = choix(COINS)
  // L'angle connu qui est égal à l'angle cherché : son correspondant, ou son alterne interne quand il existe.
  const p = choix(interne(s2, c2) ? [c2, OPPOSE[c2]] : [c2])
  const type = p === c2 ? CO : AI
  const x = mesure(c, s1, p)
  const inconnu: MarqueAngle = { s: s2, coin: c2, etiquette: '?', couleur: 'cyan' }
  const verifier = numerique(x, (r) => (r === 180 - x ? 'angles-supplementaire' : undefined))
  const indice = 'Repère la position des deux angles : alternes internes ou correspondants ? Quand les droites sont parallèles, ces angles sont égaux.'
  if (niv <= 1)
    return {
      gen: 'angles-calcul', obj: O(1), kind: 'nombre', unite: '°',
      consigne: `${PARALLELES} Combien mesure l'angle marqué « ? » ?`,
      figure: figureCroisement(c, [{ s: s1, coin: p, etiquette: deg(x), couleur: 'orange' }, inconnu], { paralleles: true }),
      attendu: deg(x),
      verifier,
      explication: `L'angle de ${deg(x)} et l'angle « ? » sont ${type} (${POURQUOI[type]}). Comme les droites (d₁) et (d₂) sont parallèles, ils sont égaux : l'angle « ? » mesure ${deg(x)}.`,
      indice,
    }
  // À partir du niveau 2, deux angles voisins sont connus : il faut choisir le bon.
  const q = choix(VOISINS[p])
  const y = mesure(c, s1, q)
  const [cp, cq] = melange<Couleur>(['orange', 'vert'])
  return {
    gen: 'angles-calcul', obj: O(1), kind: 'nombre', unite: '°',
    consigne: `${niv >= 3 ? choix(CONTEXTES) : PARALLELES} Combien mesure l'angle marqué « ? » ?`,
    figure: figureCroisement(c, [{ s: s1, coin: p, etiquette: deg(x), couleur: cp }, { s: s1, coin: q, etiquette: deg(y), couleur: cq }, inconnu], { paralleles: true }),
    attendu: deg(x),
    verifier,
    explication: `L'angle « ? » et l'angle ${NOM_COULEUR[cp]} (${deg(x)}) sont ${type} (${POURQUOI[type]}). Comme (d₁) et (d₂) sont parallèles, ils sont égaux : l'angle « ? » mesure ${deg(x)}. L'angle ${NOM_COULEUR[cq]} (${deg(y)}) est seulement le voisin de l'angle ${NOM_COULEUR[cp]} : avec l'angle « ? », il ne forme ni une paire d'angles alternes internes ni une paire d'angles correspondants.`,
    indice: 'Deux mesures sont données, une seule est la bonne. Lequel des deux angles connus est alterne interne ou correspondant avec l\'angle « ? » ?',
  }
}

// ───────────────────────── Objectif 1 : dire si deux droites sont parallèles ─────────────────────────

const OUI = 'Oui', NON = 'Non', SAIT_PAS = 'On ne peut pas savoir'
const QUESTION_PARALLELES = 'D\'après les deux mesures indiquées, les droites (d₁) et (d₂) sont-elles parallèles ?'

const REGLAGES = [
  'Sur le pas de tir, un technicien règle le rail (d₂) du lanceur.',
  'Un jardinier trace la deuxième ligne de touche (d₂) d\'un terrain de foot.',
  'Dans un jeu de construction, tu poses le deuxième mur (d₂).',
  'Un charpentier viking pose la deuxième poutre (d₂) de la charpente.',
]

/** Sens réciproque, réponse construite : quelle mesure faut-il pour que les droites soient parallèles ? */
function reglage(): Question {
  const c = croisementAuHasard(2)
  const { type, coinA, coinB } = paireDirecte()
  const x = mesure(c, 'A', coinA)
  return {
    gen: 'angles-paralleles', obj: O(1), kind: 'nombre', unite: '°',
    consigne: `${choix(REGLAGES)} Une sécante (en gris) coupe (d₁) et (d₂). L'angle orange mesure ${deg(x)}. Quelle mesure faut-il donner à l'angle marqué « ? » pour que (d₂) soit parallèle à (d₁) ?`,
    figure: figureCroisement(c, [{ s: 'A', coin: coinA, etiquette: deg(x), couleur: 'orange' }, { s: 'B', coin: coinB, etiquette: '?', couleur: 'cyan' }]),
    attendu: deg(x),
    verifier: numerique(x, (r) => (r === 180 - x ? 'angles-supplementaire' : undefined)),
    explication: `L'angle orange et l'angle « ? » sont ${type} (${POURQUOI[type]}). Or, si deux angles ${type} sont égaux, alors les droites sont parallèles. Il faut donc donner à l'angle « ? » la même mesure que l'angle orange : ${deg(x)}.`,
    indice: 'Quelle est la position des deux angles ? Pour que les droites soient parallèles, ces deux angles doivent être égaux.',
  }
}

/** Niveau 3 : deux angles internes situés du même côté de la sécante (il faut passer par un angle voisin). */
function internesMemeCote(): Question {
  const delta = pile() ? 0 : choix([-5, -4, -3, -2, 2, 3, 4, 5])
  const c = croisementAuHasard(3, delta)
  const coinA = choix<Coin>(['SO', 'SE'])
  const coinB: Coin = coinA === 'SO' ? 'NO' : 'NE'
  const voisin: Coin = coinB === 'NO' ? 'NE' : 'NO'
  const a = mesure(c, 'A', coinA), b = mesure(c, 'B', coinB), v = mesure(c, 'B', voisin)
  const bonne = delta === 0 ? OUI : NON
  return {
    gen: 'angles-paralleles', obj: O(1), kind: 'qcm',
    consigne: `${SECANTE} ${QUESTION_PARALLELES}`,
    figure: figureCroisement(c, [{ s: 'A', coin: coinA, etiquette: deg(a), couleur: 'orange' }, { s: 'B', coin: coinB, etiquette: deg(b), couleur: 'cyan' }]),
    choix: [OUI, NON, SAIT_PAS],
    attendu: bonne,
    verifier: qcm(bonne, delta === 0 ? 'angles-paire' : 'angles-egalite', { [SAIT_PAS]: 'angles-paire' }),
    explication: `Attention : les deux angles marqués sont entre les deux droites, mais du même côté de la sécante. Ils ne sont ni alternes internes ni correspondants : on ne les compare pas directement. Regarde l'angle voisin de l'angle bleu, de l'autre côté de la sécante : il mesure 180° − ${deg(b)} = ${deg(v)}, car ces deux angles sont supplémentaires. Ce voisin et l'angle orange sont alternes internes. ${delta === 0 ? `Ils sont égaux (${deg(a)}) : les droites sont parallèles.` : `Or ${deg(v)} ≠ ${deg(a)} : les droites ne sont pas parallèles.`}`,
    indice: 'Ces deux angles ne forment pas une paire connue. Calcule d\'abord l\'angle voisin de l\'un des deux.',
  }
}

/** Niveau 3 : deux angles de même sommet ne renseignent pas sur le parallélisme. */
function memeSommet(): Question {
  const c = croisementAuHasard(3, choix([0, 0, -2, 2]))
  const s = choix<Sommet>(['A', 'B']), coin = choix(COINS)
  const opposes = pile()
  const coin2 = opposes ? OPPOSE[coin] : choix(VOISINS[coin])
  const a = mesure(c, s, coin), b = mesure(c, s, coin2)
  return {
    gen: 'angles-paralleles', obj: O(1), kind: 'qcm',
    consigne: `${SECANTE} ${QUESTION_PARALLELES}`,
    figure: figureCroisement(c, [{ s, coin, etiquette: deg(a), couleur: 'orange' }, { s, coin: coin2, etiquette: deg(b), couleur: 'cyan' }]),
    choix: [OUI, NON, SAIT_PAS],
    attendu: SAIT_PAS,
    verifier: qcm(SAIT_PAS, 'angles-paire'),
    explication: `Les deux angles marqués ont le même sommet. ${opposes ? 'Ils sont opposés par le sommet, donc toujours égaux' : `Ils sont adjacents et supplémentaires (${deg(a)} + ${deg(b)} = 180°), ce qui est toujours vrai`}, que les droites soient parallèles ou non. Ils ne disent rien de la droite ${NOM_DROITE[AUTRE[s]]}. Pour conclure, il faut connaître un angle à chaque croisement.`,
    indice: 'Où sont les sommets des deux angles marqués ? Que sait-on de l\'autre croisement ?',
  }
}

const anglesParalleles: Generateur = (niv) => {
  if (niv === 2 && pile()) return reglage()
  if (niv >= 3) return pile() ? internesMemeCote() : memeSommet()
  const delta = pile() ? 0 : niv <= 1 ? choix([-14, -11, -9, -7, 7, 9, 11, 14]) : choix([-4, -3, -2, 2, 3, 4])
  const c = croisementAuHasard(niv, delta)
  const { type, coinA, coinB } = paireDirecte()
  const a = mesure(c, 'A', coinA), b = mesure(c, 'B', coinB)
  const bonne = delta === 0 ? OUI : NON
  return {
    gen: 'angles-paralleles', obj: O(1), kind: 'qcm',
    consigne: `${SECANTE} ${QUESTION_PARALLELES}${niv >= 2 ? ' Attention : l\'œil peut se tromper, seules les mesures comptent.' : ''}`,
    figure: figureCroisement(c, [{ s: 'A', coin: coinA, etiquette: deg(a), couleur: 'orange' }, { s: 'B', coin: coinB, etiquette: deg(b), couleur: 'cyan' }]),
    choix: [OUI, NON, SAIT_PAS],
    attendu: bonne,
    verifier: qcm(bonne, delta === 0 ? 'angles-reciproque' : 'angles-egalite'),
    explication: delta === 0
      ? `Je sais que les deux angles marqués sont ${type} (${POURQUOI[type]}) et qu'ils sont égaux : ${deg(a)}. Or, si deux angles ${type} sont égaux, alors les droites sont parallèles. Donc (d₁) et (d₂) sont parallèles.`
      : `Les deux angles marqués sont ${type} (${POURQUOI[type]}). Si les droites étaient parallèles, ils seraient égaux. Or ${deg(a)} ≠ ${deg(b)}. Donc (d₁) et (d₂) ne sont pas parallèles${niv >= 2 ? ', même si elles en ont l\'air' : ''}.`,
    indice: 'Quelle est la position des deux angles marqués ? Sont-ils égaux ?',
  }
}

// ───────────────────────── Objectif 1 : enchaîner deux étapes ─────────────────────────

/** Niveau 3 : un triangle entre deux parallèles (deux paires d'angles alternes internes, puis l'angle plat). */
function triangleEntreParalleles(): Question {
  let b: number, c: number
  do { b = alea(42, 76); c = alea(42, 76) } while (b + c > 142 || b + c === 90 || b === c)
  const h = 3.4, ax = alea(50, 60) / 10
  const tan = (x: number) => Math.tan((x * Math.PI) / 180)
  const haut = pile()
  const y = (v: number) => (haut ? v : 7 - v)
  const A: [number, number] = [ax, y(4.9)], B: [number, number] = [ax - h / tan(b), y(1.5)], C: [number, number] = [ax + h / tan(c), y(1.5)]
  const mb = mesureAngle(B, C, A), mc = mesureAngle(C, B, A), ma = mesureAngle(A, B, C)
  return {
    gen: 'angles-deux-etapes', obj: O(1), kind: 'nombre', unite: '°',
    consigne: 'La droite (d₁) passe par le point A. Elle est parallèle à la droite (d₂), qui passe par B et C. Combien mesure l\'angle marqué « ? » ?',
    figure: {
      type: 'geo', vue: [0, 0, 12, 7], elements: [
        { t: 'droite', a: A, b: [11.4, A[1]], nom: '(d₁)' }, { t: 'droite', a: B, b: [11.4, B[1]], nom: '(d₂)' },
        { t: 'segment', a: A, b: B, couleur: 'gris' }, { t: 'segment', a: A, b: C, couleur: 'gris' },
        { t: 'angle', s: B, a: C, b: A, etiquette: deg(mb), couleur: 'orange', rempli: true, rayon: 36 },
        { t: 'angle', s: C, a: B, b: A, etiquette: deg(mc), couleur: 'vert', rempli: true, rayon: 36 },
        { t: 'angle', s: A, a: B, b: C, etiquette: '?', couleur: 'cyan', rempli: true, rayon: 36 },
        { t: 'point', p: A, nom: 'A', cote: haut ? 'n' : 's' }, { t: 'point', p: B, nom: 'B', cote: haut ? 'so' : 'no' }, { t: 'point', p: C, nom: 'C', cote: haut ? 'se' : 'ne' },
      ],
    },
    attendu: deg(ma),
    verifier: numerique(ma, (r) => (r === mb + mc || r === 180 - mb || r === 180 - mc ? 'angles-etape' : undefined)),
    explication: `Les droites (d₁) et (d₂) sont parallèles. En A, la droite (d₁) et le segment [AB] forment un angle alterne interne avec l'angle de ${deg(mb)} : il mesure donc ${deg(mb)}. De même, (d₁) et [AC] forment un angle alterne interne avec l'angle de ${deg(mc)} : il mesure ${deg(mc)}. Ces deux angles et l'angle « ? » forment ensemble un angle plat, le long de (d₁) : 180° − ${deg(mb)} − ${deg(mc)} = ${deg(ma)}.`,
    indice: 'Autour de A, le long de (d₁), trois angles forment un angle plat. Deux d\'entre eux sont alternes internes avec les angles connus.',
  }
}

const anglesDeuxEtapes: Generateur = (niv) => {
  if (niv >= 3) return triangleEntreParalleles()
  const c = croisementAuHasard(niv)
  const s1 = choix<Sommet>(['A', 'B']), s2 = AUTRE[s1]
  const egal = Math.random() < 0.35
  // Angle connu : (s1, c1). Angle cherché : (s2, c2). Angle intermédiaire : « etape ».
  const c1 = choix(COINS.filter((k) => !egal || !interne(s1, k)))
  const c2 = egal ? OPPOSE[c1] : choix(VOISINS[c1])
  const x = mesure(c, s1, c1), reponse = mesure(c, s2, c2)
  let etape: { s: Sommet; coin: Coin }, raisonnement: (lui: string) => string
  if (egal && pile()) {
    etape = { s: s1, coin: c2 }
    raisonnement = (lui) => `Étape 1 : ${lui} est opposé par le sommet à l'angle de ${deg(x)} : il mesure aussi ${deg(x)}. Étape 2 : cet angle et l'angle « ? » sont correspondants ; comme (d₁) et (d₂) sont parallèles, ils sont égaux. L'angle « ? » mesure ${deg(x)}.`
  } else if (egal) {
    etape = { s: s2, coin: c1 }
    raisonnement = (lui) => `Étape 1 : ${lui} forme avec l'angle de ${deg(x)} une paire d'angles correspondants ; comme (d₁) et (d₂) sont parallèles, il mesure aussi ${deg(x)}. Étape 2 : l'angle « ? » lui est opposé par le sommet, donc égal. L'angle « ? » mesure ${deg(x)}.`
  } else {
    const parAlternes = interne(s1, c1) && pile()
    etape = { s: s2, coin: parAlternes ? OPPOSE[c1] : c1 }
    raisonnement = (lui) => `Étape 1 : ${lui} forme avec l'angle de ${deg(x)} une paire d'angles ${parAlternes ? AI : CO} ; comme (d₁) et (d₂) sont parallèles, il mesure aussi ${deg(x)}. Étape 2 : cet angle et l'angle « ? » sont adjacents et forment un angle plat : ils sont supplémentaires. 180° − ${deg(x)} = ${deg(reponse)}.`
  }
  const marques: MarqueAngle[] = [{ s: s1, coin: c1, etiquette: deg(x), couleur: 'orange' }, { s: s2, coin: c2, etiquette: '?', couleur: 'cyan' }]
  if (niv <= 1) marques.push({ ...etape, couleur: 'vert' })
  return {
    gen: 'angles-deux-etapes', obj: O(1), kind: 'nombre', unite: '°',
    consigne: niv <= 1
      ? `${PARALLELES} Trouve d'abord la mesure de l'angle vert, puis réponds : combien mesure l'angle marqué « ? » ?`
      : `${PARALLELES} Combien mesure l'angle marqué « ? » ? Attention : il faut deux étapes.`,
    figure: figureCroisement(c, marques, { paralleles: true }),
    attendu: deg(reponse),
    verifier: numerique(reponse, (r) => (r === 180 - reponse ? (egal ? 'angles-supplementaire' : 'angles-etape') : undefined)),
    explication: raisonnement(niv <= 1 ? 'l\'angle vert' : `l'angle situé ${place(etape.s, etape.coin)},`),
    indice: niv <= 1
      ? 'L\'angle vert est-il opposé par le sommet, alterne interne ou correspondant avec l\'angle connu ?'
      : 'L\'angle connu et l\'angle « ? » ne forment pas une paire connue. Passe par un angle intermédiaire : un opposé par le sommet, un correspondant ou un alterne interne.',
  }
}

// ───────────────────────── Objectif 1 : choisir la bonne justification ─────────────────────────

const DIRECT: Record<string, string> = {
  [AI]: 'Les droites sont parallèles, donc les angles alternes internes sont égaux.',
  [CO]: 'Les droites sont parallèles, donc les angles correspondants sont égaux.',
}
const RECIPROQUE: Record<string, string> = {
  [AI]: 'Les angles alternes internes sont égaux, donc les droites sont parallèles.',
  [CO]: 'Les angles correspondants sont égaux, donc les droites sont parallèles.',
}
const PAR_SOMMET = 'Les angles sont opposés par le sommet, donc ils sont égaux.'

const anglesJustifier: Generateur = (niv) => {
  const c = croisementAuHasard(niv)
  const { type, coinA, coinB } = paireDirecte()
  const autreType = type === AI ? CO : AI
  const x = mesure(c, 'A', coinA)
  const direct = niv <= 1 || (niv >= 3 && pile())
  const bonne = direct ? DIRECT[type] : RECIPROQUE[type]
  const propositions = niv <= 1 ? [DIRECT[AI], DIRECT[CO], PAR_SOMMET] : niv === 2 ? [RECIPROQUE[AI], RECIPROQUE[CO], DIRECT[type], PAR_SOMMET] : [DIRECT[AI], DIRECT[CO], RECIPROQUE[AI], RECIPROQUE[CO]]
  const erreurs: Record<string, string> = {
    [(direct ? DIRECT : RECIPROQUE)[autreType]]: 'angles-confusion',
    [(direct ? RECIPROQUE : DIRECT)[type]]: 'angles-sens',
    [(direct ? RECIPROQUE : DIRECT)[autreType]]: 'angles-sens',
    [PAR_SOMMET]: 'angles-position',
  }
  return {
    gen: 'angles-justifier', obj: O(1), kind: 'qcm',
    consigne: direct
      ? `${PARALLELES} L'angle orange mesure ${deg(x)}. On en déduit que l'angle bleu mesure lui aussi ${deg(x)}. Quelle phrase justifie cette conclusion ?`
      : `${SECANTE} L'angle orange et l'angle bleu mesurent tous les deux ${deg(x)}. On en déduit que les droites (d₁) et (d₂) sont parallèles. Quelle phrase justifie cette conclusion ?`,
    figure: figureCroisement(c, [{ s: 'A', coin: coinA, etiquette: deg(x), couleur: 'orange' }, { s: 'B', coin: coinB, etiquette: direct ? '?' : deg(x), couleur: 'cyan' }], { paralleles: direct }),
    choix: melange(propositions),
    attendu: bonne,
    verifier: qcm(bonne, 'angles-position', erreurs),
    explication: direct
      ? `Au départ, on sait que les droites sont parallèles ; à l'arrivée, on obtient une égalité d'angles : la phrase doit donc commencer par « Les droites sont parallèles ». Les deux angles marqués sont ${type} (${POURQUOI[type]}). La bonne justification est : « ${bonne} »`
      : `Au départ, on sait que deux angles sont égaux ; à l'arrivée, on obtient des droites parallèles : la phrase doit donc finir par « donc les droites sont parallèles ». Les deux angles marqués sont ${type} (${POURQUOI[type]}). La bonne justification est : « ${bonne} »`,
    indice: 'Deux questions : que sait-on au départ (droites parallèles ou angles égaux) ? Quelle est la position des deux angles ?',
  }
}

// ───────────────────────── Automatisme 1 : nommer un angle ─────────────────────────

const NATURES = ['aigu', 'droit', 'obtus', 'plat']
const natureDe = (m: number) => (m < 90 ? 'aigu' : m === 90 ? 'droit' : m < 180 ? 'obtus' : 'plat')
const POURQUOI_NATURE = (m: number): string =>
  m < 90 ? `Un angle aigu mesure moins de 90°. Or ${deg(m)} < 90° : l'angle est aigu.`
  : m === 90 ? 'Un angle de 90° est un angle droit : c\'est celui du coin d\'une feuille ou d\'une équerre.'
  : m < 180 ? `Un angle obtus mesure plus de 90° et moins de 180° : c'est le cas de ${deg(m)}.`
  : 'Un angle de 180° est un angle plat : ses deux côtés forment une droite.'

const EQUERRES = [
  { q: 'Ton équerre a un angle de 30°. Combien mesurent ses deux autres angles ?', bonne: '60° et 90°', choix: ['60° et 90°', '45° et 90°', '30° et 90°', '60° et 60°'] },
  { q: 'Ton équerre a un angle de 60°. Combien mesurent ses deux autres angles ?', bonne: '30° et 90°', choix: ['30° et 90°', '45° et 90°', '60° et 90°', '60° et 60°'] },
  { q: 'Ton équerre a un angle de 45°. Combien mesurent ses deux autres angles ?', bonne: '45° et 90°', choix: ['45° et 90°', '45° et 45°', '30° et 90°', '60° et 90°'] },
  { q: 'Ton équerre a deux angles égaux. Combien mesurent ses trois angles ?', bonne: '45°, 45° et 90°', choix: ['45°, 45° et 90°', '30°, 30° et 90°', '60°, 60° et 60°', '30°, 60° et 90°'] },
]

const PARTAGES: { nom: string; total: number; parts: number[] }[] = [
  { nom: 'droit', total: 90, parts: [2, 3, 5, 6, 9, 10] },
  { nom: 'plat', total: 180, parts: [2, 3, 4, 5, 6, 9, 10, 12] },
  { nom: 'plein', total: 360, parts: [3, 4, 5, 6, 8, 9, 10, 12] },
]

const anglesNature: Generateur = (niv) => {
  const base = { gen: 'angles-nature', obj: O('a1') }
  const forme = alea(1, 3)
  if (niv <= 1 && forme <= 2) {
    const m = choix([alea(8, 89), alea(8, 89), alea(91, 175), alea(91, 175), 90, 180])
    return {
      ...base, kind: 'qcm',
      consigne: `Un angle mesure ${deg(m)}. Quelle est sa nature ?`,
      choix: NATURES, attendu: natureDe(m),
      verifier: qcm(natureDe(m), 'angles-nature'),
      explication: POURQUOI_NATURE(m),
    }
  }
  if (niv <= 1) {
    const [nom, v, autre] = choix<[string, number, number]>([['droit', 90, 180], ['plat', 180, 90]])
    return {
      ...base, kind: 'nombre', unite: '°',
      consigne: `Combien mesure un angle ${nom} ?`,
      attendu: deg(v),
      verifier: numerique(v, (r) => (r === autre || r === 360 ? 'angles-nature' : undefined)),
      explication: nom === 'droit' ? 'Un angle droit mesure 90° : c\'est l\'angle du coin d\'une feuille. Deux angles droits font un angle plat.' : 'Un angle plat mesure 180° : ses deux côtés forment une droite. C\'est deux fois un angle droit.',
    }
  }
  if (niv === 2 && forme === 1) {
    const m = choix([alea(25, 70), alea(25, 70), alea(105, 145), alea(105, 145), 90, 180])
    const t0 = alea(-20, 25)
    return {
      ...base, kind: 'qcm',
      consigne: 'Quelle est la nature de l\'angle marqué en orange ?',
      figure: figureRayons([t0, t0 + m], [{ de: 0, a: 1, droit: m === 90 }], { origine: [6, 2.4], hauteur: 6 }),
      choix: NATURES, attendu: natureDe(m),
      verifier: qcm(natureDe(m), 'angles-nature'),
      explication:
        m < 90 ? 'L\'angle est plus fermé qu\'un angle droit (le coin d\'une équerre) : il mesure moins de 90°, il est aigu.'
        : m === 90 ? 'Le petit carré est le codage de l\'angle droit : cet angle mesure 90°.'
        : m < 180 ? 'L\'angle est plus ouvert qu\'un angle droit, sans être plat : il mesure entre 90° et 180°, il est obtus.'
        : 'Les deux côtés de l\'angle sont dans le prolongement l\'un de l\'autre : ils forment une droite. C\'est un angle plat (180°).',
      indice: 'Compare avec le coin d\'une équerre : plus fermé, pareil, ou plus ouvert ?',
    }
  }
  if (niv === 2 && forme === 2) {
    const [nom, v, e] = choix<[string, number, string]>([
      ['plein (un tour complet)', 360, 'Un angle plein correspond à un tour complet : il mesure 360°, soit quatre angles droits.'],
      ['nul', 0, 'Un angle nul mesure 0° : ses deux côtés sont superposés, il n\'y a aucune ouverture.'],
      ['plat', 180, 'Un angle plat mesure 180° : ses deux côtés forment une droite.'],
    ])
    return {
      ...base, kind: 'nombre', unite: '°',
      consigne: `Combien mesure un angle ${nom} ?`,
      attendu: deg(v),
      verifier: numerique(v, (r) => ([0, 90, 180, 360].includes(r) ? 'angles-nature' : undefined)),
      explication: e,
    }
  }
  if (niv === 2) {
    const e = choix(EQUERRES)
    return {
      ...base, kind: 'qcm',
      consigne: e.q,
      choix: melange(e.choix), attendu: e.bonne,
      verifier: qcm(e.bonne, 'angles-equerre'),
      explication: 'Il existe deux sortes d\'équerres : celle dont les angles mesurent 30°, 60° et 90°, et celle dont les angles mesurent 45°, 45° et 90°. Toutes les deux ont un angle droit.',
    }
  }
  if (forme === 1) {
    const obtus = pile()
    const mesures = melange([...new Set([90, 180, alea(91, 99), alea(100, 178), alea(100, 178), alea(4, 80), alea(81, 89)])])
    const bons = mesures.filter((m) => (obtus ? m > 90 && m < 180 : m < 90)).map(deg)
    const liste = bons.length > 1 ? `${bons.slice(0, -1).join(', ')} et ${bons[bons.length - 1]}` : bons[0]
    return {
      ...base, kind: 'multi',
      consigne: `Coche tous les angles ${obtus ? 'obtus' : 'aigus'}.`,
      choix: mesures.map(deg), attendu: bons.join('|'),
      verifier: multi(bons, 'angles-nature'),
      explication: `${obtus ? 'Un angle obtus mesure plus de 90° et moins de 180°' : 'Un angle aigu mesure moins de 90°'}. Ici : ${liste}. ${obtus ? 'Attention aux cas limites : 90° est un angle droit et 180° un angle plat, ils ne sont pas obtus.' : 'Attention au cas limite : 90° est un angle droit, il n\'est pas aigu.'}`,
    }
  }
  const p = choix(PARTAGES), n = choix(p.parts)
  return {
    ...base, kind: 'nombre', unite: '°',
    consigne: `Un angle ${p.nom} est partagé en ${n} angles égaux. Combien mesure chacun de ces angles ?`,
    attendu: deg(p.total / n),
    verifier: numerique(p.total / n, (r) => (PARTAGES.some((k) => k.total !== p.total && r === k.total / n) ? 'angles-nature' : undefined)),
    explication: `Un angle ${p.nom} mesure ${deg(p.total)}. On partage en ${n} : ${deg(p.total)} ÷ ${n} = ${deg(p.total / n)}.`,
    indice: `Combien mesure un angle ${p.nom} ?`,
  }
}

// ───────────────────────── Automatisme 2 : angles supplémentaires, bissectrice ─────────────────────────

const anglesSupplementaires: Generateur = (niv) => {
  const base = { gen: 'angles-supplementaires', obj: O('a2'), kind: 'nombre' as const, unite: '°' }
  const forme = alea(1, 3)
  const piege180 = (x: number) => (r: number) => (r === 90 - x || r === 360 - x || r === x ? 'angles-180' : undefined)
  if (niv <= 1 || (niv >= 3 && forme === 1)) {
    const surFigure = niv <= 1 && forme === 1
    const x = (surFigure ? choix([alea(28, 85), alea(95, 152)]) : choix([alea(15, 85), alea(95, 165)])) + (niv >= 3 ? 0.5 : 0)
    if (surFigure) {
      // Sur une figure : deux angles adjacents qui forment un angle plat.
      const t0 = alea(-8, 8), aGauche = pile()
      const connu = aGauche ? 180 - x : x
      return {
        ...base,
        consigne: 'Les points A, O et B sont alignés. Combien mesure l\'angle marqué « ? » ?',
        figure: figureRayons([t0, t0 + x, t0 + 180], [{ de: 0, a: 1, etiquette: aGauche ? '?' : deg(x), couleur: aGauche ? 'cyan' : 'orange' }, { de: 1, a: 2, etiquette: aGauche ? deg(180 - x) : '?', couleur: aGauche ? 'orange' : 'cyan' }], { points: ['B', '', 'A'], origine: [6, 1.6], hauteur: 6.2 }),
        attendu: deg(180 - connu),
        verifier: numerique(180 - connu, piege180(connu)),
        explication: `A, O et B sont alignés : l'angle AOB est un angle plat, il mesure 180°. Les deux angles marqués sont adjacents et le remplissent à eux deux : ils sont supplémentaires. 180° − ${deg(connu)} = ${deg(180 - connu)}.`,
        indice: 'Ensemble, les deux angles forment un angle plat.',
      }
    }
    return {
      ...base,
      consigne: `Deux angles sont supplémentaires. L'un mesure ${deg(x)}. Combien mesure l'autre ?`,
      attendu: deg(180 - x),
      verifier: numerique(180 - x, piege180(x)),
      explication: `Deux angles supplémentaires ont une somme égale à 180°. 180° − ${deg(x)} = ${deg(180 - x)}.`,
      indice: 'Supplémentaires : leur somme vaut 180°, comme un angle plat.',
    }
  }
  if (niv === 2 && forme === 1) {
    const juste = pile()
    const a = alea(25, 155), b = juste ? 180 - a : 180 - a + choix([-90, -10, -5, 5, 10, 20].filter((d) => 180 - a + d > 5))
    return {
      ...base, kind: 'qcm', unite: undefined,
      consigne: `Deux angles mesurent ${deg(a)} et ${deg(b)}. Sont-ils supplémentaires ?`,
      choix: ['Oui', 'Non'], attendu: juste ? 'Oui' : 'Non',
      verifier: qcm(juste ? 'Oui' : 'Non', 'angles-180'),
      explication: `${deg(a)} + ${deg(b)} = ${deg(a + b)}. ${juste ? 'La somme vaut 180° : les deux angles sont supplémentaires.' : 'La somme ne vaut pas 180° : les deux angles ne sont pas supplémentaires.'}`,
    }
  }
  if (forme <= 2 || niv === 2) {
    // La bissectrice : moitié ou double. Au niveau 3, l'angle entier a une mesure impaire.
    const k = niv >= 3 ? alea(25, 70) + 0.5 : alea(25, 72)
    const t0 = alea(5, 18)
    const moitie = niv >= 3 || forme === 2
    return {
      ...base,
      consigne: moitie
        ? `L'angle xOy mesure ${deg(2 * k)}. La demi-droite [Oz) est sa bissectrice. Combien mesure l'angle xOz ?`
        : `La demi-droite [Oz) est la bissectrice de l'angle xOy. L'angle xOz mesure ${deg(k)}. Combien mesure l'angle xOy ?`,
      figure: figureRayons([t0, t0 + k, t0 + 2 * k], [{ de: 0, a: 1, etiquette: moitie ? '?' : deg(k), couleur: moitie ? 'cyan' : 'orange', rayon: 40 }, { de: 1, a: 2, couleur: moitie ? 'cyan' : 'orange', rayon: 40 }], { noms: ['x', 'z', 'y'] }),
      attendu: deg(moitie ? k : 2 * k),
      verifier: numerique(moitie ? k : 2 * k, (r) => (r === 4 * k || r === k / 2 || r === (moitie ? 2 * k : k) ? 'angles-bissectrice' : undefined)),
      explication: moitie
        ? `La bissectrice partage l'angle xOy en deux angles égaux : chacun mesure ${deg(2 * k)} ÷ 2 = ${deg(k)}.`
        : `La bissectrice partage l'angle xOy en deux angles égaux, xOz et zOy. L'angle entier mesure donc 2 × ${deg(k)} = ${deg(2 * k)}.`,
      indice: 'La bissectrice partage un angle en deux angles égaux.',
    }
  }
  // Niveau 3 : trois angles qui forment un angle plat.
  let a: number, b: number
  do { a = alea(35, 75); b = alea(35, 75) } while (a + b > 145)
  const t0 = alea(-8, 8)
  const mesures = [a, b, 180 - a - b]
  const cherche = alea(0, 2)
  const [u, v] = mesures.filter((_, i) => i !== cherche)
  const couleurs: Couleur[] = ['orange', 'vert']
  return {
    ...base,
    consigne: 'Les points A, O et B sont alignés. Combien mesure l\'angle marqué « ? » ?',
    figure: figureRayons([t0, t0 + a, t0 + a + b, t0 + 180], mesures.map((m, i) => ({ de: i, a: i + 1, etiquette: i === cherche ? '?' : deg(m), couleur: i === cherche ? 'cyan' as Couleur : couleurs[i > cherche ? i - 1 : i] })), { points: ['B', '', '', 'A'], origine: [6, 1.6], hauteur: 6.2 }),
    attendu: deg(mesures[cherche]),
    verifier: numerique(mesures[cherche], (r) => (r === u + v ? 'angles-etape' : r === 360 - u - v || r === 90 - u - v ? 'angles-180' : undefined)),
    explication: `A, O et B sont alignés : les trois angles forment ensemble un angle plat, soit 180°. ${deg(u)} + ${deg(v)} = ${deg(u + v)}, puis 180° − ${deg(u + v)} = ${deg(mesures[cherche])}.`,
    indice: 'Les trois angles réunis forment un angle plat.',
  }
}

// ───────────────────────── Automatisme 3 : angles opposés par le sommet ─────────────────────────

const CROISEMENTS = [
  { debut: 'Les lames de deux escrimeurs se croisent', objet: 'les lames' },
  { debut: 'Les sabres de deux samouraïs se croisent', objet: 'les sabres' },
  { debut: 'Deux routes rectilignes se croisent', objet: 'les routes' },
  { debut: 'Deux faisceaux laser se croisent', objet: 'les faisceaux' },
  { debut: 'Les trajectoires rectilignes de deux vaisseaux se croisent', objet: 'les trajectoires' },
  { debut: 'Sur la pelouse du stade, deux lignes blanches se croisent', objet: 'les lignes' },
]

const anglesOpposes: Generateur = (niv) => {
  const base = { gen: 'angles-opposes', obj: O('a3') }
  const t0 = alea(-15, 15)
  const x = choix([alea(40, 80), alea(100, 140)])
  if (niv <= 1 || (niv === 2 && alea(1, 3) === 1)) {
    const k = alea(0, 3), oppose = Math.random() < 0.6
    const cible = oppose ? k + 2 : k + choix([1, 3])
    const mes = secteurs([t0, t0 + x])
    const connu = mes[k], reponse = mes[cible % 4]
    return {
      ...base, kind: 'nombre', unite: '°',
      consigne: 'Deux droites se coupent. Combien mesure l\'angle marqué « ? » ?',
      figure: figureEtoile([t0, t0 + x], [{ secteur: k, etiquette: deg(connu), couleur: 'orange' }, { secteur: cible, etiquette: '?', couleur: 'cyan' }]),
      attendu: deg(reponse),
      verifier: numerique(reponse, (r) => (r === 180 - reponse ? (oppose ? 'angles-supplementaire' : 'angles-oppose') : undefined)),
      explication: oppose
        ? `L'angle « ? » et l'angle de ${deg(connu)} se font face : ils sont opposés par le sommet, donc égaux. L'angle « ? » mesure ${deg(connu)}.`
        : `L'angle « ? » et l'angle de ${deg(connu)} sont côte à côte : ils sont adjacents et forment ensemble un angle plat. Ils sont donc supplémentaires : 180° − ${deg(connu)} = ${deg(reponse)}.`,
      indice: 'Les deux angles se font-ils face, ou sont-ils côte à côte ?',
    }
  }
  if (niv === 2 && pile()) {
    const numeros = melange([1, 2, 3, 4])
    const couleurs: Couleur[] = ['orange', 'cyan', 'vert', 'rose']
    const k = alea(0, 3)
    const n = numeros[k], face = numeros[(k + 2) % 4], cotes = [numeros[(k + 1) % 4], numeros[(k + 3) % 4]].sort()
    return {
      ...base, kind: 'qcm',
      consigne: `Deux droites se coupent en formant quatre angles. Quel angle est opposé par le sommet à l'angle ${n} ?`,
      figure: figureEtoile([t0, t0 + x], numeros.map((num, i) => ({ secteur: i, etiquette: String(num), couleur: couleurs[num - 1] }))),
      choix: [1, 2, 3, 4].filter((i) => i !== n).map((i) => `angle ${i}`),
      attendu: `angle ${face}`,
      verifier: qcm(`angle ${face}`, 'angles-oppose'),
      explication: `L'angle ${n} et l'angle ${face} se font face : les côtés de l'un prolongent les côtés de l'autre. Ils sont opposés par le sommet. Les angles ${cotes[0]} et ${cotes[1]}, eux, sont à côté de l'angle ${n} : ils lui sont adjacents.`,
    }
  }
  if (niv === 2) {
    const s = choix(CROISEMENTS), enFace = pile()
    return {
      ...base, kind: 'nombre', unite: '°',
      consigne: `${s.debut} en formant un angle de ${deg(x)}. ${enFace ? 'Combien mesure l\'angle opposé par le sommet à celui-ci ?' : 'Combien mesure chacun des deux angles adjacents à celui-ci ?'}`,
      attendu: deg(enFace ? x : 180 - x),
      verifier: numerique(enFace ? x : 180 - x, (r) => (r === (enFace ? 180 - x : x) ? (enFace ? 'angles-supplementaire' : 'angles-oppose') : undefined)),
      explication: enFace
        ? `Deux angles opposés par le sommet sont égaux : l'angle d'en face mesure aussi ${deg(x)}.`
        : `Chaque angle adjacent forme avec l'angle de ${deg(x)} un angle plat : 180° − ${deg(x)} = ${deg(180 - x)}.`,
      indice: 'Fais un croquis : deux droites qui se coupent, et les quatre angles.',
    }
  }
  if (pile()) {
    const s = choix(CROISEMENTS), grand = x < 90
    return {
      ...base, kind: 'nombre', unite: '°',
      consigne: `${s.debut}. L'un des quatre angles formés mesure ${deg(x)}. Combien mesure le plus ${grand ? 'grand' : 'petit'} des quatre angles ?`,
      attendu: deg(180 - x),
      verifier: numerique(180 - x, (r) => (r === x ? 'angles-oppose' : r === 360 - x || r === 90 - x ? 'angles-180' : undefined)),
      explication: `Les quatre angles sont égaux deux à deux (opposés par le sommet) : deux mesurent ${deg(x)}, les deux autres 180° − ${deg(x)} = ${deg(180 - x)}, car deux angles adjacents forment un angle plat. Le plus ${grand ? 'grand' : 'petit'} mesure donc ${deg(180 - x)}.`,
      indice: 'Deux droites qui se coupent forment deux paires d\'angles égaux.',
    }
  }
  // Trois droites concourantes : six angles, égaux deux à deux.
  let a: number, b: number
  do { a = alea(36, 70); b = alea(36, 70) } while (a + b > 142 || a + b === 90 || a === b || 180 - a - b === a || 180 - a - b === b)
  const c = 180 - a - b
  return {
    ...base, kind: 'nombre', unite: '°',
    consigne: 'Trois droites se coupent en un même point. Combien mesure l\'angle marqué « ? » ?',
    figure: figureEtoile([t0, t0 + a, t0 + a + b], [{ secteur: choix([0, 3]), etiquette: deg(a), couleur: 'orange' }, { secteur: choix([1, 4]), etiquette: deg(b), couleur: 'vert' }, { secteur: choix([2, 5]), etiquette: '?', couleur: 'cyan' }]),
    attendu: deg(c),
    verifier: numerique(c, (r) => (r === a + b || r === 180 - a || r === 180 - b ? 'angles-etape' : undefined)),
    explication: `Trois droites qui se coupent en un point forment six angles, égaux deux à deux car opposés par le sommet. En tournant autour du point, on rencontre donc trois mesures différentes, puis les mêmes dans le même ordre : ${deg(a)}, ${deg(b)} et celle de l'angle « ? ». Trois angles qui se suivent forment un angle plat : 180° − ${deg(a)} − ${deg(b)} = ${deg(c)}.`,
    indice: 'Chaque angle a un jumeau, opposé par le sommet. Trois angles qui se suivent forment un angle plat.',
  }
}

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  'angles-position': anglesPosition, 'angles-calcul': anglesCalcul, 'angles-paralleles': anglesParalleles,
  'angles-deux-etapes': anglesDeuxEtapes, 'angles-justifier': anglesJustifier,
  'angles-nature': anglesNature, 'angles-supplementaires': anglesSupplementaires, 'angles-opposes': anglesOpposes,
}

/** Pour chaque objectif et chaque automatisme, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['angles-position', 'angles-calcul', 'angles-paralleles', 'angles-deux-etapes', 'angles-justifier'],
  [O('a1')]: ['angles-nature'],
  [O('a2')]: ['angles-supplementaires'],
  [O('a3')]: ['angles-opposes'],
}

export const AUTOMATISMES = [O('a1'), O('a2'), O('a3')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les neuf questions du test de départ : le vocabulaire d'abord, puis les deux sens de la propriété. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O('a1'), 1), questionPour(O('a2'), 1), questionPour(O('a3'), 1),
    questionPour(O(1), 1, 'angles-position'), questionPour(O(1), 1, 'angles-calcul'), questionPour(O(1), 2, 'angles-calcul'),
    questionPour(O(1), 1, 'angles-paralleles'), questionPour(O(1), 1, 'angles-justifier'), questionPour(O(1), 1, 'angles-deux-etapes'),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'Angles et droites parallèles',
  [O('a1')]: 'Nommer un angle : aigu, droit, obtus…',
  [O('a2')]: 'Angles supplémentaires, bissectrice',
  [O('a3')]: 'Angles opposés par le sommet',
}
