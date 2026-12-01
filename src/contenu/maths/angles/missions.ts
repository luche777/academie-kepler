// Chapitre « Angles » : les deux missions, étape par étape, et la carte de savant.
// Mission 1 : remise en route du vocabulaire (automatismes). Mission 2 : l'objectif officiel, dans les deux sens.

import type { CarteSavant, Mission } from '../../../moteur/types'
import { fmt } from '../../../moteur/nombres'
import { figureCroisement, figureEtoile } from './geometrie'

const O = (n: number | string) => `angles.${n}`

export const CARTES: Record<string, CarteSavant> = {
  'angles-euclide': {
    id: 'angles-euclide',
    nom: 'Euclide',
    epoque: 'Alexandrie (Égypte), vers 300 av. J.-C.',
    image: 'angles-euclide',
    legende: 'Fragment d\'un papyrus des Éléments d\'Euclide, copié vers l\'an 100 et retrouvé à Oxyrhynque, en Égypte.',
    texte: [
      'Vers 300 avant J.-C., le mathématicien grec Euclide enseigne à Alexandrie, en Égypte. Il rassemble la géométrie de son temps dans un ouvrage en treize livres : les Éléments.',
      'Sa grande idée : ne rien affirmer sans le démontrer. Chaque résultat s\'appuie sur les précédents, exactement comme dans ton « Je sais que… Or… Donc… ».',
      'Dans le Livre I, les propositions 27 et 28 disent ce que tu viens d\'apprendre : si une droite coupe deux droites en formant des angles alternes internes égaux, ou des angles correspondants égaux, alors ces deux droites sont parallèles. Les Éléments ont servi de manuel pendant plus de deux mille ans.',
    ],
  },
}

