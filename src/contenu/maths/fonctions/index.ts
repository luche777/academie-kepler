// Chapitre « Fonctions » : l'assemblage.

import type { ModuleChapitre } from '../../types'
import { AUTOMATISMES, ERREURS, GENERATEURS, NOMS_COURTS, PAR_OBJECTIF, testDeDepart } from './exercices'
import { CARTES, MISSIONS } from './missions'
import { WIDGETS } from './decouvertes'
import { FICHES } from './fiches'

export const CHAPITRE: ModuleChapitre = {
  id: 'fonctions',
  image: 'jupiter',
  pitch: 'Une sonde qui descend, une plante qui pousse, un prix qui grimpe : apprends à suivre une grandeur qui dépend d\'une autre.',
  erreurs: ERREURS,
  generateurs: GENERATEURS,
  parObjectif: PAR_OBJECTIF,
  automatismes: AUTOMATISMES,
  nomsCourts: NOMS_COURTS,
  test: testDeDepart,
  missions: MISSIONS,
  cartes: CARTES,
  manipulations: WIDGETS,
  fiches: FICHES,
}
