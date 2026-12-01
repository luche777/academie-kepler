// Chapitre « La pensée informatique » : l'assemblage.

import type { ModuleChapitre } from '../../types'
import { AUTOMATISMES, ERREURS, GENERATEURS, NOMS_COURTS, PAR_OBJECTIF, testDeDepart } from './exercices'
import { CARTES, MISSIONS } from './missions'
import { WIDGETS } from './decouvertes'
import { FICHES } from './fiches'

export const CHAPITRE: ModuleChapitre = {
  id: 'la-pensee-informatique',
  image: 'iss',
  pitch: 'Rover, bras robotisé, ordinateur de bord : apprends à leur donner des ordres qu\'ils exécutent sans se tromper.',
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
