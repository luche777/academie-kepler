// Chapitre « Représentation de l'espace » : les questions, fabriquées au hasard, et le diagnostic de chaque erreur.
// Chaque générateur est rattaché à un objectif officiel (representation-de-l-espace.1 à .5) ou à un automatisme (.a1 à .a3).

import type { Cote, ElementGeo, Figure, Generateur, Pt, Question, Verdict } from '../../../moteur/types'
import { alea, arrondi, choix, egal, melange, nb, pile } from '../../../moteur/nombres'
import { couple, numerique, qcm } from '../../../moteur/verif'
import { tirer } from '../../outils'

const O = (n: number | string) => `representation-de-l-espace.${n}`

/** Les erreurs que le logiciel sait reconnaître dans ce chapitre, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  'espace-aire-volume': {
    titre: 'Tu as calculé une aire, pas un volume',
    conseil: 'Un volume compte des cubes : il faut trois dimensions, ou bien l\'aire de la base multipliée par la hauteur.',
  },
  'espace-somme': {
    titre: 'Tu as additionné au lieu de multiplier',
    conseil: 'Pour un volume, on multiplie : longueur × largeur × hauteur, ou aire de la base × hauteur.',
  },
  'espace-cube-triple': {
    titre: 'Le volume d\'un cube n\'est pas 3 × l\'arête',
    conseil: 'Pour un cube d\'arête a, on calcule a × a × a : l\'arête est multipliée trois fois par elle-même.',
  },
  'espace-demi-oublie': {
    titre: 'Tu as oublié de diviser par 2 pour l\'aire du triangle',
    conseil: 'L\'aire d\'un triangle est base × hauteur ÷ 2. Calcule-la d\'abord, puis multiplie par la hauteur du prisme.',
  },
  'espace-demi-inutile': {
    titre: 'Tu as divisé par 2 alors que l\'aire de la base était déjà donnée',
    conseil: 'Quand l\'énoncé donne l\'aire de la base, il reste seulement à la multiplier par la hauteur.',
  },
  'espace-conv-1000': {
    titre: 'Entre deux unités de volume voisines, le rapport est 1 000',
    conseil: 'Un cube de 1 dm d\'arête contient 10 × 10 × 10 = 1 000 cubes de 1 cm d\'arête. Une marche : × 1 000. Deux marches : × 1 000 000. Jamais × 10 ni × 100.',
  },
  'espace-conv-sens': {
    titre: 'La conversion est faite dans le mauvais sens',
    conseil: 'Vers une unité plus petite, il en faut davantage : on multiplie. Vers une unité plus grande, il en faut moins : on divise.',
  },
  'espace-capacite': {
    titre: 'Le lien entre litres et unités de volume est à revoir',
    conseil: 'Retiens trois égalités : 1 L = 1 dm³ ; 1 mL = 1 cm³ ; 1 m³ = 1 000 L.',
  },
  'espace-rayon-diametre': {
    titre: 'Rayon et diamètre confondus',
    conseil: 'Le rayon est la moitié du diamètre. Dans π × r², c\'est le rayon qu\'il faut.',
  },
  'espace-perimetre-aire': {
    titre: 'Tu as utilisé la formule du périmètre du cercle',
    conseil: '2 × π × r donne la longueur du tour. L\'aire du disque, c\'est π × r × r.',
  },
  'espace-carre': {
    titre: 'Le rayon n\'a pas été multiplié par lui-même',
    conseil: 'Dans π × r², on calcule d\'abord r × r, puis on multiplie par π.',
  },
  'espace-arrondi': {
    titre: 'Le bon calcul, mais pas le bon arrondi',
    conseil: 'Relis la précision demandée (à l\'unité, au dixième…), puis regarde le chiffre suivant : à partir de 5, on arrondit au-dessus.',
  },
  'espace-solide-vocabulaire': {
    titre: 'Face, arête ou sommet ?',
    conseil: 'Une face est une surface, une arête est un segment où deux faces se rejoignent, un sommet est un point où des arêtes se rejoignent.',
  },
  'espace-caches': {
    titre: 'Tu as compté seulement ce qui est visible',
    conseil: 'Les pointillés montrent les arêtes cachées : à l\'arrière, il y a aussi des faces, des arêtes et des sommets à compter.',
  },
  'espace-bases': {
    titre: 'Les deux bases ont été oubliées (ou une seule a été comptée)',
    conseil: 'Un prisme droit a deux bases identiques, en plus de ses faces latérales : pense toujours aux deux.',
  },
  'espace-aretes': {
    titre: 'Toutes les arêtes n\'ont pas été comptées',
    conseil: 'Compte par groupes : les arêtes d\'une base, celles de l\'autre base, puis celles qui relient les deux bases.',
  },
  'espace-face': {
    titre: 'Ce ne sont pas les dimensions de cette face',
    conseil: 'Repère les deux arêtes qui bordent la face demandée et lis leurs longueurs réelles : sur le dessin, seule la face avant n\'est pas déformée.',
  },
  'espace-perspective': {
    titre: 'Une règle de la perspective cavalière à revoir',
    conseil: 'Face avant non déformée, arêtes parallèles dessinées parallèles, arêtes cachées en pointillés.',
  },
  'espace-fuyante': {
    titre: 'L\'arête n\'est pas parallèle aux autres',
    conseil: 'Refais exactement le même déplacement que pour l\'arête déjà tracée : autant de carreaux sur le côté, autant vers le haut.',
  },
  'espace-patron': {
    titre: 'Ce patron est à revoir',
    conseil: 'Plie le patron dans ta tête : chaque face doit trouver sa place, sans trou et sans que deux faces se recouvrent.',
  },
  'espace-face-opposee': {
    titre: 'Ce n\'est pas la face opposée',
    conseil: 'Deux faces opposées ne se touchent jamais, même par un côté. Dans un pavé droit, elles sont identiques.',
  },
  'espace-patron-dimension': {
    titre: 'Ce n\'est pas la bonne longueur sur le patron',
    conseil: 'Sur un patron, deux côtés qui se collent l\'un contre l\'autre ont la même longueur : cherche quel côté vient contre lequel.',
  },
  'espace-tour': {
    titre: 'Sur le patron, les faces latérales font tout le tour de la base',
    conseil: 'Mises côte à côte, les faces latérales forment un rectangle dont la longueur est le périmètre de la base.',
  },
  'espace-vue': {
    titre: 'Une vue se dessine à plat',
    conseil: 'Dans une vue, on dessine seulement ce que l\'on voit depuis cette direction : une pile de cubes vue de dessus, c\'est un seul carré.',
  },
  'espace-cubes-caches': {
    titre: 'Des cubes cachés ont été oubliés',
    conseil: 'Compte pile par pile : un cube placé en hauteur repose toujours sur d\'autres cubes, même si on ne les voit pas.',
  },
}

// ───────────────────────── Outils du chapitre ─────────────────────────

const MILLE = nb(1000)
/** « de faces », « d'arêtes » : l'élision devant une voyelle. */
const de = (mot: string) => (/^[aeiouéèêh]/i.test(mot) ? `d'${mot}` : `de ${mot}`)
const carreaux = (n: number) => `${n} carreau${n > 1 ? 'x' : ''}`
const centre = (pts: Pt[]): Pt => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length]
const PRECISIONS = ['à l\'unité', 'au dixième']

/**
 * k × π arrondi à « dec » décimales, à condition que π et 3,14 donnent le même arrondi.
 * Sinon on rend null, et le générateur tire d'autres nombres : la réponse attendue ne dépend ainsi jamais de la valeur de π utilisée.
 */
function arrondiPi(k: number, dec: number): number | null {
  const a = arrondi(k * Math.PI, dec)
  return egal(a, arrondi(k * 3.14 + 1e-7, dec)) && egal(a, arrondi(k * 3.14 - 1e-7, dec)) ? a : null
}

/** La précision (0 ou 1 décimale, au hasard) pour laquelle k × π s'arrondit sans ambiguïté ; null s'il n'y en a pas. */
function precisionPi(k: number, ordre = pile() ? [1, 0] : [0, 1]): { dec: number; a: number } | null {
  for (const dec of ordre) {
    const a = arrondiPi(k, dec)
    if (a !== null) return { dec, a }
  }
  return null
}

const pres = (r: number, v: number, dec: number) => Math.abs(r - v) <= Math.max(0.6 * 10 ** -dec, Math.abs(v) * 0.002)

/**
 * Vérifie une valeur approchée de k × π, demandée avec « dec » décimales.
 * On accepte l'arrondi demandé, et aussi une réponse plus précise que demandé (78,54 au lieu de 78,5),
 * qu'elle vienne de π ≈ 3,14 ou de la touche π de la calculatrice. Une réponse moins précise, ou mal arrondie, est signalée comme telle.
 * « pieges » : les valeurs fausses reconnues, avec leur étiquette.
 */
function verifPi(k: number, dec: number, pieges: [number, string][] = []) {
  // De π ≈ 3,14 à π ≈ 3,1416 : toutes les valeurs que l'élève peut obtenir honnêtement.
  const a = arrondi(k * Math.PI, dec), bas = k * 3.14, haut = k * 3.1416
  const utiles = pieges.filter(([v]) => !pres(v, k * Math.PI, dec))
  const coupes = [bas, haut].flatMap((v) => [0, 1, 2].flatMap((d) => [Math.floor(v * 10 ** d) / 10 ** d, Math.ceil(v * 10 ** d) / 10 ** d]))
  const piege = (r: number) => utiles.find(([v]) => pres(r, v, dec))?.[1] ?? (coupes.some((v) => Math.abs(r - v) < 1e-9) || (r > bas && r < haut) ? 'espace-arrondi' : undefined)
  const exact = numerique(a, piege)
  return (rep: string): Verdict => {
    const decimales = (rep.replace(/\s/g, '').split(/[.,]/)[1] ?? '').length
    if (decimales <= dec || exact(rep).ok) return exact(rep)
    return numerique((bas + haut) / 2, piege, (haut - bas) / 2 + 0.5 * 10 ** -decimales)(rep)
  }
}

/** « 25 × 3,14 = 78,5 », suivi de l'arrondi quand il change quelque chose. */
function calculPi(k: number, a: number, dec: number, u: string) {
  // k a au plus 4 décimales (9,15 × 9,15 = 83,7225) : k × 3,14 en a au plus 6, qu'il faut toutes écrire après « = ».
  const brut = arrondi(k * 3.14, 6)
  return `${nb(k)} × 3,14 = ${nb(brut, 6)}${egal(brut, a) ? ` ${u}` : `, soit environ ${nb(a)} ${u} (arrondi ${PRECISIONS[dec]})`}`
}

// ───────────────────────── Objectif 1 : perspective cavalière, vocabulaire des solides ─────────────────────────

const POLYGONES = [
  { n: 3, nom: 'triangles' }, { n: 4, nom: 'quadrilatères' }, { n: 5, nom: 'pentagones' }, { n: 6, nom: 'hexagones' }, { n: 8, nom: 'octogones' },
]

const MOTS = { faces: 'faces', sommets: 'sommets', aretes: 'arêtes' }
type Compte = keyof typeof MOTS

const DESSINES = {
  pave: {
    un: 'un pavé droit', total: { faces: 6, sommets: 8, aretes: 12 }, vus: { faces: 3, sommets: 7, aretes: 9 },
    e: {
      faces: 'Un pavé droit a 6 faces : devant, derrière, dessus, dessous, à gauche, à droite. Sur le dessin, on n\'en voit que 3.',
      sommets: 'Un pavé droit a 8 sommets : 4 pour la face avant et 4 pour la face arrière. L\'un d\'eux est caché, là où se rejoignent les pointillés.',
      aretes: 'Un pavé droit a 12 arêtes : 4 pour la face avant, 4 pour la face arrière et 4 qui les relient. Les 3 arêtes en pointillés sont cachées, mais elles comptent.',
    },
  },
  cube: {
    un: 'un cube', total: { faces: 6, sommets: 8, aretes: 12 }, vus: { faces: 3, sommets: 7, aretes: 9 },
    e: {
      faces: 'Un cube a 6 faces, toutes carrées. Sur le dessin, on n\'en voit que 3 : les 3 autres sont derrière.',
      sommets: 'Un cube a 8 sommets : 4 pour la face avant et 4 pour la face arrière. L\'un d\'eux est caché, là où se rejoignent les pointillés.',
      aretes: 'Un cube a 12 arêtes : 4 pour la face avant, 4 pour la face arrière et 4 qui les relient. Les 3 arêtes en pointillés sont cachées, mais elles comptent.',
    },
  },
  prisme: {
    un: 'un prisme droit', total: { faces: 5, sommets: 6, aretes: 9 }, vus: { faces: 2, sommets: 5, aretes: 6 },
    e: {
      faces: 'Ce prisme droit a 2 bases (les deux triangles) et 3 faces latérales (des rectangles) : 2 + 3 = 5 faces. Sur le dessin, on n\'en voit que 2.',
      sommets: 'Chaque base triangulaire a 3 sommets : 2 × 3 = 6 sommets. L\'un d\'eux est caché, là où se rejoignent les pointillés.',
      aretes: 'Chaque triangle a 3 arêtes, et 3 arêtes relient les deux triangles : 3 + 3 + 3 = 9 arêtes. Les 3 arêtes en pointillés sont cachées, mais elles comptent.',
    },
  },
}

function solideDessine(): Question {
  const forme = choix(['pave', 'cube', 'prisme', 'prisme'] as const), s = DESSINES[forme]
  const figure: Figure = { type: 'solide', forme, dims: {} }
  if (alea(1, 4) === 1)
    return {
      gen: 'solides', obj: O(1), kind: 'nombre', figure,
      consigne: `Voici ${s.un} dessiné en perspective cavalière. Combien de ses arêtes sont cachées ?`,
      unite: 'arêtes', attendu: '3 arêtes',
      verifier: numerique(3, (r) => (r === s.total.aretes ? 'lecture' : r === s.vus.aretes ? 'espace-caches' : undefined)),
      explication: `En perspective cavalière, les arêtes cachées sont dessinées en pointillés. Ici, il y en a 3. Les ${s.vus.aretes} autres arêtes sont en traits pleins.`,
      indice: 'Comment dessine-t-on une arête que l\'on ne peut pas voir ?',
    }
  const quoi = choix(['faces', 'sommets', 'aretes'] as Compte[])
  return {
    gen: 'solides', obj: O(1), kind: 'nombre', figure,
    consigne: `Voici ${s.un} dessiné en perspective cavalière. Combien ${de(MOTS[quoi])} a-t-il en tout ?`,
    unite: MOTS[quoi], attendu: `${s.total[quoi]} ${MOTS[quoi]}`,
    verifier: numerique(s.total[quoi], (r) => (r === s.vus[quoi] ? 'espace-caches' : Object.values(s.total).includes(r) ? 'espace-solide-vocabulaire' : undefined)),
    explication: s.e[quoi],
    indice: 'N\'oublie pas ce qui est caché à l\'arrière du solide.',
  }
}

function solideNomme(): Question {
  if (pile()) {
    const bonne = 'Deux disques'
    return {
      gen: 'solides', obj: O(1), kind: 'qcm', figure: { type: 'solide', forme: 'cylindre', dims: {} },
      consigne: 'Voici un cylindre de révolution dessiné en perspective cavalière. Quelle est, en réalité, la forme de ses deux bases ?',
      choix: melange([bonne, 'Deux ovales', 'Deux rectangles', 'Deux demi-disques']),
      attendu: bonne,
      verifier: qcm(bonne, 'vocabulaire', { 'Deux ovales': 'espace-perspective' }),
      explication: 'Les bases d\'un cylindre de révolution sont deux disques identiques. Sur le dessin, on les voit de biais : elles sont dessinées comme des ovales.',
    }
  }
  const s = choix([
    { forme: 'pave' as const, bonne: 'Un pavé droit', e: 'Six faces rectangulaires : c\'est un pavé droit. Sur le dessin, les faces du dessus et de côté ressemblent à des parallélogrammes, mais ce sont bien des rectangles.' },
    { forme: 'prisme' as const, bonne: 'Un prisme droit à base triangulaire', e: 'Deux bases identiques (les triangles), reliées par des faces rectangulaires : c\'est un prisme droit à base triangulaire.' },
    { forme: 'cylindre' as const, bonne: 'Un cylindre de révolution', e: 'Deux bases en forme de disque, reliées par une surface courbe : c\'est un cylindre de révolution.' },
  ])
  return {
    gen: 'solides', obj: O(1), kind: 'qcm', figure: { type: 'solide', forme: s.forme, dims: {} },
    consigne: 'Quel solide est dessiné ici en perspective cavalière ?',
    choix: melange(['Un pavé droit', 'Un prisme droit à base triangulaire', 'Un cylindre de révolution', 'Une pyramide']),
    attendu: s.bonne,
    verifier: qcm(s.bonne, 'vocabulaire'),
    explication: s.e,
  }
}

