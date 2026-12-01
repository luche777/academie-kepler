// Chapitre « Probabilités » : les questions, fabriquées au hasard, et le diagnostic de chaque erreur.
// Chaque générateur est rattaché à un objectif officiel (probabilites.1 à .4) ou à un automatisme (.a1 à .a3).
// Limites du programme de 5e : une seule épreuve, des issues qui ont toutes la même chance (équiprobabilité).

import type { ElementGeo, Figure, Generateur, Pt, Question, Verdict } from '../../../moteur/types'
import { alea, arrondi, choix, egal, fmt, frac, irreductible, melange, nb, pile, ppcm } from '../../../moteur/nombres'
import { fraction, multi, numerique, qcm } from '../../../moteur/verif'
import { tirer } from '../../outils'

const O = (n: number | string) => `probabilites.${n}`
const P = (nom: string) => `probabilites-${nom}`

/** Les erreurs que le chapitre sait reconnaître, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  [P('total')]: {
    titre: 'Tu n\'as pas divisé par le total',
    conseil: 'Probabilité ou fréquence, on divise toujours par le total : le nombre total d\'issues, ou le nombre total de lancers.',
  },
  [P('plus-que-1')]: {
    titre: 'Une probabilité est toujours comprise entre 0 et 1',
    conseil: '0, c\'est impossible ; 1, c\'est certain. Un résultat plus grand que 1 (ou que 100 %) signale une erreur : vérifie ce que tu as mis en haut et en bas de la fraction.',
  },
  [P('contraire')]: {
    titre: 'Tu as compté les issues qui ne réalisent pas l\'évènement',
    conseil: 'Relis l\'évènement demandé, puis pointe du doigt chaque issue qui le réalise avant de compter.',
  },
  [P('memoire')]: {
    titre: 'Le hasard n\'a pas de mémoire',
    conseil: 'Une pièce, un dé ou un coffre ne se souvient pas des tirages d\'avant : à chaque nouvel essai, les chances sont exactement les mêmes.',
  },
  [P('frequence')]: {
    titre: 'Fréquence observée et probabilité : deux nombres différents',
    conseil: 'La fréquence se calcule avec les résultats observés (effectif ÷ nombre de lancers) et change d\'une série à l\'autre. La probabilité se calcule sans lancer, en comptant les issues.',
  },
  [P('nombre')]: {
    titre: 'Plus d\'objets gagnants ne veut pas dire plus de chances',
    conseil: 'Ce qui compte, c\'est la part des issues favorables dans le total : compare les deux fractions, pas les deux nombres.',
  },
  [P('comparer')]: {
    titre: 'La comparaison des deux probabilités est à revoir',
    conseil: 'Écris la probabilité dans chaque cas, mets les deux fractions au même dénominateur, puis compare les numérateurs.',
  },
  [P('issues')]: {
    titre: 'La liste des issues est à revoir',
    conseil: 'Écris toutes les issues de l\'expérience, puis teste-les une par une : celle-ci réalise-t-elle l\'évènement, oui ou non ?',
  },
  [P('bornes')]: {
    titre: 'Attention au nombre qui sert de limite',
    conseil: '« Strictement supérieur à 4 » exclut 4. « Supérieur ou égal à 4 » et « au moins 4 » incluent 4. Relis ces mots avant de compter.',
  },
  [P('mots')]: {
    titre: 'Expérience, issue ou évènement ?',
    conseil: 'L\'expérience, c\'est ce que l\'on fait ; une issue, c\'est un seul résultat possible ; un évènement peut être réalisé par plusieurs issues.',
  },
  [P('hasard')]: {
    titre: 'Hasard ou pas hasard ?',
    conseil: 'Une expérience est aléatoire quand elle a plusieurs résultats possibles et qu\'on ne peut pas savoir à l\'avance lequel va se produire.',
  },
  [P('qualifier')]: {
    titre: 'Impossible, probable ou certain ?',
    conseil: 'Compte les issues qui réalisent l\'évènement : aucune, il est impossible ; toutes, il est certain ; plus de la moitié, il est probable.',
  },
  [P('doublons')]: {
    titre: 'Chaque jeton compte, même quand une lettre est en double',
    conseil: 'Compte les jetons, pas les lettres différentes : dans TERRE, il y a 5 jetons, dont 2 portent la lettre E.',
  },
  [P('forme')]: {
    titre: 'Fraction, nombre décimal, pourcentage : une conversion à revoir',
    conseil: 'Pour passer de la fraction au nombre décimal, divise le numérateur par le dénominateur ; pour le pourcentage, multiplie ensuite par 100.',
  },
  [P('echelle')]: {
    titre: 'La position sur l\'échelle n\'est pas la bonne',
    conseil: 'Calcule d\'abord la probabilité, puis cherche ce que vaut une graduation. Repères : 0 pour l\'impossible, 0,5 pour une chance sur deux, 1 pour le certain.',
  },
  [P('effectif')]: {
    titre: 'Tu as donné un effectif, pas une fréquence',
    conseil: 'L\'effectif est le nombre de fois où le résultat est apparu. La fréquence est cet effectif divisé par le nombre total de lancers.',
  },
  [P('petit-nombre')]: {
    titre: 'Sur peu de lancers, le hasard fait de grands écarts',
    conseil: 'Avec 10 ou 20 lancers, la fréquence peut être loin de la probabilité sans que rien soit truqué. Il faut beaucoup de lancers pour se faire une idée.',
  },
  [P('grand-nombre')]: {
    titre: 'Plus on lance, plus la fréquence se rapproche de la probabilité',
    conseil: 'Sur quelques lancers, la fréquence peut être loin de la probabilité ; sur des milliers de lancers, elle en est presque toujours très proche.',
  },
  [P('exact')]: {
    titre: 'Le hasard ne donne pas des comptes ronds',
    conseil: 'Sur 600 lancers d\'un dé, on attend environ 100 fois chaque face, pas exactement 100 : la fréquence s\'approche de la probabilité sans lui être forcément égale.',
  },
}

// ───────────────────────── Outils du chapitre ─────────────────────────

const liste = (xs: (string | number)[]) => (xs.length <= 1 ? `${xs[0] ?? ''}` : `${xs.slice(0, -1).join(', ')} et ${xs[xs.length - 1]}`)
const pl = (n: number) => (n > 1 ? 's' : '')
const maj = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
const min = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)
/** « de billes », « d'objets », « d'avril ». */
const de_ = (t: string) => (/^[aeiouyéèêàâîôû]/i.test(t) ? `d'${t}` : `de ${t}`)
const NOMS = ['Lina', 'Noé', 'Jade', 'Tom', 'Inès', 'Hugo', 'Maya', 'Yanis', 'Zoé', 'Sacha']
const MILLE = (n: number) => nb(n, 0)

/** La fraction telle qu'on l'écrit dans une correction : « 2/8 = 1/4 », « 0 », « 6/6 = 1 ». */
function ecrire(n: number, d: number): string {
  if (n === 0) return '0'
  if (n === d) return `${frac(n, d)} = 1`
  const [a, b] = irreductible(n, d)
  return a === n ? frac(n, d) : `${frac(n, d)} = ${frac(a, b)}`
}
/** La même fraction, simplifiée, sous une forme que « fraction() » sait lire. */
const brute = (n: number, d: number) => irreductible(n, d).join('/')

/** Les erreurs classiques sur une probabilité « favorables sur total » donnée en fraction. */
const piegeProba = (fav: number, total: number) => ([n, d]: [number, number]): string | undefined => {
  if (d < 0) [n, d] = [-n, -d]
  const autres = total - fav
  if (fav > 0 && autres > 0 && n * autres === d * fav) return P('total')
  if (n > d) return P('plus-que-1')
  if (fav > 0 && autres > 0 && n * total === d * autres) return P('contraire')
  return undefined
}
const piegeDecimal = (fav: number, total: number) => (r: number): string | undefined => {
  const p = fav / total
  if (egal(r, 100 * p)) return P('forme')
  if (total > fav && egal(r, fav / (total - fav))) return P('total')
  if (r > 1) return P('plus-que-1')
  if (egal(r, 1 - p)) return P('contraire')
  return undefined
}
const piegePourcent = (fav: number, total: number) => (r: number): string | undefined => {
  const p = fav / total
  if (egal(r, p)) return P('forme')
  if (egal(r, 100 * (1 - p))) return P('contraire')
  if (r > 100) return P('plus-que-1')
  return undefined
}

type Forme = 'fraction' | 'simplifiee' | 'decimal' | 'pourcent'
interface Reponse { kind: 'nombre' | 'fraction'; unite?: string; demande: string; attendu: string; solution?: string; verifier: (rep: string) => Verdict; calcul: string }

/** Les champs d'une question dont la réponse est la probabilité fav/total, sous la forme demandée. */
function reponseProba(forme: Forme, fav: number, total: number): Reponse {
  const p = fav / total
  if (forme === 'decimal')
    return { kind: 'nombre', demande: ' Donne la réponse sous forme d\'un nombre décimal.', attendu: fmt(p), verifier: numerique(p, piegeDecimal(fav, total)), calcul: `${ecrire(fav, total)} = ${fmt(p)}` }
  if (forme === 'pourcent')
    return { kind: 'nombre', unite: '%', demande: ' Donne la réponse sous forme d\'un pourcentage.', attendu: `${fmt(100 * p)} %`, verifier: numerique(100 * p, piegePourcent(fav, total)), calcul: `${ecrire(fav, total)} = ${fmt(p)} = ${fmt(100 * p)} %` }
  const reductible = fav > 0 && fav < total && irreductible(fav, total)[0] !== fav
  const simple = forme === 'simplifiee' && reductible
  return {
    kind: 'fraction',
    demande: simple ? ' Donne la réponse sous forme d\'une fraction simplifiée.' : '',
    attendu: ecrire(fav, total),
    solution: brute(fav, total),
    verifier: fraction(fav, total, { simplifiee: simple, errNonSimplifiee: 'consigne', piege: piegeProba(fav, total) }),
    calcul: ecrire(fav, total),
  }
}

// ───────────── Expériences dont les issues sont les nombres de 1 à n ─────────────

interface Exp { n: number; action: string; verbe: string; faire: string }
const de = (n: number): Exp => ({ n, action: `On lance un dé équilibré à ${n} faces, numérotées de 1 à ${n}.`, verbe: 'obtenir', faire: 'Lancer ce dé' })
const roue = (n: number): Exp => ({ n, action: `On fait tourner une roue de loterie partagée en ${n} secteurs de même taille, numérotés de 1 à ${n}.`, verbe: 'tomber sur', faire: 'Faire tourner cette roue' })
const cartes = (n: number): Exp => ({ n, action: `On tire une carte au hasard parmi ${n} cartes numérotées de 1 à ${n}.`, verbe: 'tirer', faire: 'Tirer une carte au hasard' })
const jetons = (n: number): Exp => ({ n, action: `Un sac contient ${n} jetons numérotés de 1 à ${n}. On en tire un au hasard, sans regarder.`, verbe: 'tirer', faire: 'Tirer un jeton au hasard' })

function experience(niv: number): Exp {
  if (niv <= 1) return de(6)
  if (niv === 2) return choix([de(6), de(8), de(10), roue(alea(5, 10)), cartes(alea(7, 10))])
  return choix([de(12), de(20), roue(12), cartes(alea(11, 16)), jetons(alea(11, 15))])
}

/** Un évènement : son texte (après le verbe), les issues qui le réalisent, et celles que l'on trouve si l'on se trompe sur la limite. */
interface Evt { niv: number; txt: string; fav: number[]; alt?: number[]; note?: string }

/** Des évènements pour une expérience aux issues 1, 2, …, n (n ≥ 5), classés par niveau de difficulté. */
function evenements(n: number): Evt[] {
  const tous = Array.from({ length: n }, (_, i) => i + 1)
  const ev = (niv: number, txt: string, ok: (x: number) => boolean, alt?: (x: number) => boolean, note?: string): Evt => ({ niv, txt, fav: tous.filter(ok), alt: alt ? tous.filter(alt) : undefined, note })
  const u = alea(1, n), a = alea(1, n - 1), b = alea(a + 1, n)
  const k1 = alea(2, n - 2), k2 = alea(3, n - 1), k3 = alea(3, n - 1), k4 = alea(2, n - 2), k5 = alea(3, n - 1), k6 = alea(2, n - 2), k7 = alea(2, n - 3)
  const m = choix([3, 4, 5].filter((x) => x === 3 || x <= n / 2))
  const m3 = choix([3, 4])
  const d = choix([6, 8, 10, 12, 18, 20].filter((x) => x <= 2 * n))
  const diviseurs = Array.from({ length: d }, (_, i) => i + 1).filter((x) => d % x === 0)
  return [
    ev(1, 'un nombre pair', (x) => x % 2 === 0),
    ev(1, 'un nombre impair', (x) => x % 2 === 1),
    ev(1, `le ${u}`, (x) => x === u),
    ev(1, `le ${a} ou le ${b}`, (x) => x === a || x === b),
    ev(1, `un nombre strictement supérieur à ${k1}`, (x) => x > k1, (x) => x >= k1, `Attention : « strictement supérieur à ${k1} » exclut ${k1}.`),
    ev(2, `un multiple de ${m}`, (x) => x % m === 0),
    ev(2, `un nombre strictement inférieur à ${k2}`, (x) => x < k2, (x) => x <= k2, `Attention : « strictement inférieur à ${k2} » exclut ${k2}.`),
    ev(2, `un nombre supérieur ou égal à ${k3}`, (x) => x >= k3, (x) => x > k3, `Attention : « supérieur ou égal à ${k3} » inclut ${k3}.`),
    ev(2, `un nombre inférieur ou égal à ${k4}`, (x) => x <= k4, (x) => x < k4, `Attention : « inférieur ou égal à ${k4} » inclut ${k4}.`),
    ev(3, `un nombre au moins égal à ${k5}`, (x) => x >= k5, (x) => x > k5, `« Au moins égal à ${k5} » veut dire ${k5} ou plus : ${k5} compte.`),
    ev(3, `un nombre au plus égal à ${k6}`, (x) => x <= k6, (x) => x < k6, `« Au plus égal à ${k6} » veut dire ${k6} ou moins : ${k6} compte.`),
    ev(3, `un diviseur de ${d}`, (x) => d % x === 0, undefined, `Les diviseurs de ${d} sont ${liste(diviseurs)}.`),
    ev(3, `un nombre pair strictement supérieur à ${k7}`, (x) => x % 2 === 0 && x > k7),
    ev(3, `un nombre qui n'est pas un multiple de ${m3}`, (x) => x % m3 !== 0),
    ...(n >= 12 ? [ev(3, 'un multiple de 2 qui est aussi un multiple de 3', (x) => x % 6 === 0, undefined, 'Un nombre qui est à la fois multiple de 2 et de 3 est un multiple de 6.')] : []),
    ...(n >= 11 ? [ev(3, 'un nombre à deux chiffres', (x) => x >= 10, (x) => x > 10, 'Le plus petit nombre à deux chiffres est 10.')] : []),
  ]
}

/** Des évènements impossibles ou certains pour la même expérience. */
function extremes(n: number): Evt[] {
  const tous = Array.from({ length: n }, (_, i) => i + 1)
  const non = (txt: string): Evt => ({ niv: 1, txt, fav: [] })
  const oui = (txt: string): Evt => ({ niv: 1, txt, fav: tous })
  return [
    non(`le ${n + alea(1, 4)}`), non('le 0'), non(`un nombre strictement supérieur à ${n}`), non('un nombre strictement inférieur à 1'),
    oui(`un nombre strictement inférieur à ${n + 1}`), oui(`un nombre inférieur ou égal à ${n}`), oui('un nombre supérieur ou égal à 1'), oui('un nombre entier'),
  ]
}

/** Niveau 1 : évènements simples ; niveau 2 : multiples et inégalités ; niveau 3 : formulations plus fines. */
const duNiveau = (e: Evt, niv: number) => (niv <= 1 ? e.niv === 1 : niv === 2 ? e.niv === 2 : e.niv === 3)

