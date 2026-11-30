// Point d'entrée du contenu : le programme officiel et tous les chapitres construits.
// Le reste du logiciel ne connaît que ce fichier ; il ne sait rien d'un chapitre en particulier.

import programmeMaths from './maths/programme.json'
import { CHAPITRES_MATHS } from './maths/registre'
import { ERREURS_COMMUNES, tirer } from './outils'
import type { FicheAImprimer, Manipulation, ModuleChapitre } from './types'
import type { CarteSavant, Mission, Question } from '../moteur/types'

export interface Objectif { id: string; titre: string; detail: string }
export interface Chapitre { id: string; titre: string; objectifs: Objectif[]; automatismes: string; prolongements: string }
export interface Partie { id: string; titre: string; intro: string; chapitres: Chapitre[] }

export const PROGRAMME = programmeMaths as Partie[]

/** Habillage des cinq parties du programme : un monde par partie. */
export const MONDES: Record<string, { monde: string; image: string; court: string }> = {
  'nombres-et-calculs': { monde: 'Mars', image: 'mars-globe', court: 'Nombres et calculs' },
  'espace-et-geometrie': { monde: 'Saturne', image: 'saturne', court: 'Espace et géométrie' },
  'organisation-et-gestion-de-donnees-et-probabilites': { monde: 'Terre', image: 'terre', court: 'Données et probabilités' },
  'proportionnalite-fonctions': { monde: 'Jupiter', image: 'jupiter', court: 'Proportionnalité, fonctions' },
  'la-pensee-informatique': { monde: 'Station orbitale', image: 'iss', court: 'Pensée informatique' },
}

const MODULES: ModuleChapitre[] = CHAPITRES_MATHS

/** Les chapitres jouables, par identifiant. */
export const CHAPITRES_OUVERTS: Record<string, { missions: Mission[]; automatismes: string[]; test: () => Question[]; image: string; pitch: string }> =
  Object.fromEntries(MODULES.map((c) => [c.id, { missions: c.missions, automatismes: c.automatismes, test: c.test, image: c.image, pitch: c.pitch }]))

const fusion = <T,>(champ: (c: ModuleChapitre) => Record<string, T>): Record<string, T> => Object.assign({}, ...MODULES.map(champ))

export const ERREURS: Record<string, { titre: string; conseil: string }> = { ...ERREURS_COMMUNES, ...fusion((c) => c.erreurs) }
export const CARTES: Record<string, CarteSavant> = fusion((c) => c.cartes)
export const WIDGETS: Record<string, Manipulation> = fusion((c) => c.manipulations)
export const FICHES: Record<string, FicheAImprimer> = fusion((c) => c.fiches)
const NOMS_COURTS: Record<string, string> = fusion((c) => c.nomsCourts)

export const TOUTES_LES_MISSIONS: Mission[] = MODULES.flatMap((c) => c.missions)
export const missionPar = (id: string) => TOUTES_LES_MISSIONS.find((m) => m.id === id)
export const chapitreDeMission = (id: string) => MODULES.find((c) => c.missions.some((m) => m.id === id))?.id

/** Le chapitre qui sait interroger sur un objectif (ou un automatisme). */
const moduleDe = (obj: string) => MODULES.find((c) => obj in c.parObjectif)

export function questionPour(obj: string, niveau: number): Question {
  const c = moduleDe(obj) ?? MODULES[0]
  return tirer(c.generateurs, c.parObjectif, obj, niveau)
}

export const peutQuestionner = (obj: string) => !!moduleDe(obj)

/** Le chapitre (identifiant) auquel appartient un objectif ou un automatisme. */
export const chapitreDeObjectif = (obj: string) => obj.slice(0, obj.lastIndexOf('.'))

const INDEX: Record<string, { objectif: Objectif; chapitre: Chapitre; partie: Partie }> = {}
for (const partie of PROGRAMME) for (const chapitre of partie.chapitres) for (const objectif of chapitre.objectifs) INDEX[objectif.id] = { objectif, chapitre, partie }

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const nomCourt = (id: string) => NOMS_COURTS[id] ?? INDEX[id]?.objectif.titre ?? id

export function titreObjectif(id: string): string {
  if (INDEX[id]) return INDEX[id].objectif.titre
  return NOMS_COURTS[id] ? `Automatisme : ${NOMS_COURTS[id].replace(/^Calcul mental : /, '')}` : id
}

export const chapitrePar = (id: string) => PROGRAMME.flatMap((p) => p.chapitres.map((c) => ({ chapitre: c, partie: p }))).find((x) => x.chapitre.id === id)

/** Les fiches à imprimer, regroupées par chapitre (dans l'ordre du programme). */
export const FICHES_PAR_CHAPITRE: { chapitre: string; fiches: [string, FicheAImprimer][] }[] = MODULES
  .filter((c) => Object.keys(c.fiches).length > 0)
  .map((c) => ({ chapitre: chapitrePar(c.id)?.chapitre.titre ?? c.id, fiches: Object.entries(c.fiches) }))

export type { CarteSavant, Mission }