function prismeCompte(): Question {
  const p = choix(POLYGONES), n = p.n
  const cas = choix([
    { quoi: 'faces latérales', v: n, e: `Chaque côté de la base porte une face latérale rectangulaire. La base a ${n} côtés : il y a ${n} faces latérales.`, pieges: [[n + 2, 'espace-solide-vocabulaire']] },
    { quoi: 'faces en tout', v: n + 2, e: `Il y a ${n} faces latérales (une par côté de la base) et 2 bases : ${n} + 2 = ${n + 2} faces.`, pieges: [[n, 'espace-bases'], [n + 1, 'espace-bases']] },
    { quoi: 'sommets', v: 2 * n, e: `Chaque base a ${n} sommets, et il y a 2 bases : 2 × ${n} = ${2 * n} sommets.`, pieges: [[n, 'espace-bases'], [3 * n, 'espace-solide-vocabulaire']] },
    { quoi: 'arêtes', v: 3 * n, e: `${n} arêtes pour une base, ${n} pour l'autre, et ${n} arêtes latérales qui relient les deux bases : 3 × ${n} = ${3 * n} arêtes.`, pieges: [[2 * n, 'espace-aretes'], [n, 'espace-aretes']] },
  ] as { quoi: string; v: number; e: string; pieges: [number, string][] }[])
  const unite = cas.quoi.replace(' en tout', '')
  return {
    gen: 'solides', obj: O(1), kind: 'nombre',
    consigne: `Un prisme droit a pour bases deux ${p.nom} (${n} côtés chacun). Combien a-t-il ${de(cas.quoi)} ?`,
    unite, attendu: `${cas.v} ${unite}`,
    verifier: numerique(cas.v, (r) => cas.pieges.find(([v]) => v === r)?.[1]),
    explication: cas.e,
    indice: 'Imagine le solide : deux bases identiques, reliées par des rectangles.',
  }
}

function prismeRetrouve(): Question {
  const n = choix([3, 4, 5, 6, 7, 8, 10, 12])
  const cas = choix([
    { v: n + 2, quoi: 'faces', e: `Parmi les ${n + 2} faces, 2 sont les bases. Il reste ${n + 2} − 2 = ${n} faces latérales, une par côté de la base : chaque base a ${n} côtés.` },
    { v: 2 * n, quoi: 'sommets', e: `Les sommets se partagent entre les deux bases : ${2 * n} ÷ 2 = ${n} sommets par base, donc ${n} côtés.` },
    { v: 3 * n, quoi: 'arêtes', e: `Un prisme dont la base a n côtés a n arêtes sur chaque base et n arêtes latérales, soit 3 × n arêtes. Ici ${3 * n} ÷ 3 = ${n} : chaque base a ${n} côtés.` },
  ])
  return {
    gen: 'solides', obj: O(1), kind: 'nombre',
    consigne: `Un prisme droit a ${cas.v} ${cas.quoi} en tout. Combien de côtés a chacune de ses deux bases ?`,
    unite: 'côtés', attendu: `${n} côtés`,
    verifier: numerique(n, (r) => (cas.quoi === 'faces' && r === n + 2 ? 'espace-bases' : cas.quoi === 'arêtes' && r === (3 * n) / 2 ? 'espace-aretes' : undefined)),
    explication: cas.e,
    indice: 'Fais un essai avec un prisme à base triangulaire : combien a-t-il de faces, de sommets, d\'arêtes ?',
  }
}

const solides: Generateur = (niv) => (niv <= 1 ? (alea(1, 3) === 1 ? solideNomme() : solideDessine()) : niv === 2 ? prismeCompte() : prismeRetrouve())

const REGLES: { t: string; v: boolean; e: string; err?: string }[] = [
  { t: 'En perspective cavalière, les arêtes cachées sont dessinées en pointillés.', v: true, e: 'C\'est la convention : des traits pleins pour ce que l\'on voit, des pointillés pour ce qui est caché derrière.' },
  { t: 'En perspective cavalière, deux arêtes parallèles dans la réalité sont dessinées parallèles.', v: true, e: 'La perspective cavalière conserve le parallélisme : c\'est ce qui permet de dessiner un pavé sur un quadrillage.' },
  { t: 'En perspective cavalière, toutes les faces d\'un cube sont dessinées comme des carrés.', v: false, e: 'Seules les faces avant et arrière sont dessinées comme des carrés. Les autres sont dessinées comme des parallélogrammes, alors que ce sont des carrés en réalité.' },
  { t: 'En perspective cavalière, la face avant d\'un pavé droit n\'est pas déformée : elle est dessinée comme un rectangle.', v: true, e: 'La face avant (et la face arrière) garde sa vraie forme. Ce sont les autres faces qui sont déformées.' },
  { t: 'Sur un dessin en perspective cavalière, un angle droit de la réalité est toujours dessiné comme un angle droit.', v: false, e: 'Sur les faces du dessus et de côté, les angles droits sont déformés : ces faces rectangulaires deviennent des parallélogrammes sur le dessin.' },
  { t: 'En perspective cavalière, on ne dessine pas du tout les arêtes cachées.', v: false, e: 'On les dessine, mais en pointillés : elles aident à comprendre la forme du solide.' },
  { t: 'En perspective cavalière, les deux bases d\'un cylindre posé debout sont dessinées comme des ovales.', v: true, e: 'Les bases sont des disques, mais on les voit de biais : sur le dessin, elles deviennent des ovales.' },
  { t: 'En perspective cavalière, deux arêtes parallèles et de même longueur dans la réalité sont dessinées parallèles et de même longueur.', v: true, e: 'C\'est la règle qui permet de terminer un dessin : on reporte le même déplacement pour chaque arête qui part vers l\'arrière.' },
  { t: 'Les faces latérales d\'un prisme droit sont des triangles.', v: false, e: 'Les faces latérales d\'un prisme droit sont toujours des rectangles. Ce sont ses bases qui peuvent être des triangles.', err: 'vocabulaire' },
  { t: 'Un prisme droit a deux bases identiques, qui sont des polygones.', v: true, e: 'C\'est sa définition : deux bases identiques (triangles, rectangles, pentagones…) reliées par des faces latérales rectangulaires.', err: 'vocabulaire' },
  { t: 'Un pavé droit est un prisme droit dont les bases sont des rectangles.', v: true, e: 'Un pavé droit a bien deux bases identiques (deux rectangles) et des faces latérales rectangulaires : c\'est un prisme droit particulier.', err: 'vocabulaire' },
  { t: 'Les deux bases d\'un cylindre de révolution sont des disques identiques.', v: true, e: 'Un cylindre de révolution a deux bases, qui sont deux disques de même rayon, et une surface latérale courbe.', err: 'vocabulaire' },
]

/** Un pavé droit dont la longueur est la plus grande dimension (comme sur le dessin du logiciel). */
function dimsPave(min = 5, max = 9) {
  const L = alea(min, max)
  let l = alea(2, L - 1), h = alea(2, L - 1)
  while (l === h) h = alea(2, L - 1)
  return { L, l, h }
}
const figurePave = (L: number, l: number, h: number, u: string): Figure => ({ type: 'solide', forme: 'pave', dims: { L: `${nb(L)} ${u}`, l: `${nb(l)} ${u}`, h: `${nb(h)} ${u}` } })

const perspective: Generateur = (niv) => {
  if (niv <= 1) {
    const a = choix(REGLES)
    return {
      gen: 'perspective', obj: O(1), kind: 'qcm',
      consigne: 'Vrai ou faux ?', calcul: a.t,
      choix: ['Vrai', 'Faux'], attendu: a.v ? 'Vrai' : 'Faux',
      verifier: qcm(a.v ? 'Vrai' : 'Faux', a.err ?? 'espace-perspective'),
      explication: a.e,
    }
  }
  const { L, l, h } = dimsPave()
  const figure = figurePave(L, l, h, 'cm')
  if (niv === 2) {
    if (alea(1, 3) === 1) {
      const d = choix([L, l, h])
      return {
        gen: 'perspective', obj: O(1), kind: 'nombre', figure,
        consigne: `Voici un pavé droit en perspective cavalière. Combien de ses arêtes mesurent en réalité ${d} cm ?`,
        unite: 'arêtes', attendu: '4 arêtes',
        verifier: numerique(4, (r) => (r === 3 ? 'espace-caches' : r === 1 || r === 2 ? 'espace-aretes' : undefined)),
        explication: `Les 12 arêtes d'un pavé droit vont par groupes de 4 arêtes parallèles et de même longueur : ici 4 arêtes de ${L} cm, 4 de ${l} cm et 4 de ${h} cm. Sur le dessin, certaines sont cachées ou raccourcies, mais leur longueur réelle ne change pas.`,
        indice: 'Cherche toutes les arêtes parallèles à celle qui porte cette longueur, y compris en pointillés.',
      }
    }
    const f = choix([
      { nom: 'du dessus', p: L, q: l, e: `Sur le dessin, la face du dessus ressemble à un parallélogramme. En réalité, c'est un rectangle de ${L} cm sur ${l} cm` },
      { nom: 'avant', p: L, q: h, e: `La face avant n'est pas déformée : c'est un rectangle de ${L} cm sur ${h} cm` },
      { nom: 'de droite', p: l, q: h, e: `Sur le dessin, la face de droite ressemble à un parallélogramme. En réalité, c'est un rectangle de ${l} cm sur ${h} cm` },
    ])
    const aires = [L * l, L * h, l * h]
    return {
      gen: 'perspective', obj: O(1), kind: 'nombre', figure,
      consigne: `Voici un pavé droit en perspective cavalière. Quelle est l'aire réelle de sa face ${f.nom} ?`,
      unite: 'cm²', attendu: `${f.p * f.q} cm²`,
      verifier: numerique(f.p * f.q, (r) => (aires.includes(r) ? 'espace-face' : r === L * l * h ? 'modele' : undefined)),
      explication: `${f.e} : son aire est ${f.p} × ${f.q} = ${f.p * f.q} cm².`,
      indice: 'Quelles sont les deux arêtes qui bordent cette face ? Lis leurs longueurs.',
    }
  }
  const forme = alea(1, 3)
  if (forme === 1) {
    const [texte, u] = choix([
      ['Pour renforcer cette caisse, on colle un ruban le long de chacune de ses arêtes. Quelle longueur de ruban faut-il ?', 'dm'],
      ['Un module de la station a la forme de ce pavé droit. Une rampe lumineuse suit chacune de ses arêtes. Quelle est la longueur totale de la rampe ?', 'm'],
      ['On fabrique le squelette de ce pavé droit avec des baguettes, une par arête. Quelle longueur de baguette faut-il en tout ?', 'cm'],
    ])
    const v = 4 * (L + l + h)
    return {
      gen: 'perspective', obj: O(1), kind: 'nombre', figure: figurePave(L, l, h, u),
      consigne: texte, unite: u, attendu: `${v} ${u}`,
      verifier: numerique(v, (r) => (r === 3 * (L + l + h) ? 'espace-caches' : r === L + l + h || r === 2 * (L + l + h) ? 'espace-aretes' : undefined)),
      explication: `Un pavé droit a 12 arêtes : 4 de ${L} ${u}, 4 de ${l} ${u} et 4 de ${h} ${u} (en comptant les arêtes cachées). Longueur totale : 4 × (${L} + ${l} + ${h}) = 4 × ${L + l + h} = ${v} ${u}.`,
      indice: 'Combien d\'arêtes ont la même longueur que chacune des trois arêtes cotées ?',
    }
  }
  if (forme === 2) {
    const a = alea(3, 15), u = choix(['cm', 'dm'])
    return {
      gen: 'perspective', obj: O(1), kind: 'nombre', figure: { type: 'solide', forme: 'cube', dims: { L: `${a} ${u}` } },
      consigne: `On fabrique le squelette de ce cube avec des pailles, une par arête. Quelle longueur de paille faut-il en tout ?`,
      unite: u, attendu: `${12 * a} ${u}`,
      verifier: numerique(12 * a, (r) => (r === 9 * a ? 'espace-caches' : r === 6 * a || r === 8 * a ? 'espace-solide-vocabulaire' : r === 4 * a ? 'espace-aretes' : undefined)),
      explication: `Un cube a 12 arêtes, toutes de même longueur (3 sont cachées sur le dessin). Longueur totale : 12 × ${a} = ${12 * a} ${u}.`,
      indice: 'Combien d\'arêtes a un cube, en comptant celles qui sont cachées ?',
    }
  }
  const [a, b, c] = choix([[3, 4, 5], [5, 5, 6], [4, 5, 6], [6, 7, 8], [5, 5, 8], [2, 3, 4]])
  const lg = alea(6, 12), p = a + b + c, v = 2 * p + 3 * lg
  return {
    gen: 'perspective', obj: O(1), kind: 'nombre',
    consigne: `Une tente a la forme d'un prisme droit. Ses deux bases sont des triangles de côtés ${a} dm, ${b} dm et ${c} dm. Ses trois autres arêtes mesurent ${lg} dm chacune. Son armature suit toutes les arêtes : quelle est sa longueur totale ?`,
    unite: 'dm', attendu: `${v} dm`,
    verifier: numerique(v, (r) => (r === p + 3 * lg ? 'espace-bases' : r === p + lg || r === 2 * p + lg || r === 2 * p ? 'espace-aretes' : undefined)),
    explication: `Chaque triangle a un périmètre de ${a} + ${b} + ${c} = ${p} dm, et il y a deux triangles : 2 × ${p} = ${2 * p} dm. Les trois arêtes latérales font 3 × ${lg} = ${3 * lg} dm. Total : ${2 * p} + ${3 * lg} = ${v} dm.`,
    indice: 'Un prisme droit à base triangulaire a 9 arêtes : 3 + 3 + 3.',
  }
}

/** Terminer un dessin en perspective cavalière sur quadrillage : placer le sommet manquant. */
/** Vrai si le point q est sur le segment [a b] (extrémités comprises). */
const surSegment = (q: Pt, a: Pt, b: Pt) =>
  (b[0] - a[0]) * (q[1] - a[1]) === (b[1] - a[1]) * (q[0] - a[0]) && Math.min(a[0], b[0]) <= q[0] && q[0] <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= q[1] && q[1] <= Math.max(a[1], b[1])

