// Chapitre « Parallélogrammes » : les quatre missions, étape par étape.
// Les faits cités (Station spatiale, Saturne, Titan, terrain de foot, Euclide) sont réels et arrondis.

import type { CarteSavant, Mission } from '../../../moteur/types'
import { fmt } from '../../../moteur/nombres'

const O = (n: number | string) => `parallelogrammes.${n}`

export const CARTES: Record<string, CarteSavant> = {
  'parallelogrammes-euclide': {
    id: 'parallelogrammes-euclide',
    nom: 'Euclide',
    epoque: 'Alexandrie (Égypte), vers 300 avant J.-C.',
    image: 'angles-euclide',
    legende: 'Un morceau de papyrus des Éléments d\'Euclide, recopié vers l\'an 100 et retrouvé à Oxyrhynque, en Égypte.',
    texte: [
      'Vers 300 avant J.-C., dans la ville d\'Alexandrie, Euclide rassemble toute la géométrie de son temps dans un ouvrage en treize livres : les Éléments.',
      'Dans le premier livre, il démontre que deux parallélogrammes qui ont la même base et la même hauteur ont la même aire, même si l\'un est beaucoup plus penché que l\'autre. C\'est exactement ce que tu as vu en découpant et en recollant le triangle.',
      'Euclide ne se contente jamais de mesurer : il prouve chaque propriété à partir des précédentes, pas à pas. Pendant plus de deux mille ans, on a appris la géométrie dans ses Éléments.',
    ],
  },
}

