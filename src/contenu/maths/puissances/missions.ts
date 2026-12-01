// Chapitre « Puissances » : les trois missions, étape par étape, et la carte de savant.
// Les faits cités (lumière sur Mars, loi de Kepler, Jupiter) sont réels et arrondis.

import type { CarteSavant, Figure, Mission } from '../../../moteur/types'
import { figureCarre } from './exercices'

const O = (n: number | string) => `puissances.${n}`

export const CARTES: Record<string, CarteSavant> = {
  'puissances-kepler': {
    id: 'puissances-kepler',
    nom: 'Johannes Kepler',
    epoque: 'Allemagne, 1571–1630',
    image: 'puissances-kepler',
    legende: 'Johannes Kepler en 1620 : portrait peint pour la bibliothèque de Strasbourg (reproduction photographique ancienne).',
    texte: [
      'L\'astronome allemand Johannes Kepler a passé des années à étudier le mouvement de la planète Mars. En 1609, il annonce que les planètes tournent autour du Soleil en suivant des ovales, appelés ellipses.',
      'En 1618, il découvre une loi étonnante, faite d\'un carré et d\'un cube. On compte la distance d\'une planète au Soleil en « distances Terre-Soleil » et la durée de son tour en années : alors le cube de la distance est égal au carré de la durée.',
      'Vérifie avec Jupiter : elle est 5,2 fois plus loin du Soleil que la Terre et met 11,86 ans à faire un tour. 5,2³ et 11,86² valent tous les deux environ 141. Ton académie porte le nom de ce savant.',
    ],
  },
}

/** La figure de la première leçon : un carré de 5 carreaux de côté, avec son calcul. */
const carreDeCinq = figureCarre(5)
const FIGURE_LECON: Figure =
  carreDeCinq.type === 'geo'
    ? {
        ...carreDeCinq,
        vue: [-3.5, -1, 8.5, 5.4],
        elements: [
          ...carreDeCinq.elements,
          { t: 'texte', p: [2.5, -0.55], txt: '5', couleur: 'orange' },
          { t: 'texte', p: [-0.45, 2.5], txt: '5', couleur: 'orange' },
          { t: 'texte', p: [6.9, 2.8], txt: '5 × 5 = 25', couleur: 'blanc' },
          { t: 'texte', p: [6.9, 2.1], txt: '5² = 25', couleur: 'orange' },
        ],
      }
    : carreDeCinq

