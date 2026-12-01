// La liste des chapitres de mathématiques construits, dans l'ordre du programme. Pour ouvrir un chapitre, on l'ajoute ici.

import type { ModuleChapitre } from '../types'
import { CHAPITRE as operations } from './operations'
import { CHAPITRE as relatifs } from './relatifs'
import { CHAPITRE as rationnels } from './rationnels'
import { CHAPITRE as puissances } from './puissances'
import { CHAPITRE as litteral } from './litteral'
import { CHAPITRE as reperage } from './reperage'
import { CHAPITRE as espace } from './espace'
import { CHAPITRE as transformations } from './transformations'
import { CHAPITRE as angles } from './angles'
import { CHAPITRE as triangles } from './triangles'
import { CHAPITRE as parallelogrammes } from './parallelogrammes'
import { CHAPITRE as statistiques } from './statistiques'
import { CHAPITRE as probabilites } from './probabilites'
import { CHAPITRE as proportionnalite } from './proportionnalite'
import { CHAPITRE as fonctions } from './fonctions'
import { CHAPITRE as informatique } from './informatique'

export const CHAPITRES_MATHS: ModuleChapitre[] = [
  operations, relatifs, rationnels, puissances, litteral,
  reperage, espace, transformations, angles, triangles, parallelogrammes,
  statistiques, probabilites,
  proportionnalite, fonctions,
  informatique,
]
