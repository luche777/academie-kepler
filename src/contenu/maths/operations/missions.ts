// Chapitre « Opérations » : les cinq missions, étape par étape. Elles se passent dans la base martienne de l'Académie.
// Les faits cités (durée du voyage vers Mars, Ératosthène) sont réels et arrondis.

import type { CarteSavant, Mission } from '../../../moteur/types'
import { nb } from '../../../moteur/nombres'

const O = (n: number | string) => `operations.${n}`

export const CARTES: Record<string, CarteSavant> = {
  'operations-eratosthene': {
    id: 'operations-eratosthene',
    nom: 'Ératosthène',
    epoque: 'Cyrène puis Alexandrie, vers 276 – vers 194 avant J.-C.',
    image: 'eratosthene',
    legende: '« Ératosthène enseignant à Alexandrie », tableau de Bernardo Strozzi (1635), musée des Beaux-Arts de Montréal.',
    texte: [
      'Ératosthène est un savant grec. Il dirige la grande bibliothèque d\'Alexandrie, en Égypte, la plus célèbre de l\'Antiquité.',
      'Il invente un algorithme pour trouver les nombres premiers : on écrit les nombres entiers, puis on barre les multiples de 2, de 3, de 5… Les nombres qui restent sont premiers. On l\'appelle encore le crible d\'Ératosthène.',
      'Il est aussi le premier savant connu à calculer le tour de la Terre, en comparant les ombres à midi dans deux villes d\'Égypte. Son résultat est proche de la vraie valeur : environ 40 000 km.',
    ],
  },
}

