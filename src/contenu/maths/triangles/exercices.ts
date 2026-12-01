// Chapitre « Triangles » : les questions, fabriquées au hasard, et le diagnostic de chaque erreur.
// Chaque générateur est rattaché à un objectif officiel du programme (triangles.1 à triangles.9).
// Les figures sont construites à partir des mesures de l'énoncé (voir geometrie.ts).

import type { ElementGeo, Figure, Generateur, Pt, Question, Verdict } from '../../../moteur/types'
import { alea, choix, egal, fmt, melange, nb, pile } from '../../../moteur/nombres'
import { lireCouple, multi, numerique, qcm } from '../../../moteur/verif'
import { tirer } from '../../outils'
import {
  RAD, arc, cadrer, centre, coteDe, coteLibre, croisement, dist, droit, longueur, longueurLibre, milieu, nomP, pied, poser, pt, quadrillage, seg, triangleAngles, vers,
  type Calque,
} from './geometrie'

const O = (n: number | string) => `triangles.${n}`

/** Les erreurs que le logiciel sait reconnaître, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  'triangles-360': {
    titre: 'Tu as pris 360° pour la somme des angles',
    conseil: 'Dans un triangle, les trois angles font ensemble 180° (un demi-tour), pas 360°.',
  },
  'triangles-angle-inacheve': {
    titre: 'Le calcul de l\'angle s\'est arrêté en route',
    conseil: 'Additionne les deux angles connus, puis retire cette somme de 180°.',
  },
  'triangles-somme': {
    titre: 'La somme des trois angles doit faire 180°',
    conseil: 'Additionne les trois angles : si le total n\'est pas exactement 180°, le triangle n\'existe pas.',
  },
  'triangles-isocele': {
    titre: 'Les deux angles égaux du triangle isocèle',
    conseil: 'Repère le sommet principal, où se rejoignent les deux côtés égaux. Les deux autres angles, à la base, sont égaux.',
  },
  'triangles-alternes': {
    titre: 'Les angles alternes-internes',
    conseil: 'Quand deux droites sont parallèles, deux angles alternes-internes ont la même mesure. Repère la droite qui coupe les deux parallèles.',
  },
  'triangles-demonstration': {
    titre: 'La justification ne convient pas',
    conseil: 'Dans une démonstration, chaque étape s\'appuie sur une donnée de l\'énoncé ou sur une propriété connue : cherche laquelle.',
  },
  'triangles-inegalite': {
    titre: 'Ce triangle ne se ferme pas comme tu le penses',
    conseil: 'Compare le plus long côté à la somme des deux autres : il doit être plus court qu\'elle.',
  },
  'triangles-aligne': {
    titre: 'Un triangle aplati n\'est pas un triangle',
    conseil: 'Si le plus long côté est égal à la somme des deux autres, les trois points sont alignés.',
  },
  'triangles-construction': {
    titre: 'La méthode de construction est à revoir',
    conseil: 'Fais d\'abord un schéma à main levée avec toutes les données : il montre de quel point part chaque longueur et où se trouve chaque angle.',
  },
  'triangles-mediatrice': {
    titre: 'La médiatrice : deux conditions à la fois',
    conseil: 'La médiatrice d\'un segment passe par son milieu ET lui est perpendiculaire. Tous ses points sont à la même distance des deux extrémités.',
  },
  'triangles-milieu': {
    titre: 'Le milieu partage le segment en deux parties égales',
    conseil: 'Du segment entier à sa moitié, on divise par 2 ; de la moitié au segment entier, on multiplie par 2.',
  },
  'triangles-rayon': {
    titre: 'Rayon et diamètre confondus',
    conseil: 'Le rayon va du centre au cercle. Le diamètre traverse tout le cercle : il vaut deux rayons.',
  },
  'triangles-cercle': {
    titre: 'Le cercle circonscrit est à revoir',
    conseil: 'Le cercle circonscrit passe par les trois sommets. Son centre est le point où se coupent les médiatrices des côtés.',
  },
  'triangles-aire-moitie': {
    titre: 'Tu as oublié de diviser par 2',
    conseil: 'base × hauteur, c\'est l\'aire d\'un rectangle entier. Le triangle en est la moitié : base × hauteur ÷ 2.',
  },
  'triangles-aire-cote': {
    titre: 'Tu as pris un côté à la place de la hauteur',
    conseil: 'La hauteur est perpendiculaire à la base : cherche le petit carré de l\'angle droit. Un côté penché n\'est pas une hauteur.',
  },
  'triangles-aire-double': {
    titre: 'Tu as oublié de doubler l\'aire',
    conseil: 'Pour retrouver une hauteur ou une base : double d\'abord l\'aire, puis divise par la longueur connue.',
  },
  'triangles-hauteur': {
    titre: 'La hauteur : deux conditions à la fois',
    conseil: 'Une hauteur passe par un sommet ET elle est perpendiculaire au côté opposé (ou à son prolongement).',
  },
  'triangles-concours': {
    titre: 'Les trois hauteurs passent par un même point',
    conseil: 'Une droite qui passe par un sommet et par le point où deux hauteurs se coupent est la troisième hauteur : elle est perpendiculaire au côté opposé.',
  },
  'triangles-droites': {
    titre: 'Hauteur, médiane, médiatrice : une confusion',
    conseil: 'Hauteur : part d\'un sommet, arrive à angle droit. Médiane : part d\'un sommet, arrive au milieu. Médiatrice : passe par le milieu, à angle droit.',
  },
  'triangles-mediane-moitie': {
    titre: 'La médiane coupe l\'aire en deux',
    conseil: 'Une médiane partage le triangle en deux triangles de même aire : chacun vaut la moitié du grand.',
  },
  'triangles-particulier': {
    titre: 'L\'axe du triangle isocèle',
    conseil: 'Dans un triangle isocèle, la droite qui joint le sommet principal au milieu de la base est à la fois médiane, hauteur et médiatrice.',
  },
  'triangles-codage': {
    titre: 'Le codage de la figure est à relire',
    conseil: 'Mêmes petits traits : même longueur. Petit carré : angle droit. Ne te fie pas à l\'allure du dessin, seulement au codage.',
  },
}

// ───────────────────────── Petits outils ─────────────────────────

const TRIOS = ['ABC', 'DEF', 'EFG', 'RST', 'STU', 'XYZ']
const trio = () => choix(TRIOS).split('')
const deg = (x: number) => `${fmt(x)}°`
type Piege = (r: number) => string | undefined

/** Une question à réponse numérique. L'unité « ° » se colle au nombre, les autres en sont séparées par une espace. */
function nombre(gen: string, obj: number | string, consigne: string, v: number, unite: string, piege: Piege | undefined, explication: string, plus: Partial<Question> = {}): Question {
  const colle = unite === '°' || unite === ''
  return { gen, obj: O(obj), kind: 'nombre', consigne, ...(unite ? { unite } : {}), attendu: `${nb(v)}${colle ? '' : ' '}${unite}`, verifier: numerique(v, piege), explication, ...plus }
}

/** Une question à choix unique. « erreurs » peut préciser l'étiquette d'erreur de certains mauvais choix. */
function unChoix(gen: string, obj: number | string, consigne: string, propositions: string[], bonne: string, err: string, explication: string, plus: Partial<Question> = {}, erreurs?: Record<string, string>): Question {
  return { gen, obj: O(obj), kind: 'qcm', consigne, choix: propositions, attendu: bonne, verifier: qcm(bonne, err, erreurs), explication, ...plus }
}

const piegeAngle = (a: number, b: number): Piege => (r) =>
  egal(r, 360 - a - b) ? 'triangles-360' : egal(r, a + b) || egal(r, 180 - a) || egal(r, 180 - b) ? 'triangles-angle-inacheve' : undefined

/** Un triangle dont on montre les angles : une mesure, un « ? » ou rien (chaîne vide) à chaque sommet. */
function figAngles(ps: Pt[], noms: string[], mesures: number[], etiquettes: (string | null)[], extra: Calque[] = [], cadre: Pt[] = []): Figure {
  const g = centre(ps)
  return cadrer([...ps, ...cadre], [
    { t: 'polygone', pts: ps },
    ...extra,
    ...ps.flatMap((p, i) => (etiquettes[i] === null ? [] : [arc(p, ps[(i + 1) % 3], ps[(i + 2) % 3], etiquettes[i]!, mesures[i], etiquettes[i] === '?' ? 'orange' : 'cyan')])),
    ...ps.map((p, i) => nomP(p, noms[i], coteDe(p, g))),
  ])
}

// ───────────────────────── Objectif 1 : la somme des angles ─────────────────────────

function angleExterieur(noms: string[]): Question {
  let al: number, be: number, ga: number
  do { al = alea(32, 75); be = alea(40, 105); ga = 180 - al - be } while (ga < 28)
  const x = 180 - be
  const [A, B, C, D] = poser([...triangleAngles(al, be), pt(13.6, 0)], 0, pile())
  const d = ['D', 'G', 'L'].find((l) => !noms.includes(l))!
  const g = centre([A, B, C])
  const figure = cadrer([A, B, C, D], [
    { t: 'demi-droite', a: B, b: D, couleur: 'gris' },
    { t: 'polygone', pts: [A, B, C] },
    arc(A, B, C, deg(al), al), arc(B, D, C, deg(x), x), arc(C, A, B, '?', ga, 'orange'),
    nomP(A, noms[0], coteDe(A, g)), nomP(B, noms[1], 's'), nomP(C, noms[2], coteDe(C, g)), nomP(D, d, 's', 'gris'),
  ])
  return nombre('angle-manquant', 1, `Les points ${noms[0]}, ${noms[1]} et ${d} sont alignés. Combien mesure l'angle de sommet ${noms[2]}, marqué « ? » ?`, ga, '°',
    (r) => (egal(r, 180 - al - x) || egal(r, x - al + 180) ? 'lecture' : piegeAngle(al, be)(r)),
    `À l'intérieur du triangle, l'angle de sommet ${noms[1]} forme un angle plat avec l'angle de ${x}° : il mesure 180° − ${x}° = ${be}°. Ensuite : 180° − ${al}° − ${be}° = ${ga}°.`,
    { figure, indice: `Commence par l'angle du triangle qui a pour sommet ${noms[1]} : avec l'angle de ${x}°, il forme un angle plat.` })
}

const angleManquant: Generateur = (niv) => {
  const noms = trio()
  if (niv >= 3 && pile()) return angleExterieur(noms)
  let a: number, b: number, c: number
  do {
    if (niv <= 1) { a = 5 * alea(6, 18); b = 5 * alea(6, 18) }
    else if (niv === 2) { a = alea(27, 104); b = alea(27, 104) }
    else { a = alea(55, 200) / 2; b = alea(55, 200) / 2 }
    c = 180 - a - b
  } while (c < 26 || (niv === 2 && a % 5 === 0 && b % 5 === 0) || (niv >= 3 && Number.isInteger(a) && Number.isInteger(b)))
  const ordre = melange([0, 1, 2])
  const mes = ordre.map((i) => [a, b, c][i])
  const inconnu = ordre.indexOf(2)
  const ps = poser(triangleAngles(mes[0], mes[1]), niv <= 1 ? 0 : choix([0, 0, 180, 25, -25, 155]))
  const figure = figAngles(ps, noms, mes, mes.map((m, i) => (i === inconnu ? '?' : deg(m))))
  return nombre('angle-manquant', 1, `Dans le triangle ${noms.join('')}, combien mesure l'angle de sommet ${noms[inconnu]}, marqué « ? » ?`, c, '°', piegeAngle(a, b),
    `La somme des angles d'un triangle vaut 180°. Les deux angles connus font ${deg(a)} + ${deg(b)} = ${deg(a + b)}. Il reste 180° − ${deg(a + b)} = ${deg(c)}.`,
    { figure, indice: 'Les trois angles d\'un triangle font toujours 180° ensemble.' })
}

/** Un triangle isocèle dont l'angle au sommet principal mesure s. Rend [sommet principal, base 1, base 2], déjà tourné. */
function isocele(s: number, rotation: number): Pt[] {
  const bas = (t: number) => pt(10 * Math.cos(t * RAD), 10 * Math.sin(t * RAD))
  return poser([pt(0, 0), bas(-90 - s / 2), bas(-90 + s / 2)], rotation)
}

function figIsocele(ps: Pt[], noms: string[], s: number, etiqSommet: string | null, etiqBase: string | null, baseCodee = false): Figure {
  return figAngles(ps, noms, [s, (180 - s) / 2, (180 - s) / 2], [etiqSommet, etiqBase, null],
    [seg(ps[0], ps[1], { codage: 2 }), seg(ps[0], ps[2], { codage: 2 }), ...(baseCodee ? [seg(ps[1], ps[2], { codage: 2 })] : [])])
}

const angleParticulier: Generateur = (niv) => {
  const noms = melange(trio())
  const n = [...noms].sort().join('')
  const rot = niv <= 1 ? 0 : choix([0, 0, 180, 90, -90, 30, -30])
  const forme = niv <= 1 ? choix(['rect', 'rect', 'rect', 'rect', 'rect', 'equi']) : niv === 2 ? choix(['sommet', 'base']) : choix(['rect-iso', 'obtus', 'obtus', 'demi', 'demi'])
  const G = 'angle-particulier'
  if (forme === 'rect' || forme === 'rect-iso') {
    const a = forme === 'rect' ? choix([25, 30, 35, 40, 50, 55, 60, 65, alea(26, 64)]) : 45
    const ps = poser([pt(0, 0), pt(10 * Math.cos(a * RAD), 0), pt(0, 10 * Math.sin(a * RAD))], forme === 'rect' ? rot : choix([0, 45, 180, -90, 135]), pile())
    const g = centre(ps)
    const figure = cadrer(ps, [
      { t: 'polygone', pts: ps }, droit(ps[0], ps[1], ps[2]),
      ...(forme === 'rect' ? [arc(ps[1], ps[0], ps[2], deg(a), a)] : [seg(ps[0], ps[1], { codage: 2 }), seg(ps[0], ps[2], { codage: 2 })]),
      arc(ps[2], ps[0], ps[1], '?', 90 - a, 'orange'),
      ...ps.map((p, i) => nomP(p, noms[i], coteDe(p, g))),
    ])
    if (forme === 'rect-iso')
      return nombre(G, 1, `Le triangle ${n} est rectangle en ${noms[0]} et isocèle. Combien mesure l'angle marqué « ? » ?`, 45, '°',
        (r) => (egal(r, 90) ? 'triangles-isocele' : egal(r, 135) ? 'triangles-360' : undefined),
        'L\'angle droit prend 90°. Il reste 90° pour les deux autres angles, qui sont égaux puisque le triangle est isocèle : 90° ÷ 2 = 45°.', { figure })
    return nombre(G, 1, `Le triangle ${n} est rectangle en ${noms[0]}. Combien mesure l'angle marqué « ? » ?`, 90 - a, '°',
      (r) => (egal(r, 180 - a) ? 'triangles-angle-inacheve' : egal(r, 270 - a) ? 'triangles-360' : undefined),
      `L'angle droit prend déjà 90°. Il reste 180° − 90° = 90° pour les deux autres angles : 90° − ${a}° = ${90 - a}°.`,
      { figure, indice: 'Le petit carré code un angle droit : 90°.' })
  }
  if (forme === 'equi') {
    const ps = isocele(60, choix([0, 180, 30]))
    const figure = figIsocele(ps, noms, 60, '?', null, true)
    return nombre(G, 1, 'Les trois côtés de ce triangle ont la même longueur. Combien mesure l\'angle marqué « ? » ?', 60, '°',
      (r) => (egal(r, 120) ? 'triangles-360' : egal(r, 180) ? 'triangles-angle-inacheve' : undefined),
      'Un triangle équilatéral a trois angles égaux. Ils se partagent 180° : 180° ÷ 3 = 60°.', { figure })
  }
  if (forme === 'obtus') {
    const s = 2 * alea(46, 70)
    return nombre(G, 1, `Un triangle isocèle a un angle de ${s}°. Combien mesure chacun des deux autres angles ?`, (180 - s) / 2, '°',
      (r) => (egal(r, 180 - s) ? 'triangles-isocele' : egal(r, (360 - s) / 2) ? 'triangles-360' : undefined),
      `Deux angles de ${s}° feraient déjà plus de 180° : l'angle de ${s}° est donc seul, au sommet principal. Les deux autres sont égaux : (180° − ${s}°) ÷ 2 = ${180 - s}° ÷ 2 = ${(180 - s) / 2}°.`,
      { indice: 'L\'angle obtus peut-il être l\'un des deux angles égaux ?' })
  }
  if (forme === 'base') {
    let b: number
    do { b = alea(28, 80) } while (b === 60)
    const s = 180 - 2 * b
    const figure = figIsocele(isocele(s, rot), noms, s, '?', deg(b))
    return nombre(G, 1, `Le triangle ${n} est isocèle en ${noms[0]}. Combien mesure l'angle marqué « ? » ?`, s, '°',
      (r) => (egal(r, 180 - b) || egal(r, b) ? 'triangles-isocele' : egal(r, 360 - 2 * b) ? 'triangles-360' : undefined),
      `Dans un triangle isocèle, les deux angles à la base sont égaux : l'autre mesure aussi ${b}°. L'angle au sommet principal vaut 180° − 2 × ${b}° = 180° − ${2 * b}° = ${s}°.`,
      { figure, indice: `Le troisième angle, à la base lui aussi, mesure combien ?` })
  }
  const s = forme === 'demi' ? 2 * alea(15, 64) + 1 : 2 * alea(15, 65)
  const base = (180 - s) / 2
  const figure = figIsocele(isocele(s, rot), noms, s, deg(s), '?')
  return nombre(G, 1, `Le triangle ${n} est isocèle en ${noms[0]}. Combien mesure l'angle marqué « ? » ?`, base, '°',
    (r) => (egal(r, 180 - s) ? 'triangles-isocele' : egal(r, (360 - s) / 2) ? 'triangles-360' : undefined),
    `Dans un triangle isocèle, les deux angles à la base sont égaux. Ensemble, ils mesurent 180° − ${s}° = ${180 - s}°. Chacun mesure donc ${180 - s}° ÷ 2 = ${deg(base)}.`,
    { figure, indice: 'Les deux angles à la base se partagent ce qui reste de 180°.' })
}

