// Outils communs aux chapitres : tirer une question pour un objectif, erreurs reconnues partout.

import type { Generateur, Question } from '../moteur/types'
import { choix } from '../moteur/nombres'

/** Une question pour l'objectif donné, au niveau donné (1 à 3), avec le générateur demandé ou l'un de ceux de l'objectif. */
export function tirer(generateurs: Record<string, Generateur>, parObjectif: Record<string, string[]>, obj: string, niveau: number, gen?: string): Question {
  const nom = gen ?? choix(parObjectif[obj] ?? Object.keys(generateurs))
  const q = generateurs[nom](niveau, obj)
  return { ...q, gen: nom, obj: parObjectif[obj] ? obj : q.obj }
}

/** Les erreurs que tous les chapitres peuvent signaler. Les erreurs propres à un chapitre portent un préfixe (ex. « frac-denominateur »). */
export const ERREURS_COMMUNES: Record<string, { titre: string; conseil: string }> = {
  calcul: {
    titre: 'Une erreur de calcul',
    conseil: 'Refais le calcul étape par étape, en écrivant chaque ligne dans ton cahier.',
  },
  modele: {
    titre: 'Le calcul choisi ne correspond pas à la situation',
    conseil: 'Relis l\'énoncé et dis avec tes mots ce qui se passe, puis choisis l\'opération.',
  },
  unite: {
    titre: 'Un problème d\'unité',
    conseil: 'Vérifie l\'unité demandée et convertis avant de calculer : toutes les grandeurs doivent être dans la même unité.',
  },
  lecture: {
    titre: 'Une lecture à reprendre',
    conseil: 'Relis le tableau, le graphique ou la figure : suis les lignes du doigt et regarde bien ce que vaut une graduation.',
  },
  consigne: {
    titre: 'Le bon résultat, mais pas sous la forme demandée',
    conseil: 'Relis la consigne : elle précise la forme attendue (simplifiée, réduite, avec telle unité…).',
  },
  vocabulaire: {
    titre: 'Un mot du vocabulaire à revoir',
    conseil: 'Relis l\'encadré « À retenir » de ton cahier : chaque mot a un sens précis.',
  },
}
