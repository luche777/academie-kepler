// Chapitre « Fonctions » : les quatre missions, étape par étape.
// Les faits cités (sonde Galileo, lunes de Jupiter, croissance du bambou, expériences de Galilée) sont réels.

import type { CarteSavant, Mission } from '../../../moteur/types'
import { egal, fmt } from '../../../moteur/nombres'

const O = (n: number) => `fonctions.${n}`

export const CARTES: Record<string, CarteSavant> = {
  'fonctions-galilee': {
    id: 'fonctions-galilee',
    nom: 'Galilée',
    epoque: 'Italie, 1564-1642',
    image: 'fonctions-galilee',
    legende: 'Galilée peint par Justus Sustermans en 1636 (National Maritime Museum, Greenwich).',
    texte: [
      'En janvier 1610, le savant italien Galilée pointe sa lunette vers Jupiter. Il y découvre quatre lunes : Io, Europe, Ganymède et Callisto.',
      'Galilée étudie aussi le mouvement. Il fait rouler des billes sur une pente et mesure la distance parcourue en fonction du temps. Sa découverte : quand le temps double, la distance est multipliée par quatre.',
      'Ce n\'est donc pas une situation de proportionnalité : sur un graphique, ses points ne seraient pas alignés. En son honneur, la sonde qui a exploré Jupiter de 1995 à 2003 s\'appelait Galileo.',
    ],
  },
}

