// Point d'entrée du contenu : le programme officiel et les chapitres déjà construits.
// Pour ajouter un chapitre ou une matière, on l'enregistre ici ; le moteur n'a pas à changer.

import programmeMaths from './maths/programme.json'
import * as relatifs from './maths/relatifs/exercices'
import { CARTES, MISSIONS as MISSIONS_RELATIFS, type CarteSavant, type Mission } from './maths/relatifs/missions'
import type { Question } from '../moteur/types'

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

/** Les chapitres jouables aujourd'hui. */
export const CHAPITRES_OUVERTS: Record<string, { missions: Mission[]; automatismes: string[]; test: () => Question[]; image: string; pitch: string }> = {
  'nombres-relatifs': {
    missions: MISSIONS_RELATIFS,
    automatismes: relatifs.AUTOMATISMES,
    test: relatifs.testDeDepart,
    image: 'europe-lune',
    pitch: 'Températures glaciales, profondeurs, scores négatifs : apprends à compter au-dessous de zéro.',
  },
}

export const ERREURS: Record<string, { titre: string; conseil: string }> = { ...relatifs.ERREURS }

export const TOUTES_LES_MISSIONS: Mission[] = Object.values(CHAPITRES_OUVERTS).flatMap((c) => c.missions)
export const missionPar = (id: string) => TOUTES_LES_MISSIONS.find((m) => m.id === id)
export const chapitreDeMission = (id: string) => Object.entries(CHAPITRES_OUVERTS).find(([, c]) => c.missions.some((m) => m.id === id))?.[0]

export function questionPour(obj: string, niveau: number): Question {
  // Un seul chapitre pour l'instant ; les suivants seront aiguillés ici d'après le début de l'identifiant.
  return relatifs.questionPour(obj, niveau)
}

export const peutQuestionner = (obj: string) => obj in relatifs.PAR_OBJECTIF

const INDEX: Record<string, { objectif: Objectif; chapitre: Chapitre; partie: Partie }> = {}
for (const partie of PROGRAMME) for (const chapitre of partie.chapitres) for (const objectif of chapitre.objectifs) INDEX[objectif.id] = { objectif, chapitre, partie }

export function titreObjectif(id: string): string {
  if (INDEX[id]) return INDEX[id].objectif.titre
  if (id.endsWith('.a1')) return 'Automatisme : calculer avec des nombres décimaux'
  if (id.endsWith('.a2')) return 'Automatisme : compléter une addition à trou'
  return id
}

/** Des noms courts, à hauteur d'élève, pour les objectifs des chapitres ouverts. Le titre officiel reste affiché côté parent. */
const NOMS_COURTS: Record<string, string> = {
  'nombres-relatifs.1': 'Reconnaître un nombre relatif',
  'nombres-relatifs.2': 'Opposé et distance à zéro',
  'nombres-relatifs.3': 'Positif, négatif, strictement…',
  'nombres-relatifs.4': 'Les relatifs dans la vie réelle',
  'nombres-relatifs.5': 'Se repérer sur la droite graduée',
  'nombres-relatifs.6': 'Comparer et ranger',
  'nombres-relatifs.7': 'Additionner deux relatifs',
  'nombres-relatifs.8': 'Additionner plusieurs relatifs',
  'nombres-relatifs.9': 'Soustraire un relatif',
  'nombres-relatifs.10': 'Les parenthèses indispensables',
  'nombres-relatifs.11': 'Simplifier une écriture',
  'nombres-relatifs.12': 'Enchaîner additions et soustractions',
  'nombres-relatifs.13': 'Résoudre des problèmes',
  'nombres-relatifs.a1': 'Calcul mental : les décimaux',
  'nombres-relatifs.a2': 'Calcul mental : l\'addition à trou',
}
export const nomCourt = (id: string) => NOMS_COURTS[id] ?? titreObjectif(id)

export const chapitrePar = (id: string) => PROGRAMME.flatMap((p) => p.chapitres.map((c) => ({ chapitre: c, partie: p }))).find((x) => x.chapitre.id === id)

export { CARTES }
export type { CarteSavant, Mission }
