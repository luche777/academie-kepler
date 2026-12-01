// Chapitre « Repérage sur une droite et dans le plan » : les questions, fabriquées au hasard, et le diagnostic des erreurs.
// Objectif 1 : la droite graduée (lire une abscisse, placer un point). Objectif 2 : le repère orthogonal du plan.

import type { Droite, Generateur, Pt, Question, Verdict } from '../../../moteur/types'
import { alea, arrondi, choix, egal, melange, nb, pile } from '../../../moteur/nombres'
import { couple, lireCouple, numerique, qcm } from '../../../moteur/verif'
import { tirer } from '../../outils'

const O = (n: number | string) => `reperage-sur-une-droite-et-dans-le-plan.${n}`

/** Les erreurs que le chapitre sait reconnaître, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  'reperage-pas': {
    titre: 'La valeur d\'une graduation est à revoir',
    conseil: 'Avant de compter, cherche ce que vaut une graduation : l\'écart entre deux nombres écrits, divisé par le nombre d\'intervalles qui les séparent.',
  },
  'reperage-signe': {
    titre: 'La bonne distance, mais pas le bon signe',
    conseil: 'Regarde de quel côté de zéro se trouve le point : à gauche de zéro (ou en dessous, sur un axe vertical), les nombres sont négatifs.',
  },
  'reperage-sens': {
    titre: 'Tu es parti dans le mauvais sens',
    conseil: 'Les nombres augmentent vers la droite (et vers le haut sur un axe vertical), même quand ils sont négatifs : juste à gauche de −6, on trouve −6,1.',
  },
  'reperage-inverse': {
    titre: 'L\'abscisse et l\'ordonnée sont échangées',
    conseil: 'L\'abscisse se lit sur l\'axe horizontal et s\'écrit en premier ; l\'ordonnée se lit sur l\'axe vertical et s\'écrit en second.',
  },
  'reperage-ecriture': {
    titre: 'L\'écriture des coordonnées n\'est pas la bonne',
    conseil: 'Écris les deux nombres entre parenthèses, séparés par un point-virgule, l\'abscisse en premier : par exemple (3 ; −2).',
  },
  'reperage-axe': {
    titre: 'Un point situé sur un axe a une coordonnée égale à 0',
    conseil: 'Sur l\'axe des abscisses (horizontal), l\'ordonnée vaut 0. Sur l\'axe des ordonnées (vertical), l\'abscisse vaut 0.',
  },
}

// ───────────────────────── Objectif 1 : la droite graduée ─────────────────────────

const graduations = (min: number, max: number, pas: number) =>
  Array.from({ length: Math.round((max - min) / pas) + 1 }, (_, i) => arrondi(min + i * pas))

/**
 * Une droite où l'on voit zéro : « n » intervalles de « pas », zéro et un seul autre nombre écrits.
 * « ecarts » : les nombres que l'on peut écrire en plus de zéro (eux ou leurs opposés, selon ce que la droite montre).
 * « positive » : la droite commence à zéro (demi-droite graduée).
 */
function droiteAvecZero(pas: number, n: number, ecarts: number[], positive = false): Droite {
  const avant = positive ? 0 : alea(3, n - 3)
  const min = arrondi(-avant * pas), max = arrondi(min + n * pas)
  const possibles = ecarts.flatMap((e) => [e, -e]).filter((v) => v > min - 1e-9 && v < max + 1e-9)
  return { min, max, pas, etiquettes: [0, choix(possibles)].sort((a, b) => a - b) }
}

/**
 * Un zoom sur une portion de droite où zéro n'apparaît pas : deux nombres écrits, a et a + ecart,
 * a étant un multiple de l'écart (au plus mMax fois l'écart).
 */
function droiteZoom(pas: number, n: number, ecart: number, negatif: boolean, mMax: number): Droite {
  const avant = alea(1, n - Math.round(ecart / pas) - 1)
  // « a » doit être assez loin de zéro pour que zéro reste hors de la portion.
  const mMin = Math.floor(((negatif ? n - avant : avant) * pas) / ecart + 1e-9) + 1
  const a = arrondi((negatif ? -1 : 1) * alea(mMin, Math.max(mMin, mMax)) * ecart)
  const min = arrondi(a - avant * pas)
  return { min, max: arrondi(min + n * pas), pas, etiquettes: [a, arrondi(a + ecart)] }
}

/** Niveau 1 : des entiers (pas de 1, 2, 5 ou 10). Niveau 2 : des décimaux (pas de 0,5 ; 0,25 ; 0,2 ; 0,1). Niveau 3 : un zoom, sans zéro. */
function droiteAuHasard(niv: number): Droite {
  if (niv <= 1)
    return choix([
      () => droiteAvecZero(1, 16, [1, 5]),
      () => droiteAvecZero(1, 16, [5]),
      () => droiteAvecZero(2, 16, [10]),
      () => droiteAvecZero(5, 16, [10, 20]),
      () => droiteAvecZero(10, 16, [50]),
    ])()
  if (niv === 2)
    return choix([
      () => droiteAvecZero(0.5, 16, [1]),
      () => droiteAvecZero(0.25, 16, [1]),
      () => droiteAvecZero(0.2, 20, [1]),
      () => droiteAvecZero(0.1, 20, [1, 0.5]),
    ])()
  const negatif = pile()
  return choix([
    () => droiteZoom(0.1, 20, 1, negatif, 30),
    () => droiteZoom(0.01, 20, 0.1, negatif, 60),
    () => droiteZoom(0.25, 16, 1, negatif, 20),
    () => droiteZoom(5, 16, 20, negatif, 30),
    () => droiteZoom(25, 16, 100, negatif, 5),
  ])()
}

