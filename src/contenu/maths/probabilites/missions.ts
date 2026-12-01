// Chapitre « Probabilités » : les trois missions, étape par étape, et la carte de savants.
// Les faits cités (règle du tirage au sort au football, correspondance de 1654) sont réels.

import type { CarteSavant, Mission } from '../../../moteur/types'
import { frac } from '../../../moteur/nombres'

const O = (n: number | string) => `probabilites.${n}`

export const CARTES: Record<string, CarteSavant> = {
  'probabilites-pascal-fermat': {
    id: 'probabilites-pascal-fermat',
    nom: 'Blaise Pascal et Pierre de Fermat',
    epoque: 'France, 1654',
    image: 'probabilites-pascal',
    legende: 'Blaise Pascal, portrait anonyme (vers 1690) d\'après François II Quesnel, conservé au château de Versailles.',
    texte: [
      'En 1654, le chevalier de Méré, grand amateur de jeux, soumet un problème à Blaise Pascal : deux joueurs doivent interrompre une partie avant la fin. Comment partager la mise de façon juste ?',
      'Pascal, à Paris, écrit à Pierre de Fermat, magistrat à Toulouse et mathématicien à ses heures. Fermat propose de compter toutes les façons dont la partie pourrait se terminer, puis de regarder la part de celles qui font gagner chaque joueur.',
      'Pascal trouve le même partage par une autre méthode. Compter les cas favorables parmi tous les cas possibles : c\'est exactement ce que tu fais quand tu calcules une probabilité. Ces lettres de 1654 ont fondé le calcul des probabilités.',
    ],
  },
}