const anglesPossibles: Generateur = (niv) => {
  const G = 'angles-possibles'
  const ouiNon = (consigne: string, vrai: boolean, explication: string, err = 'triangles-somme') =>
    unChoix(G, 1, consigne, ['Oui', 'Non'], vrai ? 'Oui' : 'Non', err, explication)
  if (niv <= 2) {
    const ok = pile()
    const total = ok ? 180 : niv <= 1 ? choix([160, 170, 190, 200]) : choix([360, 360, 177, 178, 179, 181, 182, 183, 170, 190])
    let a: number, b: number, c: number
    do {
      if (total === 360) { a = alea(100, 140); b = alea(100, 140) }
      else if (niv <= 1) { a = 5 * alea(6, 16); b = 5 * alea(6, 16) }
      else { a = alea(25, 100); b = alea(25, 100) }
      c = total - a - b
    } while (c < 20 || c > 170)
    return ouiNon(`Un triangle peut-il avoir trois angles de ${a}°, ${b}° et ${c}° ?`, ok,
      `${a} + ${b} + ${c} = ${total}. ${ok ? 'La somme vaut exactement 180° : un tel triangle existe.' : `La somme ne vaut pas 180°${total === 360 ? ' (360°, c\'est un tour complet, pas un demi-tour)' : ''} : aucun triangle n'a ces trois angles.`}`,
      total === 360 ? 'triangles-360' : 'triangles-somme')
  }
  return choix([
    () => ouiNon('Un triangle peut-il avoir deux angles droits ?', false, 'Deux angles droits font déjà 90° + 90° = 180° : il ne resterait rien pour le troisième angle.'),
    () => {
      const x = alea(91, 125), y = alea(91, 125)
      return ouiNon(`Un triangle peut-il avoir un angle de ${x}° et un angle de ${y}° ?`, false, `${x}° + ${y}° = ${x + y}° : c'est déjà plus que 180°. Un triangle ne peut pas avoir deux angles obtus.`)
    },
    () => {
      const x = alea(50, 89), y = alea(50, 89)
      return ouiNon('Un triangle peut-il avoir trois angles aigus ?', true, `Oui. Par exemple ${x}°, ${y}° et ${180 - x - y}° : les trois sont inférieurs à 90° et leur somme vaut 180°.`)
    },
    () => {
      const x = alea(91, 135)
      return ouiNon(`Un triangle rectangle peut-il avoir un angle de ${x}° ?`, false, `L'angle droit prend 90° : les deux autres angles se partagent les 90° qui restent. Aucun des deux ne peut atteindre ${x}°.`)
    },
    () => {
      const x = alea(20, 70), ok = pile(), y = ok ? 90 - x : 90 - x + choix([-10, -5, 5, 10])
      return ouiNon(`Un triangle rectangle peut-il avoir deux angles aigus de ${x}° et ${y}° ?`, ok,
        `90° + ${x}° + ${y}° = ${90 + x + y}°. ${ok ? 'La somme vaut 180° : ce triangle existe.' : 'La somme ne vaut pas 180° : ce triangle n\'existe pas. Dans un triangle rectangle, les deux angles aigus font 90° à eux deux.'}`)
    },
    () => ouiNon('Un triangle peut-il être à la fois rectangle et isocèle ?', true, 'Oui : ses angles mesurent 90°, 45° et 45°. On l\'obtient en coupant un carré le long d\'une diagonale.'),
    () => ouiNon('Un triangle peut-il être à la fois rectangle et équilatéral ?', false, 'Un triangle équilatéral a trois angles de 60° : aucun n\'est droit.'),
    () => {
      const x = alea(90, 115)
      return ouiNon(`Un triangle isocèle peut-il avoir deux angles de ${x}° ?`, false, `Deux angles de ${x}° font ${2 * x}° : ${x === 90 ? 'il ne resterait rien pour le troisième angle' : 'c\'est déjà plus que 180°'}.`)
    },
    () => {
      const x = alea(30, 85)
      return ouiNon(`Un triangle isocèle peut-il avoir deux angles de ${x}° ?`, true, `Oui : le troisième angle mesure 180° − 2 × ${x}° = ${180 - 2 * x}°.`)
    },
    () => {
      const a = alea(81, 139) / 2, b = alea(81, 139) / 2, ok = pile(), c = 180 - a - b + (ok ? 0 : choix([-1, -0.5, 0.5, 1]))
      return ouiNon(`Un triangle peut-il avoir trois angles de ${deg(a)}, ${deg(b)} et ${deg(c)} ?`, ok,
        `${fmt(a)} + ${fmt(b)} + ${fmt(c)} = ${fmt(a + b + c)}. ${ok ? 'La somme vaut exactement 180° : ce triangle existe.' : 'La somme ne vaut pas exactement 180° : ce triangle n\'existe pas, même si on n\'en est pas loin.'}`)
    },
  ])()
}

/** La figure de la démonstration : le triangle, et la parallèle (d) à la base passant par le sommet du haut. */
export function figDemo(noms: string[], be: number, ga: number, e: { B?: string; C?: string; gauche?: string; milieu?: string; droite?: string }): Figure {
  const [B, C, A] = triangleAngles(be, ga)
  const G = pt(A[0] - 3, A[1]), D = pt(A[0] + 3, A[1])
  const fin = pt(C[0] + 1.1, A[1])
  const un = (etiq: string | undefined, el: (t: string) => ElementGeo) => (etiq === undefined ? [] : [el(etiq)])
  return cadrer([A, B, C, pt(B[0] - 0.6, A[1]), fin], [
    ...un(e.B, (t) => arc(B, A, C, t, be, 'orange', { rempli: true })),
    ...un(e.C, (t) => arc(C, A, B, t, ga, 'vert', { rempli: true })),
    ...un(e.gauche, (t) => arc(A, G, B, t, be, 'orange', { rempli: true, rayon: 46 })),
    ...un(e.droite, (t) => arc(A, D, C, t, ga, 'vert', { rempli: true, rayon: 46 })),
    ...un(e.milieu, (t) => arc(A, B, C, t, 180 - be - ga, 'rose', { rempli: true, rayon: 26 })),
    { t: 'droite', a: G, b: D },
    { t: 'polygone', pts: [A, B, C] },
    longueur(vers(A, fin, 0.55), fin, '(d)', pt(A[0], A[1] + 5)),
    nomP(A, noms[0], 'n'), nomP(B, noms[1], 'so'), nomP(C, noms[2], 'se'),
  ])
}

const demonstration: Generateur = (niv) => {
  const G = 'demonstration'
  const [A, B, C] = trio()
  let be: number, ga: number
  do { be = alea(36, 74); ga = alea(36, 74) } while (Math.abs(be - ga) < 4 || 180 - be - ga < 34)
  const al = 180 - be - ga
  const donnees = `La droite (d) passe par ${A} et elle est parallèle à (${B}${C}).`
  if (niv <= 1) {
    const gauche = pile()
    const v = gauche ? be : ga, autre = gauche ? ga : be, X = gauche ? B : C
    return nombre(G, 1, `${donnees} Combien mesure l'angle marqué « ? » ?`, v, '°',
      (r) => (egal(r, autre) || egal(r, 180 - v) || egal(r, 90 - v) ? 'triangles-alternes' : undefined),
      `L'angle « ? » et l'angle de sommet ${X} (${v}°) sont alternes-internes : ils sont de part et d'autre de la droite (${A}${X}), entre les droites (d) et (${B}${C}). Comme (d) et (${B}${C}) sont parallèles, ils ont la même mesure : ${v}°.`,
      { figure: figDemo([A, B, C], be, ga, { B: deg(be), C: deg(ga), ...(gauche ? { gauche: '?' } : { droite: '?' }) }), indice: `Cherche l'angle qui a la même couleur : il est placé « en Z » par rapport à l'angle « ? ».` })
  }
  if (niv === 2) {
    const plat = pile()
    return nombre(G, 1, `${donnees} Combien mesure l'angle marqué « ? » ?`, al, '°', piegeAngle(be, ga),
      plat
        ? `Les trois angles de sommet ${A} forment un angle plat : ensemble, ils mesurent 180°. Donc 180° − ${be}° − ${ga}° = ${al}°. Et comme les angles de même couleur sont égaux (alternes-internes), les trois angles du triangle font eux aussi 180°.`
        : `Les deux angles orange sont alternes-internes, donc égaux : celui de sommet ${A} mesure ${be}°. De même, l'angle vert de sommet ${A} mesure ${ga}°. Les trois angles de sommet ${A} forment un angle plat : 180° − ${be}° − ${ga}° = ${al}°.`,
      { figure: figDemo([A, B, C], be, ga, plat ? { B: '', C: '', gauche: deg(be), droite: deg(ga), milieu: '?' } : { B: deg(be), C: deg(ga), gauche: '', droite: '', milieu: '?' }) })
  }
  const figure = figDemo([A, B, C], be, ga, { B: '', C: '', gauche: '', droite: '', milieu: '' })
  const q = choix([
    {
      c: `${donnees} Pourquoi les deux angles orange ont-ils la même mesure ?`,
      bon: `Ils sont alternes-internes et (d) est parallèle à (${B}${C}).`, faux: ['Ils sont opposés par le sommet.', `Le triangle ${A}${B}${C} est isocèle.`],
      e: `Les deux angles orange sont de part et d'autre de la droite (${A}${B}), entre (d) et (${B}${C}) : ils sont alternes-internes. Quand les deux droites sont parallèles, deux angles alternes-internes sont égaux.`,
    },
    {
      c: `${donnees} Pourquoi les trois angles de sommet ${A} (orange, rose et vert) font-ils 180° à eux trois ?`,
      bon: 'Mis côte à côte, ils forment un angle plat, le long de la droite (d).', faux: ['Ce sont les trois angles d\'un triangle.', 'Ils sont alternes-internes.'],
      e: `Les trois angles de sommet ${A} se suivent sans se chevaucher, d'un côté à l'autre de la droite (d) : ils forment un angle plat, qui mesure 180°. Dire « ce sont les angles d'un triangle » ne prouve rien : c'est justement ce qu'on veut démontrer.`,
    },
    {
      c: `Pour démontrer que les angles du triangle ${A}${B}${C} font 180° à eux trois, quelle droite a-t-on tracée ?`,
      bon: `La parallèle à (${B}${C}) qui passe par ${A}`, faux: [`La perpendiculaire à (${B}${C}) qui passe par ${A}`, `La médiatrice du côté [${B}${C}]`],
      e: `On trace la parallèle à (${B}${C}) qui passe par ${A}. Elle fait apparaître des angles alternes-internes, égaux aux angles de sommets ${B} et ${C}, et un angle plat de sommet ${A}.`,
    },
    {
      c: `${donnees} Complète le raisonnement : « Les droites (d) et (${B}${C}) sont parallèles. Or, quand deux droites sont parallèles, les angles alternes-internes sont égaux. Donc… »`,
      bon: 'les deux angles orange ont la même mesure, et les deux angles verts aussi.', faux: [`les trois angles du triangle ${A}${B}${C} sont égaux.`, `les droites (${A}${B}) et (${A}${C}) sont parallèles.`],
      e: 'Le « donc » applique la propriété à la figure : les angles orange sont alternes-internes, les angles verts aussi. Chaque paire est faite de deux angles égaux.',
    },
    {
      c: `Un cadet a mesuré au rapporteur les angles de ${alea(12, 40)} triangles différents. Il trouve chaque fois une somme proche de 180°. Est-ce une démonstration ?`,
      bon: 'Non : des exemples, même nombreux, ne prouvent pas que c\'est vrai pour tous les triangles.', faux: ['Oui : avec autant d\'exemples, c\'est prouvé.', 'Oui, à condition de mesurer très soigneusement.'],
      e: 'Mesurer donne une conjecture, pas une preuve : il existe une infinité de triangles, et une mesure n\'est jamais exacte. La démonstration, avec la parallèle et les angles alternes-internes, vaut pour tous les triangles d\'un seul coup.',
    },
  ])
  return unChoix(G, 1, q.c, melange([q.bon, ...q.faux]), q.bon, 'triangles-demonstration', q.e, { figure })
}

// ───────────────────────── Objectif 2 : construire un triangle ─────────────────────────

const longueursPossibles: Generateur = (niv) => {
  // Les longueurs sont comptées en dixièmes pour éviter les erreurs d'arrondi.
  const cas = niv >= 3 ? choix(['oui', 'oui', 'non', 'non', 'plat']) : pile() ? 'oui' : 'non'
  const f = niv >= 3 ? 1 : 10
  let x: number, y: number, z: number
  if (niv <= 1) {
    x = alea(3, 8); y = alea(x, 9)
    z = cas === 'oui' ? alea(y, x + y - 2) : x + y + alea(2, 5)
  } else if (niv === 2) {
    x = alea(3, 9); y = alea(x, 12)
    z = cas === 'oui' ? (pile() ? x + y - 1 : alea(y, x + y - 1)) : x + y + alea(1, 2)
  } else {
    x = alea(18, 60); y = alea(x, 75)
    z = cas === 'oui' ? x + y - alea(1, 9) : cas === 'non' ? x + y + alea(1, 9) : x + y
  }
  const [X, Y, Z] = [x, y, z].map((v) => (v * f) / 10)
  const poutres = pile() && niv >= 2
  const u = poutres ? 'm' : 'cm'
  const L = (v: number) => `${fmt(v)} ${u}`
  const liste = (niv <= 1 ? [X, Y, Z] : melange([X, Y, Z])).map(L)
  const consigne = poutres
    ? `Pour la charpente du hangar, on dispose de trois poutres de ${liste[0]}, ${liste[1]} et ${liste[2]}. Peut-on les assembler en triangle ?`
    : choix([`Peut-on construire un triangle dont les côtés mesurent ${liste[0]}, ${liste[1]} et ${liste[2]} ?`, `Trois baguettes mesurent ${liste[0]}, ${liste[1]} et ${liste[2]}. Peut-on former un triangle en les mettant bout à bout ?`])
  const [long, a, b] = [Math.max(X, Y, Z), ...[X, Y, Z].sort((p, q) => p - q).slice(0, 2)]
  const debut = `Le plus long côté mesure ${L(long)}. Les deux autres, mis bout à bout, mesurent ${fmt(a)} + ${fmt(b)} = ${L(a + b)}. `
  const explication = debut + (cas === 'oui' ? `C'est plus que ${L(long)} : ils peuvent se rejoindre, le triangle existe.`
    : cas === 'plat' ? `C'est exactement ${L(long)} : ils se couchent sur le troisième côté. Les trois points sont alignés, ce n'est pas un triangle.`
    : `C'est moins que ${L(long)} : même couchés bout à bout, ils ne se rejoignent pas. Le triangle n'existe pas.`)
  const C3 = ['Oui', 'Non : deux côtés sont trop courts pour se rejoindre', 'Non : les trois points seraient alignés']
  const bonne = niv >= 3 ? C3[cas === 'oui' ? 0 : cas === 'non' ? 1 : 2] : cas === 'oui' ? 'Oui' : 'Non'
  return unChoix('longueurs-possibles', 2, consigne, niv >= 3 ? C3 : ['Oui', 'Non'], bonne, 'triangles-inegalite', explication,
    { indice: 'Compare le plus long côté à la somme des deux autres.' }, cas === 'plat' ? { Oui: 'triangles-aligne' } : cas === 'non' ? { [C3[2]]: 'triangles-aligne' } : undefined)
}

const troisiemeCote: Generateur = (niv) => {
  const G = 'troisieme-cote'
  let a: number, b: number
  do { a = alea(3, niv <= 1 ? 9 : 14); b = alea(3, niv <= 1 ? 9 : 14) } while (a >= b)
  const debut = `Deux côtés d'un triangle mesurent ${a} cm et ${b} cm.`
  if (niv <= 1)
    return nombre(G, 2, `${debut} Le troisième côté est le plus long des trois. Pour que le triangle se ferme, il doit mesurer moins de … cm. Quel nombre manque ?`, a + b, 'cm', undefined,
      `Le plus long côté doit être plus court que les deux autres mis bout à bout : ${a} + ${b} = ${a + b}. À partir de ${a + b} cm, le triangle ne se ferme plus.`,
      { indice: 'Imagine les deux petits côtés couchés bout à bout.' })
  const forme = niv === 2 ? 'max' : choix(['min', 'min', 'combien'])
  const entier = 'La longueur du troisième côté est un nombre entier de centimètres.'
  if (forme === 'max')
    return nombre(G, 2, `${debut} ${entier} Quelle est la plus grande longueur possible ?`, a + b - 1, 'cm', (r) => (egal(r, a + b) ? 'triangles-aligne' : r > a + b ? 'triangles-inegalite' : undefined),
      `Le troisième côté doit être plus court que ${a} + ${b} = ${a + b} cm. Avec ${a + b} cm tout juste, les trois points seraient alignés. Le plus grand nombre entier qui convient est ${a + b - 1}.`,
      { indice: 'Que se passe-t-il si le troisième côté mesure exactement la somme des deux autres ?' })
  const d = b - a
  if (forme === 'min')
    return nombre(G, 2, `${debut} ${entier} Quelle est la plus petite longueur possible ?`, d + 1, 'cm', (r) => (egal(r, d) ? 'triangles-aligne' : r < d ? 'triangles-inegalite' : undefined),
      `Si le troisième côté est court, le plus long côté est celui de ${b} cm. Il doit être plus court que les deux autres réunis : ${a} cm + le troisième côté doit dépasser ${b} cm. Le troisième côté doit donc dépasser ${b} − ${a} = ${d} cm. Le plus petit nombre entier qui convient est ${d + 1}.`,
      { indice: `Avec un troisième côté tout petit, c'est le côté de ${b} cm qui devient le plus long.` })
  return nombre(G, 2, `${debut} ${entier} Combien de longueurs différentes sont possibles ?`, 2 * a - 1, '', (r) => (egal(r, 2 * a + 1) || egal(r, 2 * a) ? 'triangles-aligne' : undefined),
    `Le troisième côté doit dépasser ${b} − ${a} = ${d} cm et rester plus court que ${a} + ${b} = ${a + b} cm. Les nombres entiers qui conviennent vont de ${d + 1} à ${a + b - 1} : il y en a ${a + b - 1} − ${d + 1} + 1 = ${2 * a - 1}.`,
    { indice: 'Cherche d\'abord la plus petite et la plus grande longueur possibles.' })
}