/** La demi-droite graduée des automatismes : des décimaux positifs. */
function demiDroiteAuHasard(niv: number): Droite {
  if (niv <= 1) return choix([() => droiteAvecZero(0.5, 16, [1], true), () => droiteAvecZero(0.1, 20, [1], true)])()
  if (niv === 2) return choix([() => droiteAvecZero(0.25, 16, [1], true), () => droiteAvecZero(0.2, 20, [1], true), () => droiteAvecZero(0.1, 20, [0.5], true)])()
  return choix([() => droiteZoom(0.1, 20, 1, false, 30), () => droiteZoom(0.01, 20, 0.1, false, 60), () => droiteZoom(0.25, 16, 1, false, 20)])()
}

/** Une graduation à lire ou à viser : ni un nombre écrit, ni un bord, ni (si possible) une graduation qui prolonge la suite des nombres écrits. */
function pointSur(d: Droite): number {
  const [a, b] = d.etiquettes
  const ecart = arrondi(b - a)
  const libres = graduations(d.min, d.max, d.pas).slice(1, -1).filter((v) => !d.etiquettes.some((e) => egal(e, v)))
  const fines = libres.filter((v) => !egal((v - a) / ecart, Math.round((v - a) / ecart)))
  return choix(fines.length ? fines : libres)
}

/** « Entre 0 et 1, l'écart est de 1 et il y a 4 intervalles : une graduation vaut 1 ÷ 4 = 0,25. » */
function phrasePas(d: Droite): string {
  const [a, b] = d.etiquettes
  const ecart = arrondi(b - a), n = Math.round(ecart / d.pas)
  if (n === 1) return `Les graduations ${nb(a)} et ${nb(b)} se suivent : une graduation vaut ${nb(ecart)}.`
  return `Entre ${nb(a)} et ${nb(b)}, l'écart est de ${nb(ecart)} et il y a ${n} intervalles : une graduation vaut ${nb(ecart)} ÷ ${n} = ${nb(d.pas)}.`
}

/**
 * Les repères d'une droite : les deux nombres écrits, et ceux que l'on trouve en continuant leur suite
 * (de 1 en 1 si l'on a écrit 0 et 1, de 20 en 20 si l'on a écrit 100 et 120…).
 */
function reperesDe(d: Droite): number[] {
  const [a, b] = d.etiquettes
  const ecart = arrondi(b - a)
  if (egal(ecart, d.pas)) return d.etiquettes.some((e) => egal(e, 0)) ? [0] : d.etiquettes
  return graduations(d.min, d.max, d.pas).filter((v) => egal((v - a) / ecart, Math.round((v - a) / ecart)))
}

/** Le chemin depuis le repère le plus proche : comment on trouve ce repère, combien de graduations, de quel côté, et le calcul. */
function chemin(d: Droite, p: number) {
  const proche = (cible: number, liste: number[]) => [...liste].sort((u, v) => Math.abs(cible - u) - Math.abs(cible - v))[0]
  const [a, b] = d.etiquettes
  const ecart = arrondi(b - a)
  const e = proche(p, reperesDe(d))
  const k = Math.round(Math.abs(p - e) / d.pas)
  const aDroite = p > e
  const saut = k === 1 || d.pas === 1 ? nb(k * d.pas) : `${k} × ${nb(d.pas)}`
  const detour = d.etiquettes.some((v) => egal(v, e))
    ? ''
    : `En comptant de ${nb(ecart)} en ${nb(ecart)} à partir de ${nb(proche(e, d.etiquettes))} (toutes les ${Math.round(ecart / d.pas)} graduations), on repère ${nb(e)}. `
  return { e, aDroite, detour, graduations: `${k} graduation${k > 1 ? 's' : ''}`, calcul: `${nb(e)} ${aDroite ? '+' : '−'} ${saut} = ${nb(p)}` }
}

/** Ce que l'on croit souvent que vaut une graduation, sans regarder : 1, ou un dixième. */
const FAUX_PAS = [1, 0.1]

/** L'erreur faite en lisant « r » au lieu de « p » (ou, avec « placer », en posant la balise sur « r »). */
function piegeDroite(d: Droite, p: number, placer = false) {
  const zoom = !d.etiquettes.some((e) => egal(e, 0))
  // D'où l'élève a pu compter : les nombres écrits, et les deux repères qui encadrent le point.
  const tous = reperesDe(d)
  const reperes = [...new Set([...d.etiquettes, ...tous.filter((e) => e < p).slice(-1), ...tous.filter((e) => e > p).slice(0, 1)])]
  return (r: number): string => {
    if (egal(r, -p)) return 'reperage-signe'
    // Sur un zoom : le bon nombre de graduations depuis un repère, mais du mauvais côté.
    if (zoom && reperes.some((e) => egal(r, 2 * e - p))) return 'reperage-sens'
    // Les graduations ont été comptées comme si chacune valait 1 (ou 0,1).
    for (const e of reperes)
      for (const w of FAUX_PAS) {
        if (egal(w, d.pas)) continue
        if (egal(r, placer ? e + ((p - e) / w) * d.pas : e + ((p - e) / d.pas) * w)) return 'reperage-pas'
      }
    return 'lecture'
  }
}

