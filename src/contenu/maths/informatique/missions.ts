// Chapitre « La pensée informatique » : les quatre missions, étape par étape, et la carte de savante.
// Les faits cités (délai des signaux vers Mars, Apollo 11, le papillon de 1947) sont réels.

import type { CarteSavant, Mission } from '../../../moteur/types'
import { fmt } from '../../../moteur/nombres'
import { executer, figureBlocs } from './exercices'

const O = (n: number | string) => `la-pensee-informatique.${n}`

export const CARTES: Record<string, CarteSavant> = {
  'informatique-hamilton': {
    id: 'informatique-hamilton',
    nom: 'Margaret Hamilton',
    epoque: 'États-Unis, née en 1936',
    image: 'lune-terre',
    legende: 'La Terre vue depuis l\'orbite de la Lune par l\'équipage d\'Apollo 8, en 1968. À bord, l\'ordinateur exécutait le logiciel de vol mis au point au laboratoire du MIT où travaillait Margaret Hamilton.',
    texte: [
      'Dans les années 1960, la mathématicienne Margaret Hamilton dirige, au MIT, l\'équipe qui écrit le logiciel de vol des vaisseaux Apollo : les programmes de l\'ordinateur de bord.',
      'Le 20 juillet 1969, quelques minutes avant qu\'Apollo 11 se pose sur la Lune, l\'ordinateur est débordé et des alarmes se déclenchent. Mais le logiciel a été prévu pour ce cas : il laisse tomber les tâches secondaires et garde les plus importantes. L\'alunissage réussit.',
      'Elle a aussi fait connaître un nom pour son métier, « génie logiciel », et a reçu en 2016 la médaille présidentielle de la Liberté. Prévoir les erreurs, tester, corriger : c\'est exactement ce que tu viens de faire.',
    ],
  },
}

/** Répéter a fois « ajouter b » en partant de 0 : le résultat vient de l'interpréteur du chapitre. */
const repeterAjouter = (a: number, b: number) => executer([{ t: 'mettre', v: 'n', e: 0 }, { t: 'repeter', n: a, corps: [{ t: 'ajouter', v: 'n', e: b }] }]).vars.n
const entierPositif = (x: number) => Number.isInteger(x) && x >= 1 && x <= 500

