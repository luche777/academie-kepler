// Chapitre « Calcul littéral et algébrique » : les six missions, étape par étape, et la carte de savant.
// Les faits cités (délai des signaux entre Mars et la Terre, al-Khwarizmi) sont réels et arrondis.

import type { CarteSavant, Mission } from '../../../moteur/types'
import { fmt, frac, par } from '../../../moteur/nombres'

const O = (n: number | string) => `calcul-litteral-et-algebrique.${n}`
const entier = (v: number) => Number.isInteger(v)
const loin = (u: number, v: number) => Math.abs(u - v) > 1e-9

export const CARTES: Record<string, CarteSavant> = {
  'litteral-alkhwarizmi': {
    id: 'litteral-alkhwarizmi',
    nom: 'Al-Khwarizmi',
    epoque: 'Bagdad, vers 825',
    image: 'litteral-alkhwarizmi',
    legende: 'Deux pages de l\'Algèbre d\'al-Khwarizmi, dans une copie manuscrite conservée à Oxford. Ses rectangles découpés expliquent la résolution d\'équations.',
    texte: [
      'Vers 825, à Bagdad, le savant Muhammad ibn Musa al-Khwarizmi écrit un livre pour résoudre les problèmes de tous les jours : partages, héritages, commerce, mesures de terrains.',
      'Il n\'utilise aucune lettre : tout est écrit en phrases. Le nombre que l\'on cherche, il l\'appelle « la chose ». Toi, tu l\'appelles x, et tu fais comme lui : tu transformes l\'égalité sans jamais rompre l\'équilibre.',
      'Un mot du titre de son livre, « al-jabr », a donné le mot algèbre. Et son nom, déformé en latin, a donné le mot algorithme.',
    ],
  },
}