const INDICE_DROITE = 'Cherche d\'abord ce que vaut une graduation : prends les deux nombres écrits et compte les intervalles entre eux.'

function lireSurDroite(d: Droite, obj: string, gen: string): Question {
  const p = pointSur(d)
  const c = chemin(d, p)
  return {
    gen, obj, kind: 'droite-lire',
    consigne: choix(['Quelle est l\'abscisse du vaisseau ?', 'Le vaisseau s\'est arrêté le long de l\'anneau. Lis son abscisse.', 'Radar : à quelle abscisse se trouve le vaisseau ?']),
    droite: { ...d, point: p },
    attendu: nb(p),
    verifier: numerique(p, piegeDroite(d, p)),
    explication: `${phrasePas(d)} ${c.detour}Le vaisseau est ${c.graduations} à ${c.aDroite ? 'droite' : 'gauche'} de ${nb(c.e)}${c.aDroite ? '' : ', là où les nombres diminuent'} : ${c.calcul}.`,
    indice: INDICE_DROITE,
  }
}

function placerSurDroite(d: Droite, obj: string, gen: string): Question {
  const p = pointSur(d)
  const c = chemin(d, p)
  const a = nb(p)
  return {
    gen, obj, kind: 'droite-placer',
    consigne: choix([`Pose la balise sur le point d'abscisse ${a}.`, `Une balise doit être posée à l'abscisse ${a}. Clique au bon endroit.`, `Place la balise au point d'abscisse ${a}.`]),
    droite: d,
    attendu: a,
    verifier: numerique(p, piegeDroite(d, p, true)),
    explication: `${phrasePas(d)} ${c.detour}Pars de ${nb(c.e)} et compte ${c.graduations} vers la ${c.aDroite ? 'droite' : 'gauche'} : ${c.calcul}.`,
    indice: INDICE_DROITE,
  }
}

const droiteLire: Generateur = (niv) => lireSurDroite(droiteAuHasard(niv), O(1), 'reperage-droite-lire')
const droitePlacer: Generateur = (niv) => placerSurDroite(droiteAuHasard(niv), O(1), 'reperage-droite-placer')

/** Avant de lire une abscisse, il faut savoir ce que vaut une graduation : cette question ne demande que cela. */
const droitePas: Generateur = (niv) => {
  let d = droiteAuHasard(niv)
  // Deux nombres écrits qui se suivent donneraient la réponse sans réfléchir.
  while (egal(d.etiquettes[1] - d.etiquettes[0], d.pas)) d = droiteAuHasard(niv)
  const [a, b] = d.etiquettes
  const n = Math.round((b - a) / d.pas)
  const suite = graduations(a, b, d.pas)
  const compte = n <= 5 ? suite.map((v) => nb(v)).join(' ; ') : `${suite.slice(0, 3).map((v) => nb(v)).join(' ; ')} … jusqu'à ${nb(b)}`
  return {
    gen: 'reperage-droite-pas', obj: O(1), kind: 'droite-lire',
    consigne: choix([
      'Sur cette droite graduée, combien vaut l\'écart entre deux graduations qui se suivent ?',
      'Avant de poser une balise, un éclaireur cherche ce que vaut une graduation. Combien vaut l\'écart entre deux graduations qui se suivent ?',
    ]),
    droite: d,
    attendu: nb(d.pas),
    verifier: numerique(d.pas, () => 'reperage-pas'),
    explication: `${phrasePas(d)} On vérifie en comptant de ${nb(d.pas)} en ${nb(d.pas)} : ${compte}.`,
    indice: 'Compte les intervalles entre les deux nombres écrits, puis partage leur écart en autant de parts égales.',
  }
}

// ───────────────────────── Automatismes : la demi-droite graduée et les décimaux ─────────────────────────

const autoLire: Generateur = (niv) => lireSurDroite(demiDroiteAuHasard(niv), O('a1'), 'reperage-auto-lire')
const autoPlacer: Generateur = (niv) => placerSurDroite(demiDroiteAuHasard(niv), O('a2'), 'reperage-auto-placer')

// ───────────────────────── Objectif 2 : le repère orthogonal du plan ─────────────────────────

type Axe = [number, number, number]
interface Rep { x: Axe; y: Axe }

/** Niveau 1 : coordonnées positives. Niveau 2 : les quatre régions du repère. Niveau 3 : décimaux ou graduations différentes sur les deux axes. */
function repereAuHasard(niv: number): Rep {
  if (niv <= 1) return { x: [0, choix([6, 8, 10]), 1], y: [0, choix([5, 6]), 1] }
  if (niv === 2) return choix<Rep>([{ x: [-6, 6, 1], y: [-5, 5, 1] }, { x: [-5, 5, 1], y: [-4, 4, 1] }, { x: [-7, 7, 1], y: [-4, 4, 1] }])
  return choix<Rep>([
    { x: [-3, 3, 0.5], y: [-2, 2, 0.5] },
    { x: [-2.5, 2.5, 0.5], y: [-4, 4, 1] },
    { x: [-1, 1, 0.2], y: [-2, 2, 0.5] },
    { x: [-10, 10, 2], y: [-20, 20, 5] },
    { x: [-5, 5, 1], y: [-40, 40, 10] },
    { x: [-50, 50, 10], y: [-8, 8, 2] },
  ])
}

