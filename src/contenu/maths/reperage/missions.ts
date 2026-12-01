// Chapitre « Repérage sur une droite et dans le plan » : les deux missions, étape par étape, et la carte de René Descartes.
// Les faits cités (anneaux de Saturne, vie de Descartes) sont réels.

import type { CarteSavant, ElementGeo, Mission } from '../../../moteur/types'
import { nb } from '../../../moteur/nombres'

const O = (n: number | string) => `reperage-sur-une-droite-et-dans-le-plan.${n}`

export const CARTES: Record<string, CarteSavant> = {
  'reperage-descartes': {
    id: 'reperage-descartes',
    nom: 'René Descartes',
    epoque: 'France, 1596 – 1650',
    // Image provisoire : le portrait de Descartes (Wikimedia Commons, domaine public) n'est pas encore ajouté.
    image: 'ia-reperage-2',
    legende: 'L\'écran radar de la station : un repère du plan, comme celui que Descartes a imaginé.',
    texte: [
      'René Descartes est un philosophe et mathématicien français, né en 1596 en Touraine. En 1637, il publie « La Géométrie », un texte qui va changer les mathématiques.',
      'Son idée : repérer les points par des nombres. Une figure peut alors se décrire par des calculs, et un calcul peut se dessiner. Pierre de Fermat, un autre Français, a eu la même idée à la même époque.',
      'En son honneur, les coordonnées d\'un point s\'appellent aussi « coordonnées cartésiennes ». Chaque fois qu\'un jeu vidéo affiche un personnage à l\'écran, il se sert de cette idée.',
    ],
  },
}

/** La droite graduée de la leçon : quatre intervalles entre 0 et 1, deux points A et B. */
const DROITE_LECON: ElementGeo[] = [
  { t: 'fleche', a: [-0.7, 0], b: [9.7, 0] },
  ...Array.from({ length: 10 }, (_, i): ElementGeo => ({ t: 'segment', a: [i, i === 2 || i === 6 ? -0.26 : -0.14], b: [i, i === 2 || i === 6 ? 0.26 : 0.14] })),
  { t: 'texte', p: [2, -0.65], txt: '0' },
  { t: 'texte', p: [6, -0.65], txt: '1' },
  { t: 'point', p: [5, 0], nom: 'A', cote: 'n', couleur: 'orange' },
  { t: 'texte', p: [5, -0.65], txt: '0,75', couleur: 'orange', petit: true },
  { t: 'point', p: [1, 0], nom: 'B', cote: 'n', couleur: 'cyan' },
  { t: 'texte', p: [1, -0.65], txt: '−0,25', couleur: 'cyan', petit: true },
]