const methodeConstruction: Generateur = (niv) => {
  const G = 'methode-construction', E = 'triangles-construction'
  const [A, B, C] = trio()
  const n = `${A}${B}${C}`
  if (niv <= 1) {
    let c: number, b: number, a: number
    do { c = alea(5, 9); b = alea(3, 8); a = alea(3, 8) } while (a === b || a === c || b === c || a + b <= c + 1 || Math.abs(a - b) >= c - 1)
    const bon = `Centre ${A}, rayon ${b} cm et centre ${B}, rayon ${a} cm`
    return unChoix(G, 2, `Tu veux construire le triangle ${n} tel que ${A}${B} = ${c} cm, ${A}${C} = ${b} cm et ${B}${C} = ${a} cm. Tu as déjà tracé le segment [${A}${B}]. Quels arcs de cercle traces-tu au compas pour trouver ${C} ?`,
      melange([bon, `Centre ${A}, rayon ${a} cm et centre ${B}, rayon ${b} cm`, `Centre ${A}, rayon ${c} cm et centre ${B}, rayon ${c} cm`]), bon, E,
      `${C} est à ${b} cm de ${A} : il est sur le cercle de centre ${A} et de rayon ${b} cm. Il est aussi à ${a} cm de ${B} : il est sur le cercle de centre ${B} et de rayon ${a} cm. ${C} est là où les deux arcs se coupent.`,
      { indice: `${A}${C} est la distance entre ${A} et ${C} : de quel point part cet arc ?` })
  }
  const c = alea(5, 9), b = alea(3, 8)
  let t: number, u: number
  do { t = 5 * alea(6, 16); u = 5 * alea(6, 16) } while (t === u || t + u > 150)
  if (niv === 2) {
    const forme = alea(1, 3)
    if (forme === 1) {
      const bon = `Au rapporteur, tracer une demi-droite d'origine ${A} qui fait un angle de ${t}° avec [${A}${B})`
      return unChoix(G, 2, `Tu veux construire le triangle ${n} tel que ${A}${B} = ${c} cm, ${A}${C} = ${b} cm et l'angle de sommet ${A} mesure ${t}°. Tu as déjà tracé [${A}${B}]. Quelle est l'étape suivante ?`,
        melange([bon, `Au rapporteur, tracer une demi-droite d'origine ${B} qui fait un angle de ${t}° avec [${B}${A})`, `Au compas, tracer un arc de centre ${B} et de rayon ${b} cm`]), bon, E,
        `L'angle de ${t}° a pour sommet ${A} : la demi-droite part de ${A}. Il restera à reporter ${A}${C} = ${b} cm sur cette demi-droite pour placer ${C}.`)
    }
    if (forme === 2) {
      let b2: number
      do { b2 = alea(3, 8) } while (b2 === c)
      const bon = `Sur la demi-droite, à ${b2} cm de ${A}`
      return unChoix(G, 2, `Tu construis le triangle ${n} tel que ${A}${B} = ${c} cm, ${A}${C} = ${b2} cm et l'angle de sommet ${A} mesure ${t}°. Tu as tracé [${A}${B}], puis la demi-droite d'origine ${A} qui fait ${t}° avec [${A}${B}). Où places-tu ${C} ?`,
        melange([bon, `Sur la demi-droite, à ${c} cm de ${A}`, `Sur la demi-droite, à ${b2} cm de ${B}`]), bon, E,
        `${A}${C} = ${b2} cm : le point ${C} est sur la demi-droite, à ${b2} cm de son origine ${A}. On le place à la règle graduée ou au compas.`)
    }
    const bon = `Une demi-droite d'origine ${A} (angle de ${t}°) et une demi-droite d'origine ${B} (angle de ${u}°)`
    return unChoix(G, 2, `Tu veux construire le triangle ${n} tel que ${A}${B} = ${c} cm, l'angle de sommet ${A} mesure ${t}° et l'angle de sommet ${B} mesure ${u}°. Tu as tracé [${A}${B}]. Le point ${C} est à l'intersection de…`,
      melange([bon, `Une demi-droite d'origine ${A} (angle de ${u}°) et une demi-droite d'origine ${B} (angle de ${t}°)`, `Deux arcs de cercle de centres ${A} et ${B}`]), bon, E,
      `On connaît un côté et les deux angles à ses extrémités : avec le rapporteur, on trace une demi-droite depuis ${A} (${t}°) et une autre depuis ${B} (${u}°). Elles se coupent en ${C}. Le compas ne sert pas : on ne connaît ni ${A}${C} ni ${B}${C}.`)
  }
  return choix([
    () => {
      const w = 180 - t - u
      return nombre(G, 2, `Pour construire le triangle ${n}, tu connais ${A}${B} = ${c} cm, l'angle de sommet ${A} (${t}°) et l'angle de sommet ${C} (${w}°). Pour partir du segment [${A}${B}], il te faut l'angle de sommet ${B}. Combien mesure-t-il ?`, u, '°', piegeAngle(t, w),
        `La somme des angles d'un triangle vaut 180° : l'angle de sommet ${B} mesure 180° − ${t}° − ${w}° = ${u}°. On peut alors tracer [${A}${B}], puis une demi-droite depuis ${A} (${t}°) et une autre depuis ${B} (${u}°).`,
        { indice: 'Deux angles connus suffisent pour trouver le troisième.' })
    },
    () => {
      const x = alea(4, 9)
      let y: number
      do { y = alea(3, 2 * x - 2) } while (y === x)
      return nombre(G, 2, `Le triangle ${n} est isocèle en ${A}. On sait que ${A}${B} = ${x} cm et ${B}${C} = ${y} cm. Pour le construire au compas, il te faut ${A}${C}. Combien mesure ${A}${C} ?`, x, 'cm',
        (r) => (egal(r, y) ? 'triangles-isocele' : undefined),
        `« Isocèle en ${A} » veut dire que les deux côtés qui partent de ${A} ont la même longueur : ${A}${C} = ${A}${B} = ${x} cm. On connaît alors les trois côtés.`)
    },
    () => {
      const k = alea(4, 15)
      return nombre(G, 2, `Tu dois construire un triangle équilatéral dont le périmètre mesure ${3 * k} cm. Quel écartement de compas choisis-tu ?`, k, 'cm',
        (r) => (egal(r, 3 * k) || egal(r, (3 * k) / 2) ? 'triangles-construction' : undefined),
        `Les trois côtés d'un triangle équilatéral ont la même longueur : ${3 * k} ÷ 3 = ${k} cm. On trace un côté de ${k} cm, puis deux arcs de rayon ${k} cm depuis ses extrémités.`)
    },
    () => {
      const w = 180 - t - u
      const bon = 'Une infinité : la même forme, en plus ou moins grand'
      return unChoix(G, 2, `On te donne seulement les trois angles d'un triangle : ${t}°, ${u}° et ${w}°. Combien de triangles de tailles différentes peux-tu construire ?`, [bon, 'Un seul', 'Aucun'], bon, E,
        `${t} + ${u} + ${w} = 180 : ces triangles existent. Mais les angles fixent seulement la forme, pas la taille. Pour construire un triangle précis, il faut au moins une longueur.`)
    },
  ])()
}

// ───────────────────────── Objectif 3 : médiatrices et cercle circonscrit ─────────────────────────

/**
 * Un segment [AB] (ou un côté de triangle) coupé par une droite orange (d) :
 * « oui » : c'est la médiatrice ; « milieu » : perpendiculaire, mais pas au milieu ; « perp » : au milieu, mais pas perpendiculaire.
 */
function figCoupe(cas: 'oui' | 'milieu' | 'perp', rotation: number, noms: string[], triangle: boolean) {
  const t = cas === 'milieu' ? choix([0.3, 0.35, 0.4, 0.6, 0.65, 0.7]) : 0.5
  const phi = cas === 'perp' ? choix([55, 60, 65, 70, 110, 115, 120, 125]) : 90
  const u = [Math.cos(phi * RAD), Math.sin(phi * RAD)]
  const sur = (d: number) => pt(10 * t + d * u[0], d * u[1])
  const sommet = triangle ? (cas === 'oui' ? pt(choix([2, 2.6, 3.2, 6.8, 7.4, 8]), 6) : sur(cas === 'perp' ? 6.5 : 6)) : null
  const [A, B, I, haut, bas, sousSeg, C] = poser([pt(0, 0), pt(10, 0), sur(0), sur(triangle ? 7.6 : 4.6), sur(triangle ? -3.4 : -3), pt(5, -4), ...(sommet ? [sommet] : [])], rotation)
  const aigu = phi < 90 ? B : A
  const x = 10 * t, y = 10 - x
  const coin = pt(I[0] + (haut[0] - I[0]) / dist(I, haut) + (aigu[0] - I[0]) / dist(I, aigu), I[1] + (haut[1] - I[1]) / dist(I, haut) + (aigu[1] - I[1]) / dist(I, aigu))
  const figure = cadrer([A, B, haut, bas], [
    ...(C ? [{ t: 'polygone', pts: [A, B, C] } as ElementGeo] : []),
    ...(cas === 'milieu' ? [seg(A, B), longueur(A, I, `${fmt(x)} cm`, sousSeg), longueur(I, B, `${fmt(y)} cm`, sousSeg)] : [seg(A, I, { codage: 1 }), seg(I, B, { codage: 1 })]),
    { t: 'droite', a: bas, b: haut, couleur: 'orange' },
    cas === 'perp' ? arc(I, aigu, haut, deg(Math.min(phi, 180 - phi)), Math.min(phi, 180 - phi), 'orange') : droit(I, haut, aigu, 'orange'),
    triangle ? longueur(vers(I, bas, 0.55), bas, '(d)', aigu, false, 'orange') : longueur(vers(I, haut, 0.6), haut, '(d)', aigu, true, 'orange'),
    nomP(A, noms[0], coteDe(A, haut)), nomP(B, noms[1], coteDe(B, haut)),
    ...(C ? [nomP(C, noms[2], coteLibre(C, [A, B, haut, bas]))] : []),
    nomP(I, 'I', coteLibre(I, [A, B, haut, bas, coin])),
  ])
  return { figure, x, y, phi: Math.min(phi, 180 - phi) }
}

const estMediatrice: Generateur = (niv) => {
  const noms = trio()
  const [A, B] = noms
  const cas = choix(['oui', 'milieu', 'perp'] as const)
  const triangle = niv >= 3
  const f = figCoupe(cas, niv <= 1 ? 0 : choix([0, 30, -30, 60, 90, -60, 150, 180]), noms, triangle)
  const C3 = ['Oui', 'Non : elle ne passe pas par le milieu', 'Non : elle n\'est pas perpendiculaire']
  const quoi = triangle ? `côté [${A}${B}] du triangle ${noms.join('')}` : `segment [${A}${B}]`
  const explication = cas === 'oui'
    ? `Oui : (d) passe par le milieu de [${A}${B}] (les petits traits codent deux longueurs égales) et elle lui est perpendiculaire (le petit carré). Les deux conditions sont réunies.`
    : cas === 'milieu'
      ? `(d) est bien perpendiculaire à [${A}${B}], mais elle le coupe à ${fmt(f.x)} cm de ${A} et à ${fmt(f.y)} cm de ${B} : ce n'est pas le milieu. Ce n'est donc pas la médiatrice.`
      : `(d) passe bien par le milieu de [${A}${B}], mais elle fait avec lui un angle de ${f.phi}°, pas un angle droit. Ce n'est donc pas la médiatrice.`
  return unChoix('est-mediatrice', 3, `La droite (d) est-elle la médiatrice du ${quoi} ?`, C3, C3[cas === 'oui' ? 0 : cas === 'milieu' ? 1 : 2], 'triangles-mediatrice', explication,
    { figure: f.figure, indice: 'Une médiatrice remplit deux conditions : le milieu et l\'angle droit. Vérifie les deux sur la figure.' })
}

/** Le segment [AB] de longueur x, sa médiatrice (d), et éventuellement un point M de (d) tel que MA = z. La figure est à l'échelle. */
function figMediatrice(nA: string, nB: string, x: number, z: number | null, etiq: { ai?: string; ma?: string; mb?: string }): Figure {
  const A = pt(0, 0), B = pt(10, 0), I = pt(5, 0)
  const hm = z === null ? 0 : (10 / x) * Math.sqrt(z * z - (x * x) / 4)
  const M = pt(5, hm), haut = pt(5, Math.max(4.4, hm + 1.8)), bas = pt(5, -2.2), sous = pt(5, -5)
  return cadrer([A, B, haut, bas], [
    seg(A, I, { codage: 1 }), seg(I, B, { codage: 1 }),
    { t: 'droite', a: bas, b: haut, couleur: 'orange' }, droit(I, haut, B, 'orange'),
    longueur(vers(I, haut, 0.7), haut, '(d)', B, false, 'orange'),
    ...(z === null ? [] : [seg(M, A, { tirets: true, couleur: 'cyan' }), seg(M, B, { tirets: true, couleur: 'cyan' }), nomP(M, 'M', 'no', 'cyan')]),
    ...(etiq.ai ? [longueur(A, I, etiq.ai, sous)] : []),
    ...(etiq.ma ? [longueur(M, A, etiq.ma, B, true, 'cyan')] : []), ...(etiq.mb ? [longueur(M, B, etiq.mb, A, true, 'cyan')] : []),
    nomP(A, nA, 'o'), nomP(B, nB, 'e'), nomP(I, 'I', 'so'),
  ])
}

const mediatriceCalcul: Generateur = (niv, obj) => {
  const G = 'mediatrice-calcul', o = obj === O('a3') ? 'a3' : 3
  const [A, B] = trio()
  const cm = (v: number) => `${fmt(v)} cm`
  const forme = niv <= 1 ? choix(['moitie', 'double', 'egal']) : niv === 2 ? choix(['moitie', 'double', 'egal', 'perimetre']) : choix(['perimetre', 'triangle', 'inverse'])
  const x = niv <= 1 ? 2 * alea(2, 8) : niv === 2 ? alea(5, 19) : alea(31, 99) / 10
  if (forme === 'moitie')
    return nombre(G, o, `La droite (d) est la médiatrice du segment [${A}${B}]. Elle le coupe en I. ${A}${B} = ${cm(x)}. Combien mesure ${A}I ?`, x / 2, 'cm',
      (r) => (egal(r, x) || egal(r, 2 * x) ? 'triangles-milieu' : undefined),
      `La médiatrice coupe le segment en son milieu : I est le milieu de [${A}${B}]. Donc ${A}I = ${fmt(x)} ÷ 2 = ${cm(x / 2)}.`,
      { figure: figMediatrice(A, B, x, null, { ai: '?' }) })
  if (forme === 'double')
    return nombre(G, o, `La droite (d) est la médiatrice du segment [${A}${B}]. Elle le coupe en I. ${A}I = ${cm(x / 2)}. Combien mesure ${A}${B} ?`, x, 'cm',
      (r) => (egal(r, x / 2) || egal(r, x / 4) ? 'triangles-milieu' : undefined),
      `La médiatrice coupe le segment en son milieu : ${A}I = I${B}. Donc ${A}${B} = 2 × ${fmt(x / 2)} = ${cm(x)}.`,
      { figure: figMediatrice(A, B, x, null, { ai: cm(x / 2) }) })
  // Le point M de la médiatrice : MA = z, avec un triangle ABM de forme raisonnable.
  const z = niv <= 1 ? alea(Math.floor(x * 0.6) + 1, Math.max(Math.floor(x * 0.6) + 1, Math.floor(x * 0.95))) : Math.round((x * alea(62, 95)) / 10) / 10
  if (forme === 'egal')
    return nombre(G, o, `Le point M est sur la médiatrice (d) du segment [${A}${B}]. M${A} = ${cm(z)}. Combien mesure M${B} ?`, z, 'cm',
      (r) => (egal(r, 2 * z) || egal(r, z / 2) ? 'triangles-mediatrice' : undefined),
      `Tout point de la médiatrice d'un segment est à la même distance des deux extrémités du segment : M${B} = M${A} = ${cm(z)}.`,
      { figure: figMediatrice(A, B, x, z, { ma: cm(z), mb: '?' }), indice: 'Que sait-on d\'un point placé sur la médiatrice d\'un segment ?' })
  const p = 2 * z + x
  if (forme === 'perimetre')
    return nombre(G, o, `Le point M est sur la médiatrice (d) du segment [${A}${B}]. M${A} = ${cm(z)} et ${A}${B} = ${cm(x)}. Quel est le périmètre du triangle ${A}${B}M ?`, p, 'cm',
      (r) => (egal(r, z + x) ? 'triangles-mediatrice' : undefined),
      `M est sur la médiatrice de [${A}${B}], donc M${B} = M${A} = ${cm(z)}. Périmètre : ${fmt(z)} + ${fmt(z)} + ${fmt(x)} = ${cm(p)}.`,
      { figure: figMediatrice(A, B, x, z, { ma: cm(z) }), indice: `Il te manque M${B}. Où se trouve M ?` })
  if (forme === 'triangle') {
    const [S, T, U] = trio()
    return nombre(G, o, `Dans le triangle ${S}${T}${U}, le sommet ${S} est sur la médiatrice du côté [${T}${U}]. ${S}${T} = ${cm(z)} et ${T}${U} = ${cm(x)}. Quel est le périmètre du triangle ?`, p, 'cm',
      (r) => (egal(r, z + x) ? 'triangles-mediatrice' : undefined),
      `${S} est sur la médiatrice de [${T}${U}], donc il est à la même distance de ${T} et de ${U} : ${S}${U} = ${S}${T} = ${cm(z)}. Le triangle est isocèle en ${S}. Périmètre : ${fmt(z)} + ${fmt(z)} + ${fmt(x)} = ${cm(p)}.`,
      { indice: `Un point de la médiatrice de [${T}${U}] est à la même distance de ${T} et de ${U}.` })
  }
  return nombre(G, o, `Le point M est sur la médiatrice du segment [${A}${B}]. Le triangle ${A}${B}M a un périmètre de ${cm(p)} et ${A}${B} = ${cm(x)}. Combien mesure M${A} ?`, z, 'cm',
    (r) => (egal(r, p - x) ? 'triangles-mediatrice' : undefined),
    `M est sur la médiatrice de [${A}${B}], donc M${A} = M${B}. Ces deux côtés mesurent ensemble ${fmt(p)} − ${fmt(x)} = ${cm(p - x)}. Chacun mesure ${fmt(p - x)} ÷ 2 = ${cm(z)}.`,
    { figure: figMediatrice(A, B, x, z, { ma: '?' }), indice: `M${A} et M${B} sont égaux : à eux deux, ils font le périmètre moins ${A}${B}.` })
}