/** Les graduations d'un axe, sans les deux bords. */
const dedans = (a: Axe) => graduations(a[0], a[1], a[2]).slice(1, -1)
const memeDistance = (a: number, b: number) => egal(Math.abs(a), Math.abs(b))
/** Deux points assez éloignés pour que leurs noms ne se gênent pas. */
const loin = (r: Rep, a: Pt, b: Pt) => Math.abs(a[0] - b[0]) > 1.5 * r.x[2] || Math.abs(a[1] - b[1]) > 1.5 * r.y[2]
const ecrire = (p: Pt) => `(${nb(p[0])} ; ${nb(p[1])})`
const LETTRES = 'ABCDEFGHKLMNPRST'.split('')

/**
 * Un point du quadrillage. Son abscisse et son ordonnée n'ont jamais la même distance à zéro : ainsi, une inversion se reconnaît toujours.
 * Dès le niveau 2, une fois sur cinq, le point est sur un axe.
 */
function pointAuHasard(r: Rep, niv: number): Pt {
  const xs = dedans(r.x), ys = dedans(r.y)
  const decimal = !Number.isInteger(r.x[2]) || !Number.isInteger(r.y[2])
  const surAxe = niv >= 2 && Math.random() < 0.2
  for (let essai = 0; essai < 500; essai++) {
    const x = choix(xs), y = choix(ys)
    if (memeDistance(x, y)) continue
    if (surAxe !== (x === 0 || y === 0)) continue
    if (niv === 2 && !surAxe && x > 0 && y > 0) continue
    if (niv >= 3 && decimal && !surAxe && Number.isInteger(x) && Number.isInteger(y)) continue
    return [x, y]
  }
  return [xs[0], ys[ys.length - 1]]
}

/** Un autre point du quadrillage, à l'écart de ceux qui sont déjà pris. */
function autrePoint(r: Rep, pris: Pt[]): Pt {
  const xs = dedans(r.x), ys = dedans(r.y)
  for (let essai = 0; essai < 500; essai++) {
    const q: Pt = [choix(xs), choix(ys)]
    if (pris.every((o) => loin(r, o, q))) return q
  }
  return [xs[0], ys[0]]
}

/**
 * Vérifie un couple de coordonnées (tapé ou cliqué) et reconnaît : l'inversion, une erreur de signe, une écriture illisible,
 * et, quand une graduation ne vaut pas 1 (« pas »), des graduations comptées au lieu d'être lues.
 */