function tirerEvt(n: number, niv: number, min = 1, max = n - 1): Evt {
  for (let essai = 0; essai < 40; essai++) {
    const pool = evenements(n).filter((e) => e.fav.length >= min && e.fav.length <= max)
    const bons = pool.filter((e) => duNiveau(e, niv))
    if (bons.length) return choix(bons)
    if (essai > 20 && pool.length) return choix(pool)
  }
  return evenements(n)[0]
}

// ───────────── Sacs, urnes et roues de couleurs ─────────────

type Teinte = 'cyan' | 'orange' | 'vert' | 'rose' | 'jaune' | 'blanc'
const NOM: Record<Teinte, { m: string; f: string; mp: string; fp: string }> = {
  cyan: { m: 'bleu', f: 'bleue', mp: 'bleus', fp: 'bleues' },
  orange: { m: 'orange', f: 'orange', mp: 'orange', fp: 'orange' },
  vert: { m: 'vert', f: 'verte', mp: 'verts', fp: 'vertes' },
  rose: { m: 'rose', f: 'rose', mp: 'roses', fp: 'roses' },
  jaune: { m: 'jaune', f: 'jaune', mp: 'jaunes', fp: 'jaunes' },
  blanc: { m: 'blanc', f: 'blanche', mp: 'blancs', fp: 'blanches' },
}
/** L'adjectif de couleur accordé. */
const adj = (t: Teinte, fem: boolean, n = 1) => NOM[t][n > 1 ? (fem ? 'fp' : 'mp') : fem ? 'f' : 'm']

/** k couleurs faciles à distinguer à l'écran (jamais bleu et vert ensemble, ni orange et jaune). */
function teintes(k: number, avecBlanc = true): Teinte[] {
  const groupes: Teinte[][] = [['cyan', 'vert'], ['orange', 'jaune'], ['rose'], ...(avecBlanc ? [['blanc'] as Teinte[]] : [])]
  return melange(groupes).slice(0, k).map((g) => choix(g))
}
/** Une couleur absente de la liste. */
const autreTeinte = (prises: Teinte[]) => choix((['cyan', 'orange', 'vert', 'rose', 'jaune', 'blanc'] as Teinte[]).filter((t) => !prises.includes(t)))

/** k entiers au moins égaux à 1, de somme « total ». */
function partage(total: number, k: number, distincts = false): number[] {
  for (let essai = 0; essai < 200; essai++) {
    const coupes = new Set<number>()
    while (coupes.size < k - 1) coupes.add(alea(1, total - 1))
    const c = [0, ...[...coupes].sort((x, y) => x - y), total]
    const parts = c.slice(1).map((v, i) => v - c[i])
    if (!distincts || new Set(parts).size === k) return melange(parts)
  }
  return Array.from({ length: k }, (_, i) => (i === 0 ? total - (k - 1) : 1))
}

interface Objet { nom: string; fem: boolean; lieu: string }
const OBJETS: Objet[] = [
  { nom: 'bille', fem: true, lieu: 'Un sac' },
  { nom: 'boule', fem: true, lieu: 'Une urne' },
  { nom: 'gemme', fem: true, lieu: 'Un coffre' },
  { nom: 'jeton', fem: false, lieu: 'Un sac' },
  { nom: 'bonbon', fem: false, lieu: 'Un bocal' },
]
const un = (o: Objet) => (o.fem ? 'une' : 'un')
/** « 3 billes bleues », « 1 jeton orange ». */
const groupe = (n: number, o: Objet, t: Teinte) => `${n} ${o.nom}${pl(n)} ${adj(t, o.fem, n)}`

interface Lot { t: Teinte; n: number }

/** Le contenu d'un sac, dessiné : des disques de couleur rangés au hasard. */
function figureBoules(lots: Lot[]): Figure {
  const boules = melange(lots.flatMap((l) => Array.from({ length: l.n }, () => l.t)))
  const rangs = Math.ceil(boules.length / 10), cols = Math.ceil(boules.length / rangs)
  const cx = (cols - 1) / 2
  const elements: ElementGeo[] = boules.map((t, i): ElementGeo => ({ t: 'cercle', c: [i % cols, 0 - Math.floor(i / cols)], r: 0.4, couleur: t, rempli: true }))
  return { type: 'geo', vue: [cx - 5.5, 0.1 - rangs, cx + 5.5, 0.9], elements }
}

/** Une roue de loterie à secteurs de même taille, chacun de sa couleur. */
function figureRoue(secteurs: Teinte[]): Figure {
  const n = secteurs.length, R = 3, largeur = 14
  const angle = (i: number) => Math.PI / 2 - Math.PI / n + (2 * Math.PI * i) / n
  const pt = (a: number, d: number): Pt => [arrondi(d * Math.cos(a), 4), arrondi(d * Math.sin(a), 4)]
  const elements: ElementGeo[] = []
  secteurs.forEach((t, i) => elements.push({ t: 'angle', s: [0, 0], a: pt(angle(i), 1), b: pt(angle(i + 1), 1), rayon: (R * 604) / largeur, rempli: true, couleur: t }))
  secteurs.forEach((t, i) => elements.push({ t: 'texte', p: pt(Math.PI / 2 + (2 * Math.PI * i) / n, 0.68 * R), txt: n <= 8 ? NOM[t].m : NOM[t].m.charAt(0).toUpperCase(), couleur: t }))
  elements.push({ t: 'cercle', c: [0, 0], r: R }, { t: 'polygone', pts: [[-0.3, 3.6], [0.3, 3.6], [0, 3.05]], rempli: true })
  return { type: 'geo', vue: [-largeur / 2, -3.3, largeur / 2, 3.8], elements }
}

// ───────────────────────── Objectif 2 : expérience aléatoire, issue, évènement ─────────────────────────

const NATURES = ['une expérience aléatoire', 'une issue', 'un évènement réalisé par plusieurs issues']

const vocabulaire: Generateur = (niv) => {
  if (niv >= 3) {
    // Retrouver l'évènement à partir des issues qui le réalisent.
    const x = choix([de(6), de(8), de(10), de(12), roue(8), cartes(10)])
    const pool = [0, 1, 2].flatMap(() => evenements(x.n)).filter((e) => e.fav.length >= 2 && e.fav.length < x.n)
    const cible = choix(pool)
    const autres: Evt[] = []
    for (const e of melange(pool)) if (e.fav.join() !== cible.fav.join() && e.txt !== cible.txt && !autres.some((d) => d.txt === e.txt) && autres.length < 3) autres.push(e)
    const nom = (e: Evt) => `${maj(x.verbe)} ${e.txt}`
    return {
      gen: 'vocabulaire', obj: O(2), kind: 'qcm',
      consigne: `${x.action} Quel évènement est réalisé exactement par ${cible.fav.length > 1 ? 'les issues' : 'l\'issue'} ${liste(cible.fav)} ?`,
      choix: melange([cible, ...autres].map(nom)),
      attendu: nom(cible),
      verifier: qcm(nom(cible), P('issues')),
      explication: `« ${nom(cible)} » est réalisé par ${liste(cible.fav)}, et par aucune autre issue. Les autres évènements : ${autres.map((e) => `« ${nom(e)} » est réalisé par ${liste(e.fav)}`).join(' ; ')}.`,
      indice: 'Pour chaque évènement proposé, écris la liste des issues qui le réalisent.',
    }
  }
  const prenoms = ['Lina', 'Noé', 'Jade', 'Tom', 'Inès', 'Hugo']
  const contexte = choix<() => { action: string; faire: string; issue: string; issues: string; evt?: { txt: string; fav: string } }>(niv <= 1
    ? [
        () => { const e = tirerEvt(6, pile() ? 1 : 2, 2, 5); return { action: de(6).action, faire: 'Lancer ce dé', issue: `obtenir ${alea(1, 6)}`, issues: '1, 2, 3, 4, 5 et 6', evt: { txt: `obtenir ${e.txt}`, fav: liste(e.fav) } } },
        () => ({ action: 'On lance une pièce de monnaie équilibrée.', faire: 'Lancer cette pièce', issue: `obtenir ${pile() ? 'pile' : 'face'}`, issues: 'pile et face' }),
      ]
    : [
        () => { const x = roue(alea(6, 10)), e = tirerEvt(x.n, pile() ? 1 : 2, 2, x.n - 1); return { action: x.action, faire: x.faire, issue: `tomber sur ${alea(1, x.n)}`, issues: `les nombres de 1 à ${x.n}`, evt: { txt: `tomber sur ${e.txt}`, fav: liste(e.fav) } } },
        () => { const x = cartes(alea(8, 12)), e = tirerEvt(x.n, 2, 2, x.n - 1); return { action: x.action, faire: x.faire, issue: `tirer la carte ${alea(1, x.n)}`, issues: `les nombres de 1 à ${x.n}`, evt: { txt: `tirer ${e.txt}`, fav: liste(e.fav) } } },
        () => { const x = de(choix([8, 12, 20])), e = tirerEvt(x.n, 2, 2, x.n - 1); return { action: x.action, faire: x.faire, issue: `obtenir ${alea(1, x.n)}`, issues: `les nombres de 1 à ${x.n}`, evt: { txt: `obtenir ${e.txt}`, fav: liste(e.fav) } } },
        () => {
          const e = choix([
            { txt: 'tirer un prénom de quatre lettres', fav: 'Lina, Jade, Inès et Hugo' },
            { txt: 'tirer un prénom de trois lettres', fav: 'Noé et Tom' },
            { txt: 'tirer un prénom qui contient la lettre A', fav: 'Lina et Jade' },
          ])
          return { action: 'Les prénoms de six cadets (Lina, Noé, Jade, Tom, Inès et Hugo) sont écrits sur six jetons identiques. On tire un jeton au hasard.', faire: 'Tirer un jeton au hasard', issue: `tirer le jeton de ${choix(prenoms)}`, issues: 'les six prénoms', evt: e }
        },
      ])()
  const nature = choix(contexte.evt ? [0, 1, 2] : [0, 1])
  const phrase = nature === 0 ? contexte.faire : nature === 1 ? contexte.issue : contexte.evt!.txt
  return {
    gen: 'vocabulaire', obj: O(2), kind: 'qcm',
    consigne: nature === 0 ? `${contexte.action} « ${phrase} », c'est…` : `${contexte.action} Dans cette expérience, « ${phrase} » est…`,
    choix: NATURES,
    attendu: NATURES[nature],
    verifier: qcm(NATURES[nature], P('mots')),
    explication:
      nature === 0 ? `« ${phrase} » est ce que l'on fait, sans pouvoir prévoir le résultat : c'est une expérience aléatoire. Ses issues sont ${contexte.issues}.`
      : nature === 1 ? `« ${maj(phrase)} » est un seul résultat possible de l'expérience : c'est une issue.`
      : `« ${maj(phrase)} » peut se produire de plusieurs façons : c'est un évènement, réalisé par les issues ${contexte.evt!.fav}.`,
    indice: 'Ce que l\'on fait, un seul résultat possible, ou plusieurs résultats possibles regroupés ?',
  }
}

const issues: Generateur = (niv) => {
  if (niv <= 1) {
    const s = choix<() => { c: string; n: number; e: string }>([
      () => { const n = choix([4, 6, 8, 10, 12, 20]); return { c: `On lance un dé à ${n} faces, numérotées de 1 à ${n}.`, n, e: `Chaque face est un résultat possible : il y a ${n} issues, les nombres de 1 à ${n}.` } },
      () => ({ c: 'On lance une pièce de monnaie.', n: 2, e: 'Il y a 2 résultats possibles, donc 2 issues : pile et face.' }),
      () => { const n = alea(5, 12); return { c: `On fait tourner une roue de loterie partagée en ${n} secteurs numérotés de 1 à ${n}.`, n, e: `La roue peut s'arrêter sur chacun des ${n} secteurs : il y a ${n} issues.` } },
      () => { const n = alea(4, 9); return { c: `Les prénoms de ${n} cadets sont écrits sur ${n} jetons, un prénom par jeton. On tire un jeton au hasard.`, n, e: `Chaque jeton peut être tiré : il y a ${n} issues, une par prénom.` } },
      () => ({ c: 'On tire au sort un jour de la semaine.', n: 7, e: 'Du lundi au dimanche, il y a 7 jours, donc 7 issues.' }),
      () => ({ c: 'On tire au sort un mois de l\'année.', n: 12, e: 'De janvier à décembre, il y a 12 mois, donc 12 issues.' }),
      () => ({ c: 'On tire au hasard une lettre de l\'alphabet.', n: 26, e: 'L\'alphabet compte 26 lettres : il y a 26 issues.' }),
      () => ({ c: 'On tire au hasard un chiffre parmi 0, 1, 2, 3, 4, 5, 6, 7, 8 et 9.', n: 10, e: 'De 0 à 9, il y a 10 chiffres (n\'oublie pas le 0) : 10 issues.' }),
      () => ({ c: 'On tire au sort l\'une des huit planètes du Système solaire.', n: 8, e: 'Chaque planète est un résultat possible : il y a 8 issues.' }),
    ])()
    return {
      gen: 'issues', obj: O(2), kind: 'nombre',
      consigne: `${s.c} Combien cette expérience a-t-elle d'issues ?`,
      attendu: `${s.n}`,
      verifier: numerique(s.n, () => P('issues')),
      explication: s.e,
      indice: 'Une issue est un résultat possible. Fais-en la liste, puis compte.',
    }
  }
  const x = niv === 2 ? choix([de(6), de(8), de(10), roue(alea(6, 10))]) : choix([de(12), de(20), cartes(alea(11, 16)), roue(12)])
  const e = tirerEvt(x.n, niv, 1, x.n - 1)
  const f = e.fav.length
  return {
    gen: 'issues', obj: O(2), kind: 'nombre',
    consigne: `${x.action} Combien d'issues réalisent l'évènement « ${x.verbe} ${e.txt} » ?`,
    attendu: `${f}`,
    verifier: numerique(f, (r) => (e.alt && r === e.alt.length ? P('bornes') : r === x.n - f ? P('contraire') : P('issues'))),
    explication: `${f > 1 ? 'Les issues qui réalisent l\'évènement sont' : 'Une seule issue réalise l\'évènement :'} ${liste(e.fav)}${f > 1 ? ` : il y en a ${f}` : ''}.${e.note ? ` ${e.note}` : ''}`,
    indice: `Passe en revue les issues, de 1 à ${x.n}, et garde celles qui conviennent.`,
  }
}

const realisent: Generateur = (niv) => {
  const x = niv <= 1 ? de(6) : niv === 2 ? choix([de(8), roue(8), cartes(8), roue(7), cartes(9)]) : choix([de(10), roue(10), cartes(10), de(12)])
  let e = tirerEvt(x.n, niv <= 1 ? choix([1, 2]) : niv, 2, x.n - 1)
  for (let i = 0; i < 20 && e.txt.startsWith('le '); i++) e = tirerEvt(x.n, niv <= 1 ? 2 : niv, 2, x.n - 1)
  const tous = Array.from({ length: x.n }, (_, i) => i + 1)
  const meme = (u: number[], v: number[]) => u.length === v.length && u.every((w, i) => w === v[i])
  return {
    gen: 'realisent', obj: O(2), kind: 'multi',
    consigne: `${x.action} Coche toutes les issues qui réalisent l'évènement « ${x.verbe} ${e.txt} ».`,
    choix: tous.map(String),
    attendu: e.fav.join('|'),
    verifier: (rep): Verdict => {
      const r = rep.split('|').filter(Boolean).map(Number).sort((u, v) => u - v)
      if (meme(r, e.fav)) return { ok: true }
      if (e.alt && meme(r, e.alt)) return { ok: false, err: P('bornes') }
      if (meme(r, tous.filter((v) => !e.fav.includes(v)))) return { ok: false, err: P('contraire') }
      return { ok: false, err: P('issues') }
    },
    explication: `On teste chaque issue, de 1 à ${x.n}. Celles qui réalisent l'évènement « ${x.verbe} ${e.txt} » sont ${liste(e.fav)}.${e.note ? ` ${e.note}` : ''}`,
    indice: 'Teste les issues une par une : celle-ci convient-elle, oui ou non ?',
  }
}

// ───────────────────────── Objectif 1 : raisonner sur le hasard ─────────────────────────

