// La mémoire de l'élève : tout ce que le logiciel retient, et comment il en déduit la suite.
// Elle est gardée dans le navigateur (localStorage) et peut être exportée en fichier.

import { useSyncExternalStore } from 'react'
import type { EtatObjectif, Memoire, Mode, Niveau, Tentative } from './types'
import { JOUR, aujourdhui } from './nombres'

const CLE = 'academie-kepler-v1'
/** Délais de révision, en jours : une notion acquise est redemandée de plus en plus tard. */
const DELAIS = [1, 3, 7, 21, 60]
/** Nombre de bonnes réponses d'affilée pour qu'un objectif soit « acquis ». */
export const SERIE_ACQUIS = 4

const vide = (): Memoire => ({
  version: 1,
  profil: null,
  objectifs: {},
  tentatives: [],
  missions: {},
  ecrits: [],
  oraux: [],
  cartes: [],
  xp: 0,
  jours: {},
  diagnostics: {},
  papier: {},
})

function charger(): Memoire {
  try {
    const brut = localStorage.getItem(CLE)
    if (brut) return { ...vide(), ...JSON.parse(brut) }
  } catch {
    /* mémoire illisible : on repart de zéro sans effacer l'ancienne clé */
  }
  return vide()
}

let memoire: Memoire = charger()
const abonnes = new Set<() => void>()

export function useMemoire(): Memoire {
  return useSyncExternalStore(
    (f) => {
      abonnes.add(f)
      return () => abonnes.delete(f)
    },
    () => memoire,
    () => memoire,
  )
}

export const lireMemoire = () => memoire

let apresModification: (() => void) | null = null
/** La version en ligne s'abonne ici pour envoyer la mémoire au serveur après chaque action. */
export function surModification(f: () => void) { apresModification = f }

/** « sansEnvoi » : la modification est gardée mais ne déclenche pas d'envoi au serveur (compteur de temps). */
export function modifier(f: (m: Memoire) => void, options: { sansEnvoi?: boolean; sansDate?: boolean } = {}) {
  const copie: Memoire = structuredClone(memoire)
  f(copie)
  if (!options.sansDate) copie.majLe = Date.now()
  memoire = copie
  try {
    localStorage.setItem(CLE, JSON.stringify(memoire))
  } catch {
    /* stockage plein ou interdit : la séance continue en mémoire vive */
  }
  abonnes.forEach((f) => f())
  if (!options.sansEnvoi && !options.sansDate) apresModification?.()
}

/** Remplace toute la mémoire par une copie reçue du serveur, sans la renvoyer. */
export function remplacer(m: Memoire) {
  modifier((cible) => Object.assign(cible, vide(), m), { sansDate: true })
}

export const etatInitial = (): EtatObjectif => ({
  niveau: 0,
  serie: 0,
  essais: 0,
  reussites: 0,
  intervalle: 0,
  prochaine: 0,
  echecs: 0,
  erreurs: {},
})

export const etatDe = (m: Memoire, obj: string): EtatObjectif => m.objectifs[obj] ?? etatInitial()

function jour(m: Memoire) {
  const j = aujourdhui()
  m.jours[j] ??= { sec: 0, xp: 0 }
  return m.jours[j]
}

export function gagnerXp(m: Memoire, n: number) {
  m.xp += n
  jour(m).xp += n
}

/** Enregistre une réponse et met à jour l'état de l'objectif. Rend le niveau avant et après. */
export function enregistrer(t: Omit<Tentative, 't'>): { avant: Niveau; apres: Niveau } {
  let avant: Niveau = 0
  let apres: Niveau = 0
  modifier((m) => {
    const maintenant = Date.now()
    m.tentatives.push({ ...t, t: maintenant })
    if (m.tentatives.length > 2500) m.tentatives.splice(0, m.tentatives.length - 2500)
    const e = (m.objectifs[t.obj] ??= etatInitial())
    avant = e.niveau
    e.essais++
    if (t.mode === 'diagnostic') {
      // Le test de départ ne valide rien : il donne seulement de l'avance (ou note l'erreur).
      if (t.ok) {
        e.reussites++
        e.serie = Math.max(e.serie, SERIE_ACQUIS - 1)
      } else if (t.err) e.erreurs[t.err] = (e.erreurs[t.err] ?? 0) + 1
      apres = e.niveau
      return
    }
    const enRevision = e.niveau >= 2 && maintenant >= e.prochaine
    if (t.ok) {
      e.reussites++
      e.serie++
      e.echecs = 0
      gagnerXp(m, 10)
      if (e.niveau === 0) e.niveau = 1
      if (e.niveau === 1 && e.serie >= SERIE_ACQUIS) {
        e.niveau = 2
        e.intervalle = DELAIS[0]
        e.prochaine = maintenant + DELAIS[0] * JOUR
        gagnerXp(m, 20)
      } else if (enRevision) {
        const i = DELAIS.indexOf(e.intervalle)
        e.intervalle = DELAIS[Math.min(i + 1, DELAIS.length - 1)]
        e.prochaine = maintenant + e.intervalle * JOUR
        if (e.intervalle >= 7) e.niveau = 3
      }
    } else {
      e.serie = 0
      e.echecs++
      gagnerXp(m, 2)
      if (t.err) e.erreurs[t.err] = (e.erreurs[t.err] ?? 0) + 1
      if (e.niveau === 0) e.niveau = 1
      if (e.niveau >= 2) {
        e.intervalle = DELAIS[0]
        e.prochaine = maintenant + DELAIS[0] * JOUR
        if (e.echecs >= 2) e.niveau = 1
      }
    }
    apres = e.niveau
  })
  return { avant, apres }
}

/** Objectifs acquis dont la date de révision est arrivée. */
export function aReviser(m: Memoire, t = Date.now()): string[] {
  return Object.entries(m.objectifs)
    .filter(([, e]) => e.niveau >= 2 && e.prochaine <= t)
    .sort((a, b) => a[1].prochaine - b[1].prochaine)
    .map(([id]) => id)
}

/** Nombre de jours d'affilée (jusqu'à aujourd'hui ou hier) où l'élève a travaillé. */
export function serieDeJours(m: Memoire): number {
  let n = 0
  let t = Date.now()
  if (!m.jours[aujourdhui(t)]?.xp) t -= JOUR
  while (m.jours[aujourdhui(t)]?.xp) {
    n++
    t -= JOUR
  }
  return n
}

/** Le grade affiché, calculé à partir des points d'expérience. */
export function grade(xp: number) {
  const GRADES = ['Cadet', 'Éclaireur', 'Navigateur', 'Pilote', 'Capitaine', 'Commandant', 'Amiral']
  const palier = 1000
  const rang = Math.min(Math.floor(xp / palier), GRADES.length - 1)
  return { nom: GRADES[rang], rang, dans: xp - rang * palier, palier }
}

export function ajouterTemps(sec: number) {
  if (!memoire.profil) return
  modifier((m) => {
    jour(m).sec += sec
  }, { sansEnvoi: true })
}

export function exporter(): string {
  return JSON.stringify(memoire, null, 1)
}

export function importer(json: string): boolean {
  try {
    const m = JSON.parse(json)
    if (m?.version !== 1 || typeof m.objectifs !== 'object') return false
    modifier((cible) => Object.assign(cible, vide(), m))
    return true
  } catch {
    return false
  }
}

export function toutEffacer() {
  modifier((m) => Object.assign(m, vide()))
}

export type { Mode }