function verifCouple(x: number, y: number, o: { err?: string; errInverse?: string; pas?: [number, number]; placer?: boolean } = {}) {
  const errInverse = o.errInverse ?? 'reperage-inverse'
  const base = couple(x, y, o.err ?? 'lecture', errInverse)
  return (rep: string): Verdict => {
    const net = rep.trim().replace(/^[A-Za-z]\s*(?=\()/, '')
    const v = base(net)
    if (v.ok || v.err === errInverse) return v
    const r = lireCouple(net)
    if (!r) return { ok: false, err: 'reperage-ecriture' }
    if (memeDistance(r[0], x) && memeDistance(r[1], y)) return { ok: false, err: 'reperage-signe' }
    if (memeDistance(r[0], y) && memeDistance(r[1], x)) return { ok: false, err: errInverse }
    if (o.pas && !(o.pas[0] === 1 && o.pas[1] === 1)) {
      const fx = o.placer ? x * o.pas[0] : x / o.pas[0], fy = o.placer ? y * o.pas[1] : y / o.pas[1]
      if ((egal(r[0], x) || egal(r[0], fx)) && (egal(r[1], y) || egal(r[1], fy))) return { ok: false, err: 'reperage-pas' }
    }
    return v
  }
}

const TOUCHES_COUPLE = ['(', '−', ',', ';', ')']

function expliquerLecture(nom: string, [x, y]: Pt): string {
  const signeX = x < 0 ? ', négative car à gauche de l\'origine' : ''
  const signeY = y < 0 ? ', négative car sous l\'origine' : ''
  const lecture =
    x === 0 ? `${nom} est sur l'axe vertical, l'axe des ordonnées : son abscisse est 0. Sur cet axe, on lit son ordonnée, ${nb(y)}${signeY}.`
    : y === 0 ? `${nom} est sur l'axe horizontal, l'axe des abscisses : on y lit son abscisse, ${nb(x)}${signeX}. Il n'est ni au-dessus ni en dessous de l'origine : son ordonnée est 0.`
    : `Depuis ${nom}, rejoins tout droit l'axe horizontal : tu y lis l'abscisse ${nb(x)}${signeX}. Rejoins ensuite tout droit l'axe vertical : tu y lis l'ordonnée ${nb(y)}${signeY}.`
  return `${lecture} L'abscisse s'écrit en premier : ${nom}${ecrire([x, y])}.`
}

function expliquerPlacement([x, y]: Pt): string {
  const h = x === 0
    ? 'L\'abscisse est 0 : on reste sur l\'axe vertical.'
    : `L'abscisse est ${nb(x)} : sur l'axe horizontal, on va jusqu'à ${nb(x)}, à ${x < 0 ? 'gauche' : 'droite'} de l'origine.`
  const v = y === 0
    ? 'L\'ordonnée est 0 : on reste sur l\'axe horizontal.'
    : `L'ordonnée est ${nb(y)} : on ${y < 0 ? 'descend' : 'monte'} ${x === 0 ? '' : 'ensuite '}jusqu'au niveau ${nb(y)} de l'axe vertical.`
  return `Pars de l'origine. ${h} ${v}`
}

const planLire: Generateur = (niv) => {
  const r = repereAuHasard(niv)
  const p = pointAuHasard(r, niv)
  const [x, y] = p
  const [nom, n2, n3] = melange(LETTRES)
  // Le point « inversé » est affiché lui aussi quand il tient dans le repère : il faut vraiment choisir.
  const inverse: Pt = [y, x]
  const inverseVisible = dedans(r.x).some((v) => egal(v, y)) && dedans(r.y).some((v) => egal(v, x))
  const autres: Pt[] = [inverseVisible ? inverse : autrePoint(r, [p])]
  autres.push(autrePoint(r, [p, ...autres]))
  const consigne = choix([
    `Quelles sont les coordonnées du point ${nom} ?`,
    `Écran radar de la station : quelles sont les coordonnées de l'astéroïde ${nom} ?`,
    `Carte au trésor d'une lune de Saturne : quelles sont les coordonnées du coffre ${nom} ?`,
    `Carte d'un jeu vidéo : quelles sont les coordonnées de la clé ${nom} ?`,
    `Terrain d'entraînement vu du ciel : quelles sont les coordonnées du joueur ${nom} ?`,
  ])
  return {
    gen: 'reperage-plan-lire', obj: O(2), kind: 'texte',
    consigne,
    figure: { type: 'repere', x: r.x, y: r.y, points: melange([{ p, nom }, { p: autres[0], nom: n2 }, { p: autres[1], nom: n3 }]) },
    aide: niv <= 1 ? '( abscisse ; ordonnée )' : '( … ; … )',
    touches: TOUCHES_COUPLE,
    attendu: ecrire(p),
    verifier: verifCouple(x, y, { pas: [r.x[2], r.y[2]] }),
    explication: `${expliquerLecture(nom, p)}${inverseVisible ? ` Ne le confonds pas avec ${n2}${ecrire(inverse)}.` : ''}`,
    indice: 'L\'abscisse se lit sur l\'axe horizontal, l\'ordonnée sur l\'axe vertical. On écrit l\'abscisse en premier.',
  }
}

const planPlacer: Generateur = (niv) => {
  const r = repereAuHasard(niv)
  const p = pointAuHasard(r, niv)
  const c = ecrire(p)
  return {
    gen: 'reperage-plan-placer', obj: O(2), kind: 'point',
    consigne: choix([
      `Place le point de coordonnées ${c}.`,
      `Radar : un astéroïde est signalé au point de coordonnées ${c}. Clique sur sa position.`,
      `Carte au trésor d'une lune de Saturne : le coffre est enterré au point de coordonnées ${c}. Clique à cet endroit.`,
      `Jeu vidéo : la clé du donjon apparaît au point de coordonnées ${c}. Clique dessus.`,
      `Entraînement de foot : le coach pose un plot au point de coordonnées ${c}. Clique à cet endroit.`,
    ]),
    figure: { type: 'repere', x: r.x, y: r.y },
    attendu: c,
    solution: `${p[0]};${p[1]}`,
    verifier: verifCouple(p[0], p[1], { pas: [r.x[2], r.y[2]], placer: true }),
    explication: expliquerPlacement(p),
    indice: 'Le premier nombre est l\'abscisse : il se lit sur l\'axe horizontal. Le second est l\'ordonnée : il se lit sur l\'axe vertical.',
  }
}

// Le vocabulaire : abscisse, ordonnée, origine, axes — sans figure, pour raisonner sur les nombres seuls.

const CHOIX_AXES = ['Uniquement sur l\'axe des abscisses', 'Uniquement sur l\'axe des ordonnées', 'Sur les deux axes à la fois', 'Sur aucun des deux axes']
const zone = (x: number, y: number) => `${x > 0 ? 'À droite' : 'À gauche'} et ${y > 0 ? 'au-dessus' : 'en dessous'}`

const planMots: Generateur = (niv) => {
  const nom = choix(LETTRES)
  const coord = () => (niv <= 1 ? alea(1, 9) : niv === 2 ? (pile() ? 1 : -1) * alea(1, 12) : ((pile() ? 1 : -1) * alea(1, 95)) / 10)
  let x = coord(), y = coord()
  while (memeDistance(x, y)) y = coord()
  if (niv === 2 && x > 0 && y > 0) { if (pile()) x = -x; else y = -y }
  const forme = niv <= 1 ? choix(['une', 'une', 'ecrire']) : niv === 2 ? choix(['une', 'ecrire', 'axe', 'zone']) : choix(['ecrire', 'axe', 'sur-axe', 'zone'])
  const commun = { gen: 'reperage-plan-mots', obj: O(2) }

  if (forme === 'une') {
    const abscisse = pile()
    const v = abscisse ? x : y, autre = abscisse ? y : x
    const debut = choix([
      `Le point ${nom} a pour coordonnées ${ecrire([x, y])}.`,
      `Radar de la station : un vaisseau est repéré au point de coordonnées ${ecrire([x, y])}.`,
      `Dans ton jeu, le trésor est caché au point de coordonnées ${ecrire([x, y])}.`,
    ])
    return {
      ...commun, kind: 'nombre',
      consigne: `${debut} Quelle est son ${abscisse ? 'abscisse' : 'ordonnée'} ?`,
      attendu: nb(v),
      verifier: numerique(v, (r) => (egal(r, autre) ? 'reperage-inverse' : egal(r, -v) ? 'reperage-signe' : 'vocabulaire')),
      explication: `Dans ${ecrire([x, y])}, le premier nombre est l'abscisse (lue sur l'axe horizontal) et le second est l'ordonnée (lue sur l'axe vertical). L'${abscisse ? 'abscisse' : 'ordonnée'} est donc ${nb(v)}.`,
      indice: 'Abscisse en premier, ordonnée en second.',
    }
  }

  if (forme === 'ecrire') {
    const retourne = niv >= 2 && pile()
    return {
      ...commun, kind: 'texte',
      consigne: retourne
        ? `Le point ${nom} a pour ordonnée ${nb(y)} et pour abscisse ${nb(x)}. Écris ses coordonnées.`
        : `Le point ${nom} a pour abscisse ${nb(x)} et pour ordonnée ${nb(y)}. Écris ses coordonnées.`,
      aide: '( … ; … )',
      touches: TOUCHES_COUPLE,
      attendu: ecrire([x, y]),
      verifier: verifCouple(x, y, { err: 'reperage-ecriture' }),
      explication: `On écrit toujours l'abscisse en premier, puis l'ordonnée, entre parenthèses et séparées par un point-virgule : ${nom}${ecrire([x, y])}.${retourne ? ' L\'ordre des mots dans la phrase n\'y change rien.' : ''}`,
    }
  }

  if (forme === 'axe') {
    const cas = choix(['ord', 'ord', 'abs', 'abs', 'aucun', 'origine'])
    const p: Pt = cas === 'ord' ? [0, y] : cas === 'abs' ? [x, 0] : cas === 'aucun' ? [x, y] : [0, 0]
    const bonne = CHOIX_AXES[cas === 'abs' ? 0 : cas === 'ord' ? 1 : cas === 'origine' ? 2 : 3]
    const pourquoi =
      cas === 'ord' ? `L'abscisse de ${nom} est 0 : ${nom} n'est ni à gauche ni à droite de l'origine. Il est donc sur l'axe vertical, qui s'appelle l'axe des ordonnées.`
      : cas === 'abs' ? `L'ordonnée de ${nom} est 0 : ${nom} n'est ni au-dessus ni en dessous de l'origine. Il est donc sur l'axe horizontal, qui s'appelle l'axe des abscisses.`
      : cas === 'aucun' ? `Aucune des deux coordonnées de ${nom} n'est égale à 0 : ${nom} n'est sur aucun axe. Un point est sur un axe quand l'une de ses coordonnées vaut 0.`
      : `Les deux coordonnées de ${nom} valent 0 : ${nom} est l'origine du repère, le point où les deux axes se coupent.`
    return {
      ...commun, kind: 'qcm',
      consigne: `Où se trouve le point ${nom}${ecrire(p)} ?`,
      choix: CHOIX_AXES,
      attendu: bonne,
      verifier: qcm(bonne, 'reperage-axe'),
      explication: pourquoi,
      indice: 'Laquelle des deux coordonnées vaut 0 ? Un point d\'abscisse 0 n\'est ni à gauche ni à droite de l\'origine.',
    }
  }

  if (forme === 'sur-axe') {
    const cas = choix(['abs', 'abs', 'ord', 'ord', 'origine'])
    const p: Pt = cas === 'abs' ? [x, 0] : cas === 'ord' ? [0, y] : [0, 0]
    return {
      ...commun, kind: 'texte',
      consigne:
        cas === 'abs' ? `Un point de l'axe des abscisses a pour abscisse ${nb(x)}. Quelles sont ses coordonnées ?`
        : cas === 'ord' ? `Un point de l'axe des ordonnées a pour ordonnée ${nb(y)}. Quelles sont ses coordonnées ?`
        : 'Quelles sont les coordonnées de l\'origine du repère ?',
      aide: '( … ; … )',
      touches: TOUCHES_COUPLE,
      attendu: ecrire(p),
      verifier: verifCouple(p[0], p[1], { err: 'reperage-axe', errInverse: 'reperage-axe' }),
      explication:
        cas === 'abs' ? `L'axe des abscisses est l'axe horizontal : tous ses points ont pour ordonnée 0. Les coordonnées sont donc ${ecrire(p)}.`
        : cas === 'ord' ? `L'axe des ordonnées est l'axe vertical : tous ses points ont pour abscisse 0. Les coordonnées sont donc ${ecrire(p)}.`
        : 'L\'origine est le point où les deux axes se coupent : son abscisse et son ordonnée valent 0. Ses coordonnées sont (0 ; 0).',
    }
  }

  const bonne = zone(x, y)
  const inversee = zone(y, x)
  return {
    ...commun, kind: 'qcm',
    consigne: `Sans le placer, dis où se trouve le point ${nom}${ecrire([x, y])} par rapport à l'origine du repère.`,
    choix: ['À droite et au-dessus', 'À droite et en dessous', 'À gauche et au-dessus', 'À gauche et en dessous'],
    attendu: bonne,
    verifier: qcm(bonne, 'reperage-signe', inversee === bonne ? {} : { [inversee]: 'reperage-inverse' }),
    explication: `L'abscisse ${nb(x)} est ${x > 0 ? 'positive' : 'négative'} : ${nom} est à ${x > 0 ? 'droite' : 'gauche'} de l'origine. L'ordonnée ${nb(y)} est ${y > 0 ? 'positive' : 'négative'} : ${nom} est ${y > 0 ? 'au-dessus' : 'en dessous'}.`,
    indice: 'Le signe de l\'abscisse dit « gauche ou droite » ; le signe de l\'ordonnée dit « dessus ou dessous ».',
  }
}

// Les défis : raisonner avec les coordonnées sur une figure.

/** Quatre points : lequel a la même abscisse (ou la même ordonnée) que le premier ? */
function memeCoordonnee(niv: number): Question {
  const r = repereAuHasard(niv)
  const xs = dedans(r.x), ys = dedans(r.y)
  let a: Pt = [0, 0], s: Pt = [0, 0], t: Pt = [0, 0], u: Pt = [0, 0]
  do {
    a = [choix(xs), choix(ys)]
    s = [a[0], choix(ys)] // même abscisse que a
    t = [choix(xs), a[1]] // même ordonnée que a
    u = [choix(xs), choix(ys)]
  } while (
    Math.abs(s[1] - a[1]) < 1.5 * r.y[2] || Math.abs(t[0] - a[0]) < 1.5 * r.x[2]
    || egal(u[0], a[0]) || egal(u[1], a[1]) || !loin(r, u, a) || !loin(r, u, s) || !loin(r, u, t)
  )
  const [n0, nS, nT, nU] = melange(LETTRES)
  const abscisse = pile()
  const bonne = abscisse ? nS : nT, piege = abscisse ? nT : nS
  return {
    gen: 'reperage-plan-defi', obj: O(2), kind: 'qcm',
    consigne: `Quel point a la même ${abscisse ? 'abscisse' : 'ordonnée'} que le point ${n0} ?`,
    figure: { type: 'repere', x: r.x, y: r.y, points: melange([{ p: a, nom: n0 }, { p: s, nom: nS }, { p: t, nom: nT }, { p: u, nom: nU }]) },
    choix: [nS, nT, nU].sort(),
    attendu: bonne,
    verifier: qcm(bonne, 'lecture', { [piege]: 'reperage-inverse' }),
    explication: abscisse
      ? `${n0}${ecrire(a)} et ${nS}${ecrire(s)} ont la même abscisse, ${nb(a[0])} : ils sont l'un au-dessus de l'autre, sur la même ligne verticale. ${nT}${ecrire(t)} a la même ordonnée que ${n0}, pas la même abscisse.`
      : `${n0}${ecrire(a)} et ${nT}${ecrire(t)} ont la même ordonnée, ${nb(a[1])} : ils sont côte à côte, sur la même ligne horizontale. ${nS}${ecrire(s)} a la même abscisse que ${n0}, pas la même ordonnée.`,
    indice: abscisse ? 'L\'abscisse se lit sur l\'axe horizontal : deux points de même abscisse sont à la verticale l\'un de l\'autre.' : 'L\'ordonnée se lit sur l\'axe vertical : deux points de même ordonnée sont à la même hauteur.',
  }
}

/** Trois sommets d'un rectangle aux côtés parallèles aux axes : où est le quatrième ? */
function quatriemeSommet(niv: number): Question {
  const r = repereAuHasard(niv)
  const xs = dedans(r.x), ys = dedans(r.y)
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, parLHorizontale = true, d: Pt = [0, 0]
  do {
    x1 = choix(xs); x2 = choix(xs); y1 = choix(ys); y2 = choix(ys)
    parLHorizontale = pile()
    d = parLHorizontale ? [x1, y2] : [x2, y1]
  } while (Math.abs(x1 - x2) < 1.5 * r.x[2] || Math.abs(y1 - y2) < 1.5 * r.y[2] || memeDistance(d[0], d[1]) || (niv === 2 && d[0] > 0 && d[1] > 0))
  const a: Pt = [x1, y1], b: Pt = parLHorizontale ? [x2, y1] : [x1, y2], c: Pt = [x2, y2]
  const [auDessus, aCote] = parLHorizontale ? ['A', 'C'] : ['C', 'A']
  return {
    gen: 'reperage-plan-defi', obj: O(2), kind: 'point',
    consigne: choix([
      'A, B et C sont trois sommets du rectangle ABCD. Clique à l\'endroit du sommet D.',
      'Les éclaireurs délimitent une zone d\'atterrissage rectangulaire ABCD. Les balises A, B et C sont posées : clique à l\'endroit de la balise D.',
      'Un terrain rectangulaire ABCD est tracé pour l\'entraînement. Les piquets A, B et C sont plantés : clique à l\'endroit du piquet D.',
    ]),
    figure: { type: 'repere', x: r.x, y: r.y, points: [{ p: a, nom: 'A' }, { p: b, nom: 'B' }, { p: c, nom: 'C' }], lignes: [{ pts: [a, b, c], couleur: 'cyan' }] },
    attendu: ecrire(d),
    solution: `${d[0]};${d[1]}`,
    verifier: verifCouple(d[0], d[1]),
    explication: `Les côtés du rectangle suivent le quadrillage. D est à la verticale de ${auDessus} : il a la même abscisse, ${nb(d[0])}. D est à l'horizontale de ${aCote} : il a la même ordonnée, ${nb(d[1])}. Donc D${ecrire(d)}.`,
    indice: 'Dans ce rectangle, D est aligné verticalement avec un sommet et horizontalement avec un autre.',
  }
}

/** Un déplacement depuis un point : vers la droite l'abscisse augmente, vers le haut l'ordonnée augmente. */
function deplacement(niv: number): Question {
  const r = repereAuHasard(niv)
  const xs = dedans(r.x), ys = dedans(r.y)
  let a: Pt = [0, 0], b: Pt = [0, 0]
  do {
    a = [choix(xs), choix(ys)]
    b = [choix(xs), choix(ys)]
  } while (egal(a[0], b[0]) || egal(a[1], b[1]) || memeDistance(b[0], b[1]) || (niv === 2 && a[0] * b[0] > 0 && a[1] * b[1] > 0))
  const dx = arrondi(b[0] - a[0]), dy = arrondi(b[1] - a[1])
  const nom = choix(LETTRES)
  const unites = (v: number) => `${nb(Math.abs(v))} unité${Math.abs(v) >= 2 ? 's' : ''}`
  const base = verifCouple(b[0], b[1])
  return {
    gen: 'reperage-plan-defi', obj: O(2), kind: 'point',
    consigne: `${choix(['Le vaisseau', 'Le robot explorateur', 'Dans ton jeu, le héros'])} part du point ${nom}. Il se déplace de ${unites(dx)} vers la ${dx > 0 ? 'droite' : 'gauche'}, puis de ${unites(dy)} vers le ${dy > 0 ? 'haut' : 'bas'}. Clique sur son point d'arrivée.`,
    figure: { type: 'repere', x: r.x, y: r.y, points: [{ p: a, nom }] },
    attendu: ecrire(b),
    solution: `${b[0]};${b[1]}`,
    verifier: (rep) => {
      const v = base(rep)
      const q = lireCouple(rep)
      if (v.ok || !q) return v
      const est = (x: number, y: number) => egal(q[0], x) && egal(q[1], y)
      if (est(a[0] - dx, b[1]) || est(b[0], a[1] - dy) || est(a[0] - dx, a[1] - dy)) return { ok: false, err: 'reperage-sens' }
      if (est(a[0] + dy, a[1] + dx)) return { ok: false, err: 'reperage-inverse' }
      const fx = a[0] + dx * r.x[2], fy = a[1] + dy * r.y[2]
      if ((egal(q[0], b[0]) || egal(q[0], fx)) && (egal(q[1], b[1]) || egal(q[1], fy))) return { ok: false, err: 'reperage-pas' }
      return v
    },
    explication: `${nom} a pour coordonnées ${ecrire(a)}. Vers la ${dx > 0 ? 'droite, l\'abscisse augmente' : 'gauche, l\'abscisse diminue'} : ${nb(a[0])} ${dx > 0 ? '+' : '−'} ${nb(Math.abs(dx))} = ${nb(b[0])}. Vers le ${dy > 0 ? 'haut, l\'ordonnée augmente' : 'bas, l\'ordonnée diminue'} : ${nb(a[1])} ${dy > 0 ? '+' : '−'} ${nb(Math.abs(dy))} = ${nb(b[1])}. Arrivée : ${ecrire(b)}.`,
    indice: 'Un déplacement vers la droite ou la gauche change l\'abscisse ; vers le haut ou le bas, il change l\'ordonnée. Regarde ce que vaut une graduation sur chaque axe.',
  }
}

const planDefi: Generateur = (niv) => choix([memeCoordonnee, quatriemeSommet, deplacement])(niv)

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  'reperage-droite-lire': droiteLire, 'reperage-droite-placer': droitePlacer, 'reperage-droite-pas': droitePas,
  'reperage-plan-lire': planLire, 'reperage-plan-placer': planPlacer, 'reperage-plan-mots': planMots, 'reperage-plan-defi': planDefi,
  'reperage-auto-lire': autoLire, 'reperage-auto-placer': autoPlacer,
}

