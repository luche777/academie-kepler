// Chapitre « Statistiques » : les trois missions, étape par étape, et la carte de Florence Nightingale.
// Les faits cités (surface des océans, vie de Florence Nightingale) sont réels et arrondis.

import { fmt, frac, par } from '../../../moteur/nombres'
import type { CarteSavant, Mission } from '../../../moteur/types'

const O = (n: number) => `statistiques.${n}`

export const CARTES: Record<string, CarteSavant> = {
  'statistiques-nightingale': {
    id: 'statistiques-nightingale',
    nom: 'Florence Nightingale',
    epoque: 'Royaume-Uni, 1820-1910',
    // Image provisoire : dès que la photo du diagramme de 1858 sera ajoutée (public/images/reel/statistiques-nightingale.jpg),
    // mettre image: 'statistiques-nightingale' et la légende « Son diagramme de 1858 : chaque secteur représente un mois de la guerre ; en bleu, les morts de maladies évitables. »
    image: 'terre',
    legende: 'La Terre vue de l\'espace. Les idées de Florence Nightingale sur l\'hygiène des hôpitaux ont fait le tour du monde.',
    texte: [
      'Florence Nightingale est une infirmière britannique. En 1854, pendant la guerre de Crimée, elle part soigner les soldats blessés. La nuit, elle fait le tour des malades une lampe à la main : on la surnomme « la dame à la lampe ».',
      'Elle compte, note et range ses données dans des tableaux. Elle découvre que la plupart des soldats ne meurent pas de leurs blessures, mais de maladies attrapées dans des hôpitaux sales et surpeuplés.',
      'Pour convaincre le gouvernement, elle dessine en 1858 un diagramme en forme de rose : en bleu, les morts que l\'on aurait pu éviter. L\'image frappe les esprits, les hôpitaux sont réformés et de nombreuses vies sont sauvées. Un bon diagramme peut changer le monde.',
    ],
  },
}