export const MISSIONS: Mission[] = [
  {
    id: 'puissances-1',
    numero: 1,
    titre: 'Le champ solaire',
    accroche: 'Des panneaux carrés, des caisses cubiques : sur Mars, on compte plus vite avec des carrés et des cubes.',
    image: 'ia-puissances-1',
    objectifs: [O(1)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'mars-sol',
        titre: 'Chantier sur Mars',
        texte: [
          'Cadet {prenom}, la base martienne s\'agrandit. Mars est plus loin du Soleil que la Terre : la lumière qui y arrive est plus de deux fois plus faible. Il nous faut donc beaucoup de panneaux solaires.',
          'Nos panneaux sont des carrés, faits de petites dalles carrées. Le ravitaillement, lui, arrive dans des caisses en forme de cube, remplies de petits cubes de vivres.',
          'Combien de dalles dans un panneau ? Combien de petits cubes dans une caisse ? Les compter un par un prendrait la journée. À toi de trouver plus rapide.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'puissances-batisseur',
        titre: 'L\'atelier du bâtisseur',
        consigne: 'Choisis une taille, puis annonce le nombre de dalles ou de petits cubes. Cherche le calcul le plus rapide : il te servira pour toutes les tailles.',
      },
      {
        type: 'retenir',
        id: 'puissances-1',
        titre: 'Le carré et le cube d\'un nombre',
        points: [
          'Le carré d\'un nombre est le produit de ce nombre par lui-même. Le carré de 5 se note 5² et se lit « 5 au carré » : 5² = 5 × 5 = 25.',
          'Le cube d\'un nombre est le produit de trois facteurs égaux à ce nombre. Le cube de 2 se note 2³ et se lit « 2 au cube » : 2³ = 2 × 2 × 2 = 8.',
          '5² et 2³ sont des puissances. Le petit nombre écrit en haut s\'appelle l\'exposant : il indique combien de fois le nombre est écrit dans le produit. Attention : 5² n\'est pas 5 × 2 !',
          'Un carré de 5 cm de côté a pour aire 5² = 25 cm². Un cube de 2 cm d\'arête a pour volume 2³ = 8 cm³.',
        ],
        exemples: ['5² = 5 × 5 = 25', '2³ = 2 × 2 × 2 = 8', '3³ = 3 × 3 × 3 = 27', '1² = 1 × 1 = 1'],
        figure: FIGURE_LECON,
      },
      { type: 'entrainement', titre: 'Le contrôle du chantier', objectifs: [O(1), O('a2')] },
      {
        type: 'ecrit',
        id: 'puissances-1-ecrit',
        consigne: 'Ton coéquipier affirme que 5² = 10 et que 2³ = 6. Explique-lui son erreur en trois phrases au moins, et donne-lui les bons résultats.',
        attendus: ['Tu dis ce que veulent dire 5² et 2³.', 'Tu expliques d\'où vient l\'erreur de ton coéquipier.', 'Tu donnes les deux bons résultats, avec le calcul.'],
        amorces: ['5² veut dire…', 'Ton erreur, c\'est que…', 'Le bon calcul est…'],
        mots: ['carré', 'cube', 'puissance', 'exposant', 'produit'],
      },
      {
        type: 'papier',
        id: 'puissances-1-papier',
        fiche: 'puissances-chantier',
        titre: 'Chantier : des carrés à tracer, des cubes à empiler',
        consigne: 'Sur la fiche, trace des carrés à la règle et construis de vrais cubes avec des morceaux de sucre ou des dés. Complète les tableaux, puis reviens cocher.',
      },
    ],
  },
  {
    id: 'puissances-2',
    numero: 2,
    titre: 'La mémoire des carrés',
    accroche: '49, 64, 81, 100… Un éclaireur reconnaît ces nombres au premier coup d\'œil.',
    image: 'ia-puissances-2',
    objectifs: [O(2), O(3), O(4)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-puissances-2',
        titre: 'Les écrans de la salle de contrôle',
        texte: [
          'Dans la salle de contrôle, la carte de Mars s\'affiche sur des écrans carrés. Chaque écran est fait de petits carrés lumineux : les pixels.',
          'Un écran de 8 pixels de côté, un autre de 12 : combien de pixels chacun ? Les techniciens répondent sans calculer. Ils connaissent les carrés par cœur, comme tu connais tes tables.',
          'Ils savent aussi faire le chemin inverse : devant 49 pixels, ils voient tout de suite un écran de 7 sur 7. Avant d\'apprendre la liste, regarde comment elle grandit.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'puissances-bordure',
        titre: 'D\'un carré au suivant',
        consigne: 'Agrandis l\'écran d\'un cran à chaque fois. Combien de pixels faut-il ajouter ? Essaie de deviner le prochain nombre avant de compter.',
      },
      {
        type: 'retenir',
        id: 'puissances-2',
        titre: 'Les carrés à connaître, le cube de 10',
        points: [
          'Les carrés des nombres entiers de 0 à 12 se connaissent par cœur : 0, 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144.',
          'Le cube de 10 se connaît aussi par cœur : 10³ = 10 × 10 × 10 = 1 000.',
          'Écrire un nombre sous la forme d\'une puissance, c\'est le reconnaître comme un carré ou comme un cube : 49 = 7² et 27 = 3³.',
        ],
        exemples: ['7² = 49', '12² = 144', '10³ = 1 000', '27 = 3³', '64 = 8² = 4³'],
        figure: {
          type: 'tableau',
          premiereColonneEnTete: true,
          lignes: [
            ['Nombre', '0', '1', '2', '3', '4', '5', '6'],
            ['Son carré', '0', '1', '4', '9', '16', '25', '36'],
            ['Nombre', '7', '8', '9', '10', '11', '12', ''],
            ['Son carré', '49', '64', '81', '100', '121', '144', ''],
          ],
        },
      },
      {
        type: 'decouverte',
        widget: 'puissances-memoire',
        titre: 'Le jeu de mémoire des carrés',
        consigne: 'Retourne deux cartes : une puissance et sa valeur forment une paire. Retrouve les six paires.',
      },
      { type: 'entrainement', titre: 'L\'épreuve des écrans', objectifs: [O(2), O(3), O(4)] },
      {
        type: 'papier',
        id: 'puissances-2-papier',
        fiche: 'puissances-cartes',
        titre: 'Jeu de cartes : les carrés en mémoire',
        consigne: 'Imprime les cartes, découpe-les et joue : seul contre la montre, ou à deux. Reviens cocher après trois parties.',
      },
    ],
  },
  {
    id: 'puissances-3',
    numero: 3,
    titre: 'Priorité aux puissances',
    accroche: '3 × 2² + 5 : deux cadets, deux résultats. Un seul a raison. Lequel ?',
    image: 'mars-globe',
    objectifs: [O(5), O(6)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'terre',
        titre: 'Le rapport du soir',
        texte: [
          'Chaque soir, la base envoie son rapport d\'énergie vers la Terre. Ce soir : 3 panneaux carrés de 2 dalles de côté, plus 5 dalles de réserve. Le calcul tient en une ligne : 3 × 2² + 5.',
          'Deux cadets font le calcul. Le premier annonce 17 dalles, la seconde 41. Impossible d\'envoyer deux réponses !',
          'Pour que tout le monde lise un calcul de la même façon, il faut une règle. Les dalles vont t\'aider à la trouver.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'puissances-compteur',
        titre: 'Les dalles ne mentent pas',
        consigne: 'Pour chaque chantier, choisis le calcul qui donne le vrai nombre de dalles. Tu peux toujours compter sur le dessin pour vérifier.',
      },
      {
        type: 'retenir',
        id: 'puissances-3',
        titre: 'Calculer avec des puissances',
        points: [
          'Dans un calcul sans parenthèses, on effectue d\'abord les puissances, puis les multiplications et les divisions, puis les additions et les soustractions.',
          'L\'exposant ne porte que sur le nombre placé juste devant lui : dans 3 × 2², seul le 2 est au carré.',
          'On écrit une ligne par étape, en recopiant ce qui n\'est pas encore calculé.',
          'Pour calculer une expression littérale, on remplace la lettre par le nombre donné, puis on calcule avec les mêmes priorités.',
        ],
        exemples: ['3 × 2² + 5 = 3 × 4 + 5 = 12 + 5 = 17', '10² − 6² = 100 − 36 = 64', 'Pour x = 3 : x² + 1 = 3² + 1 = 9 + 1 = 10', 'Pour x = 2 : 5 × x³ = 5 × 2³ = 5 × 8 = 40'],
      },
      { type: 'entrainement', titre: 'Les rapports de la base', objectifs: [O(5), O(6)] },
      {
        type: 'conjecture',
        enonce: 'Pour ajouter les carrés de deux nombres a et b, on peut ajouter les deux nombres, puis mettre le résultat au carré : on trouve toujours pareil.',
        vraie: false,
        contre: (a, b) => Math.abs((a + b) ** 2 - (a * a + b * b)) > 1e-9,
        essai: () => 'Ici, l\'un des deux nombres est 0 : les deux calculs donnent forcément le même résultat. Essaie avec deux nombres différents de 0.',
        aideContre: 'Choisis deux nombres a et b. Sur ton brouillon, calcule d\'un côté a² + b², de l\'autre le carré de a + b, et compare.',
        conclusion: 'Avec 3 et 4 : 3² + 4² = 9 + 16 = 25. Mais 3 + 4 = 7, et 7² = 49. Les deux calculs ne donnent pas le même résultat, sauf si l\'un des nombres est 0. Voilà pourquoi on calcule chaque carré d\'abord, et l\'addition seulement ensuite.',
      },
      {
        type: 'oral',
        id: 'puissances-3-oral',
        consigne: 'En 60 secondes, explique comment calculer 3 × 2² + 5 sans se tromper : dis dans quel ordre tu fais les opérations, et pourquoi 41 est une réponse fausse.',
        duree: 60,
        grille: ['J\'ai annoncé le calcul que j\'allais expliquer.', 'J\'ai donné l\'ordre des opérations : puissance, multiplication, addition.', 'J\'ai expliqué l\'erreur qui mène à 41.', 'J\'ai terminé en donnant le bon résultat.'],
      },
      { type: 'carte', id: 'puissances-kepler' },
    ],
  },
]