export const MISSIONS: Mission[] = [
  {
    id: 'angles-1',
    numero: 1,
    titre: 'Lames croisées',
    accroche: 'Deux lames se croisent, quatre angles apparaissent. Un seul suffit pour les connaître tous.',
    image: 'ia-angles-1',
    objectifs: [O('a3'), O('a2'), O('a1')],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'ia-angles-1',
        titre: 'La salle d\'armes',
        texte: [
          'Cadet {prenom}, nous voici en orbite autour de Saturne, le monde de la géométrie. Première escale : la salle d\'armes de la station, où les éclaireurs s\'entraînent à l\'escrime.',
          'Observe deux lames qui se croisent : elles dessinent quatre angles d\'un seul coup. Notre maître d\'armes affirme qu\'il lui suffit d\'en mesurer un seul pour connaître les trois autres.',
          'Vantardise ou vraie astuce ? Pour le savoir, tu vas remettre en route tout ton vocabulaire des angles. Tu en auras besoin pour la mission suivante.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'angles-croisement',
        titre: 'Deux lames se croisent',
        consigne: 'Fais tourner la deuxième lame et observe les quatre angles. Réussis les trois défis, puis fais deux prédictions.',
      },
      {
        type: 'conjecture',
        enonce: 'Quand deux angles sont supplémentaires, l\'un est toujours aigu et l\'autre obtus.',
        vraie: false,
        contre: (a, b) => a === 90 && b === 90,
        essai: (a, b) =>
          a <= 0 || b <= 0 || a >= 180 || b >= 180 ? 'Choisis deux mesures d\'angles comprises entre 0° et 180° (sans prendre 0 ni 180).'
          : a + b !== 180 ? `${fmt(a)}° + ${fmt(b)}° = ${fmt(a + b)}° : ces deux angles ne sont pas supplémentaires. Il faut que leur somme fasse 180°.`
          : `${fmt(Math.min(a, b))}° est aigu et ${fmt(Math.max(a, b))}° est obtus : cet exemple va dans le sens de l'affirmation. Existe-t-il deux angles supplémentaires qui ne soient ni aigus ni obtus ?`,
        aideContre: 'Donne deux mesures a et b, en degrés : celles de deux angles supplémentaires qui ne sont pas « l\'un aigu, l\'autre obtus ».',
        conclusion: 'C\'est presque toujours vrai, mais pas toujours : 90° + 90° = 180°. Deux angles droits sont supplémentaires, et aucun des deux n\'est aigu ni obtus. Un seul contre-exemple suffit à prouver qu\'une affirmation générale est fausse.',
      },
      {
        type: 'retenir',
        id: 'angles-1',
        titre: 'Le vocabulaire des angles',
        points: [
          'Un angle nul mesure 0°, un angle droit 90°, un angle plat 180° et un angle plein 360°. Un angle aigu mesure moins de 90° ; un angle obtus mesure entre 90° et 180°.',
          'Deux angles adjacents sont côte à côte : ils ont le même sommet et un côté commun, et ils sont situés de part et d\'autre de ce côté.',
          'Deux angles supplémentaires sont deux angles dont la somme vaut 180°.',
          'Deux droites qui se coupent forment des angles opposés par le sommet : ils se font face et ils sont égaux.',
          'La bissectrice d\'un angle est la demi-droite qui le partage en deux angles égaux.',
        ],
        exemples: [
          '35° est aigu, 120° est obtus',
          '65° + 115° = 180° : deux angles supplémentaires',
          'Équerres : 30°, 60°, 90° ou 45°, 45°, 90°',
          'Sur la figure : les deux angles orange sont opposés par le sommet, les deux bleus aussi',
        ],
        figure: figureEtoile([8, 73], [
          { secteur: 0, etiquette: '65°', couleur: 'orange' }, { secteur: 2, etiquette: '65°', couleur: 'orange' },
          { secteur: 1, etiquette: '115°', couleur: 'cyan' }, { secteur: 3, etiquette: '115°', couleur: 'cyan' },
        ]),
      },
      { type: 'entrainement', titre: 'Assaut d\'entraînement', objectifs: [O('a3'), O('a2'), O('a1')] },
      {
        type: 'oral',
        id: 'angles-1-oral',
        consigne: 'En 60 secondes, explique à voix haute pourquoi deux angles opposés par le sommet sont toujours égaux. Appuie-toi sur un exemple : deux lames qui se croisent en formant un angle de 40°.',
        duree: 60,
        grille: [
          'J\'ai annoncé ce que j\'allais expliquer.',
          'J\'ai utilisé les mots « angle plat » ou « supplémentaires ».',
          'J\'ai donné un exemple avec des mesures.',
          'J\'ai terminé par une phrase de conclusion.',
        ],
      },
    ],
  },
  {
    id: 'angles-2',
    numero: 2,
    titre: 'Les rails de Saturne',
    accroche: 'Comment vérifier que deux rails sont parallèles sans aller jusqu\'au bout ? Avec deux angles.',
    image: 'ia-angles-2',
    objectifs: [O(1)],
    duree: 35,
    etapes: [
      {
        type: 'recit',
        image: 'saturne',
        titre: 'Le lanceur',
        texte: [
          'Regarde par le hublot, cadet {prenom} : les anneaux de Saturne. Ils sont faits de milliards de blocs de glace, et nous allons y envoyer une sonde.',
          'La sonde décolle en glissant sur un lanceur à deux rails. Si les rails ne sont pas exactement parallèles, elle déraille. Or ils sont bien trop longs pour qu\'on aille vérifier, tout au bout, qu\'ils ne se rapprochent pas.',
          'J\'ai une idée : poser une passerelle en travers des deux rails, et mesurer seulement deux angles. Deux angles pour contrôler des kilomètres de rails ? À toi de découvrir comment.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'angles-secante',
        titre: 'La passerelle qui pivote',
        consigne: 'La passerelle est la sécante (en gris) : elle coupe les deux rails (d₁) et (d₂). Fais-la pivoter, change de paire d\'angles, puis incline le rail (d₂). Observe bien les deux mesures.',
      },
      {
        type: 'decouverte',
        widget: 'angles-reglage',
        titre: 'Trois lanceurs à régler',
        consigne: 'Cette fois, c\'est toi qui règles. Sers-toi seulement des deux mesures pour remettre le rail (d₂) parallèle au rail (d₁).',
      },
      {
        type: 'retenir',
        id: 'angles-2',
        titre: 'Angles et droites parallèles',
        points: [
          'Quand une sécante coupe deux droites, deux angles alternes internes sont situés entre les deux droites, de part et d\'autre de la sécante.',
          'Deux angles correspondants sont situés du même côté de la sécante, à la même place à chaque croisement.',
          'Si deux droites sont parallèles, alors les angles alternes internes sont égaux, et les angles correspondants aussi.',
          'Inversement, si deux angles alternes internes (ou deux angles correspondants) sont égaux, alors les deux droites sont parallèles.',
          'Pour justifier, on rédige en trois temps : « Je sais que… Or… Donc… ».',
        ],
        exemples: [
          'Sur la figure : les angles 1 et 2 sont alternes internes, les angles 1 et 3 sont correspondants',
          '(d₁) // (d₂), donc les angles 1, 2 et 3 sont égaux',
          'Deux angles alternes internes de 50° chacun : les droites sont parallèles',
          'Deux angles correspondants de 50° et 53° : les droites ne sont pas parallèles',
        ],
        figure: figureCroisement({ t1: 0, t2: 0, phi: 62 }, [
          { s: 'A', coin: 'SO', etiquette: '1', couleur: 'orange' }, { s: 'B', coin: 'NE', etiquette: '2', couleur: 'cyan' }, { s: 'B', coin: 'SO', etiquette: '3', couleur: 'vert' },
        ], { paralleles: true }),
      },
      { type: 'entrainement', titre: 'Contrôle des rails', objectifs: [O(1)] },
      {
        type: 'ecrit',
        id: 'angles-2-ecrit',
        consigne: 'Deux droites (d₁) et (d₂) sont coupées par une sécante. Deux angles alternes internes mesurent tous les deux 72°. Prouve que (d₁) et (d₂) sont parallèles, en rédigeant ta justification en trois temps : « Je sais que… Or… Donc… ». Ajoute une phrase : que pourrais-tu conclure si l\'un des deux angles mesurait 75° ?',
        attendus: [
          'Tu dis ce que tu sais : la position des deux angles et leurs mesures.',
          'Après « Or », tu cites la propriété.',
          'Après « Donc », tu conclus : les droites sont parallèles.',
          'Tu expliques ce qui change avec 72° et 75°.',
        ],
        amorces: ['Je sais que…', 'Or, si deux angles alternes internes sont égaux, alors…', 'Donc…', 'Si l\'un des angles mesurait 75°,…'],
        mots: ['alternes internes', 'égaux', 'sécante', 'parallèles', 'or', 'donc'],
      },
      { type: 'entrainement', titre: 'Dernier contrôle avant le lancement', objectifs: [O(1)] },
      {
        type: 'papier',
        id: 'angles-rapporteur',
        fiche: 'angles-rapporteur',
        titre: 'Rapporteur en main',
        consigne: 'Sur la fiche, mesure des angles au rapporteur, décide si deux droites sont parallèles, puis trace une parallèle grâce à un angle. Fais vérifier tes tracés par un adulte, puis reviens cocher.',
      },
      { type: 'carte', id: 'angles-euclide' },
    ],
  },
]