/** Pour chaque objectif, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['reperage-droite-lire', 'reperage-droite-placer', 'reperage-droite-pas'],
  [O(2)]: ['reperage-plan-lire', 'reperage-plan-placer', 'reperage-plan-mots', 'reperage-plan-defi'],
  [O('a1')]: ['reperage-auto-lire'],
  [O('a2')]: ['reperage-auto-placer'],
}

export const AUTOMATISMES = [O('a1'), O('a2')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les neuf questions du test de départ : la droite graduée (entiers puis décimaux), puis le repère du plan. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O(1), 1, 'reperage-droite-lire'), questionPour(O(1), 1, 'reperage-droite-placer'), questionPour(O(1), 2, 'reperage-droite-pas'),
    questionPour(O(1), 2, 'reperage-droite-lire'),
    questionPour(O(2), 1, 'reperage-plan-lire'), questionPour(O(2), 1, 'reperage-plan-placer'), questionPour(O(2), 1, 'reperage-plan-mots'),
    questionPour(O(2), 2, 'reperage-plan-lire'), questionPour(O(2), 2, 'reperage-plan-placer'),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'Lire et placer sur la droite graduée',
  [O(2)]: 'Les coordonnées d\'un point du plan',
  [O('a1')]: 'Lire un décimal sur la demi-droite',
  [O('a2')]: 'Placer un décimal sur la demi-droite',
}