const hasard: Generateur = (niv) => {
  const OUI = 'Oui : plusieurs résultats sont possibles, on ne peut pas prévoir lequel'
  const NON = 'Non : le résultat est connu d\'avance'
  const MOIS: [string, number][] = [['janvier', 31], ['mars', 31], ['avril', 30], ['mai', 31], ['juin', 30], ['juillet', 31], ['septembre', 30], ['octobre', 31], ['novembre', 30], ['décembre', 31]]
  const FORMES: [string, number][] = [['triangle', 3], ['carré', 4], ['pentagone', 5], ['hexagone', 6]]
  type S = { c: string; alea: boolean; e: string }
  const s = choix<() => S>(
    niv <= 1 ? [
      () => { const n = choix([6, 8, 12, 20]); return { c: `Tu lances un dé à ${n} faces et tu regardes le nombre obtenu.`, alea: true, e: `Le dé peut s'arrêter sur ${n} faces différentes, et rien ne permet de savoir laquelle : c'est une expérience aléatoire.` } },
      () => ({ c: 'Avant le match, l\'arbitre lance une pièce et regarde si elle tombe sur pile ou sur face.', alea: true, e: 'Deux résultats sont possibles, pile ou face, et personne ne peut dire lequel va sortir : c\'est une expérience aléatoire.' }),
      () => { const a = alea(3, 9), b = alea(3, 9); return { c: `Tu calcules ${a} × ${b} avec ta calculatrice.`, alea: false, e: `Le résultat est toujours ${a * b} : rien ne dépend du hasard.` } },
      () => { const [f, n] = choix(FORMES); return { c: `Tu comptes les côtés d'un ${f}.`, alea: false, e: `Un ${f} a toujours ${n} côtés : le résultat est connu d'avance.` } },
      () => { const a = alea(2, 6), b = alea(2, 6); return { c: `Tu tires, sans regarder, un jeton dans un sac qui contient ${a} jetons bleus et ${b} jetons orange, puis tu regardes sa couleur.`, alea: true, e: 'Le jeton peut être bleu ou orange, et tu ne peux pas savoir lequel tu vas tirer : c\'est une expérience aléatoire.' } },
      () => { const a = alea(3, 9), b = alea(4, 12); return { c: `Tu ajoutes ${a} billes dans un sac qui en contient déjà ${b}, puis tu comptes les billes du sac.`, alea: false, e: `Tu trouveras toujours ${b} + ${a} = ${a + b} billes : le résultat est connu d'avance.` } },
    ] : niv === 2 ? [
      () => { const n = alea(5, 20); return { c: `Dans un jeu vidéo, tu ouvres un coffre qui donne un objet tiré au hasard parmi ${n} objets différents.`, alea: true, e: `Le coffre peut donner ${n} objets différents, et tu ne peux pas savoir lequel : c'est une expérience aléatoire.` } },
      () => { const n = alea(6, 12); return { c: `Tu fais tourner une roue de loterie partagée en ${n} secteurs numérotés, et tu regardes où elle s'arrête.`, alea: true, e: `La roue peut s'arrêter sur ${n} secteurs, sans qu'on puisse prévoir lequel : c'est une expérience aléatoire.` } },
      () => { const n = choix([20, 32, 40, 52]); return { c: `Tu mélanges ${n} cartes toutes différentes, faces cachées, puis tu retournes celle du dessus.`, alea: true, e: `N'importe laquelle des ${n} cartes peut se trouver sur le dessus : c'est une expérience aléatoire.` } },
      () => { const n = alea(4, 12); return { c: `La commandante tire au sort le nom d'un cadet parmi ${n} volontaires.`, alea: true, e: `Chacun des ${n} volontaires peut être choisi, et personne ne sait qui le sera : c'est une expérience aléatoire.` } },
      () => { const [m, j] = choix(MOIS); return { c: `Tu cherches dans un calendrier combien de jours compte le mois ${de_(m)}.`, alea: false, e: `Le mois ${de_(m)} compte toujours ${j} jours : rien ne dépend du hasard.` } },
      () => ({ c: 'Sur Terre, tu lances un ballon en l\'air et tu regardes s\'il finit par retomber.', alea: false, e: 'Sur Terre, le ballon retombe toujours : le résultat est connu d\'avance.' }),
      () => { const [f, n] = choix<[string, number]>([['cube', 6], ['pavé droit', 6]]); return { c: `Tu comptes les faces d'un ${f}.`, alea: false, e: `Un ${f} a toujours ${n} faces : le résultat est connu d'avance.` } },
    ] : [
      () => { const t = choix<Teinte>(['cyan', 'vert', 'rose', 'jaune']); return { c: `Tu tires, sans regarder, un jeton dans un sac qui ne contient que des jetons ${NOM[t].mp}, puis tu regardes sa couleur.`, alea: false, e: `Tous les jetons sont ${NOM[t].mp} : le jeton tiré sera forcément ${NOM[t].m}. Un seul résultat est possible, ce n'est donc pas une expérience aléatoire.` } },
      () => { const k = alea(1, 6); return { c: `Tu lances un dé spécial dont les six faces portent toutes le nombre ${k}, et tu regardes le nombre obtenu.`, alea: false, e: `Toutes les faces portent le ${k} : tu obtiendras forcément ${k}. Un seul résultat est possible, ce n'est pas une expérience aléatoire.` } },
      () => { const a = alea(15, 60); return { c: `Tu tires, sans regarder, un jeton dans un sac qui contient ${a} jetons bleus et 1 seul jeton orange, puis tu regardes sa couleur.`, alea: true, e: 'Le jeton sera très probablement bleu, mais il peut aussi être orange : on ne peut pas en être sûr. C\'est bien une expérience aléatoire.' } },
      () => { const n = alea(5, 12); return { c: `Un sac contient ${n} jetons bleus, numérotés de 1 à ${n}. Tu en tires un sans regarder et tu lis son numéro.`, alea: true, e: `La couleur est connue d'avance, mais pas le numéro : ${n} résultats sont possibles. C'est une expérience aléatoire.` } },
      () => { const n = alea(5, 12); return { c: `Un sac contient ${n} jetons bleus, numérotés de 1 à ${n}. Tu en tires un sans regarder et tu regardes seulement sa couleur.`, alea: false, e: 'Tous les jetons sont bleus : quel que soit le jeton tiré, tu verras du bleu. Pour la couleur, un seul résultat est possible : ce n\'est pas une expérience aléatoire.' } },
      () => ({ c: 'Tu lances une pièce de farces et attrapes qui a deux côtés « pile », et tu regardes le côté visible.', alea: false, e: 'Les deux côtés sont des « pile » : le résultat est forcément pile. Ce n\'est pas une expérience aléatoire.' }),
    ],
  )()
  return {
    gen: 'hasard', obj: O(1), kind: 'qcm',
    consigne: `${s.c} Est-ce une expérience aléatoire ?`,
    choix: [OUI, NON],
    attendu: s.alea ? OUI : NON,
    verifier: qcm(s.alea ? OUI : NON, P('hasard')),
    explication: s.e,
    indice: 'Combien de résultats différents peut-on obtenir ? Peut-on savoir lequel avant de commencer ?',
  }
}

const QUALIF3 = ['impossible', 'possible, mais pas certain', 'certain']
const QUALIF5 = ['impossible', 'peu probable (moins d\'une chance sur deux)', 'une chance sur deux', 'probable (plus d\'une chance sur deux)', 'certain']
/** 0 : impossible ; 1 : peu probable ; 2 : une chance sur deux ; 3 : probable ; 4 : certain. */
const categorie = (fav: number, total: number) => (fav === 0 ? 0 : fav === total ? 4 : 2 * fav < total ? 1 : 2 * fav === total ? 2 : 3)

const qualifier: Generateur = (niv) => {
  interface Cas { c: string; ev: string; fav: number; total: number; detail: string; vide: string; plein: string }
  const numerique1 = (): Cas[] => {
    const x = niv <= 1 ? de(6) : niv === 2 ? choix([de(6), de(8), de(10), roue(alea(6, 10))]) : choix([de(12), de(20), cartes(alea(11, 16))])
    const evts = [...evenements(x.n).filter((e) => duNiveau(e, niv) || (niv === 2 && e.niv === 1)), ...extremes(x.n)]
    return evts.map((e) => ({
      c: x.action, ev: `${x.verbe} ${e.txt}`, fav: e.fav.length, total: x.n,
      detail: `${e.fav.length} issue${pl(e.fav.length)} sur ${x.n} ${e.fav.length > 1 ? 'réalisent' : 'réalise'} l'évènement (${liste(e.fav)}).${e.note ? ` ${e.note}` : ''}`,
      vide: 'Aucune issue ne réalise cet évènement : il est impossible.',
      plein: `Toutes les issues, de 1 à ${x.n}, réalisent cet évènement : il est certain.`,
    }))
  }
  const urne = (): Cas[] => {
    const o = choix(OBJETS)
    const k = niv <= 1 ? 2 : niv === 2 ? choix([2, 3]) : 3
    const ts = teintes(k)
    const moitie = alea(2, niv <= 1 ? 4 : 8)
    const parts = pile() ? [moitie, ...partage(moitie, k - 1)] : partage(alea(k + 2, niv <= 1 ? 9 : 16), k)
    const lots: Lot[] = ts.map((t, i) => ({ t, n: parts[i] }))
    const total = parts.reduce((u, v) => u + v, 0)
    const absente = autreTeinte(ts)
    const c = `${o.lieu} contient ${liste(lots.map((l) => groupe(l.n, o, l.t)))}. On en tire ${un(o)} au hasard, sans regarder.`
    const cas = (ev: string, fav: number, quoi: string): Cas => ({
      c, ev, fav, total,
      detail: `${fav} ${o.nom}${pl(fav)} sur ${total} ${fav > 1 ? 'conviennent' : 'convient'} (${quoi}).`,
      vide: `Il n'y a aucun${o.fem ? 'e' : ''} ${o.nom} ${adj(absente, o.fem)} : l'évènement est impossible.`,
      plein: `${o.fem ? 'Toutes les' : 'Tous les'} ${o.nom}s conviennent : l'évènement est certain.`,
    })
    const liste1: Cas[] = [
      ...(niv >= 3 ? [] : lots.map((l) => cas(`tirer ${un(o)} ${o.nom} ${adj(l.t, o.fem)}`, l.n, groupe(l.n, o, l.t)))),
      cas(`tirer ${un(o)} ${o.nom} ${adj(absente, o.fem)}`, 0, ''),
      cas(`tirer ${un(o)} ${o.nom} ${adj(lots[0].t, o.fem)} ou ${adj(lots[1].t, o.fem)}`, lots[0].n + lots[1].n, `${lots[0].n} + ${lots[1].n} = ${lots[0].n + lots[1].n}`),
    ]
    if (niv >= 3) for (const l of lots) liste1.push(cas(`tirer ${un(o)} ${o.nom} qui n'est pas ${adj(l.t, o.fem)}`, total - l.n, `${total} − ${l.n} = ${total - l.n}`))
    return liste1
  }
  const voulue = niv <= 1 ? choix([0, 4, choix([1, 2, 3])]) : alea(0, 4)
  let cas: Cas | undefined
  for (let essai = 0; essai < 60 && !cas; essai++) {
    const possibles = (pile() ? numerique1() : urne()).filter((x) => categorie(x.fav, x.total) === voulue)
    if (possibles.length) cas = choix(possibles)
  }
  cas ??= numerique1()[0]
  const cat = categorie(cas.fav, cas.total)
  const choix5 = niv <= 1 ? QUALIF3 : QUALIF5
  const bonne = niv <= 1 ? QUALIF3[cat === 0 ? 0 : cat === 4 ? 2 : 1] : QUALIF5[cat]
  const fin = niv <= 1
    ? 'Il peut se réaliser, mais ce n\'est pas sûr : il est possible, mais pas certain.'
    : cat === 1 ? `${cas.fav} sur ${cas.total}, c'est moins de la moitié : l'évènement est peu probable.`
    : cat === 2 ? `${cas.fav} sur ${cas.total}, c'est exactement la moitié : l'évènement a une chance sur deux de se réaliser.`
    : `${cas.fav} sur ${cas.total}, c'est plus de la moitié : l'évènement est probable.`
  return {
    gen: 'qualifier', obj: O(1), kind: 'qcm',
    consigne: `${cas.c} L'évènement « ${cas.ev} » est…`,
    choix: choix5,
    attendu: bonne,
    verifier: qcm(bonne, P('qualifier')),
    explication: cat === 0 ? cas.vide : cat === 4 ? cas.plein : `${cas.detail} ${fin}`,
    indice: 'Compte les issues qui réalisent l\'évènement et compare ce nombre au nombre total d\'issues.',
  }
}

const plusProbable: Generateur = (niv) => {
  if (niv <= 1) {
    const o = choix(OBJETS), ts = teintes(3)
    const parts = partage(alea(8, 16), 3, true)
    const lots: Lot[] = ts.map((t, i) => ({ t, n: parts[i] }))
    const plus = pile()
    const tri = [...lots].sort((u, v) => (plus ? v.n - u.n : u.n - v.n))
    const nom = (l: Lot) => `${maj(un(o))} ${o.nom} ${adj(l.t, o.fem)}`
    return {
      gen: 'plus-probable', obj: O(1), kind: 'qcm',
      consigne: `${o.lieu} contient ${liste(lots.map((l) => groupe(l.n, o, l.t)))}. On en tire ${un(o)} au hasard, sans regarder. Qu'a-t-on le ${plus ? 'plus' : 'moins'} de chances de tirer ?`,
      figure: figureBoules(lots),
      choix: lots.map(nom),
      attendu: nom(tri[0]),
      verifier: qcm(nom(tri[0]), P('issues')),
      explication: `${o.fem ? 'Toutes les' : 'Tous les'} ${o.nom}s ont la même chance d'être tiré${o.fem ? 'e' : ''}s. Il y a ${plus ? 'plus' : 'moins'} de ${o.nom}s ${adj(tri[0].t, o.fem, 2)} (${tri[0].n}) que de ${o.nom}s ${adj(tri[1].t, o.fem, 2)} (${tri[1].n}) ou ${adj(tri[2].t, o.fem, 2)} (${tri[2].n}) : c'est cette couleur qu'on a le ${plus ? 'plus' : 'moins'} de chances de tirer.`,
      indice: `Compare les nombres de ${o.nom}s de chaque couleur.`,
    }
  }
  const x = niv === 2 ? choix([de(6), de(8), roue(alea(6, 10))]) : choix([de(10), de(12), de(20), cartes(alea(11, 16))])
  const pioche = () => choix(evenements(x.n).filter((e) => e.fav.length >= 1 && e.fav.length < x.n && (niv === 2 ? e.niv <= 2 : e.niv >= 2)))
  const veutEgal = Math.random() < 0.3
  let A = pioche(), B = pioche()
  // On écarte les paires sans intérêt : deux fois le même évènement, ou deux évènements à une seule issue.
  const banal = () => A.txt === B.txt || A.fav.join() === B.fav.join() || (A.fav.length === 1 && B.fav.length === 1)
  for (let essai = 0; essai < 300 && (banal() || veutEgal !== (A.fav.length === B.fav.length)); essai++) { A = pioche(); B = pioche() }
  for (let essai = 0; essai < 300 && banal(); essai++) { A = pioche(); B = pioche() }
  const nom = (e: Evt) => `« ${maj(x.verbe)} ${e.txt} »`
  const EGAL = 'Ils ont autant de chances l\'un que l\'autre'
  const bonne = A.fav.length === B.fav.length ? EGAL : A.fav.length > B.fav.length ? nom(A) : nom(B)
  const compte = (e: Evt) => `${nom(e)} est réalisé par ${liste(e.fav)} : ${e.fav.length} issue${pl(e.fav.length)}`
  return {
    gen: 'plus-probable', obj: O(1), kind: 'qcm',
    consigne: `${x.action} Lequel de ces deux évènements a le plus de chances de se réaliser ?`,
    choix: [nom(A), nom(B), EGAL],
    attendu: bonne,
    verifier: qcm(bonne, P('issues')),
    explication: `${compte(A)}. ${compte(B)}. ${bonne === EGAL ? 'Autant d\'issues pour l\'un que pour l\'autre : ils ont autant de chances de se réaliser.' : `Les issues ont toutes la même chance : celui qui est réalisé par le plus d'issues a le plus de chances de se produire, c'est ${bonne}.`}`,
    indice: 'Pour chaque évènement, écris la liste des issues qui le réalisent, puis compte.',
  }
}