export const MISSIONS: Mission[] = [
  {
    id: 'operations-1',
    numero: 1,
    titre: 'Ravitaillement sur Mars',
    accroche: 'Un cargo vient de se poser. Une virgule mal placée, et la base manque d\'eau.',
    image: 'ia-operations-1',
    objectifs: [O(2), O(1)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'mars-sol',
        titre: 'Le cargo est arrivé',
        texte: [
          'Cadet {prenom}, bienvenue dans la base martienne de l\'Académie. Ici, tout vient de la Terre par cargo, après un voyage d\'environ sept mois : l\'eau, les rations, les pièces de rechange.',
          'Un cargo vient de se poser. À toi de vérifier la livraison : combien de rations pour chaque équipage, combien de litres d\'eau il manque, combien de voyages pour tout ranger.',
          'Le mois dernier, un cadet pressé a commandé dix fois trop peu d\'eau : il avait mal placé une virgule. Un bon éclaireur choisit la bonne opération, puis se demande toujours si son résultat est vraisemblable.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'operations-estimation',
        titre: 'L\'ordinateur déréglé',
        consigne: 'L\'ordinateur de bord propose trois résultats pour chaque calcul. Trouve le bon sans poser l\'opération.',
      },
      {
        type: 'retenir',
        id: 'operations-1',
        titre: 'Choisir l\'opération, contrôler le résultat',
        points: [
          'On additionne pour réunir des quantités. On soustrait pour retirer une quantité, ou pour trouver un écart.',
          'On multiplie quand une même quantité est répétée plusieurs fois. On divise pour partager en parts égales, ou pour chercher combien de fois un nombre est contenu dans un autre.',
          'Les mots de l\'énoncé peuvent tromper : « de plus » ne veut pas toujours dire addition. On se demande ce qui se passe vraiment.',
          'Pour contrôler un résultat, on calcule un ordre de grandeur : on remplace les nombres par des nombres proches et simples. Le résultat exact doit en être proche.',
        ],
        exemples: [
          '19,8 × 5,1 est proche de 20 × 5 = 100',
          '48,7 + 30,4 est proche de 50 + 30 = 80',
          '12 caisses de 8 rations : 12 × 8 = 96 rations',
          '96 rations pour 8 cadets : 96 ÷ 8 = 12 rations chacun',
        ],
      },
      { type: 'entrainement', titre: 'Contrôle de la livraison', objectifs: [O(2), O(1)] },
      {
        type: 'ecrit',
        id: 'operations-1-ecrit',
        consigne: 'Un cadet affirme : « 19,8 × 5,1 = 1 009,8. » Sans poser l\'opération, explique-lui en trois phrases au moins pourquoi son résultat est impossible, et comment il aurait pu s\'en apercevoir tout seul.',
        attendus: [
          'Tu donnes un ordre de grandeur du résultat, avec ton calcul.',
          'Tu expliques pourquoi 1 009,8 ne peut pas convenir.',
          'Tu donnes un conseil pour vérifier un résultat.',
          'Tes phrases commencent par une majuscule et finissent par un point.',
        ],
        amorces: ['Le nombre 19,8 est proche de…', 'Le résultat doit donc être proche de…', 'Pour vérifier un calcul, on peut…'],
        mots: ['ordre de grandeur', 'proche de', 'arrondir', 'vraisemblable', 'donc'],
      },
    ],
  },
  {
    id: 'operations-2',
    numero: 2,
    titre: 'Le carburant au compte-gouttes',
    accroche: 'Combien de sorties avec 7,2 litres, si chacune en consomme 0,3 ?',
    image: 'ia-reacteur',
    objectifs: [O(3)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'mars-globe',
        titre: 'Les cartouches du rover',
        texte: [
          'Le rover de la base roule grâce à de petites cartouches de carburant. Sur Mars, chaque goutte compte : la prochaine livraison n\'arrivera pas avant des mois.',
          'Il reste 7,2 litres dans la grande cuve, et une cartouche contient 0,3 litre. Combien de cartouches peut-on encore remplir ?',
          'C\'est une division, mais par un nombre à virgule. Personne ne t\'a encore appris à la faire… et pourtant, tu vas trouver.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'operations-doses',
        titre: 'La jauge de la cuve',
        consigne: 'Change la contenance des cartouches et observe la jauge. Que devient le nombre de cartouches ?',
      },
      {
        type: 'conjecture',
        enonce: 'Quand on divise un nombre positif a par un nombre positif b, le résultat est toujours plus petit que a.',
        vraie: false,
        contre: (a, b) => a > 0 && b > 0 && a / b >= a,
        essai: (a, b) =>
          b === 0 ? 'On ne peut pas diviser par 0. Choisis un autre nombre b.'
          : a <= 0 || b < 0 ? 'Reste avec des nombres plus grands que 0 : la division des nombres négatifs s\'apprend en 4e.'
          : `${nb(a)} ÷ ${nb(b)} ${Math.abs(a / b - Math.round((a / b) * 100) / 100) < 1e-9 ? '=' : '≈'} ${nb(a / b, 2)} : c'est plus petit que ${nb(a)}. Cet exemple va dans le sens de l'affirmation. Pense à la jauge : quels diviseurs donnaient beaucoup de cartouches ?`,
        aideContre: 'Trouve un nombre a et un diviseur b tels que a ÷ b ne soit pas plus petit que a.',
        conclusion: 'C\'est faux dès que le diviseur est plus petit que 1. Par exemple, 6 ÷ 0,5 = 12, qui est plus grand que 6 : chercher combien de fois 0,5 est contenu dans 6, c\'est compter des demis, et il y en a 12. (Et diviser par 1 ne change rien.)',
      },
      {
        type: 'retenir',
        id: 'operations-2',
        titre: 'Diviser par un nombre décimal',
        points: [
          'Diviser 7,2 par 0,3, c\'est chercher combien de fois 0,3 est contenu dans 7,2.',
          'On ne change pas un quotient quand on multiplie le dividende et le diviseur par un même nombre.',
          'Pour diviser par un nombre décimal, on multiplie le dividende et le diviseur par 10, 100 ou 1 000 : le diviseur devient un nombre entier.',
          'Diviser par un nombre plus petit que 1 donne un résultat plus grand que le nombre de départ.',
        ],
        exemples: ['7,2 ÷ 0,3 = 72 ÷ 3 = 24', '3 ÷ 0,25 = 300 ÷ 25 = 12', '4,56 ÷ 1,2 = 45,6 ÷ 12 = 3,8', 'Vérification : 24 × 0,3 = 7,2'],
      },
      { type: 'entrainement', titre: 'Remplissage des cartouches', objectifs: [O('a1'), O(3)] },
    ],
  },
  {
    id: 'operations-3',
    numero: 3,
    titre: 'Le code de priorité',
    accroche: 'Deux cadets, un seul calcul, deux résultats. Qui a raison ?',
    image: 'ia-code',
    objectifs: [O(7), O(4)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'iss',
        titre: 'Alerte au poste de pilotage',
        texte: [
          'Alerte au poste de pilotage, cadet {prenom}. Pour régler les panneaux solaires, deux cadets ont calculé 3 + 4 × 5. Le premier trouve 35, le second trouve 23.',
          'Deux résultats pour un seul calcul : impossible. Si chacun calcule à sa façon, plus personne ne se comprend, sur Mars comme sur Terre.',
          'Les mathématiciens du monde entier se sont donc mis d\'accord sur des règles, et l\'ordinateur de bord les applique. À toi de les découvrir en l\'observant.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'operations-enquete',
        titre: 'L\'enquête',
        consigne: 'Pour chaque calcul, retrouve l\'opération que l\'ordinateur a effectuée en premier. Puis déduis-en sa règle.',
      },
      {
        type: 'retenir',
        id: 'operations-3',
        titre: 'Les priorités opératoires',
        points: [
          'Dans un calcul avec des parenthèses, on effectue d\'abord les calculs entre parenthèses.',
          'Sans parenthèses, les multiplications et les divisions se font avant les additions et les soustractions : elles sont prioritaires.',
          'Quand il n\'y a que des additions et des soustractions (ou que des multiplications et des divisions), on calcule de gauche à droite.',
          'On écrit une étape par ligne, en recopiant tout ce que l\'on n\'a pas encore calculé.',
        ],
        exemples: ['3 + 4 × 5 = 3 + 20 = 23', '(3 + 4) × 5 = 7 × 5 = 35', '12 − 5 + 2 = 7 + 2 = 9', '20 − 2 × (3 + 4) = 20 − 2 × 7 = 20 − 14 = 6'],
      },
      { type: 'entrainement', titre: 'Réglage des panneaux', objectifs: [O(7), O(4)] },
      {
        type: 'oral',
        id: 'operations-3-oral',
        consigne: 'En 60 secondes, explique à voix haute pourquoi 3 + 4 × 5 est égal à 23, et non à 35. Énonce la règle, détaille le calcul, puis dis ce qu\'il faudrait écrire pour obtenir 35.',
        duree: 60,
        grille: [
          'J\'ai annoncé ce que j\'allais expliquer.',
          'J\'ai énoncé la règle avec les mots exacts : priorité, multiplication, addition.',
          'J\'ai détaillé le calcul étape par étape.',
          'J\'ai expliqué à quoi servent les parenthèses.',
          'J\'ai parlé assez fort, sans lire.',
        ],
      },
    ],
  },
  {
    id: 'operations-4',
    numero: 4,
    titre: 'Le langage des calculs',
    accroche: 'Dicter un calcul par radio sans se tromper, puis compter tout un champ de panneaux de tête.',
    image: 'ia-operations-2',
    objectifs: [O(6), O(5), O(8)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-operations-2',
        titre: 'Liaison radio',
        texte: [
          'La radio grésille. Depuis son rover, une éclaireuse doit dicter un calcul à la base : pas d\'écran, seulement sa voix.',
          '« Choisis 4, ajoute 3, multiplie le tout par 5. » Comment écrire cela en une seule ligne ? Et quels mots employer pour qu\'aucun signe ne se perde en route ?',
          'Ensuite, direction le champ solaire. Des centaines de panneaux à compter, et pas de calculatrice : il te faudra une astuce.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'operations-traducteur',
        titre: 'Du programme à l\'expression',
        consigne: 'Lance chaque programme de calcul, puis trouve l\'écriture en une seule ligne qui donne le même résultat.',
      },
      {
        type: 'retenir',
        id: 'operations-4',
        titre: 'Nommer et écrire un calcul',
        points: [
          'Le résultat d\'une addition est une somme, celui d\'une soustraction une différence, celui d\'une multiplication un produit, celui d\'une division un quotient.',
          'Les nombres que l\'on additionne sont les termes. Les nombres que l\'on multiplie sont les facteurs.',
          'Un calcul porte le nom de sa dernière opération : 3 + 4 × 5 est une somme, (3 + 4) × 5 est un produit.',
          'Pour écrire un programme de calcul en une seule expression, on met entre parenthèses le calcul qui doit être fait en premier quand il n\'est pas prioritaire.',
        ],
        exemples: [
          '3 + 4 × 5 est une somme : ses termes sont 3 et 4 × 5',
          '(3 + 4) × 5 est un produit : ses facteurs sont 3 + 4 et 5',
          '« Choisir 4, ajouter 3, multiplier le tout par 5 » s\'écrit (4 + 3) × 5',
        ],
      },
      { type: 'entrainement', titre: 'Messages radio', objectifs: [O(6), O(5)] },
      {
        type: 'decouverte',
        widget: 'operations-panneaux',
        titre: 'Le champ solaire',
        consigne: 'Coupe chaque champ en deux zones faciles à compter, puis trouve le nombre total de panneaux.',
      },
      {
        type: 'retenir',
        id: 'operations-4-distributivite',
        titre: 'La distributivité',
        points: [
          'Pour multiplier une somme par un nombre, on peut multiplier chaque terme de la somme par ce nombre, puis additionner les résultats.',
          'C\'est pareil avec une différence : on multiplie chaque terme, puis on soustrait.',
          'Cette propriété s\'appelle la distributivité. Elle sert à calculer de tête : on décompose un facteur en une somme ou une différence simple.',
          'Elle marche aussi dans l\'autre sens : quand deux produits ont un facteur commun, on peut les regrouper.',
        ],
        exemples: [
          '7 × 12 = 7 × (10 + 2) = 7 × 10 + 7 × 2 = 70 + 14 = 84',
          '12 × 99 = 12 × (100 − 1) = 12 × 100 − 12 × 1 = 1 200 − 12 = 1 188',
          '13 × 47 + 13 × 53 = 13 × (47 + 53) = 13 × 100 = 1 300',
        ],
      },
      { type: 'entrainement', titre: 'Comptage express', objectifs: [O(8)] },
      {
        type: 'papier',
        id: 'operations-quatre',
        fiche: 'operations-quatre',
        titre: 'Jeu : le défi des quatre 4',
        consigne: 'Avec quatre fois le chiffre 4, fabrique tous les nombres de 0 à 9. Imprime la fiche, cherche au crayon, puis reviens cocher quand tu as terminé.',
      },
    ],
  },
  {
    id: 'operations-5',
    numero: 5,
    titre: 'La soute du cargo',
    accroche: 'Peut-on partager 252 rations en 9 parts égales ? La réponse est cachée dans les chiffres.',
    image: 'ia-academie',
    objectifs: [O(9), O(10), O(11)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-operations-1',
        titre: 'Avant le décollage',
        texte: [
          'Dernière mission sur Mars, cadet {prenom}. Le cargo repart demain et sa soute doit être rangée : des piles de caisses toutes égales, des équipes complètes, rien qui dépasse.',
          'Peut-on partager 252 rations en 9 parts égales, sans en couper une seule ? Faut-il vraiment poser la division pour le savoir ?',
          'Il existe un raccourci étonnant, caché dans les chiffres du nombre. Trouve-le, et tu gagneras la carte d\'un savant grec qui a mesuré la Terre… avec une ombre.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'operations-scanner',
        titre: 'Le scanner de la soute',
        consigne: 'Fabrique des nombres à trois chiffres et scanne-les. Observe bien la somme des chiffres et les restes.',
      },
      {
        type: 'conjecture',
        enonce: 'La somme de deux multiples de 3 est toujours un multiple de 3.',
        vraie: true,
        essai: (a, b) =>
          !Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 ? 'Choisis deux nombres entiers positifs.'
          : a % 3 !== 0 || b % 3 !== 0 ? `Pour tester l'affirmation, a et b doivent être tous les deux des multiples de 3. Ici, ${nb(a % 3 !== 0 ? a : b)} n'en est pas un.`
          : `${nb(a)} + ${nb(b)} = ${nb(a + b)}, et ${nb(a + b)} = 3 × ${nb((a + b) / 3)} : c'est encore un multiple de 3. Ce n'est donc pas un contre-exemple.`,
        aideContre: 'Un contre-exemple serait : deux multiples de 3 dont la somme n\'est pas un multiple de 3.',
        conclusion: 'On peut le prouver. Un multiple de 3 s\'écrit « 3 × un nombre entier ». Par exemple, 12 + 21 = 3 × 4 + 3 × 7 = 3 × (4 + 7) : grâce à la distributivité, la somme est encore « 3 × un nombre entier ». Ce raisonnement marche avec tous les multiples de 3 : c\'est une preuve. Des exemples, même très nombreux, n\'en sont pas une.',
      },
      {
        type: 'retenir',
        id: 'operations-5',
        titre: 'Multiples, diviseurs, divisibilité',
        points: [
          '35 = 5 × 7, donc 35 est un multiple de 5 et de 7 ; 5 et 7 sont des diviseurs de 35. On dit aussi que 35 est divisible par 5 et par 7.',
          'Un nombre entier est divisible par 3 quand la somme de ses chiffres est divisible par 3. Il est divisible par 9 quand la somme de ses chiffres est divisible par 9.',
          'Rappel : un nombre est divisible par 2 si son chiffre des unités est 0, 2, 4, 6 ou 8 ; par 5 si c\'est 0 ou 5 ; par 10 si c\'est 0.',
          'Un algorithme est une suite d\'étapes précises, à suivre dans l\'ordre, qui mène toujours au résultat.',
        ],
        exemples: [
          '252 : 2 + 5 + 2 = 9, donc 252 est divisible par 9 et par 3',
          '141 : 1 + 4 + 1 = 6, donc 141 est divisible par 3, mais pas par 9',
          'Les diviseurs de 12 sont 1, 2, 3, 4, 6 et 12',
          'Les premiers multiples de 7 sont 7, 14, 21, 28, 35…',
        ],
      },
      { type: 'entrainement', titre: 'Rangement de la soute', objectifs: [O(9), O(10), O(11)] },
      {
        type: 'papier',
        id: 'operations-crible',
        fiche: 'operations-crible',
        titre: 'Pour aller plus loin : le crible d\'Ératosthène',
        consigne: 'Un algorithme vieux de plus de 2 200 ans, à suivre au crayon sur une grille de 100 nombres. Imprime la fiche, applique-le sans sauter d\'étape, puis reviens cocher.',
      },
      { type: 'carte', id: 'operations-eratosthene' },
    ],
  },
]