export const MISSIONS: Mission[] = [
  {
    id: 'informatique-1',
    numero: 1,
    titre: 'À la lettre',
    accroche: 'Un rover ne devine rien : il fait exactement ce que tu écris, dans l\'ordre où tu l\'écris.',
    image: 'ia-informatique-1',
    objectifs: [O(1), O(2)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'mars-sol',
        titre: 'Le pilote qui n\'était pas là',
        texte: [
          'Cadet {prenom}, bienvenue sur la Station orbitale. Ici, ce sont les robots qui font le travail dangereux, et ce sont les cadets qui leur disent quoi faire.',
          'On ne pilote pas un rover martien avec une manette. Un signal radio met entre 3 et 22 minutes pour aller de la Terre à Mars, selon la position des deux planètes. Alors on envoie d\'avance au rover toute une liste d\'instructions, et il l\'exécute seul.',
          'Le problème, c\'est qu\'un robot ne réfléchit pas. Si tu écris « avance » alors qu\'il y a un rocher, il avance. À toi d\'écrire sans te tromper.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'informatique-rover',
        titre: 'Programme ton rover',
        consigne: 'Empile des instructions, puis lance le programme : le rover les exécute une par une, à chaque clic. Trois terrains à réussir.',
      },
      {
        type: 'retenir',
        id: 'informatique-1',
        titre: 'Programme, séquence, entrée, sortie',
        points: [
          'Un programme est une suite d\'instructions. L\'ordinateur les exécute une par une, dans l\'ordre, de haut en bas : c\'est une séquence.',
          'L\'ordinateur exécute exactement ce qui est écrit. Si l\'on change l\'ordre des instructions, le résultat change.',
          'Une entrée est ce que l\'on fournit au programme : le nombre tapé au clavier quand le bloc « demander … et attendre » pose une question. Ce nombre est rangé dans « réponse ».',
          'Une sortie est ce que le programme produit : le résultat affiché par le bloc « dire ».',
          'Dans un programme, la multiplication s\'écrit avec le signe * et la division avec le signe /.',
        ],
        exemples: ['Séquence : avancer de 2 pas → tourner à gauche de 90° → avancer de 3 pas', 'Entrée : le nombre de billets, tapé au clavier', 'Sortie : le prix à payer, affiché par le lutin'],
        figure: figureBlocs([{ t: 'demander', q: 'Combien de billets veux-tu ?' }, { t: 'dire', e: { op: '*', g: 'réponse', d: 12 } }]),
      },
      { type: 'entrainement', titre: 'Aux commandes du rover', objectifs: [O(1), O(2)] },
      {
        type: 'papier',
        id: 'informatique-1-papier',
        fiche: 'informatique-robot',
        titre: 'Sans ordinateur : le robot de la maison',
        consigne: 'Écris un programme pour faire traverser une pièce à quelqu\'un de ta famille, qui joue le robot et t\'obéit à la lettre. Note ton bogue et ta correction sur la fiche, puis reviens cocher.',
      },
    ],
  },
  {
    id: 'informatique-2',
    numero: 2,
    titre: 'L\'ordinateur de bord',
    accroche: 'Il calcule plus vite que toi, mais il ne comprend pas 3x + 5. Apprends à lui parler.',
    image: 'ia-code',
    objectifs: [O(3), O(4), O(5)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'iss',
        titre: 'Une machine très obéissante',
        texte: [
          'La Station spatiale internationale fait le tour de la Terre en une heure et demie environ, à 400 kilomètres d\'altitude. À bord, des ordinateurs calculent sans arrêt : la trajectoire, les réserves d\'air, l\'énergie des panneaux solaires.',
          'Sur la station de l\'Académie, l\'ordinateur de bord attend tes formules. Seulement voilà : tape 3x + 5, et il ne comprend rien. Pas de multiplication sous-entendue, pas de trait de fraction sur son clavier.',
          'Pour calculer, il range les nombres dans des boîtes à étiquette, puis il suit ses instructions une par une. À toi de découvrir comment il s\'y prend.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'informatique-machine',
        titre: 'La machine à calculer programmable',
        consigne: 'Choisis les blocs du programme pour que chaque entrée donne la sortie voulue, puis lance la machine. Quatre défis.',
      },
      {
        type: 'conjecture',
        enonce: 'On part du nombre 10. « Ajouter a, puis multiplier par b » donne toujours le même résultat que « multiplier par b, puis ajouter a ».',
        vraie: false,
        contre: (a, b) => Math.abs((10 + a) * b - (10 * b + a)) > 1e-9,
        essai: (a, b) => `Avec a = ${fmt(a)} et b = ${fmt(b)} : (10 + ${fmt(a)}) × ${fmt(b)} = ${fmt((10 + a) * b)}, et 10 × ${fmt(b)} + ${fmt(a)} = ${fmt(10 * b + a)}. Ici, les deux programmes donnent le même résultat. Essaie avec d'autres nombres.`,
        aideContre: 'Choisis a et b, puis calcule (10 + a) × b d\'un côté, et 10 × b + a de l\'autre.',
        conclusion: 'Dès que a n\'est pas 0 et que b n\'est pas 1, les deux résultats sont différents. Par exemple, avec a = 2 et b = 3 : (10 + 2) × 3 = 36, mais 10 × 3 + 2 = 32. L\'ordre des instructions compte, et c\'est pour cela qu\'une expression informatique a parfois besoin de parenthèses.',
      },
      {
        type: 'retenir',
        id: 'informatique-2',
        titre: 'Variables et expressions informatiques',
        points: [
          'Une variable est une boîte qui porte un nom et contient une valeur. « mettre n à 5 » range 5 dans la boîte n : l\'ancienne valeur est effacée.',
          '« ajouter 3 à n » augmente n de 3. Pour « mettre n à n * 2 », l\'ordinateur calcule d\'abord n * 2 avec la valeur actuelle de n, puis range le résultat dans n.',
          'Une expression informatique s\'écrit sur une seule ligne : * pour multiplier, / pour diviser, et des parenthèses pour remplacer le trait de fraction.',
          'L\'ordinateur calcule d\'abord les parenthèses, puis les * et les /, et enfin les + et les −. On peut donc prévoir la valeur d\'une expression avant de l\'exécuter.',
        ],
        exemples: ['3x + 5 s\'écrit 3 * x + 5', '‹x + 1/2› s\'écrit (x + 1) / 2', '2 + 3 * 4 vaut 14, mais (2 + 3) * 4 vaut 20', 'n vaut 5 ; après « mettre n à n + 2 », n vaut 7'],
        figure: figureBlocs([{ t: 'demander', q: 'Quel est ton nombre ?' }, { t: 'mettre', v: 'n', e: 'réponse' }, { t: 'ajouter', v: 'n', e: 3 }, { t: 'mettre', v: 'n', e: { op: '*', g: 'n', d: 2 } }, { t: 'dire', e: 'n' }]),
      },
      { type: 'entrainement', titre: 'Calculs de bord', objectifs: [O(5), O(3), O(4)] },
      {
        type: 'ecrit',
        id: 'informatique-2-ecrit',
        consigne: 'Voici un programme : « mettre n à 4 », puis « ajouter 6 à n », puis « mettre n à n * 3 », puis « dire n ». Explique pas à pas ce qu\'il fait, comme si tu étais l\'ordinateur : que vaut n après chaque instruction, et que dit le lutin à la fin ?',
        attendus: ['Tu donnes la valeur de n après chacune des trois premières instructions.', 'Tu dis ce que le lutin affiche à la fin.', 'Tu emploies les mots « variable » et « instruction », et un mot de liaison : d\'abord, ensuite, donc…'],
        amorces: ['Au début, la variable n vaut…', 'Ensuite, l\'instruction…', 'À la fin, le lutin dit…'],
        mots: ['variable', 'instruction', 'valeur', 'd\'abord', 'ensuite', 'donc'],
      },
    ],
  },
  {
    id: 'informatique-3',
    numero: 3,
    titre: 'Répète après moi',
    accroche: 'Écrire cent fois la même instruction ? Les programmeurs ont trouvé beaucoup mieux.',
    image: 'ia-informatique-2',
    objectifs: [O(7)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'ia-informatique-2',
        titre: 'Le robot nettoyeur',
        texte: [
          'Sur la station de l\'Académie, un petit robot nettoie les panneaux solaires. Son travail est toujours le même : avancer, avancer, avancer, tourner. Puis encore : avancer, avancer, avancer, tourner.',
          'Le cadet chargé de le programmer a écrit quatre-vingts instructions à la suite. Il s\'est trompé à la cinquante-troisième, et le robot est parti se promener du mauvais côté.',
          'Les programmeurs détestent recopier. Quand une suite d\'instructions revient plusieurs fois, ils l\'écrivent une seule fois et demandent à la machine de la répéter.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'informatique-boucle',
        titre: 'Le bloc « répéter »',
        consigne: 'Même rover, nouvelle règle : ton programme tient dans un bloc « répéter » qui n\'accepte que quatre instructions. Trois terrains à réussir.',
      },
      {
        type: 'conjecture',
        enonce: 'On part de 0. « Répéter a fois : ajouter b » donne toujours le même résultat que « répéter b fois : ajouter a » (a et b sont des nombres entiers plus grands que zéro).',
        vraie: true,
        essai: (a, b) =>
          entierPositif(a) && entierPositif(b)
            ? `Répéter ${a} fois « ajouter ${b} » donne ${fmt(repeterAjouter(a, b))}. Répéter ${b} fois « ajouter ${a} » donne ${fmt(repeterAjouter(b, a))}. Ce n'est pas un contre-exemple.`
            : 'On ne peut répéter qu\'un nombre entier de fois : choisis pour a et b des entiers entre 1 et 500, par exemple a = 3 et b = 5.',
        aideContre: 'Un contre-exemple serait deux entiers a et b pour lesquels les deux programmes ne donnent pas le même nombre.',
        conclusion: 'C\'est vrai. Répéter a fois « ajouter b », c\'est calculer a × b ; répéter b fois « ajouter a », c\'est calculer b × a. Or a × b = b × a. Une boucle qui ajoute toujours le même nombre fait une multiplication.',
      },
      {
        type: 'retenir',
        id: 'informatique-3',
        titre: 'La boucle « répéter »',
        points: [
          'Le bloc « répéter 4 fois » exécute 4 fois de suite toutes les instructions placées à l\'intérieur. Ensuite, le programme continue avec le bloc placé en dessous.',
          'Une boucle évite de recopier : « répéter 4 fois : avancer, puis tourner de 90° » remplace huit instructions et trace un carré.',
          'Pour prévoir le résultat d\'une boucle, on la suit tour par tour, en notant la valeur des variables à la fin de chaque tour.',
          'Pour tracer une figure qui se referme, le lutin fait un tour complet sur lui-même : 360° en tout. Pour un triangle équilatéral, il tourne trois fois de 120°, car 360 ÷ 3 = 120.',
        ],
        exemples: ['répéter 4 fois : avancer de 50 pas, tourner de 90° → un carré', 'répéter 3 fois : avancer de 50 pas, tourner de 120° → un triangle équilatéral', 'n vaut 2 ; après « répéter 3 fois : ajouter 5 à n », n vaut 17'],
        figure: figureBlocs([{ t: 'stylo' }, { t: 'repeter', n: 4, corps: [{ t: 'avancer', n: 50 }, { t: 'gauche', a: 90 }] }]),
      },
      { type: 'entrainement', titre: 'En boucle', objectifs: [O(7), O('a2')] },
      {
        type: 'papier',
        id: 'informatique-3-papier',
        fiche: 'informatique-traces',
        titre: 'À la règle : trace le programme',
        consigne: 'Sur la fiche, joue le lutin : exécute trois programmes au crayon et à la règle sur le quadrillage, puis écris le tien. Fais vérifier tes tracés par un adulte, puis reviens cocher.',
      },
    ],
  },
  {
    id: 'informatique-4',
    numero: 4,
    titre: 'Chasse au bogue',
    accroche: 'Ton mini-jeu dessine un zigzag au lieu d\'un triangle. Trouve le nombre coupable.',
    image: 'ia-academie',
    objectifs: [O(6)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-academie',
        titre: 'Le triangle qui ne voulait pas se fermer',
        texte: [
          'Pour la fête de l\'Académie, cadet {prenom}, tu programmes ton propre mini-jeu : un vaisseau qui trace des figures lumineuses. Premier essai : au lieu d\'un triangle, il dessine un zigzag.',
          'Ton programme contient une erreur. Les programmeurs appellent cela un bogue. En 1947, des ingénieurs ont trouvé un vrai papillon de nuit coincé dans un ordinateur géant en panne, et ils l\'ont collé dans leur cahier. Le mot existait déjà, mais cette histoire l\'a rendu célèbre.',
          'Chasser un bogue, c\'est mener une enquête : lire le programme, comprendre ce qu\'il fait vraiment, trouver le nombre à changer. Puis tester de nouveau.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'informatique-traceur',
        titre: 'L\'atelier des paramètres',
        consigne: 'Ce programme trace un carré. Change ses nombres avec les boutons − et +, lance-le et observe : trois figures à obtenir.',
      },
      {
        type: 'retenir',
        id: 'informatique-4',
        titre: 'Analyser et modifier un programme',
        points: [
          'Analyser un programme, c\'est l\'exécuter à la main, bloc après bloc, pour comprendre ce qu\'il fait.',
          'Les paramètres sont les valeurs écrites dans les blocs : le nombre de répétitions, une longueur, un angle, la valeur de départ d\'une variable.',
          'Pour obtenir un autre résultat, on repère le paramètre qui commande ce résultat, on change sa valeur, puis on teste.',
          'Quand le résultat n\'est pas celui que l\'on attendait, il y a un bogue. On compare ce que l\'on attendait et ce qui s\'est passé, on corrige, puis on teste encore.',
        ],
        exemples: ['Un carré plus grand : on change le nombre du bloc « avancer »', '6 côtés au lieu de 4 : répéter 6 fois, tourner de 60° (360 ÷ 6)', 'Tester, corriger, tester encore'],
      },
      { type: 'entrainement', titre: 'L\'enquête', objectifs: [O(6), O(4), O(7)] },
      {
        type: 'oral',
        id: 'informatique-4-oral',
        consigne: 'En 60 secondes, explique comment transformer le programme du carré (répéter 4 fois : avancer de 50 pas, tourner de 90°) en programme du triangle équilatéral. Quels nombres changes-tu ? Pourquoi faut-il tourner de 120° et non de 60° ?',
        duree: 60,
        grille: ['J\'ai annoncé ce que j\'allais expliquer.', 'J\'ai dit quels paramètres je changeais, et par quelles valeurs.', 'J\'ai expliqué pourquoi l\'angle est 120° (un tour complet, 360°, en trois virages).', 'J\'ai parlé sans lire et j\'ai fini par une phrase de conclusion.'],
      },
      { type: 'carte', id: 'informatique-hamilton' },
    ],
  },
]