const fuyante: Generateur = (niv) => {
  const gauche = niv >= 2 && pile()
  const prisme = niv >= 3 && pile()
  let avant: Pt[], dx: number, dy: number
  // On tire la face avant et le déplacement vers l'arrière jusqu'à obtenir un dessin lisible :
  // aucun sommet ne doit tomber sur un autre sommet ni sur une arête de la face d'en face.
  for (;;) {
    if (prisme) {
      const w = alea(4, 5), h = alea(3, 4)
      avant = [[0, 0], [w, 0], [alea(1, w - 1), h]]
      dx = (gauche ? -1 : 1) * alea(1, 3); dy = alea(1, 2)
    } else {
      const w = alea(3, 5), h = alea(2, 3)
      avant = [[0, 0], [w, 0], [w, h], [0, h]]
      dx = (gauche ? -1 : 1) * alea(1, Math.min(3, w - 1)); dy = alea(1, h - 1)
    }
    const cotes = avant.map((a, i) => [a, avant[(i + 1) % avant.length]] as [Pt, Pt])
    if (!avant.some(([x, y]) => [1, -1].some((s) => cotes.some(([a, b]) => surSegment([x + s * dx, y + s * dy], a, b))))) break
  }
  const n = avant.length
  const tous = [...avant, ...avant.map(([x, y]) => [x + dx, y + dy] as Pt)]
  const mx = 1 - Math.min(...tous.map((p) => p[0])), my = 1 - Math.min(...tous.map((p) => p[1]))
  const P = tous.map(([x, y]) => [x + mx, y + my] as Pt)
  const noms = prisme ? 'ABCDEF' : 'ABCDEFGH'
  // Le sommet arrière caché : celui dont l'arête part derrière la face avant (un seul au plus).
  const derriere = ([x, y]: Pt) => {
    const q: Pt = [x + dx / 100, y + dy / 100]
    const signes = avant.map((a, i) => { const b = avant[(i + 1) % n]; return (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) })
    return signes.every((v) => v > 0)
  }
  const cache = avant.findIndex(derriere)
  const visibles = Array.from({ length: n }, (_, i) => i).filter((i) => i !== cache)
  // Quel sommet arrière chercher, et quelles arêtes vers l'arrière sont déjà tracées.
  let cible: number, donnees: number[]
  if (niv <= 1) { cible = choix(visibles); donnees = visibles.filter((i) => i !== cible) }
  else if (niv === 2 || prisme) { cible = choix(visibles); donnees = [choix(visibles.filter((i) => i !== cible))] }
  else { cible = cache >= 0 ? cache : choix(visibles); donnees = visibles.filter((i) => i !== cible) }
  const cotesAvant: Cote[] = prisme ? ['so', 'se', gauche ? 'ne' : 'no'] : ['so', 'se', gauche ? 'ne' : 'se', gauche ? 'so' : 'no']
  const cotesArriere: Cote[] = prisme ? Array(3).fill(gauche ? 'no' : 'ne') : ['o', 'e', 'ne', 'no']
  const elements: ElementGeo[] = [{ t: 'polygone', pts: P.slice(0, n), couleur: 'blanc' }]
  for (const i of donnees) elements.push({ t: 'segment', a: P[i], b: P[i + n], couleur: 'cyan' })
  for (const i of donnees) for (const j of donnees) if (j === (i + 1) % n) elements.push({ t: 'segment', a: P[i + n], b: P[j + n], couleur: 'cyan' })
  for (let i = 0; i < n; i++) elements.push({ t: 'point', p: P[i], nom: noms[i], cote: cotesAvant[i] })
  for (const i of donnees) elements.push({ t: 'point', p: P[i + n], nom: noms[i + n], cote: cotesArriere[i], couleur: 'cyan' })
  // La vue : tout le solide, une marge d'un carreau, et un cadre plus large que haut.
  const haut = Math.max(...P.map((p) => p[1])) + 1
  let x1 = Math.max(...P.map((p) => p[0])) + 1, x0 = 0
  const manque = Math.ceil(Math.max(10, 1.6 * haut) - x1)
  if (manque > 0) { x0 = -Math.floor(manque / 2); x1 += Math.ceil(manque / 2) }
  const [sx, sy] = P[cible + n]
  const modele = donnees[0]
  const arete = (i: number) => `[${noms[i]}${noms[i + n]}]`
  const tracees = donnees.length === 1 ? `l'arête ${arete(donnees[0])}` : `les arêtes ${donnees.map(arete).join(', ').replace(/, ([^,]*)$/, ' et $1')}`
  const solide = prisme ? 'un prisme droit' : 'un pavé droit'
  const face = noms.slice(0, n)
  const deplacement = `${carreaux(Math.abs(dx))} vers la ${dx > 0 ? 'droite' : 'gauche'} et ${carreaux(dy)} vers le haut`
  return {
    gen: 'fuyante', obj: O(1), kind: 'point',
    figure: { type: 'geo', vue: [x0, 0, x1, haut], grille: true, elements },
    consigne: cible === cache
      ? `On dessine ${solide} en perspective cavalière sur un quadrillage. Toutes les arêtes visibles sont tracées ; il reste les arêtes cachées, à dessiner en pointillés. Clique sur le point où se trouve le sommet caché ${noms[cible + n]}, au bout de l'arête ${arete(cible)}.`
      : `On dessine ${solide} en perspective cavalière sur un quadrillage. La face avant ${face} est tracée, ainsi que ${tracees} qui part${donnees.length > 1 ? 'ent' : ''} vers l'arrière. Clique sur le point où il faut placer le sommet ${noms[cible + n]}, au bout de l'arête ${arete(cible)}.`,
    attendu: `${noms[cible + n]} est à ${deplacement} de ${noms[cible]}`,
    solution: `${sx};${sy}`,
    verifier: couple(sx, sy, 'espace-fuyante'),
    explication: `Pour aller de ${noms[modele]} à ${noms[modele + n]}, on se déplace de ${deplacement}. Toutes les arêtes qui partent vers l'arrière sont parallèles et de même longueur${cible === cache ? ', même celles qui sont cachées' : ''} : on refait le même déplacement à partir de ${noms[cible]} pour placer ${noms[cible + n]}.`,
    indice: `Compte les carreaux pour aller de ${noms[modele]} à ${noms[modele + n]}, puis refais le même trajet en partant de ${noms[cible]}.`,
  }
}

// ───────────────────────── Objectif 2 : patrons ─────────────────────────

interface FacePlane { pts: Pt[]; role: string; dims: [number, number]; nom: string }

/** Retourne le patron (miroir), le pose à un carreau du bord, et nomme ses faces A, B, C… dans l'ordre de lecture. */
function poser(faces: Omit<FacePlane, 'nom'>[], miroirX: boolean, miroirY: boolean): FacePlane[] {
  const t = faces.map((f) => ({ ...f, nom: '', pts: f.pts.map(([x, y]) => [miroirX ? -x : x, miroirY ? -y : y] as Pt) }))
  const dx = 1 - Math.min(...t.flatMap((f) => f.pts.map((p) => p[0]))), dy = 1 - Math.min(...t.flatMap((f) => f.pts.map((p) => p[1])))
  for (const f of t) f.pts = f.pts.map(([x, y]) => [x + dx, y + dy] as Pt)
  const sommet = (f: FacePlane) => Math.max(...f.pts.map((p) => p[1])), bord = (f: FacePlane) => Math.min(...f.pts.map((p) => p[0]))
  const ordre = t.map((_, i) => i).sort((i, j) => sommet(t[j]) - sommet(t[i]) || bord(t[i]) - bord(t[j]))
  ordre.forEach((i, rang) => { t[i].nom = 'ABCDEFGH'[rang] })
  return t
}

/** Le dessin d'un patron sur quadrillage : chaque face est coloriée et porte son nom. */
export function figurePatron(faces: FacePlane[], extra: ElementGeo[] = [], noms = true): Figure {
  const haut = Math.max(...faces.flatMap((f) => f.pts.map((p) => p[1]))) + 1
  let x1 = Math.max(...faces.flatMap((f) => f.pts.map((p) => p[0]))) + 1, x0 = 0
  const manque = Math.ceil(Math.max(10, 1.5 * haut) - x1)
  if (manque > 0) { x0 = -Math.floor(manque / 2); x1 += Math.ceil(manque / 2) }
  return {
    type: 'geo', vue: [x0, 0, x1, haut], grille: true, hauteur: 400,
    elements: [
      ...faces.map((f): ElementGeo => ({ t: 'polygone', pts: f.pts, couleur: 'cyan', rempli: true })),
      ...(noms ? faces.map((f): ElementGeo => ({ t: 'texte', p: centre(f.pts), txt: f.nom })) : []),
      ...extra,
    ],
  }
}

const rect = (x: number, y: number, w: number, h: number, role: string): Omit<FacePlane, 'nom'> => ({ pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], role, dims: [Math.min(w, h), Math.max(w, h)] })

/** Un patron « en bande » : les rectangles du tour côte à côte, et des rabats au-dessus ou au-dessous. */
function bandePave(larg: number[], c: number, rabats: { sur: number; haut: boolean; h: number }[]) {
  const debut: number[] = []
  let x = 0
  for (const w of larg) { debut.push(x); x += w }
  return [
    ...larg.map((w, i) => rect(debut[i], 0, w, c, 'tour')),
    ...rabats.map((r) => rect(debut[r.sur], r.haut ? c : -r.h, larg[r.sur], r.h, 'rabat')),
  ]
}

/** Trois dimensions différentes, petites, pour un patron qui tient sur le quadrillage. */
function troisDimensions() {
  for (;;) {
    const a = alea(1, 4), b = alea(1, 4), c = alea(1, 4)
    if (a !== b && a !== c && b !== c && a + b <= 6) return { a, b, c }
  }
}

/** Un vrai patron de pavé droit a × b × c : la bande a, b, a, b de hauteur c, un rabat de chaque côté. */
export function patronPaveJuste(a: number, b: number, c: number, sansMiroir = false) {
  const larg = [a, b, a, b], autre = (i: number) => (larg[i] === a ? b : a)
  for (;;) {
    const i = alea(0, 3), j = alea(0, 3)
    if (c + autre(i) + autre(j) > 9) continue
    return poser(bandePave(larg, c, [{ sur: i, haut: true, h: autre(i) }, { sur: j, haut: false, h: autre(j) }]), !sansMiroir && pile(), !sansMiroir && pile())
  }
}

/** Le patron dessiné dans la leçon : un pavé droit de 4 cm sur 2 cm sur 3 cm. */
export const PATRON_LECON: Figure = figurePatron(poser(bandePave([4, 2, 4, 2], 3, [{ sur: 0, haut: true, h: 2 }, { sur: 0, haut: false, h: 2 }]), false, false))

const cmSur = (d: [number, number]) => `${d[0]} cm sur ${d[1]} cm`
const memes = (d: [number, number], e: [number, number]) => d[0] === e[0] && d[1] === e[1]

function patronPaveEstCe(niv: number): Question {
  const { a, b, c } = troisDimensions()
  const larg = [a, b, a, b], autre = (i: number) => (larg[i] === a ? b : a)
  /** Deux positions de rabats (une en haut, une en bas) pour un dessin qui ne soit pas trop haut. */
  const places = (): [number, number] => { for (;;) { const i = alea(0, 3), j = alea(0, 3); if (c + autre(i) + autre(j) <= 9) return [i, j] } }
  const defaut = pile() ? 'aucun' : choix(niv <= 1 ? ['cinq', 'meme-cote'] : niv === 2 ? ['dimension', 'meme-cote'] : ['tour', 'dimension', 'meme-cote'])
  let faces: FacePlane[], explication: string
  const mx = niv >= 2 && pile(), my = pile()
  if (defaut === 'cinq') {
    const i = alea(0, 3)
    faces = poser(bandePave(larg, c, [{ sur: i, haut: true, h: autre(i) }]), mx, my)
    explication = 'Non. Un pavé droit a 6 faces. Ce dessin n\'en a que 5 : il manque une face pour fermer le pavé.'
  } else if (defaut === 'meme-cote') {
    const i = alea(0, 1), j = i + 2
    faces = poser(bandePave(larg, c, [{ sur: i, haut: true, h: autre(i) }, { sur: j, haut: true, h: autre(j) }]), mx, my)
    explication = `Non. Les quatre rectangles alignés s'enroulent pour faire le tour du pavé. Mais les faces ${[faces[4].nom, faces[5].nom].sort().join(' et ')} se rabattent du même côté : elles se recouvrent, et l'autre côté reste ouvert.`
  } else if (defaut === 'dimension') {
    const [i, j] = places()
    const faux = choix([autre(j) - 1, autre(j) + 1, c].filter((v) => v >= 1 && v <= 4 && v !== autre(j)))
    faces = poser(bandePave(larg, c, [{ sur: i, haut: true, h: autre(i) }, { sur: j, haut: false, h: faux }]), mx, my)
    explication = `Non. Les faces ${faces[4].nom} et ${faces[5].nom} doivent fermer les deux côtés du pavé : elles devraient être identiques. Or ${faces[4].nom} mesure ${cmSur(faces[4].dims)} et ${faces[5].nom} mesure ${cmSur(faces[5].dims)}.`
  } else if (defaut === 'tour') {
    const j = alea(0, 1), grand = Math.max(a, b), petit = Math.min(a, b)
    faces = poser(bandePave([grand, grand, petit, petit], c, [{ sur: 0, haut: true, h: petit }, { sur: j, haut: false, h: petit }]), mx, my)
    const [f, g] = [faces[0], faces[1]].sort((p, q) => (p.nom < q.nom ? -1 : 1))
    explication = `Non. Dans un pavé droit, deux faces identiques sont opposées : elles ne se touchent jamais. Ici, les faces ${f.nom} et ${g.nom} (${cmSur(f.dims)} toutes les deux) sont collées côte à côte : en pliant, le tour du pavé ne se referme pas.`
  } else {
    const [i, j] = places()
    faces = poser(bandePave(larg, c, [{ sur: i, haut: true, h: autre(i) }, { sur: j, haut: false, h: autre(j) }]), mx, my)
    const d = [a, b, c].sort((p, q) => p - q)
    explication = `Oui. Les quatre rectangles alignés s'enroulent pour faire le tour du pavé, et les faces ${[faces[4].nom, faces[5].nom].sort().join(' et ')} ferment les deux côtés. On obtient un pavé droit de ${d[0]} cm sur ${d[1]} cm sur ${d[2]} cm.`
  }
  const bonne = defaut === 'aucun' ? 'Oui' : 'Non'
  return {
    gen: 'patron-pave', obj: O(2), kind: 'qcm', figure: figurePatron(faces),
    consigne: 'On découpe cette figure en suivant son contour, puis on plie le long des traits (1 carreau = 1 cm). Est-ce un patron de pavé droit ?',
    choix: ['Oui', 'Non'], attendu: bonne,
    verifier: qcm(bonne, 'espace-patron'),
    explication,
    indice: 'Compte les faces, regarde si elles vont bien par deux, puis imagine le pliage.',
  }
}

function patronPaveOpposee(): Question {
  const { a, b, c } = troisDimensions()
  const faces = patronPaveJuste(a, b, c)
  const i = alea(0, 5), j = i < 4 ? (i + 2) % 4 : 9 - i
  const f = faces[i], g = faces[j]
  return {
    gen: 'patron-pave', obj: O(2), kind: 'qcm', figure: figurePatron(faces),
    consigne: `Voici un patron de pavé droit (1 carreau = 1 cm). Une fois le pavé plié, quelle face est opposée à la face ${f.nom} ?`,
    choix: faces.map((x) => x.nom).filter((x) => x !== f.nom).sort(), attendu: g.nom,
    verifier: qcm(g.nom, 'espace-face-opposee'),
    explication: `Dans un pavé droit, deux faces opposées sont identiques et ne se touchent pas. La face ${f.nom} mesure ${cmSur(f.dims)} ; la seule autre face de mêmes dimensions est ${g.nom}.`,
    indice: 'Deux faces opposées d\'un pavé droit ont les mêmes dimensions.',
  }
}

function patronPaveHauteur(): Question {
  const { a, b, c } = troisDimensions()
  const faces = patronPaveJuste(a, b, c)
  const f = choix(faces)
  const h = [a, b, c].find((v) => !f.dims.includes(v))!
  const d = [a, b, c].sort((p, q) => p - q)
  return {
    gen: 'patron-pave', obj: O(2), kind: 'nombre', figure: figurePatron(faces),
    consigne: `On plie ce patron (1 carreau = 1 cm) pour obtenir un pavé droit, puis on pose le pavé sur sa face ${f.nom}. Quelle est alors sa hauteur ?`,
    unite: 'cm', attendu: `${h} cm`,
    verifier: numerique(h, (r) => (f.dims.includes(r) ? 'espace-patron-dimension' : undefined)),
    explication: `En lisant les côtés des rectangles, on trouve les trois dimensions du pavé : ${d[0]} cm, ${d[1]} cm et ${d[2]} cm. La face ${f.nom} mesure ${cmSur(f.dims)} : la hauteur du pavé posé dessus est la dimension qui reste, ${h} cm.`,
    indice: `Un pavé droit a trois dimensions. Lesquelles sont déjà prises par la face ${f.nom} ?`,
  }
}