export const MISSIONS: Mission[] = [
  {
    id: 'reperage-1',
    numero: 1,
    titre: 'Les balises de l\'anneau',
    accroche: 'Une règle géante le long des anneaux de Saturne… dont presque aucune graduation ne porte de nombre.',
    image: 'ia-reperage-1',
    objectifs: [O(1)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'saturne',
        titre: 'Cap sur Saturne',
        texte: [
          'Cadet {prenom}, cap sur Saturne ! Ses anneaux sont faits de milliards de morceaux de glace et de roche : certains sont fins comme de la poussière, d\'autres gros comme une maison.',
          'L\'Académie veut en dresser la carte. Le long d\'un anneau, tes éclaireurs ont tendu une ligne de balises, comme une immense règle graduée posée dans l\'espace.',
          'Seulement voilà : sur cette règle, deux graduations à peine portent un nombre. Et d\'une carte à l\'autre, une graduation ne vaut pas toujours 1. À toi de retrouver l\'abscisse de chaque balise.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'reperage-decoupage',
        titre: 'L\'unité en morceaux',
        consigne: 'Choisis en combien de parts égales on découpe chaque unité, puis pose la balise à l\'abscisse demandée. Regarde bien ce que vaut une graduation à chaque découpage.',
      },
      {
        type: 'decouverte',
        widget: 'reperage-zoom',
        titre: 'Zoom sur l\'anneau',
        consigne: 'Un signal a été capté, mais il tombe entre deux graduations. Zoome jusqu\'à ce qu\'il soit pile sur une graduation, puis donne son abscisse.',
      },
      {
        type: 'retenir',
        id: 'reperage-1',
        titre: 'Se repérer sur une droite graduée',
        points: [
          'Sur une droite graduée, chaque point est repéré par un nombre : son abscisse. Le point d\'abscisse 0 est l\'origine.',
          'Les graduations sont régulières : l\'écart entre deux graduations qui se suivent est toujours le même.',
          'Pour trouver ce que vaut une graduation, je prends deux nombres écrits sur la droite et je divise leur écart par le nombre d\'intervalles qui les séparent.',
          'Pour lire une abscisse ou placer un point, je pars d\'un nombre écrit et je compte les graduations : vers la droite les nombres augmentent, vers la gauche ils diminuent.',
        ],
        exemples: [
          '4 intervalles entre 0 et 1 : une graduation vaut 1 ÷ 4 = 0,25',
          'A est 3 graduations à droite de 0 : 3 × 0,25 = 0,75',
          'B est 1 graduation à gauche de 0 : son abscisse est −0,25',
          '3 graduations de 0,1 à gauche de −6 : −6 − 3 × 0,1 = −6,3',
        ],
        figure: { type: 'geo', vue: [-1, -1.1, 10, 1.1], elements: DROITE_LECON },
      },
      { type: 'entrainement', titre: 'Balisage de l\'anneau', objectifs: [O('a1'), O(1)] },
      {
        type: 'ecrit',
        id: 'reperage-1-ecrit',
        consigne: 'Un nouvel éclaireur croit que, sur une droite graduée, une graduation vaut toujours 1. Explique-lui en trois phrases au moins comment on trouve ce que vaut une graduation, avec un exemple de ton choix.',
        attendus: [
          'Tu dis qu\'il faut regarder deux nombres écrits sur la droite et compter les intervalles entre eux.',
          'Tu donnes un exemple précis, avec le calcul (une division).',
          'Tes phrases commencent par une majuscule et finissent par un point.',
        ],
        amorces: ['Une graduation ne vaut pas toujours 1, car…', 'Pour trouver ce qu\'elle vaut, je…', 'Par exemple, entre 0 et 1, il y a…', 'Donc une graduation vaut…'],
        mots: ['graduation', 'intervalle', 'écart', 'diviser', 'abscisse'],
      },
    ],
  },
  {
    id: 'reperage-2',
    numero: 2,
    titre: 'Alerte sur le radar',
    accroche: 'Des drones pirates approchent. Pour les viser, un seul nombre ne suffit plus : il en faut deux.',
    image: 'ia-reperage-2',
    objectifs: [O(2)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-reperage-2',
        titre: 'Deux nombres pour un point',
        texte: [
          'Alerte, cadet {prenom} ! Le radar de la station détecte des drones pirates tout autour de Saturne.',
          'Sur une droite, un seul nombre suffisait pour dire où se trouve une balise. Mais l\'écran du radar est une surface : un drone peut être à gauche, à droite, en haut, en bas.',
          'Les artilleurs attendent tes ordres. Si tu annonces les nombres dans le mauvais ordre, le tir part ailleurs. Commence par comprendre comment fonctionne le viseur.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'reperage-bataille',
        titre: 'Bataille spatiale',
        consigne: 'Clique sur l\'écran pour déplacer le viseur, puis tire. Observe comment changent les deux nombres du viseur quand tu le déplaces : tu en auras besoin quand il tombera en panne.',
      },
      {
        type: 'retenir',
        id: 'reperage-2',
        titre: 'Se repérer dans le plan',
        points: [
          'Un repère orthogonal du plan est formé de deux droites graduées perpendiculaires : l\'axe des abscisses (horizontal) et l\'axe des ordonnées (vertical). Elles se coupent en l\'origine du repère.',
          'Chaque point est repéré par deux nombres, ses coordonnées : son abscisse, lue sur l\'axe horizontal, et son ordonnée, lue sur l\'axe vertical.',
          'On écrit toujours l\'abscisse en premier : A(3 ; −2) a pour abscisse 3 et pour ordonnée −2.',
          'Un point de l\'axe des abscisses a pour ordonnée 0. Un point de l\'axe des ordonnées a pour abscisse 0. L\'origine a pour coordonnées (0 ; 0).',
        ],
        exemples: [
          'A(3 ; −2) : abscisse 3, ordonnée −2',
          'B(−2 ; 3) n\'est pas le même point que A',
          'C(0 ; 2) est sur l\'axe des ordonnées',
          'D(−4 ; 0) est sur l\'axe des abscisses',
        ],
        figure: {
          type: 'repere',
          x: [-5, 5, 1],
          y: [-4, 4, 1],
          nomX: 'axe des abscisses',
          nomY: 'axe des ordonnées',
          points: [
            { p: [3, -2], nom: 'A' },
            { p: [-2, 3], nom: 'B', couleur: 'cyan' },
            { p: [0, 2], nom: 'C', couleur: 'vert' },
            { p: [-4, 0], nom: 'D', couleur: 'rose' },
          ],
          lignes: [{ pts: [[3, 0], [3, -2], [0, -2]], couleur: 'orange', tirets: true }],
        },
      },
      { type: 'entrainement', titre: 'Artilleur du radar', objectifs: [O(2), O(1)] },
      {
        type: 'conjecture',
        enonce: 'Quand on échange l\'abscisse et l\'ordonnée d\'un point, on obtient toujours un autre point : (a ; b) et (b ; a) ne sont jamais au même endroit.',
        vraie: false,
        contre: (a, b) => a === b,
        essai: (a, b) =>
          `Le point (a ; b) a pour abscisse ${nb(a)}, alors que le point (b ; a) a pour abscisse ${nb(b)} : ce sont bien deux points différents. Cet essai va dans le sens de l'affirmation. Existe-t-il un point qui ne bouge pas quand on échange ses coordonnées ?`,
        aideContre: 'Un contre-exemple serait : deux nombres a et b pour lesquels (a ; b) et (b ; a) sont le même point.',
        conclusion: 'Quand a = b, échanger ne change rien : le point (3 ; 3) reste le point (3 ; 3). L\'affirmation est donc fausse, à cause du mot « toujours ». Mais dès que a et b sont différents, l\'ordre compte : (2 ; 5) et (5 ; 2) sont deux points différents. Voilà pourquoi on écrit toujours l\'abscisse en premier.',
      },
      {
        type: 'decouverte',
        widget: 'reperage-dessin',
        titre: 'Le dessin mystère',
        consigne: 'Place les points dans l\'ordre de la liste. Ils sont reliés au fur et à mesure : essaie de deviner le dessin avant la fin.',
      },
      {
        type: 'papier',
        id: 'reperage-2-papier',
        fiche: 'reperage-dessin',
        titre: 'Sur papier : dessins par coordonnées',
        consigne: 'Imprime la fiche. Place les points au crayon et relie-les à la règle pour faire apparaître le dessin caché, puis invente le tien et écris sa liste de coordonnées. Reviens cocher quand c\'est fait.',
      },
      {
        type: 'oral',
        id: 'reperage-2-oral',
        consigne: 'En 60 secondes, explique à voix haute comment tu places le point A(−3 ; 2) dans un repère, comme si tu guidais par radio quelqu\'un qui ne voit pas ton écran. Emploie les mots origine, abscisse, ordonnée et axe.',
        duree: 60,
        grille: [
          'J\'ai dit d\'où je partais : l\'origine du repère.',
          'J\'ai expliqué l\'abscisse avant l\'ordonnée.',
          'J\'ai employé les mots abscisse, ordonnée et axe.',
          'J\'ai parlé assez fort, sans lire.',
        ],
      },
      { type: 'carte', id: 'reperage-descartes' },
    ],
  },
]
