// Chapitre « Triangles » : les cinq missions, étape par étape.
// Les faits cités (LightSail 2, formation « en coin », Ératosthène) sont réels et arrondis.

import type { CarteSavant, ElementGeo, Figure, Mission, Pt } from '../../../moteur/types'
import { figAire, figDemo, figMediane } from './exercices'
import { RAD, cadrer, coteDe, droit, longueur, milieu, nomP, pt, seg } from './geometrie'

const O = (n: number | string) => `triangles.${n}`

// ───────────── Les figures des leçons ─────────────

/** Mission 2 : le triangle de côtés 6, 4 et 5 cm et ses deux arcs de compas. */
const A2 = pt(0, 0), B2 = pt(6, 0), C2 = pt(2.25, Math.sqrt(16 - 2.25 * 2.25))
const FIGURE_COMPAS: Figure = cadrer([pt(-0.8, -0.3), pt(6.8, 3.9)], [
  { t: 'cercle', c: A2, r: 4, couleur: 'orange', tirets: true }, { t: 'cercle', c: B2, r: 5, couleur: 'vert', tirets: true },
  { t: 'polygone', pts: [A2, B2, C2] },
  longueur(A2, B2, '6 cm', C2, true), longueur(A2, C2, '4 cm', B2, true, 'orange'), longueur(B2, C2, '5 cm', A2, true, 'vert'),
  nomP(A2, 'A', 'so'), nomP(B2, 'B', 'se'), nomP(C2, 'C', 'n'),
])

/** Mission 3 : un triangle, ses trois médiatrices et son cercle circonscrit. */
const SOMMETS3 = [100, 215, 330].map((t) => pt(5 * Math.cos(t * RAD), 5 * Math.sin(t * RAD)))
const CENTRE3 = pt(0, 0)
const FIGURE_CERCLE: Figure = cadrer([pt(-5, -5), pt(5, 5)], [
  { t: 'cercle', c: CENTRE3, r: 5, couleur: 'cyan' },
  ...SOMMETS3.flatMap((p, i): ElementGeo[] => {
    const q = SOMMETS3[(i + 1) % 3], m = milieu(p, q)
    const loin: Pt = pt(m[0] * 1.6, m[1] * 1.6)
    return [seg(p, m, { codage: (i + 1) as 1 | 2 | 3 }), seg(m, q, { codage: (i + 1) as 1 | 2 | 3 }), { t: 'droite', a: CENTRE3, b: loin, couleur: 'vert', tirets: true }, droit(m, CENTRE3, q, 'vert')]
  }),
  ...SOMMETS3.map((p, i) => nomP(p, 'ABC'[i], coteDe(p, CENTRE3))),
  { t: 'point', p: CENTRE3, nom: 'O', cote: 'e', couleur: 'orange', croix: true },
], 0.13)

export const CARTES: Record<string, CarteSavant> = {
  'triangles-eratosthene': {
    id: 'triangles-eratosthene',
    nom: 'Ératosthène',
    epoque: 'Cyrène puis Alexandrie, vers 276 – 194 av. J.-C.',
    image: 'eratosthene',
    legende: '« Ératosthène enseignant à Alexandrie », tableau de Bernardo Strozzi (1635), musée des Beaux-Arts de Montréal.',
    texte: [
      'Vers 240 avant J.-C., Ératosthène dirige la grande bibliothèque d\'Alexandrie, en Égypte. Il apprend qu\'à Syène, loin au sud, le Soleil éclaire le fond des puits un jour par an, à midi : ce jour-là, ses rayons y tombent à la verticale.',
      'Le même jour, à Alexandrie, un bâton planté bien droit fait une petite ombre : les rayons arrivent inclinés d\'environ 7°, un cinquantième de tour. Comme les rayons du Soleil sont parallèles, cet angle est aussi celui qui sépare les deux villes, vu du centre de la Terre : ce sont deux angles alternes-internes.',
      'Le tour de la Terre vaut donc cinquante fois la distance d\'Alexandrie à Syène. Son résultat, 250 000 stades, correspond à 40 000 km environ : tout près de la vraie valeur. Avec un bâton, une ombre et de la géométrie.',
    ],
  },
}

