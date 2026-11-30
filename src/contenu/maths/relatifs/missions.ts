// Chapitre « Nombres relatifs » : les sept missions, étape par étape.
// Les faits cités (températures, altitudes, dates) sont réels et arrondis.

import { fmt, par } from '../../../moteur/nombres'

const O = (n: number) => `nombres-relatifs.${n}`

export type Etape =
  | { type: 'recit'; image: string; titre: string; texte: string[] }
  | { type: 'decouverte'; widget: string; titre: string; consigne: string }
  | { type: 'retenir'; id: string; titre: string; points: string[]; exemples: string[] }
  | { type: 'entrainement'; titre: string; objectifs: string[] }
  | {
      type: 'conjecture'
      enonce: string
      vraie: boolean
      /** Vrai si (a, b) est un contre-exemple. */
      contre?: (a: number, b: number) => boolean
      /** Ce que le logiciel répond à un essai (a, b) qui n'est pas un contre-exemple. */
      essai: (a: number, b: number) => string
      aideContre: string
      conclusion: string
    }
  | { type: 'ecrit'; id: string; consigne: string; attendus: string[]; amorces: string[]; mots: string[] }
  | { type: 'oral'; id: string; consigne: string; duree: number; grille: string[] }
  | { type: 'papier'; id: string; fiche: string; titre: string; consigne: string }
  | { type: 'carte'; id: string }

export interface Mission {
  id: string
  numero: number
  titre: string
  accroche: string
  image: string
  objectifs: string[]
  duree: number
  etapes: Etape[]
}

export interface CarteSavant {
  id: string
  nom: string
  epoque: string
  image: string
  legende: string
  texte: string[]
}

export const CARTES: Record<string, CarteSavant> = {
  brahmagupta: {
    id: 'brahmagupta',
    nom: 'Brahmagupta',
    epoque: 'Inde, vers 628',
    image: 'manuscrit-bakhshali',
    legende: 'Le manuscrit de Bakhshali, un très ancien texte mathématique indien.',
    texte: [
      'Vers 628, le mathématicien et astronome indien Brahmagupta écrit les premières règles connues pour calculer avec les nombres négatifs.',
      'Il appelle les nombres positifs des « fortunes » et les nombres négatifs des « dettes ». Sa règle : une dette plus une dette donne une dette.',
      'En Europe, mille ans plus tard, de grands savants refusaient encore ces nombres « absurdes ». Toi, tu sais déjà t\'en servir.',
    ],
  },
}

