// Chapitre « Transformations » : les deux missions, étape par étape, et la carte de savante.
// Les faits cités (anneaux de Saturne, Emmy Noether) sont réels et arrondis.

import type { CarteSavant, Mission } from '../../../moteur/types'

const O = (n: number | string) => `transformations.${n}`

export const CARTES: Record<string, CarteSavant> = {
  'transformations-noether': {
    id: 'transformations-noether',
    nom: 'Emmy Noether',
    epoque: 'Allemagne puis États-Unis, 1882-1935',
    image: 'galaxie',
    legende: 'La nébuleuse de la Carène, vue par le télescope James Webb. Là-bas comme ici, les lois de la physique sont les mêmes : c\'est une symétrie de l\'Univers.',
    texte: [
      'Emmy Noether naît en 1882 à Erlangen, en Allemagne. À cette époque, les femmes n\'ont presque pas accès à l\'université : elle doit d\'abord demander à chaque professeur la permission d\'assister à son cours.',
      'En 1918, elle publie un théorème devenu célèbre : chaque symétrie des lois de la nature cache une grandeur qui se conserve. Par exemple, les lois de la physique sont les mêmes hier, aujourd\'hui et demain : c\'est pour cela que l\'énergie se conserve.',
      'À sa mort, en 1935, Albert Einstein écrit qu\'elle était un génie des mathématiques. Aujourd\'hui encore, les physiciens cherchent des symétries pour comprendre l\'Univers. Toi aussi, tu sais maintenant en reconnaître une.',
    ],
  },
}

