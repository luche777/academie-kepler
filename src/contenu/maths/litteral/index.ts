// Chapitre « Calcul littéral et algébrique » : l'assemblage.

import type { ModuleChapitre } from '../../types'
import { AUTOMATISMES, ERREURS, GENERATEURS, NOMS_COURTS, PAR_OBJECTIF, testDeDepart } from './exercices'
import { CARTES, MISSIONS } from './missions'
import { WIDGETS } from './decouvertes'
import { FICHES } from './fiches'

export const CHAPITRE: ModuleChapitre = {
  id: 'calcul-litteral-et-algebrique',
  image: 'mars-globe',
  pitch: 'Machines à nombres, tours de magie, balances : apprends à calculer avec des lettres, à prouver et à résoudre.',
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