export const MISSIONS: Mission[] = [
  {
    id: 'probabilites-1',
    numero: 1,
    titre: 'Le tirage au sort',
    accroche: 'Un seul siège dans la navette, six volontaires : le hasard va décider. Apprends à en parler.',
    image: 'iss',
    objectifs: [O(2), O(1)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'ia-academie',
        titre: 'Un siège pour six',
        texte: [
          'Cadet {prenom}, la navette de ravitaillement part demain vers la station, et il ne reste qu\'un siège. Six cadets sont volontaires, toi compris.',
          'Pour ne favoriser personne, j\'écris les six prénoms sur six jetons identiques, je les mélange dans un casque et j\'en tire un seul, sans regarder.',
          'Qui partira ? Personne ne peut le savoir à l\'avance, pas même moi. Pourtant, on peut dire des choses très précises sur ce tirage. Il te faut pour cela les mots du hasard.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'probabilites-echelle',
        titre: 'Du « jamais » au « toujours »',
        consigne: 'On lance un dé à six faces. Pour chaque évènement, fais ton pronostic sur l\'échelle, puis lance le dé 60 fois pour vérifier.',
      },
      {
        type: 'retenir',
        id: 'probabilites-1',
        titre: 'Les mots du hasard',
        points: [
          'Une expérience aléatoire est une expérience dont on connaît les résultats possibles, mais dont on ne peut pas prévoir le résultat : lancer un dé, tirer un jeton sans regarder.',
          'Une issue est un résultat possible de l\'expérience. Lancer un dé à six faces a 6 issues : 1, 2, 3, 4, 5 et 6.',
          'Un évènement peut être réalisé par plusieurs issues : « obtenir un nombre pair » est réalisé par les issues 2, 4 et 6.',
          'Un évènement est impossible si aucune issue ne le réalise, certain si toutes les issues le réalisent. Entre les deux, il peut être peu probable (moins d\'une chance sur deux), avoir une chance sur deux, ou être probable (plus d\'une chance sur deux).',
          'Le hasard n\'a pas de mémoire : la pièce ou le dé ne se souvient pas des lancers précédents.',
        ],
        exemples: ['Expérience aléatoire : lancer un dé', 'Issue : obtenir 4', 'Évènement : obtenir un nombre pair', 'Impossible : obtenir 7', 'Certain : obtenir moins de 7'],
      },
      { type: 'entrainement', titre: 'Les mots du hasard', objectifs: [O(2), O(1)] },
      {
        type: 'ecrit',
        id: 'probabilites-1-ecrit',
        consigne: 'Invente une expérience aléatoire (un jeu, un tirage au sort, une roue…). Décris-la, donne la liste de ses issues, puis cite un évènement impossible, un évènement certain et un évènement qui n\'est ni l\'un ni l\'autre.',
        attendus: ['Tu décris clairement ton expérience aléatoire.', 'Tu donnes toutes ses issues.', 'Tu cites un évènement impossible et un évènement certain, en disant pourquoi.', 'Tu emploies les mots « issue » et « évènement ».'],
        amorces: ['Mon expérience aléatoire consiste à…', 'Ses issues sont…', 'Un évènement impossible est…, car…', 'Un évènement certain est…, car…'],
        mots: ['expérience aléatoire', 'issue', 'évènement', 'impossible', 'certain', 'probable'],
      },
    ],
  },
  {
    id: 'probabilites-2',
    numero: 2,
    titre: 'Une chance sur cinq',
    accroche: 'Deux coffres, des épées rares, une seule clé. Lequel ouvrir ? Mesure ta chance avec un nombre.',
    image: 'ia-probabilites-1',
    objectifs: [O(3)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-probabilites-1',
        titre: 'Le dilemme des coffres',
        texte: [
          'Pause détente à l\'Académie : tu joues aux « Coffres d\'Orion ». Chaque coffre donne un seul objet, tiré au hasard parmi ceux qu\'il contient, et tous ses objets ont la même chance de sortir.',
          'Le coffre de bronze contient 5 objets, dont 1 épée rare. Le coffre d\'argent contient 12 objets, dont 2 épées rares. Tu n\'as qu\'une seule clé.',
          'Deux épées, c\'est mieux qu\'une… mais est-ce vraiment le coffre d\'argent qui te donne le plus de chances ? Pour trancher, il faut mesurer la chance par un nombre : la probabilité.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'probabilites-urne',
        titre: 'Compose ton urne',
        consigne: 'Ajoute ou retire des boules pour relever chaque défi. Réfléchis avant de vérifier : la probabilité ne s\'affiche qu\'après.',
      },
      {
        type: 'retenir',
        id: 'probabilites-2',
        titre: 'Calculer une probabilité',
        points: [
          'Quand toutes les issues ont la même chance de se produire, on parle d\'équiprobabilité : dé équilibré, pièce équilibrée, boules tirées sans regarder.',
          'Dans ce cas, la probabilité d\'un évènement est le nombre d\'issues qui le réalisent, divisé par le nombre total d\'issues.',
          'Une probabilité est un nombre compris entre 0 et 1 : 0 pour un évènement impossible, 1 pour un évènement certain.',
          `On peut l'écrire sous forme de fraction, de nombre décimal ou de pourcentage : « une chance sur quatre », c'est ${frac(1, 4)} = 0,25 = 25 %.`,
        ],
        exemples: [
          `Dé : probabilité d'un nombre pair = ${frac(3, 6)} = ${frac(1, 2)}`,
          `Pièce : probabilité de pile = ${frac(1, 2)} = 0,5 = 50 %`,
          `3 billes rouges et 5 bleues : probabilité d'une rouge = ${frac(3, 8)}`,
          'Obtenir 7 avec un dé à six faces : probabilité 0',
        ],
        figure: {
          type: 'geo',
          vue: [-1.3, -1.5, 11.3, 1.7],
          elements: [
            { t: 'segment', a: [0, 0], b: [10, 0], epais: true },
            { t: 'segment', a: [0, -0.3], b: [0, 0.3] },
            { t: 'segment', a: [5, -0.3], b: [5, 0.3] },
            { t: 'segment', a: [10, -0.3], b: [10, 0.3] },
            { t: 'segment', a: [2.5, -0.15], b: [2.5, 0.15], couleur: 'gris' },
            { t: 'segment', a: [7.5, -0.15], b: [7.5, 0.15], couleur: 'gris' },
            { t: 'texte', p: [0, -0.9], txt: '0', couleur: 'orange' },
            { t: 'texte', p: [5, -0.9], txt: '0,5', couleur: 'orange' },
            { t: 'texte', p: [10, -0.9], txt: '1', couleur: 'orange' },
            { t: 'texte', p: [0, 0.9], txt: 'impossible', couleur: 'rose' },
            { t: 'texte', p: [5, 0.9], txt: 'une chance sur deux', couleur: 'cyan' },
            { t: 'texte', p: [10, 0.9], txt: 'certain', couleur: 'vert' },
            { t: 'texte', p: [2.5, -0.9], txt: 'peu probable', petit: true },
            { t: 'texte', p: [7.5, -0.9], txt: 'probable', petit: true },
          ],
        },
      },
      {
        type: 'conjecture',
        enonce: 'Le sac A contient 10 billes, dont a rouges. Le sac B contient 20 billes, dont b rouges. S\'il y a plus de billes rouges dans le sac B (b plus grand que a), alors on a toujours plus de chances de tirer une rouge dans le sac B.',
        vraie: false,
        contre: (a, b) => Number.isInteger(a) && Number.isInteger(b) && a >= 0 && a <= 10 && b <= 20 && b > a && b <= 2 * a,
        essai: (a, b) =>
          !Number.isInteger(a) || !Number.isInteger(b) || a < 0 || a > 10 || b < 0 || b > 20
            ? 'Ici, a et b sont des nombres de billes : choisis pour a un nombre entier entre 0 et 10, et pour b un nombre entier entre 0 et 20.'
            : b <= a
              ? 'Pour tester l\'affirmation, il faut plus de billes rouges dans le sac B que dans le sac A : choisis b plus grand que a.'
              : `Sac A : ${frac(a, 10)} = ${frac(2 * a, 20)}. Sac B : ${frac(b, 20)}. Ici, le sac B donne bien plus de chances : cet exemple va dans le sens de l'affirmation. Essaie avec un b à peine plus grand que a.`,
        aideContre: 'Ici, a et b sont des nombres de billes : a est un nombre entier entre 0 et 10, b un nombre entier entre 0 et 20. Cherche un cas où le sac B contient plus de billes rouges, sans donner plus de chances.',
        conclusion: `C'est faux. Avec a = 3 et b = 5, le sac B contient plus de billes rouges ; pourtant ${frac(3, 10)} = ${frac(6, 20)}, ce qui est plus grand que ${frac(5, 20)}. Ce qui compte, ce n'est pas le nombre de billes rouges, c'est leur part dans le total.`,
      },
      { type: 'entrainement', titre: 'Les coffres d\'Orion', objectifs: [O(3), O('a2')] },
      {
        type: 'oral',
        id: 'probabilites-2-oral',
        consigne: 'Reviens aux deux coffres : 1 épée rare parmi 5 objets, ou 2 épées rares parmi 12 objets. En 60 secondes, explique à voix haute lequel tu ouvres et pourquoi, en calculant les deux probabilités.',
        duree: 60,
        grille: ['J\'ai donné la probabilité d\'obtenir une épée rare pour chaque coffre.', 'J\'ai comparé les deux fractions en expliquant ma méthode.', 'J\'ai dit clairement quel coffre je choisis.', 'J\'ai parlé assez fort, sans lire.'],
      },
    ],
  },
  {
    id: 'probabilites-3',
    numero: 3,
    titre: 'Mille lancers',
    accroche: 'La pièce de l\'arbitre est-elle truquée ? Pour le savoir : lancer, compter, calculer.',
    image: 'stade-foot',
    objectifs: [O(4), O(1)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'stade-foot',
        titre: 'Pile ou face',
        texte: [
          'Avant chaque match de foot, l\'arbitre lance une pièce. L\'équipe qui gagne ce tirage au sort choisit : donner le coup d\'envoi, ou choisir son camp.',
          'Ton capitaine vient de perdre le tirage trois fois de suite. Il grogne : « Cette pièce est truquée ! »',
          'Impossible d\'ouvrir une pièce pour regarder dedans. Mais on peut la lancer, encore et encore, noter chaque résultat et calculer. C\'est ainsi que les scientifiques interrogent le hasard.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'probabilites-simulateur',
        titre: 'Le lanceur automatique',
        consigne: 'Lance la pièce 1 fois, 10 fois, 100 fois, 1 000 fois… et surveille la colonne « Fréquence ». Que devient-elle quand le nombre de lancers grandit ?',
      },
      {
        type: 'retenir',
        id: 'probabilites-3',
        titre: 'Effectifs, fréquences et probabilité',
        points: [
          'Quand on répète une expérience aléatoire, on note les résultats dans un tableau. L\'effectif d\'une issue est le nombre de fois où elle est apparue.',
          'La fréquence d\'une issue est son effectif divisé par le nombre total de répétitions. On l\'écrit sous forme de fraction, de nombre décimal ou de pourcentage.',
          'La fréquence est observée : elle change d\'une série de lancers à l\'autre. La probabilité est calculée : elle ne change pas.',
          'Plus on répète l\'expérience, plus la fréquence a tendance à se rapprocher de la probabilité. Sur peu de lancers, elle peut en être loin sans que rien soit truqué.',
        ],
        exemples: [`27 « pile » sur 50 lancers : fréquence ${frac(27, 50)} = 0,54 = 54 %`, `Probabilité de « pile » : ${frac(1, 2)} = 0,5 = 50 %`, '7 « pile » sur 10 lancers : rien d\'anormal'],
        figure: {
          type: 'tableau',
          entetes: ['Résultat', 'Pile', 'Face', 'Total'],
          lignes: [['Effectif', '27', '23', '50'], ['Fréquence', `${frac(27, 50)} = 0,54`, `${frac(23, 50)} = 0,46`, '1']],
          premiereColonneEnTete: true,
        },
      },
      { type: 'entrainement', titre: 'L\'enquête sur la pièce', objectifs: [O(4), O(1)] },
      {
        type: 'papier',
        id: 'probabilites-3-papier',
        fiche: 'probabilites-experience',
        titre: 'Expérience : 50 vrais lancers',
        consigne: 'Le simulateur, c\'est bien ; une vraie pièce, c\'est mieux. Imprime la fiche, lance vraiment une pièce 50 fois, puis un dé 50 fois, remplis les tableaux et écris ta conclusion. Reviens cocher quand tu as terminé.',
      },
      { type: 'carte', id: 'probabilites-pascal-fermat' },
    ],
  },
]

export const missionPar = (id: string) => MISSIONS.find((m) => m.id === id)