/** Un triangle inscrit dans son cercle circonscrit de centre O. « rayons » : les rayons tracés, avec leur étiquette. */
export function figCercle(noms: string[], angles: number[], rayons: { i: number; txt: string }[], angleDroit = false): Figure {
  const Oc = pt(0, 0)
  const ps = angles.map((t) => pt(5 * Math.cos(t * RAD), 5 * Math.sin(t * RAD)))
  const traces = rayons.map((r) => ps[r.i])
  return cadrer([pt(-5, -5), pt(5, 5)], [
    { t: 'cercle', c: Oc, r: 5, couleur: 'cyan' },
    { t: 'polygone', pts: ps },
    ...(angleDroit ? [droit(ps[0], ps[1], ps[2])] : []),
    ...rayons.flatMap((r) => [seg(Oc, ps[r.i], { tirets: true, couleur: 'orange' }), longueurLibre(Oc, ps[r.i], r.txt, [...ps.map((p, i): [Pt, Pt] => [p, ps[(i + 1) % 3]]), ...traces.filter((t) => t !== ps[r.i]).map((t): [Pt, Pt] => [Oc, t])], 'orange', 0.4)]),
    ...ps.map((p, i) => nomP(p, noms[i], coteDe(p, Oc))),
    { t: 'point', p: Oc, nom: 'O', cote: coteLibre(Oc, angleDroit ? [...ps, pt(0, 3)] : traces.length ? traces : ps), couleur: 'orange', croix: true },
  ], 0.13)
}

const cercleCirconscrit: Generateur = (niv) => {
  const G = 'cercle-circonscrit', E = 'triangles-cercle'
  const noms = melange(trio())
  const [A, B, C] = noms
  const n = [...noms].sort().join('')
  const [P, Q] = [B, C].sort()
  const aigus = () => [90 + alea(-12, 12), 210 + alea(-8, 8), 330 + alea(-8, 8)]
  const cm = (v: number) => `${fmt(v)} cm`
  const r = niv <= 1 ? choix([3, 4, 5, 6, 7, 2.5, 3.5, 4.5]) : alea(21, 95) / 10
  const forme = niv <= 1 ? choix(['egal', 'egal', 'egal', 'centre']) : niv === 2 ? choix(['rayon', 'rayon', 'diametre', 'diametre', 'deux']) : choix(['rectangle', 'rectangle', 'isocele', 'rayons'])
  if (forme === 'egal') {
    const [i, j] = melange([0, 1, 2])
    return nombre(G, 3, `O est le centre du cercle circonscrit au triangle ${n}. O${noms[i]} = ${cm(r)}. Combien mesure O${noms[j]} ?`, r, 'cm',
      (v) => (egal(v, 2 * r) || egal(v, r / 2) ? 'triangles-rayon' : undefined),
      `Le cercle circonscrit passe par les trois sommets du triangle. O${A}, O${B} et O${C} sont donc trois rayons du même cercle : O${noms[j]} = O${noms[i]} = ${cm(r)}.`,
      { figure: figCercle(noms, aigus(), [{ i, txt: cm(r) }, { i: j, txt: '?' }]) })
  }
  if (forme === 'centre') {
    const bon = 'les médiatrices des trois côtés'
    return unChoix(G, 3, `Ce cercle passe par les trois sommets du triangle ${n} : c'est son cercle circonscrit. Son centre O est le point où se coupent…`, melange([bon, 'les trois côtés du triangle', 'les trois hauteurs du triangle']), bon, E,
      `O est à la même distance de ${A}, de ${B} et de ${C} (ce sont trois rayons). Être à la même distance de deux points, c'est être sur la médiatrice du segment qui les joint : O est sur les trois médiatrices.`,
      { figure: figCercle(noms, aigus(), []) })
  }
  if (forme === 'rayon') {
    const i = alea(0, 2)
    return nombre(G, 3, `Le cercle circonscrit au triangle ${n} a pour centre O et pour diamètre ${cm(2 * r)}. Combien mesure O${noms[i]} ?`, r, 'cm',
      (v) => (egal(v, 2 * r) || egal(v, 4 * r) ? 'triangles-rayon' : undefined),
      `Le cercle passe par ${noms[i]} : O${noms[i]} est un rayon. Le rayon est la moitié du diamètre : ${fmt(2 * r)} ÷ 2 = ${cm(r)}.`,
      { figure: figCercle(noms, aigus(), [{ i, txt: '?' }]) })
  }
  if (forme === 'diametre') {
    const i = alea(0, 2)
    return nombre(G, 3, `O est le centre du cercle circonscrit au triangle ${n}. O${noms[i]} = ${cm(r)}. Quel est le diamètre de ce cercle ?`, 2 * r, 'cm',
      (v) => (egal(v, r) || egal(v, r / 2) ? 'triangles-rayon' : undefined),
      `O${noms[i]} est un rayon du cercle. Le diamètre vaut deux rayons : 2 × ${fmt(r)} = ${cm(2 * r)}.`,
      { figure: figCercle(noms, aigus(), [{ i, txt: cm(r) }]) })
  }
  if (forme === 'deux')
    return nombre(G, 3, `Tu veux tracer le cercle circonscrit au triangle ${n}. Combien de médiatrices suffit-il de tracer pour trouver son centre ?`, 2, '',
      (v) => (egal(v, 3) || egal(v, 1) ? E : undefined),
      'Deux médiatrices suffisent : elles se coupent en un seul point, et la troisième passe forcément par ce point. La tracer quand même permet de vérifier la précision du dessin.',
      { figure: figCercle(noms, aigus(), []) })
  if (forme === 'rectangle') {
    const angles = [choix([55, 65, 75, 105, 115, 125]), 180, 0]
    const versSommet = pile()
    return nombre(G, 3, `Le triangle ${n} est rectangle en ${A} et ${P}${Q} = ${cm(2 * r)}. Le centre O de son cercle circonscrit est le milieu de [${P}${Q}]. ${versSommet ? `Combien mesure O${A} ?` : 'Quel est le rayon de ce cercle ?'}`, r, 'cm',
      (v) => (egal(v, 2 * r) || egal(v, 4 * r) ? 'triangles-rayon' : undefined),
      `O est le milieu de [${P}${Q}] : O${B} = O${C} = ${fmt(2 * r)} ÷ 2 = ${cm(r)}. C'est le rayon du cercle.${versSommet ? ` Le cercle passe aussi par ${A} : O${A} est un rayon, il mesure ${cm(r)} lui aussi.` : ''}`,
      { figure: figCercle(noms, angles, versSommet ? [{ i: 0, txt: '?' }] : [], true), indice: `[${P}${Q}] est un diamètre du cercle.` })
  }
  if (forme === 'isocele') {
    const s = 2 * alea(18, 50)
    const ps = isocele(s, choix([0, 180, 90, -90]))
    const bon = `Par le sommet ${A}`
    return unChoix(G, 3, `Le triangle ${n} est isocèle en ${A}. Par quel point la médiatrice du côté [${P}${Q}] passe-t-elle forcément ?`, melange([bon, `Par le sommet ${B}`, `Par le milieu du côté [${A}${B}]`]), bon, E,
      `${A}${B} = ${A}${C} : le sommet ${A} est à la même distance de ${B} et de ${C}. Il est donc sur la médiatrice de [${P}${Q}]. Cette médiatrice est l'axe de symétrie du triangle isocèle.`,
      { figure: figIsocele(ps, noms, s, null, null) })
  }
  const bon = 'Oui, toujours'
  return unChoix(G, 3, `Un cercle de centre O passe par deux points ${A} et ${B}. Le point O est-il sur la médiatrice du segment [${A}${B}] ?`, [bon, 'Non, jamais', `Seulement si [${A}${B}] est un diamètre`], bon, E,
    `O${A} et O${B} sont deux rayons du cercle : O${A} = O${B}. Un point situé à la même distance de ${A} et de ${B} est toujours sur la médiatrice de [${A}${B}]. C'est pour cela que le centre du cercle circonscrit est sur les médiatrices des côtés.`)
}

// ───────────────────────── Objectif 4 : l'aire d'un triangle ─────────────────────────

/** Pour une hauteur h, des écarts p tels que le côté penché (l'hypoténuse de p et h) soit un nombre simple : [p, côté]. */
const COTES_EXACTS: Record<number, [number, number][]> = {
  4: [[3, 5]], 6: [[8, 10], [2.5, 6.5], [4.5, 7.5]], 8: [[6, 10], [15, 17]], 12: [[5, 13], [9, 15], [16, 20], [3.5, 12.5]], 15: [[8, 17], [20, 25]], 24: [[7, 25], [10, 26], [18, 30]],
}
const RECTANGLES: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [4.5, 6, 7.5], [2.5, 6, 6.5]]

/** Le triangle ABC de hauteur [AH] (h), avec BH = p et HC = q. « obtus » : H est hors du côté [BC], du côté de B. La figure est à l'échelle. */
export function figAire(o: { h: number; p: number; q: number; obtus?: boolean; rotation?: number; noms: string[]; u: string; cotes: ('AB' | 'AC')[]; base?: string; hauteur?: string }): Figure {
  const { h, p, q } = o
  const [A, B, C, H] = poser(o.obtus ? [pt(0, h), pt(p, 0), pt(q, 0), pt(0, 0)] : [pt(p, h), pt(0, 0), pt(p + q, 0), pt(p, 0)], o.rotation ?? 0, pile())
  const g = centre([A, B, C])
  const L = (v: number) => `${fmt(v)} ${o.u}`
  const large = o.obtus || q >= p ? C : B
  return cadrer([A, B, C, H], [
    { t: 'polygone', pts: [A, B, C], rempli: true, couleur: 'cyan' },
    ...(o.obtus ? [seg(H, B, { tirets: true, couleur: 'gris' })] : []),
    seg(A, H, { tirets: true, couleur: 'orange' }), droit(H, A, o.obtus ? B : large, 'orange'),
    longueur(B, C, o.base ?? L(o.obtus ? q - p : p + q), A, true),
    longueur(A, H, o.hauteur ?? L(h), large, !!o.obtus, 'orange', o.obtus ? 0.5 : 0.42),
    ...(o.cotes.includes('AB') ? [longueur(A, B, L(Math.hypot(h, p)), C, true)] : []),
    ...(o.cotes.includes('AC') ? [longueur(A, C, L(Math.hypot(h, q)), B, true)] : []),
    nomP(A, o.noms[0], coteDe(A, g)), nomP(B, o.noms[1], coteDe(B, g)), nomP(C, o.noms[2], coteDe(C, g)),
  ])
}

const aire: Generateur = (niv) => {
  const G = 'aire'
  const noms = trio()
  const n = noms.join('')
  const u = niv <= 1 ? 'cm' : choix(['cm', 'cm', 'm'])
  const L = (v: number) => `${fmt(v)} ${u}`
  const u2 = `${u}²`
  if (niv === 2 && alea(1, 3) === 1) {
    // Triangle rectangle : les deux côtés de l'angle droit sont la base et la hauteur.
    const [c1, c2, hyp] = choix(RECTANGLES)
    const ps = poser([pt(0, 0), pt(c1, 0), pt(0, c2)], choix([0, 0, 180, 90]), pile())
    const g = centre(ps)
    const figure = cadrer(ps, [
      { t: 'polygone', pts: ps, rempli: true, couleur: 'cyan' }, droit(ps[0], ps[1], ps[2]),
      longueur(ps[0], ps[1], L(c1), ps[2], true), longueur(ps[0], ps[2], L(c2), ps[1], true), longueur(ps[1], ps[2], L(hyp), ps[0], true),
      ...ps.map((p, i) => nomP(p, noms[i], coteDe(p, g))),
    ])
    const v = (c1 * c2) / 2
    return nombre(G, 4, `Le triangle ${n} est rectangle en ${noms[0]}. Calcule son aire.`, v, u2,
      (r) => (egal(r, c1 * c2) ? 'triangles-aire-moitie' : [c1, c2].some((c) => egal(r, (c * hyp) / 2) || egal(r, c * hyp)) ? 'triangles-aire-cote' : egal(r, c1 + c2 + hyp) ? 'modele' : undefined),
      `Dans un triangle rectangle, les deux côtés de l'angle droit sont perpendiculaires : l'un sert de base, l'autre de hauteur. Aire = ${fmt(c1)} × ${fmt(c2)} ÷ 2 = ${nb(v)} ${u2}. Le côté de ${L(hyp)} ne sert pas.`,
      { figure, indice: 'Où est l\'angle droit ? Ses deux côtés font une base et une hauteur toutes trouvées.' })
  }
  let h: number, p: number, q: number, obtus = false, cotes: ('AB' | 'AC')[] = []
  if (niv <= 1) {
    const b = alea(4, 12)
    h = alea(3, 10); p = alea(1, b - 1); q = b - p
  } else {
    h = choix([6, 8, 12, 12, 15, 24])
    const paires = COTES_EXACTS[h]
    obtus = niv >= 3 && paires.length > 1 && pile()
    do { p = choix(paires)[0]; q = choix(paires)[0] } while (obtus ? p >= q || q - p < Math.max(3, h / 3) : (p === q && paires.length > 1) || [Math.hypot(h, p), Math.hypot(h, q)].includes(p + q))
    cotes = obtus ? ['AC'] : niv === 2 && pile() ? [choix(['AB', 'AC'] as const)] : ['AB', 'AC']
  }
  const base = obtus ? q - p : p + q
  const v = (base * h) / 2
  const ab = Math.hypot(h, p), ac = Math.hypot(h, q)
  const montres = cotes.map((c) => (c === 'AB' ? ab : ac))
  const figure = figAire({ h, p, q, obtus, noms, u, cotes, rotation: niv >= 3 && !obtus ? choix([90, -90, 180, 35, -35, 145]) : 0 })
  const inutiles = montres.length > 1 ? ` Les côtés de ${L(montres[0])} et ${L(montres[1])} ne servent pas : ils ne sont pas perpendiculaires à la base.` : montres.length ? ` Le côté de ${L(montres[0])} ne sert pas : il n'est pas perpendiculaire à la base.` : ''
  return nombre(G, 4, `Calcule l'aire du triangle ${n}.`, v, u2,
    (r) => (egal(r, base * h) ? 'triangles-aire-moitie' : montres.some((c) => egal(r, (base * c) / 2) || egal(r, base * c) || egal(r, (c * h) / 2)) ? 'triangles-aire-cote' : egal(r, base + ab + ac) ? 'modele' : undefined),
    `La base [${noms[1]}${noms[2]}] mesure ${L(base)}. La hauteur qui lui correspond est le segment en pointillés, perpendiculaire à ${obtus ? 'la droite qui porte la base' : 'la base'} : ${L(h)}. Aire = ${fmt(base)} × ${fmt(h)} ÷ 2 = ${nb(v)} ${u2}.${inutiles}${obtus ? ' Ici, la hauteur tombe à l\'extérieur du triangle : cela ne change rien à la formule.' : ''}`,
    { figure, indice: 'Aire = base × hauteur ÷ 2. La hauteur est le segment perpendiculaire à la base.' })
}