export const MISSIONS: Mission[] = [
  {
    id: 'statistiques-1',
    numero: 1,
    titre: 'Le grand vote des cadets',
    accroche: 'Une urne pleine de bulletins en désordre : comment savoir qui a gagné, et de combien ?',
    image: 'ia-statistiques-1',
    objectifs: [O(1), O(2)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'ia-academie',
        titre: 'Jour de vote',
        texte: [
          'Cadet {prenom}, le vaisseau-école approche de la Terre. Avant la prochaine expédition, l\'Académie organise un grand vote : quelle planète explorer ensuite ?',
          'Chaque cadet a glissé un bulletin dans l\'urne. Résultat : un gros tas de papiers, dans le désordre. En les regardant, impossible de dire qui gagne.',
          'C\'est le métier du statisticien : recueillir des données, les ranger, puis les faire parler. À toi de dépouiller.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'statistiques-sondage',
        titre: 'Le dépouillement',
        consigne: 'Tire les bulletins un par un et range chaque vote dans la bonne ligne du tableau. Observe le diagramme qui se construit.',
      },
      {
        type: 'retenir',
        id: 'statistiques-1',
        titre: 'Effectifs et fréquences',
        points: [
          'Recueillir des données, c\'est noter les réponses une par une. Les organiser, c\'est les ranger dans un tableau.',
          'L\'effectif d\'une valeur est le nombre de fois où elle apparaît. L\'effectif total est le nombre de données : c\'est la somme de tous les effectifs.',
          `La fréquence d'une valeur est son effectif divisé par l'effectif total : fréquence = ${frac('effectif', 'effectif total')}.`,
          'Une fréquence s\'écrit sous forme de fraction, de nombre décimal ou de pourcentage. Elle est toujours comprise entre 0 et 1, c\'est-à-dire entre 0 % et 100 %.',
        ],
        figure: {
          type: 'tableau',
          entetes: ['Planète choisie', 'Mars', 'Jupiter', 'Saturne', 'Total'],
          lignes: [
            ['Effectif', '10', '9', '6', '25'],
            ['Fréquence (fraction)', frac(10, 25), frac(9, 25), frac(6, 25), '1'],
            ['Fréquence (décimal)', '0,4', '0,36', '0,24', '1'],
            ['Fréquence (pourcentage)', '40 %', '36 %', '24 %', '100 %'],
          ],
          premiereColonneEnTete: true,
        },
        exemples: [
          '10 cadets sur 25 choisissent Mars : effectif 10',
          `Fréquence de « Mars » : ${frac(10, 25)} = 0,4 = 40 %`,
          `La moitié : ${frac(1, 2)} = 0,5 = 50 %`,
          `Le quart : ${frac(1, 4)} = 0,25 = 25 %`,
        ],
      },
      { type: 'entrainement', titre: 'Dépouillements en série', objectifs: [O(1), O(2)] },
      {
        type: 'ecrit',
        id: 'statistiques-1-ecrit',
        consigne: 'Dans l\'équipe Alpha, 12 cadets sur 20 ont voté pour Mars. Dans l\'équipe Bêta, 15 cadets sur 30 ont voté pour Mars. Un cadet affirme : « Mars a plus de succès chez les Bêta, puisque 15 est plus grand que 12. » A-t-il raison ? Explique en trois phrases au moins, avec des calculs.',
        attendus: ['Tu calcules la fréquence du vote « Mars » dans chaque équipe.', 'Tu expliques pourquoi comparer les effectifs ne suffit pas.', 'Tu conclus par une phrase claire : le cadet a-t-il raison ?'],
        amorces: ['Dans l\'équipe Alpha, la fréquence est…', 'Les deux équipes n\'ont pas…', 'Donc le cadet…'],
        mots: ['effectif', 'effectif total', 'fréquence', 'pourcentage', 'donc'],
      },
    ],
  },
  {
    id: 'statistiques-2',
    numero: 2,
    titre: 'La salle de contrôle',
    accroche: 'Températures, pluies, populations : la Terre envoie des milliers de nombres. Transforme-les en images.',
    image: 'ia-statistiques-2',
    objectifs: [O(3), O(4), O(5)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'terre',
        titre: 'La Terre en nombres',
        texte: [
          'Depuis la salle de contrôle, les écrans montrent la Terre en direct : températures, pluies, populations, océans. Des milliers de nombres défilent.',
          'Un tableau de nombres, c\'est précis, mais on n\'y voit rien d\'un coup d\'œil. Les statisticiens transforment donc les nombres en images : des diagrammes et des graphiques.',
          'Encore faut-il choisir la bonne image. Les mêmes données peuvent répondre tout de suite à une question, ou la cacher, selon la façon dont on les montre.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'statistiques-representations',
        titre: 'Trois façons de montrer les mêmes données',
        consigne: 'Quarante cadets ont voté. Pour chaque question, affiche les résultats de la façon qui te paraît la plus pratique, puis réponds.',
      },
      {
        type: 'retenir',
        id: 'statistiques-2',
        titre: 'Lire, représenter, choisir',
        points: [
          'Avant de lire un diagramme ou un graphique, on regarde son titre, ce que représente chaque axe et ce que vaut une graduation.',
          'Un diagramme en barres permet de comparer des effectifs : la hauteur de chaque barre est proportionnelle à l\'effectif.',
          'Un diagramme circulaire montre la part de chaque catégorie dans le total : le disque entier représente 100 %, et l\'angle de chaque part est proportionnel à sa fréquence (le tour complet mesure 360°).',
          'Un graphique, fait de points placés dans un repère, montre une évolution : le temps se lit sur l\'axe horizontal, la grandeur mesurée sur l\'axe vertical.',
          'Un tableau donne les valeurs exactes.',
        ],
        figure: { type: 'circulaire', titre: 'La surface de la Terre', parts: [{ nom: 'Océans', valeur: 71 }, { nom: 'Continents et îles', valeur: 29 }], pourcentages: true },
        exemples: [
          'Parts d\'un total → diagramme circulaire',
          'Comparer des effectifs → diagramme en barres',
          'Évolution dans le temps → graphique',
          'Fréquence 25 % → angle de 90°',
        ],
      },
      { type: 'entrainement', titre: 'Aux écrans de contrôle', objectifs: [O(3), O(4), O(5)] },
      {
        type: 'ecrit',
        id: 'statistiques-2-ecrit',
        consigne: 'Un site de foot compare deux attaquants : Karim a marqué 52 buts, Malo 48. Sur son diagramme en barres, l\'axe vertical commence à 46 au lieu de 0 : la barre de Karim paraît trois fois plus haute que celle de Malo. Ce diagramme est-il trompeur ? Explique pourquoi en trois phrases au moins, et dis comment le corriger.',
        attendus: ['Tu dis ce que le diagramme fait croire.', 'Tu compares avec les vrais nombres, 52 et 48.', 'Tu proposes une correction : faire commencer l\'axe à 0.'],
        amorces: ['En regardant les barres, on croit que…', 'Pourtant, en réalité…', 'Pour corriger ce diagramme, il faut…'],
        mots: ['axe', 'graduation', 'hauteur', 'trompeur', 'en réalité'],
      },
      {
        type: 'papier',
        id: 'statistiques-tracer',
        fiche: 'statistiques-tracer',
        titre: 'À la règle et au rapporteur : trois tracés',
        consigne: 'Sur la fiche, représente des données à la main : un diagramme en barres, un diagramme circulaire, puis un graphique. Fais vérifier tes tracés par un adulte, puis reviens cocher.',
      },
    ],
  },
  {
    id: 'statistiques-3',
    numero: 3,
    titre: 'La balance des moyennes',
    accroche: 'Ton équipe marque « 2,4 buts par match ». Qui a déjà vu 0,4 but ?',
    image: 'stade-foot',
    objectifs: [O(6)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'stade-foot',
        titre: 'Qui a la meilleure attaque ?',
        texte: [
          'Fin de saison au tournoi de l\'Académie. En cinq matchs, les Comètes ont marqué 5 buts, puis 0, puis 4, puis 1, puis 2. Les Météores : 2, 3, 2, 3 et 2.',
          'Qui a la meilleure attaque ? Les Comètes ont réussi un match à 5 buts, mais aussi un match sans marquer. Comparer cinq nombres avec cinq autres, ce n\'est pas simple.',
          'Il faudrait un seul nombre pour résumer chaque série. Les statisticiens en ont un. Pour le découvrir, direction la balance.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'statistiques-balance',
        titre: 'La balance des moyennes',
        consigne: 'Chaque colonne est un match, chaque cube un but. Déplace les cubes pour que toutes les colonnes aient la même hauteur.',
      },
      {
        type: 'conjecture',
        enonce: 'La moyenne de deux nombres entiers est toujours un nombre entier.',
        vraie: false,
        contre: (a, b) => Number.isInteger(a) && Number.isInteger(b) && (a + b) % 2 !== 0,
        essai: (a, b) =>
          !Number.isInteger(a) || !Number.isInteger(b)
            ? 'L\'affirmation parle de nombres entiers : choisis deux nombres entiers.'
            : `La moyenne de ${fmt(a)} et ${fmt(b)} est (${par(a)} + ${par(b)}) ÷ 2 = ${fmt((a + b) / 2)} : c'est un nombre entier, donc ce n'est pas un contre-exemple. Essaie avec un nombre pair et un nombre impair.`,
        aideContre: 'Cherche deux nombres entiers a et b dont la moyenne, (a + b) ÷ 2, n\'est pas un nombre entier.',
        conclusion: 'C\'est faux : la moyenne de 2 et 3 est 2,5. Une moyenne n\'est pas forcément une valeur de la série, ni même une valeur possible : aucune équipe ne marque 2,5 buts dans un match. Elle est en revanche toujours comprise entre le plus petit et le plus grand des nombres.',
      },
      {
        type: 'retenir',
        id: 'statistiques-3',
        titre: 'La moyenne',
        points: [
          'Pour calculer la moyenne d\'une série de données, on additionne toutes les valeurs, puis on divise cette somme par le nombre de valeurs.',
          'La moyenne est la valeur que chacun aurait si l\'on partageait le total équitablement.',
          'La moyenne est toujours comprise entre la plus petite et la plus grande valeur. Ce n\'est pas forcément une valeur de la série.',
          'Une valeur égale à 0 compte comme les autres : on divise toujours par le nombre total de valeurs.',
        ],
        exemples: [
          'Moyenne de 12 ; 15 et 9 : (12 + 15 + 9) ÷ 3 = 12',
          'Comètes : (5 + 0 + 4 + 1 + 2) ÷ 5 = 2,4 buts par match',
          'Météores : (2 + 3 + 2 + 3 + 2) ÷ 5 = 2,4 buts par match',
          'Même moyenne, mais des matchs très différents',
        ],
      },
      { type: 'entrainement', titre: 'Les calculs de fin de saison', objectifs: [O(6)] },
      {
        type: 'papier',
        id: 'statistiques-enquete',
        fiche: 'statistiques-enquete',
        titre: 'Ton enquête de statisticien',
        consigne: 'Mène une vraie enquête à la maison : un sondage auprès de ta famille et de tes amis, ou un relevé sur plusieurs jours. Sur la fiche, range tes données dans un tableau, trace ton diagramme à la règle et écris ta conclusion. Reviens cocher quand tout est terminé.',
      },
      {
        type: 'oral',
        id: 'statistiques-3-oral',
        consigne: 'Présente ton enquête en 60 secondes, comme un statisticien devant le conseil de l\'Académie : ta question, ta façon de recueillir les données, ton résultat le plus frappant et ta conclusion.',
        duree: 60,
        grille: ['J\'ai annoncé la question de mon enquête.', 'J\'ai expliqué comment j\'ai recueilli mes données.', 'J\'ai donné au moins un nombre précis : un effectif, une fréquence ou une moyenne.', 'J\'ai terminé par une phrase de conclusion.'],
      },
      { type: 'carte', id: 'statistiques-nightingale' },
    ],
  },
]

export const missionPar = (id: string) => MISSIONS.find((m) => m.id === id)