const sansMemoire: Generateur = (niv) => {
  const nom = choix(NOMS)
  if (niv <= 1) {
    const k = alea(3, 7), cote = pile() ? 'pile' : 'face'
    const C = ['« Pile » a plus de chances de sortir', '« Face » a plus de chances de sortir', '« Pile » et « face » ont exactement la même chance']
    const debut = choix([`${nom} lance une pièce équilibrée et obtient ${k} fois de suite « ${cote} ».`, `Une pièce équilibrée vient de tomber ${k} fois de suite sur « ${cote} ».`, `Lors des ${k} derniers matchs, la pièce équilibrée de l'arbitre est tombée à chaque fois sur « ${cote} ».`])
    return {
      gen: 'sans-memoire', obj: O(1), kind: 'qcm',
      consigne: `${debut} Au lancer suivant, que peut-on dire ?`,
      choix: melange(C),
      attendu: C[2],
      verifier: qcm(C[2], P('memoire')),
      explication: 'La pièce n\'a pas de mémoire : les lancers précédents ne changent rien. À chaque lancer d\'une pièce équilibrée, pile et face ont chacun une chance sur deux.',
      indice: 'La pièce peut-elle se souvenir de ce qui est sorti avant ?',
    }
  }
  if (niv === 2) {
    const s = choix<() => { c: string; n: number }>([
      () => { const f = alea(1, 6), k = alea(8, 20); return { c: `On lance plusieurs fois un dé équilibré à 6 faces. Le ${f} n'est pas sorti une seule fois au cours des ${k} derniers lancers. Au prochain lancer, la chance d'obtenir le ${f} est…`, n: 6 } },
      () => { const f = alea(1, 6), k = alea(2, 4); return { c: `On lance plusieurs fois un dé équilibré à 6 faces. Le ${f} vient de sortir ${k} fois de suite. Au prochain lancer, la chance d'obtenir encore le ${f} est…`, n: 6 } },
      () => { const n = choix([5, 8, 10, 12]); return { c: `Une roue de loterie a ${n} secteurs de même taille, dont un seul marqué « Gagné ». Elle vient de s'arrêter sur « Gagné ». Au tour suivant, la chance de retomber sur « Gagné » est…`, n } },
      () => { const n = choix([4, 5, 10, 20]), k = alea(3, 9); return { c: `Dans un jeu vidéo, chaque coffre a une chance sur ${n} de contenir une épée rare, quoi qu'il se soit passé avant. ${nom} a ouvert ${k} coffres sans en trouver. Pour le coffre suivant, la chance de trouver l'épée rare est…`, n } },
    ])()
    const C = ['plus grande que d\'habitude', 'plus petite que d\'habitude', `la même que d'habitude : une chance sur ${s.n}`]
    return {
      gen: 'sans-memoire', obj: O(1), kind: 'qcm',
      consigne: s.c,
      choix: C,
      attendu: C[2],
      verifier: qcm(C[2], P('memoire')),
      explication: `Le hasard n'a pas de mémoire : ce qui est sorti avant ne change rien pour la suite. La chance reste d'une sur ${s.n}, comme à chaque fois.`,
      indice: 'Le dé, la roue ou le coffre savent-ils ce qui s\'est passé avant ?',
    }
  }
  const s = choix<() => { c: string; raison: boolean; e: string }>([
    () => { const n = choix([4, 5, 10]); return { c: `Dans un jeu vidéo, chaque coffre a une chance sur ${n} de contenir une épée rare, quoi qu'il se soit passé avant. ${nom} a ouvert ${n - 1} coffres sans en trouver et annonce : « Le prochain coffre contient forcément l'épée ! »`, raison: false, e: `« Une chance sur ${n} » ne veut pas dire « une épée tous les ${n} coffres ». Au coffre suivant, ${nom} a toujours une chance sur ${n}, ni plus ni moins.` } },
    () => { const n = choix([6, 8, 10]); return { c: `Une roue de loterie a ${n} secteurs de même taille, dont un seul marqué « Gagné ». Elle vient de s'arrêter sur « Gagné ». ${nom} affirme : « Elle ne peut pas tomber deux fois de suite sur Gagné. »`, raison: false, e: `La roue ne se souvient pas du tour précédent : elle a toujours une chance sur ${n} de s'arrêter sur « Gagné ».` } },
    () => { const k = alea(4, 7); return { c: `Une pièce équilibrée vient de tomber ${k} fois de suite sur pile. ${nom} affirme : « Maintenant, face est obligé de sortir. »`, raison: false, e: 'La pièce n\'a pas de mémoire : au lancer suivant, face a toujours une chance sur deux, pas plus.' } },
    () => { const k = alea(4, 7); return { c: `Une pièce équilibrée vient de tomber ${k} fois de suite sur pile. ${nom} affirme : « Elle est lancée sur une série : pile a plus de chances de sortir encore. »`, raison: false, e: 'Une pièce équilibrée ne « prend pas l\'habitude » : au lancer suivant, pile a toujours une chance sur deux.' } },
    () => { const k = alea(2, 4); return { c: `Avec un dé équilibré à 6 faces, ${nom} vient d'obtenir ${k} fois de suite le 6 et affirme : « Au prochain lancer, j'ai encore une chance sur 6 d'obtenir le 6. »`, raison: true, e: 'Exact : le dé n\'a pas de mémoire. À chaque lancer, le 6 a une chance sur 6 de sortir.' } },
    () => { const k = alea(3, 6); return { c: `Une pièce équilibrée vient de tomber ${k} fois de suite sur face. ${nom} affirme : « Au prochain lancer, pile et face ont toujours la même chance. »`, raison: true, e: 'Exact : les lancers précédents ne changent rien. Pile et face gardent chacun une chance sur deux.' } },
    () => { const n = choix([4, 5, 10]), k = alea(5, 12); return { c: `Dans un jeu vidéo, chaque coffre a une chance sur ${n} de contenir une épée rare, quoi qu'il se soit passé avant. ${nom} a ouvert ${k} coffres sans en trouver et affirme : « Pour le prochain coffre, j'ai toujours une chance sur ${n}. »`, raison: true, e: `Exact : le jeu ne tient pas compte des coffres déjà ouverts. La chance reste d'une sur ${n}.` } },
  ])()
  const C = [`${nom} a raison`, `${nom} a tort`]
  return {
    gen: 'sans-memoire', obj: O(1), kind: 'qcm',
    consigne: `${s.c} Qu'en penses-tu ?`,
    choix: C,
    attendu: C[s.raison ? 0 : 1],
    verifier: qcm(C[s.raison ? 0 : 1], P('memoire')),
    explication: s.e,
    indice: 'Ce qui s\'est passé avant change-t-il les chances du prochain essai ?',
  }
}

// ───────────────────────── Objectif 3 : attribuer une probabilité ─────────────────────────

const probaNombres: Generateur = (niv) => {
  const x = experience(niv)
  const extreme = niv >= 2 && Math.random() < 0.12
  const e = extreme ? choix(extremes(x.n)) : tirerEvt(x.n, niv)
  const f = e.fav.length
  const r = reponseProba(niv >= 3 ? 'simplifiee' : 'fraction', f, x.n)
  return {
    gen: 'proba-nombres', obj: O(3), kind: r.kind,
    consigne: `${x.action} Quelle est la probabilité de l'évènement « ${x.verbe} ${e.txt} » ?${r.demande}`,
    attendu: r.attendu, solution: r.solution, verifier: r.verifier,
    explication:
      f === 0 ? 'Aucune issue ne réalise cet évènement : il est impossible, et sa probabilité est 0.'
      : f === x.n ? `Les ${x.n} issues réalisent toutes cet évènement : il est certain, et sa probabilité est ${frac(x.n, x.n)} = 1.`
      : `${f} issue${pl(f)} sur ${x.n} ${f > 1 ? 'réalisent' : 'réalise'} l'évènement : ${liste(e.fav)}. La probabilité est ${r.calcul}.${e.note ? ` ${e.note}` : ''}`,
    indice: 'Compte les issues qui réalisent l\'évènement, puis divise par le nombre total d\'issues.',
  }
}

/** Ce que l'on demande sur un mélange de couleurs : une couleur, l'une ou l'autre de deux couleurs, ou « pas telle couleur ». */
function demandeCouleur(lots: Lot[], fem: boolean, sorte: 'une' | 'ou' | 'pas') {
  const [a, b] = melange(lots)
  const total = lots.reduce((s, l) => s + l.n, 0)
  if (sorte === 'ou') return { fav: a.n + b.n, quoi: `${adj(a.t, fem)} ou ${adj(b.t, fem)}`, compte: `${a.n} + ${b.n} = ${a.n + b.n} sont ${adj(a.t, fem, 2)} ou ${adj(b.t, fem, 2)}` }
  if (sorte === 'pas') return { fav: total - a.n, quoi: `qui n'est pas ${adj(a.t, fem)}`, compte: `${total} − ${a.n} = ${total - a.n} ne sont pas ${adj(a.t, fem, 2)}` }
  return { fav: a.n, quoi: adj(a.t, fem), compte: `${a.n} ${a.n > 1 ? 'sont' : 'est'} ${adj(a.t, fem, a.n)}` }
}

const probaUrne: Generateur = (niv) => {
  const o = choix(OBJETS)
  const total = niv <= 1 ? alea(4, 10) : niv === 2 ? alea(8, 20) : choix([10, 20, 25])
  const lots: Lot[] = teintes(niv <= 1 ? 2 : 3).map((t) => ({ t, n: 0 }))
  partage(total, lots.length).forEach((n, i) => { lots[i].n = n })
  const sorte = niv <= 1 ? 'une' : niv === 2 ? choix<'une' | 'ou'>(['une', 'ou']) : choix<'une' | 'ou' | 'pas'>(['une', 'ou', 'pas'])
  const d = demandeCouleur(lots, o.fem, sorte)
  const forme: Forme = niv <= 2 ? 'fraction' : sorte === 'pas' ? 'simplifiee' : choix<Forme>(['decimal', 'pourcent'])
  const r = reponseProba(forme, d.fav, total)
  return {
    gen: 'proba-urne', obj: O(3), kind: r.kind, unite: r.unite,
    consigne: `${o.lieu} contient ${liste(lots.map((l) => groupe(l.n, o, l.t)))}. On en tire ${un(o)} au hasard, sans regarder. Quelle est la probabilité de tirer ${un(o)} ${o.nom} ${d.quoi} ?${r.demande}`,
    figure: figureBoules(lots),
    attendu: r.attendu, solution: r.solution, verifier: r.verifier,
    explication: `Il y a ${total} ${o.nom}s en tout, et ${o.fem ? 'chacune' : 'chacun'} a la même chance d'être tiré${o.fem ? 'e' : ''}. ${d.compte} : la probabilité est ${r.calcul}.`,
    indice: `Combien de ${o.nom}s conviennent ? Combien y en a-t-il en tout ?`,
  }
}

const probaRoue: Generateur = (niv) => {
  const sorte = niv <= 1 ? 'une' : niv === 2 ? choix<'une' | 'ou'>(['une', 'ou']) : choix<'une' | 'ou' | 'pas'>(['une', 'ou', 'pas'])
  const n = niv <= 1 ? choix([4, 5, 6, 8]) : niv === 2 ? choix([6, 8, 10, 12]) : sorte === 'pas' ? choix([8, 10, 12]) : choix([4, 5, 10, 20])
  const lots: Lot[] = teintes(niv <= 1 ? 2 : 3, false).map((t) => ({ t, n: 0 }))
  partage(n, lots.length).forEach((v, i) => { lots[i].n = v })
  const d = demandeCouleur(lots, false, sorte)
  const forme: Forme = niv <= 2 ? 'fraction' : sorte === 'pas' ? 'simplifiee' : choix<Forme>(['decimal', 'pourcent'])
  const r = reponseProba(forme, d.fav, n)
  const secteur = (l: Lot) => `${l.n} ${adj(l.t, false, l.n)}`
  return {
    gen: 'proba-roue', obj: O(3), kind: r.kind, unite: r.unite,
    consigne: `Une roue de loterie est partagée en ${n} secteurs de même taille : ${liste(lots.map(secteur))}. On la fait tourner. Quelle est la probabilité qu'elle s'arrête sur un secteur ${d.quoi} ?${r.demande}`,
    figure: figureRoue(melange(lots.flatMap((l) => Array.from({ length: l.n }, () => l.t)))),
    attendu: r.attendu, solution: r.solution, verifier: r.verifier,
    explication: `La roue a ${n} secteurs de même taille : chacun a la même chance d'être désigné. ${d.compte} : la probabilité est ${r.calcul}.`,
    indice: 'Combien de secteurs conviennent ? Combien y en a-t-il en tout ?',
  }
}

const MOTS_SIMPLES = ['MARS', 'LUNE', 'ORBITE', 'JUPITER', 'SATURNE', 'DRAGON', 'CASQUE', 'BOUCLIER', 'PIANO', 'GUITARE', 'CHEVAL', 'TIGRE', 'NUAGE', 'ORAGE', 'PIRATE']
const MOTS_DOUBLES = ['TERRE', 'NEPTUNE', 'GALAXIE', 'ASTRONAUTE', 'SATELLITE', 'BALLON', 'VIKING', 'CHEVALIER', 'KATANA', 'ANANAS', 'BANANE', 'CHOCOLAT', 'TROMPETTE', 'GLADIATEUR', 'CENTURION', 'PHARAON', 'ARMURE', 'ROBOT', 'NAVETTE', 'MISSION', 'COSMONAUTE', 'BOUSSOLE', 'GUERRIER', 'BATAILLE']
const VOYELLES = 'AEIOU'

const probaLettres: Generateur = (niv) => {
  const mot = choix(niv <= 1 ? MOTS_SIMPLES : MOTS_DOUBLES)
  const lettres = mot.split(''), n = lettres.length
  const differentes = [...new Set(lettres)]
  const combien = (l: string) => lettres.filter((x) => x === l).length
  const doubles = differentes.filter((l) => combien(l) > 1)
  const voy = lettres.filter((l) => VOYELLES.includes(l))
  const sorte = niv <= 1 ? choix(['lettre', 'voyelle', 'consonne']) : niv === 2 ? choix(['double', 'double', 'voyelle', 'consonne']) : choix(['double', 'absente', 'autre', 'consonne'])
  let fav: number, quoi: string, detail: string
  if (sorte === 'lettre' || sorte === 'double' || sorte === 'autre') {
    const l = sorte === 'lettre' ? choix(differentes) : choix(doubles)
    const c = combien(l)
    if (sorte === 'autre') { fav = n - c; quoi = `une autre lettre que ${l}`; detail = `${c} jeton${pl(c)} ${c > 1 ? 'portent' : 'porte'} la lettre ${l}, donc ${n} − ${c} = ${fav} jetons portent une autre lettre` }
    else { fav = c; quoi = `la lettre ${l}`; detail = `${c} jeton${pl(c)} ${c > 1 ? 'portent' : 'porte'} la lettre ${l}` }
  } else if (sorte === 'absente') {
    const l = choix('BCDFGHJKLMPQRSTVWXZ'.split('').filter((x) => !lettres.includes(x)))
    fav = 0; quoi = `la lettre ${l}`; detail = ''
  } else if (sorte === 'voyelle') { fav = voy.length; quoi = 'une voyelle'; detail = `${fav} jeton${pl(fav)} ${fav > 1 ? 'portent' : 'porte'} une voyelle (${liste(voy)})` }
  else { const cons = lettres.filter((l) => !VOYELLES.includes(l)); fav = cons.length; quoi = 'une consonne'; detail = `${fav} jeton${pl(fav)} ${fav > 1 ? 'portent' : 'porte'} une consonne (${liste(cons)})` }
  const r = reponseProba(niv >= 3 ? 'simplifiee' : 'fraction', fav, n)
  const piege = piegeProba(fav, n)
  return {
    gen: 'proba-lettres', obj: O(3), kind: 'fraction',
    consigne: `On écrit le mot ${mot} avec des jetons, une lettre par jeton, puis on mélange les ${n} jetons dans un sac. On tire un jeton au hasard. Quelle est la probabilité de tirer ${quoi} ?${r.demande}`,
    attendu: r.attendu, solution: r.solution,
    verifier: fraction(fav, n, {
      simplifiee: r.demande !== '', errNonSimplifiee: 'consigne',
      piege: (f) => (differentes.length !== n && f[1] === differentes.length ? P('doublons') : (sorte === 'double' && f[0] === 1 && f[1] === n ? P('doublons') : piege(f))),
    }),
    explication: fav === 0
      ? `Aucun des ${n} jetons ne porte ${quoi} : l'évènement est impossible, sa probabilité est 0.`
      : `Le mot ${mot} s'écrit avec ${n} lettres : il y a ${n} jetons, qui ont tous la même chance d'être tirés. ${maj(detail)} : la probabilité est ${r.calcul}.`,
    indice: 'Compte les jetons un par un : une lettre écrite deux fois dans le mot, ce sont deux jetons.',
  }
}