export const MISSIONS: Mission[] = [
  {
    id: 'transformations-1',
    numero: 1,
    titre: 'Demi-tour, cadet !',
    accroche: 'La station doit se retourner devant Saturne. Sauras-tu prévoir où arrive chaque module ?',
    image: 'ia-transformations-1',
    objectifs: [O(1)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'saturne',
        titre: 'Manœuvre en orbite',
        texte: [
          'Cadet {prenom}, nous voici en orbite autour de Saturne. Ses grands anneaux mesurent environ 270 000 km d\'un bord à l\'autre : on pourrait y aligner plus de vingt Terres.',
          'Pour pointer ses antennes vers la Terre, la station doit pivoter sur elle-même, autour de son centre, jusqu\'à regarder dans la direction opposée. Chaque module va se déplacer, mais pas n\'importe où.',
          'Ta mission : prévoir exactement où chaque module arrivera. Les pilotes appellent cette manœuvre un demi-tour. Les mathématiciens lui donnent un second nom, que tu vas découvrir.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'transformations-demi-tour',
        titre: 'Le demi-tour de la station',
        consigne: 'Fais pivoter la station autour du point O avec le curseur, jusqu\'au demi-tour complet, et observe où arrive chaque sommet. Ensuite, ce sera à toi de prévoir.',
      },
      {
        type: 'retenir',
        id: 'transformations-1',
        titre: 'Le demi-tour, ou symétrie centrale',
        points: [
          'La symétrie centrale de centre O fait tourner une figure d\'un demi-tour autour du point O. On l\'appelle aussi le demi-tour de centre O.',
          'Le symétrique d\'un point A par rapport au point O est le point A′ tel que O soit le milieu du segment [AA′].',
          'Les points A, O et A′ sont donc alignés, et OA = OA′. Le symétrique du centre O est O lui-même.',
          'Sur un quadrillage : on compte le trajet de A jusqu\'à O, puis on refait le même trajet à partir de O.',
          'Ne confonds pas : la symétrie axiale se fait par rapport à une droite (on plie) ; la symétrie centrale se fait par rapport à un point (on tourne d\'un demi-tour).',
        ],
        exemples: ['Si OA = 3 cm, alors OA′ = 3 cm et AA′ = 6 cm', 'Si B est le symétrique de A par rapport à O, alors A est le symétrique de B par rapport à O', 'Le centre se retrouve en prenant le milieu de [AA′]'],
        figure: {
          type: 'geo', vue: [0, 0, 12, 6], grille: true,
          elements: [
            { t: 'polygone', pts: [[3, 2], [2, 4], [4, 5]], couleur: 'cyan', rempli: true },
            { t: 'polygone', pts: [[9, 4], [10, 2], [8, 1]], couleur: 'orange', rempli: true },
            { t: 'segment', a: [3, 2], b: [6, 3], couleur: 'gris', tirets: true, codage: 1 }, { t: 'segment', a: [6, 3], b: [9, 4], couleur: 'gris', tirets: true, codage: 1 },
            { t: 'segment', a: [2, 4], b: [6, 3], couleur: 'gris', tirets: true, codage: 2 }, { t: 'segment', a: [6, 3], b: [10, 2], couleur: 'gris', tirets: true, codage: 2 },
            { t: 'segment', a: [4, 5], b: [6, 3], couleur: 'gris', tirets: true, codage: 3 }, { t: 'segment', a: [6, 3], b: [8, 1], couleur: 'gris', tirets: true, codage: 3 },
            { t: 'point', p: [3, 2], nom: 'A', cote: 'so', couleur: 'cyan' }, { t: 'point', p: [2, 4], nom: 'B', cote: 'o', couleur: 'cyan' }, { t: 'point', p: [4, 5], nom: 'C', cote: 'n', couleur: 'cyan' },
            { t: 'point', p: [9, 4], nom: 'A′', cote: 'ne', couleur: 'orange' }, { t: 'point', p: [10, 2], nom: 'B′', cote: 'e', couleur: 'orange' }, { t: 'point', p: [8, 1], nom: 'C′', cote: 's', couleur: 'orange' },
            { t: 'point', p: [6, 3], nom: 'O', cote: 'n', couleur: 'jaune', croix: true },
          ],
        },
      },
      { type: 'entrainement', titre: 'Manœuvres autour du point O', objectifs: [O(1), O('a1')] },
      {
        type: 'papier',
        id: 'transformations-1-papier',
        fiche: 'transformations-constructions',
        titre: 'À la règle et au compas : construis des symétriques',
        consigne: 'Imprime la fiche. Construis le symétrique d\'un point, d\'un segment puis d\'un triangle, avec ta règle et ton compas. Fais vérifier tes tracés par un adulte, puis reviens cocher.',
      },
      {
        type: 'ecrit',
        id: 'transformations-1-ecrit',
        consigne: 'Un camarade veut construire le symétrique d\'un point A par rapport à un point O… en pliant sa feuille. Explique-lui en trois phrases au moins pourquoi cela ne marche pas, puis décris la bonne construction.',
        attendus: ['Tu expliques la différence entre plier (symétrie axiale) et tourner d\'un demi-tour (symétrie centrale).', 'Tu décris la construction : la demi-droite [AO), puis la même distance de l\'autre côté de O.', 'Tu emploies le mot « milieu ».'],
        amorces: ['Plier la feuille, c\'est faire une symétrie…', 'Pour une symétrie centrale, il faut…', 'Je trace d\'abord…', 'Ainsi, le point O est…'],
        mots: ['demi-tour', 'centre', 'milieu', 'alignés', 'même distance', 'symétrie axiale'],
      },
    ],
  },
  {
    id: 'transformations-2',
    numero: 2,
    titre: 'Le roi tête en bas',
    accroche: 'Retourne un roi de cœur : il te regarde toujours. Quel est son secret ?',
    image: 'ia-transformations-2',
    objectifs: [O(2)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-transformations-2',
        titre: 'Le jeu de cartes du réfectoire',
        texte: [
          'Au réfectoire de la station, les cadets jouent aux cartes. Tu remarques une chose curieuse : le roi de cœur est dessiné deux fois, tête-bêche. Fais-lui faire un demi-tour, il te regarde encore.',
          'Certains blasons de chevaliers, comme certains logos d\'aujourd\'hui, ont le même pouvoir : retournés tête en bas, ils ne changent pas.',
          'Mais pour que cela marche, le demi-tour ne doit rien déformer. Est-ce vraiment le cas ? Les longueurs, les angles, les aires restent-ils les mêmes ? À toi de le vérifier, puis de trouver quelles figures résistent au demi-tour.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'transformations-mesures',
        titre: 'Le demi-tour déforme-t-il les figures ?',
        consigne: 'Le triangle orange est le symétrique du triangle bleu par rapport au point O. Clique sur le quadrillage pour déplacer O, et compare les mesures des deux triangles.',
      },
      {
        type: 'retenir',
        id: 'transformations-2',
        titre: 'Les propriétés du demi-tour',
        points: [
          'Une figure et son symétrique par rapport à un point sont superposables : le demi-tour déplace la figure sans la déformer.',
          'Le demi-tour conserve les longueurs, les angles et les aires (donc aussi les périmètres).',
          'Le symétrique d\'un segment est un segment de même longueur ; le symétrique d\'un cercle est un cercle de même rayon.',
          'Une droite et sa symétrique par rapport à un point sont parallèles.',
          'Des points alignés ont des symétriques alignés.',
        ],
        exemples: ['AB = 4,5 cm, donc A′B′ = 4,5 cm', 'Un angle de 37° a pour symétrique un angle de 37°', '(AB) et (A′B′) sont parallèles', 'Aire de ABC = aire de A′B′C′'],
        figure: {
          type: 'geo', vue: [0, 0, 12, 6], grille: true,
          elements: [
            { t: 'polygone', pts: [[2, 1], [5, 2], [3, 5]], couleur: 'cyan', rempli: true },
            { t: 'polygone', pts: [[10, 5], [7, 4], [9, 1]], couleur: 'orange', rempli: true },
            { t: 'segment', a: [2, 1], b: [5, 2], couleur: 'cyan', codage: 1 }, { t: 'segment', a: [10, 5], b: [7, 4], couleur: 'orange', codage: 1 },
            { t: 'segment', a: [5, 2], b: [3, 5], couleur: 'cyan', codage: 2 }, { t: 'segment', a: [7, 4], b: [9, 1], couleur: 'orange', codage: 2 },
            { t: 'segment', a: [3, 5], b: [2, 1], couleur: 'cyan', codage: 3 }, { t: 'segment', a: [9, 1], b: [10, 5], couleur: 'orange', codage: 3 },
            { t: 'point', p: [2, 1], nom: 'A', cote: 'so', couleur: 'cyan' }, { t: 'point', p: [5, 2], nom: 'B', cote: 'se', couleur: 'cyan' }, { t: 'point', p: [3, 5], nom: 'C', cote: 'n', couleur: 'cyan' },
            { t: 'point', p: [10, 5], nom: 'A′', cote: 'ne', couleur: 'orange' }, { t: 'point', p: [7, 4], nom: 'B′', cote: 'no', couleur: 'orange' }, { t: 'point', p: [9, 1], nom: 'C′', cote: 's', couleur: 'orange' },
            { t: 'point', p: [6, 3], nom: 'O', cote: 'n', couleur: 'jaune', croix: true },
          ],
        },
      },
      {
        type: 'decouverte',
        widget: 'transformations-centre',
        titre: 'Qui résiste au demi-tour ?',
        consigne: 'Pour chaque figure, annonce d\'abord si elle sera exactement la même après un demi-tour. Vérifie ensuite avec le curseur.',
      },
      {
        type: 'retenir',
        id: 'transformations-2-centre',
        titre: 'Le centre de symétrie d\'une figure',
        points: [
          'Un point O est un centre de symétrie d\'une figure quand le symétrique de la figure par rapport à O est la figure elle-même.',
          'Autrement dit : après un demi-tour autour de O, on ne voit aucune différence.',
          'Le rectangle, le carré, le losange, le parallélogramme et le cercle ont un centre de symétrie. Un triangle n\'en a jamais.',
          'Une figure peut avoir un centre de symétrie sans avoir d\'axe (la lettre N, le parallélogramme), ou des axes sans avoir de centre (la lettre A, le triangle équilatéral).',
        ],
        exemples: ['Avec un centre de symétrie : H, I, N, O, S, X, Z', 'Sans centre de symétrie : A, E, M, T, U, V', 'Le centre de symétrie d\'un rectangle : le point où ses diagonales se coupent'],
      },
      { type: 'entrainement', titre: 'Le défi des blasons', objectifs: [O(2), O('a2')] },
      {
        type: 'oral',
        id: 'transformations-2-oral',
        consigne: 'Choisis un objet qui a un centre de symétrie : une carte à jouer, une lettre, un logo, une hélice… En 60 secondes, présente-le : montre où est son centre, explique comment tu le vérifies, et dis s\'il a aussi un axe de symétrie.',
        duree: 60,
        grille: ['J\'ai nommé l\'objet et montré son centre de symétrie.', 'J\'ai expliqué le test du demi-tour.', 'J\'ai dit s\'il avait aussi un axe de symétrie, et pourquoi.', 'J\'ai utilisé les mots « centre », « demi-tour » et « symétrique ».'],
      },
      { type: 'carte', id: 'transformations-noether' },
    ],
  },
]