const aireInverse: Generateur = (niv) => {
  const G = 'aire-inverse'
  if (niv >= 3 && pile()) {
    // Le même triangle, deux bases : l'aire fait le lien.
    const [A, B, C] = trio()
    let b1: number, h1: number, b2: number, h2: number
    do {
      const double = choix([24, 36, 40, 48, 60, 72, 80, 90, 96, 120])
      const paires = Array.from({ length: 18 }, (_, i) => i + 3).filter((d) => double % d === 0 && double / d >= 3).map((d) => [d, double / d])
      ;[b1, h1] = choix(paires); [b2, h2] = choix(paires)
    } while (b1 === b2 || h1 > b2 || h2 > b1)
    const s = (b1 * h1) / 2
    return nombre(G, 4, `Dans le triangle ${A}${B}${C}, le côté [${A}${B}] mesure ${b1} cm et la hauteur relative à [${A}${B}] mesure ${h1} cm. Le côté [${B}${C}] mesure ${b2} cm. Combien mesure la hauteur relative à [${B}${C}] ?`, h2, 'cm',
      (r) => (egal(r, s / b2) ? 'triangles-aire-double' : egal(r, h1) ? 'modele' : undefined),
      `L'aire d'un triangle ne dépend pas de la base choisie. Avec [${A}${B}] : ${b1} × ${h1} ÷ 2 = ${fmt(s)} cm². Avec [${B}${C}] : ${b2} × hauteur ÷ 2 = ${fmt(s)}, donc ${b2} × hauteur = ${fmt(2 * s)} et la hauteur mesure ${fmt(2 * s)} ÷ ${b2} = ${h2} cm.`,
      { indice: 'Calcule d\'abord l\'aire avec la première base et sa hauteur.' })
  }
  let b: number, h: number
  do {
    b = niv <= 1 ? alea(2, 10) : alea(4, 20)
    h = niv <= 1 ? alea(2, 10) : niv === 2 ? alea(3, 16) : alea(5, 31) / 2
  } while ((niv <= 1 && (b * h) % 2 !== 0) || b === h || (niv >= 3 && Number.isInteger(h)))
  const s = (b * h) / 2
  const chercheBase = niv >= 2 && pile()
  const [connu, cherche] = chercheBase ? [h, b] : [b, h]
  const u = niv <= 1 ? 'cm' : choix(['cm', 'm'])
  const objet = u === 'm' ? choix(['Une voile solaire triangulaire', 'Le pignon triangulaire d\'un hangar', 'Une parcelle triangulaire']) : 'Un triangle'
  return nombre(G, 4, `${objet} a une aire de ${fmt(s)} ${u}². ${chercheBase ? `L'une de ses hauteurs mesure ${fmt(h)} ${u}. Combien mesure la base qui lui correspond ?` : `L'une de ses bases mesure ${fmt(b)} ${u}. Combien mesure la hauteur qui lui correspond ?`}`, cherche, u,
    (r) => (egal(r, s / connu) ? 'triangles-aire-double' : egal(r, (s * connu) / 2) || egal(r, s * connu) ? 'modele' : undefined),
    `Aire = base × hauteur ÷ 2, donc base × hauteur = 2 × aire = 2 × ${fmt(s)} = ${fmt(2 * s)}. ${chercheBase ? 'Base' : 'Hauteur'} = ${fmt(2 * s)} ÷ ${fmt(connu)} = ${fmt(cherche)} ${u}. Vérification : ${fmt(b)} × ${fmt(h)} ÷ 2 = ${fmt(s)}.`,
    { indice: 'Le produit base × hauteur vaut le double de l\'aire.' })
}

const aireProbleme: Generateur = (niv) => {
  const G = 'aire-probleme'
  const moitie = (double: number): Piege => (r) => (egal(r, double) ? 'triangles-aire-moitie' : undefined)
  const simples = [
    () => {
      const b = 2 * alea(8, 20), h = 5 * alea(5, 12)
      return nombre(G, 4, `Un fanion triangulaire a une base de ${b} cm et une hauteur de ${h} cm. Quelle est son aire ?`, (b * h) / 2, 'cm²', moitie(b * h), `Aire = base × hauteur ÷ 2 = ${b} × ${h} ÷ 2 = ${nb((b * h) / 2)} cm².`)
    },
    () => {
      const b = 2 * alea(5, 15), h = alea(6, 25)
      return nombre(G, 4, `Sur le schéma tactique de l'entraîneur, trois joueurs forment un triangle de ${b} m de base et de ${h} m de hauteur. Quelle est l'aire de la zone qu'ils contrôlent ?`, (b * h) / 2, 'm²', moitie(b * h), `Aire = base × hauteur ÷ 2 = ${b} × ${h} ÷ 2 = ${nb((b * h) / 2)} m².`)
    },
    () => {
      const b = 10 * alea(2, 5), h = 10 * alea(6, 12)
      return nombre(G, 4, `Le pennon d'un chevalier est un petit drapeau triangulaire. Celui-ci a une base de ${b} cm et une hauteur de ${h} cm. Quelle est son aire ?`, (b * h) / 2, 'cm²', moitie(b * h), `Aire = base × hauteur ÷ 2 = ${b} × ${h} ÷ 2 = ${nb((b * h) / 2)} cm².`)
    },
  ]
  const moyens = [
    () => {
      const h = alea(2, 7), c = 2 * h
      return nombre(G, 4, `Une voile solaire carrée est formée de 4 triangles identiques. Chaque triangle a pour base un côté du carré, soit ${c} m, et pour hauteur ${h} m. Quelle est l'aire totale de la voile ?`, c * c, 'm²',
        (r) => (egal(r, 4 * c * h) ? 'triangles-aire-moitie' : egal(r, (c * h) / 2) ? 'modele' : undefined),
        `Un triangle : ${c} × ${h} ÷ 2 = ${(c * h) / 2} m². La voile entière : 4 × ${(c * h) / 2} = ${c * c} m². On retrouve bien l'aire du carré : ${c} × ${c} = ${c * c}.`, { indice: 'Calcule l\'aire d\'un seul triangle, puis multiplie.' })
    },
    () => nombre(G, 4, 'À sa construction, chaque face de la grande pyramide de Khéops était un triangle d\'environ 230 m de base et 186 m de hauteur. Quelle était l\'aire d\'une face ?', 21390, 'm²', moitie(42780),
      `Aire = base × hauteur ÷ 2 = 230 × 186 ÷ 2 = 115 × 186 = ${nb(21390)} m². C'est à peu près la surface de trois terrains de football.`),
    () => {
      const b = alea(8, 20), h = alea(3, 9)
      return nombre(G, 4, `Le pignon du hangar (le haut du mur, sous le toit) est un triangle de ${b} m de base et de ${h} m de hauteur. Quelle est son aire ?`, (b * h) / 2, 'm²', moitie(b * h), `Aire = base × hauteur ÷ 2 = ${b} × ${h} ÷ 2 = ${fmt((b * h) / 2)} m².`)
    },
    () => {
      const b = 2 * alea(3, 9), h = alea(4, 12), n = alea(3, 8)
      return nombre(G, 4, `Pour décorer le stade, on coud ${n} fanions triangulaires identiques, de ${b} dm de base et de ${h} dm de hauteur. Quelle surface de tissu faut-il en tout ?`, (n * b * h) / 2, 'dm²',
        (r) => (egal(r, n * b * h) ? 'triangles-aire-moitie' : egal(r, (b * h) / 2) ? 'modele' : undefined),
        `Un fanion : ${b} × ${h} ÷ 2 = ${(b * h) / 2} dm². Les ${n} fanions : ${n} × ${(b * h) / 2} = ${(n * b * h) / 2} dm².`)
    },
  ]
  const fins = [
    () => {
      let b: number, h: number
      do { b = alea(8, 20); h = alea(4, 9) } while ((b * h) % 20 === 0)
      const s = (b * h) / 2, pots = Math.ceil(s / 10)
      return nombre(G, 4, `Le pignon triangulaire du hangar mesure ${b} m de base et ${h} m de hauteur. Un pot de peinture couvre 10 m². Combien de pots faut-il acheter pour le peindre ?`, pots, '',
        (r) => (egal(r, Math.ceil(s / 5)) ? 'triangles-aire-moitie' : egal(r, pots - 1) ? 'modele' : egal(r, s) ? 'consigne' : undefined),
        `Aire du pignon : ${b} × ${h} ÷ 2 = ${fmt(s)} m². ${fmt(s)} ÷ 10 = ${fmt(s / 10)} : ${pots - 1} pot${pots - 1 > 1 ? 's' : ''} ne suffi${pots - 1 > 1 ? 'sen' : ''}t pas, il en faut ${pots}.`, { indice: 'Calcule l\'aire, puis demande-toi combien de fois 10 m² il faut pour la couvrir entièrement.' })
    },
    () => {
      const b = alea(2, 5), hcm = choix([50, 60, 80, 120, 150])
      const v = (b * hcm) / 200
      return nombre(G, 4, `Une voile triangulaire a une base de ${b} m et une hauteur de ${hcm} cm. Quelle est son aire, en mètres carrés ?`, v, 'm²',
        (r) => (egal(r, (b * hcm) / 2) || egal(r, (b * hcm) / 20) ? 'unite' : egal(r, 2 * v) ? 'triangles-aire-moitie' : undefined),
        `On met d'abord les deux longueurs dans la même unité : ${hcm} cm = ${fmt(hcm / 100)} m. Aire = ${b} × ${fmt(hcm / 100)} ÷ 2 = ${fmt(v)} m².`, { indice: 'La base est en mètres, la hauteur en centimètres : convertis avant de calculer.' })
    },
    () => {
      let b1: number, h1: number, b2: number, h2: number
      do { b1 = alea(5, 12); h1 = alea(4, 10); b2 = alea(5, 12); h2 = alea(4, 10) } while (b1 * h1 === b2 * h2 || b1 === b2 || h1 === h2)
      const s1 = (b1 * h1) / 2, s2 = (b2 * h2) / 2
      return nombre(G, 4, `Deux voiles triangulaires : la première a ${b1} m de base et ${h1} m de hauteur, la seconde ${b2} m de base et ${h2} m de hauteur. De combien de mètres carrés la plus grande dépasse-t-elle l'autre ?`, Math.abs(s1 - s2), 'm²',
        moitie(Math.abs(b1 * h1 - b2 * h2)),
        `Première voile : ${b1} × ${h1} ÷ 2 = ${fmt(s1)} m². Seconde voile : ${b2} × ${h2} ÷ 2 = ${fmt(s2)} m². Écart : ${fmt(Math.max(s1, s2))} − ${fmt(Math.min(s1, s2))} = ${fmt(Math.abs(s1 - s2))} m².`)
    },
  ]
  return choix(niv <= 1 ? simples : niv === 2 ? moyens : fins)()
}

// ───────────────────────── Tracés dans un triangle : hauteur, médiane, médiatrice ─────────────────────────

type Trace = 'hauteur' | 'mediane' | 'mediatrice' | 'double' | 'hauteur-ext' | 'hauteur-cote'

/** Le triangle (sommet du haut : noms[0]) avec un tracé orange. « theta » : l'angle, en degrés, que la médiane fait avec le côté. */
function figTrace(cas: Trace, noms: string[], rotation: number): { figure: Figure; theta: number } {
  let theta = 90
  let A: Pt, B = pt(0, 0), C = pt(10, 0), F = pt(5, 0)
  const xa = choix([2.2, 2.8, 3.3, 6.7, 7.2, 7.8])
  if (cas === 'hauteur') { A = pt(xa, alea(50, 66) / 10); F = pt(xa, 0) }
  else if (cas === 'mediane') { theta = choix([55, 60, 65, 70, 110, 115, 120, 125]); A = pt(5 + 6.4 * Math.cos(theta * RAD), 6.4 * Math.sin(theta * RAD)) }
  else if (cas === 'mediatrice') A = pt(xa, alea(50, 66) / 10)
  else if (cas === 'double') A = pt(5, alea(52, 68) / 10)
  else if (cas === 'hauteur-ext') { C = pt(6.5, 0); A = pt(-3.2, 5.6); F = pt(-3.2, 0) }
  else { C = pt(9, 0); A = pt(0, 6); F = pt(0, 0) }
  const loin = A[0] < 5 ? C : B
  const miroir = pile()
  const [a, b, c, f, l, haut, bas] = poser([A, B, C, F, cas === 'hauteur-ext' ? B : loin, pt(5, 5.2), pt(5, -1.4)], rotation, miroir)
  const g = centre([a, b, c])
  const moities = [seg(b, f, { codage: 1 }), seg(f, c, { codage: 1 })]
  const trace: Calque[] =
    cas === 'hauteur' ? [seg(a, f, { couleur: 'orange', epais: true }), droit(f, a, l, 'orange')]
    : cas === 'mediane' ? [...moities, seg(a, f, { couleur: 'orange', epais: true }), arc(f, theta < 90 ? c : b, a, deg(Math.min(theta, 180 - theta)), Math.min(theta, 180 - theta), 'orange')]
    : cas === 'mediatrice' ? [...moities, { t: 'droite', a: bas, b: haut, couleur: 'orange' }, droit(f, haut, l, 'orange')]
    : cas === 'double' ? [...moities, seg(a, f, { couleur: 'orange', epais: true }), droit(f, a, c, 'orange')]
    : cas === 'hauteur-ext' ? [seg(f, b, { tirets: true, couleur: 'gris' }), seg(a, f, { couleur: 'orange', epais: true }), droit(f, a, l, 'orange')]
    : [seg(a, b, { couleur: 'orange', epais: true }), droit(b, a, c)]
  const figure = cadrer(cas === 'mediatrice' ? [a, b, c, haut, bas] : [a, b, c, f], [
    { t: 'polygone', pts: [a, b, c] }, ...trace,
    nomP(a, noms[0], coteDe(a, g)), nomP(b, noms[1], coteDe(b, g)), nomP(c, noms[2], coteDe(c, g)),
  ])
  return { figure, theta: Math.min(theta, 180 - theta) }
}

const rotationTrace = (niv: number) => (niv <= 1 ? 0 : choix([0, 180, 90, -90, 30, -30, 150]))

const estHauteur: Generateur = (niv) => {
  const noms = trio()
  const [A, B, C] = noms
  const n = noms.join('')
  const cas: Trace = niv >= 3 ? choix(['hauteur-ext', 'hauteur-ext', 'hauteur-cote', 'mediane', 'mediatrice']) : choix(['hauteur', 'mediane', 'mediatrice'])
  const f = figTrace(cas, noms, cas === 'hauteur-ext' ? choix([0, 0, 180]) : rotationTrace(niv))
  const C3 = ['Oui, c\'est une hauteur', 'Non : il n\'est pas perpendiculaire au côté opposé', 'Non : il ne passe par aucun sommet']
  const bonne = cas === 'mediane' ? C3[1] : cas === 'mediatrice' ? C3[2] : C3[0]
  const explication =
    cas === 'hauteur' ? `Le tracé orange part du sommet ${A} et il est perpendiculaire au côté opposé [${B}${C}] (le petit carré) : c'est la hauteur issue de ${A}.`
    : cas === 'mediane' ? `Le tracé orange part bien du sommet ${A}, mais il fait un angle de ${f.theta}° avec le côté [${B}${C}], pas un angle droit : ce n'est pas une hauteur. Il arrive au milieu du côté : c'est une médiane.`
    : cas === 'mediatrice' ? `Le tracé orange est bien perpendiculaire à [${B}${C}], mais il ne passe par aucun sommet du triangle : ce n'est pas une hauteur. Perpendiculaire à un côté en son milieu, c'est une médiatrice.`
    : cas === 'hauteur-ext' ? `Le tracé orange part du sommet ${A} et il est perpendiculaire à la droite (${B}${C}) : c'est bien la hauteur issue de ${A}. Quand un angle du triangle est obtus, cette hauteur tombe à l'extérieur, sur le prolongement du côté.`
    : `Le côté [${A}${B}] passe par le sommet ${A} et il est perpendiculaire au côté opposé [${B}${C}] : c'est la hauteur issue de ${A}. Dans un triangle rectangle, les deux côtés de l'angle droit sont des hauteurs.`
  const consigne = cas === 'hauteur-cote' ? `Le triangle ${n} est rectangle en ${B}. Le côté orange [${A}${B}] est-il une hauteur de ce triangle ?` : `Le tracé orange est-il une hauteur du triangle ${n} ?`
  return unChoix('est-hauteur', 5, consigne, C3, bonne, 'triangles-hauteur', explication,
    { figure: f.figure, indice: 'Une hauteur remplit deux conditions : elle passe par un sommet, et elle est perpendiculaire au côté opposé.' })
}

