// Chapitre « Proportionnalité » : les quatre missions, étape par étape.
// Les faits cités (Jupiter, Europe, Ératosthène) sont réels et arrondis.

import type { CarteSavant, Mission } from '../../../moteur/types'
import { frac, nb } from '../../../moteur/nombres'

const O = (n: number | string) => `proportionnalite.${n}`

export const CARTES: Record<string, CarteSavant> = {
  'proportionnalite-eratosthene': {
    id: 'proportionnalite-eratosthene',
    nom: 'Ératosthène',
    epoque: 'Alexandrie (Égypte), vers 240 avant J.-C.',
    image: 'eratosthene',
    legende: '« Ératosthène enseignant à Alexandrie », tableau de Bernardo Strozzi (1635), musée des Beaux-Arts de Montréal.',
    texte: [
      'Ératosthène dirige la grande bibliothèque d\'Alexandrie. Il sait qu\'à Syène, dans le sud de l\'Égypte, le Soleil éclaire le fond des puits un jour par an, à midi : ce jour-là, il est exactement à la verticale.',
      'Le même jour, à Alexandrie, les objets ont une ombre : les rayons du Soleil y sont inclinés d\'environ 7 degrés, soit un cinquantième de tour complet. Ératosthène raisonne par proportionnalité : le tour de la Terre vaut donc 50 fois la distance entre les deux villes.',
      'Il trouve 250 000 stades. On ne connaît pas la longueur exacte de son « stade », mais son résultat est proche de la vraie valeur : environ 40 000 km. Tout cela avec une ombre, une distance et un calcul de proportionnalité.',
    ],
  },
}