export const MISSIONS: Mission[] = [
  {
    id: 'fonctions-1',
    numero: 1,
    titre: 'En fonction de',
    accroche: 'Une sonde plonge dans les nuages de Jupiter. Son altitude change à chaque minute : suis-la.',
    image: 'ia-fonctions-1',
    objectifs: [O(1), O(3)],
    duree: 25,
    etapes: [
      {
        type: 'recit',
        image: 'jupiter',
        titre: 'Plongée dans Jupiter',
        texte: [
          'Cadet {prenom}, bienvenue en orbite autour de Jupiter, la plus grosse planète du Système solaire. Ici, pas de sol où se poser : rien que du gaz et des nuages.',
          'Le 7 décembre 1995, une sonde de la mission Galileo a plongé dans ces nuages. Pendant près d\'une heure, elle a envoyé ses mesures : plus elle descendait, plus il faisait chaud et plus la pression augmentait.',
          'Altitude, température, pression : tout changeait à mesure que le temps passait. Pour s\'y retrouver, les scientifiques rangent leurs mesures avec méthode. À ton tour.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'fonctions-releve',
        titre: 'Le relevé de la sonde',
        consigne: 'Une sonde de l\'Académie descend sous son parachute. Choisis un instant, regarde son altitude et note la mesure. Il te faut quatre mesures.',
      },
      {
        type: 'retenir',
        id: 'fonctions-1',
        titre: '« En fonction de » et tableau de valeurs',
        points: [
          'Quand une grandeur dépend d\'une autre, on dit qu\'on l\'exprime « en fonction de » cette autre grandeur.',
          'Exemples : le prix à payer en fonction de la masse achetée ; le périmètre d\'un carré en fonction de son côté.',
          'Un tableau de valeurs donne, pour plusieurs valeurs d\'une grandeur, les valeurs correspondantes de l\'autre.',
          'Dans un tableau de valeurs, deux nombres qui se correspondent sont dans la même colonne.',
        ],
        exemples: ['L\'altitude de la sonde en fonction du temps', 'Au bout de 4 min : 80 km', '60 km : au bout de 6 min'],
        figure: { type: 'tableau', premiereColonneEnTete: true, lignes: [['Temps (min)', '0', '2', '4', '6', '8'], ['Altitude (km)', '120', '100', '80', '60', '40']] },
      },
      { type: 'entrainement', titre: 'Relevés en série', objectifs: [O(1), O(3)] },
      {
        type: 'ecrit',
        id: 'fonctions-1-ecrit',
        consigne: 'Trouve dans ta vie de tous les jours deux grandeurs dont l\'une dépend de l\'autre (au foot, dans un jeu, en cuisine…). Explique en trois phrases au moins laquelle dépend de l\'autre, en utilisant l\'expression « en fonction de », et donne deux valeurs qui se correspondent.',
        attendus: ['Tu nommes clairement les deux grandeurs.', 'Tu utilises « en fonction de » dans le bon sens.', 'Tu donnes un exemple avec des nombres.', 'Tes phrases commencent par une majuscule et finissent par un point.'],
        amorces: ['La grandeur qui dépend de l\'autre est…', 'On peut donc étudier… en fonction de…', 'Par exemple, quand… vaut…, alors…'],
        mots: ['grandeur', 'dépend', 'en fonction de', 'valeur', 'correspond'],
      },
    ],
  },
  {
    id: 'fonctions-2',
    numero: 2,
    titre: 'La machine à formules',
    accroche: 'Une machine avale un nombre et en recrache un autre. Sauras-tu percer son secret ?',
    image: 'ia-code',
    objectifs: [O(2), O(6), O(7)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-code',
        titre: 'Le calculateur muet',
        texte: [
          'Dans la salle des machines, les éclaireurs ont retrouvé un vieux calculateur. On lui donne un nombre, il en rend un autre. Mais plus personne ne sait quelle règle il applique.',
          'Remplir des tableaux de valeurs à la main, c\'est long. Avec la règle de la machine, une seule ligne de calcul suffirait pour tout prévoir.',
          'À toi de mener l\'enquête, cadet {prenom} : interroge la machine, note ses réponses, et trouve sa règle.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'fonctions-machine',
        titre: 'Les trois machines',
        consigne: 'Entre des nombres dans la machine, observe ce qui sort, puis règle la formule qui explique tout le tableau. Attention : un seul essai ne suffit jamais.',
      },
      {
        type: 'conjecture',
        enonce: 'Si les formules 3 × n et n + 4 donnent le même résultat pour un nombre a, alors elles donnent aussi le même résultat pour n\'importe quel autre nombre b.',
        vraie: false,
        contre: (a, b) => egal(3 * a, a + 4) && !egal(3 * b, b + 4),
        essai: (a, b) =>
          !egal(3 * a, a + 4)
            ? `Pour a = ${fmt(a)}, la première formule donne ${fmt(3 * a)} et la seconde ${fmt(a + 4)} : elles ne sont pas d'accord. Cherche d'abord un nombre a pour lequel elles donnent le même résultat.`
            : `Tu as trouvé le bon a. Mais pour b = ${fmt(b)}, les deux formules donnent encore ${fmt(3 * b)} : choisis un autre nombre pour b.`,
        aideContre: 'Trouve un nombre a pour lequel 3 × a et a + 4 sont égaux, puis un nombre b pour lequel les deux formules ne donnent pas le même résultat.',
        conclusion: 'Pour a = 2, les deux formules donnent 6. Mais pour un autre nombre, par exemple 5, l\'une donne 15 et l\'autre 9. Une seule valeur ne suffit donc jamais pour être sûr d\'une formule : il faut la tester sur plusieurs colonnes du tableau.',
      },
      {
        type: 'retenir',
        id: 'fonctions-2',
        titre: 'Formule et tableau de valeurs',
        points: [
          'Une formule dit comment calculer une grandeur à partir d\'une autre : à 3 € le ticket, le prix de n tickets est 3 × n euros.',
          'Pour remplir un tableau de valeurs avec une formule, on remplace la lettre par chaque valeur, puis on calcule.',
          'Le périmètre d\'un carré de côté c est 4 × c : pour des côtés de 1, 2 et 3 cm, il vaut 4, 8 et 12 cm.',
          'Une formule doit donner le bon résultat pour toutes les colonnes du tableau : on la teste sur plusieurs valeurs.',
        ],
        exemples: ['p = 3 × n', 'P = 4 × c', 'Pour n = 5 : p = 3 × 5 = 15', '5 € d\'inscription, puis 3 € par mois : p = 3 × n + 5'],
        figure: { type: 'tableau', premiereColonneEnTete: true, lignes: [['Côté c (cm)', '1', '2', '3', '10'], ['Périmètre P = 4 × c (cm)', '4', '8', '12', '40']] },
      },
      { type: 'entrainement', titre: 'L\'atelier des formules', objectifs: [O(2), O(6), O(7)] },
    ],
  },
  {
    id: 'fonctions-3',
    numero: 3,
    titre: 'Du tableau au graphique',
    accroche: 'Un tableau donne des nombres. Un graphique raconte toute l\'histoire d\'un seul coup d\'œil.',
    image: 'ia-fonctions-2',
    objectifs: [O(4), O(5)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-fonctions-2',
        titre: 'La serre de la station',
        texte: [
          'Dans la serre de la station pousse un bambou. Sur Terre, certains bambous gagnent plusieurs dizaines de centimètres en une seule journée.',
          'Chaque jour, la botaniste note sa hauteur dans un tableau. Les colonnes s\'ajoutent, les nombres s\'accumulent… et plus personne ne voit d\'un coup d\'œil si la pousse accélère ou ralentit.',
          'Il existe un moyen de transformer un tableau de valeurs en image, cadet {prenom}. Regarde bien ce que devient chaque colonne.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'fonctions-points',
        titre: 'Chaque colonne devient un point',
        consigne: 'Remplis le tableau avec la formule et regarde ce qui apparaît dans le repère. Pour les deux dernières colonnes, c\'est toi qui places le point.',
      },
      {
        type: 'retenir',
        id: 'fonctions-3',
        titre: 'Du tableau au graphique',
        points: [
          'Chaque colonne d\'un tableau de valeurs donne un point du graphique : la première ligne donne son abscisse, la seconde son ordonnée.',
          'L\'abscisse se lit sur l\'axe horizontal, l\'ordonnée sur l\'axe vertical.',
          'Pour lire un graphique, on part d\'un axe, on rejoint la courbe (ou le point), puis on lit la valeur en face sur l\'autre axe.',
          'De gauche à droite : si la courbe monte, la grandeur augmente ; si elle descend, la grandeur diminue.',
        ],
        exemples: ['Colonne « 3 | 10 » → point (3 ; 10)', 'Une courbe : on peut lire entre les points', 'Un nuage de points : des points isolés'],
        figure: {
          type: 'repere', x: [0, 5, 1], y: [0, 14, 2], nomX: 'jour', nomY: 'hauteur (cm)',
          lignes: [{ pts: [[0, 4], [5, 14]] }],
          points: [{ p: [0, 4] }, { p: [1, 6] }, { p: [2, 8] }, { p: [3, 10], nom: '(3 ; 10)' }, { p: [4, 12] }, { p: [5, 14] }],
        },
      },
      {
        type: 'decouverte',
        widget: 'fonctions-histoires',
        titre: 'Le vol du drone',
        consigne: 'Ce graphique représente l\'altitude d\'un drone en fonction du temps. Avant chaque minute de vol, prévois ce que va faire le drone, puis vérifie.',
      },
      { type: 'entrainement', titre: 'Pilotage aux instruments', objectifs: [O(4), O(5)] },
      {
        type: 'oral',
        id: 'fonctions-3-oral',
        consigne: 'Trace à main levée, sur ton cahier, le graphique de ton énergie en fonction de l\'heure pendant une journée, du lever au coucher. Puis raconte-le à voix haute en 60 secondes : quand ton énergie augmente-t-elle, quand diminue-t-elle, à quelle heure est-elle au maximum ?',
        duree: 60,
        grille: ['J\'ai dit ce que représente chaque axe.', 'J\'ai utilisé les mots « augmente », « diminue » et « maximum ».', 'J\'ai donné au moins deux heures précises.', 'J\'ai parlé assez fort, sans lire.'],
      },
      {
        type: 'papier',
        id: 'fonctions-refroidissement',
        fiche: 'fonctions-refroidissement',
        titre: 'Expérience : le verre d\'eau qui refroidit',
        consigne: 'Relève la température d\'un verre d\'eau chaude pendant une demi-heure, puis trace le graphique à la règle, comme un vrai scientifique. Imprime la fiche, fais l\'expérience avec un adulte, puis reviens cocher.',
      },
    ],
  },
  {
    id: 'fonctions-4',
    numero: 4,
    titre: 'Proportionnel ou pas ?',
    accroche: 'Deux tarifs, deux droites. Une seule passe par l\'origine du repère : ça change tout.',
    image: 'ia-echauffement',
    objectifs: [O(8), O(5), O(7)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'stade-foot',
        titre: 'Le club de foot lunaire',
        texte: [
          'Le club de foot lunaire de la base ouvre ses inscriptions. Deux tarifs sont affichés à l\'entrée du stade.',
          'Tarif A : 4 crédits par match. Tarif B : une carte à 6 crédits, puis 2 crédits par match. Lequel choisir ? Tout dépend du nombre de matchs que tu veux jouer.',
          'La commandante a tracé les deux tarifs sur un graphique. Elle affirme qu\'un seul coup d\'œil lui suffit pour dire lequel est proportionnel au nombre de matchs. À toi de découvrir comment elle fait, cadet {prenom}.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'fonctions-droites',
        titre: 'La fabrique de tarifs',
        consigne: 'Règle le prix d\'un match et le prix de la carte, puis observe la droite et les quotients du tableau. Trois défis t\'attendent.',
      },
      {
        type: 'retenir',
        id: 'fonctions-4',
        titre: 'Reconnaître la proportionnalité sur un graphique',
        points: [
          'Une situation de proportionnalité se reconnaît à des points alignés sur une droite qui passe par l\'origine du repère.',
          'Si les points sont alignés sur une droite qui ne passe pas par l\'origine, ce n\'est pas une situation de proportionnalité.',
          'Si les points ne sont pas alignés, ce n\'est pas une situation de proportionnalité non plus.',
          'Pour étudier comment une grandeur dépend d\'une autre, on dispose de trois outils : le tableau de valeurs, la formule et le graphique.',
        ],
        exemples: ['A : 4 crédits par match → proportionnel', 'B : carte à 6 crédits, puis 2 crédits par match → pas proportionnel', 'Aire d\'un carré en fonction de son côté → pas proportionnel'],
        figure: {
          type: 'repere', x: [0, 6, 1], y: [0, 24, 2], nomX: 'nombre de matchs', nomY: 'prix (crédits)',
          lignes: [{ pts: [[0, 0], [6, 24]], couleur: 'cyan' }, { pts: [[0, 6], [6, 18]], couleur: 'orange' }],
          points: [{ p: [6, 24], nom: 'A', couleur: 'cyan' }, { p: [6, 18], nom: 'B', couleur: 'orange' }],
        },
      },
      { type: 'entrainement', titre: 'Proportionnel ou pas ?', objectifs: [O(8)] },
      { type: 'entrainement', titre: 'Les défis de Jupiter', objectifs: [O(5), O(7)] },
      {
        type: 'ecrit',
        id: 'fonctions-4-ecrit',
        consigne: 'Un cadet affirme : « Le tarif B est représenté par une droite, donc le prix est proportionnel au nombre de matchs. » Explique-lui en trois phrases au moins pourquoi il se trompe. Aide-toi du prix payé pour 0 match, 1 match et 2 matchs.',
        attendus: ['Tu dis ce qu\'il faut vérifier sur le graphique : des points alignés et une droite qui passe par l\'origine.', 'Tu donnes un exemple avec des nombres.', 'Tu utilises un mot de liaison : donc, car, mais…', 'Tes phrases commencent par une majuscule et finissent par un point.'],
        amorces: ['Une droite ne suffit pas, car…', 'Avec le tarif B, pour 0 match, on paie déjà…', 'Le prix serait proportionnel si…'],
        mots: ['proportionnel', 'origine du repère', 'alignés', 'droite', 'car'],
      },
      {
        type: 'papier',
        id: 'fonctions-synthese',
        fiche: 'fonctions-synthese',
        titre: 'Ma fiche de synthèse',
        consigne: 'Imprime la fiche et complète-la de mémoire, sans regarder ton cahier. Corrige-toi ensuite avec tes leçons, puis reviens cocher.',
      },
      { type: 'carte', id: 'fonctions-galilee' },
    ],
  },
]

export const missionPar = (id: string) => MISSIONS.find((m) => m.id === id)