export const MISSIONS: Mission[] = [
  {
    id: 'litteral-1',
    numero: 1,
    titre: 'La machine à formules',
    accroche: 'Une machine transforme n\'importe quel nombre. À toi de percer sa règle.',
    image: 'ia-litteral-1',
    objectifs: [O(1)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'mars-globe',
        titre: 'La salle des calculs',
        texte: [
          'Cap sur Mars, cadet {prenom}. Dans la salle des calculs de la base, les éclaireurs ont remis en marche une vieille machine : on y fait entrer un nombre, il en ressort un autre.',
          'Personne ne sait ce qu\'elle calcule. Une chose est sûre : elle applique toujours la même règle, quel que soit le nombre qu\'on lui donne.',
          'Pour décrire une règle qui vaut pour tous les nombres à la fois, il te faut un outil nouveau.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'litteral-machine',
        titre: 'Trois machines à percer',
        consigne: 'Fais entrer des nombres dans la machine, observe ce qui sort, puis écris sa règle avec la lettre n.',
      },
      {
        type: 'retenir',
        id: 'litteral-1',
        titre: 'Écrire une formule avec une lettre',
        points: [
          'Dans une expression littérale, une lettre désigne un nombre, n\'importe lequel : on dit que c\'est une variable.',
          'Devant une lettre ou une parenthèse, on n\'écrit pas le signe × : 2 × n s\'écrit 2n, et 3 × (n + 1) s\'écrit 3(n + 1).',
          'Pour un entier n : son double est 2n, son triple 3n, son carré n² (c\'est-à-dire n × n), son successeur n + 1, son prédécesseur n − 1.',
          'Une formule se vérifie sur des exemples : on remplace la lettre par 1, par 2, par 3, et on compare.',
        ],
        exemples: ['Périmètre d\'un carré de côté c : 4c', 'Aire d\'un carré de côté c : c²', 'Périmètre d\'un rectangle de longueur L et de largeur l : 2L + 2l', 'Carrés d\'allumettes accolés, étape n : 3n + 1'],
      },
      { type: 'entrainement', titre: 'L\'atelier des formules', objectifs: [O(1), O('a1')] },
      {
        type: 'papier',
        id: 'litteral-1-papier',
        fiche: 'litteral-motifs',
        titre: 'Atelier : les motifs d\'allumettes',
        consigne: 'Avec des allumettes ou des cure-dents, construis les motifs de la fiche, compte, puis trouve la formule de chaque suite. Reviens cocher quand ta fiche est remplie.',
      },
    ],
  },
  {
    id: 'litteral-2',
    numero: 2,
    titre: 'Le code de la serre',
    accroche: 'La porte ne s\'ouvre que si l\'égalité est vraie. Vraie… pour quel nombre ?',
    image: 'ia-code',
    objectifs: [O(2), O(3)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'ia-code',
        titre: 'Une serrure pas comme les autres',
        texte: [
          'La serre de la base est protégée par une serrure à code. Sur l\'écran, pas de chiffres à taper : une égalité avec une lettre, comme 2x + 1 = 7.',
          'Pour entrer, il faut donner à x une valeur qui rend l\'égalité vraie. Avec une mauvaise valeur, la porte reste fermée.',
          'Les éclaireurs ont une méthode qui ne rate jamais. Elle tient en trois mots : remplacer, calculer, comparer.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'litteral-egalite',
        titre: 'Le testeur d\'égalités',
        consigne: 'Fais varier x et observe les deux membres. Chaque égalité est-elle vraie pour une seule valeur, pour toutes, pour aucune ?',
      },
      {
        type: 'retenir',
        id: 'litteral-2',
        titre: 'Remplacer la lettre, tester une égalité',
        points: [
          'Pour calculer la valeur d\'une expression littérale, on remplace la lettre par un nombre : c\'est une substitution. On remet alors les signes × qui étaient sous-entendus.',
          'Attention : pour x = 4, 3x vaut 3 × 4 = 12 (et non 34), et x² vaut 4 × 4 = 16 (et non 8).',
          'Une égalité a deux membres, de part et d\'autre du signe =. Pour la tester, on calcule chaque membre séparément, puis on compare.',
          'Une même égalité peut être vraie pour certaines valeurs de la lettre et fausse pour d\'autres.',
        ],
        exemples: ['Pour x = 4 : 3x + 2 = 3 × 4 + 2 = 14', '2x + 1 = 7 est vraie pour x = 3, car 2 × 3 + 1 = 7', '2x + 1 = 7 est fausse pour x = 2, car 2 × 2 + 1 = 5'],
      },
      { type: 'entrainement', titre: 'Ouvre les portes', objectifs: [O(2), O(3)] },
      {
        type: 'conjecture',
        enonce: 'Le carré d\'un nombre est toujours égal à son double : x² = 2x.',
        vraie: false,
        contre: (a, b) => loin(a * a, 2 * a) || loin(b * b, 2 * b),
        essai: (a, b) => `Pour x = ${fmt(a)} : x² = ${fmt(a * a)} et 2x = ${fmt(2 * a)}. Pour x = ${fmt(b)} : x² = ${fmt(b * b)} et 2x = ${fmt(2 * b)}. Avec ces valeurs, l'égalité est vraie… mais ce sont peut-être des cas particuliers. Essaie d'autres nombres.`,
        aideContre: 'Teste deux valeurs de x à la fois : écris-les dans les cases a et b. Il suffit qu\'une seule rende l\'égalité fausse.',
        conclusion: 'L\'égalité x² = 2x n\'est vraie que pour x = 0 et pour x = 2. Pour x = 3, par exemple, 3² = 9 alors que 2 × 3 = 6. Un seul contre-exemple suffit : x² et 2x ne sont pas la même expression.',
      },
      {
        type: 'oral',
        id: 'litteral-2-oral',
        consigne: 'En 60 secondes, explique à voix haute comment on teste si l\'égalité 4x + 1 = 13 est vraie pour x = 3, puis pour x = 5. Dis chaque calcul.',
        duree: 60,
        grille: ['J\'ai dit ce que veut dire « tester une égalité ».', 'J\'ai remplacé x par le nombre et dit le calcul à voix haute.', 'J\'ai comparé les deux membres avant de conclure.', 'J\'ai parlé clairement, sans lire.'],
      },
    ],
  },
  {
    id: 'litteral-3',
    numero: 3,
    titre: 'Les panneaux solaires',
    accroche: 'Une même aire, deux façons de la calculer : le secret de k(a + b).',
    image: 'iss',
    objectifs: [O(4), O(5)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'iss',
        titre: 'Deux calculs, une seule aire',
        texte: [
          'Pour alimenter la base, les éclaireurs assemblent de grands panneaux solaires rectangulaires, comme ceux qui fournissent son électricité à la Station spatiale internationale.',
          'Deux panneaux de même hauteur sont posés côte à côte. L\'ingénieure calcule l\'aire totale d\'un seul coup. Son assistant calcule l\'aire de chaque panneau, puis additionne.',
          'Ils ne font pas le même calcul, et pourtant ils trouvent toujours la même aire. Ce n\'est pas un hasard.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'litteral-tuiles',
        titre: 'Le rectangle coupé en deux',
        consigne: 'Calcule l\'aire du grand rectangle de deux façons : d\'un seul coup, puis morceau par morceau.',
      },
      {
        type: 'retenir',
        id: 'litteral-3',
        titre: 'Somme, produit, développer, factoriser',
        points: [
          'La dernière opération à effectuer donne son nom à l\'expression : 3x + 2 est une somme (ses termes sont 3x et 2), 5(x + 4) est un produit (ses facteurs sont 5 et x + 4).',
          'Pour tous les nombres k, a et b : k(a + b) = ka + kb et k(a − b) = ka − kb.',
          'Développer, c\'est transformer un produit en somme : le facteur k multiplie chaque terme de la parenthèse.',
          'Factoriser, c\'est transformer une somme en produit : on repère le facteur commun et on le place devant une parenthèse.',
        ],
        exemples: ['Développer : 3(x + 2) = 3x + 6', 'Développer : 4(x − 5) = 4x − 20', 'Factoriser : 5x − 15 = 5 × x − 5 × 3 = 5(x − 3)', 'Calcul malin : 7 × 98 + 7 × 2 = 7 × (98 + 2) = 700'],
        figure: {
          type: 'geo', vue: [-1.2, -0.4, 7.7, 3.1], hauteur: 200,
          elements: [
            { t: 'polygone', pts: [[0, 0], [4, 0], [4, 2], [0, 2]], couleur: 'cyan', rempli: true },
            { t: 'polygone', pts: [[4, 0], [6.5, 0], [6.5, 2], [4, 2]], couleur: 'orange', rempli: true },
            { t: 'texte', p: [2, 2.45], txt: 'a' }, { t: 'texte', p: [5.25, 2.45], txt: 'b' }, { t: 'texte', p: [-0.45, 1], txt: 'k' },
            { t: 'texte', p: [2, 1], txt: 'k × a', couleur: 'cyan' }, { t: 'texte', p: [5.25, 1], txt: 'k × b', couleur: 'orange' },
          ],
        },
      },
      { type: 'entrainement', titre: 'Le chantier des panneaux', objectifs: [O(4), O(5)] },
      {
        type: 'conjecture',
        enonce: 'Pour tous les nombres a et b : 2 × (a + b) = 2 × a + b.',
        vraie: false,
        contre: (_a, b) => loin(b, 0),
        essai: (a) => `Avec b = 0 : 2 × (${fmt(a)} + 0) = ${fmt(2 * a)} et 2 × ${par(a)} + 0 = ${fmt(2 * a)}. L'égalité est vraie, mais seulement parce que b vaut 0. Choisis un autre nombre pour b.`,
        aideContre: 'Choisis deux nombres a et b. Calcule 2 × (a + b), puis 2 × a + b, et compare.',
        conclusion: 'Dès que b n\'est pas égal à 0, l\'égalité est fausse. Avec a = 1 et b = 3 : 2 × (1 + 3) = 8, mais 2 × 1 + 3 = 5. Le facteur 2 doit multiplier les deux termes : 2(a + b) = 2a + 2b.',
      },
      {
        type: 'ecrit',
        id: 'litteral-3-ecrit',
        consigne: 'Un camarade écrit : 2(x + 3) = 2x + 3. Explique-lui son erreur en trois phrases au moins. Aide-toi du rectangle coupé en deux, puis vérifie avec un nombre.',
        attendus: ['Tu dis ce que le facteur 2 doit multiplier.', 'Tu donnes le bon développement : 2x + 6.', 'Tu vérifies avec une valeur de x, par exemple x = 1.'],
        amorces: ['Dans 2(x + 3), le nombre 2 multiplie…', 'Le bon résultat est… car…', 'Je vérifie avec x = 1 :…'],
        mots: ['facteur', 'terme', 'développer', 'parenthèse', 'donc'],
      },
    ],
  },
  {
    id: 'litteral-4',
    numero: 4,
    titre: 'Message trop long',
    accroche: 'Entre Mars et la Terre, chaque signe compte. Raccourcis sans rien changer.',
    image: 'mars-sol',
    objectifs: [O(6)],
    duree: 20,
    etapes: [
      {
        type: 'recit',
        image: 'terre',
        titre: 'Transmission vers la Terre',
        texte: [
          'Un message radio met entre 3 et 22 minutes environ pour aller de Mars à la Terre, selon la position des deux planètes. Autant ne pas l\'allonger pour rien.',
          'L\'ordinateur de bord vient d\'afficher : 2x + 3 + x + 1. C\'est juste, mais c\'est long. Peut-on écrire la même chose avec moins de signes ?',
          'Attention : raccourcir ne doit jamais changer la valeur de l\'expression. Il y a une façon sûre de s\'y prendre… et un piège.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'litteral-tri',
        titre: 'Barres et carrés',
        consigne: 'Chaque barre vaut x, chaque petit carré vaut 1. Compte les tuiles de chaque sorte, puis fais varier x.',
      },
      {
        type: 'conjecture',
        enonce: 'Pour tous les nombres x : 3x + 2 = 5x.',
        vraie: false,
        contre: (a, b) => loin(a, 1) || loin(b, 1),
        essai: () => 'Pour x = 1 : 3 × 1 + 2 = 5 et 5 × 1 = 5. L\'égalité est vraie pour x = 1… mais l\'est-elle pour tous les nombres ? Essaie une autre valeur.',
        aideContre: 'Teste deux valeurs de x à la fois : écris-les dans les cases a et b. Il suffit qu\'une seule rende l\'égalité fausse.',
        conclusion: 'L\'égalité 3x + 2 = 5x n\'est vraie que pour x = 1. Pour x = 2 : 3 × 2 + 2 = 8, mais 5 × 2 = 10. On ne peut donc pas remplacer 3x + 2 par 5x : 3x et 2 ne sont pas des termes semblables.',
      },
      {
        type: 'retenir',
        id: 'litteral-4',
        titre: 'Réduire une expression',
        points: [
          'Réduire une expression, c\'est l\'écrire le plus simplement possible, sans changer sa valeur.',
          'On regroupe les termes en x entre eux et les nombres entre eux. Chaque terme garde le signe placé devant lui.',
          'x tout seul compte pour 1x : x + 2x = 3x.',
          '3x + 2 ne se réduit pas : 3x et 2 ne sont pas des termes semblables. Écrire 3x + 2 = 5x est une erreur.',
        ],
        exemples: ['2x + 3 + x + 1 = 3x + 4', '5x + 2 − 3x = 2x + 2', '2x + 3 + 1,5x − 1 = 3,5x + 2', 'x + x = 2x, mais x × x = x²'],
      },
      { type: 'entrainement', titre: 'Messages express', objectifs: [O(6)] },
    ],
  },
  {
    id: 'litteral-5',
    numero: 5,
    titre: 'Le tour du magicien',
    accroche: 'Pense à un nombre… Le magicien devine toujours. Trouve son secret, puis prouve-le.',
    image: 'ia-litteral-2',
    objectifs: [O(7), O(8), O(9)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-litteral-2',
        titre: 'Magie au réfectoire',
        texte: [
          'Au réfectoire de la base, l\'éclaireuse Naïa fait son numéro : « Pense à un nombre. Ajoute 4. Multiplie par 2. Retire 8. Dis-moi ton résultat… et je te dis ton nombre ! »',
          'Elle gagne à chaque fois. Un coup de chance ? Un scientifique commence par essayer beaucoup de nombres, puis il propose une conjecture.',
          'Mais mille essais ne suffisent pas pour être sûr de tous les nombres. Pour cela, il faut une preuve. Et parfois, un seul essai suffit… à tout démolir.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'litteral-labo',
        titre: 'Le laboratoire des essais',
        consigne: 'Teste le programme sur plusieurs nombres, formule une conjecture, puis prouve-la avec la lettre n.',
      },
      {
        type: 'retenir',
        id: 'litteral-5',
        titre: 'Conjecturer, prouver, réfuter',
        points: [
          'Une conjecture est une affirmation que l\'on pense vraie après des essais. Un programme ou un tableur permet de faire vite de nombreux essais.',
          'Des exemples, même très nombreux, ne prouvent pas qu\'une affirmation est toujours vraie.',
          'Pour démontrer une propriété générale, on calcule avec une lettre : le calcul littéral vaut pour tous les nombres à la fois.',
          'Pour démontrer qu\'une affirmation est fausse, un seul contre-exemple suffit.',
        ],
        exemples: ['n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1) : la somme de trois entiers qui se suivent est toujours un multiple de 3', '« Tout multiple de 3 est un multiple de 6 » est faux : 9 est un contre-exemple', 'Le tour de Naïa : 2(n + 4) − 8 = 2n + 8 − 8 = 2n'],
      },
      { type: 'entrainement', titre: 'L\'école des magiciens', objectifs: [O(9), O(7), O(8)] },
      {
        type: 'conjecture',
        enonce: 'Si a et b sont deux multiples de 3, alors leur somme a + b est aussi un multiple de 3.',
        vraie: true,
        essai: (a, b) =>
          entier(a) && entier(b) && a % 3 === 0 && b % 3 === 0
            ? `${fmt(a)} + ${par(b)} = ${fmt(a + b)} = 3 × ${par((a + b) / 3)} : c'est un multiple de 3, ce n'est donc pas un contre-exemple.`
            : 'Pour tester l\'affirmation, a et b doivent être tous les deux des multiples de 3 : 3, 6, 9, 12, 15…',
        aideContre: 'Un contre-exemple serait : deux multiples de 3, a et b, dont la somme n\'est pas un multiple de 3.',
        conclusion: 'Elle est vraie, et on peut le prouver. Un multiple de 3 s\'écrit 3 × n, un autre 3 × m. Leur somme vaut 3n + 3m = 3(n + m) : c\'est 3 fois un entier, donc un multiple de 3. La factorisation fait la preuve pour tous les nombres à la fois.',
      },
      {
        type: 'conjecture',
        enonce: 'Pour deux entiers a et b supérieurs ou égaux à 1, la somme est toujours plus petite que le produit : a + b < a × b.',
        vraie: false,
        contre: (a, b) => entier(a) && entier(b) && a >= 1 && b >= 1 && a + b >= a * b,
        essai: (a, b) =>
          entier(a) && entier(b) && a >= 1 && b >= 1
            ? `${a} + ${b} = ${a + b} et ${a} × ${b} = ${a * b} : ici, la somme est bien plus petite que le produit. Cet exemple va dans le sens de l'affirmation. Essaie avec de très petits nombres.`
            : 'Choisis deux nombres entiers supérieurs ou égaux à 1.',
        aideContre: 'Trouve deux entiers a et b, au moins égaux à 1, dont la somme n\'est pas plus petite que le produit.',
        conclusion: 'Avec a = 1 et b = 5 : la somme vaut 6 et le produit 5. Beaucoup d\'exemples vont dans le sens de l\'affirmation (3 et 4, 5 et 10…), et pourtant elle est fausse : un seul contre-exemple suffit.',
      },
      {
        type: 'papier',
        id: 'litteral-5-papier',
        fiche: 'litteral-magie',
        titre: 'Spectacle : trois tours de magie',
        consigne: 'Imprime la fiche. Pour chaque tour, fais des essais, écris ta conjecture, puis la preuve avec la lettre n. Donne ensuite ton spectacle à quelqu\'un de la maison et reviens cocher.',
      },
      {
        type: 'oral',
        id: 'litteral-5-oral',
        consigne: 'Choisis un tour de la fiche. En 90 secondes, présente-le comme un magicien, puis révèle son secret : la preuve avec la lettre n.',
        duree: 90,
        grille: ['J\'ai annoncé le tour, étape par étape.', 'J\'ai dit ce que désigne la lettre n.', 'J\'ai expliqué le calcul qui prouve que le tour marche toujours.', 'J\'ai parlé assez fort, sans lire.'],
      },
    ],
  },
  {
    id: 'litteral-6',
    numero: 6,
    titre: 'La chose cachée',
    accroche: 'Il y a 1 200 ans, à Bagdad, un savant appelait l\'inconnue « la chose ». À toi de la démasquer.',
    image: 'litteral-alkhwarizmi',
    objectifs: [O(10), O(11), O(12)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'mars-sol',
        titre: 'La réserve sans étiquettes',
        texte: [
          'Dans la réserve de la base, les boîtes ne portent aucune étiquette. Impossible de charger le rover sans savoir ce que pèse chacune.',
          'Les éclaireurs n\'ont qu\'une vieille balance à deux plateaux et quelques masses marquées. C\'est bien assez : quand la balance est en équilibre, elle écrit une égalité.',
          'Le nombre que l\'on cherche, on va l\'appeler x. Et pour le trouver, il y a une règle d\'or : ne jamais rompre l\'équilibre.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'litteral-balance',
        titre: 'La balance de la réserve',
        consigne: 'Trouve la masse d\'une boîte en gardant toujours la balance en équilibre.',
      },
      {
        type: 'retenir',
        id: 'litteral-6',
        titre: 'Inconnue et équation',
        points: [
          'Dans une équation, la lettre est une inconnue : elle désigne un nombre que l\'on cherche.',
          'Résoudre l\'équation, c\'est trouver la valeur de l\'inconnue qui rend l\'égalité vraie.',
          'Équation x + b = c : on retrouve x en soustrayant b, car la soustraction est l\'opération inverse de l\'addition.',
          'Équation ax = c : on retrouve x en divisant c par a, car la division est l\'opération inverse de la multiplication.',
          'On vérifie toujours en remplaçant x par la valeur trouvée.',
        ],
        exemples: ['x + 5 = 12 donne x = 12 − 5 = 7', '4x = 10 donne x = 10 ÷ 4 = 2,5', `3x = 7 donne x = ${frac(7, 3)}`, '4 cahiers identiques coûtent 10 € : 4x = 10, donc un cahier coûte 2,50 €'],
      },
      { type: 'entrainement', titre: 'L\'inventaire de la réserve', objectifs: [O(10), O(11), O(12), O('a2')] },
      {
        type: 'ecrit',
        id: 'litteral-6-ecrit',
        consigne: 'Invente un problème de la vie réelle qui se traduit par l\'équation 3x = 13,5. Puis rédige sa solution : le choix de l\'inconnue, l\'équation, le calcul, la vérification et la phrase réponse.',
        attendus: ['Ton problème pose une question dont la réponse est x.', 'Tu écris « On note x… », puis l\'équation 3x = 13,5.', 'Tu calcules x = 13,5 ÷ 3 = 4,5 et tu vérifies : 3 × 4,5 = 13,5.', 'Tu termines par une phrase réponse, avec l\'unité.'],
        amorces: ['On note x…', 'L\'énoncé se traduit par l\'équation…', 'Donc x =…', 'Je vérifie :…'],
        mots: ['inconnue', 'équation', 'opération inverse', 'vérification', 'donc'],
      },
      { type: 'carte', id: 'litteral-alkhwarizmi' },
    ],
  },
]