const probaContexte: Generateur = (niv) => {
  const rond = () => choix([10, 20, 25, 50])
  type S = { c: string; q: string; fav: number; total: number; detail: string; simple?: boolean }
  const scenes: (() => S)[] = [
    () => {
      const n = niv <= 1 ? alea(4, 9) : niv === 2 ? alea(8, 16) : rond(), k = niv <= 1 ? 1 : alea(2, n - 2)
      return niv <= 1
        ? { c: `Pour une sortie dans l'espace, ${n} cadets sont volontaires, et tu en fais partie. La commandante tire au sort un seul nom.`, q: 'Quelle est la probabilité que ce soit le tien ?', fav: 1, total: n, detail: `Les ${n} noms ont tous la même chance d'être tirés, et un seul est le tien` }
        : { c: `Pour une sortie dans l'espace, ${n} cadets sont volontaires, dont ${k} filles. La commandante tire au sort un seul nom.`, q: 'Quelle est la probabilité que ce soit celui d\'une fille ?', fav: k, total: n, detail: `Les ${n} noms ont tous la même chance d'être tirés, et ${k} sont des noms de filles` }
    },
    () => {
      const n = niv <= 1 ? alea(5, 10) : niv === 2 ? alea(12, 30) : rond(), k = alea(niv <= 1 ? 1 : 2, niv <= 1 ? 3 : n - 3)
      return { c: `Ta liste de lecture contient ${n} morceaux, dont ${k} de rock. Tu lances la lecture aléatoire : chaque morceau a la même chance de passer en premier.`, q: 'Quelle est la probabilité que le premier morceau soit un morceau de rock ?', fav: k, total: n, detail: `${k} morceau${k > 1 ? 'x' : ''} sur ${n} ${k > 1 ? 'sont' : 'est'} du rock` }
    },
    () => {
      const n = niv <= 1 ? choix([4, 5, 8, 10]) : niv === 2 ? alea(6, 20) : rond(), k = niv <= 1 ? 1 : alea(2, Math.floor(n / 2))
      return { c: `Dans un jeu vidéo, un coffre donne un objet tiré au hasard parmi ${n} objets qui ont tous la même chance de sortir : ${k} épée${pl(k)} rare${pl(k)} et ${n - k} potions.`, q: 'Quelle est la probabilité d\'obtenir une épée rare ?', fav: k, total: n, detail: `${k} objet${pl(k)} sur ${n} ${k > 1 ? 'sont des épées rares' : 'est une épée rare'}` }
    },
    () => {
      const n = niv <= 1 ? alea(6, 12) : niv === 2 ? alea(12, 24) : rond(), k = alea(2, niv <= 1 ? 4 : n - 4)
      return { c: `Une boîte contient ${n} chocolats de même forme, dont ${k} sont fourrés à la noisette. Tu en prends un au hasard.`, q: 'Quelle est la probabilité de tomber sur un chocolat à la noisette ?', fav: k, total: n, detail: `${k} chocolats sur ${n} sont à la noisette` }
    },
    ...(niv <= 2 ? [
      (): S => {
        const [a, b, c] = partage(niv <= 1 ? alea(8, 12) : alea(15, 30), 3)
        const deux = niv === 2 && pile()
        return { c: `La pioche d'un jeu de plateau contient ${a} carte${pl(a)} « Dragon », ${b} carte${pl(b)} « Chevalier » et ${c} carte${pl(c)} « Sortilège », bien mélangées. Tu pioches une carte.`, q: deux ? 'Quelle est la probabilité de piocher une carte « Dragon » ou une carte « Chevalier » ?' : 'Quelle est la probabilité de piocher une carte « Dragon » ?', fav: deux ? a + b : a, total: a + b + c, detail: deux ? `Il y a ${a} + ${b} + ${c} = ${a + b + c} cartes, dont ${a} + ${b} = ${a + b} conviennent` : `Il y a ${a} + ${b} + ${c} = ${a + b + c} cartes, dont ${a} carte${pl(a)} « Dragon »` }
      },
      (): S => {
        const k = alea(3, 5)
        return { c: `Avant le match, l'entraîneur tire au sort le capitaine parmi les 11 joueurs de l'équipe. ${k} d'entre eux sont des défenseurs.`, q: 'Quelle est la probabilité que le capitaine soit un défenseur ?', fav: k, total: 11, detail: `Les 11 joueurs ont la même chance d'être choisis, et ${k} sont des défenseurs` }
      },
      (): S => {
        const j = choix([
          { q: 'que ce soit un samedi ou un dimanche', fav: 2, d: 'samedi et dimanche' },
          { q: 'que le nom du jour commence par la lettre M', fav: 2, d: 'mardi et mercredi' },
          { q: 'que le nom du jour contienne la lettre R', fav: 3, d: 'mardi, mercredi et vendredi' },
          { q: 'que le nom du jour commence par la lettre J', fav: 1, d: 'jeudi' },
        ])
        return { c: 'On tire au sort un jour de la semaine : les sept jours ont la même chance.', q: `Quelle est la probabilité ${j.q} ?`, fav: j.fav, total: 7, detail: `${j.fav} jour${pl(j.fav)} sur 7 ${j.fav > 1 ? 'conviennent' : 'convient'} (${j.d})` }
      },
    ] : []),
    ...(niv >= 2 ? [
      (): S => {
        const j = choix([
          { q: 'un roi', fav: 4, d: '4 cartes sur 32 sont des rois' },
          { q: 'un cœur', fav: 8, d: '8 cartes sur 32 sont des cœurs' },
          { q: 'un roi, une dame ou un valet', fav: 12, d: '4 + 4 + 4 = 12 cartes sur 32 conviennent' },
          { q: 'une carte rouge (cœur ou carreau)', fav: 16, d: '8 + 8 = 16 cartes sur 32 sont rouges' },
        ])
        return { c: 'Un jeu de 32 cartes contient 8 cœurs, 8 carreaux, 8 trèfles et 8 piques. Parmi ces 32 cartes, il y a 4 rois, 4 dames et 4 valets. On tire une carte au hasard.', q: `Quelle est la probabilité de tirer ${j.q} ?`, fav: j.fav, total: 32, detail: j.d, simple: true }
      },
    ] : []),
  ]
  const s = choix(scenes)()
  const forme: Forme = niv <= 2 ? 'fraction' : s.simple ? 'simplifiee' : choix<Forme>(['decimal', 'pourcent'])
  const r = reponseProba(forme, s.fav, s.total)
  return {
    gen: 'proba-contexte', obj: O(3), kind: r.kind, unite: r.unite,
    consigne: `${s.c} ${s.q}${r.demande}`,
    attendu: r.attendu, solution: r.solution, verifier: r.verifier,
    explication: `${s.detail} : la probabilité est ${r.calcul}.`,
    indice: 'Nombre de cas qui conviennent, divisé par le nombre total de cas.',
  }
}

const comparer: Generateur = (niv) => {
  const t = choix<Teinte>(['cyan', 'orange', 'vert', 'rose', 'jaune'])
  const d = choix([
    { A: 'Le sac A', B: 'Le sac B', intro: 'On va tirer une bille au hasard dans l\'un de ces deux sacs.', q: `Quel sac donne le plus de chances de tirer une bille ${adj(t, true)} ?`, fav: `Billes ${adj(t, true, 2)}`, autres: 'Autres billes', total: 'Billes en tout', nom: `billes ${adj(t, true, 2)}`, tout: 'billes' },
    { A: 'Le coffre de bronze', B: 'Le coffre d\'argent', intro: 'Dans un jeu vidéo, un coffre donne un objet tiré au hasard parmi ceux qu\'il contient.', q: 'Quel coffre donne le plus de chances d\'obtenir une épée rare ?', fav: 'Épées rares', autres: 'Autres objets', total: 'Objets en tout', nom: 'épées rares', tout: 'objets' },
    { A: 'La pioche A', B: 'La pioche B', intro: 'On va tirer une carte au hasard dans l\'une de ces deux pioches, bien mélangées.', q: 'Quelle pioche donne le plus de chances de tirer une carte « Dragon » ?', fav: 'Cartes « Dragon »', autres: 'Autres cartes', total: 'Cartes en tout', nom: 'cartes « Dragon »', tout: 'cartes' },
  ])
  let fa: number, ta: number, fb: number, tb: number
  if (niv <= 1) {
    if (pile()) { ta = tb = alea(5, 12); fa = alea(1, ta - 1); do fb = alea(1, tb - 1); while (fb === fa) }
    else { fa = fb = alea(1, 4); ta = fa + alea(1, 8); do tb = fb + alea(1, 8); while (tb === ta) }
  } else if (niv === 2) {
    const m = choix([2, 3])
    ta = alea(3, 6); tb = m * ta; fa = alea(1, ta - 1)
    fb = Math.min(tb - 1, Math.max(1, m * fa + choix([-1, 0, 1, 1, 2])))
  } else {
    ;[ta, tb] = choix([[3, 4], [2, 3], [3, 5], [4, 5], [5, 6], [4, 6], [6, 8], [6, 9], [8, 12], [10, 15], [4, 10], [6, 10], [5, 8], [8, 10]])
    fa = alea(1, ta - 1)
    fb = Math.min(tb - 1, Math.max(1, Math.round((fa * tb) / ta) + choix([-1, 0, 1])))
  }
  if (pile()) [fa, ta, fb, tb] = [fb, tb, fa, ta]
  const signe = Math.sign(fa * tb - fb * ta)
  const EGAL = 'Autant de chances dans les deux cas'
  const bonne = signe === 0 ? EGAL : signe > 0 ? d.A : d.B
  const plusNombreux = fa === fb ? null : fa > fb ? d.A : d.B
  const D = ppcm(ta, tb)
  const conv = (f: number, tt: number) => (tt === D ? frac(f, tt) : `${frac(f, tt)} = ${frac((f * D) / tt, D)}`)
  const totaux = niv >= 3 ? `${d.A} contient ${fa} + ${ta - fa} = ${ta} ${d.tout}, ${min(d.B)} ${fb} + ${tb - fb} = ${tb}. ` : ''
  const probas = `Probabilités : ${frac(fa, ta)} pour ${min(d.A)}, ${frac(fb, tb)} pour ${min(d.B)}.`
  const comparaison = ta === tb
    ? `${probas} Même dénominateur : la plus grande est celle qui a le plus grand numérateur.`
    : fa === fb
      ? `${probas} Il y a autant ${de_(d.nom)} des deux côtés (${fa}), mais ${min(ta < tb ? d.A : d.B)} contient moins ${de_(d.tout)} en tout : la part des ${d.nom} y est plus grande. Donc ${ta < tb ? frac(fa, ta) : frac(fb, tb)} est plus grand que ${ta < tb ? frac(fb, tb) : frac(fa, ta)}.`
      : `${probas} Au même dénominateur : ${[conv(fa, ta), conv(fb, tb)].join(' et ')}.`
  const conclusion = signe === 0
    ? ' Les deux probabilités sont égales : autant de chances dans les deux cas.'
    : ` ${bonne} donne donc le plus de chances.${plusNombreux && plusNombreux !== bonne ? ` Ce n'est pas le nombre ${de_(d.nom)} qui compte, mais leur part dans le total.` : ''}`
  return {
    gen: 'comparer', obj: O(3), kind: 'qcm',
    consigne: `${d.intro} ${d.q}`,
    figure: { type: 'tableau', entetes: ['', d.fav, niv >= 3 ? d.autres : d.total], lignes: [[d.A, `${fa}`, `${niv >= 3 ? ta - fa : ta}`], [d.B, `${fb}`, `${niv >= 3 ? tb - fb : tb}`]], premiereColonneEnTete: true },
    choix: [d.A, d.B, EGAL],
    attendu: bonne,
    verifier: qcm(bonne, P('comparer'), plusNombreux && plusNombreux !== bonne ? { [plusNombreux]: P('nombre') } : undefined),
    explication: `${totaux}${comparaison}${conclusion}`,
    indice: 'Écris la probabilité pour chacun, sous forme de fraction, puis compare les deux fractions.',
  }
}

const valeurPossible: Generateur = (niv) => {
  interface V { txt: string; ok: boolean; pourquoi: string }
  const dec = (x: number): V => ({ txt: fmt(x), ok: x >= 0 && x <= 1, pourquoi: x > 1 ? `${fmt(x)} est plus grand que 1` : x < 0 ? `${fmt(x)} est négatif` : '' })
  const fr = (n: number, d: number): V => ({ txt: frac(n, d), ok: n <= d, pourquoi: n > d ? `${frac(n, d)} est plus grand que 1, car ${n} > ${d}` : '' })
  const pc = (p: number): V => ({ txt: `${p} %`, ok: p <= 100, pourquoi: p > 100 ? `${p} % dépasse 100 %, c'est-à-dire 1` : '' })
  const petite = () => { const d = alea(3, 9); return fr(alea(1, d - 1), d) }
  const grande = () => { const d = alea(2, 8); return fr(d + alea(1, 4), d) }
  const presque = (plus: number) => () => { const d = alea(3, 9); return fr(d + plus, d) }
  const bons: (() => V)[] = [() => dec(0), () => dec(1), () => dec(alea(1, 9) / 10), () => dec(alea(11, 99) / 100), () => dec(alea(1, 9) / 100), petite, petite, presque(-1)]
  const faux: (() => V)[] = [() => dec(alea(11, 35) / 10), () => dec(alea(101, 109) / 100), () => dec(alea(2, 9)), grande, grande, presque(1)]
  if (niv >= 3) {
    bons.push(() => pc(alea(1, 19) * 5), () => pc(100), () => { const d = alea(2, 9); return fr(d, d) }, () => pc(0))
    faux.push(() => pc(100 + alea(1, 20) * 5), () => dec(-alea(1, 9) / 10), () => dec(-1))
  }
  const prendre = (source: (() => V)[], n: number, deja: V[]): V[] => {
    // On parcourt les sortes de nombres dans un ordre tiré au hasard, pour varier les écritures proposées.
    const pris: V[] = [], ordre = melange(source)
    for (let i = 0; i < 200 && pris.length < n; i++) { const v = ordre[i % ordre.length](); if (![...deja, ...pris].some((w) => w.txt === v.txt)) pris.push(v) }
    return pris
  }
  const REGLE = 'Une probabilité est toujours comprise entre 0 (évènement impossible) et 1 (évènement certain).'
  if (niv <= 1) {
    const intrus = choix(faux)()
    const tous = melange([intrus, ...prendre(bons, 3, [intrus])])
    return {
      gen: 'valeur-possible', obj: O(3), kind: 'qcm',
      consigne: 'Un seul de ces nombres ne peut pas être la probabilité d\'un évènement. Lequel ?',
      choix: tous.map((v) => v.txt),
      attendu: intrus.txt,
      verifier: qcm(intrus.txt, P('plus-que-1')),
      explication: `${REGLE} Or ${intrus.pourquoi}.`,
      indice: 'Entre quels nombres une probabilité est-elle toujours comprise ?',
    }
  }
  const nBons = alea(2, niv === 2 ? 3 : 4)
  const justes = prendre(bons, nBons, [])
  const fausses = prendre(faux, (niv === 2 ? 5 : 6) - justes.length, justes)
  const tous = melange([...justes, ...fausses])
  const un1 = justes.find((v) => /^‹(\d+)\/\1›$/.test(v.txt))
  return {
    gen: 'valeur-possible', obj: O(3), kind: 'multi',
    consigne: 'Coche tous les nombres qui peuvent être la probabilité d\'un évènement.',
    choix: tous.map((v) => v.txt),
    attendu: tous.filter((v) => v.ok).map((v) => v.txt).join('|'),
    verifier: multi(justes.map((v) => v.txt), P('plus-que-1')),
    explication: `${REGLE} À écarter : ${fausses.map((v) => v.pourquoi).join(' ; ')}.${un1 ? ` ${un1.txt} = 1 convient : c'est la probabilité d'un évènement certain.` : ''}`,
    indice: 'Compare chaque nombre à 0 et à 1. Pour une fraction, compare le numérateur et le dénominateur.',
  }
}