function patronPaveManque(): Question {
  const { a, b, c } = troisDimensions()
  const larg = [a, b, a, b], autre = (i: number) => (larg[i] === a ? b : a)
  let i = alea(0, 3), j = alea(0, 3)
  while (c + autre(i) + autre(j) > 9) { i = alea(0, 3); j = alea(0, 3) }
  const complet = bandePave(larg, c, [{ sur: i, haut: true, h: autre(i) }, { sur: j, haut: false, h: autre(j) }])
  // On retire une face qui ne coupe pas le dessin en deux : un rabat, ou un bout de la bande qui ne porte pas de rabat.
  const retirables = [4, 5, ...[0, 3].filter((k) => k !== i && k !== j)]
  const k = choix(retirables)
  const manquante = complet[k].dims
  const faces = poser(complet.filter((_, n) => n !== k), pile(), pile())
  const paires: [number, number][] = [[Math.min(a, b), Math.max(a, b)], [Math.min(a, c), Math.max(a, c)], [Math.min(b, c), Math.max(b, c)]]
  const compte = paires.map((p) => `${faces.filter((f) => memes(f.dims, p)).length} de ${cmSur(p)}`).join(', ')
  return {
    gen: 'patron-pave', obj: O(2), kind: 'qcm', figure: figurePatron(faces),
    consigne: 'Ce patron de pavé droit n\'est pas terminé : il manque une face (1 carreau = 1 cm). Quelles sont les dimensions de la face à ajouter ?',
    choix: paires.map(cmSur), attendu: cmSur(manquante),
    verifier: qcm(cmSur(manquante), 'espace-patron'),
    explication: `Les faces d'un pavé droit vont par deux faces identiques. Ici, on compte : ${compte}. Il manque donc une face de ${cmSur(manquante)}.`,
    indice: 'Range les faces par paires de rectangles identiques : laquelle est toute seule ?',
  }
}

const patronPave: Generateur = (niv) =>
  niv <= 1 ? (pile() ? patronPaveEstCe(1) : patronPaveOpposee())
  : niv === 2 ? (pile() ? patronPaveEstCe(2) : patronPaveHauteur())
  : choix([() => patronPaveEstCe(3), patronPaveManque, patronPaveHauteur])()

/** Patron d'un prisme droit dont la base est le triangle rectangle de côtés 3, 4 et 5 carreaux. */
function bandePrisme(c: number, haut: { sur: 3 | 4; retourne?: boolean } | null, bas: { sur: 3 | 4; retourne?: boolean } | null, troisRectangles = true) {
  const triangle = (t: { sur: 3 | 4; retourne?: boolean }, enHaut: boolean): Omit<FacePlane, 'nom'> => {
    const y = enHaut ? c : 0, s = enHaut ? 1 : -1
    const pts: Pt[] = t.sur === 3 ? [[0, y], [3, y], [t.retourne ? 0 : 3, y + 4 * s]] : [[3, y], [7, y], [t.retourne ? 7 : 3, y + 3 * s]]
    return { pts, role: 'triangle', dims: [3, 4] }
  }
  return [
    rect(0, 0, 3, c, 'r3'), rect(3, 0, 4, c, 'r4'), ...(troisRectangles ? [rect(7, 0, 5, c, 'r5')] : []),
    ...(haut ? [triangle(haut, true)] : []), ...(bas ? [triangle(bas, false)] : []),
  ]
}

/** Sur quels rectangles poser les deux triangles pour que le dessin ne soit pas trop haut (un triangle posé sur le rectangle de 3 est haut de 4). */
function placesTriangles(c: number): [3 | 4, 3 | 4] {
  for (;;) {
    const haut = choix([3, 4] as const), bas = choix([3, 4] as const)
    if (c + (7 - haut) + (7 - bas) <= 10) return [haut, bas]
  }
}

export function patronPrismeJuste(c: number, sansMiroir = false) {
  const [haut, bas] = placesTriangles(c)
  return poser(bandePrisme(c, { sur: haut }, { sur: bas }), !sansMiroir && pile(), !sansMiroir && pile())
}

const patronPrisme: Generateur = (niv) => {
  const c = alea(2, 4)
  const forme = niv <= 1 ? 'est-ce' : niv === 2 ? (pile() ? 'est-ce' : 'hauteur') : pile() ? 'est-ce' : 'orange'
  if (forme === 'hauteur') {
    const h = alea(2, 6), faces = poser(bandePrisme(h, { sur: 4 }, { sur: 4 }), pile(), false)
    return {
      gen: 'patron-prisme', obj: O(2), kind: 'nombre', figure: figurePatron(faces),
      consigne: 'On plie ce patron (1 carreau = 1 cm) pour obtenir un prisme droit. Quelle est la hauteur de ce prisme, c\'est-à-dire la distance entre ses deux bases ?',
      unite: 'cm', attendu: `${h} cm`,
      verifier: numerique(h, (r) => ([3, 4, 5].includes(r) ? 'espace-patron-dimension' : undefined)),
      explication: `Les deux bases sont les triangles. Les trois rectangles relient une base à l'autre : leur côté qui ne touche aucun triangle mesure ${carreaux(h)}. La hauteur du prisme est donc ${h} cm.`,
      indice: 'Les bases sont les deux triangles. Quelles faces vont d\'une base à l\'autre ?',
    }
  }
  if (forme === 'orange') {
    const k = choix([1, 2, 3, 4, 10])
    const faces = patronPrismeJuste(c)
    const t = choix(faces.filter((f) => f.role === 'triangle')), r5 = faces.find((f) => f.role === 'r5')!
    // Le plus grand côté du triangle : celui qui n'est ni horizontal ni vertical.
    const [p, q] = [0, 1, 2].map((i) => [t.pts[i], t.pts[(i + 1) % 3]] as [Pt, Pt]).find(([u, v]) => u[0] !== v[0] && u[1] !== v[1])!
    return {
      gen: 'patron-prisme', obj: O(2), kind: 'nombre',
      figure: figurePatron(faces, [{ t: 'segment', a: p, b: q, couleur: 'orange', epais: true }]),
      consigne: `Voici le patron d'un prisme droit. Sur ce dessin, 1 carreau représente ${k} cm. Quelle est la longueur réelle du côté orange du triangle ${t.nom} ?`,
      unite: 'cm', attendu: `${5 * k} cm`,
      verifier: numerique(5 * k, (r) => (r === 3 * k || r === 4 * k ? 'espace-patron-dimension' : r === 5 || r === 3 || r === 4 ? 'lecture' : undefined)),
      explication: `Quand on plie le patron, le côté orange vient se coller contre un bord du rectangle ${r5.nom}, large de 5 carreaux. Deux côtés qui se collent ont la même longueur : 5 × ${k} = ${5 * k} cm.`,
      indice: 'Le côté orange est en biais : impossible de compter ses carreaux. Mais contre quel rectangle vient-il se coller ?',
    }
  }
  const defaut = pile() ? 'aucun' : niv <= 1 ? choix(['sans-triangle', 'sans-rectangle']) : 'retourne'
  const sur = () => choix([3, 4] as const)
  let faces: FacePlane[], explication: string
  if (defaut === 'sans-triangle') {
    faces = poser(bandePrisme(c, { sur: sur() }, null), pile(), pile())
    explication = 'Non. Un prisme droit a deux bases identiques. Ici, il n\'y a qu\'un seul triangle : il manque une base pour fermer le solide.'
  } else if (defaut === 'sans-rectangle') {
    faces = poser(bandePrisme(c, { sur: 4 }, { sur: 4 }, false), pile(), pile())
    explication = 'Non. La base est un triangle : elle a 3 côtés, il faut donc 3 faces latérales rectangulaires. Ici, il n\'y a que 2 rectangles.'
  } else if (defaut === 'retourne') {
    const [h1, h2] = placesTriangles(c), enHaut = pile(), s = enHaut ? h1 : h2
    faces = poser(bandePrisme(c, { sur: h1, retourne: enHaut }, { sur: h2, retourne: !enHaut }), pile(), pile())
    const t = faces[enHaut ? 3 : 4]
    explication = `Non. En pliant, chaque côté d'un triangle doit se coller contre un rectangle de même largeur. Le triangle ${t.nom} est dans le mauvais sens : son côté de ${carreaux(s === 3 ? 4 : 3)} arriverait contre le rectangle large de 5 carreaux, et le prisme ne se fermerait pas.`
  } else {
    faces = patronPrismeJuste(c)
    const tri = faces.filter((f) => f.role === 'triangle').map((f) => f.nom).sort()
    explication = `Oui. Les trois rectangles sont les faces latérales, et les triangles ${tri.join(' et ')} sont les deux bases. Chaque côté d'un triangle (3, 4 et 5 carreaux) retrouve un rectangle de la même largeur.`
  }
  const bonne = defaut === 'aucun' ? 'Oui' : 'Non'
  return {
    gen: 'patron-prisme', obj: O(2), kind: 'qcm', figure: figurePatron(faces),
    consigne: 'On découpe cette figure en suivant son contour, puis on plie le long des traits. Est-ce un patron de prisme droit ?',
    choix: ['Oui', 'Non'], attendu: bonne,
    verifier: qcm(bonne, 'espace-patron'),
    explication,
    indice: 'Un prisme droit à base triangulaire a 2 triangles et 3 rectangles. Chaque côté d\'un triangle doit trouver un rectangle de la même largeur.',
  }
}

/** Du solide (dessin en perspective ou description) à son patron. */
const patronSolide: Generateur = (niv) => {
  if (niv <= 1) {
    const forme = alea(1, 4)
    if (forme === 1) {
      const bonne = 'Deux disques et un rectangle'
      return {
        gen: 'patron-solide', obj: O(2), kind: 'qcm', figure: { type: 'solide', forme: 'cylindre', dims: {} },
        consigne: 'De quelles figures le patron de ce cylindre de révolution est-il formé ?',
        choix: melange([bonne, 'Un disque et un rectangle', 'Deux disques et un triangle', 'Deux ovales et un rectangle']), attendu: bonne,
        verifier: qcm(bonne, 'espace-patron', { 'Un disque et un rectangle': 'espace-bases', 'Deux ovales et un rectangle': 'espace-perspective' }),
        explication: 'Un cylindre de révolution a deux bases, qui sont des disques. Si on déroule sa surface latérale, on obtient un rectangle. Son patron : deux disques et un rectangle.',
      }
    }
    if (forme === 2) {
      const bonne = '2 triangles et 3 rectangles'
      return {
        gen: 'patron-solide', obj: O(2), kind: 'qcm', figure: { type: 'solide', forme: 'prisme', dims: {} },
        consigne: 'De quelles figures le patron de ce prisme droit est-il formé ?',
        choix: melange([bonne, '2 triangles et 2 rectangles', '1 triangle et 3 rectangles', '3 triangles et 2 rectangles']), attendu: bonne,
        verifier: qcm(bonne, 'espace-patron', { '1 triangle et 3 rectangles': 'espace-bases', '2 triangles et 2 rectangles': 'espace-caches' }),
        explication: 'Ce prisme droit a deux bases triangulaires et trois faces latérales rectangulaires (une par côté du triangle). Son patron : 2 triangles et 3 rectangles.',
      }
    }
    if (forme === 3) {
      const p = choix(POLYGONES)
      return {
        gen: 'patron-solide', obj: O(2), kind: 'nombre',
        consigne: `Un prisme droit a pour bases deux ${p.nom} (${p.n} côtés chacun). Combien de rectangles faut-il dessiner sur son patron pour ses faces latérales ?`,
        unite: 'rectangles', attendu: `${p.n} rectangles`,
        verifier: numerique(p.n, (r) => (r === p.n + 2 ? 'espace-solide-vocabulaire' : r === 2 ? 'espace-bases' : undefined)),
        explication: `Chaque côté de la base porte une face latérale rectangulaire. La base a ${p.n} côtés : il faut ${p.n} rectangles (et 2 ${p.nom} pour les bases).`,
      }
    }
    const { L, l, h } = dimsPave()
    const f = choix([{ nom: 'du dessous', d: [l, L] }, { nom: 'arrière', d: [h, L] }, { nom: 'de gauche', d: [h, l] }]) as { nom: string; d: [number, number] }
    const tri = (d: [number, number]): [number, number] => [Math.min(...d), Math.max(...d)]
    const propositions = [tri([l, L]), tri([h, L]), tri([h, l])].map(cmSur)
    return {
      gen: 'patron-solide', obj: O(2), kind: 'qcm', figure: figurePave(L, l, h, 'cm'),
      consigne: `On veut dessiner un patron de ce pavé droit. Quelles dimensions faut-il donner au rectangle qui deviendra la face ${f.nom} ?`,
      choix: propositions, attendu: cmSur(tri(f.d)),
      verifier: qcm(cmSur(tri(f.d)), 'espace-face'),
      explication: `La face ${f.nom} est cachée sur le dessin, mais elle est identique à la face opposée, que l'on voit. C'est un rectangle de ${cmSur(tri(f.d))}.`,
      indice: 'Quelle face visible est identique à cette face cachée ?',
    }
  }
  if (niv === 2) {
    if (pile()) {
      const { L, l, h } = dimsPave()
      const v = 2 * (L + l)
      return {
        gen: 'patron-solide', obj: O(2), kind: 'nombre', figure: figurePave(L, l, h, 'cm'),
        consigne: 'Sur un patron de ce pavé droit, on dessine côte à côte les quatre faces latérales (avant, droite, arrière, gauche). Elles forment un grand rectangle. Quelle est sa longueur ?',
        unite: 'cm', attendu: `${v} cm`,
        verifier: numerique(v, (r) => (r === L + l || r === L + l + h ? 'espace-tour' : r === 2 * (L + h) || r === 2 * (l + h) ? 'espace-face' : undefined)),
        explication: `Les quatre faces latérales font le tour de la base : leurs largeurs sont ${L} cm, ${l} cm, ${L} cm et ${l} cm. Longueur du grand rectangle : ${L} + ${l} + ${L} + ${l} = ${v} cm, c'est le périmètre de la base. Sa largeur est la hauteur du pavé, ${h} cm.`,
        indice: 'Les faces avant et arrière sont identiques ; les faces de gauche et de droite aussi.',
      }
    }
    const [a, b, c] = choix([[3, 4, 5], [5, 5, 6], [4, 5, 6], [6, 7, 8], [5, 5, 8], [4, 7, 9]])
    const h = alea(5, 12), p = a + b + c
    return {
      gen: 'patron-solide', obj: O(2), kind: 'nombre',
      consigne: `Un prisme droit a pour bases des triangles de côtés ${a} cm, ${b} cm et ${c} cm. Sa hauteur est ${h} cm. Sur son patron, on dessine les trois faces latérales côte à côte : elles forment un grand rectangle. Quelle est sa longueur ?`,
      unite: 'cm', attendu: `${p} cm`,
      verifier: numerique(p, (r) => (r === 2 * p || r === 3 * h || r === p + h ? 'espace-tour' : undefined)),
      explication: `Chaque face latérale est un rectangle dont la largeur est un côté du triangle. Côte à côte, elles font le tour de la base : ${a} + ${b} + ${c} = ${p} cm, le périmètre du triangle. L'autre dimension du grand rectangle est la hauteur du prisme, ${h} cm.`,
      indice: 'Chaque face latérale s\'appuie sur un côté du triangle.',
    }
  }
  // Niveau 3 : le patron du cylindre.
  const rappel = 'Rappel : le périmètre d\'un cercle vaut 2 × π × rayon.'
  const forme = alea(1, 3)
  if (forme === 3) {
    const r = alea(2, 9), h = alea(4, 15), lg = arrondi(6.28 * r, 2)
    return {
      gen: 'patron-solide', obj: O(2), kind: 'nombre',
      consigne: `Sur le patron d'un cylindre de révolution, le rectangle mesure ${nb(lg)} cm sur ${h} cm, et ${h} cm est la hauteur du cylindre. Quel est le rayon de ses bases ? ${rappel} Prends π ≈ 3,14.`,
      unite: 'cm', attendu: `${r} cm`,
      verifier: numerique(r, (x) => (pres(x, 2 * r, 1) ? 'espace-rayon-diametre' : undefined), 0.05),
      explication: `La longueur du rectangle fait exactement le tour d'un disque : ${nb(lg)} = 2 × π × rayon. Donc 2 × rayon = ${nb(lg)} ÷ 3,14 = ${2 * r}, et le rayon vaut ${2 * r} ÷ 2 = ${r} cm.`,
      indice: 'Quand on enroule le rectangle, sa longueur fait le tour d\'une base.',
    }
  }
  for (;;) {
    const r = alea(1, 9), h = alea(3, 15), parDiametre = forme === 2
    const a = arrondiPi(2 * r, 1)
    if (a === null) continue
    return {
      gen: 'patron-solide', obj: O(2), kind: 'nombre',
      figure: { type: 'solide', forme: 'cylindre', dims: parDiametre ? { h: `${h} cm` } : { r: `${r} cm`, h: `${h} cm` } },
      consigne: `Le patron de ce cylindre${parDiametre ? `, dont les bases ont un diamètre de ${2 * r} cm,` : ''} est formé de deux disques et d'un rectangle. Un côté du rectangle mesure ${h} cm, comme la hauteur. Combien mesure l'autre côté ? ${rappel} Prends π ≈ 3,14 et arrondis au dixième.`,
      unite: 'cm', attendu: `≈ ${nb(a)} cm`, solution: nb(a),
      verifier: verifPi(2 * r, 1, [[Math.PI * r, 'espace-rayon-diametre'], [4 * Math.PI * r, 'espace-rayon-diametre'], [Math.PI * r * r, 'espace-tour'], [2 * r, 'espace-tour']]),
      explication: `Quand on enroule le rectangle, son côté fait exactement le tour d'un disque : il mesure le périmètre du cercle. ${parDiametre ? `Le rayon est ${2 * r} ÷ 2 = ${r} cm. ` : ''}2 × π × ${r} = ${2 * r} × π. Avec π ≈ 3,14 : ${calculPi(2 * r, a, 1, 'cm')}.`,
      indice: 'Quand on enroule le rectangle autour d\'une base, quelle longueur doit-il avoir pour faire juste un tour ?',
    }
  }
}