const natureDroite: Generateur = (niv) => {
  const noms = trio()
  const [A, B, C] = noms
  const cas: Trace = niv >= 3 ? choix(['hauteur', 'mediane', 'mediatrice', 'double', 'double', 'hauteur-ext']) : choix(['hauteur', 'mediane', 'mediatrice'])
  const f = figTrace(cas, noms, cas === 'hauteur-ext' ? 0 : rotationTrace(niv))
  const C4 = ['Une hauteur', 'Une médiane', 'Une médiatrice', 'Une hauteur et une médiane à la fois']
  const bonne = cas === 'mediane' ? C4[1] : cas === 'mediatrice' ? C4[2] : cas === 'double' ? C4[3] : C4[0]
  const explication =
    cas === 'hauteur' ? `Il part du sommet ${A} et il est perpendiculaire au côté opposé (le petit carré) : c'est une hauteur. Rien n'indique qu'il arrive au milieu du côté.`
    : cas === 'mediane' ? `Il part du sommet ${A} et arrive au milieu du côté opposé (les petits traits codent deux longueurs égales) : c'est une médiane. L'angle de ${f.theta}° montre qu'il n'est pas perpendiculaire au côté.`
    : cas === 'mediatrice' ? `Il coupe le côté [${B}${C}] en son milieu et à angle droit, sans passer par le sommet ${A} : c'est la médiatrice de [${B}${C}].`
    : cas === 'double' ? `Il part du sommet ${A}, arrive au milieu du côté opposé (petits traits) et il est perpendiculaire à ce côté (petit carré) : c'est à la fois une médiane et une hauteur. Cela n'arrive que si ${A}${B} = ${A}${C}, c'est-à-dire dans un triangle isocèle en ${A}.`
    : `Il part du sommet ${A} et il est perpendiculaire à la droite (${B}${C}) : c'est une hauteur. Elle tombe à l'extérieur du triangle parce que l'angle de sommet ${B} est obtus.`
  return unChoix('nature-droite', 7, `Dans le triangle ${noms.join('')}, que représente le tracé orange ?${niv >= 3 ? ' Choisis la réponse la plus précise.' : ''}`, niv >= 3 ? C4 : C4.slice(0, 3), bonne, 'triangles-droites', explication,
    { figure: f.figure, indice: 'Pose-toi deux questions : passe-t-il par un sommet ? Que dit le codage à l\'endroit où il touche le côté : angle droit, milieu, ou les deux ?' })
}

// ───────────────────────── Objectif 5 : les hauteurs ─────────────────────────

/** Vérifie un point cliqué : « pieges » associe une étiquette d'erreur à certains mauvais points. */
function verifierPoint(juste: (p: Pt) => boolean, pieges: [Pt, string][], err: string) {
  return (rep: string): Verdict => {
    const r = lireCouple(rep)
    if (r && juste(r)) return { ok: true }
    const p = r && pieges.find(([q]) => egal(q[0], r[0]) && egal(q[1], r[1]))
    return { ok: false, err: p ? p[1] : err }
  }
}
const memePoint = (a: Pt) => (p: Pt) => egal(a[0], p[0]) && egal(a[1], p[1])
const entier = (p: Pt) => Number.isInteger(p[0]) && Number.isInteger(p[1])

function figGrille(ps: Pt[], noms: string[], extra: ElementGeo[] = []): Figure {
  const g = centre(ps)
  return quadrillage([...extra, { t: 'polygone', pts: ps, couleur: 'cyan' }, ...ps.map((p, i) => nomP(p, noms[i], coteDe(p, g), 'cyan'))])
}

const hauteurPied: Generateur = (niv) => {
  const noms = trio()
  const [A, B, C] = noms
  let a: Pt, b: Pt, c: Pt, h: Pt, sens: string
  if (niv <= 1 || (niv === 2 && alea(1, 3) === 1)) {
    const haut = niv === 2
    const yb = haut ? 7 : 1
    let xa: number
    b = pt(alea(1, 3), yb); c = pt(alea(8, 11), yb)
    do { xa = alea(b[0] + 1, c[0] - 1) } while (2 * xa === b[0] + c[0])
    a = pt(xa, haut ? alea(1, 3) : alea(5, 7)); h = pt(xa, yb)
    sens = `(${B}${C}) suit une ligne horizontale du quadrillage : la hauteur part de ${A} et ${haut ? 'monte' : 'descend'} tout droit, le long d'une ligne verticale.`
  } else if (niv === 2) {
    const xb = choix([1, 11])
    let ya: number
    b = pt(xb, alea(1, 2)); c = pt(xb, alea(6, 7))
    do { ya = alea(b[1] + 1, c[1] - 1) } while (2 * ya === b[1] + c[1])
    a = pt(xb === 1 ? alea(7, 10) : alea(2, 5), ya); h = pt(xb, ya)
    sens = `(${B}${C}) suit une ligne verticale du quadrillage : la hauteur part de ${A} et file tout droit vers le côté, le long d'une ligne horizontale.`
  } else {
    const gauche = pile()
    b = pt(gauche ? alea(4, 5) : alea(7, 8), 1); c = pt(gauche ? alea(9, 11) : alea(1, 3), 1)
    a = pt(gauche ? alea(1, 2) : alea(10, 11), alea(5, 7)); h = pt(a[0], 1)
    sens = `(${B}${C}) suit une ligne horizontale du quadrillage : la hauteur descend tout droit depuis ${A}. Elle tombe à l'extérieur du triangle, sur le prolongement du côté [${B}${C}], parce que l'angle de sommet ${B} est obtus.`
  }
  const m = milieu(b, c)
  const figure = figGrille([a, b, c], noms, niv >= 3 ? [{ t: 'droite', a: b, b: c, couleur: 'gris', tirets: true }] : [])
  return {
    gen: 'hauteur-pied', obj: O(5), kind: 'point', figure,
    consigne: `Clique sur le pied de la hauteur issue de ${A} : le point où elle coupe ${niv >= 3 ? `la droite (${B}${C})` : `le côté [${B}${C}]`}.`,
    attendu: `Le point de (${B}${C}) placé en face de ${A}, à angle droit`, solution: `${h[0]};${h[1]}`,
    verifier: verifierPoint(memePoint(h), [[m, 'triangles-droites'], [b, 'triangles-hauteur'], [c, 'triangles-hauteur']], 'triangles-hauteur'),
    explication: `La hauteur issue de ${A} est perpendiculaire à (${B}${C}). Ici, ${sens}`,
    indice: 'La hauteur fait un angle droit avec le côté : sers-toi des lignes du quadrillage.',
  }
}

// ───────────────────────── Objectif 6 : les hauteurs sont concourantes ─────────────────────────

/** Triangles posés sur le quadrillage dont les hauteurs se coupent en un nœud : [abscisse de B, abscisse de C, A]. La base est sur la ligne y = 1. */
const ORTHO: [number, number, Pt][] = []
for (let bx = 1; bx <= 2; bx++) for (let cx = 8; cx <= 11; cx++) for (let ax = bx + 2; ax <= cx - 2; ax++) for (let ay = 5; ay <= 7; ay++) {
  const hy = 1 + ((ax - bx) * (cx - ax)) / (ay - 1)
  if (Number.isInteger(hy) && hy >= 2 && hy <= ay - 2) ORTHO.push([bx, cx, [ax, ay]])
}

const concourantes: Generateur = (niv) => {
  const G = 'concourantes', E = 'triangles-concours'
  const noms = trio()
  const [A, B, C] = noms
  const n = noms.join('')
  if (niv <= 1) {
    const [bx, cx, a] = choix(ORTHO)
    const b = pt(bx, 1), c = pt(cx, 1)
    const h = pt(a[0], 1 + ((a[0] - bx) * (cx - a[0])) / (a[1] - 1))
    const pa = pt(a[0], 1), pb = pied(b, a, c)
    const figure = figGrille([a, b, c], noms, [
      seg(a, pa, { tirets: true, couleur: 'orange' }), droit(pa, a, c, 'orange'),
      seg(b, pb, { tirets: true, couleur: 'orange' }), droit(pb, b, a, 'orange'),
    ])
    const aligne = (p: Pt) => !memePoint(c)(p) && egal((p[0] - c[0]) * (h[1] - c[1]), (p[1] - c[1]) * (h[0] - c[0]))
    return {
      gen: G, obj: O(6), kind: 'point', figure,
      consigne: `Les hauteurs issues de ${A} et de ${B} sont tracées en pointillés. La troisième hauteur part de ${C}. Sans la tracer, tu connais déjà un autre de ses points : clique dessus.`,
      attendu: 'Le point où les deux hauteurs déjà tracées se coupent', solution: `${h[0]};${h[1]}`,
      verifier: verifierPoint(aligne, [], E),
      explication: `Les trois hauteurs d'un triangle sont concourantes : elles passent par un même point. La hauteur issue de ${C} passe donc, elle aussi, par le point où les deux premières se coupent.`,
      indice: 'Les trois hauteurs d\'un triangle ont un point commun.',
    }
  }
  const qcms = [
    { c: 'Que veut dire « les trois hauteurs d\'un triangle sont concourantes » ?', bon: 'Elles passent toutes les trois par un même point.', faux: ['Elles sont parallèles entre elles.', 'Elles ont toutes les trois la même longueur.'],
      e: 'Des droites concourantes sont des droites qui passent par un même point. C\'est toujours le cas des trois hauteurs d\'un triangle.' },
    { c: 'Un cadet trace avec soin les trois hauteurs d\'un triangle. Elles dessinent un minuscule triangle au lieu de se couper en un seul point. Que peut-il en conclure ?', bon: 'Son tracé manque de précision : les trois hauteurs passent toujours par un même point.', faux: ['C\'est normal : cela arrive pour certains triangles.', 'Ce triangle n\'a que deux hauteurs.'],
      e: 'Les trois hauteurs d\'un triangle sont toujours concourantes. Si le dessin montre un petit triangle, c\'est qu\'une équerre a glissé : la troisième hauteur sert justement à contrôler le tracé.' },
  ]
  if (niv === 2 && alea(1, 3) === 1) {
    const q = choix(qcms)
    return unChoix(G, 6, q.c, melange([q.bon, ...q.faux]), q.bon, E, q.e)
  }
  if (niv === 2 && alea(1, 4) === 1)
    return nombre(G, 6, `Tu cherches le point de concours des trois hauteurs du triangle ${n}. Combien de hauteurs suffit-il de tracer pour le trouver ?`, 2, '', () => E,
      'Deux hauteurs suffisent : elles se coupent en un point, et la troisième passe forcément par ce point puisque les trois hauteurs sont concourantes.')
  if (niv >= 3 && alea(1, 3) === 1) {
    const bon = `Au sommet ${A}`
    const ps = poser([pt(0, 0), pt(8, 0), pt(0, 5.5)], choix([0, 90, 180, -90]), pile())
    const g = centre(ps)
    const figure = cadrer(ps, [{ t: 'polygone', pts: ps }, droit(ps[0], ps[1], ps[2]), ...ps.map((p, i) => nomP(p, noms[i], coteDe(p, g)))])
    return unChoix(G, 6, `Le triangle ${n} est rectangle en ${A}. Où ses trois hauteurs se coupent-elles ?`, melange([bon, `Au milieu du côté [${B}${C}]`, 'À l\'intérieur du triangle']), bon, E,
      `Le côté [${A}${B}] est perpendiculaire à (${A}${C}) : c'est la hauteur issue de ${B}. De même, [${A}${C}] est la hauteur issue de ${C}. Ces deux hauteurs se coupent en ${A}, et la troisième part de ${A} : le point de concours est le sommet de l'angle droit.`,
      { figure, indice: 'Dans un triangle rectangle, deux des hauteurs sont déjà tracées : ce sont deux côtés.' })
  }
  // Deux hauteurs tracées se coupent en H ; la droite qui passe par le troisième sommet et par H est la troisième hauteur.
  let al: number, be: number
  do { al = alea(50, 66); be = alea(50, 66) } while (Math.abs(al - be) < 4)
  const [a, b, c] = triangleAngles(al, be)
  const pa = pied(a, b, c), pb = pied(b, a, c), k = pied(c, a, b)
  const h = croisement(a, pa, b, pb)
  const complement = niv >= 3
  const figure = cadrer([a, b, c], [
    { t: 'polygone', pts: [a, b, c] },
    seg(a, pa, { tirets: true, couleur: 'orange' }), droit(pa, a, c, 'orange'),
    seg(b, pb, { tirets: true, couleur: 'orange' }), droit(pb, b, a, 'orange'),
    seg(c, k, { couleur: 'vert' }),
    ...(complement ? [arc(b, a, c, '', be), longueur(b, k, deg(be), c, true, 'cyan', 0.2), arc(c, k, b, '?', 90 - be, 'orange', { rayon: 60 })] : [arc(k, a, c, '?', 90, 'orange', { rayon: 22 })]),
    nomP(a, A, 'so'), nomP(b, B, 'se'), nomP(c, C, 'n'), nomP(k, 'K', 's', 'vert'),
    nomP(h, 'H', coteLibre(h, [a, pa, b, pb, c, k]), 'orange'),
  ])
  const debut = `Dans le triangle ${n}, les hauteurs issues de ${A} et de ${B} se coupent en H. La droite (${C}H) coupe le côté [${A}${B}] en K.`
  if (!complement)
    return nombre(G, 6, `${debut} Combien mesure l'angle marqué « ? » ?`, 90, '°', () => E,
      `Les trois hauteurs d'un triangle sont concourantes. La droite (${C}H) passe par le sommet ${C} et par le point de concours H : c'est la troisième hauteur. Elle est donc perpendiculaire à (${A}${B}) : l'angle mesure 90°.`,
      { figure, indice: `Que sait-on de la droite qui passe par ${C} et par le point où deux hauteurs se coupent ?` })
  return nombre(G, 6, `${debut} L'angle de sommet ${B} du triangle mesure ${be}°. Combien mesure l'angle marqué « ? » ?`, 90 - be, '°',
    (r) => (egal(r, 180 - be) ? 'triangles-angle-inacheve' : egal(r, 90) || egal(r, be) ? E : undefined),
    `Les trois hauteurs sont concourantes : la droite (${C}H) est la troisième hauteur, elle est perpendiculaire à (${A}${B}). Le triangle ${C}K${B} est donc rectangle en K : ses deux autres angles font 90° à eux deux. L'angle cherché mesure 90° − ${be}° = ${90 - be}°.`,
    { figure, indice: `La droite (${C}H) est la troisième hauteur : que peux-tu dire du triangle ${C}K${B} ?` })
}

// ───────────────────────── Objectif 7 : les médianes ─────────────────────────

const medianePied: Generateur = (niv) => {
  const noms = niv >= 3 ? melange(trio()) : trio()
  const [A, B, C] = noms
  let ps: Pt[]
  if (niv <= 1) {
    const xb = alea(1, 3), demi = alea(2, 4)
    let xa: number
    do { xa = alea(1, 11) } while (xa === xb + demi)
    ps = [pt(xa, alea(5, 7)), pt(xb, 1), pt(xb + 2 * demi, 1)]
  } else {
    // Trois nœuds du quadrillage : le côté opposé au premier sommet a un milieu sur un nœud.
    const double = (p: Pt[]) => Math.abs((p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1]))
    do {
      const b = pt(alea(1, 11), alea(1, 7))
      const c = pt(b[0] + 2 * alea(-4, 4), b[1] + 2 * alea(-3, 3))
      ps = [pt(alea(1, 11), alea(1, 7)), b, c]
    } while (ps[2][0] < 1 || ps[2][0] > 11 || ps[2][1] < 1 || ps[2][1] > 7 || ps[1][0] === ps[2][0] || ps[1][1] === ps[2][1] || dist(ps[1], ps[2]) < 4.4 || double(ps) < 20 || [0, 1, 2].some((i) => dist(ps[i], ps[(i + 1) % 3]) < 2.9))
  }
  const [a, b, c] = B < C ? ps : [ps[0], ps[2], ps[1]]
  const [P, Q] = [B, C].sort()
  const m = milieu(b, c), h = pied(a, b, c)
  const dx = Math.abs(c[0] - b[0]), dy = Math.abs(c[1] - b[1])
  const chemin = dy === 0 ? `De ${P} à ${Q}, on compte ${dx} carreaux : le milieu est à ${dx / 2} carreau${dx / 2 > 1 ? 'x' : ''} de chacun.`
    : `Pour aller de ${P} à ${Q}, on se déplace de ${dx} carreau${dx > 1 ? 'x' : ''} en largeur et de ${dy} en hauteur : le milieu est à mi-chemin, soit ${dx / 2} en largeur et ${dy / 2} en hauteur.`
  return {
    gen: 'mediane-pied', obj: O(7), kind: 'point', figure: figGrille(ps, noms),
    consigne: niv >= 3 ? `Clique sur le point où la médiane issue de ${A} coupe le côté opposé.` : `Clique sur le point où la médiane issue de ${A} coupe le côté [${P}${Q}].`,
    attendu: `Le milieu du côté [${P}${Q}]`, solution: `${m[0]};${m[1]}`,
    verifier: verifierPoint(memePoint(m), entier(h) && !memePoint(m)(h) ? [[h, 'triangles-droites']] : [], 'triangles-milieu'),
    explication: `Une médiane joint un sommet au milieu du côté opposé. Le côté opposé à ${A} est [${P}${Q}]. ${chemin}`,
    indice: 'Une médiane arrive au milieu du côté opposé : compte les carreaux.',
  }
}

/** Le triangle ABC et sa médiane [AM]. Options : hauteur [AH] en pointillés, point N milieu de [AM], moitiés coloriées. */
export function figMediane(ps: Pt[], noms: string[], o: { labels?: Calque[]; hauteur?: boolean; n?: boolean; couleurs?: boolean; codageCotes?: boolean; angleDroit?: boolean; angleM?: string } = {}): Figure {
  const [a, b, c] = ps
  const m = milieu(b, c), h = pied(a, b, c), nn = milieu(a, m)
  const g = centre(ps)
  const dehors = pt(2 * m[0] - a[0], 2 * m[1] - a[1])
  return cadrer(o.hauteur ? [a, b, c, h] : ps, [
    ...(o.couleurs ? [{ t: 'polygone', pts: [a, b, m], rempli: true, couleur: 'cyan' } as ElementGeo, { t: 'polygone', pts: [a, m, c], rempli: true, couleur: 'rose' } as ElementGeo] : []),
    ...(o.n ? [{ t: 'polygone', pts: [a, b, nn], rempli: true, couleur: 'jaune' } as ElementGeo] : []),
    { t: 'polygone', pts: ps },
    seg(b, m, { codage: 1 }), seg(m, c, { codage: 1 }),
    ...(o.codageCotes ? [seg(a, b, { codage: 2 }), seg(a, c, { codage: 2 })] : []),
    seg(a, m, { couleur: 'orange' }),
    ...(o.hauteur ? [seg(a, h, { tirets: true, couleur: 'vert' }), droit(h, a, dist(h, b) > dist(h, c) ? b : c, 'vert'), nomP(h, 'H', coteDe(h, a), 'vert')] : []),
    ...(o.angleDroit ? [droit(m, a, c, 'orange')] : []),
    ...(o.angleM ? [arc(m, a, b, o.angleM, 90, 'orange', { rayon: 22 })] : []),
    ...(o.n ? [seg(b, nn, { couleur: 'vert' }), seg(a, nn, { codage: 2, couleur: 'orange' }), seg(nn, m, { codage: 2, couleur: 'orange' }), nomP(nn, 'N', coteLibre(nn, [a, m, b]), 'vert')] : []),
    ...(o.labels ?? []),
    nomP(a, noms[0], coteDe(a, g)), nomP(b, noms[1], coteDe(b, g)), nomP(c, noms[2], coteDe(c, g)),
    nomP(m, 'M', coteDe(dehors, m), 'orange'),
  ])
}