export const MISSIONS: Mission[] = [
  {
    id: 'relatifs-1',
    numero: 1,
    titre: 'Sous zéro',
    accroche: 'Sur Mars, il fait bien plus froid que dans ton congélateur. Comment noter ça ?',
    image: 'ia-sous-zero',
    objectifs: [O(1), O(3), O(4)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'mars-sol',
        titre: 'Première expédition',
        texte: [
          'Bienvenue à l\'Académie Kepler, cadet {prenom}. Ici, on forme les éclaireurs qui exploreront le Système solaire.',
          'Ta première expédition t\'emmène loin du Soleil. Sur Mars, la température moyenne est d\'environ 63 degrés au-dessous de zéro. Sur Europe, une lune glacée de Jupiter, c\'est pire : environ 160 degrés au-dessous de zéro.',
          'Pour noter ces températures, les nombres que tu connais ne suffisent plus. Il t\'en faut de nouveaux : les nombres relatifs.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'galerie',
        titre: 'Les nombres du monde réel',
        consigne: 'Six lieux, six nombres. Pour chaque photo, trouve le nombre qui convient.',
      },
      {
        type: 'retenir',
        id: 'relatifs-1',
        titre: 'Les nombres relatifs',
        points: [
          'Les nombres relatifs sont les nombres positifs et les nombres négatifs.',
          'Un nombre négatif s\'écrit avec le signe − : −3 ; −2,5 ; −63.',
          'Un nombre positif peut s\'écrire avec ou sans le signe + : +7 = 7.',
          'Positif veut dire « supérieur ou égal à 0 ». Strictement positif veut dire « supérieur à 0 ». Pareil pour négatif.',
          'Zéro est le seul nombre à la fois positif et négatif.',
        ],
        exemples: ['Température sur Mars : −63 °C', 'Rivage de la mer Morte : −430 m', 'Bataille d\'Alésia : année −52'],
      },
      { type: 'entrainement', titre: 'Entraînement du cadet', objectifs: [O(4), O(1), O(3)] },
      {
        type: 'ecrit',
        id: 'relatifs-1-ecrit',
        consigne: 'Un élève de CM2 te demande : « À quoi ça sert, les nombres négatifs ? » Réponds-lui en trois phrases au moins, avec deux exemples de la vie réelle.',
        attendus: ['Tu dis à quoi servent les nombres négatifs.', 'Tu donnes deux exemples précis, avec un nombre.', 'Tes phrases commencent par une majuscule et finissent par un point.'],
        amorces: ['Les nombres négatifs servent à…', 'Par exemple,…', 'On les utilise aussi quand…'],
        mots: ['négatif', 'zéro', 'température', 'altitude', 'au-dessous'],
      },
      {
        type: 'papier',
        id: 'relatifs-temperatures',
        fiche: 'temperatures',
        titre: 'Expérience : le relevé de températures',
        consigne: 'Pendant cinq jours, relève la température dehors, matin et soir, comme un vrai scientifique. Imprime la fiche, puis reviens cocher quand tu as terminé.',
      },
    ],
  },
  {
    id: 'relatifs-2',
    numero: 2,
    titre: 'La droite des éclaireurs',
    accroche: 'Dans l\'espace, pas de haut ni de bas : on se repère sur une droite graduée.',
    image: 'ia-droite',
    objectifs: [O(5), O(2)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'lune-terre',
        titre: 'Se repérer',
        texte: [
          'Pour se donner rendez-vous, les éclaireurs utilisent une droite graduée. La base est au point zéro.',
          'À droite de zéro, on trouve les nombres positifs. À gauche, les nombres négatifs.',
          'Chaque vaisseau a une abscisse : c\'est le nombre qui indique sa position sur la droite.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'opposes',
        titre: 'Le vaisseau et son jumeau',
        consigne: 'Déplace le vaisseau sur la droite. Son jumeau se place toujours à la même distance de la base, de l\'autre côté.',
      },
      {
        type: 'retenir',
        id: 'relatifs-2',
        titre: 'Droite graduée, opposé, distance à zéro',
        points: [
          'Sur une droite graduée, chaque point est repéré par un nombre : son abscisse.',
          'La distance à zéro d\'un nombre s\'appelle aussi sa valeur absolue. Elle est toujours positive.',
          'Deux nombres opposés ont la même distance à zéro et des signes contraires.',
          'Sur la droite, deux nombres opposés sont symétriques par rapport à zéro.',
        ],
        exemples: ['L\'opposé de 4 est −4', 'L\'opposé de −2,5 est 2,5', 'La distance à zéro de −7 est 7'],
      },
      { type: 'entrainement', titre: 'Manœuvres sur la droite', objectifs: [O(5), O(2)] },
      {
        type: 'papier',
        id: 'relatifs-droite',
        fiche: 'droite',
        titre: 'À la règle : ta propre droite graduée',
        consigne: 'Sur la fiche, gradue les droites à la règle et place les points demandés. Fais vérifier par un adulte, puis reviens cocher.',
      },
    ],
  },
  {
    id: 'relatifs-3',
    numero: 3,
    titre: 'Le classement des mondes',
    accroche: 'Vénus, la Terre, Mars, la Lune, Europe : lequel est le plus froid ?',
    image: 'ia-mondes',
    objectifs: [O(6)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'venus',
        titre: 'Du plus froid au plus chaud',
        texte: [
          'L\'Académie prépare ses prochaines expéditions et doit classer cinq mondes selon leur température.',
          'Vénus est une fournaise : environ 465 °C. Neptune, tout au bout du Système solaire, descend vers −200 °C.',
          'Comparer des nombres positifs, tu sais faire. Mais lequel est le plus petit : −63 ou −160 ?',
        ],
      },
      {
        type: 'decouverte',
        widget: 'classement',
        titre: 'Classe les cinq mondes',
        consigne: 'Clique sur les mondes du plus froid au plus chaud.',
      },
      {
        type: 'conjecture',
        enonce: 'Plus la distance à zéro d\'un nombre est grande, plus ce nombre est grand.',
        vraie: false,
        contre: (a, b) => Math.abs(a) > Math.abs(b) && a < b,
        essai: (a, b) =>
          Math.abs(a) <= Math.abs(b)
            ? `Il faut que a soit plus loin de zéro que b. Ici, la distance à zéro de a est ${fmt(Math.abs(a))} et celle de b est ${fmt(Math.abs(b))}.`
            : `${fmt(a)} est plus loin de zéro que ${fmt(b)}, et il est aussi plus grand : cet exemple va dans le sens de l'affirmation. Essaie avec un nombre négatif pour a.`,
        aideContre: 'Trouve deux nombres a et b tels que a soit plus loin de zéro que b, et pourtant plus petit que b.',
        conclusion: 'C\'est vrai pour les nombres positifs, mais faux pour les négatifs : −160 est plus loin de zéro que −63, et pourtant −160 < −63. Un seul contre-exemple suffit à prouver qu\'une affirmation générale est fausse.',
      },
      {
        type: 'retenir',
        id: 'relatifs-3',
        titre: 'Comparer des nombres relatifs',
        points: [
          'Sur la droite graduée, le plus petit de deux nombres est celui qui est le plus à gauche.',
          'Un nombre négatif est toujours plus petit qu\'un nombre positif.',
          'Entre deux nombres négatifs, le plus petit est le plus éloigné de zéro.',
          'Ordre croissant : du plus petit au plus grand. Ordre décroissant : du plus grand au plus petit.',
        ],
        exemples: ['−160 < −63 < 0 < 15 < 465', '−7 < −2 alors que 7 > 2', '−2,5 < −2,35'],
      },
      { type: 'entrainement', titre: 'Duel de nombres', objectifs: [O(6)] },
      {
        type: 'oral',
        id: 'relatifs-3-oral',
        consigne: 'En 60 secondes, explique à voix haute pourquoi −7 est plus petit que −2, alors que 7 est plus grand que 2. Aide-toi de la droite graduée ou des températures.',
        duree: 60,
        grille: ['J\'ai annoncé ce que j\'allais expliquer.', 'J\'ai donné un exemple concret.', 'J\'ai parlé assez fort, sans lire.', 'J\'ai terminé par une phrase de conclusion.'],
      },
    ],
  },
  {
    id: 'relatifs-4',
    numero: 4,
    titre: 'Matière et antimatière',
    accroche: 'Une particule rencontre une antiparticule : pouf, elles disparaissent. Comme +1 et −1.',
    image: 'ia-reacteur',
    objectifs: [O(7), O(8)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-reacteur',
        titre: 'Le réacteur de l\'Académie',
        texte: [
          'Dans l\'Univers, chaque particule de matière a une jumelle d\'antimatière. Quand les deux se rencontrent, elles s\'annulent.',
          'Dans le réacteur de l\'Académie, une particule vaut +1 et une antiparticule vaut −1. Ensemble, elles valent 0.',
          'Additionner deux nombres relatifs, c\'est mettre leurs particules dans le réacteur et regarder ce qui reste.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'particules',
        titre: 'Le réacteur',
        consigne: 'Choisis deux nombres, lance la réaction et observe ce qui reste. Essaie avec deux négatifs, puis avec des signes contraires.',
      },
      {
        type: 'conjecture',
        enonce: 'La somme de deux nombres négatifs est toujours négative.',
        vraie: true,
        essai: (a, b) =>
          a < 0 && b < 0
            ? `${par(a)} + ${par(b)} = ${fmt(a + b)} : le résultat est négatif, ce n'est donc pas un contre-exemple.`
            : 'Pour tester l\'affirmation, il faut choisir deux nombres négatifs.',
        aideContre: 'Un contre-exemple serait : deux nombres négatifs a et b dont la somme n\'est pas négative.',
        conclusion: 'C\'est vrai : avec deux négatifs, il n\'y a que des antiparticules dans le réacteur, donc rien ne s\'annule. Des exemples ne suffisent pas à prouver ; cette explication, si, car elle marche pour tous les nombres.',
      },
      {
        type: 'retenir',
        id: 'relatifs-4',
        titre: 'Additionner deux nombres relatifs',
        points: [
          'Même signe : on additionne les distances à zéro et on garde le signe commun.',
          'Signes contraires : on soustrait les distances à zéro et on prend le signe du nombre le plus éloigné de zéro.',
          'La somme de deux nombres opposés est égale à 0.',
          'Pour additionner plusieurs nombres, on peut regrouper les positifs d\'un côté et les négatifs de l\'autre.',
        ],
        exemples: ['(−3) + (−5) = −8', '(−3) + 5 = 2', '2,5 + (−4) = −1,5', '(−3) + 7 + (−2) = 7 + (−5) = 2'],
      },
      { type: 'entrainement', titre: 'Réactions en chaîne', objectifs: [O(7), O(8)] },
      {
        type: 'ecrit',
        id: 'relatifs-4-ecrit',
        consigne: 'Rédige, avec tes mots, la règle pour additionner deux nombres de signes contraires. Puis invente un exemple et explique-le.',
        attendus: ['Ta règle parle des distances à zéro et du signe du résultat.', 'Ton exemple est juste.', 'Tu utilises un mot de liaison : donc, car, alors…'],
        amorces: ['Quand deux nombres ont des signes contraires,…', 'Le signe du résultat est…', 'Par exemple,… donc…'],
        mots: ['distance à zéro', 'signe', 'soustrait', 'donc', 'car'],
      },
    ],
  },
  {
    id: 'relatifs-5',
    numero: 5,
    titre: 'L\'opération miroir',
    accroche: 'Que vaut 5 − (−2) ? Mène l\'enquête comme un scientifique.',
    image: 'ia-miroir',
    objectifs: [O(9)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'ia-miroir',
        titre: 'Une soustraction étrange',
        texte: [
          'À bord de la station, l\'ordinateur affiche un calcul que personne n\'a encore appris : 5 − (−2).',
          'Un scientifique ne devine pas. Il observe, il cherche une régularité, il propose une conjecture, puis il la teste.',
          'À toi de mener l\'enquête.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'suite',
        titre: 'L\'enquête',
        consigne: 'Complète la suite de calculs. Regarde bien comment le résultat change d\'une ligne à l\'autre.',
      },
      {
        type: 'conjecture',
        enonce: 'a − b et b − a donnent toujours le même résultat.',
        vraie: false,
        contre: (a, b) => a - b !== b - a,
        essai: (a, b) => `${par(a)} − ${par(b)} = ${fmt(a - b)} et ${par(b)} − ${par(a)} = ${fmt(b - a)} : ici les deux résultats sont égaux. Choisis deux nombres différents.`,
        aideContre: 'Choisis deux nombres a et b, et compare a − b avec b − a.',
        conclusion: 'C\'est faux dès que a et b sont différents : 5 − 3 = 2 mais 3 − 5 = −2. Remarque au passage : les deux résultats sont opposés.',
      },
      {
        type: 'retenir',
        id: 'relatifs-5',
        titre: 'Soustraire un nombre relatif',
        points: [
          'Soustraire un nombre, c\'est ajouter son opposé.',
          'On transforme d\'abord la soustraction en addition, puis on applique la règle de l\'addition.',
          'Grâce aux nombres relatifs, toutes les soustractions deviennent possibles : 3 − 5 = −2.',
        ],
        exemples: ['3 − (−5) = 3 + 5 = 8', '(−2) − 6 = (−2) + (−6) = −8', '(−4) − (−1) = (−4) + 1 = −3'],
      },
      { type: 'entrainement', titre: 'Soustractions en orbite', objectifs: [O(9)] },
    ],
  },
  {
    id: 'relatifs-6',
    numero: 6,
    titre: 'Le code des écritures',
    accroche: 'Les messages envoyés à la base doivent être courts. Apprends à simplifier.',
    image: 'ia-code',
    objectifs: [O(10), O(11), O(12)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-code',
        titre: 'Message codé',
        texte: [
          'Près de Saturne, chaque signe transmis coûte de l\'énergie. Les éclaireurs écrivent donc leurs calculs le plus simplement possible.',
          'Mais attention : une écriture trop simplifiée peut devenir fausse. Deux signes ne doivent jamais se suivre.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'simplificateur',
        titre: 'La machine à simplifier',
        consigne: 'Clique sur chaque bloc pour le simplifier. Observe ce que devient chaque couple de signes.',
      },
      {
        type: 'retenir',
        id: 'relatifs-6',
        titre: 'Écrire et simplifier',
        points: [
          'Deux signes ne se suivent jamais : on écrit 5 + (−3), pas 5 + −3.',
          'Ajouter un négatif revient à soustraire : + (−3) devient − 3.',
          'Soustraire un négatif revient à ajouter : − (−2) devient + 2.',
          'Dans une écriture simplifiée, chaque nombre voyage avec le signe placé devant lui.',
        ],
        exemples: ['(+5) + (−3) − (−2) = 5 − 3 + 2 = 4', '−4 + 7 − 2,5 = 0,5'],
      },
      { type: 'entrainement', titre: 'Transmission en cours', objectifs: [O(10), O(11), O(12)] },
      {
        type: 'papier',
        id: 'relatifs-bataille',
        fiche: 'bataille',
        titre: 'Jeu de cartes : la bataille des relatifs',
        consigne: 'Imprime les cartes, découpe-les et défie quelqu\'un de la maison. Reviens cocher après trois parties.',
      },
    ],
  },
  {
    id: 'relatifs-7',
    numero: 7,
    titre: 'Le Gardien du Zéro',
    accroche: 'Dernière épreuve : un guerrier que l\'on ne bat qu\'avec des raisonnements justes.',
    image: 'ia-gardien',
    objectifs: [O(13)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-gardien',
        titre: 'Le Gardien',
        texte: [
          'Devant la porte du Zéro se tient un gardien. Il ressemble aux chefs de guerre d\'autrefois, comme Vercingétorix, dont la statue domine le site d\'Alésia.',
          'Mais ce gardien-là ne se bat pas à l\'épée. Il pose des problèmes, et il ne laisse passer que ceux qui savent expliquer leur démarche.',
          'Foot, jeux, températures, altitudes : tout ce que tu as appris va servir.',
        ],
      },
      {
        type: 'retenir',
        id: 'relatifs-7',
        titre: 'La méthode en quatre temps',
        points: [
          '1. Je lis l\'énoncé et je dis avec mes mots ce qui se passe.',
          '2. J\'écris le calcul qui traduit la situation.',
          '3. Je calcule, puis je vérifie le signe et l\'ordre de grandeur du résultat.',
          '4. Je réponds par une phrase, avec l\'unité.',
        ],
        exemples: ['Il fait −3 °C, la température monte de 8 °C : −3 + 8 = 5. Il fait alors 5 °C.'],
      },
      { type: 'entrainement', titre: 'Les défis du Gardien', objectifs: [O(13)] },
      {
        type: 'oral',
        id: 'relatifs-7-oral',
        consigne: 'Choisis un des problèmes du Gardien. Présente ta solution en 60 secondes, comme devant un jury : la situation, le calcul, la réponse, la vérification.',
        duree: 60,
        grille: ['J\'ai présenté la situation en une phrase.', 'J\'ai dit quel calcul je faisais et pourquoi.', 'J\'ai donné la réponse avec son unité.', 'J\'ai expliqué comment j\'ai vérifié.'],
      },
      { type: 'carte', id: 'brahmagupta' },
    ],
  },
]

export const missionPar = (id: string) => MISSIONS.find((m) => m.id === id)