// ───────────────────────── Objectif 3 : volumes du cube, du pavé droit, du prisme droit ─────────────────────────

const PAVES_EN_CONTEXTE: { texte: (L: string, l: string, h: string) => string; u: string; L: [number, number]; l: [number, number]; h: [number, number]; fois?: number }[] = [
  { texte: (L, l, h) => `Dans la soute, une caisse de matériel mesure ${L} de long, ${l} de large et ${h} de haut. Quel est son volume ?`, u: 'dm', L: [8, 15], l: [4, 7], h: [3, 6] },
  { texte: (L, l, h) => `Un module d'habitation de la station a la forme d'un pavé droit de ${L} de long, ${l} de large et ${h} de haut. Quel est son volume ?`, u: 'm', L: [6, 12], l: [3, 5], h: [2, 4] },
  { texte: (L, l, h) => `L'aquarium du laboratoire mesure ${L} de long, ${l} de large et ${h} de haut. Quel est son volume ?`, u: 'cm', L: [5, 10], l: [2, 4], h: [3, 5], fois: 10 },
  { texte: (L, l, h) => `Une piscine a la forme d'un pavé droit de ${L} de long, ${l} de large et ${h} de profondeur. Quel est son volume ?`, u: 'm', L: [10, 25], l: [4, 9], h: [2, 3] },
  { texte: (L, l, h) => `Un coffre de pirate mesure ${L} de long, ${l} de large et ${h} de haut. Quel est son volume ?`, u: 'dm', L: [7, 12], l: [4, 6], h: [3, 5] },
]

const piegePave = (L: number, l: number, h: number) => (r: number) =>
  egal(r, L + l + h) ? 'espace-somme' : egal(r, L * l) || egal(r, L * h) || egal(r, l * h) || egal(r, 2 * (L * l + L * h + l * h)) ? 'espace-aire-volume' : undefined

function volumeCube(a: number, u: string, consigne: string): Question {
  const v = a * a * a
  return {
    gen: 'volume-pave', obj: O(3), kind: 'nombre', figure: { type: 'solide', forme: 'cube', dims: { L: `${a} ${u}` } },
    consigne, unite: `${u}³`, attendu: `${nb(v)} ${u}³`,
    verifier: numerique(v, (r) => (r === 3 * a ? 'espace-cube-triple' : r === a * a || r === 6 * a * a ? 'espace-aire-volume' : undefined)),
    explication: `Un cube est un pavé droit dont les trois dimensions sont égales. Volume : ${a} × ${a} × ${a} = ${nb(a * a)} × ${a} = ${nb(v)} ${u}³.`,
    indice: 'Volume du cube : arête × arête × arête.',
  }
}

const volumePave: Generateur = (niv) => {
  if (niv <= 1) {
    const forme = alea(1, 3)
    if (forme === 1) return volumeCube(alea(2, 5), 'cm', 'Quel est le volume de ce cube ?')
    if (forme === 2) {
      const L = alea(3, 5), l = alea(2, 3), h = alea(2, 3), v = L * l * h
      return {
        gen: 'volume-pave', obj: O(3), kind: 'nombre', figure: { type: 'cubes', hauteurs: Array.from({ length: l }, () => Array(L).fill(h)) },
        consigne: 'Ce pavé droit est construit avec des cubes de 1 cm d\'arête, sans aucun trou. Quel est son volume ?',
        unite: 'cm³', attendu: `${v} cm³`,
        verifier: numerique(v, piegePave(L, l, h)),
        explication: `Une couche contient ${L} × ${l} = ${L * l} cubes, et il y a ${h} couches : ${L * l} × ${h} = ${v} cubes. Chaque cube a un volume de 1 cm³ : le pavé a un volume de ${v} cm³.`,
        indice: 'Combien de cubes dans une couche ? Combien de couches ?',
      }
    }
    const { L, l, h } = dimsPave(4, 7), v = L * l * h
    return {
      gen: 'volume-pave', obj: O(3), kind: 'nombre', figure: figurePave(L, l, h, 'cm'),
      consigne: 'Quel est le volume de ce pavé droit ?',
      unite: 'cm³', attendu: `${v} cm³`,
      verifier: numerique(v, piegePave(L, l, h)),
      explication: `Volume du pavé droit = longueur × largeur × hauteur = ${L} × ${l} × ${h} = ${L * l} × ${h} = ${v} cm³.`,
      indice: 'Longueur × largeur × hauteur.',
    }
  }
  if (niv === 2) {
    const forme = alea(1, 5)
    if (forme === 1) {
      const a = alea(6, 10), geant = pile(), u = geant ? 'dm' : choix(['cm', 'dm', 'm'])
      return volumeCube(a, u, geant ? `Pour une fête, on fabrique un dé géant en carton de ${a} dm d'arête. Quel est son volume ?` : `Un réservoir a la forme d'un cube de ${a} ${u} d'arête. Quel est son volume ?`)
    }
    if (forme === 2) {
      const L = alea(5, 12), l = alea(2, 3), h = alea(3, 6), v = L * l * h
      return {
        gen: 'volume-pave', obj: O(3), kind: 'nombre',
        consigne: `Dans ton jeu de construction, tu bâtis un mur plein de ${L} blocs de long, ${l} blocs d'épaisseur et ${h} blocs de haut. Combien de blocs utilises-tu ?`,
        unite: 'blocs', attendu: `${nb(v)} blocs`,
        verifier: numerique(v, piegePave(L, l, h)),
        explication: `Le mur est un pavé droit rempli de blocs cubiques. Une couche : ${L} × ${l} = ${L * l} blocs. Il y a ${h} couches : ${L * l} × ${h} = ${nb(v)} blocs.`,
        indice: 'Compte les blocs d\'une couche, puis le nombre de couches.',
      }
    }
    const p = choix(PAVES_EN_CONTEXTE), k = p.fois ?? 1
    const L = alea(p.L[0], p.L[1]) * k, l = alea(p.l[0], p.l[1]) * k, h = alea(p.h[0], p.h[1]) * k, v = L * l * h
    const avec = (x: number) => `${nb(x)} ${p.u}`
    return {
      gen: 'volume-pave', obj: O(3), kind: 'nombre', figure: figurePave(L, l, h, p.u),
      consigne: p.texte(avec(L), avec(l), avec(h)),
      unite: `${p.u}³`, attendu: `${nb(v)} ${p.u}³`,
      verifier: numerique(v, piegePave(L, l, h)),
      explication: `Volume du pavé droit = longueur × largeur × hauteur = ${nb(L)} × ${nb(l)} × ${nb(h)} = ${nb(L * l)} × ${nb(h)} = ${nb(v)} ${p.u}³.`,
      indice: 'Longueur × largeur × hauteur. Calcule en deux étapes.',
    }
  }
  const forme = alea(1, 4)
  if (forme === 1) {
    const L = alea(4, 9) + 0.5, l = alea(2, 4), h = l === 2 ? 3 : 2, v = arrondi(L * l * h)
    return {
      gen: 'volume-pave', obj: O(3), kind: 'nombre', figure: figurePave(L, l, h, 'm'),
      consigne: 'Une cuve a la forme de ce pavé droit. Quel est son volume ?',
      unite: 'm³', attendu: `${nb(v)} m³`,
      verifier: numerique(v, piegePave(L, l, h)),
      explication: `Volume = longueur × largeur × hauteur = ${nb(L)} × ${l} × ${h}. On peut commencer par ${l} × ${h} = ${l * h}, puis ${nb(L)} × ${l * h} = ${nb(v)} m³.`,
      indice: 'L\'ordre des facteurs ne change pas le produit : commence par le calcul le plus simple.',
    }
  }
  if (forme === 2) {
    const L = alea(4, 10), l = alea(2, 6), h = alea(3, 9), v = L * l * h, u = choix(['cm', 'dm', 'm'])
    return {
      gen: 'volume-pave', obj: O(3), kind: 'nombre',
      consigne: `Un pavé droit a un volume de ${nb(v)} ${u}³. Sa base est un rectangle de ${L} ${u} sur ${l} ${u}. Quelle est sa hauteur ?`,
      unite: u, attendu: `${h} ${u}`,
      verifier: numerique(h, (r) => (egal(r, v / (L + l)) || egal(r, v - L * l) ? 'modele' : undefined)),
      explication: `Aire de la base : ${L} × ${l} = ${L * l} ${u}². Comme volume = aire de la base × hauteur, on a hauteur = ${nb(v)} ÷ ${L * l} = ${h} ${u}.`,
      indice: 'Calcule d\'abord l\'aire de la base. Par quel nombre faut-il la multiplier pour obtenir le volume ?',
    }
  }
  if (forme === 3) {
    const { a, b, c } = troisDimensions()
    const faces = patronPaveJuste(a, b, c), d = [a, b, c].sort((p, q) => p - q), v = a * b * c
    return {
      gen: 'volume-pave', obj: O(3), kind: 'nombre', figure: figurePatron(faces, [], false),
      consigne: 'Voici le patron d\'un pavé droit (1 carreau = 1 cm). Quel est le volume de ce pavé ?',
      unite: 'cm³', attendu: `${v} cm³`,
      verifier: numerique(v, piegePave(a, b, c)),
      explication: `En lisant les côtés des rectangles, on trouve les trois dimensions du pavé : ${d[0]} cm, ${d[1]} cm et ${d[2]} cm. Volume : ${d[0]} × ${d[1]} × ${d[2]} = ${v} cm³. (Compter les carreaux du patron donnerait une aire, pas un volume.)`,
      indice: 'Retrouve d\'abord les trois dimensions du pavé sur les côtés des rectangles.',
    }
  }
  const L = alea(2, 6), l = choix([10, 20, 30, 40, 50]), h = choix([10, 20]), v = L * 10 * (l / 10) * (h / 10)
  return {
    gen: 'volume-pave', obj: O(3), kind: 'nombre',
    consigne: `Une poutre a la forme d'un pavé droit de ${L} m de long, ${l} cm de large et ${h} cm d'épaisseur. Quel est son volume en dm³ ?`,
    unite: 'dm³', attendu: `${nb(v)} dm³`,
    verifier: numerique(v, (r) => (egal(r, L * l * h) ? 'unite' : egal(r, v * 10) || egal(r, v / 10) || egal(r, v * 100) || egal(r, v / 100) ? 'unite' : undefined)),
    explication: `On met d'abord les trois dimensions dans la même unité, le décimètre : ${L} m = ${L * 10} dm ; ${l} cm = ${l / 10} dm ; ${h} cm = ${h / 10} dm. Volume : ${L * 10} × ${l / 10} × ${h / 10} = ${nb(v)} dm³.`,
    indice: 'Avant de multiplier, toutes les longueurs doivent être dans la même unité. Laquelle est demandée ?',
  }
}