export const MISSIONS: Mission[] = [
  {
    id: 'proportionnalite-1',
    numero: 1,
    titre: 'La balance de Jupiter',
    accroche: 'Sur Jupiter, ton sac à dos pèserait comme une valise. Et la recette des crêpes, elle change aussi ?',
    image: 'jupiter',
    objectifs: [O(3)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'jupiter',
        titre: 'Cap sur la géante',
        texte: [
          'Cadet {prenom}, cap sur Jupiter, la plus grosse planète du Système solaire : son diamètre vaut environ 11 fois celui de la Terre.',
          'Là-bas, tout pèse plus lourd. Au sommet de ses nuages, une balance afficherait environ 2,5 fois ce qu\'elle affiche sur Terre : ton sac de 4 kg pèserait comme un sac de 10 kg.',
          'Avant le départ, il faut tout recalculer : le matériel, les réserves, et même les recettes de la cantine, écrites pour 4 personnes alors que l\'équipage en compte 30. Commence par la cuisine.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'proportionnalite-doseur',
        titre: 'Le doseur de la cantine',
        consigne: 'La recette des crêpes est écrite pour 4 personnes. Bouge le curseur et observe comment les quantités suivent.',
      },
      {
        type: 'retenir',
        id: 'proportionnalite-1',
        titre: 'Des grandeurs proportionnelles',
        points: [
          'Deux grandeurs sont proportionnelles quand on passe toujours de l\'une à l\'autre en multipliant par un même nombre : le coefficient de proportionnalité.',
          'Dans une situation de proportionnalité, si une grandeur est multipliée (ou divisée) par 2, par 3, par 10…, l\'autre l\'est aussi.',
          'On peut aussi additionner : la quantité pour 6 personnes est la somme des quantités pour 4 personnes et pour 2 personnes.',
          'Attention : deux grandeurs qui augmentent ensemble ne sont pas toujours proportionnelles. La taille d\'un enfant n\'est pas proportionnelle à son âge.',
        ],
        figure: { type: 'tableau', premiereColonneEnTete: true, lignes: [['Nombre de personnes', '2', '4', '6', '8'], ['Farine (g)', '100', '200', '300', '400']] },
        exemples: ['Prix payé et masse achetée : proportionnels', 'Âge et taille : pas proportionnels', 'Pour 4 : 200 g, donc pour 8 : 400 g', 'Pour 6 : 200 + 100 = 300 g'],
      },
      { type: 'entrainement', titre: 'Proportionnel ou pas ?', objectifs: [O(3), O('a1'), O('a2')] },
      {
        type: 'ecrit',
        id: 'proportionnalite-1-ecrit',
        consigne: 'Un jeu en ligne coûte 10 € d\'abonnement par mois, plus 2 € par heure de jeu. Un ami affirme : « Le prix est proportionnel au nombre d\'heures, puisqu\'il augmente de 2 € à chaque heure. » Explique-lui pourquoi ce n\'est pas une situation de proportionnalité, avec un exemple chiffré.',
        attendus: ['Tu calcules le prix pour deux durées (par exemple 1 h et 2 h).', 'Tu montres que le prix n\'est pas multiplié par le même nombre que la durée.', 'Tu conclus par une phrase qui contient le mot « proportionnel ».'],
        amorces: ['Pour 1 heure de jeu, on paie…', 'Si le prix était proportionnel au nombre d\'heures, alors…', 'Or…, donc…'],
        mots: ['proportionnel', 'coefficient', 'double', 'abonnement', 'donc'],
      },
      {
        type: 'papier',
        id: 'proportionnalite-recette',
        fiche: 'proportionnalite-recette',
        titre: 'En cuisine : adapte une vraie recette',
        consigne: 'Sur la fiche, adapte la recette des crêpes pour 2, 6 et 10 personnes, puis pour ta famille. Ensuite, passe en cuisine avec un adulte. Reviens cocher quand c\'est fait.',
      },
    ],
  },
  {
    id: 'proportionnalite-2',
    numero: 2,
    titre: 'Le nombre secret',
    accroche: 'Prix au kilo, vitesse d\'un rover, échelle d\'une carte : derrière chacun se cache le même genre de nombre.',
    image: 'ia-proportionnalite-1',
    objectifs: [O(4)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'europe-lune',
        titre: 'Escale sur Europe',
        texte: [
          'Prochaine étape : Europe, une lune glacée de Jupiter, un peu plus petite que notre Lune.',
          'Pour préparer la sortie, tu disposes d\'une carte de la surface, d\'un rover qui roule à vitesse constante et d\'une liste de vivres vendus au kilogramme.',
          'Une carte, un rover, des vivres : trois problèmes qui n\'ont rien à voir, en apparence. Pourtant, une machine de l\'Académie les traite tous de la même façon. À toi de percer son secret.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'proportionnalite-machine',
        titre: 'La machine mystère',
        consigne: 'Envoie des nombres dans la machine et observe ce qui en sort. Trouve le nombre secret de chaque machine.',
      },
      {
        type: 'retenir',
        id: 'proportionnalite-2',
        titre: 'Le coefficient de proportionnalité',
        points: [
          'Le coefficient de proportionnalité est le nombre par lequel on multiplie la première grandeur pour obtenir la seconde. On le trouve en divisant une valeur de la seconde par la valeur correspondante de la première.',
          'Un prix à l\'unité (en euros par kilogramme) et une vitesse moyenne (en kilomètres par heure) sont des coefficients de proportionnalité : prix = prix d\'un kilogramme × masse ; distance = vitesse moyenne × durée.',
          'Pour revenir de la seconde grandeur à la première, on divise par le coefficient.',
          `Sur un plan à l'échelle ${frac(1, 100)}, 1 cm représente 100 cm en réalité, soit 1 m. On calcule dans la même unité, puis on convertit.`,
        ],
        figure: { type: 'tableau', premiereColonneEnTete: true, lignes: [['Masse de pommes (kg)', '1', '3', '5'], ['Prix (€)', '2,50', '7,50', '12,50']] },
        exemples: ['À 2,50 € le kg : 3 kg coûtent 3 × 2,50 = 7,50 €', 'À 60 km/h pendant 2,5 h : 60 × 2,5 = 150 km', '150 km à 60 km/h : 150 ÷ 60 = 2,5 h', `Échelle ${frac(1, 100)} : 4 cm sur le plan, c'est 400 cm = 4 m`],
      },
      { type: 'entrainement', titre: 'Carte, rover et vivres', objectifs: [O(4)] },
      {
        type: 'papier',
        id: 'proportionnalite-plan',
        fiche: 'proportionnalite-plan',
        titre: 'À la règle : le plan de ta chambre',
        consigne: 'Mesure ta chambre avec un mètre, puis dessine son plan à l\'échelle indiquée sur la fiche, comme un architecte. Fais vérifier une mesure par un adulte, puis reviens cocher.',
      },
    ],
  },
  {
    id: 'proportionnalite-3',
    numero: 3,
    titre: 'Le match en pourcentages',
    accroche: 'Possession de balle, tirs réussis, soldes à la boutique : apprends à faire parler les pourcentages.',
    image: 'stade-foot',
    objectifs: [O(1), O(2)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'stade-foot',
        titre: 'Soir de finale',
        texte: [
          'Ce soir, la station retransmet la finale du tournoi de l\'Académie. À l\'écran, les statistiques défilent : possession de balle 60 %, 3 tirs cadrés sur 4…',
          'À la mi-temps, la boutique annonce 20 % de réduction sur les maillots. Ton voisin se demande combien il va payer le sien.',
          'Deux joueuses ont tiré des penaltys, mais pas le même nombre de fois. Laquelle est la plus adroite ? Pour trancher, il te faut un outil qui met tout le monde sur le même pied.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'proportionnalite-grille',
        titre: 'La grille des 100',
        consigne: 'Choisis un total et une partie : la grille montre la même proportion sur 100 cases. Relève les quatre défis.',
      },
      {
        type: 'retenir',
        id: 'proportionnalite-3',
        titre: 'Proportions et pourcentages',
        points: [
          `Une proportion compare une partie à un tout : 3 élèves sur 4, c'est la proportion ${frac(3, 4)}.`,
          `Un pourcentage est une proportion écrite sur 100 : ${frac(3, 4)} = 0,75 = ${frac(75, 100)} = 75 %.`,
          'Pour calculer un pourcentage, on divise la partie par le tout : 12 filles sur 30 élèves, c\'est 12 ÷ 30 = 0,4 = 40 %.',
          `Pour appliquer un pourcentage, on multiplie : prendre 20 % d'une quantité, c'est la multiplier par ${frac(20, 100)}, c'est-à-dire par 0,2.`,
        ],
        exemples: ['20 % de 150 € : 0,2 × 150 = 30 €', '50 % : la moitié ; 25 % : le quart ; 10 % : le dixième', '6 voix sur 24 : 6 ÷ 24 = 0,25 = 25 %'],
      },
      { type: 'entrainement', titre: 'Les statistiques du match', objectifs: [O(1), O(2), O('a3')] },
      {
        type: 'conjecture',
        enonce: 'Prendre a % de b ou prendre b % de a, cela donne toujours le même résultat.',
        vraie: true,
        essai: (a, b) =>
          a <= 0 || b <= 0
            ? 'Pour tester l\'affirmation, choisis deux nombres positifs.'
            : `${nb(a)} % de ${nb(b)} = ${nb((a * b) / 100)} et ${nb(b)} % de ${nb(a)} = ${nb((a * b) / 100)} : les deux résultats sont égaux, ce n'est donc pas un contre-exemple.`,
        aideContre: 'Un contre-exemple serait : deux nombres a et b pour lesquels a % de b et b % de a sont différents.',
        conclusion: 'C\'est vrai : a % de b, c\'est a × b ÷ 100, et b % de a, c\'est b × a ÷ 100. Or a × b = b × a. Astuce de calcul mental : 4 % de 75, c\'est aussi 75 % de 4, donc 3.',
      },
      {
        type: 'oral',
        id: 'proportionnalite-3-oral',
        consigne: 'Tu es commentateur sportif. En 60 secondes, présente les statistiques d\'un match (réel ou inventé) avec au moins trois pourcentages, et explique comment l\'un d\'eux a été calculé.',
        duree: 60,
        grille: ['J\'ai annoncé le match et le score.', 'J\'ai donné au moins trois pourcentages.', 'J\'ai expliqué le calcul d\'un pourcentage : la partie divisée par le total.', 'J\'ai parlé assez fort, sans lire.'],
      },
    ],
  },
  {
    id: 'proportionnalite-4',
    numero: 4,
    titre: 'Le coup d\'œil du navigateur',
    accroche: 'D\'un seul regard sur un graphique, repère les situations de proportionnalité… et les imposteurs.',
    image: 'ia-proportionnalite-2',
    objectifs: [O(5), O(6), O(7)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'iss',
        titre: 'La salle des cartes',
        texte: [
          'Dernière épreuve avant le retour, cadet {prenom}. La salle des cartes reçoit des centaines de relevés : carburant consommé, distances parcourues, tarifs des ports spatiaux…',
          'Vérifier chaque tableau à la main prendrait des heures. Les navigateurs, eux, placent les relevés dans un repère et savent aussitôt s\'il y a proportionnalité.',
          'Ils regardent simplement le dessin que forment les points. À toi de découvrir ce qu\'ils y voient.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'proportionnalite-points',
        titre: 'Trois tableaux, trois graphiques',
        consigne: 'Place les points de chaque tableau dans le repère, puis observe le dessin qu\'ils forment.',
      },
      {
        type: 'conjecture',
        enonce: 'Un club de jeux fait payer a € d\'inscription, puis b € par heure de jeu. Le prix payé est toujours proportionnel au nombre d\'heures.',
        vraie: false,
        contre: (a, b) => a > 0 && b >= 0,
        essai: (a, b) =>
          a < 0 || b < 0
            ? 'Un prix ne peut pas être négatif : choisis a et b positifs.'
            : `Avec une inscription gratuite, 1 h coûte ${nb(b)} €, 2 h coûtent ${nb(2 * b)} € et 3 h coûtent ${nb(3 * b)} € : on multiplie toujours par ${nb(b)}. Ici, c'est proportionnel. Essaie avec une inscription payante.`,
        aideContre: 'Choisis le prix de l\'inscription (a) et le prix d\'une heure (b), puis compare le prix de 1 h et celui de 2 h.',
        conclusion: 'Dès que l\'inscription est payante, c\'est faux. Avec 10 € d\'inscription et 2 € par heure : 1 h coûte 12 €, 2 h coûtent 14 €, et non 24 €. Le prix augmente régulièrement, mais il n\'est pas proportionnel au nombre d\'heures. Sur un graphique, les points seraient alignés, mais pas avec l\'origine.',
      },
      {
        type: 'retenir',
        id: 'proportionnalite-4',
        titre: 'Reconnaître la proportionnalité',
        points: [
          'Un tableau est un tableau de proportionnalité si l\'on passe d\'une ligne à l\'autre en multipliant toujours par le même nombre. On le vérifie dans chaque colonne.',
          'Sur un graphique, une situation de proportionnalité se reconnaît à ses points alignés avec l\'origine du repère.',
          'Des points alignés, mais pas avec l\'origine : ce n\'est pas une situation de proportionnalité. Des points non alignés : non plus.',
          'Un nuage de points est un ensemble de points isolés dans un repère. Quand on compte des objets (des tickets, des matchs…), les données sont discrètes : on ne relie pas les points.',
        ],
        figure: {
          type: 'repere', x: [0, 5, 1], y: [0, 10, 2], nomX: 'nombre de tickets', nomY: 'prix (€)',
          points: [{ p: [1, 2] }, { p: [2, 4] }, { p: [3, 6] }, { p: [4, 8] }],
          lignes: [{ pts: [[0, 0], [5, 10]], tirets: true }],
        },
        exemples: ['2 → 5 ; 4 → 10 ; 6 → 15 : on multiplie toujours par 2,5', '1 → 12 ; 2 → 14 ; 3 → 16 : pas proportionnel', 'Alignés avec l\'origine : proportionnel'],
      },
      { type: 'entrainement', titre: 'Les relevés de la salle des cartes', objectifs: [O(5), O(6), O(7)] },
      {
        type: 'ecrit',
        id: 'proportionnalite-4-ecrit',
        consigne: 'Rédige la méthode du navigateur : comment reconnaît-on une situation de proportionnalité, d\'abord avec un tableau, puis avec un graphique ? Termine par un exemple de ton choix, proportionnel ou non.',
        attendus: ['Tu expliques ce qu\'on calcule dans un tableau.', 'Tu dis ce qu\'on regarde sur un graphique : alignement et origine.', 'Ton exemple est juste, avec des nombres.'],
        amorces: ['Dans un tableau, je vérifie que…', 'Sur un graphique, il y a proportionnalité si…', 'Par exemple,…'],
        mots: ['coefficient', 'multiplier', 'alignés', 'origine du repère', 'donc'],
      },
      { type: 'carte', id: 'proportionnalite-eratosthene' },
    ],
  },
]
