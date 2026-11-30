// Fabriques de « verifier » : chaque question dit comment on reconnaît une bonne réponse,
// et, si possible, quelle erreur l'élève a faite (pour lui donner le bon conseil).

import type { Verdict } from './types'
import { egal, irreductible, lire } from './nombres'
import { analyser } from './algebre'

type Piege<T> = (r: T) => string | undefined

/** Réponse numérique. « piege » reconnaît une erreur typique ; « tolerance » accepte un écart (arrondis). */
export function numerique(attendu: number, piege?: Piege<number>, tolerance = 0) {
  return (rep: string): Verdict => {
    const r = lire(rep)
    if (r !== null && (egal(r, attendu) || Math.abs(r - attendu) <= tolerance + 1e-9)) return { ok: true }
    if (r === null) return { ok: false, err: 'calcul' }
    return { ok: false, err: piege?.(r) ?? 'calcul' }
  }
}

/** Choix unique : « erreurs » peut donner une étiquette d'erreur par mauvais choix. */
export function qcm(bonne: string, err: string, erreurs?: Record<string, string>) {
  return (rep: string): Verdict => (rep === bonne ? { ok: true } : { ok: false, err: erreurs?.[rep] ?? err })
}

/** Choix multiples : il faut cocher exactement les bons. */
export function multi(bonnes: string[], err: string) {
  const cible = [...bonnes].sort().join('|')
  return (rep: string): Verdict => (rep.split('|').filter(Boolean).sort().join('|') === cible ? { ok: true } : { ok: false, err })
}

/** Lit « 3/4 », « -3/4 », « 5 » (= 5/1). Rend null si illisible ou si le dénominateur est nul. */
export function lireFraction(rep: string): [number, number] | null {
  const net = rep.trim().replace(/[−–—]/g, '-').replace(/\s/g, '')
  const m = /^(-?\d+)(?:\/(-?\d+))?$/.exec(net)
  if (!m) return null
  const n = parseInt(m[1], 10), d = m[2] === undefined ? 1 : parseInt(m[2], 10)
  return d === 0 ? null : [n, d]
}

/**
 * Réponse sous forme de fraction (question de type « fraction », ou « texte »).
 * simplifiee : la fraction doit être irréductible, sinon l'erreur est « errNonSimplifiee ».
 */
export function fraction(n: number, d: number, options: { simplifiee?: boolean; err?: string; errNonSimplifiee?: string; piege?: Piege<[number, number]> } = {}) {
  const [cn, cd] = irreductible(n, d)
  return (rep: string): Verdict => {
    const r = lireFraction(rep)
    if (!r) return { ok: false, err: options.err ?? 'calcul' }
    const [rn, rd] = irreductible(r[0], r[1])
    if (rn === cn && rd === cd) {
      if (options.simplifiee && (Math.abs(r[0]) !== Math.abs(cn) || Math.abs(r[1]) !== Math.abs(cd))) return { ok: false, err: options.errNonSimplifiee ?? 'consigne' }
      return { ok: true }
    }
    return { ok: false, err: options.piege?.(r) ?? options.err ?? 'calcul' }
  }
}

/** Efface ce qui ne compte pas dans un texte court : majuscules, accents, espaces, ponctuation finale. */
export const normaliser = (s: string) =>
  s.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/[.;!]+$/, '')

/** Réponse en texte court : acceptée si elle correspond (sans tenir compte des accents ni des espaces) à l'une des formes données. */
export function texte(acceptees: string[], err = 'calcul', piege?: Piege<string>) {
  const formes = acceptees.map(normaliser)
  return (rep: string): Verdict => (formes.includes(normaliser(rep)) ? { ok: true } : { ok: false, err: piege?.(normaliser(rep)) ?? err })
}

/** Lit un couple de coordonnées : « (2 ; −3) », « 2;-3 », « 2 ; 3,5 ». */
export function lireCouple(rep: string): [number, number] | null {
  const morceaux = rep.trim().replace(/^\(|\)$/g, '').split(';')
  if (morceaux.length !== 2) return null
  const x = lire(morceaux[0]), y = lire(morceaux[1])
  return x === null || y === null ? null : [x, y]
}

/** Coordonnées d'un point (question « point », ou « texte » de la forme « (x ; y) »). L'inversion abscisse/ordonnée est reconnue. */
export function couple(x: number, y: number, err = 'calcul', errInverse?: string) {
  return (rep: string): Verdict => {
    const r = lireCouple(rep)
    if (r && egal(r[0], x) && egal(r[1], y)) return { ok: true }
    if (r && errInverse && egal(r[0], y) && egal(r[1], x)) return { ok: false, err: errInverse }
    return { ok: false, err }
  }
}

/**
 * Expression littérale à une variable : la réponse est juste si elle a la même valeur que « attendue » pour plusieurs nombres.
 * forme : exigence sur l'écriture —
 *   « reduite » : pas de parenthèses, au plus un terme par puissance de la variable (ex. 5x + 3) ;
 *   « developpee » : pas de parenthèses ; « factorisee » : l'expression est un produit avec des parenthèses.
 * Si la valeur est bonne mais pas la forme, l'erreur est « errForme ».
 */
export function expression(
  attendue: (x: number) => number,
  options: { variable?: string; forme?: 'reduite' | 'developpee' | 'factorisee'; err?: string; errForme?: string; piege?: (f: (x: number) => number) => string | undefined } = {},
) {
  const essais = [2, 3, -1.5, 0.5, 7, 10]
  return (rep: string): Verdict => {
    const a = analyser(rep, options.variable ?? 'x')
    if (!a) return { ok: false, err: options.err ?? 'calcul' }
    const juste = essais.every((x) => Math.abs(a.f(x) - attendue(x)) < 1e-6)
    if (!juste) return { ok: false, err: options.piege?.(a.f) ?? options.err ?? 'calcul' }
    const formeOk =
      !options.forme ? true
      : options.forme === 'reduite' ? !a.parentheses && a.reduite
      : options.forme === 'developpee' ? !a.parentheses
      : a.nature === 'produit' && a.parentheses
    return formeOk ? { ok: true } : { ok: false, err: options.errForme ?? 'consigne' }
  }
}