/** Un triangle « quelconque » : base de longueur 10, sommet nettement décalé par rapport au milieu. */
const quelconque = (rotation = 0): Pt[] => poser([pt(choix([2.4, 3, 3.5, 6.5, 7, 7.6]), alea(52, 66) / 10), pt(0, 0), pt(10, 0)], rotation)

const medianeCalcul: Generateur = (niv) => {
  const G = 'mediane-calcul'
  const noms = trio()
  const [A, B, C] = noms
  const n = noms.join('')
  const cm = (v: number) => `${fmt(v)} cm`
  const debut = `Dans le triangle ${n}, [${A}M] est la médiane issue de ${A}.`
  const forme = niv <= 1 ? choix(['moitie', 'double']) : niv === 2 ? choix(['moitie', 'double', 'perimetre']) : choix(['perimetre', 'perimetre', 'inverse'])
  if (forme === 'moitie' || forme === 'double') {
    const x = niv <= 1 ? 2 * alea(2, 9) : alea(5, 23)
    const ps = quelconque(niv <= 1 ? 0 : choix([0, 180, 20, -20]))
    const m = milieu(ps[1], ps[2])
    if (forme === 'moitie')
      return nombre(G, 7, `${debut} ${B}${C} = ${cm(x)}. Combien mesure ${B}M ?`, x / 2, 'cm', (r) => (egal(r, x) || egal(r, 2 * x) ? 'triangles-milieu' : undefined),
        `La médiane issue de ${A} arrive au milieu du côté opposé : M est le milieu de [${B}${C}]. Donc ${B}M = ${fmt(x)} ÷ 2 = ${cm(x / 2)}.`,
        { figure: figMediane(ps, noms, { labels: [longueur(ps[1], m, '?', ps[0], true)] }) })
    return nombre(G, 7, `${debut} ${B}M = ${cm(x / 2)}. Combien mesure ${B}${C} ?`, x, 'cm', (r) => (egal(r, x / 2) || egal(r, x / 4) ? 'triangles-milieu' : undefined),
      `La médiane issue de ${A} arrive au milieu du côté opposé : M est le milieu de [${B}${C}], donc M${C} = ${B}M. ${B}${C} = 2 × ${fmt(x / 2)} = ${cm(x)}.`,
      { figure: figMediane(ps, noms, { labels: [longueur(ps[1], m, cm(x / 2), ps[0], true)] }) })
  }
  if (forme === 'perimetre') {
    // Figure à l'échelle : la hauteur h tombe en H, avec BH = p et HM = d ; AB et AM sont alors des nombres simples.
    const h = choix([6, 12, 12, 24, 24])
    let p: number, ab: number, d: number, am: number
    do { [p, ab] = choix(COTES_EXACTS[h]); [d, am] = choix(COTES_EXACTS[h]) } while (p === d || 2 * (p + d) > 2.6 * h)
    const bm = p + d
    const ps = poser([pt(p, h), pt(0, 0), pt(2 * bm, 0)], 0, pile())
    const m = milieu(ps[1], ps[2])
    const v = ab + am + bm
    return nombre(G, 7, `${debut} ${A}${B} = ${cm(ab)}, ${A}M = ${cm(am)} et ${B}${C} = ${cm(2 * bm)}. Quel est le périmètre du triangle ${A}${B}M ?`, v, 'cm',
      (r) => (egal(r, ab + am + 2 * bm) ? 'triangles-milieu' : egal(r, ab + am) ? 'modele' : undefined),
      `M est le milieu de [${B}${C}] : ${B}M = ${fmt(2 * bm)} ÷ 2 = ${cm(bm)}. Périmètre du triangle ${A}${B}M : ${fmt(ab)} + ${fmt(am)} + ${fmt(bm)} = ${cm(v)}.`,
      { figure: figMediane(ps, noms, { labels: [longueur(ps[0], ps[1], cm(ab), ps[2], true), longueurLibre(ps[0], m, cm(am), [[ps[0], ps[1]], [ps[0], ps[2]], [ps[1], ps[2]]], 'orange', 0.45)] }), indice: `Le troisième côté du triangle ${A}${B}M est [${B}M], pas [${B}${C}].` })
  }
  let ab: number, ac: number, bc: number
  do { ab = alea(4, 12); ac = alea(4, 12); bc = alea(4, 15) } while (ab === ac || bc >= ab + ac - 1 || bc <= Math.abs(ab - ac) + 1)
  const p = ab + ac + bc
  return nombre(G, 7, `Le triangle ${n} a un périmètre de ${p} cm. ${A}${B} = ${ab} cm et ${A}${C} = ${ac} cm. [${A}M] est la médiane issue de ${A}. Combien mesure ${B}M ?`, bc / 2, 'cm',
    (r) => (egal(r, bc) ? 'triangles-milieu' : egal(r, p / 2) ? 'modele' : undefined),
    `On trouve d'abord le troisième côté : ${B}${C} = ${p} − ${ab} − ${ac} = ${bc} cm. M est le milieu de [${B}${C}] : ${B}M = ${bc} ÷ 2 = ${cm(bc / 2)}.`,
    { figure: figMediane(quelconque(), noms), indice: `Il te faut d'abord la longueur du côté [${B}${C}].` })
}

// ───────────────────────── Objectif 8 : la médiane partage l'aire en deux ─────────────────────────

const medianeAire: Generateur = (niv) => {
  const G = 'mediane-aire', E = 'triangles-mediane-moitie'
  const noms = trio()
  const [A, B, C] = noms
  const n = noms.join('')
  const debut = `Dans le triangle ${n}, [${A}M] est la médiane issue de ${A}.`
  const forme = niv <= 1 ? choix(['moitie', 'double']) : niv === 2 ? choix(['egal', 'base', 'base', 'double']) : choix(['quart', 'quart', 'voile', 'base'])
  const fig = () => figMediane(quelconque(niv <= 1 ? 0 : choix([0, 180, 20, -20])), noms, { couleurs: true })
  if (forme === 'moitie') {
    const s = 2 * alea(6, 45)
    return nombre(G, 8, `${debut} L'aire du triangle ${n} est ${s} cm². Quelle est l'aire du triangle ${A}${B}M ?`, s / 2, 'cm²', (r) => (egal(r, s) || egal(r, 2 * s) ? E : undefined),
      `Une médiane partage un triangle en deux triangles de même aire. Chacun a pour aire la moitié de celle de ${n} : ${s} ÷ 2 = ${s / 2} cm².`, { figure: fig() })
  }
  if (forme === 'double') {
    const s = niv <= 1 ? alea(6, 40) : alea(25, 190) / 2
    return nombre(G, 8, `${debut} L'aire du triangle ${A}M${C} est ${fmt(s)} cm². Quelle est l'aire du triangle ${n} ?`, 2 * s, 'cm²', (r) => (egal(r, s) || egal(r, s / 2) ? E : undefined),
      `La médiane partage ${n} en deux triangles de même aire : ${A}${B}M a lui aussi une aire de ${fmt(s)} cm². Aire de ${n} : 2 × ${fmt(s)} = ${fmt(2 * s)} cm².`, { figure: fig() })
  }
  if (forme === 'egal') {
    const s = alea(25, 190) / 2
    return nombre(G, 8, `${debut} L'aire du triangle ${A}${B}M est ${fmt(s)} cm². Quelle est l'aire du triangle ${A}M${C} ?`, s, 'cm²', (r) => (egal(r, 2 * s) || egal(r, s / 2) ? E : undefined),
      `Les triangles ${A}${B}M et ${A}M${C} ont des bases de même longueur (${B}M = M${C}) et la même hauteur, celle qui part de ${A}. Ils ont donc la même aire : ${fmt(s)} cm². Ils n'ont pourtant pas la même forme.`, { figure: fig() })
  }
  if (forme === 'base') {
    const demi = alea(3, 8), h = alea(3, 10), b = 2 * demi
    let p: number
    do { p = alea(1, b - 1) } while (Math.abs(p - demi) < Math.max(2, b * 0.22))
    const ps = poser([pt(p, h), pt(0, 0), pt(b, 0)], 0, pile())
    const hp = pied(ps[0], ps[1], ps[2])
    const v = (demi * h) / 2
    return nombre(G, 8, `${debut} ${B}${C} = ${b} cm et la hauteur [${A}H] mesure ${h} cm. Quelle est l'aire du triangle ${A}${B}M ?`, v, 'cm²',
      (r) => (egal(r, (b * h) / 2) ? E : egal(r, demi * h) ? 'triangles-aire-moitie' : undefined),
      `M est le milieu de [${B}${C}] : ${B}M = ${b} ÷ 2 = ${demi} cm. Le triangle ${A}${B}M a pour base [${B}M] et pour hauteur [${A}H] : son aire est ${demi} × ${h} ÷ 2 = ${fmt(v)} cm². C'est bien la moitié de l'aire de ${n} : ${b} × ${h} ÷ 2 = ${fmt(2 * v)} cm².`,
      { figure: figMediane(ps, noms, { hauteur: true, couleurs: true, labels: [longueurLibre(ps[0], hp, `${h} cm`, [[ps[0], ps[1]], [ps[0], ps[2]], [ps[0], milieu(ps[1], ps[2])]], 'vert', 0.55)] }), indice: `La hauteur [${A}H] sert aussi au petit triangle ${A}${B}M : quelle est sa base ?` })
  }
  if (forme === 'quart') {
    const s = 4 * alea(5, 30)
    return nombre(G, 8, `${debut} N est le milieu de [${A}M]. L'aire du triangle ${n} est ${s} cm². Quelle est l'aire du triangle jaune ${A}${B}N ?`, s / 4, 'cm²', (r) => (egal(r, s / 2) ? E : egal(r, s / 3) ? 'modele' : undefined),
      `[${A}M] est une médiane de ${n} : le triangle ${A}${B}M a pour aire ${s} ÷ 2 = ${s / 2} cm². Dans le triangle ${A}${B}M, N est le milieu de [${A}M] : [${B}N] est une médiane. Elle partage ${A}${B}M en deux triangles de même aire : ${s / 2} ÷ 2 = ${s / 4} cm².`,
      { figure: figMediane(quelconque(), noms, { n: true }), indice: `Dans le triangle ${A}${B}M, que représente le segment [${B}N] ?` })
  }
  const s = 4 * alea(8, 30)
  return nombre(G, 8, `Une voile solaire triangulaire de ${s} m² est coupée en deux le long d'une médiane. L'un des deux morceaux est encore coupé en deux le long d'une de ses médianes. Quelle est l'aire de la plus petite pièce ?`, s / 4, 'm²', (r) => (egal(r, s / 2) ? E : undefined),
    `Chaque médiane partage un triangle en deux triangles de même aire. Première coupe : ${s} ÷ 2 = ${s / 2} m². Seconde coupe : ${s / 2} ÷ 2 = ${s / 4} m².`)
}

const medianePreuve: Generateur = (niv) => {
  const E = 'triangles-demonstration'
  const noms = trio()
  const [A, B, C] = noms
  const n = noms.join('')
  const debut = `Dans le triangle ${n}, [${A}M] est la médiane issue de ${A} et [${A}H] la hauteur issue de ${A}.`
  const figure = figMediane(quelconque(niv >= 3 ? choix([0, 180, 25, -25]) : 0), noms, { hauteur: true, couleurs: true })
  const q = choix(niv <= 1 ? [
    { c: `${debut} Quelle est la hauteur commune aux triangles ${A}${B}M et ${A}M${C} ?`, bon: `[${A}H]`, faux: [`[${A}M]`, `[${B}${C}]`], err: { [`[${A}M]`]: 'triangles-droites' } as Record<string, string>,
      e: `Les deux triangles ont le même sommet ${A} et leurs bases [${B}M] et [M${C}] sont sur la même droite (${B}${C}). Leur hauteur issue de ${A} est donc la même : c'est [${A}H], perpendiculaire à (${B}${C}). [${A}M] est la médiane : elle n'est pas perpendiculaire à (${B}${C}).` },
    { c: `${debut} Pourquoi peut-on affirmer que ${B}M = M${C} ?`, bon: `M est le milieu de [${B}${C}], puisque [${A}M] est une médiane.`, faux: [`Le triangle ${n} est isocèle en ${A}.`, `(${A}M) est perpendiculaire à (${B}${C}).`],
      e: `Par définition, la médiane issue de ${A} joint ${A} au milieu du côté opposé. M est donc le milieu de [${B}${C}] : ${B}M = M${C}. C'est la donnée de départ de la démonstration.` },
  ] : niv === 2 ? [
    { c: `${debut} Pourquoi les triangles ${A}${B}M et ${A}M${C} ont-ils la même aire ?`, bon: `Leurs bases [${B}M] et [M${C}] ont la même longueur, et ils ont la même hauteur [${A}H].`, faux: ['Ils sont superposables.', 'Ils ont le même périmètre.'],
      e: `Aire = base × hauteur ÷ 2. Les bases [${B}M] et [M${C}] sont égales (M est le milieu), et la hauteur [${A}H] est la même pour les deux triangles. Même base, même hauteur : même aire. Ils ne sont pourtant pas superposables.` },
    { c: `${debut} Complète le raisonnement : « Je sais que ${B}M = M${C} et que [${A}H] est la hauteur des deux triangles. Or l'aire d'un triangle vaut base × hauteur ÷ 2. Donc… »`, bon: `l'aire de ${A}${B}M est égale à l'aire de ${A}M${C}.`, faux: [`${A}${B} = ${A}${C}.`, `${A}M = ${A}H.`],
      e: `Aire de ${A}${B}M = ${B}M × ${A}H ÷ 2. Aire de ${A}M${C} = M${C} × ${A}H ÷ 2. Comme ${B}M = M${C}, les deux calculs donnent le même résultat.` },
  ] : [
    { c: `${debut} Les triangles ${A}${B}M et ${A}M${C} sont-ils toujours superposables ?`, bon: 'Non : ils ont la même aire, mais pas forcément la même forme.', faux: ['Oui, toujours.', 'Non, et ils n\'ont pas la même aire non plus.'],
      e: `Les deux triangles ont la même aire (bases égales, même hauteur), mais leurs côtés [${A}${B}] et [${A}${C}] n'ont pas la même longueur en général. Ils ne sont superposables que si le triangle ${n} est isocèle en ${A}.` },
    { c: `${debut} Un cadet affirme : « Les deux triangles ont la même aire parce que la médiane coupe l'angle de sommet ${A} en deux angles égaux. » A-t-il raison ?`, bon: 'Non : la bonne raison, c\'est des bases égales et une hauteur commune.', faux: ['Oui, c\'est la bonne raison.', 'Non : les deux triangles n\'ont pas la même aire.'],
      e: `Une médiane ne partage pas l'angle en deux angles égaux (sauf dans un triangle isocèle). Ce qui prouve l'égalité des aires : ${B}M = M${C}, et la hauteur [${A}H] est commune aux deux triangles.` },
    { c: `${debut} Dans la démonstration, à quoi sert la hauteur [${A}H] ?`, bon: `C'est la hauteur des deux petits triangles à la fois, pour les bases [${B}M] et [M${C}].`, faux: [`Elle prouve que M est le milieu de [${B}${C}].`, 'Elle partage le triangle en deux triangles de même aire.'],
      e: `[${A}H] est perpendiculaire à la droite (${B}${C}), qui porte les deux bases [${B}M] et [M${C}] : c'est donc la hauteur de ${A}${B}M et de ${A}M${C}. C'est la médiane, et non la hauteur, qui partage l'aire en deux.` },
  ])
  return unChoix('mediane-preuve', 8, q.c, melange([q.bon, ...q.faux]), q.bon, E, q.e, { figure }, 'err' in q ? (q.err as Record<string, string>) : undefined)
}

// ───────────────────────── Objectif 9 : les triangles particuliers ─────────────────────────

