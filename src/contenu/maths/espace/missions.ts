// Chapitre « Représentation de l'espace » : les trois missions, étape par étape, et la carte d'Archimède.
// Les faits cités (Station spatiale internationale, Archimède) sont réels.

import type { CarteSavant, Mission } from '../../../moteur/types'
import { nb } from '../../../moteur/nombres'
import { PATRON_LECON } from './exercices'

const O = (n: number | string) => `representation-de-l-espace.${n}`

export const CARTES: Record<string, CarteSavant> = {
  'espace-archimede': {
    id: 'espace-archimede',
    nom: 'Archimède',
    epoque: 'Syracuse (Sicile), vers 287 – 212 avant J.-C.',
    image: 'espace-archimede',
    legende: '« Archimède pensif », tableau de Domenico Fetti (vers 1620), Gemäldegalerie Alte Meister, Dresde.',
    texte: [
      `Archimède vit à Syracuse, une cité grecque de Sicile, il y a plus de ${nb(2200)} ans. Il est à la fois mathématicien, physicien et ingénieur.`,
      'Il démontre comment calculer l\'aire d\'un disque. Puis, en dessinant des polygones à 96 côtés, il prouve que π est un peu plus grand que 3,140 et un peu plus petit que 3,143.',
      'Sa plus grande fierté : avoir découvert qu\'une boule occupe exactement les deux tiers du cylindre qui l\'entoure. Il avait demandé que l\'on grave une sphère et un cylindre sur sa tombe.',
    ],
  },
}