const urneInverse: Generateur = (niv) => {
  const o = choix(OBJETS.slice(0, 4))
  const [t1, t2] = teintes(2)
  const c1 = adj(t1, o.fem), c1p = adj(t1, o.fem, 2), c2p = adj(t2, o.fem, 2)
  const contenu = (T: number) => `${o.lieu} contient ${T} ${o.nom}s : des ${c1p} et des ${c2p}.`
  const question = `Combien y a-t-il de ${o.nom}s ${c1p} ?`
  const base = { gen: 'urne-inverse', obj: O(3), kind: 'nombre' as const, indice: `La probabilité, c'est le nombre de ${o.nom}s ${c1p} divisé par le nombre total de ${o.nom}s.` }
  if (niv <= 1) {
    if (pile()) {
      const T = 2 * alea(2, 10)
      return { ...base, consigne: `${contenu(T)} On a une chance sur deux de tirer ${un(o)} ${o.nom} ${c1}. ${question}`, attendu: `${T / 2}`, verifier: numerique(T / 2), explication: `Une chance sur deux : la moitié des ${o.nom}s sont ${c1p}. La moitié de ${T}, c'est ${T / 2}.` }
    }
    const T = choix([5, 7, 8, 9, 10, 11, 12]), f = alea(1, T - 1)
    return { ...base, consigne: `${contenu(T)} La probabilité de tirer ${un(o)} ${o.nom} ${c1} est ${frac(f, T)}. ${question}`, attendu: `${f}`, verifier: numerique(f, (r) => (r === T - f ? P('contraire') : undefined)), explication: `${frac(f, T)} veut dire : ${f} ${o.nom}${pl(f)} ${adj(t1, o.fem, f)} sur ${T} ${o.nom}s en tout. Il y en a donc ${f}.` }
  }
  const [a, d] = choix([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 10], [7, 10]])
  const m = alea(2, 5), T = d * m, f = a * m
  if (niv === 2)
    return { ...base, consigne: `${contenu(T)} La probabilité de tirer ${un(o)} ${o.nom} ${c1} est ${frac(a, d)}. ${question}`, attendu: `${f}`, verifier: numerique(f, (r) => (r === T - f ? P('contraire') : undefined)), explication: `${frac(a, d)} veut dire « ${a} sur ${d} ». Or ${T} = ${m} × ${d} : il faut donc ${m} × ${a} = ${f} ${o.nom}s ${c1p}. Vérification : ${frac(f, T)} = ${frac(a, d)}.` }
  const sorte = choix(['total', 'pourcent', 'decimal'])
  if (sorte === 'total')
    return { ...base, consigne: `${o.lieu} contient des ${o.nom}s ${c1p} et des ${o.nom}s ${c2p}. Il y a ${f} ${o.nom}s ${c1p}, et la probabilité de tirer ${un(o)} ${o.nom} ${c1} est ${frac(a, d)}. Combien y a-t-il de ${o.nom}s en tout ?`, attendu: `${T}`, verifier: numerique(T, (r) => (r === T - f ? 'lecture' : undefined)), explication: `${frac(a, d)} doit être égal à « ${f} sur le total ». Pour passer de ${a} à ${f}, on multiplie par ${m} : le total est donc ${d} × ${m} = ${T}. Vérification : ${frac(f, T)} = ${frac(a, d)}.` }
  const [p, pas] = choix([[10, 10], [20, 5], [25, 4], [30, 10], [40, 5], [50, 2], [60, 5], [75, 4]])
  const T2 = pas * alea(2, pas >= 10 ? 4 : 6), f2 = (p * T2) / 100
  const ecrit = sorte === 'pourcent' ? `${p} %` : fmt(p / 100)
  return {
    ...base,
    consigne: `${contenu(T2)} La probabilité de tirer ${un(o)} ${o.nom} ${c1} est ${sorte === 'pourcent' ? `de ${ecrit}` : ecrit}. ${question}`,
    attendu: `${f2}`,
    verifier: numerique(f2, (r) => (r === T2 - f2 ? P('contraire') : undefined)),
    explication: `${sorte === 'pourcent' ? `${p} % = ${fmt(p / 100)}. ` : ''}Le nombre de ${o.nom}s ${c1p} est ${fmt(p / 100)} × ${T2} = ${f2}. Vérification : ${frac(f2, T2)} = ${fmt(p / 100)}.`,
  }
}

const echelle: Generateur = (niv, obj) => {
  type S = { c: string; ev: string; fav: number; total: number; pas: number; detail: string }
  const sac = (total: number, fav: number, pas: number): S => {
    const o = choix(OBJETS), [t1, t2] = teintes(2)
    return { c: `${o.lieu} contient ${groupe(fav, o, t1)} et ${groupe(total - fav, o, t2)}. On en tire ${un(o)} au hasard, sans regarder.`, ev: `tirer ${un(o)} ${o.nom} ${adj(t1, o.fem)}`, fav, total, pas, detail: `${fav} ${o.nom}${pl(fav)} sur ${total} ${fav > 1 ? 'conviennent' : 'convient'}` }
  }
  const roueC = (total: number, fav: number, pas: number): S => {
    const [t1, t2] = teintes(2, false)
    return { c: `Une roue de loterie est partagée en ${total} secteurs de même taille : ${fav} ${adj(t1, false, fav)} et ${total - fav} ${adj(t2, false, total - fav)}. On la fait tourner.`, ev: `la roue s'arrête sur un secteur ${adj(t1, false)}`, fav, total, pas, detail: `${fav} secteur${pl(fav)} sur ${total} ${fav > 1 ? 'conviennent' : 'convient'}` }
  }
  const s = choix<() => S>(
    niv <= 1 ? [
      () => ({ c: 'On lance une pièce équilibrée.', ev: `obtenir ${pile() ? 'pile' : 'face'}`, fav: 1, total: 2, pas: 0.25, detail: '1 côté sur 2 convient' }),
      () => ({ c: de(6).action, ev: `obtenir ${alea(7, 9)}`, fav: 0, total: 6, pas: 0.25, detail: '' }),
      () => ({ c: de(6).action, ev: 'obtenir un nombre strictement inférieur à 7', fav: 6, total: 6, pas: 0.25, detail: '' }),
      () => ({ c: de(6).action, ev: `obtenir un nombre ${pile() ? 'pair' : 'impair'}`, fav: 3, total: 6, pas: 0.25, detail: '3 faces sur 6 conviennent' }),
      () => roueC(4, alea(1, 3), 0.25),
      () => sac(4, alea(1, 3), 0.25),
      () => sac(8, 2 * alea(1, 3), 0.25),
      () => { const o = choix(OBJETS), [t1, t2] = teintes(2), abs = autreTeinte([t1, t2]); return { c: `${o.lieu} contient ${groupe(alea(2, 6), o, t1)} et ${groupe(alea(2, 6), o, t2)}. On en tire ${un(o)} au hasard, sans regarder.`, ev: `tirer ${un(o)} ${o.nom} ${adj(abs, o.fem)}`, fav: 0, total: 1, pas: 0.25, detail: '' } },
      () => { const o = choix(OBJETS), [t1] = teintes(1), n = alea(3, 9); return { c: `${o.lieu} contient ${groupe(n, o, t1)} et rien d'autre. On en tire ${un(o)} au hasard, sans regarder.`, ev: `tirer ${un(o)} ${o.nom} ${adj(t1, o.fem)}`, fav: n, total: n, pas: 0.25, detail: '' } },
    ] : niv === 2 ? [
      () => sac(10, alea(1, 9), 0.1),
      () => sac(5, alea(1, 4), 0.1),
      () => roueC(10, alea(1, 9), 0.1),
      () => roueC(5, alea(1, 4), 0.1),
      () => { const k = alea(2, 8); return { c: de(10).action, ev: `obtenir un nombre strictement supérieur à ${k}`, fav: 10 - k, total: 10, pas: 0.1, detail: `${10 - k} issue${pl(10 - k)} sur 10 ${10 - k > 1 ? 'conviennent' : 'convient'} (${k === 8 ? '9 et 10' : `de ${k + 1} à 10`})` } },
      () => { const k = alea(2, 9); return { c: de(10).action, ev: `obtenir un nombre inférieur ou égal à ${k}`, fav: k, total: 10, pas: 0.1, detail: `${k} issues sur 10 conviennent (${k === 2 ? '1 et 2' : `de 1 à ${k}`})` } },
    ] : [
      () => sac(20, 2 * alea(1, 9), 0.1),
      () => sac(30, 3 * alea(1, 9), 0.1),
      () => sac(20, alea(1, 19), 0.05),
      () => roueC(20, alea(1, 19), 0.05),
      () => { const T = choix([12, 16, 20]); return sac(T, (T / 4) * alea(1, 3), 0.25) },
      () => roueC(12, 3 * alea(1, 3), 0.25),
      () => { const k = 2 * alea(1, 9); return { c: de(20).action, ev: `obtenir un nombre strictement supérieur à ${k}`, fav: 20 - k, total: 20, pas: 0.1, detail: `${20 - k} issues sur 20 conviennent (de ${k + 1} à 20)` } },
    ],
  )()
  const p = arrondi(s.fav / s.total)
  return {
    gen: 'echelle', obj: obj ?? O('a1'), kind: 'droite-placer',
    consigne: `${s.c} Sur l'échelle des probabilités, pose la balise à l'endroit qui correspond à l'évènement « ${s.ev} ».`,
    droite: { min: 0, max: 1, pas: s.pas, etiquettes: [0, 0.5, 1] },
    attendu: s.fav === 0 ? '0 (évènement impossible)' : s.fav === s.total ? '1 (évènement certain)' : `${ecrire(s.fav, s.total)} = ${fmt(p)}`,
    solution: `${p}`,
    verifier: numerique(p, (r) => (p !== 0.5 && egal(r, 1 - p) ? P('contraire') : P('echelle'))),
    explication:
      s.fav === 0 ? 'Aucune issue ne réalise cet évènement : il est impossible. Sa probabilité est 0, tout à gauche de l\'échelle.'
      : s.fav === s.total ? 'Toutes les issues réalisent cet évènement : il est certain. Sa probabilité est 1, tout à droite de l\'échelle.'
      : `${maj(s.detail)} : la probabilité est ${ecrire(s.fav, s.total)} = ${fmt(p)}. Sur cette échelle, une graduation vaut ${fmt(s.pas)}.`,
    indice: 'Calcule la probabilité, écris-la sous forme décimale, puis cherche ce que vaut une graduation.',
  }
}

// ───────────────────────── Objectif 4 : répéter une expérience, effectifs et fréquences ─────────────────────────

const frequence: Generateur = (niv) => {
  const nom = choix(NOMS)
  const N = niv <= 1 ? choix([10, 20, 50, 100]) : niv === 2 ? choix([10, 20, 25, 50, 100]) : choix([20, 25, 40, 50, 200])
  const s = choix<() => { c: string; q: string; k: number }>([
    () => ({ c: `${nom} lance une pièce ${N} fois et obtient`, q: 'fois « pile ». Quelle est la fréquence de « pile » ?', k: Math.round(N * (0.35 + 0.3 * Math.random())) }),
    () => ({ c: `On lance un dé ${N} fois, et le 6 sort`, q: 'fois. Quelle est la fréquence du 6 ?', k: Math.round(N * (0.08 + 0.2 * Math.random())) }),
    () => ({ c: `À l'entraînement, ${nom} tire ${N} penaltys et en marque`, q: '. Quelle est la fréquence de ses tirs réussis ?', k: Math.round(N * (0.5 + 0.4 * Math.random())) }),
    () => ({ c: `Dans son jeu vidéo, ${nom} ouvre ${N} coffres et trouve`, q: 'fois une épée rare. Quelle est la fréquence de l\'épée rare ?', k: Math.round(N * (0.05 + 0.25 * Math.random())) }),
    () => ({ c: `À la kermesse, la roue de loterie a été lancée ${N} fois et s'est arrêtée`, q: 'fois sur « Gagné ». Quelle est la fréquence de « Gagné » ?', k: Math.round(N * (0.1 + 0.3 * Math.random())) }),
    () => ({ c: `Un archer tire ${N} flèches, et la cible est touchée`, q: 'fois. Quelle est la fréquence des tirs dans la cible ?', k: Math.round(N * (0.4 + 0.5 * Math.random())) }),
  ])()
  const k = Math.min(N - 1, Math.max(1, s.k))
  const f = k / N
  const debut = `${s.c} ${k}${s.q.startsWith('.') ? '' : ' '}${s.q}`
  const base = { gen: 'frequence', obj: O(4), indice: 'Fréquence = effectif ÷ effectif total.' }
  if (niv <= 1)
    return {
      ...base, kind: 'fraction',
      consigne: `${debut} Réponds par une fraction.`,
      attendu: ecrire(k, N), solution: brute(k, N),
      verifier: fraction(k, N, { piege: piegeProba(k, N) }),
      explication: `La fréquence est l'effectif divisé par l'effectif total : ${ecrire(k, N)}.`,
    }
  if (niv === 2)
    return {
      ...base, kind: 'nombre',
      consigne: `${debut} Réponds par un nombre décimal.`,
      attendu: fmt(f),
      verifier: numerique(f, (r) => (egal(r, k) ? P('effectif') : egal(r, 100 * f) ? P('forme') : egal(r, k / (N - k)) ? P('total') : egal(r, 1 - f) ? P('contraire') : r > 1 ? P('plus-que-1') : undefined)),
      explication: `Fréquence = effectif ÷ effectif total = ${frac(k, N)} = ${k} ÷ ${N} = ${fmt(f)}.`,
    }
  return {
    ...base, kind: 'nombre', unite: '%',
    consigne: `${debut} Réponds par un pourcentage.`,
    attendu: `${fmt(100 * f)} %`,
    verifier: numerique(100 * f, (r) => (egal(r, f) ? P('forme') : egal(r, k) ? P('effectif') : egal(r, 100 * (1 - f)) ? P('contraire') : r > 100 ? P('plus-que-1') : undefined)),
    explication: `Fréquence = effectif ÷ effectif total = ${frac(k, N)} = ${nb(f, 3)}, soit ${fmt(100 * f)} %.`,
  }
}

/** Les effectifs d'une expérience répétée N fois, à k issues qui ont toutes la même chance. Chaque issue sort au moins une fois. */
function lancers(N: number, k: number): number[] {
  for (;;) {
    const e: number[] = Array(k).fill(0)
    for (let i = 0; i < N; i++) e[alea(0, k - 1)]++
    if (e.every((v) => v > 0)) return e
  }
}

