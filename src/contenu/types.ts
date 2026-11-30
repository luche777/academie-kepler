// Ce qu'un chapitre doit fournir au logiciel. Chaque chapitre vit dans son dossier (src/contenu/maths/<dossier>/)
// et son fichier index.ts exporte un « ModuleChapitre ».

import type { ReactElement } from 'react'
import type { CarteSavant, Generateur, Mission, Question } from '../moteur/types'

/** Une manipulation de découverte : elle appelle onFait() quand l'élève est allé au bout. */
export type Manipulation = (p: { onFait: () => void }) => ReactElement

export interface FicheAImprimer {
  titre: string
  /** Où elle sert : « Mission 2 », « Fin du chapitre »… */
  mission: string
  vue: () => ReactElement
}

export interface ModuleChapitre {
  /** L'identifiant du chapitre dans programme.json (ex. « nombres-relatifs »). */
  id: string
  /** Image d'en-tête du chapitre et phrase d'accroche (une ligne, à hauteur d'élève). */
  image: string
  pitch: string
  erreurs: Record<string, { titre: string; conseil: string }>
  generateurs: Record<string, Generateur>
  /** Pour chaque objectif (officiel ou automatisme), les générateurs qui le font travailler. */
  parObjectif: Record<string, string[]>
  /** Identifiants des automatismes du chapitre (« <chapitre>.a1 »…), travaillés à l'échauffement. */
  automatismes: string[]
  /** Noms courts des objectifs et automatismes, à hauteur d'élève. */
  nomsCourts: Record<string, string>
  /** Les questions du test de départ (une dizaine). */
  test: () => Question[]
  missions: Mission[]
  cartes: Record<string, CarteSavant>
  manipulations: Record<string, Manipulation>
  fiches: Record<string, FicheAImprimer>
}