export const MISSIONS: Mission[] = [
  {
    id: 'triangles-1',
    numero: 1,
    titre: 'Le secret des trois angles',
    accroche: 'Déchire les trois coins d\'un triangle : ils cachent toujours le même secret.',
    image: 'saturne',
    objectifs: [O(1)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'ia-hypatie',
        titre: 'Cap sur Saturne',
        texte: [
          'Cadet {prenom}, te voici en orbite autour de Saturne. Ici commence ta formation de géomètre : sans géométrie, impossible de bâtir une base ou de guider un vaisseau.',
          'Les panneaux de notre dôme sont des triangles. Un technicien a mesuré deux angles de l\'un d\'eux : 50° et 60°. Le troisième est coincé derrière une poutre. Impossible d\'y glisser un rapporteur.',
          'Faut-il démonter la poutre ? Les géomètres de l\'Académie sourient : ils connaissent le secret des trois angles. À toi de le percer.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'triangles-coins',
        titre: 'Les trois coins déchirés',
        consigne: 'Déchire les trois coins du triangle et pose-les côte à côte. Recommence avec un triangle d\'une autre forme. Que remarques-tu ?',
      },
      {
        type: 'retenir',
        id: 'triangles-1',
        titre: 'La somme des angles d\'un triangle',
        points: [
          'Dans un triangle, la somme des mesures des trois angles vaut toujours 180°.',
          'Pour trouver un angle manquant, on additionne les deux angles connus, puis on retire le total de 180°.',
          'Dans un triangle rectangle, les deux angles aigus font 90° à eux deux. Dans un triangle isocèle, les deux angles à la base sont égaux. Dans un triangle équilatéral, chaque angle mesure 60°.',
          'Démonstration : on trace la droite (d) parallèle à (BC) qui passe par A. Les angles de même couleur sont alternes-internes, donc égaux. Or les trois angles de sommet A forment un angle plat. Donc les trois angles du triangle font 180° à eux trois.',
        ],
        exemples: [
          'Angles de 50° et 60° : le troisième mesure 180° − 110° = 70°',
          'Triangle rectangle avec un angle de 35° : l\'autre mesure 90° − 35° = 55°',
          'Isocèle, 40° au sommet principal : chaque angle à la base mesure 140° ÷ 2 = 70°',
        ],
        figure: figDemo(['A', 'B', 'C'], 50, 60, { B: '50°', C: '60°', gauche: '50°', droite: '60°', milieu: '70°' }),
      },
      { type: 'entrainement', titre: 'Les angles cachés du dôme', objectifs: [O(1), O('a1')] },
      {
        type: 'conjecture',
        enonce: 'On choisit deux mesures a et b, entre 1° et 179°. On peut toujours construire un triangle qui a un angle de a degrés et un angle de b degrés.',
        vraie: false,
        contre: (a, b) => a > 0 && b > 0 && a < 180 && b < 180 && a + b >= 180,
        essai: (a, b) =>
          a <= 0 || b <= 0 || a >= 180 || b >= 180
            ? 'Choisis deux mesures comprises entre 1 et 179.'
            : `Avec ${a}° et ${b}°, le troisième angle mesurerait 180° − ${a + b}° = ${180 - a - b}° : ce triangle existe, ce n'est pas un contre-exemple. Essaie avec de plus grands angles.`,
        aideContre: 'Trouve deux angles a et b qui ne laissent aucune place au troisième.',
        conclusion: 'Elle est fausse : dès que a + b atteint 180°, il ne reste rien pour le troisième angle. Voilà pourquoi aucun triangle n\'a deux angles droits, ni deux angles obtus.',
      },
      {
        type: 'ecrit',
        id: 'triangles-1-ecrit',
        consigne: 'Rédige la démonstration : pourquoi les trois angles d\'un triangle ABC font-ils toujours 180° ? Appuie-toi sur la figure de ta leçon, où la droite (d) passe par A et est parallèle à (BC). Enchaîne tes phrases avec « Je sais que… », « Or… », « Donc… ».',
        attendus: [
          'Tu dis quelle droite on trace : la parallèle à (BC) qui passe par A.',
          'Tu expliques pourquoi les angles de même couleur sont égaux : ils sont alternes-internes et les droites sont parallèles.',
          'Tu utilises l\'angle plat de sommet A, qui mesure 180°.',
          'Tu conclus par une phrase qui commence par « Donc ».',
        ],
        amorces: ['Je sais que la droite (d) est parallèle à…', 'Or, quand deux droites sont parallèles, les angles alternes-internes…', 'Les trois angles de sommet A forment…', 'Donc la somme des angles du triangle…'],
        mots: ['parallèle', 'alternes-internes', 'angle plat', 'or', 'donc'],
      },
    ],
  },
  {
    id: 'triangles-2',
    numero: 2,
    titre: 'La charpente du hangar',
    accroche: 'Trois poutres, un triangle… à condition qu\'il veuille bien se fermer.',
    image: 'ia-triangles-2',
    objectifs: [O(2)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'ia-triangles-2',
        titre: 'Trois poutres',
        texte: [
          'Pour abriter ses vaisseaux, l\'Académie construit un hangar. Sa charpente est faite de triangles, et ce n\'est pas un hasard : un triangle ne se déforme pas. Quatre barres assemblées en rectangle, elles, se couchent dès qu\'on les pousse.',
          'Le chef de chantier t\'envoie trois poutres de 9 m, 4 m et 3 m, avec ce message : « Assemble-moi un triangle. » Tu essaies. Les deux petites poutres refusent de se rejoindre.',
          'Toutes les longueurs ne font donc pas un triangle. Lesquelles conviennent ? Et comment tracer un triangle précis sur un plan, avec une règle, un compas et un rapporteur ?',
        ],
      },
      {
        type: 'decouverte',
        widget: 'triangles-fermeture',
        titre: 'Le triangle se ferme-t-il ?',
        consigne: 'La grande poutre mesure 10 m. Règle les deux autres, devine ce qui va se passer, puis rabats-les. Cherche un triangle qui se ferme, un qui reste ouvert, et le cas limite.',
      },
      {
        type: 'retenir',
        id: 'triangles-2',
        titre: 'Construire un triangle',
        points: [
          'Un triangle existe quand son plus long côté est plus court que la somme des deux autres. S\'il lui est égal, les trois points sont alignés.',
          'Avant de construire, on fait un schéma à main levée et on y écrit toutes les données.',
          'Trois côtés connus : on trace un côté à la règle, puis deux arcs de cercle au compas. Le troisième sommet est à leur intersection.',
          'Deux côtés et l\'angle entre eux : on trace un côté, puis l\'angle au rapporteur, puis on reporte le deuxième côté.',
          'Un côté et deux angles : on trace le côté, puis une demi-droite au rapporteur à chaque extrémité. Elles se coupent au troisième sommet.',
        ],
        exemples: ['4 cm, 5 cm, 6 cm : 4 + 5 = 9, plus que 6. Le triangle existe', '3 cm, 4 cm, 9 cm : 3 + 4 = 7, moins que 9. Impossible', '3 cm, 6 cm, 9 cm : 3 + 6 = 9. Points alignés'],
        figure: FIGURE_COMPAS,
      },
      { type: 'entrainement', titre: 'Sur le plan du hangar', objectifs: [O(2), O('a2')] },
      {
        type: 'papier',
        id: 'triangles-2-papier',
        fiche: 'triangles-construire',
        titre: 'À la règle, au compas et au rapporteur',
        consigne: 'Imprime la fiche et construis les triangles avec tes instruments, en laissant les traits de construction. Fais contrôler les mesures par un adulte, puis reviens cocher.',
      },
    ],
  },
  {
    id: 'triangles-3',
    numero: 3,
    titre: 'Le relais des trois bases',
    accroche: 'Où planter une antenne pour qu\'elle soit à la même distance de trois bases ?',
    image: 'iss',
    objectifs: [O(3)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'galaxie',
        titre: 'À égale distance',
        texte: [
          'Sur Encelade, une lune glacée de Saturne, l\'Académie a installé trois bases : Alpha, Bêta et Céleste. Sur la carte, elles forment un triangle.',
          'Les trois bases ont besoin d\'un relais radio commun. Pour que le signal arrive aussi fort partout, le relais doit se trouver exactement à la même distance des trois.',
          'Un tel point existe-t-il ? Y en a-t-il plusieurs ? Commence avec deux bases seulement : la réponse va se dessiner sous tes yeux.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'triangles-relais',
        titre: 'Le relais idéal',
        consigne: 'Clique sur un nœud du quadrillage pour y placer le relais R : ses distances aux trois bases s\'affichent. Suis les trois étapes.',
      },
      {
        type: 'retenir',
        id: 'triangles-3',
        titre: 'Médiatrices et cercle circonscrit',
        points: [
          'La médiatrice d\'un segment est la droite qui passe par son milieu et qui lui est perpendiculaire.',
          'Tous les points de la médiatrice d\'un segment sont à la même distance de ses deux extrémités.',
          'Les médiatrices des trois côtés d\'un triangle se coupent en un même point : le centre du cercle circonscrit, le cercle qui passe par les trois sommets.',
          'Dans un triangle isocèle, la médiatrice de la base passe par le sommet principal. Dans un triangle rectangle, le centre du cercle circonscrit est le milieu du plus long côté.',
        ],
        exemples: ['M sur la médiatrice de [AB] : MA = MB', 'O centre du cercle circonscrit : OA = OB = OC', 'Deux médiatrices suffisent pour trouver le centre'],
        figure: FIGURE_CERCLE,
      },
      { type: 'entrainement', titre: 'Réglages du relais', objectifs: [O(3)] },
      {
        type: 'oral',
        id: 'triangles-3-oral',
        consigne: 'En une minute, explique à voix haute pourquoi le centre O du cercle circonscrit est à la même distance des trois sommets A, B et C. Commence par : « O est sur la médiatrice de [AB], donc… ».',
        duree: 60,
        grille: ['J\'ai dit ce qu\'est une médiatrice.', 'J\'ai expliqué pourquoi OA = OB, puis pourquoi OB = OC.', 'J\'ai conclu : le cercle de centre O qui passe par A passe aussi par B et C.', 'J\'ai parlé assez fort, sans lire.'],
      },
      {
        type: 'papier',
        id: 'triangles-3-papier',
        fiche: 'triangles-cercle',
        titre: 'Au compas : trois cercles circonscrits',
        consigne: 'Sur la fiche, trace les médiatrices et le cercle circonscrit de trois triangles différents. Regarde bien où tombe le centre à chaque fois, puis reviens cocher.',
      },
    ],
  },
  {
    id: 'triangles-4',
    numero: 4,
    titre: 'La voile solaire',
    accroche: 'Plus la voile est grande, plus la lumière la pousse. Encore faut-il savoir mesurer un triangle.',
    image: 'ia-triangles-1',
    objectifs: [O(5), O(6), O(4)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-triangles-1',
        titre: 'Poussé par la lumière',
        texte: [
          'Une voile solaire n\'a pas besoin de carburant : c\'est la lumière du Soleil qui la pousse. En 2019, la petite sonde LightSail 2 a déployé en orbite une voile de 32 m², faite de quatre triangles.',
          'Plus la voile est grande, plus la poussée est forte. L\'atelier de l\'Académie te confie des voiles triangulaires de toutes les formes : tu dois calculer l\'aire de chacune.',
          'Pour un rectangle, c\'est facile : longueur × largeur. Mais pour un triangle tout penché ? Il te faut une nouvelle ligne, bien droite : la hauteur.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'triangles-aire',
        titre: 'Le sommet qui glisse',
        consigne: 'Fais glisser le sommet C le long des pointillés, puis change la hauteur. Observe l\'aire du triangle et celle du rectangle.',
      },
      {
        type: 'retenir',
        id: 'triangles-4',
        titre: 'Hauteurs et aire d\'un triangle',
        points: [
          'Une hauteur d\'un triangle est une droite qui passe par un sommet et qui est perpendiculaire au côté opposé. On appelle aussi « hauteur » la longueur du segment qui va du sommet à ce côté.',
          'Un triangle a trois hauteurs. Elles sont concourantes : elles passent toutes les trois par un même point.',
          'Quand un angle du triangle est obtus, deux hauteurs tombent à l\'extérieur : on prolonge les côtés pour les tracer.',
          'Aire d\'un triangle = base × hauteur ÷ 2. La base est un côté, au choix ; la hauteur est celle qui est perpendiculaire à ce côté.',
        ],
        exemples: ['Base 8 cm, hauteur 5 cm : aire = 8 × 5 ÷ 2 = 20 cm²', 'Triangle rectangle, côtés de l\'angle droit 3 cm et 4 cm : aire = 3 × 4 ÷ 2 = 6 cm²', 'Aire 24 cm², base 8 cm : hauteur = 48 ÷ 8 = 6 cm'],
        figure: figAire({ h: 5, p: 3, q: 5, noms: ['A', 'B', 'C'], u: 'cm', cotes: [] }),
      },
      { type: 'entrainement', titre: 'L\'atelier des voiles', objectifs: [O(5), O(6), O(4)] },
      {
        type: 'papier',
        id: 'triangles-4-papier',
        fiche: 'triangles-hauteurs',
        titre: 'À l\'équerre : les trois hauteurs',
        consigne: 'Sur la fiche, trace à l\'équerre les trois hauteurs de deux triangles, puis calcule une même aire de trois façons. Reviens cocher quand c\'est fait.',
      },
    ],
  },
  {
    id: 'triangles-5',
    numero: 5,
    titre: 'Le partage du Gardien',
    accroche: 'Couper un triangle en deux parts égales d\'un seul trait : les médianes savent faire.',
    image: 'ia-gardien',
    objectifs: [O(7), O(8), O(9)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'vercingetorix',
        titre: 'Deux parts égales',
        texte: [
          'Dans l\'Antiquité, les guerriers attaquaient parfois en pointe : une formation en triangle, que les Romains appelaient « le coin ». Vue du ciel, elle dessine un triangle isocèle.',
          'Le Gardien des problèmes te lance un défi dans le même esprit. Il te tend une plaque de métal triangulaire, toute de travers : « Coupe-la en deux morceaux de même aire. Un seul trait, bien droit, en partant d\'un sommet. »',
          'Par où passer ? Par le pied de la hauteur ? Par le milieu du côté d\'en face ? Fais tes essais, puis prouve que ta méthode marche pour tous les triangles.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'triangles-mediane',
        titre: 'Le trait qui partage',
        consigne: 'Déplace le point M sur le côté [BC] jusqu\'à ce que les deux morceaux aient la même aire. Recommence avec une plaque d\'une autre forme.',
      },
      {
        type: 'retenir',
        id: 'triangles-5',
        titre: 'Médianes et triangles particuliers',
        points: [
          'Une médiane d\'un triangle joint un sommet au milieu du côté opposé.',
          'Une médiane partage le triangle en deux triangles de même aire : leurs bases ont la même longueur et ils ont la même hauteur.',
          'Dans un triangle isocèle, la médiane et la hauteur issues du sommet principal sont confondues. Cette droite est aussi la médiatrice de la base : c\'est l\'axe de symétrie du triangle.',
          'Ne confonds pas. Hauteur : un sommet et un angle droit. Médiane : un sommet et un milieu. Médiatrice : un milieu et un angle droit.',
        ],
        exemples: ['M milieu de [BC] : [AM] est la médiane issue de A', 'Aire de ABC = 36 cm² : aire de ABM = aire de AMC = 18 cm²', 'ABC isocèle en A : (AM) est médiane, hauteur et médiatrice de [BC]'],
        figure: figMediane([pt(3, 6), pt(0, 0), pt(10, 0)], ['A', 'B', 'C'], { hauteur: true, couleurs: true }),
      },
      { type: 'entrainement', titre: 'Les défis du Gardien', objectifs: [O(7), O(8), O(9), O(4)] },
      {
        type: 'ecrit',
        id: 'triangles-5-ecrit',
        consigne: 'Démontre que la médiane [AM] partage le triangle ABC en deux triangles de même aire. Appuie-toi sur la figure de ta leçon, où [AH] est la hauteur issue de A. Enchaîne tes phrases avec « Je sais que… », « Or… », « Donc… ».',
        attendus: [
          'Tu dis que M est le milieu de [BC], donc que BM = MC.',
          'Tu dis que [AH] est la hauteur des deux triangles ABM et AMC.',
          'Tu rappelles la formule : aire = base × hauteur ÷ 2.',
          'Tu conclus par une phrase qui commence par « Donc ».',
        ],
        amorces: ['Je sais que [AM] est une médiane, donc M est…', 'Les triangles ABM et AMC ont la même hauteur :…', 'Or l\'aire d\'un triangle est égale à…', 'Donc l\'aire de ABM…'],
        mots: ['médiane', 'milieu', 'base', 'hauteur', 'aire', 'or', 'donc'],
      },
      {
        type: 'oral',
        id: 'triangles-5-oral',
        consigne: 'En une minute, présente au Gardien les trois droites remarquables d\'un triangle : la hauteur, la médiane et la médiatrice. Dis ce qui les distingue, puis ce qui se passe dans un triangle isocèle.',
        duree: 60,
        grille: ['J\'ai défini chacune des trois droites.', 'J\'ai dit clairement ce qui les distingue.', 'J\'ai expliqué le cas du triangle isocèle.', 'J\'ai parlé assez fort, sans lire.'],
      },
      {
        type: 'papier',
        id: 'triangles-5-papier',
        fiche: 'triangles-medianes',
        titre: 'Le triangle en équilibre',
        consigne: 'Sur la fiche, trace les trois médianes d\'un triangle, puis fais l\'expérience du carton en équilibre sur la pointe d\'un crayon. Reviens cocher quand c\'est fait.',
      },
      { type: 'carte', id: 'triangles-eratosthene' },
    ],
  },
]