const tableau: Generateur = (niv) => {
  const x = choix([
    { tete: 'Face', noms: ['1', '2', '3', '4', '5', '6'], quoi: 'un dé à 6 faces', verbe: 'On a lancé', une: (i: number) => `de la face ${i + 1}`, proba: [1, 6] as [number, number],
      groupes: [{ q: 'un nombre pair', i: [1, 3, 5] }, { q: 'un nombre impair', i: [0, 2, 4] }, { q: 'un 5 ou un 6', i: [4, 5] }, { q: 'un nombre strictement inférieur à 3', i: [0, 1] }, { q: 'un nombre supérieur ou égal à 4', i: [3, 4, 5] }] },
    { tete: 'Couleur', noms: ['Bleu', 'Orange', 'Rose', 'Jaune'], quoi: 'une roue à 4 secteurs de même taille (bleu, orange, rose, jaune)', verbe: 'On a fait tourner', une: (i: number) => `du secteur ${['bleu', 'orange', 'rose', 'jaune'][i]}`, proba: [1, 4] as [number, number],
      groupes: [{ q: 'le bleu ou l\'orange', i: [0, 1] }, { q: 'le rose ou le jaune', i: [2, 3] }, { q: 'une autre couleur que le bleu', i: [1, 2, 3] }, { q: 'le bleu ou le jaune', i: [0, 3] }] },
    { tete: 'Face', noms: ['1', '2', '3', '4'], quoi: 'un dé à 4 faces', verbe: 'On a lancé', une: (i: number) => `de la face ${i + 1}`, proba: [1, 4] as [number, number],
      groupes: [{ q: 'un nombre pair', i: [1, 3] }, { q: 'un nombre impair', i: [0, 2] }, { q: 'un nombre strictement supérieur à 1', i: [1, 2, 3] }, { q: 'un 1 ou un 4', i: [0, 3] }] },
  ])
  const k = x.noms.length
  const N = niv <= 1 ? choix([20, 30, 40, 50, 60]) : niv === 2 ? choix([20, 25, 50, 100]) : choix([20, 25, 50, 200])
  const e = lancers(N, k)
  const fois = (n: number) => `${n} fois`
  const table = (cellules: string[], total: boolean): Figure => ({ type: 'tableau', entetes: [x.tete, ...x.noms, ...(total ? ['Total'] : [])], lignes: [['Effectif', ...cellules, ...(total ? [`${N}`] : [])]], premiereColonneEnTete: true })
  const base = { gen: 'tableau', obj: O(4) }
  if (niv <= 1) {
    const intro = `${x.verbe} plusieurs fois ${x.quoi} et on a noté les résultats dans ce tableau d'effectifs.`
    if (pile())
      return {
        ...base, kind: 'nombre', figure: table(e.map(String), false),
        consigne: `${intro} Combien de fois l'expérience a-t-elle été répétée en tout ?`,
        attendu: `${N}`,
        verifier: numerique(N, () => 'lecture'),
        explication: `L'effectif total est la somme de tous les effectifs : ${e.join(' + ')} = ${N}.`,
        indice: 'Additionne tous les effectifs du tableau.',
      }
    const g = choix(x.groupes), somme = g.i.reduce((s, i) => s + e[i], 0)
    return {
      ...base, kind: 'nombre', figure: table(e.map(String), false),
      consigne: `${intro} Combien de fois a-t-on obtenu ${g.q} ?`,
      attendu: `${somme}`,
      verifier: numerique(somme, (r) => (r === N - somme ? P('contraire') : 'lecture')),
      explication: `On additionne les effectifs des résultats qui conviennent (${liste(g.i.map((i) => x.noms[i].toLowerCase()))}) : ${g.i.map((i) => e[i]).join(' + ')} = ${somme}.`,
      indice: 'Repère les colonnes qui conviennent, puis additionne leurs effectifs.',
    }
  }
  const intro = `${x.verbe} ${fois(N)} ${x.quoi}. Voici le tableau d'effectifs.`
  if (niv === 2) {
    const i = alea(0, k - 1), enFraction = pile()
    const piegeF = piegeProba(e[i], N)
    return {
      ...base, kind: enFraction ? 'fraction' : 'nombre', figure: table(e.map(String), true),
      consigne: `${intro} Quelle est la fréquence ${x.une(i)} ? Réponds par ${enFraction ? 'une fraction' : 'un nombre décimal'}.`,
      attendu: enFraction ? ecrire(e[i], N) : fmt(e[i] / N),
      solution: enFraction ? brute(e[i], N) : undefined,
      verifier: enFraction
        ? fraction(e[i], N, { piege: (f) => (f[0] * x.proba[1] === f[1] * x.proba[0] ? P('frequence') : piegeF(f)) })
        : numerique(e[i] / N, (r) => (egal(r, e[i]) ? P('effectif') : egal(r, (100 * e[i]) / N) ? P('forme') : r > 1 ? P('plus-que-1') : undefined)),
      explication: `Fréquence = effectif ÷ effectif total = ${enFraction ? ecrire(e[i], N) : `${frac(e[i], N)} = ${fmt(e[i] / N)}`}.`,
      indice: 'Fréquence = effectif ÷ effectif total.',
    }
  }
  if (pile()) {
    const i = alea(0, k - 1), connus = e.filter((_, j) => j !== i), somme = N - e[i]
    return {
      ...base, kind: 'nombre', figure: table(e.map((v, j) => (j === i ? '?' : `${v}`)), true),
      consigne: `${intro} Un effectif a été effacé. Quelle est sa valeur ?`,
      attendu: `${e[i]}`,
      verifier: numerique(e[i], (r) => (r === somme ? 'lecture' : undefined)),
      explication: `La somme des effectifs doit être égale à ${N}. Les effectifs connus font ${connus.join(' + ')} = ${somme}. Il manque donc ${N} − ${somme} = ${e[i]}.`,
      indice: 'Que doit valoir la somme de tous les effectifs ?',
    }
  }
  const g = choix(x.groupes), somme = g.i.reduce((s, i) => s + e[i], 0), f = somme / N
  return {
    ...base, kind: 'nombre', unite: '%', figure: table(e.map(String), true),
    consigne: `${intro} Quelle est la fréquence de l'évènement « obtenir ${g.q} » ? Réponds par un pourcentage.`,
    attendu: `${fmt(100 * f)} %`,
    verifier: numerique(100 * f, (r) => (egal(r, f) ? P('forme') : egal(r, somme) ? P('effectif') : egal(r, 100 * (1 - f)) ? P('contraire') : r > 100 ? P('plus-que-1') : undefined)),
    explication: `Effectif de l'évènement : ${g.i.map((i) => e[i]).join(' + ')} = ${somme}. Fréquence : ${frac(somme, N)} = ${nb(f, 3)}, soit ${fmt(100 * f)} %.`,
    indice: 'Additionne d\'abord les effectifs qui conviennent, puis divise par l\'effectif total.',
  }
}

const effectif: Generateur = (niv) => {
  const nom = choix(NOMS)
  // Pour chaque situation : les fréquences plausibles (entre « bas » et « haut »).
  const s = choix([
    { c: (N: number) => `${nom} a lancé une pièce ${N} fois.`, i: `${nom} a lancé une pièce plusieurs fois.`, f: 'La fréquence de « pile »', q: 'Combien de fois « pile » est-il sorti ?', r: (k: number) => `« Pile » est sorti ${k} fois`, t: 'Combien de fois la pièce a-t-elle été lancée ?', bas: 0.3, haut: 0.7 },
    { c: (N: number) => `On a lancé un dé ${N} fois.`, i: 'On a lancé un dé plusieurs fois.', f: 'La fréquence du 6', q: 'Combien de fois le 6 est-il sorti ?', r: (k: number) => `Le 6 est sorti ${k} fois`, t: 'Combien de fois le dé a-t-il été lancé ?', bas: 0.05, haut: 0.25 },
    { c: (N: number) => `${nom} a ouvert ${N} coffres dans son jeu vidéo.`, i: `${nom} a ouvert des coffres dans son jeu vidéo.`, f: 'La fréquence des coffres contenant une épée rare', q: 'Combien de coffres contenaient une épée rare ?', r: (k: number) => `${k} coffres contenaient une épée rare`, t: 'Combien de coffres ont été ouverts ?', bas: 0.05, haut: 0.4 },
    { c: (N: number) => `${nom} a tiré ${N} penaltys à l'entraînement.`, i: `${nom} a tiré des penaltys à l'entraînement.`, f: 'La fréquence des tirs réussis', q: 'Combien de penaltys ont été marqués ?', r: (k: number) => `${k} penaltys ont été marqués`, t: 'Combien de penaltys ont été tirés ?', bas: 0.4, haut: 0.9 },
  ])
  const plausible = <T,>(liste: T[], f: (x: T) => number) => choix(liste.filter((x) => f(x) >= s.bas - 1e-9 && f(x) <= s.haut + 1e-9))
  const base = { gen: 'effectif', obj: O(4), kind: 'nombre' as const, indice: 'Effectif = fréquence × effectif total.' }
  if (niv <= 1) {
    const [a, d] = plausible<[number, number]>([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10]], ([x, y]) => x / y)
    const N = d * choix([2, 4, 5, 6, 10]), k = (a * N) / d
    return { ...base, consigne: `${s.c(N)} ${s.f} est ${frac(a, d)}. ${s.q}`, attendu: `${k}`, verifier: numerique(k, (r) => (r === N - k ? P('contraire') : undefined)), explication: `L'effectif est la fraction ${frac(a, d)} de l'effectif total : ${N} ÷ ${d} = ${N / d}${a > 1 ? `, puis ${N / d} × ${a} = ${k}` : ''}. ${s.r(k)}.` }
  }
  if (niv === 2) {
    const [f, pas] = plausible<[number, number]>([[0.1, 10], [0.2, 5], [0.25, 4], [0.3, 10], [0.4, 5], [0.5, 2], [0.6, 5], [0.7, 10], [0.75, 4], [0.8, 5], [0.9, 10]], (x) => x[0])
    const N = pas * choix([2, 4, 5, 6, 10, 20]), k = Math.round(f * N)
    return { ...base, consigne: `${s.c(N)} ${s.f} est ${fmt(f)}. ${s.q}`, attendu: `${k}`, verifier: numerique(k, (r) => (r === N - k ? P('contraire') : undefined)), explication: `Effectif = fréquence × effectif total = ${fmt(f)} × ${N} = ${k}. ${s.r(k)}.` }
  }
  if (pile()) {
    const [p, pas] = plausible<[number, number]>([[5, 20], [15, 20], [35, 20], [45, 20], [55, 20], [65, 20], [85, 20], [12, 25], [24, 25], [36, 25], [48, 25], [64, 25], [72, 25], [8, 25]], (x) => x[0] / 100)
    const N = choix((pas === 20 ? [20, 40, 100, 200] : pas === 25 ? [25, 50, 100, 200] : [10, 20, 50, 100, 200]).filter((x) => p * x >= 200)), k = Math.round((p * N) / 100)
    return { ...base, consigne: `${s.c(N)} ${s.f} est de ${p} %. ${s.q}`, attendu: `${k}`, verifier: numerique(k, (r) => (r === N - k ? P('contraire') : undefined)), explication: `${p} % = ${fmt(p / 100)}. Effectif = fréquence × effectif total = ${fmt(p / 100)} × ${N} = ${k}. ${s.r(k)}.` }
  }
  const [f, d] = plausible<[number, number]>([[0.1, 10], [0.2, 5], [0.25, 4], [0.5, 2]], (x) => x[0])
  const k = alea(3, 15), N = k * d
  return {
    ...base,
    consigne: `${s.i} ${s.r(k)}, ce qui correspond à une fréquence de ${fmt(f)}. ${s.t}`,
    attendu: `${N}`,
    verifier: numerique(N),
    explication: `${fmt(f)} = ${frac(1, d)} : le résultat s'est produit une fois sur ${d}. L'effectif total est donc ${d} × ${k} = ${N}. Vérification : ${frac(k, N)} = ${fmt(f)}.`,
    indice: 'Écris la fréquence sous forme de fraction : une fois sur combien ?',
  }
}