const volumePrisme: Generateur = (niv) => {
  if (niv <= 1) {
    const B = alea(6, 30), h = alea(2, 10)
    const cas = choix([
      { c: `Un prisme droit a une base d'aire ${B} cm² et une hauteur de ${h} cm. Quel est son volume ?`, u: 'cm' },
      { c: `Une barre de chocolat a la forme d'un prisme droit. Sa base est un triangle d'aire ${B} cm², et la barre est longue de ${h} cm. Quel est son volume ?`, u: 'cm' },
      { c: `Un tunnel a la forme d'un prisme droit. Sa base a une aire de ${B} m² et il est long de ${h * 10} m. Quel est son volume ?`, u: 'm', h: h * 10 },
      { c: `Une serre de la station a la forme d'un prisme droit. L'aire de sa base est ${B} m² et sa longueur ${h} m. Quel est son volume ?`, u: 'm' },
    ] as { c: string; u: string; h?: number }[])
    const H = cas.h ?? h, V = B * H
    return {
      gen: 'volume-prisme', obj: O(3), kind: 'nombre',
      consigne: cas.c, unite: `${cas.u}³`, attendu: `${nb(V)} ${cas.u}³`,
      verifier: numerique(V, (r) => (egal(r, B + H) ? 'espace-somme' : egal(r, V / 2) ? 'espace-demi-inutile' : undefined)),
      explication: `Volume du prisme droit = aire de la base × hauteur = ${B} × ${nb(H)} = ${nb(V)} ${cas.u}³. La hauteur d'un prisme droit est la distance entre ses deux bases.`,
      indice: 'Aire de la base × hauteur.',
    }
  }
  if (niv === 2) {
    let b = alea(3, 10), ht = alea(2, 8)
    if ((b * ht) % 2) ht++
    const lg = alea(5, 12), B = (b * ht) / 2, v = B * lg
    return {
      gen: 'volume-prisme', obj: O(3), kind: 'nombre',
      figure: { type: 'solide', forme: 'prisme', dims: { L: `${b} cm`, h: `${ht} cm`, l: `${lg} cm` } },
      consigne: `La base de ce prisme droit est un triangle : un côté mesure ${b} cm et la hauteur relative à ce côté ${ht} cm. La distance entre les deux bases est ${lg} cm. Quel est le volume de ce prisme ?`,
      unite: 'cm³', attendu: `${nb(v)} cm³`,
      verifier: numerique(v, (r) => (egal(r, b * ht * lg) ? 'espace-demi-oublie' : egal(r, B) ? 'espace-aire-volume' : egal(r, b + ht + lg) ? 'espace-somme' : undefined)),
      explication: `Aire de la base (un triangle) : ${b} × ${ht} ÷ 2 = ${B} cm². Volume = aire de la base × hauteur du prisme = ${B} × ${lg} = ${nb(v)} cm³.`,
      indice: 'Commence par l\'aire du triangle : base × hauteur ÷ 2.',
    }
  }
  const forme = alea(1, 4)
  if (forme === 1) {
    const b = choix([3, 5, 7, 9]), ht = choix([3, 5, 7]), lg = choix([4, 6, 8, 10, 12]), B = (b * ht) / 2, v = arrondi(B * lg)
    return {
      gen: 'volume-prisme', obj: O(3), kind: 'nombre',
      figure: { type: 'solide', forme: 'prisme', dims: { L: `${b} dm`, h: `${ht} dm`, l: `${lg} dm` } },
      consigne: `Une tente a la forme de ce prisme droit. Sa base est un triangle : un côté mesure ${b} dm et la hauteur relative à ce côté ${ht} dm. La tente est longue de ${lg} dm. Quel est son volume ?`,
      unite: 'dm³', attendu: `${nb(v)} dm³`,
      verifier: numerique(v, (r) => (egal(r, b * ht * lg) ? 'espace-demi-oublie' : egal(r, B) ? 'espace-aire-volume' : undefined)),
      explication: `Aire de la base : ${b} × ${ht} ÷ 2 = ${nb(B)} dm². Volume = aire de la base × longueur de la tente = ${nb(B)} × ${lg} = ${nb(v)} dm³.`,
      indice: 'Commence par l\'aire du triangle : base × hauteur ÷ 2.',
    }
  }
  if (forme === 2) {
    const p = alea(2, 6), q = choix([1, 2, 3]), lg = alea(2, 5), B = (p * q) / 2, v = arrondi(B * lg)
    return {
      gen: 'volume-prisme', obj: O(3), kind: 'nombre',
      consigne: `Une rampe de skate a la forme d'un prisme droit. Sa base est un triangle rectangle dont les deux côtés de l'angle droit mesurent ${p} m et ${q} m. La rampe est large de ${lg} m. Quel est son volume ?`,
      unite: 'm³', attendu: `${nb(v)} m³`,
      verifier: numerique(v, (r) => (egal(r, p * q * lg) ? 'espace-demi-oublie' : egal(r, B) ? 'espace-aire-volume' : egal(r, p + q + lg) ? 'espace-somme' : undefined)),
      explication: `Dans un triangle rectangle, les deux côtés de l'angle droit servent de base et de hauteur : aire = ${p} × ${q} ÷ 2 = ${nb(B)} m². Volume = aire de la base × largeur de la rampe = ${nb(B)} × ${lg} = ${nb(v)} m³.`,
      indice: 'Aire d\'un triangle rectangle : produit des deux côtés de l\'angle droit, divisé par 2.',
    }
  }
  if (forme === 3) {
    const B = alea(8, 30), h = alea(4, 12), v = B * h
    return {
      gen: 'volume-prisme', obj: O(3), kind: 'nombre',
      consigne: `Un prisme droit a un volume de ${nb(v)} cm³. L'aire de sa base est ${B} cm². Quelle est sa hauteur ?`,
      unite: 'cm', attendu: `${h} cm`,
      verifier: numerique(h, (r) => (egal(r, v - B) || egal(r, v * B) ? 'modele' : egal(r, 2 * h) ? 'espace-demi-inutile' : undefined)),
      explication: `Volume = aire de la base × hauteur, donc hauteur = volume ÷ aire de la base = ${nb(v)} ÷ ${B} = ${h} cm.`,
      indice: 'Par quel nombre faut-il multiplier l\'aire de la base pour obtenir le volume ?',
    }
  }
  const L = alea(5, 9), l = choix([4, 6]), h1 = alea(2, 3), h2 = choix([1, 2, 3]), toit = (l * h2) / 2 * L, v = L * l * h1 + toit
  return {
    gen: 'volume-prisme', obj: O(3), kind: 'nombre',
    consigne: `Un hangar est formé d'un pavé droit de ${L} m de long, ${l} m de large et ${h1} m de haut, surmonté d'un toit en forme de prisme droit. La base du toit est un triangle : un côté mesure ${l} m (la largeur du hangar) et la hauteur relative à ce côté ${h2} m. Le toit est long de ${L} m. Quel est le volume total du hangar ?`,
    unite: 'm³', attendu: `${nb(v)} m³`,
    verifier: numerique(v, (r) => (egal(r, L * l * h1 + l * h2 * L) ? 'espace-demi-oublie' : egal(r, L * l * h1) || egal(r, toit) ? 'modele' : undefined)),
    explication: `Pavé : ${L} × ${l} × ${h1} = ${L * l * h1} m³. Toit : aire du triangle ${l} × ${h2} ÷ 2 = ${(l * h2) / 2} m², puis ${(l * h2) / 2} × ${L} = ${toit} m³. Total : ${L * l * h1} + ${toit} = ${nb(v)} m³.`,
    indice: 'Calcule séparément le volume du pavé et celui du toit, puis additionne.',
  }
}

// ───────────────────────── Objectif 4 : unités de volume et de capacité ─────────────────────────

const VOLUMES = ['mm³', 'cm³', 'dm³', 'm³']

const convertirVolume: Generateur = (niv) => {
  const descend = pile()
  const marches = niv >= 3 ? 2 : 1
  let de: number, v: number
  if (descend) {
    de = alea(marches, 3)
    v = niv <= 1 ? alea(2, 30) : niv === 2 ? choix([alea(1, 99) / 10, alea(1, 99) / 100, alea(11, 99) / 10]) : choix([alea(2, 9), alea(1, 99) / 1000, alea(1, 9) / 10])
  } else {
    de = alea(0, 3 - marches)
    v = niv <= 1 ? alea(2, 30) * 1000 : niv === 2 ? choix([alea(1, 99) * 10, alea(1, 99) * 100, alea(101, 999)]) : choix([alea(1, 99) * 10000, alea(2, 9) * 1000000, alea(1, 99) * 100000])
  }
  const vers = descend ? de - marches : de + marches
  const k = 1000 ** marches
  const res = arrondi(descend ? v * k : v / k)
  const autres = [10, 100, 1000, 10000, 100000, 1000000].filter((f) => f !== k)
  const A = VOLUMES[de], B = VOLUMES[vers], lA = A.slice(0, -1), lB = B.slice(0, -1)
  const facteur = marches === 1 ? MILLE : nb(1000000)
  const explication = descend
    ? marches === 1
      ? `Dans un cube de 1 ${lA} d'arête, on range 10 × 10 × 10 = ${MILLE} cubes de 1 ${lB} d'arête : 1 ${A} = ${MILLE} ${B}. Donc ${nb(v, 6)} ${A} = ${nb(v, 6)} × ${MILLE} = ${nb(res, 6)} ${B}.`
      : `De ${A} à ${B}, il y a deux marches : × ${MILLE}, puis encore × ${MILLE}, soit × ${facteur}. Donc ${nb(v, 6)} ${A} = ${nb(v, 6)} × ${facteur} = ${nb(res, 6)} ${B}.`
    : marches === 1
      ? `Il faut ${MILLE} ${A} pour faire 1 ${B} (un cube de 1 ${lB} d'arête contient 10 × 10 × 10 cubes de 1 ${lA} d'arête). Donc ${nb(v, 6)} ${A} = ${nb(v, 6)} ÷ ${MILLE} = ${nb(res, 6)} ${B}.`
      : `De ${A} à ${B}, il y a deux marches : ÷ ${MILLE}, puis encore ÷ ${MILLE}, soit ÷ ${facteur}. Donc ${nb(v, 6)} ${A} = ${nb(v, 6)} ÷ ${facteur} = ${nb(res, 6)} ${B}.`
  return {
    gen: 'convertir-volume', obj: O(4), kind: 'nombre',
    consigne: 'Convertis.', calcul: `${nb(v, 6)} ${A} = … ${B}`,
    unite: B, attendu: `${nb(res, 6)} ${B}`,
    verifier: numerique(res, (r) =>
      autres.some((f) => egal(r, arrondi(v * f)) || egal(r, arrondi(v / f))) ? 'espace-conv-1000'
      : egal(r, arrondi(descend ? v / k : v * k)) ? 'espace-conv-sens' : undefined),
    explication,
    indice: `Le ${B} est une unité plus ${descend ? 'petite' : 'grande'} que le ${A} : il en faut donc ${descend ? 'plus' : 'moins'}. Et entre deux unités de volume voisines, le rapport est ${MILLE}.`,
  }
}

const capacite: Generateur = (niv) => {
  const q = (consigne: string, v: number, u: string, explication: string, pieges: [number, string][], indice?: string): Question => ({
    gen: 'capacite', obj: O(4), kind: 'nombre',
    consigne, unite: u, attendu: `${nb(v, 6)} ${u}`,
    verifier: numerique(v, (r) => pieges.find(([x]) => egal(r, arrondi(x)))?.[1] ?? ([10, 100, 1000, 10000].some((f) => egal(r, arrondi(v * f)) || egal(r, arrondi(v / f))) ? 'espace-capacite' : undefined)),
    explication, indice,
  })
  if (niv <= 1) {
    const forme = alea(1, 4)
    if (forme === 1) {
      const n = choix([5, 10, 20, 25, 30, 50])
      return q(`Un jerrican contient ${n} L d'eau. Quel est son volume en dm³ ?`, n, 'dm³', `1 L = 1 dm³ : un litre remplit exactement un cube de 1 dm d'arête. Donc ${n} L = ${n} dm³.`, [], 'Que contient exactement un cube de 1 dm d\'arête ?')
    }
    if (forme === 2) {
      const [objet, n] = choix([['Une seringue', choix([5, 10, 20, 60])], ['Un flacon', choix([60, 125, 150, 250])], ['Une fiole du laboratoire', choix([10, 25, 50, 100])], ['Une canette', 330]] as [string, number][])
      return q(`${objet} contient ${n} mL de liquide. Quel est ce volume en cm³ ?`, n, 'cm³', `1 mL = 1 cm³ : un millilitre remplit exactement un cube de 1 cm d'arête. Donc ${n} mL = ${n} cm³.`, [], 'Que contient exactement un cube de 1 cm d\'arête ?')
    }
    if (forme === 3) {
      const n = alea(2, 12)
      return q(`${choix(['Une citerne', 'Un réservoir d\'eau de la station', 'Une cuve'])} a un volume de ${n} m³. Combien de litres peut-on y verser ?`, n * 1000, 'L', `1 m³ = ${MILLE} L. Donc ${n} m³ = ${n} × ${MILLE} = ${nb(n * 1000)} L.`, [[n, 'unite']], 'Un mètre cube, c\'est un cube de 1 m d\'arête : il contient bien plus qu\'un litre.')
    }
    const n = alea(2, 40)
    return q(`Un bac a un volume de ${n} dm³. Combien de litres d'eau peut-il contenir ?`, n, 'L', `1 dm³ = 1 L. Donc ${n} dm³ = ${n} L.`, [], 'Que contient exactement un cube de 1 dm d\'arête ?')
  }
  if (niv === 2) {
    const forme = alea(1, 5)
    if (forme === 1) {
      const n = choix([0.5, 0.75, 1.5, 2, 0.33, 1.25, 0.25])
      return q(`Une bouteille contient ${nb(n)} L. Quel est ce volume en cm³ ?`, n * 1000, 'cm³', `1 L = 1 dm³, et 1 dm³ = ${MILLE} cm³. Donc ${nb(n)} L = ${nb(n)} dm³ = ${nb(n)} × ${MILLE} = ${nb(n * 1000)} cm³.`, [[n, 'unite']], 'Passe par les dm³ : 1 L = 1 dm³.')
    }
    if (forme === 2) {
      const n = choix([250, 330, 500, 750, 1500, 2000, 125])
      return q(`Un récipient a un volume de ${nb(n)} cm³. Combien de litres contient-il ?`, n / 1000, 'L', `${MILLE} cm³ = 1 dm³ = 1 L. Donc ${nb(n)} cm³ = ${nb(n)} ÷ ${MILLE} = ${nb(n / 1000)} L.`, [[n, 'unite']], `Convertis d'abord en dm³ : il faut ${MILLE} cm³ pour faire 1 dm³.`)
    }
    if (forme === 3) {
      const n = choix([20, 25, 33, 50, 75])
      return q(`Une canette contient ${n} cL. Quel est ce volume en cm³ ?`, n * 10, 'cm³', `1 cL = 10 mL, et 1 mL = 1 cm³. Donc ${n} cL = ${n * 10} mL = ${n * 10} cm³.`, [[n, 'unite']], 'Convertis d\'abord en mL : 1 cL = 10 mL.')
    }
    if (forme === 4) {
      const n = choix([250, 500, 750, 1500, 2500, 12000])
      return q(`Un bassin contient ${nb(n)} L d'eau. Quel est ce volume en m³ ?`, n / 1000, 'm³', `Il faut ${MILLE} L pour faire 1 m³. Donc ${nb(n)} L = ${nb(n)} ÷ ${MILLE} = ${nb(n / 1000)} m³.`, [[n, 'unite']], 'Combien de litres dans 1 m³ ?')
    }
    const n = choix([0.2, 0.4, 0.5, 1.5, 2.5, 0.75, 3.2])
    return q(`Un réservoir a un volume de ${nb(n)} m³. Combien de litres contient-il quand il est plein ?`, n * 1000, 'L', `1 m³ = ${MILLE} L. Donc ${nb(n)} m³ = ${nb(n)} × ${MILLE} = ${nb(n * 1000)} L.`, [[n, 'unite']], 'Combien de litres dans 1 m³ ?')
  }
  const forme = alea(1, 5)
  if (forme === 1) {
    const L = alea(4, 10) * 10, l = alea(2, 4) * 10, h = alea(2, 5) * 10, v = L * l * h
    return q(`Un aquarium a la forme d'un pavé droit de ${L} cm de long, ${l} cm de large et ${h} cm de haut. Combien de litres d'eau faut-il pour le remplir à ras bord ?`, v / 1000, 'L',
      `Volume : ${L} × ${l} × ${h} = ${nb(v)} cm³. Or ${MILLE} cm³ = 1 dm³ = 1 L, donc ${nb(v)} cm³ = ${nb(v)} ÷ ${MILLE} = ${nb(v / 1000)} L.`, [[v, 'unite']], 'Calcule le volume en cm³, puis convertis en dm³ : 1 dm³ = 1 L.')
  }
  if (forme === 2) {
    const L = alea(5, 12), l = alea(3, 5), h = choix([1, 1.5, 2]), v = arrondi(L * l * h)
    return q(`Une piscine a la forme d'un pavé droit de ${L} m de long, ${l} m de large et ${nb(h)} m de profondeur. Combien de litres d'eau contient-elle quand elle est pleine ?`, v * 1000, 'L',
      `Volume : ${L} × ${l} × ${nb(h)} = ${nb(v)} m³. Or 1 m³ = ${MILLE} L, donc ${nb(v)} m³ = ${nb(v)} × ${MILLE} = ${nb(v * 1000)} L.`, [[v, 'unite']], `Calcule le volume en m³, puis utilise 1 m³ = ${MILLE} L.`)
  }
  if (forme === 3) {
    const [a, b] = choix([[40, 25], [50, 20], [50, 40], [25, 20], [40, 50]]), h = alea(2, 12), n = (a * b * h) / 1000
    return q(`On verse ${nb(n)} L d'eau dans un bac vide dont le fond est un rectangle de ${a} cm sur ${b} cm. Quelle est la hauteur de l'eau dans le bac ?`, h, 'cm',
      `${nb(n)} L = ${nb(n)} dm³ = ${nb(n * 1000)} cm³. L'eau forme un pavé droit dont la base mesure ${a} × ${b} = ${nb(a * b)} cm². Hauteur = volume ÷ aire de la base = ${nb(n * 1000)} ÷ ${nb(a * b)} = ${h} cm.`, [[h / 1000, 'unite'], [h / 10, 'unite']], 'Convertis les litres en cm³, puis cherche par quoi multiplier l\'aire du fond.')
  }
  if (forme === 4) {
    const a = choix([10, 20, 30]), g = choix([{ t: 'gourdes de 0,5 L', v: 0.5 }, { t: 'verres de 25 cL', v: 0.25 }, { t: 'bouteilles de 0,5 L', v: 0.5 }]), litres = (a * a * a) / 1000
    return q(`Un réservoir cubique de ${a} cm d'arête est plein d'eau. Combien de ${g.t} peut-on remplir avec cette eau ?`, litres / g.v, g.t.split(' ')[0],
      `Volume du cube : ${a} × ${a} × ${a} = ${nb(a * a * a)} cm³ = ${nb(litres)} dm³ = ${nb(litres)} L. ${g.v === 0.25 ? '25 cL = 0,25 L. ' : ''}Nombre de ${g.t.split(' ')[0]} : ${nb(litres)} ÷ ${nb(g.v)} = ${nb(litres / g.v)}.`, [[litres, 'modele'], [a * a * a, 'unite']], 'Combien de litres contient le réservoir ?')
  }
  return q('Un bassin olympique mesure 50 m de long, 25 m de large et 2 m de profondeur. Combien de litres d\'eau contient-il ?', 2500000, 'L',
    `Volume : 50 × 25 × 2 = ${nb(2500)} m³. Or 1 m³ = ${MILLE} L, donc ${nb(2500)} m³ = ${nb(2500000)} L : deux millions et demi de litres.`, [[2500, 'unite']], 'Calcule le volume en m³, puis convertis en litres.')
}