export const MISSIONS: Mission[] = [
  {
    id: 'parallelogrammes-1',
    numero: 1,
    titre: 'Le panneau qui se déforme',
    accroche: 'Un cadre articulé penche, s\'aplatit, se redresse… mais certaines choses ne bougent jamais.',
    image: 'ia-parallelogrammes-1',
    objectifs: [O(1), O(3)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'iss',
        titre: 'Cap sur Saturne',
        texte: [
          'Cap sur Saturne, cadet {prenom}. Là-bas, la lumière du Soleil est environ 90 fois plus faible que sur Terre : pour produire de l\'électricité, il faut de très grands panneaux solaires.',
          'Sur la Station spatiale internationale, chaque aile de panneaux mesure environ 35 m de long et 12 m de large. Les nôtres sont montés sur des cadres articulés, pour se replier pendant le voyage.',
          'Quand le cadre bouge, il penche, il s\'aplatit, il se redresse. Pourtant, les ingénieurs affirment que certaines mesures ne changent jamais. À toi de trouver lesquelles.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'parallelogrammes-articule',
        titre: 'Le panneau articulé',
        consigne: 'Le cadre ABCD a quatre barres : deux de 6 m, deux de 4 m. Ses côtés opposés restent toujours parallèles. Déforme-le avec le curseur et observe les mesures.',
      },
      {
        type: 'retenir',
        id: 'parallelogrammes-1',
        titre: 'Le parallélogramme',
        points: [
          'Un parallélogramme est un quadrilatère dont les côtés opposés sont parallèles.',
          'Dans un parallélogramme, les côtés opposés ont la même longueur.',
          'Dans un parallélogramme, les diagonales se coupent en leur milieu. Ce point est le centre du parallélogramme.',
          'Attention : en général, les deux diagonales n\'ont pas la même longueur.',
        ],
        exemples: ['(AB) // (DC) et (AD) // (BC)', 'AB = DC et AD = BC', 'OA = OC et OB = OD'],
        figure: {
          type: 'geo', vue: [-2.6, -1.3, 12.6, 5.3],
          elements: [
            { t: 'polygone', pts: [[0, 0], [7, 0], [10, 4], [3, 4]], couleur: 'cyan', rempli: true },
            { t: 'segment', a: [5, 2], b: [0, 0], couleur: 'gris', tirets: true, codage: 1 }, { t: 'segment', a: [5, 2], b: [10, 4], couleur: 'gris', tirets: true, codage: 1 },
            { t: 'segment', a: [5, 2], b: [7, 0], couleur: 'gris', tirets: true, codage: 2 }, { t: 'segment', a: [5, 2], b: [3, 4], couleur: 'gris', tirets: true, codage: 2 },
            { t: 'texte', p: [3.5, -0.55], txt: '7 cm' }, { t: 'texte', p: [6.5, 4.55], txt: '7 cm' },
            { t: 'texte', p: [0.6, 2.4], txt: '5 cm' }, { t: 'texte', p: [9.4, 1.6], txt: '5 cm' },
            { t: 'point', p: [0, 0], nom: 'A', cote: 'so' }, { t: 'point', p: [7, 0], nom: 'B', cote: 'se' }, { t: 'point', p: [10, 4], nom: 'C', cote: 'ne' }, { t: 'point', p: [3, 4], nom: 'D', cote: 'no' },
            { t: 'point', p: [5, 2], nom: 'O', cote: 's', couleur: 'orange' },
          ],
        },
      },
      { type: 'entrainement', titre: 'Contrôle des panneaux', objectifs: [O(1), O(3), O('a1')] },
      {
        type: 'oral',
        id: 'parallelogrammes-1-oral',
        consigne: 'En 60 secondes, explique à quelqu\'un qui n\'a jamais entendu ce mot ce qu\'est un parallélogramme, puis cite ses deux propriétés (côtés opposés, diagonales). Aide-toi d\'un objet ou d\'un dessin à main levée.',
        duree: 60,
        grille: ['J\'ai donné la définition avec le mot « parallèles ».', 'J\'ai cité la propriété des côtés opposés.', 'J\'ai cité la propriété des diagonales, avec le mot « milieu ».', 'J\'ai parlé assez fort, sans lire.'],
      },
    ],
  },
  {
    id: 'parallelogrammes-2',
    numero: 2,
    titre: 'Le quatrième sommet',
    accroche: 'Trois points d\'attache sont posés. Où fixer le quatrième ?',
    image: 'saturne',
    objectifs: [O(2), O(4)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'saturne',
        titre: 'En orbite autour de Saturne',
        texte: [
          'Te voilà en orbite autour de Saturne. Ses anneaux principaux mesurent plus de 270 000 km d\'un bord à l\'autre, alors que leur épaisseur dépasse rarement un kilomètre.',
          'Le robot de maintenance doit fixer un nouveau panneau sur la coque. Trois points d\'attache sont déjà posés ; il lui manque le quatrième, et le cadre doit être un parallélogramme parfait.',
          'Autre souci : pour vérifier son travail, le robot ne sait pas contrôler que deux barres sont parallèles. Il sait seulement mesurer des longueurs. Est-ce que cela peut suffire ?',
        ],
      },
      {
        type: 'decouverte',
        widget: 'parallelogrammes-baguettes',
        titre: 'Les deux baguettes',
        consigne: 'Deux baguettes se croisent en O : ce sont les diagonales du quadrilatère ABCD. Déplace le point de croisement le long de chaque baguette et observe ce que devient ABCD.',
      },
      {
        type: 'retenir',
        id: 'parallelogrammes-2',
        titre: 'Reconnaître et construire un parallélogramme',
        points: [
          'Si les diagonales d\'un quadrilatère se coupent en leur milieu, alors c\'est un parallélogramme.',
          'Si les côtés opposés d\'un quadrilatère (non croisé) ont la même longueur deux à deux, alors c\'est un parallélogramme.',
          'Une seule paire de côtés opposés de même longueur ne suffit pas, ni une seule diagonale coupée en son milieu.',
          'Pour démontrer, on écrit trois lignes : « Je sais que… Or… Donc… ».',
        ],
        exemples: [
          'Je sais que O est le milieu de [AC] et de [BD]. Or si les diagonales d\'un quadrilatère se coupent en leur milieu, alors c\'est un parallélogramme. Donc ABCD est un parallélogramme.',
          'Sur quadrillage : pour placer D, on refait à partir de A le déplacement qui mène de B à C.',
          'Au compas : D est à la distance BC du point A et à la distance AB du point C.',
        ],
        figure: {
          type: 'geo', vue: [-2.4, -1.2, 11.4, 5.2],
          elements: [
            { t: 'segment', a: [0, 0], b: [7, 0], couleur: 'cyan' }, { t: 'segment', a: [7, 0], b: [9, 4], couleur: 'cyan' },
            { t: 'segment', a: [0, 0], b: [2, 4], couleur: 'orange', tirets: true }, { t: 'segment', a: [9, 4], b: [2, 4], couleur: 'orange', tirets: true },
            { t: 'fleche', a: [7.25, 0.1], b: [9.25, 4.1], couleur: 'jaune' }, { t: 'fleche', a: [-0.25, 0.1], b: [1.75, 4.1], couleur: 'jaune' },
            { t: 'point', p: [0, 0], nom: 'A', cote: 'so' }, { t: 'point', p: [7, 0], nom: 'B', cote: 'se' }, { t: 'point', p: [9, 4], nom: 'C', cote: 'ne' }, { t: 'point', p: [2, 4], nom: 'D', cote: 'no', couleur: 'orange' },
          ],
        },
      },
      { type: 'entrainement', titre: 'Poser le quatrième point', objectifs: [O(2), O(4)] },
      {
        type: 'ecrit',
        id: 'parallelogrammes-2-ecrit',
        consigne: 'Le robot annonce : « Mon quadrilatère a deux côtés opposés de même longueur, donc c\'est un parallélogramme. » A-t-il raison ? Explique pourquoi, puis décris un contre-exemple (dessine-le d\'abord dans ton cahier).',
        attendus: ['Tu dis clairement si le robot a raison ou tort.', 'Tu décris un quadrilatère qui a deux côtés opposés de même longueur sans être un parallélogramme.', 'Tu dis ce que le robot devrait vérifier en plus.'],
        amorces: ['Le robot a…', 'Par exemple, un trapèze…', 'Pour être sûr, il faudrait aussi que…'],
        mots: ['côtés opposés', 'trapèze', 'contre-exemple', 'même longueur', 'diagonales', 'milieu'],
      },
      {
        type: 'papier',
        id: 'parallelogrammes-constructions',
        fiche: 'parallelogrammes-constructions',
        titre: 'À la règle et au compas : quatre constructions',
        consigne: 'Sur la fiche, construis un parallélogramme de deux façons, puis un losange et un rectangle. Fais vérifier tes tracés par un adulte, puis reviens cocher.',
      },
    ],
  },
  {
    id: 'parallelogrammes-3',
    numero: 3,
    titre: 'La salle des mosaïques',
    accroche: 'Rectangle, losange ou carré ? Un robot carreleur doit le savoir sans se tromper.',
    image: 'ia-parallelogrammes-2',
    objectifs: [O(5), O(6)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-parallelogrammes-2',
        titre: 'Des milliers de dalles',
        texte: [
          'Dans la grande salle de la station, le sol sera une mosaïque, comme dans les villas romaines. Les Romains assemblaient de petits cubes de pierre, les tesselles ; nous, nous poserons des dalles : des rectangles, des losanges et des carrés.',
          'Les dalles arrivent en vrac, et le robot carreleur doit les trier. Problème : son bras ne sait mesurer que les deux diagonales d\'une dalle et l\'angle qu\'elles forment.',
          'Avec seulement les diagonales, peut-on reconnaître à coup sûr un rectangle, un losange ou un carré ? C\'est ce que tu vas découvrir.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'parallelogrammes-diagonales',
        titre: 'L\'atelier des diagonales',
        consigne: 'Tu règles les deux diagonales d\'un parallélogramme : leur longueur et l\'angle entre elles. Observe les côtés et les angles de ABCD, puis relève les trois défis.',
      },
      {
        type: 'retenir',
        id: 'parallelogrammes-3',
        titre: 'Rectangle, losange, carré',
        points: [
          'Un rectangle est un quadrilatère qui a quatre angles droits. Un losange est un quadrilatère qui a quatre côtés de même longueur. Un carré est à la fois un rectangle et un losange.',
          'Ce sont des parallélogrammes particuliers : ils ont toutes les propriétés du parallélogramme.',
          'Si un parallélogramme a ses diagonales de même longueur (ou un angle droit), alors c\'est un rectangle.',
          'Si un parallélogramme a ses diagonales perpendiculaires (ou deux côtés consécutifs de même longueur), alors c\'est un losange.',
        ],
        exemples: ['Même milieu + même longueur : rectangle', 'Même milieu + perpendiculaires : losange', 'Même milieu + même longueur + perpendiculaires : carré'],
        figure: {
          type: 'geo', vue: [-1, -3.4, 15, 3.4],
          elements: [
            { t: 'polygone', pts: [[0, -2], [6, -2], [6, 2], [0, 2]], couleur: 'cyan', rempli: true },
            ...([[0, -2], [6, -2], [6, 2], [0, 2]] as [number, number][]).map((p) => ({ t: 'segment' as const, a: [3, 0] as [number, number], b: p, couleur: 'gris' as const, tirets: true, codage: 1 as const })),
            { t: 'texte', p: [3, -2.8], txt: 'rectangle' },
            { t: 'polygone', pts: [[8.5, 0], [11.5, -2], [14.5, 0], [11.5, 2]], couleur: 'vert', rempli: true },
            { t: 'segment', a: [11.5, 0], b: [8.5, 0], couleur: 'gris', tirets: true, codage: 1 }, { t: 'segment', a: [11.5, 0], b: [14.5, 0], couleur: 'gris', tirets: true, codage: 1 },
            { t: 'segment', a: [11.5, 0], b: [11.5, -2], couleur: 'gris', tirets: true, codage: 2 }, { t: 'segment', a: [11.5, 0], b: [11.5, 2], couleur: 'gris', tirets: true, codage: 2 },
            { t: 'angle', s: [11.5, 0], a: [14.5, 0], b: [11.5, 2], droit: true, couleur: 'orange' },
            { t: 'texte', p: [11.5, -2.8], txt: 'losange' },
          ],
        },
      },
      { type: 'entrainement', titre: 'Le tri des dalles', objectifs: [O(5), O(6), O('a2')] },
      {
        type: 'ecrit',
        id: 'parallelogrammes-3-ecrit',
        consigne: 'Les diagonales [EG] et [FH] d\'un quadrilatère EFGH se coupent en leur milieu et sont perpendiculaires. Rédige la démonstration que EFGH est un losange, en deux étapes : chaque étape s\'écrit « Je sais que… Or… Donc… ».',
        attendus: ['Première étape : tu démontres que EFGH est un parallélogramme.', 'Deuxième étape : tu démontres que ce parallélogramme est un losange.', 'Chaque étape cite une propriété complète, qui commence par « si ».'],
        amorces: ['Je sais que les diagonales…', 'Or si les diagonales d\'un quadrilatère…', 'Donc EFGH est…', 'Je sais maintenant que…'],
        mots: ['diagonales', 'milieu', 'perpendiculaires', 'parallélogramme', 'losange', 'or', 'donc'],
      },
    ],
  },
  {
    id: 'parallelogrammes-4',
    numero: 4,
    titre: 'Le terrain de Titan',
    accroche: 'Un stade sur une lune de Saturne : combien de pelouse, combien de dalles ?',
    image: 'stade-foot',
    objectifs: [O(7), O(8)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'stade-foot',
        titre: 'Un stade pour la base',
        texte: [
          'Dernière escale : Titan, la plus grande lune de Saturne, plus grande encore que la planète Mercure. L\'Académie veut y installer un terrain de foot sous dôme.',
          'Sur Terre, un grand terrain mesure 105 m sur 68 m. Il faut commander la pelouse, vendue à l\'hectare, les dalles des vestiaires, mesurées en centimètres, et des panneaux solaires en forme de parallélogramme.',
          'Pour ne rien gaspiller, il te faut deux outils : calculer l\'aire d\'un parallélogramme, et passer d\'une unité d\'aire à une autre sans te tromper.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'parallelogrammes-decoupe',
        titre: 'Du parallélogramme au rectangle',
        consigne: 'Un parallélogramme est dessiné sur un quadrillage. Découpe-le et recolle le morceau pour obtenir une figure dont tu sais déjà calculer l\'aire.',
      },
      {
        type: 'conjecture',
        enonce: 'Un rectangle qui a un plus grand périmètre qu\'un carré de côté 4 cm a toujours une plus grande aire que ce carré.',
        vraie: false,
        contre: (a, b) => a > 0 && b > 0 && 2 * (a + b) > 16 && a * b <= 16,
        essai: (a, b) =>
          a <= 0 || b <= 0 ? 'Les deux dimensions d\'un rectangle sont des nombres positifs.'
          : 2 * (a + b) <= 16 ? `Ton rectangle a un périmètre de ${fmt(2 * (a + b))} cm, qui n'est pas plus grand que 16 cm : il ne permet pas de tester l'affirmation.`
          : `Périmètre : ${fmt(2 * (a + b))} cm, plus grand que 16 cm. Aire : ${fmt(a * b)} cm², plus grande que 16 cm². Cet exemple va dans le sens de l'affirmation. Essaie un rectangle très allongé.`,
        aideContre: 'Choisis la longueur a et la largeur b d\'un rectangle, en centimètres. Le carré de côté 4 cm a un périmètre de 16 cm et une aire de 16 cm².',
        conclusion: 'Un rectangle de 10 cm sur 1 cm a un périmètre de 22 cm, mais une aire de 10 cm² seulement. Le périmètre mesure le tour, l\'aire mesure la surface : ce sont deux grandeurs différentes, et l\'une ne dit rien de l\'autre.',
      },
      {
        type: 'retenir',
        id: 'parallelogrammes-4',
        titre: 'Aires et unités d\'aire',
        points: [
          'Aire d\'un parallélogramme = base × hauteur. La hauteur est perpendiculaire à la base choisie : ce n\'est pas la longueur du côté penché.',
          'Pour une figure complexe, on la découpe en figures simples (rectangles, triangles, parallélogrammes) et on additionne les aires, ou bien on soustrait l\'aire de ce qui manque.',
          'Longueurs : 1 m = 100 cm. Aires : 1 m² = 100 × 100 = 10 000 cm². Avant de calculer, toutes les longueurs doivent être dans la même unité.',
          'Un hectare (ha) est l\'aire d\'un carré de 100 m de côté : 1 ha = 10 000 m².',
        ],
        exemples: ['Base 6 cm, hauteur 4 cm : aire = 6 × 4 = 24 cm²', '2,5 m² = 25 000 cm²', 'Terrain de 105 m sur 68 m : 7 140 m² = 0,714 ha'],
        figure: {
          type: 'geo', vue: [-2.6, -1.4, 11.6, 5.2],
          elements: [
            { t: 'polygone', pts: [[0, 0], [6, 0], [9, 4], [3, 4]], couleur: 'cyan', rempli: true },
            { t: 'segment', a: [3, 4], b: [3, 0], couleur: 'orange', tirets: true },
            { t: 'angle', s: [3, 0], a: [0, 0], b: [3, 4], droit: true, couleur: 'orange' },
            { t: 'texte', p: [3, -0.6], txt: 'base : 6 cm' },
            { t: 'texte', p: [4.6, 2], txt: 'hauteur : 4 cm', couleur: 'orange' },
            { t: 'texte', p: [8.7, 1.8], txt: '5 cm' },
          ],
        },
      },
      { type: 'entrainement', titre: 'Le chantier du stade', objectifs: [O(7), O(8)] },
      {
        type: 'oral',
        id: 'parallelogrammes-4-oral',
        consigne: 'Choisis un des problèmes du chantier. Présente ta solution en 60 secondes, comme devant l\'équipe : ce que l\'on cherche, les conversions, le calcul, la réponse avec son unité.',
        duree: 60,
        grille: ['J\'ai dit ce que l\'on cherchait.', 'J\'ai expliqué la conversion d\'unités et pourquoi elle était nécessaire.', 'J\'ai donné le calcul et la réponse avec son unité.', 'J\'ai vérifié que le résultat était plausible.'],
      },
      { type: 'carte', id: 'parallelogrammes-euclide' },
    ],
  },
]

export const missionPar = (id: string) => MISSIONS.find((m) => m.id === id)
