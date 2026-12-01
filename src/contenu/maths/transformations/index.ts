// Chapitre « Transformations » (le demi-tour, ou symétrie centrale) : l'assemblage.

import type { ModuleChapitre } from '../../types'
import { AUTOMATISMES, ERREURS, GENERATEURS, NOMS_COURTS, PAR_OBJECTIF, testDeDepart } from './exercices'
import { CARTES, MISSIONS } from './missions'
import { WIDGETS } from './decouvertes'
import { FICHES } from './fiches'

export const CHAPITRE: ModuleChapitre = {
  id: 'transformations',
  image: 'saturne',
  pitch: 'Fais faire un demi-tour à une station, à un blason ou à un roi de cœur : où arrive chaque point ?',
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
