// Chapitre « Nombres relatifs » : les questions, fabriquées au hasard, et le diagnostic de chaque erreur.
// Chaque générateur est rattaché à un objectif officiel du programme (nombres-relatifs.1 à .13).

import type { Generateur, Question, Verdict } from '../../../moteur/types'
import { alea, choix, egal, fmt, lire, melange, par, pile, r2, relatif } from '../../../moteur/nombres'
import { tirer } from '../../outils'

const O = (n: number | string) => `nombres-relatifs.${n}`

/** Les erreurs que le logiciel sait reconnaître, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  signe: {
    titre: 'La bonne distance à zéro, mais pas le bon signe',
    conseil: 'Avant de calculer, demande-toi : le résultat sera-t-il positif ou négatif ?',
  },
  'add-distances': {
    titre: 'Tu as additionné les distances à zéro',
    conseil: 'Quand les signes sont contraires, les deux nombres se « combattent » : on soustrait les distances à zéro.',
  },
  'sous-distances': {
    titre: 'Tu as soustrait les distances à zéro',
    conseil: 'Quand les deux nombres ont le même signe, ils vont dans le même sens : on additionne les distances à zéro.',
  },
  'oppose-oublie': {
    titre: 'Tu as oublié de prendre l\'opposé',
    conseil: 'Soustraire un nombre, c\'est ajouter son opposé : a − b = a + (opposé de b).',
  },
  'ordre-negatifs': {
    titre: 'L\'ordre des nombres négatifs est inversé',
    conseil: 'Entre deux nombres négatifs, le plus grand est le plus proche de zéro : −2 > −7.',
  },
  ordre: {
    titre: 'L\'ordre n\'est pas le bon',
    conseil: 'Place les nombres sur la droite graduée dans ta tête : plus on va à droite, plus le nombre est grand.',
  },
  graduation: {
    titre: 'La lecture de la graduation est à revoir',
    conseil: 'Cherche d\'abord combien vaut l\'écart entre deux graduations, puis compte à partir de zéro.',
  },
  zero: {
    titre: 'Le cas particulier de zéro',
    conseil: 'Zéro est à la fois positif et négatif, mais il n\'est ni strictement positif ni strictement négatif.',
  },
  vocabulaire: {
    titre: 'Un mot du vocabulaire à revoir',
    conseil: 'Positif : supérieur ou égal à 0. Strictement positif : supérieur à 0. Pareil pour négatif.',
  },
  ecriture: {
    titre: 'Une règle d\'écriture à revoir',
    conseil: 'Deux signes ne se suivent jamais : on met des parenthèses. Et « + (−3) » devient « − 3 », « − (−3) » devient « + 3 ».',
  },
  calcul: {
    titre: 'Une erreur de calcul',
    conseil: 'Refais le calcul étape par étape, en écrivant chaque ligne dans ton cahier.',
  },
  modele: {
    titre: 'Le calcul choisi ne correspond pas à la situation',
    conseil: 'Relis l\'énoncé et dis avec tes mots ce qui se passe : est-ce que ça monte, est-ce que ça descend, cherche-t-on un écart ?',
  },
}

function numerique(attendu: number, piege?: (r: number) => string | undefined) {
  return (rep: string): Verdict => {
    const r = lire(rep)
    if (r !== null && egal(r, attendu)) return { ok: true }
    if (r === null) return { ok: false, err: 'calcul' }
    return { ok: false, err: piege?.(r) ?? (egal(r, -attendu) ? 'signe' : 'calcul') }
  }
}

const qcm = (bonne: string, err: string) => (rep: string): Verdict => (rep === bonne ? { ok: true } : { ok: false, err })

// ───────────────────────── Objectifs 1 et 4 : à quoi servent les relatifs ─────────────────────────

const contexte: Generateur = () => {
  const s = choix([
    () => {
      const n = alea(2, 9) * 10
      return { c: `Un sous-marin d'exploration se trouve à ${n} m sous le niveau de la mer. Quelle est son altitude ?`, v: -n, u: 'm', e: `Sous le niveau de la mer, l'altitude est négative : ${fmt(-n)} m.` }
    },
    () => {
      const n = alea(5, 90)
      return { c: `Sur la lune glacée Cryos, le thermomètre indique ${n} degrés au-dessous de zéro. Quelle température note-t-on ?`, v: -n, u: '°C', e: `Au-dessous de zéro, la température est négative : ${fmt(-n)} °C.` }
    },
    () => {
      const n = alea(12, 48) * 100
      return { c: `Un volcan martien culmine à ${n} m au-dessus du niveau de référence. Quelle est son altitude ?`, v: n, u: 'm', e: `Au-dessus du niveau de référence, l'altitude est positive : ${n} m.` }
    },
    () => ({ c: 'Vercingétorix se rend à Jules César à Alésia, 52 ans avant J.-C. Sur une frise chronologique, quelle année écrit-on ?', v: -52, u: '', e: 'Les années avant J.-C. s\'écrivent avec un nombre négatif : −52.' }),
    () => {
      const n = alea(1, 4)
      return { c: `Dans un immeuble, le parking est au ${n === 1 ? '1er' : `${n}e`} sous-sol. Quel nombre est écrit sur le bouton de l'ascenseur ?`, v: -n, u: '', e: `Les sous-sols sont sous le niveau 0 : le bouton porte le nombre ${fmt(-n)}.` }
    },
    () => {
      const n = alea(2, 9) * 5
      return { c: `Dans un jeu, tu commences à 0 point et tu perds ${n} points. Quel est ton score ?`, v: -n, u: 'points', e: `On descend de ${n} sous zéro : le score est ${fmt(-n)}.` }
    },
    () => {
      const n = alea(3, 12)
      return { c: `Un club de foot a encaissé ${n} buts de plus qu'il n'en a marqué. Quelle est sa différence de buts ?`, v: -n, u: '', e: `Plus de buts encaissés que marqués : la différence de buts est négative, ${fmt(-n)}.` }
    },
    () => {
      const n = alea(12, 30)
      return { c: `Dans la serre de la base, il fait ${n} degrés au-dessus de zéro. Quelle température note-t-on ?`, v: n, u: '°C', e: `Au-dessus de zéro, la température est positive : ${n} °C (on peut aussi écrire +${n} °C).` }
    },
  ])()
  return {
    gen: 'contexte',
    obj: O(4),
    consigne: s.c,
    kind: 'nombre',
    unite: s.u,
    attendu: `${fmt(s.v)}${s.u ? ` ${s.u}` : ''}`,
    verifier: numerique(s.v),
    explication: s.e,
    indice: 'Au-dessus ou au-dessous de zéro ? Le signe du nombre le dit.',
  }
}

const AFFIRMATIONS: { t: string; v: boolean; err: string; e: string; obj: number }[] = [
  { t: '−3 est un nombre strictement négatif.', v: true, err: 'vocabulaire', e: '−3 est inférieur à 0 : il est strictement négatif.', obj: 3 },
  { t: '0 est un nombre strictement positif.', v: false, err: 'zero', e: 'Strictement positif veut dire « supérieur à 0 ». Or 0 n\'est pas supérieur à 0.', obj: 3 },
  { t: '0 est à la fois positif et négatif.', v: true, err: 'zero', e: 'Positif veut dire « supérieur ou égal à 0 », négatif « inférieur ou égal à 0 » : 0 est les deux.', obj: 3 },
  { t: '2,5 est un nombre relatif.', v: true, err: 'vocabulaire', e: 'Les nombres relatifs sont les nombres positifs ET les nombres négatifs : 2,5 en fait partie.', obj: 1 },
  { t: 'Tous les nombres relatifs sont négatifs.', v: false, err: 'vocabulaire', e: 'Les nombres relatifs regroupent les positifs et les négatifs. 7 est un nombre relatif.', obj: 1 },
  { t: '−0,5 est un nombre positif.', v: false, err: 'vocabulaire', e: '−0,5 est inférieur à 0 : il est négatif (et même strictement négatif).', obj: 3 },
  { t: 'Un nombre strictement négatif est toujours inférieur à 0.', v: true, err: 'vocabulaire', e: 'C\'est la définition : strictement négatif veut dire inférieur à 0.', obj: 3 },
  { t: '+4 et 4 désignent le même nombre.', v: true, err: 'vocabulaire', e: 'Le signe + peut ne pas s\'écrire : +4 = 4.', obj: 1 },
  { t: 'Un nombre positif est toujours strictement positif.', v: false, err: 'zero', e: 'Contre-exemple : 0 est positif, mais il n\'est pas strictement positif.', obj: 3 },
  { t: '−12 est un nombre relatif.', v: true, err: 'vocabulaire', e: 'Les nombres négatifs comme −12 sont des nombres relatifs.', obj: 1 },
]

const vocabulaire: Generateur = (_niveau, obj) => {
  const liste = AFFIRMATIONS.filter((x) => O(x.obj) === obj)
  const a = choix(liste.length ? liste : AFFIRMATIONS)
  return {
    gen: 'vocabulaire',
    obj: O(a.obj),
    consigne: 'Vrai ou faux ?',
    calcul: a.t,
    kind: 'qcm',
    choix: ['Vrai', 'Faux'],
    attendu: a.v ? 'Vrai' : 'Faux',
    verifier: qcm(a.v ? 'Vrai' : 'Faux', a.err),
    explication: a.e,
  }
}

// ───────────────────────── Objectif 2 : opposé, distance à zéro ─────────────────────────

const oppose: Generateur = (niv) => {
  const x = relatif(niv, niv >= 3 ? 9 : 15)
  const forme = alea(1, 3)
  if (forme === 1)
    return {
      gen: 'oppose', obj: O(2), kind: 'nombre',
      consigne: `Quel est l'opposé de ${fmt(x)} ?`,
      attendu: fmt(-x),
      verifier: numerique(-x, (r) => (egal(r, x) ? 'signe' : undefined)),
      explication: `L'opposé de ${fmt(x)} est le nombre situé à la même distance de zéro, de l'autre côté : ${fmt(-x)}.`,
      indice: 'Même distance à zéro, signe contraire.',
    }
  if (forme === 2)
    return {
      gen: 'oppose', obj: O(2), kind: 'nombre',
      consigne: `Quelle est la distance à zéro (la valeur absolue) de ${fmt(x)} ?`,
      attendu: fmt(Math.abs(x)),
      verifier: numerique(Math.abs(x)),
      explication: `Sur la droite graduée, ${fmt(x)} est à ${fmt(Math.abs(x))} unité${Math.abs(x) >= 2 ? 's' : ''} de zéro. Une distance n'est jamais négative.`,
      indice: 'Une distance se compte en « pas » depuis zéro : elle est toujours positive.',
    }
  const d = Math.abs(x)
  return {
    gen: 'oppose', obj: O(2), kind: 'nombre',
    consigne: `Deux nombres différents ont pour distance à zéro ${fmt(d)}. L'un est ${fmt(d)}. Quel est l'autre ?`,
    attendu: fmt(-d),
    verifier: numerique(-d),
    explication: `Deux nombres ont la même distance à zéro quand ils sont opposés : l'autre nombre est ${fmt(-d)}.`,
  }
}

// ───────────────────────── Objectif 5 : la droite graduée ─────────────────────────

function droiteAuHasard(niv: number) {
  if (niv <= 1) return { min: -8, max: 8, pas: 1, etiquettes: [-5, 0, 5], point: choix([-7, -6, -4, -3, -2, -1, 2, 3, 4, 6, 7]) }
  if (niv === 2) return { min: -4, max: 4, pas: 0.5, etiquettes: [0, 1], point: choix([-3.5, -3, -2.5, -2, -1.5, -0.5, 1.5, 2.5, 3.5]) }
  return { min: -1.5, max: 1.5, pas: 0.1, etiquettes: [-1, 0, 1], point: choix([-1.3, -1.2, -0.8, -0.7, -0.4, -0.3, 0.6, 0.7, 1.2, 1.4]) }
}

const droiteLire: Generateur = (niv) => {
  const d = droiteAuHasard(niv)
  return {
    gen: 'droite-lire', obj: O(5), kind: 'droite-lire',
    consigne: 'Quelle est l\'abscisse du vaisseau ?',
    droite: d,
    attendu: fmt(d.point),
    verifier: numerique(d.point, (r) => (egal(r, -d.point) ? 'signe' : 'graduation')),
    explication: `Une graduation vaut ${fmt(d.pas)}. Le vaisseau est à ${fmt(Math.abs(d.point))} de zéro, du côté ${d.point < 0 ? 'gauche (négatif)' : 'droit (positif)'} : son abscisse est ${fmt(d.point)}.`,
    indice: 'Repère zéro, puis regarde de quel côté se trouve le vaisseau.',
  }
}

const droitePlacer: Generateur = (niv) => {
  const d = droiteAuHasard(niv)
  const cible = d.point
  return {
    gen: 'droite-placer', obj: O(5), kind: 'droite-placer',
    consigne: `Pose la balise sur le point d'abscisse ${fmt(cible)}.`,
    droite: { min: d.min, max: d.max, pas: d.pas, etiquettes: d.etiquettes },
    attendu: fmt(cible),
    verifier: numerique(cible, (r) => (egal(r, -cible) ? 'signe' : 'graduation')),
    explication: `Une graduation vaut ${fmt(d.pas)}. On part de zéro et on avance de ${fmt(Math.abs(cible))} vers la ${cible < 0 ? 'gauche, car le nombre est négatif' : 'droite, car le nombre est positif'}.`,
  }
}

// ───────────────────────── Objectif 6 : comparer, ranger ─────────────────────────

const comparer: Generateur = (niv) => {
  let a: number, b: number
  const forme = alea(1, 3)
  if (niv >= 3) {
    const e = -alea(1, 9)
    a = r2(e - alea(1, 9) / 10)
    b = pile() ? r2(e - alea(11, 89) / 100) : r2(e - alea(1, 9) / 10)
  } else if (forme === 1) {
    a = -alea(1, niv === 1 ? 9 : 40)
    b = -alea(1, niv === 1 ? 9 : 40)
  } else if (forme === 2) {
    a = -alea(1, 20)
    b = pile() ? 0 : alea(1, 9)
  } else {
    a = -alea(5, 30)
    b = alea(1, 4)
  }
  if (egal(a, b)) b = r2(b - 1)
  if (pile()) [a, b] = [b, a]
  const bonne = a < b ? '<' : '>'
  const deuxNegatifs = a <= 0 && b <= 0
  return {
    gen: 'comparer', obj: O(6), kind: 'qcm',
    consigne: 'Quel signe faut-il mettre entre les deux nombres ?',
    calcul: `${fmt(a)} … ${fmt(b)}`,
    choix: ['<', '>'],
    attendu: `${fmt(a)} ${bonne} ${fmt(b)}`,
    solution: bonne,
    verifier: qcm(bonne, deuxNegatifs ? 'ordre-negatifs' : 'ordre'),
    explication: `Sur la droite graduée, ${fmt(Math.min(a, b))} est à gauche de ${fmt(Math.max(a, b))}, donc ${fmt(Math.min(a, b))} < ${fmt(Math.max(a, b))}.${deuxNegatifs ? ' Entre deux nombres négatifs, le plus grand est le plus proche de zéro.' : ' Un nombre négatif est toujours plus petit qu\'un nombre positif.'}`,
    indice: 'Imagine les deux nombres sur la droite graduée : lequel est le plus à gauche ?',
  }
}

const ranger: Generateur = (niv) => {
  const n = niv <= 1 ? 4 : 5
  const pris = new Set<number>()
  while (pris.size < n) {
    const v = niv >= 3 ? r2(alea(-60, 30) / 10) : alea(niv <= 1 ? -9 : -30, niv <= 1 ? 6 : 15)
    pris.add(v)
  }
  if (![...pris].some((v) => v < -1)) pris.add(-alea(2, 9))
  const nombres = melange([...pris])
  const croissant = pile()
  const tri = [...nombres].sort((x, y) => (croissant ? x - y : y - x))
  return {
    gen: 'ranger', obj: O(6), kind: 'ordre',
    consigne: `Range ces nombres dans l'ordre ${croissant ? 'croissant (du plus petit au plus grand)' : 'décroissant (du plus grand au plus petit)'}.`,
    nombres,
    attendu: tri.map(fmt).join(croissant ? ' < ' : ' > '),
    solution: tri.join(';'),
    verifier: (rep) => {
      const r = rep.split(';').map(Number)
      if (r.length === tri.length && r.every((v, i) => egal(v, tri[i]))) return { ok: true }
      const neg = r.filter((v) => v < 0)
      const negTries = [...neg].sort((x, y) => (croissant ? x - y : y - x))
      return { ok: false, err: neg.some((v, i) => !egal(v, negTries[i])) ? 'ordre-negatifs' : 'ordre' }
    },
    explication: `Les négatifs sont plus petits que les positifs, et un négatif est d'autant plus petit qu'il est loin de zéro. On obtient : ${tri.map(fmt).join(croissant ? ' < ' : ' > ')}.`,
    indice: 'Commence par séparer les négatifs et les positifs.',
  }
}

// ───────────────────────── Objectifs 7 et 8 : additionner ─────────────────────────

function expliquerAddition(a: number, b: number): string {
  const da = Math.abs(a), db = Math.abs(b)
  if (a < 0 === b < 0)
    return `Les deux nombres ont le même signe (${a < 0 ? '−' : '+'}) : on additionne les distances à zéro, ${fmt(da)} + ${fmt(db)} = ${fmt(da + db)}, et on garde ce signe. Résultat : ${fmt(a + b)}.`
  const grand = da >= db ? a : b
  return `Les signes sont contraires : on soustrait les distances à zéro, ${fmt(Math.max(da, db))} − ${fmt(Math.min(da, db))} = ${fmt(Math.abs(da - db))}, et on prend le signe de ${fmt(grand)}, le plus éloigné de zéro. Résultat : ${fmt(a + b)}.`
}

const piegeAddition = (a: number, b: number) => (r: number) => {
  const da = Math.abs(a), db = Math.abs(b)
  if (egal(r, -(a + b))) return 'signe'
  if (a < 0 !== b < 0 && egal(Math.abs(r), da + db)) return 'add-distances'
  if (a < 0 === b < 0 && egal(Math.abs(r), Math.abs(da - db))) return 'sous-distances'
  return undefined
}

const add2: Generateur = (niv) => {
  let a = relatif(niv), b = relatif(niv)
  if (a > 0 && b > 0) a = -a
  if (egal(a, -b)) b = r2(b + (b > 0 ? 1 : -1))
  return {
    gen: 'add2', obj: O(7), kind: 'nombre',
    consigne: 'Calcule.',
    calcul: `${par(a)} + ${par(b)}`,
    attendu: fmt(a + b),
    verifier: numerique(r2(a + b), piegeAddition(a, b)),
    explication: expliquerAddition(a, b),
    indice: 'Même signe : on additionne les distances à zéro. Signes contraires : on les soustrait.',
  }
}

const addN: Generateur = (niv) => {
  const n = niv <= 1 ? 3 : 4
  const t = Array.from({ length: n }, () => relatif(Math.min(niv, 2), niv <= 1 ? 9 : 15))
  if (t.every((x) => x > 0)) t[1] = -t[1]
  if (t.every((x) => x < 0)) t[0] = -t[0]
  const pos = t.filter((x) => x > 0), neg = t.filter((x) => x < 0)
  const sp = pos.reduce((s, x) => s + x, 0), sn = neg.reduce((s, x) => s + x, 0)
  return {
    gen: 'addN', obj: O(8), kind: 'nombre',
    consigne: 'Calcule cette somme. Astuce : regroupe les positifs d\'un côté, les négatifs de l\'autre.',
    calcul: t.map(par).join(' + '),
    attendu: fmt(sp + sn),
    verifier: numerique(r2(sp + sn)),
    explication: `Positifs : ${pos.map(fmt).join(' + ')}${pos.length > 1 ? ` = ${fmt(sp)}` : ''}. Négatifs : ${neg.map(par).join(' + ')}${neg.length > 1 ? ` = ${fmt(sn)}` : ''}. Puis ${fmt(sp)} + ${par(sn)} = ${fmt(sp + sn)}.`,
  }
}

// ───────────────────────── Objectif 9 : soustraire ─────────────────────────

const sous: Generateur = (niv) => {
  const a = relatif(niv)
  let b = relatif(niv)
  if (a > 0 && b > 0 && a >= b) b = -b
  return {
    gen: 'sous', obj: O(9), kind: 'nombre',
    consigne: 'Calcule.',
    calcul: `${par(a)} − ${par(b)}`,
    attendu: fmt(a - b),
    verifier: numerique(r2(a - b), (r) => (egal(r, r2(a + b)) ? 'oppose-oublie' : egal(r, r2(b - a)) ? 'signe' : undefined)),
    explication: `Soustraire ${par(b)}, c'est ajouter son opposé ${par(-b)} : ${par(a)} − ${par(b)} = ${par(a)} + ${par(-b)} = ${fmt(a - b)}.`,
    indice: 'Transforme la soustraction en addition de l\'opposé, puis additionne.',
  }
}

// ───────────────────────── Objectifs 10, 11 et 12 : les écritures ─────────────────────────

const parentheses: Generateur = () => {
  const a = alea(2, 9), b = alea(2, 9)
  if (pile()) {
    const bonne = `${b} ${pile() ? '+' : '−'} (−${a})`
    return {
      gen: 'parentheses', obj: O(10), kind: 'qcm',
      consigne: 'Dans quelle écriture les parenthèses sont-elles indispensables ?',
      choix: melange([bonne, `(−${a}) + ${b}`, `(+${b}) − ${a}`]),
      attendu: bonne,
      verifier: qcm(bonne, 'ecriture'),
      explication: `Dans « ${bonne} », sans parenthèses deux signes se suivraient, ce qui ne s'écrit pas. Dans les deux autres écritures, on peut les enlever : −${a} + ${b} et ${b} − ${a}.`,
    }
  }
  const op = pile() ? '+' : '−'
  const bonne = `${b} ${op} (−${a})`
  return {
    gen: 'parentheses', obj: O(10), kind: 'qcm',
    consigne: 'Laquelle de ces écritures est correcte ?',
    choix: melange([bonne, `${b} ${op} −${a}`, `${b} (${op} −${a})`]),
    attendu: bonne,
    verifier: qcm(bonne, 'ecriture'),
    explication: `Deux signes ne se suivent jamais : on entoure le nombre négatif de parenthèses, ce qui donne ${bonne}.`,
  }
}

function sommeAParentheses() {
  const n = 3
  const termes = Array.from({ length: n }, (_, i) => ({ op: i === 0 ? 1 : pile() ? 1 : -1, v: relatif(1) }))
  if (termes.slice(1).every((t) => t.v > 0 && t.op === 1)) termes[1].v = -termes[1].v
  const longue = termes
    .map((t, i) => `${i === 0 ? '' : t.op === 1 ? ' + ' : ' − '}(${t.v > 0 ? '+' : ''}${fmt(t.v)})`)
    .join('')
  const effets = termes.map((t) => t.op * t.v)
  const courte = (e: number[]) => e.map((x, i) => (i === 0 ? fmt(x) : `${x < 0 ? ' − ' : ' + '}${fmt(Math.abs(x))}`)).join('')
  return { termes, longue, effets, courte }
}

const simplifier: Generateur = () => {
  const s = sommeAParentheses()
  const bonne = s.courte(s.effets)
  const fausses = new Set<string>()
  for (let i = 1; i < s.effets.length; i++) {
    const e = [...s.effets]
    e[i] = -e[i]
    fausses.add(s.courte(e))
  }
  fausses.add(s.courte(s.effets.map((x, i) => (i === 0 ? x : -x))))
  fausses.delete(bonne)
  const detail = s.termes.slice(1).map((t) => `« ${t.op === 1 ? '+' : '−'} (${t.v > 0 ? '+' : ''}${fmt(t.v)}) » devient « ${t.op * t.v < 0 ? '−' : '+'} ${fmt(Math.abs(t.v))} »`)
  return {
    gen: 'simplifier', obj: O(11), kind: 'qcm',
    consigne: 'Quelle écriture simplifiée est égale à cette somme ?',
    calcul: s.longue,
    choix: melange([bonne, ...[...fausses].slice(0, 3)]),
    attendu: bonne,
    verifier: qcm(bonne, 'ecriture'),
    explication: `${detail.join(' ; ')}. On obtient ${bonne}.`,
    indice: 'Ajouter un négatif revient à soustraire ; soustraire un négatif revient à ajouter.',
  }
}

const enchainer: Generateur = (niv) => {
  const n = niv <= 1 ? 3 : 4
  const e = Array.from({ length: n }, () => relatif(niv >= 3 ? 3 : 1, niv >= 3 ? 9 : 12))
  if (e.every((x) => x > 0)) e[1] = -e[1]
  const ecrit = e.map((x, i) => (i === 0 ? fmt(x) : `${x < 0 ? ' − ' : ' + '}${fmt(Math.abs(x))}`)).join('')
  const sp = e.filter((x) => x > 0).reduce((s, x) => s + x, 0)
  const sn = e.filter((x) => x < 0).reduce((s, x) => s - x, 0)
  return {
    gen: 'enchainer', obj: O(12), kind: 'nombre',
    consigne: 'Calcule.',
    calcul: ecrit,
    attendu: fmt(sp - sn),
    verifier: numerique(r2(sp - sn)),
    explication: `Total des nombres précédés de + (ou placés en tête sans signe) : ${fmt(sp)}. Total des nombres précédés de − : ${fmt(sn)}. Puis ${fmt(sp)} − ${fmt(sn)} = ${fmt(sp - sn)}.`,
    indice: 'Chaque nombre « voyage » avec le signe placé devant lui.',
  }
}

// ───────────────────────── Objectif 13 : problèmes ─────────────────────────

const probleme: Generateur = (niv) => {
  const p = choix([
    () => {
      const a = -alea(3, 18), d = alea(4, 25), monte = pile()
      const v = monte ? a + d : a - d
      return { c: `Sur la base Cryos, il fait ${fmt(a)} °C au lever du jour. Ensuite, la température ${monte ? 'monte' : 'descend'} de ${d} °C. Quelle température fait-il alors ?`, v, u: '°C', calc: `${fmt(a)} ${monte ? '+' : '−'} ${d} = ${fmt(v)}`, autre: monte ? a - d : a + d }
    },
    () => {
      const m = alea(18, 55), e = alea(18, 60)
      return { c: `Cette saison, ton club a marqué ${m} buts et en a encaissé ${e}. Quelle est sa différence de buts ?`, v: m - e, u: '', calc: `${m} − ${e} = ${fmt(m - e)}`, autre: e - m }
    },
    () => {
      const s = alea(2, 9) * 10, perd = alea(5, 14) * 10, g = alea(1, 6) * 5
      return { c: `Dans ton jeu, tu as ${s} points. Un piège t'en fait perdre ${perd}, puis tu en regagnes ${g}. Quel est ton score ?`, v: s - perd + g, u: 'points', calc: `${s} − ${perd} + ${g} = ${fmt(s - perd + g)}`, autre: s + perd + g }
    },
    () => {
      const h = alea(20, 88) * 100, f = alea(10, 109) * 100
      return { c: `Un sommet s'élève à ${h} m. Une fosse océanique descend à ${fmt(-f)} m. Quel est l'écart d'altitude entre les deux ?`, v: h + f, u: 'm', calc: `${h} − (${fmt(-f)}) = ${h} + ${f} = ${h + f}`, autre: h - f }
    },
    () => {
      const d = -alea(1, 4), n = alea(3, 9)
      return { c: `Tu prends l'ascenseur au niveau ${fmt(d)} et tu montes de ${n} étages. À quel niveau arrives-tu ?`, v: d + n, u: '', calc: `${fmt(d)} + ${n} = ${fmt(d + n)}`, autre: -(d + n) }
    },
    () => {
      const mars = -alea(40, 90), terre = alea(8, 22)
      return { c: `Il fait ${fmt(mars)} °C sur Mars et ${terre} °C sur Terre. De combien de degrés fait-il plus chaud sur Terre ?`, v: terre - mars, u: '°C', calc: `${terre} − (${fmt(mars)}) = ${terre} + ${-mars} = ${terre - mars}`, autre: terre + mars }
    },
    () => {
      const s = -alea(5, 30), r = alea(10, 60)
      return { c: `Ton compte de crédits galactiques est à ${fmt(s)}. Tu reçois ${r} crédits. Quel est ton nouveau solde ?`, v: s + r, u: 'crédits', calc: `${fmt(s)} + ${r} = ${fmt(s + r)}`, autre: s - r }
    },
  ])()
  return {
    gen: 'probleme', obj: O(13), kind: 'nombre',
    consigne: p.c,
    unite: p.u,
    attendu: `${fmt(p.v)}${p.u ? ` ${p.u}` : ''}`,
    verifier: numerique(p.v, (r) => (egal(r, p.autre) ? 'modele' : egal(r, -p.v) ? 'signe' : undefined)),
    explication: `Le calcul : ${p.calc}.`,
    indice: 'Écris d\'abord le calcul qui traduit la situation, puis effectue-le.',
  }
}

// ───────────────────────── Automatismes du chapitre ─────────────────────────

const autoDecimaux: Generateur = () => {
  const forme = alea(1, 3)
  if (forme === 1) {
    const a = alea(11, 79) / 10, b = alea(11, 79) / 10
    return { gen: 'auto-decimaux', obj: O('a1'), kind: 'nombre', consigne: 'Calcule de tête.', calcul: `${fmt(a)} + ${fmt(b)}`, attendu: fmt(a + b), verifier: numerique(r2(a + b)), explication: `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}. On additionne les unités, puis les dixièmes.` }
  }
  if (forme === 2) {
    const b = alea(2, 29) / 10, a = r2(b + alea(5, 60) / 10)
    return { gen: 'auto-decimaux', obj: O('a1'), kind: 'nombre', consigne: 'Calcule de tête.', calcul: `${fmt(a)} − ${fmt(b)}`, attendu: fmt(a - b), verifier: numerique(r2(a - b)), explication: `${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}.` }
  }
  const a = alea(2, 9) / 10, b = alea(2, 9)
  return { gen: 'auto-decimaux', obj: O('a1'), kind: 'nombre', consigne: 'Calcule de tête.', calcul: `${fmt(a)} × ${b}`, attendu: fmt(a * b), verifier: numerique(r2(a * b)), explication: `${a * 10} × ${b} = ${a * 10 * b}, donc ${fmt(a)} × ${b} = ${fmt(a * b)}.` }
}

const autoTrou: Generateur = () => {
  const a = alea(2, 30), c = a + alea(3, 40)
  return {
    gen: 'auto-trou', obj: O('a2'), kind: 'nombre',
    consigne: 'Quel nombre complète l\'égalité ?',
    calcul: `${a} + … = ${c}`,
    attendu: fmt(c - a),
    verifier: numerique(c - a),
    explication: `Une addition à trou se complète par une soustraction : ${c} − ${a} = ${c - a}.`,
  }
}

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  contexte, vocabulaire, oppose, 'droite-lire': droiteLire, 'droite-placer': droitePlacer, comparer, ranger,
  add2, addN, sous, parentheses, simplifier, enchainer, probleme, 'auto-decimaux': autoDecimaux, 'auto-trou': autoTrou,
}

/** Pour chaque objectif, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['vocabulaire', 'contexte'],
  [O(2)]: ['oppose'],
  [O(3)]: ['vocabulaire'],
  [O(4)]: ['contexte'],
  [O(5)]: ['droite-lire', 'droite-placer'],
  [O(6)]: ['comparer', 'ranger'],
  [O(7)]: ['add2'],
  [O(8)]: ['addN'],
  [O(9)]: ['sous'],
  [O(10)]: ['parentheses'],
  [O(11)]: ['simplifier'],
  [O(12)]: ['enchainer'],
  [O(13)]: ['probleme'],
  [O('a1')]: ['auto-decimaux'],
  [O('a2')]: ['auto-trou'],
}

export const AUTOMATISMES = [O('a1'), O('a2')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les dix questions du test de départ : une ou deux par grande idée du chapitre. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O(4), 1), questionPour(O(2), 1), questionPour(O(5), 1, 'droite-lire'), questionPour(O(6), 1, 'comparer'),
    questionPour(O(6), 2, 'ranger'), questionPour(O(7), 1), questionPour(O(7), 2), questionPour(O(9), 1),
    questionPour(O(11), 1), questionPour(O(13), 1),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'Reconnaître un nombre relatif',
  [O(2)]: 'Opposé et distance à zéro',
  [O(3)]: 'Positif, négatif, strictement…',
  [O(4)]: 'Les relatifs dans la vie réelle',
  [O(5)]: 'Se repérer sur la droite graduée',
  [O(6)]: 'Comparer et ranger',
  [O(7)]: 'Additionner deux relatifs',
  [O(8)]: 'Additionner plusieurs relatifs',
  [O(9)]: 'Soustraire un relatif',
  [O(10)]: 'Les parenthèses indispensables',
  [O(11)]: 'Simplifier une écriture',
  [O(12)]: 'Enchaîner additions et soustractions',
  [O(13)]: 'Résoudre des problèmes',
  [O('a1')]: 'Calcul mental : les décimaux',
  [O('a2')]: 'Calcul mental : l\'addition à trou',
}
