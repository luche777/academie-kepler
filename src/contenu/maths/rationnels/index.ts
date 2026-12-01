// Chapitre « Nombres rationnels » : l'assemblage.

import type { ModuleChapitre } from '../../types'
import { AUTOMATISMES, ERREURS, GENERATEURS, NOMS_COURTS, PAR_OBJECTIF, testDeDepart } from './exercices'
import { CARTES, MISSIONS } from './missions'
import { WIDGETS } from './decouvertes'
import { FICHES } from './fiches'

export const CHAPITRE: ModuleChapitre = {
  id: 'nombres-rationnels',
  image: 'ia-rationnels-1',
  pitch: 'Réservoirs aux trois quarts, parts de pizza, temps de jeu : apprends à comparer et à additionner des fractions.',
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