// ───────────────────────── Objectif 5 : aire du disque, volume du cylindre ─────────────────────────

/** Un disque avec son rayon ou son diamètre coté. */
const figureDisque = (cote: string, diametre: boolean): Figure => ({
  type: 'geo', vue: [-6, -3.6, 6, 3.6], hauteur: 250,
  elements: [
    { t: 'cercle', c: [0, 0], r: 3, couleur: 'cyan', rempli: true },
    { t: 'segment', a: diametre ? [-3, 0] : [0, 0], b: [3, 0], couleur: 'orange', etiquette: cote },
    { t: 'point', p: [0, 0], nom: 'O', cote: 'so' },
  ],
})

const aireDisque: Generateur = (niv) => {
  for (;;) {
    if (niv <= 1) {
      const r = alea(1, 10)
      if (alea(1, 3) === 1) {
        if (r === 1 || r === 2) continue
        return {
          gen: 'aire-disque', obj: O(5), kind: 'nombre', figure: figureDisque(`${r} cm`, false),
          consigne: `L'aire exacte de ce disque de rayon ${r} cm s'écrit « … × π » cm². Quel nombre faut-il écrire à la place des pointillés ?`,
          attendu: `${r * r} (l'aire exacte est ${r * r} × π cm²)`, solution: `${r * r}`,
          verifier: numerique(r * r, (x) => (x === 2 * r ? 'espace-perimetre-aire' : x === r ? 'espace-carre' : x === 4 * r * r ? 'espace-rayon-diametre' : pres(x, r * r * Math.PI, 0) ? 'consigne' : undefined)),
          explication: `Aire du disque = π × r² = π × ${r} × ${r} = ${r * r} × π. La valeur exacte est ${r * r}π cm² ; pour une valeur approchée, on remplacerait π par 3,14.`,
          indice: 'Aire du disque : π × rayon × rayon.',
        }
      }
      const p = precisionPi(r * r)
      if (!p) continue
      return {
        gen: 'aire-disque', obj: O(5), kind: 'nombre', figure: figureDisque(`${r} cm`, false),
        consigne: `Calcule l'aire de ce disque de rayon ${r} cm. Prends π ≈ 3,14 et arrondis ${PRECISIONS[p.dec]}.`,
        unite: 'cm²', attendu: `≈ ${nb(p.a)} cm²`, solution: nb(p.a),
        verifier: verifPi(r * r, p.dec, [[2 * Math.PI * r, 'espace-perimetre-aire'], [Math.PI * r, 'espace-carre'], [4 * Math.PI * r * r, 'espace-rayon-diametre']]),
        explication: `Aire du disque = π × r² = π × ${r} × ${r} = ${r * r} × π. Avec π ≈ 3,14 : ${calculPi(r * r, p.a, p.dec, 'cm²')}.`,
        indice: 'Aire du disque : π × rayon × rayon.',
      }
    }
    if (niv === 2) {
      const d = alea(3, 20), r = d / 2
      const p = precisionPi(r * r)
      if (!p) continue
      return {
        gen: 'aire-disque', obj: O(5), kind: 'nombre', figure: figureDisque(`${d} cm`, true),
        consigne: `Calcule l'aire de ce disque de diamètre ${d} cm. Prends π ≈ 3,14 et arrondis ${PRECISIONS[p.dec]}.`,
        unite: 'cm²', attendu: `≈ ${nb(p.a)} cm²`, solution: nb(p.a),
        verifier: verifPi(r * r, p.dec, [[Math.PI * d * d, 'espace-rayon-diametre'], [Math.PI * d, 'espace-perimetre-aire'], [Math.PI * r, 'espace-carre']]),
        explication: `Le rayon est la moitié du diamètre : ${d} ÷ 2 = ${nb(r)} cm. Aire = π × r² = π × ${nb(r)} × ${nb(r)} = ${nb(r * r)} × π. Avec π ≈ 3,14 : ${calculPi(r * r, p.a, p.dec, 'cm²')}.`,
        indice: 'La formule utilise le rayon. Combien vaut-il ici ?',
      }
    }
    const cas = choix([
      () => ({ t: 'Le rond central d\'un terrain de football a un rayon de 9,15 m. Quelle est son aire ?', r: 9.15, u: 'm' }),
      () => { const d = choix([26, 30, 33, 40]); return { t: `Une pizza a un diamètre de ${d} cm. Quelle est son aire ?`, r: d / 2, d, u: 'cm' } },
      () => { const r = alea(3, 12); return { t: `Un arroseur automatique arrose le terrain jusqu'à ${r} m autour de lui, dans toutes les directions. Quelle est l'aire de la zone arrosée ?`, r, u: 'm' } },
      () => { const d = choix([7, 9, 11, 13]); return { t: `Un hublot rond de la station a un diamètre de ${d} dm. Quelle est son aire ?`, r: d / 2, d, u: 'dm' } },
      () => { const d = choix([8, 9]); return { t: `Le bouclier rond d'un guerrier viking a un diamètre de ${d} dm. Quelle est son aire ?`, r: d / 2, d, u: 'dm' } },
      () => { const r = alea(2, 9); return { t: `Une fenêtre a la forme d'un demi-disque de rayon ${r} dm. Quelle est son aire ?`, r, u: 'dm', demi: true } },
      () => { const r = choix([1.5, 2.5, 3.5, 4.5]); return { t: `La piste d'un cirque est un disque de rayon ${nb(r)} m. Quelle est son aire ?`, r, u: 'm' } },
    ] as (() => { t: string; r: number; d?: number; u: string; demi?: boolean })[])()
    const k = arrondi(cas.r * cas.r / (cas.demi ? 2 : 1))
    const p = precisionPi(k)
    if (!p) continue
    const r = cas.r, r2 = arrondi(r * r)
    return {
      gen: 'aire-disque', obj: O(5), kind: 'nombre',
      consigne: `${cas.t} Prends π ≈ 3,14 et arrondis ${PRECISIONS[p.dec]}.`,
      unite: `${cas.u}²`, attendu: `≈ ${nb(p.a)} ${cas.u}²`, solution: nb(p.a),
      verifier: verifPi(k, p.dec, [
        ...(cas.d ? [[Math.PI * cas.d * cas.d, 'espace-rayon-diametre'], [Math.PI * cas.d, 'espace-perimetre-aire']] as [number, string][] : [[2 * Math.PI * r, 'espace-perimetre-aire']] as [number, string][]),
        ...(cas.demi ? [[Math.PI * r2, 'lecture']] as [number, string][] : []),
        [Math.PI * r, 'espace-carre'],
      ]),
      explication: `${cas.d ? `Le rayon est la moitié du diamètre : ${cas.d} ÷ 2 = ${nb(r)} ${cas.u}. ` : ''}${cas.demi
        ? `Le disque entier aurait une aire de π × ${nb(r)} × ${nb(r)} = ${nb(r2)} × π ; le demi-disque en a la moitié : ${nb(k)} × π. `
        : `Aire = π × r² = π × ${nb(r)} × ${nb(r)} = ${nb(r2)} × π. `}Avec π ≈ 3,14 : ${calculPi(k, p.a, p.dec, `${cas.u}²`)}.`,
      indice: cas.d ? 'La formule π × r² utilise le rayon, pas le diamètre.' : 'Aire du disque : π × rayon × rayon.',
    }
  }
}

const figureCylindre = (r: string | undefined, h: string): Figure => ({ type: 'solide', forme: 'cylindre', dims: { r, h } })

const volumeCylindre: Generateur = (niv) => {
  for (;;) {
    if (niv <= 1) {
      if (pile()) {
        const B = alea(5, 40), h = alea(2, 12), u = choix(['cm', 'dm', 'm'])
        return {
          gen: 'volume-cylindre', obj: O(5), kind: 'nombre',
          consigne: `${choix(['Un cylindre de révolution', 'Un réservoir cylindrique', 'Une boîte cylindrique'])} a une base d'aire ${B} ${u}² et une hauteur de ${h} ${u}. Quel est son volume ?`,
          unite: `${u}³`, attendu: `${nb(B * h)} ${u}³`,
          verifier: numerique(B * h, (r) => (r === B + h ? 'espace-somme' : pres(r, B * h * Math.PI, 0) ? 'modele' : undefined)),
          explication: `Volume du cylindre = aire de la base × hauteur = ${B} × ${h} = ${nb(B * h)} ${u}³. L'aire du disque est déjà donnée : pas besoin de π ici.`,
          indice: 'Comme pour un prisme : aire de la base × hauteur.',
        }
      }
      const r = alea(2, 6), h = alea(2, 10), k = r * r * h
      if (k === 2 * r * h || k === r * h) continue
      return {
        gen: 'volume-cylindre', obj: O(5), kind: 'nombre', figure: figureCylindre(`${r} cm`, `${h} cm`),
        consigne: `Le volume exact de ce cylindre de révolution (rayon ${r} cm, hauteur ${h} cm) s'écrit « … × π » cm³. Quel nombre faut-il écrire à la place des pointillés ?`,
        attendu: `${k} (le volume exact est ${k} × π cm³)`, solution: `${k}`,
        verifier: numerique(k, (x) => (x === 2 * r * h ? 'espace-perimetre-aire' : x === r * h ? 'espace-carre' : x === r * r ? 'espace-aire-volume' : x === 4 * k ? 'espace-rayon-diametre' : pres(x, k * Math.PI, 0) ? 'consigne' : undefined)),
        explication: `Aire de la base : π × ${r} × ${r} = ${r * r} × π. Volume = aire de la base × hauteur = ${r * r} × π × ${h} = ${k} × π. La valeur exacte est ${k}π cm³.`,
        indice: 'Volume du cylindre : π × rayon × rayon × hauteur.',
      }
    }
    if (niv === 2) {
      const r = alea(2, 6), h = alea(2, 12), k = r * r * h, u = choix(['cm', 'dm', 'm'])
      const p = precisionPi(k)
      if (!p) continue
      return {
        gen: 'volume-cylindre', obj: O(5), kind: 'nombre', figure: figureCylindre(`${r} ${u}`, `${h} ${u}`),
        consigne: `Calcule le volume de ce cylindre de révolution. Prends π ≈ 3,14 et arrondis ${PRECISIONS[p.dec]}.`,
        unite: `${u}³`, attendu: `≈ ${nb(p.a)} ${u}³`, solution: nb(p.a),
        verifier: verifPi(k, p.dec, [[2 * Math.PI * r * h, 'espace-perimetre-aire'], [Math.PI * r * h, 'espace-carre'], [Math.PI * r * r, 'espace-aire-volume'], [4 * Math.PI * k, 'espace-rayon-diametre']]),
        explication: `Aire de la base : π × ${r} × ${r} = ${r * r} × π. Volume = aire de la base × hauteur = ${r * r} × π × ${h} = ${k} × π. Avec π ≈ 3,14 : ${calculPi(k, p.a, p.dec, `${u}³`)}.`,
        indice: 'Calcule d\'abord rayon × rayon × hauteur, puis multiplie par π.',
      }
    }
    const forme = alea(1, 4)
    if (forme === 1) {
      const B = alea(12, 60), h = alea(3, 12), v = B * h
      return {
        gen: 'volume-cylindre', obj: O(5), kind: 'nombre',
        consigne: `Un réservoir cylindrique a un volume de ${nb(v)} dm³. L'aire de sa base est ${B} dm². Quelle est sa hauteur ?`,
        unite: 'dm', attendu: `${h} dm`,
        verifier: numerique(h, (r) => (egal(r, v - B) || egal(r, v * B) ? 'modele' : undefined)),
        explication: `Volume = aire de la base × hauteur, donc hauteur = volume ÷ aire de la base = ${nb(v)} ÷ ${B} = ${h} dm.`,
        indice: 'Par quel nombre faut-il multiplier l\'aire de la base pour obtenir le volume ?',
      }
    }
    const cas = choix([
      () => { const d = choix([6, 8, 10, 12]), h = alea(8, 15); return { t: `Une boîte de conserve cylindrique a un diamètre de ${d} cm et une hauteur de ${h} cm. Quel est son volume ?`, r: d / 2, d, h, u: 'cm' } },
      () => { const r = choix([1.5, 2, 2.5, 3]), h = alea(4, 9); return { t: `Un réservoir de carburant cylindrique a un rayon de ${nb(r)} m et une hauteur de ${h} m. Quel est son volume ?`, r, h, u: 'm' } },
      () => { const d = choix([4, 6]), h = alea(8, 14); return { t: `Un module de la station est un cylindre de ${d} m de diamètre et de ${h} m de long. Quel est son volume ?`, r: d / 2, d, h, u: 'm' } },
      () => { const r = choix([3, 4]), h = choix([8, 10, 12]); return { t: `Un verre cylindrique a un rayon intérieur de ${r} cm et une hauteur de ${h} cm. Combien de millilitres contient-il, rempli à ras bord ? (1 cm³ = 1 mL.)`, r, h, u: 'cm', mL: true } },
      () => { const d = choix([3, 4, 5]), h = choix([0.5, 1, 1.5]); return { t: `Une piscine ronde a un diamètre de ${d} m et une profondeur de ${nb(h)} m. Quel est son volume ?`, r: d / 2, d, h, u: 'm' } },
    ] as (() => { t: string; r: number; d?: number; h: number; u: string; mL?: boolean })[])()
    const { r, h } = cas, k = arrondi(r * r * h), r2 = arrondi(r * r)
    const p = precisionPi(k)
    if (!p) continue
    const unite = cas.mL ? 'mL' : `${cas.u}³`
    return {
      gen: 'volume-cylindre', obj: O(5), kind: 'nombre',
      consigne: `${cas.t} Prends π ≈ 3,14 et arrondis ${PRECISIONS[p.dec]}.`,
      unite, attendu: `≈ ${nb(p.a)} ${unite}`, solution: nb(p.a),
      verifier: verifPi(k, p.dec, [
        ...(cas.d ? [[Math.PI * cas.d * cas.d * h, 'espace-rayon-diametre']] as [number, string][] : [[2 * Math.PI * r * h, 'espace-perimetre-aire']] as [number, string][]),
        [Math.PI * r * h, 'espace-carre'], [Math.PI * r2, 'espace-aire-volume'],
      ]),
      explication: `${cas.d ? `Le rayon est la moitié du diamètre : ${cas.d} ÷ 2 = ${nb(r)} ${cas.u}. ` : ''}Aire de la base : π × ${nb(r)} × ${nb(r)} = ${nb(r2)} × π. Volume = aire de la base × hauteur = ${nb(r2)} × π × ${nb(h)} = ${nb(k)} × π. Avec π ≈ 3,14 : ${calculPi(k, p.a, p.dec, cas.mL ? 'cm³' : unite)}${cas.mL ? `, c'est-à-dire ${nb(p.a)} mL` : ''}.`,
      indice: cas.d ? 'Attention : l\'énoncé donne le diamètre, et la formule utilise le rayon.' : 'Volume du cylindre : π × rayon × rayon × hauteur.',
    }
  }
}

// ───────────────────────── Automatismes : empilements de cubes, patrons de cube ─────────────────────────