const particulier: Generateur = (niv) => {
  const G = 'particulier', E = 'triangles-particulier'
  const noms = trio()
  const [A, B, C] = noms
  const n = noms.join('')
  const cm = (v: number) => `${fmt(v)} cm`
  const rot = niv <= 1 ? 0 : choix([0, 0, 180, 90, -90])
  const forme = niv <= 1 ? choix(['moitie', 'moitie', 'droit', 'equi']) : niv === 2 ? choix(['aire', 'aire', 'coche', 'moitie']) : choix(['complement', 'demi-angle', 'coche'])
  /** Triangle isocèle en A (demi-base p, hauteur h), posé sommet en haut puis tourné. */
  const iso = (p: number, h: number) => poser([pt(0, h), pt(-p, 0), pt(p, 0)], rot)
  if (forme === 'moitie' || forme === 'equi') {
    const equi = forme === 'equi'
    const x = equi ? alea(4, 16) : niv <= 1 ? 2 * alea(2, 9) : alea(5, 19)
    const ps = equi ? iso(5, 5 * Math.sqrt(3)) : iso(choix([3, 3.5, 4, 5]), choix([6, 7, 8]))
    const m = milieu(ps[1], ps[2])
    const g = centre(ps)
    const figure = cadrer(ps, [
      { t: 'polygone', pts: ps }, seg(ps[0], ps[1], { codage: 2 }), seg(ps[0], ps[2], { codage: 2 }), ...(equi ? [seg(ps[1], ps[2], { codage: 2 })] : []),
      seg(ps[0], m, { couleur: 'orange' }), droit(m, ps[0], ps[2], 'orange'), longueur(ps[1], m, '?', ps[0], true),
      ...ps.map((p, i) => nomP(p, noms[i], coteDe(p, g))), nomP(m, 'H', coteDe(m, ps[0]), 'orange'),
    ])
    return nombre(G, 9, `Le triangle ${n} est ${equi ? `équilatéral : chaque côté mesure ${cm(x)}` : `isocèle en ${A} et ${B}${C} = ${cm(x)}`}. [${A}H] est la hauteur issue de ${A}. Combien mesure ${B}H ?`, x / 2, 'cm',
      (r) => (egal(r, x) || egal(r, 2 * x) ? E : undefined),
      `Dans un triangle isocèle, la hauteur issue du sommet principal est aussi la médiane : H est le milieu de [${B}${C}]. ${B}H = ${fmt(x)} ÷ 2 = ${cm(x / 2)}.${equi ? ' Un triangle équilatéral est isocèle en chacun de ses sommets : c\'est vrai pour ses trois hauteurs.' : ''}`,
      { figure, indice: `Dans un triangle isocèle, où tombe la hauteur issue du sommet principal ?` })
  }
  if (forme === 'droit') {
    const ps = iso(choix([3, 3.5, 4, 5]), choix([6, 7, 8]))
    return nombre(G, 9, `Le triangle ${n} est isocèle en ${A} et M est le milieu de [${B}${C}]. Combien mesure l'angle marqué « ? » ?`, 90, '°', () => E,
      `[${A}M] est la médiane issue du sommet principal. Dans un triangle isocèle, elle est aussi la hauteur : elle est perpendiculaire à [${B}${C}]. L'angle mesure 90°.`,
      { figure: figMediane(ps, noms, { codageCotes: true, angleM: '?' }), indice: 'Dans un triangle isocèle, la médiane issue du sommet principal est aussi une hauteur.' })
  }
  if (forme === 'aire') {
    const [p, h, c] = choix([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [4.5, 6, 7.5], [2.5, 6, 6.5], [8, 6, 10]] as [number, number, number][])
    const ps = iso(p, h)
    const m = milieu(ps[1], ps[2])
    const v = p * h
    return nombre(G, 9, `Le triangle ${n} est isocèle en ${A} et M est le milieu de [${B}${C}]. ${B}${C} = ${cm(2 * p)}, ${A}M = ${cm(h)} et ${A}${B} = ${cm(c)}. Calcule l'aire du triangle ${n}.`, v, 'cm²',
      (r) => (egal(r, 2 * p * h) ? 'triangles-aire-moitie' : egal(r, p * c) || egal(r, 2 * p * c) ? 'triangles-aire-cote' : egal(r, (p * h) / 2) ? 'triangles-milieu' : undefined),
      `Dans un triangle isocèle, la médiane issue du sommet principal est aussi la hauteur : [${A}M] est perpendiculaire à [${B}${C}]. Aire = ${fmt(2 * p)} × ${fmt(h)} ÷ 2 = ${fmt(v)} cm². Le côté de ${cm(c)} ne sert pas.`,
      { figure: figMediane(ps, noms, { codageCotes: true, labels: [longueur(ps[0], m, cm(h), ps[2], false, 'orange', 0.42), longueur(ps[0], ps[1], cm(c), ps[2], true)] }), indice: `Ici, la médiane [${A}M] est aussi une hauteur : pourquoi ?` })
  }
  if (forme === 'complement' || forme === 'demi-angle') {
    const be = alea(50, 70)
    const s = 180 - 2 * be
    const ps = poser([pt(0, 5 * Math.tan(be * RAD)), pt(-5, 0), pt(5, 0)], rot)
    const m = milieu(ps[1], ps[2])
    const g = centre(ps)
    const figure = cadrer(ps, [
      { t: 'polygone', pts: ps }, seg(ps[0], ps[1], { codage: 2 }), seg(ps[0], ps[2], { codage: 2 }),
      seg(ps[1], m, { codage: 1 }), seg(m, ps[2], { codage: 1 }), seg(ps[0], m, { couleur: 'orange' }),
      ...(forme === 'complement' ? [arc(ps[1], ps[0], ps[2], deg(be), be)] : []),
      arc(ps[0], ps[1], m, '?', s / 2, 'orange', { rayon: 62 }),
      ...ps.map((p, i) => nomP(p, noms[i], coteDe(p, g))), nomP(m, 'M', coteDe(m, ps[0]), 'orange'),
    ])
    if (forme === 'complement')
      return nombre(G, 9, `Le triangle ${n} est isocèle en ${A} et M est le milieu de [${B}${C}]. L'angle de sommet ${B} mesure ${be}°. Combien mesure l'angle marqué « ? » ?`, 90 - be, '°',
        (r) => (egal(r, 180 - be) ? 'triangles-angle-inacheve' : egal(r, s) ? E : undefined),
        `Dans un triangle isocèle, la médiane [${A}M] issue du sommet principal est aussi la hauteur : le triangle ${A}${B}M est rectangle en M. Ses deux autres angles font 90° à eux deux : 90° − ${be}° = ${90 - be}°.`,
        { figure, indice: `Que peux-tu dire de l'angle de sommet M dans le triangle ${A}${B}M ?` })
    return nombre(G, 9, `Le triangle ${n} est isocèle en ${A} et son angle de sommet ${A} mesure ${s}°. M est le milieu de [${B}${C}]. Combien mesure l'angle marqué « ? » ?`, s / 2, '°',
      (r) => (egal(r, s) ? E : egal(r, be) ? 'triangles-isocele' : undefined),
      `Les angles à la base mesurent (180° − ${s}°) ÷ 2 = ${be}°. La médiane [${A}M] est aussi la hauteur : le triangle ${A}${B}M est rectangle en M. L'angle cherché mesure 180° − 90° − ${be}° = ${s / 2}°. C'est la moitié de ${s}° : la médiane issue du sommet principal est l'axe de symétrie du triangle.`,
      { figure, indice: `Calcule d'abord l'angle de sommet ${B}, puis regarde le triangle ${A}${B}M.` })
  }
  // « coche » : ce qui est vrai pour la droite (AM), selon la nature du triangle.
  const nature = choix(['isocele', 'isocele', 'equilateral', 'quelconque'])
  const phrases = [`C'est la médiane issue de ${A}.`, `C'est la hauteur issue de ${A}.`, `C'est la médiatrice de [${B}${C}].`, `Elle est parallèle à (${B}${C}).`]
  let figure: Figure, consigne: string, bons: string[], explication: string
  if (nature === 'quelconque') {
    const [h, p, q] = choix([[12, 5, 9], [12, 9, 5], [12, 5, 16], [6, 2.5, 8], [24, 7, 18], [24, 18, 10]])
    const ps = poser([pt(p, h), pt(0, 0), pt(p + q, 0)], rot)
    const ab = Math.hypot(h, p), ac = Math.hypot(h, q)
    figure = figMediane(ps, noms, { labels: [longueur(ps[0], ps[1], cm(ab), ps[2], true), longueur(ps[0], ps[2], cm(ac), ps[1], true)] })
    consigne = `Dans le triangle ${n}, M est le milieu de [${B}${C}], ${A}${B} = ${cm(ab)} et ${A}${C} = ${cm(ac)}.`
    bons = [phrases[0]]
    explication = `(${A}M) joint le sommet ${A} au milieu du côté opposé : c'est la médiane issue de ${A}. Mais ${A}${B} et ${A}${C} n'ont pas la même longueur : le triangle n'est pas isocèle en ${A}, donc cette médiane n'est ni la hauteur, ni la médiatrice de [${B}${C}].`
  } else {
    const equi = nature === 'equilateral'
    const ps = equi ? iso(5, 5 * Math.sqrt(3)) : iso(choix([3, 3.5, 4]), choix([6, 7, 8]))
    figure = figMediane(ps, noms, { codageCotes: true })
    consigne = `Le triangle ${n} est ${equi ? 'équilatéral' : `isocèle en ${A}`} et M est le milieu de [${B}${C}].`
    bons = phrases.slice(0, 3)
    explication = `Dans un triangle isocèle${equi ? ' (et un triangle équilatéral l\'est en chacun de ses sommets)' : ''}, la droite qui joint le sommet principal au milieu de la base est à la fois la médiane, la hauteur et la médiatrice de la base : c'est l'axe de symétrie du triangle. Elle coupe (${B}${C}), elle ne lui est donc pas parallèle.`
  }
  return {
    gen: G, obj: O(9), kind: 'multi', figure, choix: phrases,
    consigne: `${consigne} Coche toutes les phrases vraies à propos de la droite (${A}M).`,
    attendu: bons.join('|'), verifier: multi(bons, E), explication,
    indice: 'Tout dépend de la nature du triangle : regarde le codage et les longueurs.',
  }
}

// ───────────────────────── Automatismes du chapitre ─────────────────────────

const autoCodage: Generateur = (niv) => {
  const noms = trio()
  const rot = choix([0, 180, 90, -90, 20, -20])
  const cas = niv >= 3 ? choix(['isocele', 'equilateral', 'rectangle', 'rect-iso', 'traits', 'faux-equi']) : choix(['isocele', 'equilateral', 'rectangle', 'rect-iso', niv === 2 ? 'traits' : 'nu'])
  const C5 = ['Quelconque', 'Isocèle', 'Équilatéral', 'Rectangle', 'Rectangle et isocèle']
  let ps: Pt[], codes: (1 | 2 | 3 | 0)[] = [0, 0, 0], carre = false, bonne: string, explication: string
  // codes[i] : le codage du côté qui joint le sommet i au sommet suivant.
  if (cas === 'isocele') { ps = isocele(choix([30, 40, 50, 75, 100, 110]), rot); codes = [2, 0, 2]; bonne = C5[1]; explication = 'Deux côtés portent le même codage : ils ont la même longueur. Le triangle est isocèle.' }
  else if (cas === 'equilateral') { ps = isocele(60, rot); codes = [2, 2, 2]; bonne = C5[2]; explication = 'Les trois côtés portent le même codage : ils ont tous la même longueur. Le triangle est équilatéral.' }
  else if (cas === 'faux-equi') { ps = isocele(60, rot); codes = [2, 0, 2]; bonne = C5[1]; explication = 'Seuls deux côtés portent le même codage. Le troisième a l\'air de la même longueur, mais rien ne le dit : on peut seulement affirmer que le triangle est isocèle.' }
  else if (cas === 'rectangle') { ps = poser([pt(0, 0), pt(choix([7, 8, 9]), 0), pt(0, choix([4, 5]))], rot, pile()); carre = true; bonne = C5[3]; explication = 'Le petit carré code un angle droit : le triangle est rectangle. Aucun codage n\'indique deux côtés de même longueur.' }
  else if (cas === 'rect-iso') { ps = poser([pt(0, 0), pt(7, 0), pt(0, 7)], rot); carre = true; codes = [1, 0, 1]; bonne = C5[4]; explication = 'Le petit carré code un angle droit, et les deux côtés de cet angle portent le même codage : le triangle est rectangle et isocèle.' }
  else { ps = poser([choix([pt(3, 3.2), pt(6.5, 3.5), pt(3, 6.2), pt(7.2, 6)]), pt(0, 0), pt(10, 0)], rot); codes = cas === 'traits' ? [1, 2, 3] : [0, 0, 0]; bonne = C5[0]; explication = cas === 'traits' ? 'Les trois côtés portent des codages différents (un, deux et trois traits) : leurs longueurs sont toutes différentes. Le triangle est quelconque.' : 'La figure ne porte aucun codage : ni longueurs égales, ni angle droit. On ne peut rien affirmer de plus : le triangle est quelconque.' }
  const g = centre(ps)
  const figure = cadrer(ps, [
    { t: 'polygone', pts: ps },
    ...ps.flatMap((p, i) => (codes[i] ? [seg(p, ps[(i + 1) % 3], { codage: codes[i] as 1 | 2 | 3 })] : [])),
    ...(carre ? [droit(ps[0], ps[1], ps[2])] : []),
    ...ps.map((p, i) => nomP(p, noms[i], coteDe(p, g))),
  ])
  return unChoix('auto-codage', 'a1', `D'après le codage, quelle est la nature du triangle ${noms.join('')} ? Choisis la réponse la plus précise.`, C5, bonne, 'triangles-codage', explication, { figure })
}

const autoAngle: Generateur = (niv) => {
  const G = 'auto-angle'
  if (alea(1, 4) === 1) {
    const a = niv <= 1 ? 5 * alea(4, 14) : alea(18, 72)
    return nombre(G, 'a2', `Dans un triangle rectangle, l'un des angles aigus mesure ${a}°. Combien mesure l'autre ?`, 90 - a, '°', (r) => (egal(r, 180 - a) ? 'triangles-angle-inacheve' : egal(r, 270 - a) ? 'triangles-360' : undefined),
      `L'angle droit prend 90° : les deux angles aigus se partagent les 90° qui restent. 90° − ${a}° = ${90 - a}°.`)
  }
  let a: number, b: number
  do { a = niv <= 1 ? 10 * alea(2, 11) : niv === 2 ? 5 * alea(4, 24) : alea(20, 120); b = niv <= 1 ? 10 * alea(2, 11) : niv === 2 ? 5 * alea(4, 24) : alea(20, 120) } while (a + b > 165)
  return nombre(G, 'a2', `Dans un triangle, deux angles mesurent ${a}° et ${b}°. Combien mesure le troisième ?`, 180 - a - b, '°', piegeAngle(a, b),
    `La somme des angles d'un triangle vaut 180°. ${a}° + ${b}° = ${a + b}°, et 180° − ${a + b}° = ${180 - a - b}°.`)
}

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  'angle-manquant': angleManquant, 'angle-particulier': angleParticulier, 'angles-possibles': anglesPossibles, demonstration,
  'longueurs-possibles': longueursPossibles, 'troisieme-cote': troisiemeCote, 'methode-construction': methodeConstruction,
  'est-mediatrice': estMediatrice, 'mediatrice-calcul': mediatriceCalcul, 'cercle-circonscrit': cercleCirconscrit,
  aire, 'aire-inverse': aireInverse, 'aire-probleme': aireProbleme,
  'est-hauteur': estHauteur, 'hauteur-pied': hauteurPied, concourantes,
  'mediane-pied': medianePied, 'nature-droite': natureDroite, 'mediane-calcul': medianeCalcul,
  'mediane-aire': medianeAire, 'mediane-preuve': medianePreuve, particulier,
  'auto-codage': autoCodage, 'auto-angle': autoAngle,
}

/** Pour chaque objectif, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['angle-manquant', 'angle-particulier', 'angles-possibles', 'demonstration'],
  [O(2)]: ['longueurs-possibles', 'troisieme-cote', 'methode-construction'],
  [O(3)]: ['est-mediatrice', 'mediatrice-calcul', 'cercle-circonscrit'],
  [O(4)]: ['aire', 'aire-inverse', 'aire-probleme'],
  [O(5)]: ['est-hauteur', 'hauteur-pied'],
  [O(6)]: ['concourantes'],
  [O(7)]: ['mediane-pied', 'nature-droite', 'mediane-calcul'],
  [O(8)]: ['mediane-aire', 'mediane-preuve'],
  [O(9)]: ['particulier'],
  [O('a1')]: ['auto-codage'],
  [O('a2')]: ['auto-angle'],
  [O('a3')]: ['mediatrice-calcul'],
}

export const AUTOMATISMES = [O('a1'), O('a2'), O('a3')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les dix questions du test de départ : une ou deux par grande idée du chapitre. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O('a1'), 1), questionPour(O(1), 1, 'angle-manquant'), questionPour(O(1), 2, 'angle-particulier'), questionPour(O(2), 1, 'longueurs-possibles'),
    questionPour(O(3), 1, 'mediatrice-calcul'), questionPour(O(4), 1, 'aire'), questionPour(O(4), 2, 'aire'), questionPour(O(5), 1, 'est-hauteur'),
    questionPour(O(7), 1, 'mediane-pied'), questionPour(O(8), 1, 'mediane-aire'),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'La somme des angles d\'un triangle',
  [O(2)]: 'Construire un triangle',
  [O(3)]: 'Médiatrices et cercle circonscrit',
  [O(4)]: 'Calculer l\'aire d\'un triangle',
  [O(5)]: 'Reconnaître et tracer une hauteur',
  [O(6)]: 'Le point de concours des hauteurs',
  [O(7)]: 'Reconnaître et tracer une médiane',
  [O(8)]: 'La médiane partage l\'aire en deux',
  [O(9)]: 'Triangles isocèles et équilatéraux',
  [O('a1')]: 'Lire le codage d\'un triangle',
  [O('a2')]: 'Calcul mental : le troisième angle',
  [O('a3')]: 'Médiatrice : milieu et distances',
}