export const MISSIONS: Mission[] = [
  {
    id: 'espace-1',
    numero: 1,
    titre: 'Les plans de la station',
    accroche: 'Dessiner un module sur un écran plat, le découper dans une plaque : les deux secrets des ingénieurs.',
    image: 'ia-academie',
    objectifs: [O(1), O(2)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'iss',
        titre: 'Chantier en orbite',
        texte: [
          'Cadet {prenom}, cap sur Saturne. L\'Académie y agrandit sa station : de nouveaux modules doivent être construits, et c\'est toi qui vas lire les plans.',
          'Regarde la Station spatiale internationale, la vraie : presque tous ses modules sont des cylindres. Les nôtres seront des pavés droits, des prismes droits et des cylindres.',
          'Mais un écran est plat, et une plaque de métal aussi. Comment dessiner un solide sur une surface plane ? Et comment le découper dans une plaque avant de la plier ?',
        ],
      },
      {
        type: 'decouverte',
        widget: 'espace-patron',
        titre: 'Le patron qui se replie',
        consigne: 'Trois assemblages de six rectangles. Pour chacun, fais d\'abord ta prédiction, puis plie-le cran après cran pour voir si tu avais raison.',
      },
      {
        type: 'retenir',
        id: 'espace-1',
        titre: 'Perspective cavalière et patrons',
        points: [
          'La perspective cavalière dessine un solide à plat en donnant l\'impression du volume : la face avant n\'est pas déformée, les arêtes parallèles restent parallèles, les arêtes cachées sont en pointillés.',
          'Un prisme droit a deux bases identiques, qui sont des polygones, et des faces latérales rectangulaires. Le pavé droit est un prisme droit dont les bases sont des rectangles.',
          'Un cylindre de révolution a deux bases, qui sont des disques identiques, et une surface latérale courbe.',
          'Un patron est une figure plane qui, découpée et pliée, donne le solide. Deux côtés qui se collent l\'un contre l\'autre ont la même longueur.',
          'Patron du cylindre : deux disques et un rectangle, dont la longueur est le périmètre d\'un disque.',
        ],
        exemples: [
          'Pavé droit : 6 faces, 12 arêtes, 8 sommets',
          'Prisme droit à base triangulaire : 5 faces, 9 arêtes, 6 sommets',
          'Patron d\'un pavé droit : 6 rectangles, identiques deux à deux',
        ],
        figure: PATRON_LECON,
      },
      { type: 'entrainement', titre: 'Bureau d\'études', objectifs: [O(1), O(2), O('a3')] },
      {
        type: 'papier',
        id: 'espace-patrons',
        fiche: 'espace-patrons',
        titre: 'Ciseaux et colle : trois solides à construire',
        consigne: 'Imprime la fiche, découpe les trois patrons et assemble un pavé droit, un prisme droit et un cylindre. Garde-les : tu calculeras leur volume dans les prochaines missions. Reviens cocher quand les trois solides tiennent debout.',
      },
    ],
  },
  {
    id: 'espace-2',
    numero: 2,
    titre: 'Opération soute pleine',
    accroche: 'Combien de caisses dans la soute ? Combien de litres dans l\'aquarium ? Apprends à compter en cubes.',
    image: 'ia-espace-1',
    objectifs: [O(3), O(4)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-espace-1',
        titre: 'Le cargo est arrivé',
        texte: [
          'Un cargo de ravitaillement vient de s\'amarrer à la station. Ses caisses doivent toutes tenir dans la soute, et pas question d\'en laisser une dehors.',
          'Pour savoir ce que contient une boîte, mesurer sa longueur ne suffit pas, et son aire non plus. Il faut connaître la place qu\'elle occupe dans l\'espace : son volume.',
          'L\'unité de volume, c\'est un petit cube. Ta mission, {prenom} : trouver comment compter des cubes sans les compter un par un.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'espace-couches',
        titre: 'Remplir la boîte, couche par couche',
        consigne: 'Trois boîtes à remplir avec des cubes de 1 cm d\'arête. Observe bien comment on passe d\'une couche à la boîte entière.',
      },
      {
        type: 'retenir',
        id: 'espace-2',
        titre: 'Volumes et unités',
        points: [
          'Le volume d\'un solide est la place qu\'il occupe. 1 cm³ est le volume d\'un cube de 1 cm d\'arête.',
          'Volume du pavé droit : longueur × largeur × hauteur. Volume du cube d\'arête a : a × a × a.',
          'Volume du prisme droit : aire de la base × hauteur. Si la base est un triangle, son aire est base × hauteur ÷ 2.',
          `D'une unité de volume à la suivante, on multiplie ou on divise par ${nb(1000)} : 1 m³ = ${nb(1000)} dm³ ; 1 dm³ = ${nb(1000)} cm³.`,
          `Capacités : 1 L = 1 dm³ ; 1 mL = 1 cm³ ; 1 m³ = ${nb(1000)} L.`,
        ],
        exemples: [
          'Pavé de 5 cm sur 3 cm sur 2 cm : 5 × 3 × 2 = 30 cm³',
          'Cube d\'arête 4 cm : 4 × 4 × 4 = 64 cm³',
          'Prisme de base 6 cm² et de hauteur 10 cm : 6 × 10 = 60 cm³',
          `2,5 dm³ = ${nb(2500)} cm³ = 2,5 L`,
        ],
        figure: { type: 'solide', forme: 'pave', dims: { L: '5 cm', l: '3 cm', h: '2 cm' } },
      },
      { type: 'entrainement', titre: 'Chargement de la soute', objectifs: [O(3), O(4), O('a1')] },
      {
        type: 'ecrit',
        id: 'espace-2-ecrit',
        consigne: `Un cadet affirme : « 1 m = 10 dm, donc 1 m³ = 10 dm³. » Explique-lui en quelques phrases pourquoi c'est faux, et combien de litres contient vraiment un cube de 1 m d'arête.`,
        attendus: [
          'Tu expliques combien de cubes de 1 dm d\'arête on range dans un cube de 1 m d\'arête (dans une couche, puis en tout).',
          `Tu conclus : 1 m³ = ${nb(1000)} dm³ = ${nb(1000)} L.`,
          'Tu utilises un mot de liaison : donc, car, puisque…',
        ],
        amorces: ['Dans un cube de 1 m d\'arête, une couche contient…', 'Il y a … couches, donc…', 'Comme 1 dm³ = 1 L,…'],
        mots: ['arête', 'couche', 'cube', 'dm³', 'litre', 'donc'],
      },
      {
        type: 'papier',
        id: 'espace-emballages',
        fiche: 'espace-emballages',
        titre: 'Expérience : le volume des emballages',
        consigne: 'Une brique de 1 litre fait-elle vraiment 1 dm³ ? Imprime la fiche, mesure des emballages de la cuisine et calcule leur volume. Tu compléteras la ligne de la boîte de conserve après la mission 3. Reviens cocher quand ta conclusion est écrite.',
      },
    ],
  },
  {
    id: 'espace-3',
    numero: 3,
    titre: 'Le secret d\'Archimède',
    accroche: 'Les réservoirs de carburant sont ronds. Pour les remplir, il te faut un nombre étrange : π.',
    image: 'saturne',
    objectifs: [O(5)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'saturne',
        titre: 'Le plein avant les anneaux',
        texte: [
          'Dernière étape avant le départ vers les anneaux de Saturne : remplir les réservoirs de carburant. Ils ont tous la forme de cylindres.',
          'Pour un prisme droit, tu sais faire : aire de la base × hauteur. Mais ici, la base est un disque. Comment trouver l\'aire d\'une figure toute ronde ?',
          `Il y a plus de ${nb(2200)} ans, le savant grec Archimède a résolu ce problème en comparant le disque à des polygones aux côtés de plus en plus nombreux. Toi, tu vas le découper en parts, comme une pizza.`,
        ],
      },
      {
        type: 'decouverte',
        widget: 'espace-disque',
        titre: 'Le disque en parts de pizza',
        consigne: 'Coupe le disque en parts de plus en plus fines et observe la forme obtenue quand on les range tête-bêche. Puis réponds aux trois questions.',
      },
      {
        type: 'retenir',
        id: 'espace-3',
        titre: 'Aire du disque, volume du cylindre',
        points: [
          'Le nombre π (« pi ») vaut environ 3,14. Son écriture décimale ne s\'arrête jamais : 3,14159…',
          'Aire du disque de rayon r : π × r², c\'est-à-dire π × r × r. Attention : le rayon est la moitié du diamètre.',
          'Volume du cylindre de révolution : aire de la base × hauteur, c\'est-à-dire π × r² × hauteur.',
          'Une valeur exacte s\'écrit avec π (par exemple 9π cm²). Une valeur approchée se calcule avec π ≈ 3,14, puis s\'arrondit.',
        ],
        exemples: [
          'Disque de rayon 3 cm : π × 3² = 9π ≈ 28,3 cm²',
          'Disque de diamètre 10 cm : rayon 5 cm, aire 25π ≈ 78,5 cm²',
          'Cylindre de rayon 2 cm et de hauteur 5 cm : π × 2² × 5 = 20π ≈ 62,8 cm³',
        ],
        figure: { type: 'solide', forme: 'cylindre', dims: { r: '2 cm', h: '5 cm' } },
      },
      {
        type: 'conjecture',
        enonce: 'Un cylindre de rayon a et de hauteur b a toujours le même volume qu\'un cylindre de rayon b et de hauteur a.',
        vraie: false,
        contre: (a, b) => a > 0 && b > 0 && a !== b,
        essai: (a, b) =>
          a <= 0 || b <= 0
            ? 'Un rayon et une hauteur sont des longueurs : choisis deux nombres strictement positifs.'
            : `Avec a = b = ${nb(a)}, les deux cylindres sont identiques : forcément, ils ont le même volume. Choisis deux nombres différents.`,
        aideContre: 'Choisis un rayon a et une hauteur b (deux longueurs, donc deux nombres positifs), calcule π × a × a × b, puis échange les deux nombres.',
        conclusion: 'C\'est faux dès que a et b sont différents. Avec a = 1 et b = 2 : π × 1² × 2 = 2π, mais π × 2² × 1 = 4π. Dans la formule, le rayon est multiplié par lui-même, pas la hauteur : doubler le rayon multiplie le volume par 4, doubler la hauteur le multiplie seulement par 2.',
      },
      { type: 'entrainement', titre: 'Le plein des réservoirs', objectifs: [O(5), O(3), O(4)] },
      {
        type: 'oral',
        id: 'espace-3-oral',
        consigne: 'Tu es l\'ingénieur de bord. En 60 secondes, explique à voix haute comment calculer le volume d\'un réservoir cylindrique de 2 m de rayon et de 5 m de haut, puis combien de litres il contient : la formule, le calcul, l\'arrondi, l\'unité.',
        duree: 60,
        grille: ['J\'ai annoncé la formule avant de calculer.', 'J\'ai dit chaque étape du calcul, avec la valeur de π utilisée.', 'J\'ai donné le résultat arrondi avec son unité, puis en litres.', 'J\'ai parlé assez fort, sans lire.'],
      },
      { type: 'carte', id: 'espace-archimede' },
    ],
  },
]