/**
 * Un empilement où tout se devine sur le dessin : les piles sont de plus en plus basses vers l'avant et vers la droite,
 * si bien que le dessus de chaque pile est visible. hauteurs[0] est la rangée du fond.
 */
function empilement(rangs: number, cols: number, hmax: number): number[][] {
  for (;;) {
    const h: number[][] = []
    for (let r = 0; r < rangs; r++) {
      h.push([])
      for (let c = 0; c < cols; c++) {
        const borne = Math.min(r > 0 ? h[r - 1][c] : hmax, c > 0 ? h[r][c - 1] : hmax)
        h[r].push(r === 0 && c === 0 ? hmax : alea(Math.max(0, borne - 1), borne))
      }
    }
    if (h[rangs - 1][0] >= 1 && h[0][cols - 1] >= 1 && h[rangs - 1][cols - 1] < hmax) return h
  }
}
const somme = (t: number[]) => t.reduce((s, x) => s + x, 0)
const RANGEES: Record<number, string[]> = { 2: ['du fond', 'de devant'], 3: ['du fond', 'du milieu', 'de devant'] }
const addition = (t: number[]) => (t.length > 1 ? `${t.join(' + ')} = ${somme(t)}` : `${t[0]}`)
const detailPiles = (h: number[][]) => h.map((r, i) => `rangée ${RANGEES[h.length][i]} : ${addition(r.filter((x) => x > 0))}`).join(' ; ')
const NOTE_CUBES = 'Les cubes forment des piles posées sur le sol, et on voit le dessus de chaque pile.'

const cubesCompter: Generateur = (niv) => {
  const h = niv <= 1 ? empilement(2, 3, 2) : empilement(3, 3, 3)
  const total = somme(h.flat()), piles = h.flat().filter((x) => x > 0).length
  if (niv >= 3) {
    const plein = 27, v = plein - total
    return {
      gen: 'cubes-compter', obj: O('a1'), kind: 'nombre', figure: { type: 'cubes', hauteurs: h },
      consigne: `${NOTE_CUBES} On veut compléter cet empilement pour obtenir un grand cube plein de 3 cubes de côté. Combien de petits cubes faut-il ajouter ?`,
      unite: 'cubes', attendu: `${v} cubes`,
      verifier: numerique(v, (r) => (r === total ? 'consigne' : r > v && r <= plein - piles ? 'espace-cubes-caches' : undefined)),
      explication: `Le grand cube plein contient 3 × 3 × 3 = 27 petits cubes. L'empilement en contient déjà ${total} (${detailPiles(h)}). Il faut en ajouter 27 − ${total} = ${v}.`,
      indice: 'Combien de petits cubes dans le grand cube plein ? Combien y en a-t-il déjà ?',
    }
  }
  return {
    gen: 'cubes-compter', obj: O('a1'), kind: 'nombre', figure: { type: 'cubes', hauteurs: h },
    consigne: `${NOTE_CUBES} Combien de cubes y a-t-il dans cet empilement ?`,
    unite: 'cubes', attendu: `${total} cubes`,
    verifier: numerique(total, (r) => (r < total && r >= piles ? 'espace-cubes-caches' : undefined)),
    explication: `On compte pile par pile, sans oublier les cubes cachés sous les autres : ${detailPiles(h)}. Total : ${total} cubes.`,
    indice: 'Compte pile par pile : combien de cubes de haut pour chacune ?',
  }
}

const cubesVues: Generateur = (niv) => {
  const h = niv <= 1 ? empilement(2, 3, 2) : niv === 2 ? empilement(3, 3, 3) : empilement(3, 4, 3)
  const total = somme(h.flat())
  const colonnes = h[0].map((_, c) => Math.max(...h.map((r) => r[c]))), rangees = h.map((r) => Math.max(...r))
  const piles = h.flat().filter((x) => x > 0).length
  const vues = {
    dessus: { nom: 'de dessus', v: piles, e: `Vue de dessus, chaque pile de cubes apparaît comme un seul carré, quelle que soit sa hauteur. Il y a ${piles} piles : on dessine ${piles} carrés.` },
    face: { nom: 'de face', v: somme(colonnes), e: `Vue de face, chaque colonne (de gauche à droite) montre autant de carrés que sa pile la plus haute : ${addition(colonnes)} carrés.` },
    droite: { nom: 'de droite', v: somme(rangees), e: `Vue de droite, chaque rangée (du fond vers l'avant) montre autant de carrés que sa pile la plus haute : ${addition(rangees)} carrés.` },
    dessous: { nom: 'de dessous', v: piles, e: `Vue de dessous, on voit le dessous de chaque pile : un carré par pile, soit ${piles} carrés. C'est le même nombre que pour la vue de dessus.` },
    derriere: { nom: 'de derrière', v: somme(colonnes), e: `Vue de derrière, chaque colonne montre autant de carrés que sa pile la plus haute, comme pour la vue de face (mais dans l'ordre inverse) : ${addition(colonnes)} carrés.` },
    gauche: { nom: 'de gauche', v: somme(rangees), e: `Vue de gauche, chaque rangée montre autant de carrés que sa pile la plus haute, comme pour la vue de droite (mais dans l'ordre inverse) : ${addition(rangees)} carrés.` },
  }
  const vue = vues[niv <= 1 ? choix(['dessus', 'face'] as const) : niv === 2 ? choix(['dessus', 'face', 'droite'] as const) : choix(['droite', 'dessous', 'derriere', 'gauche'] as const)]
  return {
    gen: 'cubes-vues', obj: O('a2'), kind: 'nombre', figure: { type: 'cubes', hauteurs: h },
    consigne: `${NOTE_CUBES} On dessine la vue ${vue.nom} de cet empilement. Combien de carrés faut-il dessiner ?`,
    unite: 'carrés', attendu: `${vue.v} carrés`,
    verifier: numerique(vue.v, (r) => (r === total ? 'espace-vue' : Object.values(vues).some((x) => x.v === r) ? 'lecture' : undefined)),
    explication: vue.e,
    indice: 'Imagine que tu regardes l\'empilement bien en face, depuis cette direction : que vois-tu ?',
  }
}

/** Les assemblages de six carrés : les onze patrons du cube, et des assemblages qui n'en sont pas. Le logiciel les trie lui-même en les pliant. */
const SIX_CARRES = [
  ['X...', 'XXXX', 'X...'], ['X...', 'XXXX', '.X..'], ['X...', 'XXXX', '..X.'], ['X...', 'XXXX', '...X'], ['.X..', 'XXXX', '.X..'], ['.X..', 'XXXX', '..X.'],
  ['XX..', '.XXX', '.X..'], ['XX..', '.XXX', '..X.'], ['XX..', '.XXX', '...X'], ['XX..', '.XX.', '..XX'], ['XXX..', '..XXX'],
  ['XXXXXX'], ['XXXXX', 'X....'], ['XXXXX', '..X..'], ['XXXX', 'X..X'], ['XXXX', 'X.X.'], ['XXXX.', '...XX'], ['XXX.', 'X.XX'], ['X..', 'XXX', 'X.X'], ['XXX', '.X.', '.XX'], ['.X.', 'XXX', 'X.X'],
].map((lignes) => lignes.flatMap((l, y) => [...l].flatMap((ch, x) => (ch === 'X' ? [[x, -y] as Pt] : []))))

/**
 * Plie un assemblage de carrés autour d'un cube (on fait rouler le cube sur le dessin) :
 * rend, pour chaque carré, le numéro de la face du cube qu'il recouvre. Les faces 0-1, 2-3 et 4-5 sont opposées.
 */
function plierCube(cases: Pt[]): number[] {
  const cle = (p: Pt) => `${p[0]},${p[1]}`
  type Cube = { bas: number; haut: number; nord: number; sud: number; est: number; ouest: number }
  const etat = new Map<string, Cube>([[cle(cases[0]), { bas: 0, haut: 1, nord: 2, sud: 3, est: 4, ouest: 5 }]])
  const file = [cases[0]]
  while (file.length) {
    const p = file.shift()!, c = etat.get(cle(p))!
    const voisins: [Pt, Cube][] = [
      [[p[0] + 1, p[1]], { ...c, bas: c.est, est: c.haut, haut: c.ouest, ouest: c.bas }],
      [[p[0] - 1, p[1]], { ...c, bas: c.ouest, ouest: c.haut, haut: c.est, est: c.bas }],
      [[p[0], p[1] + 1], { ...c, bas: c.nord, nord: c.haut, haut: c.sud, sud: c.bas }],
      [[p[0], p[1] - 1], { ...c, bas: c.sud, sud: c.haut, haut: c.nord, nord: c.bas }],
    ]
    for (const [q, d] of voisins) if (cases.some((x) => x[0] === q[0] && x[1] === q[1]) && !etat.has(cle(q))) { etat.set(cle(q), d); file.push(q) }
  }
  return cases.map((p) => etat.get(cle(p))!.bas)
}
const estPatronDeCube = (cases: Pt[]) => new Set(plierCube(cases)).size === 6
const PATRONS_CUBE = SIX_CARRES.filter(estPatronDeCube), FAUX_PATRONS_CUBE = SIX_CARRES.filter((c) => !estPatronDeCube(c))

/** Tourne ou retourne l'assemblage au hasard et rend ses carrés comme des faces nommées. */
function carresPoses(cases: Pt[], libre: boolean): FacePlane[] {
  const tourne = libre && pile()
  const t = cases.map(([x, y]) => (tourne ? [-y, x] : [x, y]) as Pt)
  // On garde un dessin plus large que haut.
  const large = Math.max(...t.map((p) => p[0])) - Math.min(...t.map((p) => p[0])), hautr = Math.max(...t.map((p) => p[1])) - Math.min(...t.map((p) => p[1]))
  const u = hautr > large ? t.map(([x, y]) => [y, x] as Pt) : t
  return poser(u.map(([x, y]) => rect(x, y, 1, 1, 'carre')), pile(), pile())
}

const patronCube: Generateur = (niv) => {
  if (niv >= 3) {
    const cases = choix(PATRONS_CUBE)
    const faces = carresPoses(cases, true)
    const coins = faces.map((f) => [Math.min(...f.pts.map((p) => p[0])), Math.min(...f.pts.map((p) => p[1]))] as Pt)
    const num = plierCube(coins)
    const oppose = (i: number) => num.findIndex((n) => n === (num[i] ^ 1))
    const aligne = (i: number) => { const j = oppose(i); return (coins[i][0] === coins[j][0] && Math.abs(coins[i][1] - coins[j][1]) === 2) || (coins[i][1] === coins[j][1] && Math.abs(coins[i][0] - coins[j][0]) === 2) }
    const i = alea(0, 5), j = oppose(i)
    const autres = [0, 1, 2, 3, 4, 5].filter((k) => k !== i && k !== j && k < oppose(k))
    const voisines = [0, 1, 2, 3, 4, 5].filter((k) => k !== i && k !== j).map((k) => faces[k].nom).sort()
    const explication = aligne(i)
      ? `Les carrés ${[faces[i].nom, faces[j].nom].sort().join(' et ')} sont alignés et séparés par un seul carré : en pliant, ils se retrouvent face à face. La face opposée à ${faces[i].nom} est ${faces[j].nom}.`
      : autres.every(aligne)
        ? `${autres.map((k) => `Les carrés ${[faces[k].nom, faces[oppose(k)].nom].sort().join(' et ')} sont alignés et séparés par un seul carré : ce sont deux faces opposées.`).join(' ')} Il ne reste que ${[faces[i].nom, faces[j].nom].sort().join(' et ')} : elles sont opposées elles aussi.`
        : `Sur un cube, une face en touche 4 autres ; la seule qu'elle ne touche pas est la face opposée. En pliant ce patron, la face ${faces[i].nom} touche ${voisines.slice(0, 3).join(', ')} et ${voisines[3]} : sa face opposée est ${faces[j].nom}.`
    return {
      gen: 'patron-cube', obj: O('a3'), kind: 'qcm', figure: figurePatron(faces),
      consigne: `Voici un patron de cube. Une fois le cube plié, quelle face est opposée à la face ${faces[i].nom} ?`,
      choix: faces.map((f) => f.nom).filter((x) => x !== faces[i].nom).sort(), attendu: faces[j].nom,
      verifier: qcm(faces[j].nom, 'espace-face-opposee'),
      explication,
      indice: 'Deux carrés alignés, séparés par un seul carré, deviennent deux faces opposées.',
    }
  }
  const bon = pile()
  const liste = niv <= 1 ? (bon ? PATRONS_CUBE.slice(0, 6) : FAUX_PATRONS_CUBE.slice(0, 5)) : bon ? PATRONS_CUBE : FAUX_PATRONS_CUBE
  const faces = carresPoses(choix(liste), niv >= 2)
  const coins = faces.map((f) => [Math.min(...f.pts.map((p) => p[0])), Math.min(...f.pts.map((p) => p[1]))] as Pt)
  const num = plierCube(coins)
  // Pour un faux patron : deux carrés qui viennent se poser sur la même face.
  const double = num.map((n, i) => [i, num.indexOf(n)]).find(([i, k]) => k !== i)
  const bonne = bon ? 'Oui' : 'Non'
  return {
    gen: 'patron-cube', obj: O('a3'), kind: 'qcm', figure: figurePatron(faces),
    consigne: 'On découpe cet assemblage de six carrés et on le plie le long des traits. Est-ce un patron de cube ?',
    choix: ['Oui', 'Non'], attendu: bonne,
    verifier: qcm(bonne, 'espace-patron'),
    explication: bon
      ? 'Oui. En pliant, chacun des six carrés devient une face différente du cube : rien ne se recouvre et il ne reste aucun trou.'
      : `Non. En pliant, les carrés ${[faces[double![0]].nom, faces[double![1]].nom].sort().join(' et ')} viennent se poser au même endroit : ils se recouvrent, et il manque une face pour fermer le cube.`,
    indice: 'Choisis un carré comme fond, puis relève les autres un par un dans ta tête.',
  }
}

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  solides, perspective, fuyante,
  'patron-pave': patronPave, 'patron-prisme': patronPrisme, 'patron-solide': patronSolide,
  'volume-pave': volumePave, 'volume-prisme': volumePrisme,
  'convertir-volume': convertirVolume, capacite,
  'aire-disque': aireDisque, 'volume-cylindre': volumeCylindre,
  'cubes-compter': cubesCompter, 'cubes-vues': cubesVues, 'patron-cube': patronCube,
}

/** Pour chaque objectif, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['solides', 'perspective', 'fuyante'],
  [O(2)]: ['patron-pave', 'patron-prisme', 'patron-solide'],
  [O(3)]: ['volume-pave', 'volume-prisme'],
  [O(4)]: ['convertir-volume', 'capacite'],
  [O(5)]: ['aire-disque', 'volume-cylindre'],
  [O('a1')]: ['cubes-compter'],
  [O('a2')]: ['cubes-vues'],
  [O('a3')]: ['patron-cube'],
}

export const AUTOMATISMES = [O('a1'), O('a2'), O('a3')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les dix questions du test de départ : deux par objectif du chapitre. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O(1), 1, 'solides'), questionPour(O(1), 1, 'fuyante'),
    questionPour(O(2), 1, 'patron-pave'), questionPour(O(2), 2, 'patron-solide'),
    questionPour(O(3), 1, 'volume-pave'), questionPour(O(3), 2, 'volume-prisme'),
    questionPour(O(4), 1, 'convertir-volume'), questionPour(O(4), 1, 'capacite'),
    questionPour(O(5), 1, 'aire-disque'), questionPour(O(5), 2, 'volume-cylindre'),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'Dessiner et lire la perspective cavalière',
  [O(2)]: 'Passer du solide à son patron',
  [O(3)]: 'Volume du cube, du pavé, du prisme',
  [O(4)]: 'Convertir volumes et capacités',
  [O(5)]: 'Aire du disque, volume du cylindre',
  [O('a1')]: 'Compter les cubes d\'un empilement',
  [O('a2')]: 'Les vues d\'un empilement de cubes',
  [O('a3')]: 'Reconnaître un patron de cube',
}