const interpreter: Generateur = (niv) => {
  const nom = choix(NOMS), autre = choix(NOMS.filter((x) => x !== nom))
  if (niv <= 1) {
    // Ne pas confondre la fréquence observée et la probabilité.
    const x = choix([
      { objet: 'une pièce équilibrée', verbe: 'lancé', res: '« pile »', obtenir: 'd\'obtenir « pile »', du: 'de « pile »', n: 2, issues: '1 issue sur 2' },
      { objet: 'un dé équilibré à 6 faces', verbe: 'lancé', res: 'le 6', obtenir: 'd\'obtenir le 6', du: 'du 6', n: 6, issues: '1 issue sur 6' },
      { objet: 'un dé équilibré à 4 faces', verbe: 'lancé', res: 'le 4', obtenir: 'd\'obtenir le 4', du: 'du 4', n: 4, issues: '1 issue sur 4' },
      { objet: 'une roue de loterie à 8 secteurs de même taille, dont un seul marqué « Gagné »', verbe: 'fait tourner', res: '« Gagné »', obtenir: 'de tomber sur « Gagné »', du: 'de « Gagné »', n: 8, issues: '1 secteur sur 8' },
      { objet: 'une roue de loterie à 5 secteurs de même taille, dont un seul marqué « Gagné »', verbe: 'fait tourner', res: '« Gagné »', obtenir: 'de tomber sur « Gagné »', du: 'de « Gagné »', n: 5, issues: '1 secteur sur 5' },
    ])
    const N = choix([20, 30, 50, 60, 100])
    let k = Math.max(1, Math.round(N / x.n + choix([-3, -2, -1, 1, 2, 3, 4])))
    if (k * x.n === N) k++
    const debut = `${nom} a ${x.verbe} ${N} fois ${x.objet} : ${x.res} est sorti ${k} fois.`
    const proba = pile()
    return proba
      ? {
          gen: 'interpreter', obj: O(4), kind: 'fraction',
          consigne: `${debut} Quelle est la probabilité ${x.obtenir} au prochain essai ?`,
          attendu: frac(1, x.n), solution: `1/${x.n}`,
          verifier: fraction(1, x.n, { piege: (f) => (f[0] * N === f[1] * k ? P('frequence') : piegeProba(1, x.n)(f)) }),
          explication: `La probabilité se calcule en comptant les issues, sans tenir compte des essais déjà faits : ${x.issues}, soit ${frac(1, x.n)}. Le nombre ${frac(k, N)}, lui, est la fréquence observée.`,
          indice: 'La probabilité ne dépend pas des résultats déjà obtenus.',
        }
      : {
          gen: 'interpreter', obj: O(4), kind: 'fraction',
          consigne: `${debut} Quelle est la fréquence observée ${x.du} au cours de ces ${N} essais ?`,
          attendu: ecrire(k, N), solution: brute(k, N),
          verifier: fraction(k, N, { piege: (f) => (f[0] * x.n === f[1] ? P('frequence') : piegeProba(k, N)(f)) }),
          explication: `La fréquence se calcule avec les résultats observés : effectif ÷ nombre d'essais = ${ecrire(k, N)}. Le nombre ${frac(1, x.n)}, lui, est la probabilité : elle ne dépend pas des essais.`,
          indice: 'La fréquence se calcule avec ce qui a été observé : effectif ÷ nombre d\'essais.',
        }
  }
  type S = { c: string; choix: string[]; bonne: number; e: string; err: Record<number, string>; defaut: string }
  const s = choix<() => S>(
    niv === 2 ? [
      () => {
        const [n, k] = choix([[10, 6], [10, 7], [20, 12], [20, 13], [10, 4], [10, 3], [20, 8]])
        return {
          c: `${nom} lance ${n} fois une pièce et obtient ${k} fois « pile ». Peut-on affirmer que la pièce est truquée ?`,
          choix: [`Oui : avec une pièce équilibrée, on obtient toujours ${n / 2} « pile » sur ${n}`, `Non : sur seulement ${n} lancers, un tel écart arrive facilement par hasard`, 'Oui : la fréquence de « pile » n\'est pas égale à 0,5'],
          bonne: 1, err: {}, defaut: P('petit-nombre'),
          e: `La fréquence observée est ${frac(k, n)} = ${fmt(k / n)}, alors que la probabilité est 0,5. Mais sur ${n} lancers seulement, la fréquence s'écarte souvent de la probabilité : cela ne prouve rien. Il faudrait beaucoup plus de lancers.`,
        }
      },
      () => {
        const petit = choix([10, 20, 30]), grand = choix([1000, 2000, 5000]), inverse = pile()
        const [n1, n2] = inverse ? [grand, petit] : [petit, grand]
        return {
          c: `${nom} lance ${MILLE(n1)} fois une pièce équilibrée. ${autre} la lance ${MILLE(n2)} fois. Qui a le plus de chances d'obtenir une fréquence de « pile » très proche de 0,5 ?`,
          choix: [nom, autre, 'Autant de chances pour l\'un que pour l\'autre'],
          bonne: inverse ? 0 : 1, err: {}, defaut: P('grand-nombre'),
          e: `Plus on répète l'expérience, plus la fréquence a tendance à se rapprocher de la probabilité. Avec ${MILLE(grand)} lancers, la fréquence est presque toujours très proche de 0,5 ; avec ${petit} lancers, elle s'en écarte souvent.`,
        }
      },
      () => {
        const N = choix([600, 1200, 3000, 6000])
        return {
          c: `On lance ${MILLE(N)} fois un dé équilibré à 6 faces. Combien de fois peut-on s'attendre à obtenir le 6 ?`,
          choix: [`Exactement ${MILLE(N / 6)} fois`, `Environ ${MILLE(N / 6)} fois`, `Environ ${MILLE(N / 2)} fois`, 'On ne peut rien prévoir du tout'],
          bonne: 1, err: { 0: P('exact') }, defaut: P('grand-nombre'),
          e: `La probabilité d'obtenir le 6 est ${frac(1, 6)}. Sur un grand nombre de lancers, la fréquence du 6 est proche de ${frac(1, 6)} : on attend environ ${MILLE(N)} ÷ 6 = ${MILLE(N / 6)} fois le 6, mais pas forcément ${MILLE(N / 6)} exactement.`,
        }
      },
      () => {
        const N = choix([500, 1000, 4000, 10000])
        return {
          c: `On lance ${MILLE(N)} fois une pièce équilibrée. Combien de fois peut-on s'attendre à obtenir « pile » ?`,
          choix: [`Exactement ${MILLE(N / 2)} fois`, `Environ ${MILLE(N / 2)} fois`, `Environ ${MILLE(N / 4)} fois`, 'On ne peut rien prévoir du tout'],
          bonne: 1, err: { 0: P('exact') }, defaut: P('grand-nombre'),
          e: `La probabilité d'obtenir « pile » est ${frac(1, 2)}. Sur un grand nombre de lancers, la fréquence de « pile » est proche de 0,5 : on attend environ ${MILLE(N / 2)} fois « pile », mais pas forcément ${MILLE(N / 2)} exactement.`,
        }
      },
    ] : [
      () => {
        const N = choix([1200, 3000, 6000]), k = N / 3 + alea(-15, 15)
        return {
          c: `Un dé à 6 faces est lancé ${MILLE(N)} fois, et le 6 sort ${MILLE(k)} fois. Que peut-on penser de ce dé ?`,
          choix: ['Il est sûrement équilibré : tout cela peut être dû au hasard', `Il est très probablement truqué : sur autant de lancers, la fréquence du 6 devrait être proche de ${frac(1, 6)}`, 'On ne peut rien en penser : il n\'y a pas assez de lancers'],
          bonne: 1, err: { 2: P('grand-nombre') }, defaut: P('frequence'),
          e: `Le 6 est sorti environ une fois sur trois (${MILLE(k)} sur ${MILLE(N)}), alors qu'un dé équilibré le donne environ une fois sur six, soit environ ${MILLE(N / 6)} fois ici. Sur 10 lancers, un tel écart pourrait venir du hasard ; sur ${MILLE(N)} lancers, c'est presque impossible.`,
        }
      },
      () => {
        const N = choix([1000, 2000, 5000]), k = Math.round(N * choix([0.68, 0.7, 0.72, 0.3, 0.28]))
        return {
          c: `Une pièce est lancée ${MILLE(N)} fois et tombe ${MILLE(k)} fois sur « pile ». Que peut-on penser de cette pièce ?`,
          choix: ['Elle est sûrement équilibrée : tout cela peut être dû au hasard', 'Elle est très probablement truquée : sur autant de lancers, la fréquence de « pile » devrait être proche de 0,5', 'On ne peut rien en penser : il n\'y a pas assez de lancers'],
          bonne: 1, err: { 2: P('grand-nombre') }, defaut: P('frequence'),
          e: `La fréquence de « pile » est ${frac(MILLE(k), MILLE(N))} = ${nb(k / N, 3)}, très loin de 0,5. Sur 10 lancers, cela pourrait arriver par hasard ; sur ${MILLE(N)} lancers, c'est presque impossible avec une pièce équilibrée.`,
        }
      },
      () => {
        const N = choix([200, 500, 1000]), f1 = choix([0.46, 0.47, 0.48, 0.49]), f2 = choix([0.51, 0.52, 0.53, 0.54])
        return {
          c: `Avec la même pièce équilibrée, ${nom} obtient une fréquence de « pile » de ${fmt(f1)} sur ${MILLE(N)} lancers, et ${autre} une fréquence de ${fmt(f2)} sur ${MILLE(N)} lancers. Que peut-on dire ?`,
          choix: ['L\'un des deux s\'est forcément trompé en comptant', 'C\'est normal : la fréquence change d\'une série de lancers à l\'autre', 'La pièce a changé entre les deux séries'],
          bonne: 1, err: {}, defaut: P('frequence'),
          e: 'La fréquence dépend des lancers réellement effectués : elle change d\'une série à l\'autre, tout en restant proche de la probabilité, 0,5. La probabilité, elle, ne change pas.',
        }
      },
      () => {
        const x = choix([{ o: 'une pièce équilibrée', r: '« pile »', p: '0,5' }, { o: 'un dé équilibré à 4 faces', r: 'du 4', p: '0,25' }, { o: 'une roue à 5 secteurs de même taille, dont un seul « Gagné »', r: '« Gagné »', p: '0,2' }])
        const N = choix([1000, 2000, 5000, 10000])
        return {
          c: `On va ${x.o.startsWith('une roue') ? 'faire tourner' : 'lancer'} ${MILLE(N)} fois ${x.o}. La fréquence de ${x.r.replace(/^du /, 'la face ')} sera…`,
          choix: [`exactement égale à ${x.p}`, `proche de ${x.p}, mais pas forcément égale`, 'impossible à prévoir, même à peu près'],
          bonne: 1, err: { 0: P('exact') }, defaut: P('grand-nombre'),
          e: `La probabilité est ${x.p}. Sur un grand nombre d'essais, la fréquence observée s'en approche, mais le hasard laisse presque toujours un petit écart.`,
        }
      },
      () => {
        const n = alea(4, 6)
        return {
          c: `${nom} lance ${n} fois un dé à 6 faces sans obtenir un seul 6, et déclare : « Ce dé est truqué. » Qu'en penses-tu ?`,
          choix: [`${nom} a raison : en ${n} lancers, le 6 aurait dû sortir`, `${nom} va trop vite : en ${n} lancers seulement, ne voir aucun 6 arrive souvent`],
          bonne: 1, err: {}, defaut: P('petit-nombre'),
          e: `Le 6 n'a qu'une chance sur 6 à chaque lancer : ne pas le voir en ${n} lancers est tout à fait courant. Pour juger un dé, il faut le lancer des centaines de fois et regarder les fréquences.`,
        }
      },
    ],
  )()
  return {
    gen: 'interpreter', obj: O(4), kind: 'qcm',
    consigne: s.c,
    choix: s.choix.length === 3 && s.choix[0].length < 12 ? s.choix : melange(s.choix),
    attendu: s.choix[s.bonne],
    verifier: qcm(s.choix[s.bonne], s.defaut, Object.fromEntries(Object.entries(s.err).map(([i, err]) => [s.choix[Number(i)], err]))),
    explication: s.e,
    indice: 'Peu de lancers ou beaucoup de lancers ? Cela change tout.',
  }
}

// ───────────────────────── Automatismes du chapitre ─────────────────────────

const formes: Generateur = (niv) => {
  const [a, b] = choix<[number, number]>(
    niv <= 1 ? [[1, 2], [1, 4], [3, 4], [1, 10], [1, 5]]
    : niv === 2 ? [[2, 5], [3, 5], [4, 5], [3, 10], [7, 10], [9, 10], [1, 5], [3, 4]]
    : [[1, 20], [3, 20], [7, 20], [9, 20], [11, 20], [1, 25], [3, 25], [1, 50], [3, 50], [1, 100]],
  )
  const d = a / b, p = arrondi(100 * d)
  const D = nb(d, 3), PC = `${nb(p, 1)} %`
  const lien = b === 100 ? `${frac(a, b)} = ${D} = ${PC}` : `${frac(a, b)} = ${frac((a * 100) / b, 100)} = ${D} = ${PC}`
  const base = { gen: 'formes', obj: O('a2'), explication: `${lien}.` }
  const forme = alea(1, 5)
  if (forme === 1)
    return { ...base, kind: 'nombre', consigne: `Écris la probabilité ${frac(a, b)} sous forme d'un nombre décimal.`, attendu: D, verifier: numerique(d, (r) => (egal(r, p) || egal(r, Number(`${a}.${b}`)) ? P('forme') : r > 1 ? P('plus-que-1') : undefined)) }
  if (forme === 2)
    return { ...base, kind: 'nombre', unite: '%', consigne: `Écris la probabilité ${frac(a, b)} sous forme d'un pourcentage.`, attendu: PC, verifier: numerique(p, (r) => (egal(r, d) ? P('forme') : undefined)) }
  if (forme === 3)
    return { ...base, kind: 'nombre', unite: '%', consigne: `Écris la probabilité ${D} sous forme d'un pourcentage.`, attendu: PC, verifier: numerique(p, (r) => (egal(r, d) || egal(r, 10 * d) || egal(r, 1000 * d) ? P('forme') : undefined)) }
  if (forme === 4)
    return { ...base, kind: 'fraction', consigne: `Écris la probabilité ${PC} sous forme d'une fraction.`, attendu: b !== 100 ? `${frac((a * 100) / b, 100)} = ${frac(a, b)}` : frac(a, b), solution: `${a}/${b}`, verifier: fraction(a, b, { err: P('forme') }) }
  return { ...base, kind: 'fraction', consigne: `Écris la probabilité ${D} sous forme d'une fraction.`, attendu: b !== 100 ? `${frac((a * 100) / b, 100)} = ${frac(a, b)}` : frac(a, b), solution: `${a}/${b}`, verifier: fraction(a, b, { err: P('forme') }) }
}

const chanceSur: Generateur = (niv) => {
  const base = { gen: 'chance-sur', obj: O('a3') }
  const decor = (txt: string) => choix([
    `Dans ce jeu, on a ${txt} d'obtenir l'épée rare.`,
    `À cette loterie, on a ${txt} de gagner.`,
    `Tu as ${txt} d'être tiré au sort pour la mission.`,
    `Cette roue a ${txt} de s'arrêter sur « Gagné ».`,
  ])
  if (niv <= 1) {
    const n = choix([2, 3, 4, 5, 6, 8, 10, 20, 100])
    return {
      ...base, kind: 'fraction',
      consigne: `${decor(`une chance sur ${n}`)} Écris cette probabilité sous forme d'une fraction.`,
      attendu: frac(1, n), solution: `1/${n}`,
      verifier: fraction(1, n, { piege: (f) => (f[0] > f[1] ? P('plus-que-1') : f[0] === 1 && f[1] === n - 1 ? P('total') : undefined) }),
      explication: `« Une chance sur ${n} » : 1 cas favorable sur ${n} cas possibles. La probabilité est ${frac(1, n)}.`,
    }
  }
  if (niv === 2) {
    const [a, n] = choix<[number, number]>([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20]])
    const txt = a === 1 ? `une chance sur ${n}` : `${a} chances sur ${n}`
    if (pile())
      return { ...base, kind: 'fraction', consigne: `${decor(txt)} Écris cette probabilité sous forme d'une fraction.`, attendu: frac(a, n), solution: `${a}/${n}`, verifier: fraction(a, n, { piege: (f) => (f[0] > f[1] ? P('plus-que-1') : f[0] * (n - a) === f[1] * a ? P('total') : undefined) }), explication: `« ${maj(txt)} » : ${a} cas favorable${pl(a)} sur ${n} cas possibles. La probabilité est ${frac(a, n)}.` }
    return { ...base, kind: 'nombre', consigne: `${decor(txt)} Écris cette probabilité sous forme d'un nombre décimal.`, attendu: fmt(a / n), verifier: numerique(a / n, (r) => (egal(r, (100 * a) / n) || egal(r, Number(`${a}.${n}`)) ? P('forme') : r > 1 ? P('plus-que-1') : undefined)), explication: `« ${maj(txt)} », c'est ${frac(a, n)} = ${a} ÷ ${n} = ${fmt(a / n)}.` }
  }
  const [n, dec] = choix<[number, number]>([[2, 0.5], [4, 0.25], [5, 0.2], [10, 0.1], [20, 0.05], [50, 0.02], [100, 0.01]])
  const sorte = alea(1, 3)
  if (sorte === 1)
    return { ...base, kind: 'nombre', consigne: `La probabilité de gagner à un jeu est ${fmt(dec)}. Cela fait une chance sur combien ?`, attendu: `${n}`, verifier: numerique(n), explication: `${fmt(dec)} = ${n === 100 ? '' : `${frac(Math.round(100 * dec), 100)} = `}${frac(1, n)} : c'est une chance sur ${n}.` }
  if (sorte === 2)
    return { ...base, kind: 'nombre', consigne: `On a ${fmt(100 * dec)} % de chances de gagner à un jeu. Cela fait une chance sur combien ?`, attendu: `${n}`, verifier: numerique(n), explication: `${fmt(100 * dec)} % = ${n === 100 ? '' : `${frac(Math.round(100 * dec), 100)} = `}${frac(1, n)} : c'est une chance sur ${n}.` }
  const [a, m] = choix<[number, number]>([[1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10], [1, 20], [3, 20], [1, 25]])
  const txt = a === 1 ? `une chance sur ${m}` : `${a} chances sur ${m}`
  return { ...base, kind: 'nombre', unite: '%', consigne: `${decor(txt)} Écris cette probabilité sous forme d'un pourcentage.`, attendu: `${fmt((100 * a) / m)} %`, verifier: numerique((100 * a) / m, (r) => (egal(r, a / m) ? P('forme') : undefined)), explication: `« ${maj(txt)} », c'est ${frac(a, m)} = ${frac((a * 100) / m, 100)} = ${fmt((100 * a) / m)} %.` }
}

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  vocabulaire, issues, realisent,
  hasard, qualifier, 'plus-probable': plusProbable, 'sans-memoire': sansMemoire,
  'proba-nombres': probaNombres, 'proba-urne': probaUrne, 'proba-roue': probaRoue, 'proba-lettres': probaLettres, 'proba-contexte': probaContexte,
  comparer, 'valeur-possible': valeurPossible, 'urne-inverse': urneInverse, echelle,
  frequence, tableau, effectif, interpreter,
  formes, 'chance-sur': chanceSur,
}

/** Pour chaque objectif, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['hasard', 'qualifier', 'plus-probable', 'sans-memoire'],
  [O(2)]: ['vocabulaire', 'issues', 'realisent'],
  [O(3)]: ['proba-nombres', 'proba-urne', 'proba-roue', 'proba-lettres', 'proba-contexte', 'comparer', 'valeur-possible', 'urne-inverse', 'echelle'],
  [O(4)]: ['frequence', 'tableau', 'effectif', 'interpreter'],
  [O('a1')]: ['echelle'],
  [O('a2')]: ['formes'],
  [O('a3')]: ['chance-sur'],
}

export const AUTOMATISMES = [O('a1'), O('a2'), O('a3')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les dix questions du test de départ : une ou deux par grande idée du chapitre. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O(2), 1, 'vocabulaire'), questionPour(O(2), 1, 'realisent'), questionPour(O(1), 1, 'qualifier'), questionPour(O(1), 1, 'sans-memoire'),
    questionPour(O(3), 1, 'proba-nombres'), questionPour(O(3), 1, 'proba-urne'), questionPour(O(3), 1, 'comparer'), questionPour(O(3), 2, 'echelle'),
    questionPour(O(4), 1, 'frequence'), questionPour(O(4), 1, 'interpreter'),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'Raisonner sur le hasard',
  [O(2)]: 'Expérience aléatoire, issue, évènement',
  [O(3)]: 'Calculer une probabilité',
  [O(4)]: 'Effectifs et fréquences d\'une expérience',
  [O('a1')]: 'L\'échelle des probabilités, de 0 à 1',
  [O('a2')]: 'Fraction, nombre décimal, pourcentage',
  [O('a3')]: '« Une chance sur… » en probabilité',
}
