// Chapitre « Proportionnalité » : les questions, fabriquées au hasard, et le diagnostic de chaque erreur.
// Chaque générateur est rattaché à un objectif officiel du programme (proportionnalite.1 à .7) ou à un automatisme (.a1 à .a3).

import type { Figure, Generateur, Pt, Question } from '../../../moteur/types'
import { alea, arrondi, choix, egal, frac, irreductible, melange, nb, pile } from '../../../moteur/nombres'
import { fraction, lireCouple, numerique, qcm } from '../../../moteur/verif'
import { tirer } from '../../outils'

const O = (n: number | string) => `proportionnalite.${n}`
const E = (nom: string) => `proportionnalite-${nom}`

/** Les erreurs que le logiciel sait reconnaître, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  [E('additif')]: {
    titre: 'Tu as ajouté au lieu de multiplier',
    conseil: 'Dans une situation de proportionnalité, on multiplie (ou on divise) les deux grandeurs par un même nombre : ajouter la même quantité aux deux ne marche pas.',
  },
  [E('coef-inverse')]: {
    titre: 'Le coefficient est utilisé à l\'envers',
    conseil: 'Vérifie le sens : de la première grandeur vers la seconde, on multiplie par le coefficient ; pour revenir, on divise.',
  },
  [E('conversion')]: {
    titre: 'Une conversion d\'unité oubliée ou fausse',
    conseil: 'Avec une échelle, calcule d\'abord en centimètres, puis convertis : 100 cm = 1 m et 100 000 cm = 1 km.',
  },
  [E('sur-100')]: {
    titre: 'Le « sur 100 » a été oublié',
    conseil: 't % veut dire t sur 100 : prendre 20 % d\'une quantité, c\'est la multiplier par ‹20/100›, c\'est-à-dire par 0,2.',
  },
  [E('pourcent-divise')]: {
    titre: 'Tu as divisé par le pourcentage',
    conseil: 'Prendre 20 % d\'une quantité, ce n\'est pas la diviser par 20 : c\'est la multiplier par ‹20/100›.',
  },
  [E('pourcent-unite')]: {
    titre: 'Un pourcentage n\'est pas une quantité',
    conseil: '30 % de réduction ne veut pas dire 30 € de moins : calcule d\'abord ce que valent 30 % du prix.',
  },
  [E('decimal')]: {
    titre: 'Tu as donné la proportion, pas le pourcentage',
    conseil: 'Un pourcentage est une proportion écrite sur 100 : 0,75 = ‹75/100› = 75 %. Multiplie le nombre décimal par 100.',
  },
  [E('fraction-pourcent')]: {
    titre: 'Le lien entre fraction et pourcentage',
    conseil: 'Retiens les repères : 50 % = la moitié, 25 % = le quart, 75 % = les trois quarts, 10 % = le dixième, 20 % = le cinquième.',
  },
  [E('part-tout')]: {
    titre: 'La partie et le tout sont mélangés',
    conseil: 'Une proportion, c\'est la partie divisée par le total (pas par l\'autre partie, et pas l\'inverse).',
  },
  [E('reduction')]: {
    titre: 'Tu t\'es arrêté au montant de la réduction',
    conseil: 'Relis la question : on demande ce qui reste après avoir enlevé le pourcentage. Il manque une soustraction.',
  },
  [E('comparer')]: {
    titre: 'Deux proportions mal comparées',
    conseil: 'Pour comparer deux proportions, ramène-les au même total : écris-les toutes les deux en pourcentages.',
  },
  [E('origine')]: {
    titre: 'Des points alignés ne suffisent pas',
    conseil: 'Sur un graphique, il y a proportionnalité seulement si les points sont alignés ET si la droite passe par l\'origine du repère.',
  },
  [E('alignement')]: {
    titre: 'Les points ne sont pas tous alignés',
    conseil: 'Pose une règle (ou le bord d\'une feuille) sur le graphique : elle doit toucher tous les points, et aussi l\'origine.',
  },
  [E('regulier')]: {
    titre: 'Augmenter régulièrement ne suffit pas',
    conseil: 'Avec un abonnement ou des frais fixes, le prix augmente régulièrement sans être proportionnel : vérifie si le double coûte vraiment le double.',
  },
  [E('reconnaitre')]: {
    titre: 'Proportionnel ou pas ?',
    conseil: 'Pose-toi la question : si la première grandeur est multipliée par 2, la seconde est-elle forcément multipliée par 2 ?',
  },
  [E('une-colonne')]: {
    titre: 'Tu n\'as vérifié qu\'une seule colonne',
    conseil: 'Dans un tableau de proportionnalité, le multiplicateur doit être le même dans toutes les colonnes : calcule-le pour chacune.',
  },
  [E('duree')]: {
    titre: 'Les minutes ne sont pas des centièmes d\'heure',
    conseil: '1 h 30 min, ce n\'est pas 1,30 h : 30 min est la moitié d\'une heure, donc 1 h 30 min = 1,5 h.',
  },
  [E('etape')]: {
    titre: 'Tu t\'es arrêté en chemin',
    conseil: 'Tu as trouvé la valeur pour une seule unité : il reste à multiplier par la quantité demandée.',
  },
  [E('coordonnees')]: {
    titre: 'Abscisse et ordonnée sont inversées',
    conseil: 'L\'abscisse se lit sur l\'axe horizontal, l\'ordonnée sur l\'axe vertical : on avance d\'abord, on monte ensuite.',
  },
}

// ───────────────────────── Petits outils ─────────────────────────

/** Un prix : « 12 € », « 7,50 € ». */
const eur = (x: number) => {
  const v = arrondi(x, 2)
  return `${Number.isInteger(v) ? nb(v) : v.toFixed(2).replace('.', ',')} €`
}
/** Le nombre a-t-il au plus « d » décimales ? */
const propre = (x: number, d = 2) => egal(arrondi(x, d), x)
/** r est-il la bonne valeur multipliée ou divisée par 10, 100, 1 000… ? (signe d'une conversion ratée) */
const puissance10 = (r: number, v: number) => {
  if (r <= 0 || v <= 0 || egal(r, v)) return false
  const l = Math.log10(r / v)
  return Math.abs(l - Math.round(l)) < 1e-9
}
const tirage = <T,>(xs: T[], n: number) => melange(xs).slice(0, n)
const croissant = (xs: number[]) => [...xs].sort((a, b) => a - b)
const suite = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
const cellule = (v: number | string) => (typeof v === 'number' ? nb(v) : v)

/** Un tableau à deux lignes, le nom de chaque grandeur dans la première colonne. */
const tableau = (a: string, b: string, as: (number | string)[], bs: (number | string)[]): Figure => ({
  type: 'tableau',
  premiereColonneEnTete: true,
  lignes: [[a, ...as.map(cellule)], [b, ...bs.map(cellule)]],
})

/** Une question dont la réponse est un nombre, avec son unité. */
function nombre(gen: string, obj: string, consigne: string, v: number, unite: string, explication: string, piege?: (r: number) => string | undefined, plus: Partial<Question> = {}): Question {
  const valeur = arrondi(v)
  return {
    gen, obj, kind: 'nombre', consigne,
    unite: unite || undefined,
    attendu: unite === '€' ? eur(valeur) : `${nb(valeur)}${unite ? ` ${unite}` : ''}`,
    verifier: numerique(valeur, piege),
    explication,
    ...plus,
  }
}

// ───────────────────────── Objectif 3 : reconnaître une situation de proportionnalité ─────────────────────────

interface Situation { t: string; v: boolean; e: string; err?: string }
const S = (t: string, v: boolean, e: string, err?: string): Situation => ({ t, v, e, err })

const SITUATIONS: (() => Situation)[][] = [
  // Niveau 1 : les situations de tous les jours
  [
    () => S('À la boulangerie, toutes les baguettes sont au même prix. On s\'intéresse au nombre de baguettes achetées et au prix payé.', true, 'Pour 2, 3 ou 10 fois plus de baguettes, on paie 2, 3 ou 10 fois plus cher : prix payé = prix d\'une baguette × nombre de baguettes.'),
    () => S('On s\'intéresse à l\'âge d\'un enfant et à sa taille.', false, 'À 10 ans, on n\'est pas deux fois plus grand qu\'à 5 ans. La taille augmente avec l\'âge, mais elle n\'est pas multipliée par le même nombre que lui.'),
    () => S('Un vaisseau avance toujours à la même vitesse. On s\'intéresse à la durée du trajet et à la distance parcourue.', true, 'À vitesse constante, en 2 fois plus de temps, on va 2 fois plus loin : distance = vitesse × durée.'),
    () => S('On s\'intéresse à l\'âge d\'un chien et à sa masse.', false, 'Un chien de 8 ans n\'est pas deux fois plus lourd qu\'à 4 ans : une fois adulte, sa masse ne change presque plus alors que son âge augmente.'),
    () => S('Pour une pâte à crêpes, on s\'intéresse au nombre de personnes à table et à la quantité de farine à prévoir.', true, 'Pour 2 fois plus de personnes, il faut 2 fois plus de farine ; pour 3 fois plus de personnes, 3 fois plus de farine.'),
    () => S('On s\'intéresse au nombre de matchs joués par une équipe de foot et au nombre de buts qu\'elle a marqués.', false, 'Une équipe ne marque pas le même nombre de buts à chaque match : jouer 2 fois plus de matchs ne garantit pas 2 fois plus de buts.'),
    () => S('À la pompe, le prix du litre de carburant est fixe. On s\'intéresse au nombre de litres mis dans le réservoir et au prix payé.', true, 'Prix payé = prix d\'un litre × nombre de litres : on multiplie toujours par le même nombre.'),
    () => S('On s\'intéresse à l\'heure de la journée et à la température qu\'il fait dehors.', false, 'La température monte puis redescend au fil de la journée : elle n\'est pas multipliée par 2 quand l\'heure double.'),
    () => S('Dans un terrarium, on s\'intéresse au nombre d\'araignées et au nombre total de leurs pattes.', true, 'Chaque araignée a 8 pattes : nombre de pattes = 8 × nombre d\'araignées. Le coefficient de proportionnalité est 8.'),
    () => S('On s\'intéresse à l\'âge d\'une personne et à sa pointure.', false, 'La pointure n\'augmente plus à l\'âge adulte : à 40 ans, on ne chausse pas le double de ce qu\'on chaussait à 20 ans.'),
    () => S('Sur une piste de 400 m, on s\'intéresse au nombre de tours courus et à la distance parcourue.', true, 'Chaque tour mesure 400 m : distance = 400 × nombre de tours. Le coefficient de proportionnalité est 400.'),
  ],
  // Niveau 2 : il faut réfléchir à la façon dont la seconde grandeur est fabriquée
  [
    () => S('On s\'intéresse à la longueur du côté d\'un carré et à son périmètre.', true, 'Périmètre = 4 × côté : on multiplie toujours par 4, le coefficient de proportionnalité.'),
    () => S('On s\'intéresse à la longueur du côté d\'un carré et à son aire.', false, 'Un carré de côté 2 cm a une aire de 4 cm² ; un carré de côté 4 cm a une aire de 16 cm². Le côté a doublé, mais l\'aire a été multipliée par 4.'),
    () => {
      const a = choix([5, 8, 10]), b = choix([2, 3, 4])
      return S(`Un club de karting fait payer ${a} € d'inscription, puis ${b} € par tour de piste. On s'intéresse au nombre de tours et au prix payé.`, false, `1 tour coûte ${a + b} € et 2 tours coûtent ${a + 2 * b} € : le nombre de tours a doublé, pas le prix (le double serait ${2 * (a + b)} €). À cause de l'inscription, ce n'est pas proportionnel.`, E('regulier'))
    },
    () => {
      const p = choix([8, 10, 12])
      return S(`Un abonnement de films coûte ${p} € par mois, quel que soit le nombre de films regardés. On s'intéresse au nombre de films regardés dans le mois et au prix payé.`, false, `On paie ${p} € pour 1 film comme pour 20 films : le prix ne bouge pas quand le nombre de films est multiplié.`)
    },
    () => {
      const p = choix([3, 4, 5])
      return S(`Sans abonnement, chaque film loué coûte ${p} €. On s'intéresse au nombre de films loués et au prix payé.`, true, `Prix payé = ${p} × nombre de films : on multiplie toujours par ${p}.`)
    },
    () => S('Au sommet des nuages de Jupiter, une balance afficherait environ 2,5 fois ce qu\'elle affiche sur Terre. On s\'intéresse à ce que la balance affiche sur Terre et à ce qu\'elle afficherait sur Jupiter, pour un même objet.', true, 'On passe toujours de l\'un à l\'autre en multipliant par 2,5 : c\'est le coefficient de proportionnalité.'),
    () => S('Un robinet coule toujours avec le même débit dans une cuve vide. On s\'intéresse à la durée d\'ouverture du robinet et au volume d\'eau dans la cuve.', true, 'En 2 fois plus de temps, il coule 2 fois plus d\'eau : volume = débit × durée.'),
    () => {
      const v = choix([20, 30, 50])
      return S(`Une cuve contient déjà ${v} L d'eau. On ouvre un robinet qui coule toujours avec le même débit. On s'intéresse à la durée d'ouverture du robinet et au volume d'eau dans la cuve.`, false, `Au départ, avant d'ouvrir le robinet, il y a déjà ${v} L. Le volume augmente régulièrement, mais il n'est pas multiplié par 2 quand la durée double.`, E('regulier'))
    },
    () => {
      const n = choix([10, 15, 20])
      return S(`Tu lis exactement ${n} pages chaque soir. On s'intéresse au nombre de soirs et au nombre total de pages lues.`, true, `Nombre de pages = ${n} × nombre de soirs : on multiplie toujours par ${n}.`)
    },
    () => S('Dans un escalier, toutes les marches ont la même hauteur. On s\'intéresse au nombre de marches montées et à la hauteur gagnée.', true, 'Hauteur gagnée = hauteur d\'une marche × nombre de marches : 2 fois plus de marches, 2 fois plus haut.'),
    () => {
      const h = choix([16, 20, 24])
      return S(`On allume une bougie de ${h} cm, qui raccourcit de 2 cm par heure. On s'intéresse à la durée écoulée et à la hauteur de la bougie.`, false, `Au bout de 1 h, la bougie mesure ${h - 2} cm ; au bout de 2 h, ${h - 4} cm. Quand la durée augmente, la hauteur diminue : elle ne peut pas être multipliée par le même nombre que la durée.`)
    },
  ],
  // Niveau 3 : les pièges classiques
  [
    () => {
      const p = choix([2, 3]), lot = 5 * p - choix([1, 2, 3])
      return S(`Dans une boutique de jeux, une carte à collectionner coûte ${p} €, mais le lot de 5 cartes coûte ${lot} €. On s'intéresse au nombre de cartes achetées et au prix payé.`, false, `1 carte coûte ${p} €, mais 5 cartes coûtent ${lot} € et non 5 × ${p} = ${5 * p} €. Le prix n'est pas multiplié par 5 quand le nombre de cartes l'est.`)
    },
    () => {
      const p = choix([6, 8, 12]), f = choix([4, 5])
      return S(`Un site vend des figurines à ${p} € pièce et ajoute ${f} € de frais de livraison à chaque commande. On s'intéresse au nombre de figurines d'une commande et au prix total.`, false, `Pour 1 figurine : ${p + f} €. Pour 2 figurines : ${2 * p + f} €, et non le double (${2 * (p + f)} €). Les frais fixes empêchent la proportionnalité.`, E('regulier'))
    },
    () => S('On s\'intéresse au diamètre d\'un cercle et à sa longueur (son périmètre).', true, 'Longueur du cercle = π × diamètre : on multiplie toujours par le même nombre, π.'),
    () => {
      const d = choix([2, 3, 4])
      return S(`Tom a ${d} ans de plus que sa sœur. On s'intéresse à l'âge de la sœur et à l'âge de Tom, au fil des années.`, false, `Quand la sœur a ${d} ans, Tom en a ${2 * d} : le double. Quand elle a ${2 * d} ans, Tom en a ${3 * d} : ce n'est plus le double. L'écart reste le même, mais on ne multiplie pas toujours par le même nombre.`, E('additif'))
    },
    () => S('On s\'intéresse à la distance entre deux lieux sur une carte et à la distance réelle entre ces deux lieux.', true, 'C\'est le principe de l\'échelle : pour passer de la carte à la réalité, on multiplie toutes les distances par le même nombre.'),
    () => S('Pour repeindre la coque d\'un vaisseau, on s\'intéresse au nombre de peintres et au temps nécessaire.', false, 'Avec 2 fois plus de peintres, le travail prend moins de temps, pas 2 fois plus : quand l\'une des grandeurs augmente, l\'autre diminue.'),
    () => S('Pour un trajet de 300 km, on s\'intéresse à la vitesse moyenne du véhicule et à la durée du trajet.', false, 'À 50 km/h, le trajet dure 6 h ; à 100 km/h, il dure 3 h. La vitesse a doublé, mais la durée a été divisée par 2.'),
    () => {
      const a = choix([3, 4, 5])
      return S(`Un taxi fait payer ${a} € de prise en charge, puis 2 € par kilomètre. On s'intéresse à la distance parcourue et au prix de la course.`, false, `Pour 1 km : ${a + 2} €. Pour 2 km : ${a + 4} €, et non le double (${2 * (a + 2)} €). Le prix augmente régulièrement, mais il n'est pas proportionnel à la distance.`, E('regulier'))
    },
    () => S('On s\'intéresse à la longueur de l\'arête d\'un cube et à son volume.', false, 'Un cube d\'arête 1 cm a un volume de 1 cm³ ; un cube d\'arête 2 cm a un volume de 8 cm³. L\'arête a doublé, mais le volume a été multiplié par 8.'),
    () => S('Un jour donné, 1 euro s\'échange contre un nombre fixe de dollars. On s\'intéresse à une somme en euros et à sa valeur en dollars, ce jour-là.', true, 'On passe des euros aux dollars en multipliant toujours par le même nombre : le taux de change du jour.'),
    () => {
      const p = choix([2, 3, 4])
      return S(`Du ruban est vendu ${p} € le mètre, coupé à la longueur voulue. On s'intéresse à la longueur de ruban achetée et au prix payé.`, true, `Prix payé = ${p} × longueur en mètres, même pour 0,5 m ou 2,3 m : on multiplie toujours par ${p}.`)
    },
  ],
]

const situations: Generateur = (niv) => {
  const s = choix(SITUATIONS[Math.min(3, Math.max(1, niv)) - 1])()
  const bonne = s.v ? 'Oui' : 'Non'
  return {
    gen: 'situations', obj: O(3), kind: 'qcm',
    consigne: `${s.t} Ces deux grandeurs sont-elles proportionnelles ?`,
    choix: ['Oui', 'Non'],
    attendu: bonne,
    verifier: qcm(bonne, s.err ?? E('reconnaitre')),
    explication: s.e,
    indice: 'Imagine que la première grandeur double : la seconde double-t-elle forcément ?',
  }
}

interface Scenario {
  /** Coefficients possibles : au niveau 1, puis aux niveaux 2 et 3. */
  ks: [number[], number[]]
  /** De combien on s'écarte de la proportionnalité dans le cas « non ». */
  ecart: (k: number) => number[]
  fa: (a: number) => string
  fb: (b: number) => string
  un: string
  texte: (a1: string, b1: string, a2: string, b2: string) => string
}

const SCENARIOS: Scenario[] = [
  {
    ks: [[2, 3, 4], [1.5, 2.5, 3.5, 3]], ecart: () => [0.5, 1, 2],
    fa: (a) => `${a} kg`, fb: eur, un: 'Pour 1 kg',
    texte: (a1, b1, a2, b2) => `Au marché, ${a1} de clémentines coûtent ${b1} et ${a2} coûtent ${b2}. Ces prix sont-ils proportionnels aux masses achetées ?`,
  },
  {
    ks: [[10, 20], [8, 12, 20, 30]], ecart: (k) => [k / 2, k],
    fa: (a) => `${a} min`, fb: (b) => `${nb(b)} pièces d'or`, un: 'En 1 min',
    texte: (a1, b1, a2, b2) => `Dans un jeu vidéo, une partie de ${a1} rapporte ${b1} et une partie de ${a2} rapporte ${b2}. Ces gains sont-ils proportionnels aux durées des parties ?`,
  },
  {
    ks: [[50, 60, 100], [40, 60, 80, 90]], ecart: (k) => [k / 2, 10],
    fa: (a) => `${a} h`, fb: (b) => `${nb(b)} km`, un: 'En 1 h',
    texte: (a1, b1, a2, b2) => `Une navette parcourt ${b1} en ${a1}. Une autre parcourt ${b2} en ${a2}. Ces distances sont-elles proportionnelles aux durées ?`,
  },
  {
    ks: [[3, 4, 5], [2.5, 3.5, 4.5, 4]], ecart: () => [0.5, 1, 2],
    fa: (a) => `${a} paquets de cartes`, fb: eur, un: 'Pour 1 paquet',
    texte: (a1, b1, a2, b2) => `Dans une boutique de jeux, ${a1} coûtent ${b1} et ${a2} coûtent ${b2}. Ces prix sont-ils proportionnels aux nombres de paquets ?`,
  },
  {
    ks: [[50, 60], [60, 70, 80]], ecart: (k) => [k / 2, 20],
    fa: (a) => `${a} personnes`, fb: (b) => `${nb(b)} g de riz`, un: 'Pour 1 personne',
    texte: (a1, b1, a2, b2) => `Le cuisinier de la station prévoit ${b1} pour ${a1}, et ${b2} pour ${a2}. Ces quantités sont-elles proportionnelles aux nombres de personnes ?`,
  },
]

const deuxMesures: Generateur = (niv) => {
  const base = { gen: 'deux-mesures', obj: O(3), kind: 'qcm' as const, choix: ['Oui', 'Non'], indice: 'Compare les deux mesures : par combien la première grandeur est-elle multipliée ? Et la seconde ?' }
  const prop = pile()
  // Une fois sur cinq, dans le cas « non » : l'âge et la taille, l'exemple du programme.
  if (!prop && alea(1, 5) === 1) {
    const prenom = choix(['Yuki', 'Malo', 'Inès', 'Sacha'])
    const a1 = choix([4, 5, 6]), a2 = 2 * a1
    const h1 = 100 + 6 * (a1 - 4) + alea(0, 5), h2 = h1 + 6 * a1 - alea(0, 4)
    return {
      ...base,
      consigne: `${prenom} mesurait ${h1} cm à ${a1} ans et ${h2} cm à ${a2} ans. Ces tailles sont-elles proportionnelles aux âges ?`,
      attendu: 'Non',
      verifier: qcm('Non', E('reconnaitre')),
      explication: `L'âge a doublé (de ${a1} à ${a2} ans), mais la taille n'a pas doublé : 2 × ${h1} = ${2 * h1} cm, et non ${h2} cm. Ce n'est pas proportionnel.`,
    }
  }
  const s = choix(SCENARIOS)
  for (;;) {
    const k = choix(s.ks[niv <= 1 ? 0 : 1])
    const a1 = alea(2, 4)
    const m = niv <= 1 ? choix([2, 3]) : choix([2, 3, 4, 5, 10])
    const a2 = niv >= 3 ? choix(suite(a1 + 1, 9).filter((x) => x % a1 !== 0)) : m * a1
    const b1 = arrondi(k * a1), juste = arrondi(k * a2)
    const b2 = prop ? juste : arrondi(juste + (pile() ? -1 : 1) * choix(s.ecart(k)))
    if (b2 <= b1 || !propre(b2)) continue
    const [A1, B1, A2, B2] = [s.fa(a1), s.fb(b1), s.fa(a2), s.fb(b2)]
    const explication = niv >= 3
      ? `${s.un} : ${nb(b1)} ÷ ${a1} = ${nb(k)}. Avec ce même nombre, ${prop ? `${a2} × ${nb(k)} = ${nb(b2)} : cela correspond. Oui, c'est proportionnel.` : `on attendrait ${a2} × ${nb(k)} = ${nb(juste)}, et non ${nb(b2)}. Ce n'est pas proportionnel.`}`
      : `De ${A1} à ${A2}, on multiplie par ${m}. ${prop ? `Et de ${B1} à ${B2}, on multiplie aussi par ${m} : ${m} × ${nb(b1)} = ${nb(b2)}. Oui, c'est proportionnel.` : `Mais ${m} × ${nb(b1)} = ${nb(juste)}, et non ${nb(b2)} : de ${B1} à ${B2}, on ne multiplie pas par ${m}. Ce n'est pas proportionnel.`}`
    const bonne = prop ? 'Oui' : 'Non'
    return { ...base, consigne: s.texte(A1, B1, A2, B2), attendu: bonne, verifier: qcm(bonne, E('reconnaitre')), explication }
  }
}

// ───────────────────────── Objectifs 4 et 5 : les tableaux de proportionnalité ─────────────────────────

interface Contexte {
  a: string; b: string; ua: string; ub: string; un: string; intro: string
  /** Coefficients possibles aux niveaux 1, 2 et 3. */
  k: number[][]
  /** Pour fabriquer une colonne dont le coefficient n'est pas un nombre décimal (0 : jamais dans ce contexte). */
  pas: number
}

const CONTEXTES: Contexte[] = [
  { a: 'Masse de pommes (kg)', b: 'Prix (€)', ua: 'kg', ub: '€', un: 'kg', intro: 'Au marché, le prix des pommes est proportionnel à la masse achetée.', k: [[2, 3, 4], [1.5, 2.5, 3.5], [1.8, 2.4, 3.2]], pas: 1 },
  { a: 'Nombre de tickets', b: 'Prix (€)', ua: '', ub: '€', un: 'ticket', intro: 'À la fête foraine, tous les tickets de manège sont au même prix.', k: [[2, 3, 5], [1.5, 2.5, 4.5], [1.2, 2.4, 3.6]], pas: 1 },
  { a: 'Durée (h)', b: 'Distance (km)', ua: 'h', ub: 'km', un: 'h', intro: 'Un trimaran de course file à vitesse constante.', k: [[20, 30, 50], [15, 25, 45], [12.5, 35, 64]], pas: 10 },
  { a: 'Carburant (L)', b: 'Distance (km)', ua: 'L', ub: 'km', un: 'L', intro: 'Une navette consomme toujours la même quantité de carburant par kilomètre.', k: [[10, 20], [12, 15, 25], [7.5, 12.5, 16]], pas: 10 },
  { a: 'Nombre de personnes', b: 'Farine (g)', ua: '', ub: 'g', un: 'personne', intro: 'À la cantine de la station, la quantité de farine est proportionnelle au nombre de personnes.', k: [[50, 100], [40, 60, 75], [45, 65, 125]], pas: 20 },
  { a: 'Sur Terre (kg)', b: 'Sur Jupiter (kg)', ua: 'kg', ub: 'kg', un: 'kg', intro: 'Au sommet des nuages de Jupiter, une balance afficherait environ 2,5 fois ce qu\'elle affiche sur Terre.', k: [[], [2.5], [2.5]], pas: 0 },
  { a: 'Nombre de tours de piste', b: 'Distance (m)', ua: '', ub: 'm', un: 'tour', intro: 'Une coureuse enchaîne des tours de piste, tous de la même longueur.', k: [[200, 400], [250, 300, 350], [375, 425, 450]], pas: 0 },
  { a: 'Temps de jeu (min)', b: 'Pièces d\'or', ua: 'min', ub: '', un: 'min', intro: 'Dans ce jeu vidéo, ton héros gagne des pièces d\'or à un rythme constant.', k: [[5, 10, 20], [12, 15, 25], [16, 24, 35]], pas: 1 },
]

const contexteAuHasard = (niv: number) => choix(CONTEXTES.filter((c) => c.k[niv - 1].length > 0))

const completerTableau: Generateur = (niv, obj) => {
  const n = Math.min(3, Math.max(1, niv))
  let c = contexteAuHasard(n)
  const methode = n === 1 ? 'coef' : n === 2 ? choix(['mult', 'somme', 'division']) : choix(['unite', 'unite', 'retour'])
  if (methode === 'mult') c = choix(CONTEXTES.filter((x) => x.pas > 0))
  let as: (number | string)[], bs: (number | string)[], v: number, enHaut = false, explication: string
  let pieges: [number, string][] = []
  if (methode === 'coef') {
    const k = choix(c.k[0])
    const a = croissant(tirage(suite(2, 9), 3)), b = a.map((x) => x * k)
    const j = alea(0, 2), r = j === 0 ? 1 : 0
    v = b[j]
    as = a; bs = b.map((x, i) => (i === j ? '?' : x))
    explication = `On passe de la première ligne à la seconde en multipliant par ${nb(k)}, le coefficient de proportionnalité (${nb(b[r])} ÷ ${a[r]} = ${nb(k)}). Donc ${a[j]} × ${nb(k)} = ${nb(v)}.`
    pieges = [[b[r] + (a[j] - a[r]), E('additif')], [a[j] / k, E('coef-inverse')]]
  } else if (methode === 'mult') {
    const a1 = choix([3, 4, 6, 7]), b1 = c.pas * choix(suite(5, 15).filter((x) => x % a1 !== 0)), m = choix([2, 3, 4, 5, 10])
    v = m * b1
    as = [a1, m * a1]; bs = [b1, '?']
    explication = `Dans la première ligne, ${m * a1} = ${m} × ${a1}. Dans un tableau de proportionnalité, on fait la même chose dans la seconde ligne : ${m} × ${nb(b1)} = ${nb(v)}.`
    pieges = [[b1 + (m * a1 - a1), E('additif')], [b1 + m, E('additif')]]
  } else if (methode === 'somme') {
    const k = choix(c.k[1])
    const [a1, a2] = croissant(tirage(suite(2, 9), 2)), b1 = arrondi(k * a1), b2 = arrondi(k * a2)
    v = arrondi(b1 + b2)
    as = [a1, a2, a1 + a2]; bs = [b1, b2, '?']
    explication = `Dans la première ligne, ${a1 + a2} = ${a1} + ${a2}. Dans un tableau de proportionnalité, on peut additionner les colonnes : ${nb(b1)} + ${nb(b2)} = ${nb(v)}.`
    pieges = [[b2 + a1, E('additif')], [(a1 + a2) / k, E('coef-inverse')]]
  } else if (methode === 'division') {
    const k = choix(c.k[1])
    const d = choix([2, 3, 4, 5]), a2 = alea(2, 6), a1 = d * a2, b1 = arrondi(k * a1)
    v = arrondi(k * a2)
    as = [a1, a2]; bs = [b1, '?']
    explication = `Dans la première ligne, ${a2} = ${a1} ÷ ${d}. Dans un tableau de proportionnalité, on fait la même chose dans la seconde ligne : ${nb(b1)} ÷ ${d} = ${nb(v)}.`
    pieges = [[b1 - (a1 - a2), E('additif')], [b1 - d, E('additif')]]
  } else if (methode === 'unite') {
    const k = choix(c.k[2])
    const a1 = choix([2, 4, 5, 6, 8]), a2 = choix(suite(3, 12).filter((x) => x % a1 !== 0 && a1 % x !== 0)), b1 = arrondi(k * a1)
    v = arrondi(k * a2)
    as = [a1, a2]; bs = [b1, '?']
    explication = `On passe par l'unité. Pour 1 ${c.un} : ${nb(b1)} ÷ ${a1} = ${nb(k)}. Pour ${a2} : ${a2} × ${nb(k)} = ${nb(v)}.`
    pieges = [[b1 + (a2 - a1), E('additif')], [k, E('etape')], [a2 / k, E('coef-inverse')]]
  } else {
    const k = choix(c.k[1])
    const [a1, a2] = tirage(suite(2, 12), 2), b1 = arrondi(k * a1), b2 = arrondi(k * a2)
    v = a2; enHaut = true
    as = [a1, '?']; bs = [b1, b2]
    explication = `Le coefficient de proportionnalité est ${nb(b1)} ÷ ${a1} = ${nb(k)}. Pour revenir de la seconde ligne à la première, on divise par ce coefficient : ${nb(b2)} ÷ ${nb(k)} = ${a2}.`
    pieges = [[b2 * k, E('coef-inverse')], [a1 + (b2 - b1), E('additif')]]
  }
  return nombre(
    'completer-tableau', obj ?? O(5),
    `${c.intro} Quel nombre remplace le « ? » dans ce tableau de proportionnalité ?`,
    v, enHaut ? c.ua : c.ub, explication,
    (r) => pieges.find(([p]) => egal(r, arrondi(p)))?.[1],
    { figure: tableau(c.a, c.b, as, bs), indice: 'Cherche par quel nombre on multiplie pour passer d\'une ligne à l\'autre, ou d\'une colonne à l\'autre.' },
  )
}

const CONTEXTES_PETITS: { a: string; b: string; ks: number[]; as: number[] }[] = [
  { a: 'Prix affiché (€)', b: 'Prix soldé (€)', ks: [0.5, 0.6, 0.75, 0.8], as: [20, 40, 60, 80, 100, 120] },
  { a: 'Distance réelle (m)', b: 'Distance sur le plan (cm)', ks: [0.5, 0.2, 0.4, 0.1], as: [10, 20, 30, 50, 80] },
  { a: 'Pièces d\'or', b: 'Gemmes', ks: [0.25, 0.2, 0.1, 0.05], as: [20, 40, 60, 100, 200] },
  { a: 'Durée (min)', b: 'Distance (km)', ks: [0.25, 0.4, 0.5, 0.8], as: [10, 20, 30, 40, 60] },
]

const coefficient: Generateur = (niv) => {
  let a: string, b: string, k: number, as: number[]
  if (niv >= 3) {
    const c = choix(CONTEXTES_PETITS)
    a = c.a; b = c.b; k = choix(c.ks); as = croissant(tirage(c.as, 3))
  } else {
    const c = contexteAuHasard(niv <= 1 ? 1 : 2)
    a = c.a; b = c.b; k = choix(c.k[niv <= 1 ? 0 : 1]); as = croissant(tirage(suite(2, niv <= 1 ? 9 : 12), 3))
  }
  const bs = as.map((x) => arrondi(x * k))
  return nombre(
    'coefficient', O(4),
    'Voici un tableau de proportionnalité. Par quel nombre multiplie-t-on les nombres de la première ligne pour obtenir ceux de la seconde ?',
    k, '',
    `On divise un nombre de la seconde ligne par celui qui est au-dessus : ${nb(bs[0])} ÷ ${nb(as[0])} = ${nb(k)}. Vérification avec une autre colonne : ${nb(as[1])} × ${nb(k)} = ${nb(bs[1])}.${k < 1 ? ' Un coefficient plus petit que 1 donne des nombres plus petits.' : ''}`,
    (r) => (as.some((x, i) => egal(r, arrondi(x / bs[i]))) ? E('coef-inverse') : as.some((x, i) => egal(r, arrondi(bs[i] - x))) ? E('additif') : undefined),
    { figure: tableau(a, b, as, bs), indice: 'Ce nombre s\'appelle le coefficient de proportionnalité. Pour le trouver, divise un nombre du bas par le nombre du haut.' },
  )
}

// ───────────────────────── Objectif 4 : prix unitaire, vitesse moyenne, échelle ─────────────────────────

const AU_KILO = ['pommes', 'clémentines', 'tomates', 'cerises', 'noix', 'carottes']
const A_LA_PIECE = [
  { un: 'Un ticket de manège', des: 'tickets de manège', p: [2, 3, 4, 2.5, 3.5] },
  { un: 'Un paquet de cartes à collectionner', des: 'paquets de cartes à collectionner', p: [3, 4, 5, 4.5, 5.5] },
  { un: 'Une place de cinéma', des: 'places de cinéma', p: [6, 7, 8, 6.5, 7.5] },
  { un: 'Une balle de tennis', des: 'balles de tennis', p: [2, 3, 1.5, 2.5] },
  { un: 'Un sachet de billes', des: 'sachets de billes', p: [3, 4, 2.5, 3.5] },
]

const prix: Generateur = (niv) => {
  const fruit = choix(AU_KILO), art = choix(A_LA_PIECE)
  const indice = 'Combien coûte une seule unité (1 kg, 1 objet) ? C\'est le coefficient de proportionnalité.'
  if (niv <= 1) {
    const kilo = pile()
    const p = kilo ? choix([2, 3, 4, 1.5, 2.5, 3.5]) : choix(art.p), n = alea(2, kilo ? 6 : 8)
    return nombre(
      'prix', O(4),
      kilo ? `Les ${fruit} coûtent ${eur(p)} le kilogramme. Combien coûtent ${n} kg de ${fruit} ?` : `${art.un} coûte ${eur(p)}. Combien coûtent ${n} ${art.des} ?`,
      n * p, '€',
      `On multiplie le prix à l'unité par la quantité : ${n} × ${nb(p)} = ${nb(arrondi(n * p))}. Cela fait ${eur(n * p)}.`,
      (r) => (egal(r, n + p) ? E('additif') : undefined), { indice },
    )
  }
  if (niv === 2) {
    const kilo = pile()
    const p = kilo ? choix([2, 3, 1.5, 2.5, 3.5]) : choix(art.p)
    const [n1, n2] = tirage(suite(2, 9), 2), total = arrondi(n1 * p)
    return nombre(
      'prix', O(4),
      kilo ? `${n1} kg de ${fruit} coûtent ${eur(total)}. Au même tarif, combien coûtent ${n2} kg de ${fruit} ?` : `${n1} ${art.des} coûtent ${eur(total)}. Au même tarif, combien coûtent ${n2} ${art.des} ?`,
      n2 * p, '€',
      `On passe par l'unité. Prix à l'unité : ${nb(total)} ÷ ${n1} = ${nb(p)} €. Pour ${n2} : ${n2} × ${nb(p)} = ${nb(arrondi(n2 * p))}, soit ${eur(n2 * p)}.`,
      (r) => (egal(r, arrondi(total + n2 - n1)) ? E('additif') : egal(r, p) ? E('etape') : undefined), { indice },
    )
  }
  if (pile()) {
    const p = choix([2, 3, 4, 5, 6]), m = choix(suite(11, 49).filter((x) => x % 10 !== 0)) / 10
    return nombre(
      'prix', O(4),
      `Les ${fruit} coûtent ${eur(p)} le kilogramme. Combien coûtent ${nb(m)} kg de ${fruit} ?`,
      m * p, '€',
      `Le prix au kilogramme est le coefficient de proportionnalité, même pour une masse décimale : ${nb(m)} × ${p} = ${nb(arrondi(m * p))}. Cela fait ${eur(m * p)}.`,
      (r) => (egal(r, arrondi(m + p)) ? E('additif') : egal(r, arrondi(m / p)) ? E('coef-inverse') : undefined), { indice },
    )
  }
  const p = choix([2, 4, 5, 2.5, 1.5]), m = choix([0.5, 1.5, 2, 2.5, 3, 4, 6]), somme = arrondi(p * m)
  return nombre(
    'prix', O(4),
    `Les ${fruit} coûtent ${eur(p)} le kilogramme. Tu paies ${eur(somme)}. Quelle masse de ${fruit} as-tu achetée ?`,
    m, 'kg',
    `On cherche par combien multiplier ${nb(p)} pour obtenir ${nb(somme)} : ${nb(somme)} ÷ ${nb(p)} = ${nb(m)}. Tu as acheté ${nb(m)} kg.`,
    (r) => (egal(r, arrondi(somme * p)) ? E('coef-inverse') : undefined),
    { indice: 'Pour revenir du prix à la masse, on divise par le prix d\'un kilogramme.' },
  )
}

const MOBILES = [
  { qui: 'Un cycliste', il: 'il', v: [15, 18, 20, 24, 30], environ: false },
  { qui: 'Une coureuse de fond', il: 'elle', v: [8, 10, 12, 14] },
  { qui: 'Un drakkar viking', il: 'il', v: [8, 10, 12] },
  { qui: 'Un messager à cheval', il: 'il', v: [12, 14, 16, 18] },
  { qui: 'Un train', il: 'il', v: [120, 150, 160, 200, 300] },
  { qui: 'Un avion de ligne', il: 'il', v: [600, 700, 800, 900] },
  { qui: 'La Station spatiale internationale', il: 'elle', v: [28000], environ: true },
  { qui: 'Une légion romaine', il: 'elle', v: [4, 5] },
  { qui: 'Un rover lunaire', il: 'il', v: [6, 8, 10, 12] },
]

const vitesse: Generateur = (niv) => {
  const mo = choix(MOBILES), v = choix(mo.v)
  const debut = `${mo.qui} avance à ${mo.environ ? 'environ ' : ''}${nb(v)} km/h de moyenne.`
  const indice = 'La vitesse moyenne est la distance parcourue en 1 heure : c\'est le coefficient entre la durée et la distance.'
  if (niv <= 1) {
    const t = alea(2, 6)
    return nombre(
      'vitesse', O(4), `${debut} Quelle distance parcourt-${mo.il} en ${t} h ?`, v * t, 'km',
      `À ${nb(v)} km/h, on parcourt ${nb(v)} km en 1 h. En ${t} h : ${t} × ${nb(v)} = ${nb(v * t)} km.`,
      (r) => (egal(r, arrondi(v / t)) ? 'modele' : egal(r, v + t) ? E('additif') : undefined), { indice },
    )
  }
  if (niv === 2) {
    const forme = alea(1, 3)
    if (forme === 1) {
      const t = alea(2, 5), d = v * t
      return nombre(
        'vitesse', O(4), `${mo.qui} parcourt ${nb(d)} km en ${t} h. Quelle est sa vitesse moyenne ?`, v, 'km/h',
        `La vitesse moyenne est la distance parcourue en 1 h : ${nb(d)} ÷ ${t} = ${nb(v)} km/h.`,
        (r) => (egal(r, d * t) ? 'modele' : undefined), { indice },
      )
    }
    if (forme === 2) {
      const t = alea(2, 6), d = v * t
      return nombre(
        'vitesse', O(4), `${debut} Combien d'heures lui faut-il pour parcourir ${nb(d)} km ?`, t, 'h',
        `On cherche combien de fois ${nb(v)} km tiennent dans ${nb(d)} km : ${nb(d)} ÷ ${nb(v)} = ${t}. Il faut ${t} h. Vérification : ${t} × ${nb(v)} = ${nb(d)}.`,
        (r) => (egal(r, d * v) ? 'modele' : undefined), { indice },
      )
    }
    const t = choix([0.5, 1.5, 2.5, 3.5]), d = arrondi(v * t)
    return nombre(
      'vitesse', O(4), `${debut} Quelle distance parcourt-${mo.il} en ${nb(t)} h ?`, d, 'km',
      `Distance = vitesse moyenne × durée : ${nb(v)} × ${nb(t)} = ${nb(d)} km. (${nb(t)} h, c'est ${t < 1 ? 'une demi-heure' : `${Math.floor(t)} h et une demi-heure`}.)`,
      (r) => (egal(r, arrondi(v / t)) ? 'modele' : undefined), { indice },
    )
  }
  const forme = alea(1, 3)
  if (forme === 1) {
    const h = alea(1, 3), min = v % 4 === 0 ? choix([30, 15, 45]) : 30
    const t = h + min / 60, d = arrondi(v * t)
    const part = min === 30 ? 'la moitié d\'une heure' : min === 15 ? 'un quart d\'heure' : 'trois quarts d\'heure'
    return nombre(
      'vitesse', O(4), `${debut} Quelle distance parcourt-${mo.il} en ${h} h ${min} min ?`, d, 'km',
      `${min} min, c'est ${part} : ${h} h ${min} min = ${nb(t)} h. Distance : ${nb(v)} × ${nb(t)} = ${nb(d)} km.`,
      (r) => (egal(r, arrondi(v * (h + min / 100))) ? E('duree') : undefined),
      { indice: 'Écris d\'abord la durée en heures, avec un nombre décimal : 30 min, c\'est 0,5 h.' },
    )
  }
  if (forme === 2) {
    const t = choix([0.5, 1.5, 2.5, 3.5, 4.5]), d = arrondi(v * t), h = Math.floor(t)
    return nombre(
      'vitesse', O(4), `${debut} Combien de temps lui faut-il pour parcourir ${nb(d)} km ? Réponds en heures, par un nombre décimal.`, t, 'h',
      `Durée = distance ÷ vitesse moyenne : ${nb(d)} ÷ ${nb(v)} = ${nb(t)} h, c'est-à-dire ${h > 0 ? `${h} h ` : ''}30 min.`,
      (r) => (egal(r, h + 0.3) ? E('duree') : egal(r, arrondi(d * v)) ? 'modele' : undefined), { indice },
    )
  }
  const h = alea(1, 2), t = h + 0.5, d = arrondi(v * t)
  return nombre(
    'vitesse', O(4), `${mo.qui} parcourt ${nb(d)} km en ${h} h 30 min. Quelle est sa vitesse moyenne ?`, v, 'km/h',
    `${h} h 30 min = ${nb(t)} h. La vitesse moyenne est la distance parcourue en 1 h : ${nb(d)} ÷ ${nb(t)} = ${nb(v)} km/h. Autre méthode : ${h} h 30 min, c'est ${2 * h + 1} demi-heures. En une demi-heure : ${nb(d)} ÷ ${2 * h + 1} = ${nb(v / 2)} km ; en 1 h, le double : ${nb(v)} km.`,
    (r) => (egal(r, arrondi(d * t)) ? 'modele' : undefined),
    { indice: 'Écris d\'abord la durée en heures, avec un nombre décimal : 30 min, c\'est 0,5 h.' },
  )
}

const ech = (n: number) => frac(1, nb(n))
const PIECES = ['La salle de commandement', 'Le hangar à navettes', 'Le couloir central', 'La serre', 'Le réfectoire', 'Le terrain de sport']
const LIEUX = ['le port et le phare', 'le village viking et le fjord', 'les deux châteaux forts', 'le camp de base et le refuge', 'les deux stades', 'la base et le cratère']
const VILLES = ['les deux ports', 'les deux aéroports', 'les deux volcans', 'les deux grands lacs']
const lieux = (echelleCarte: number) => choix(echelleCarte >= 200000 ? VILLES : LIEUX)

const echelle: Generateur = (niv) => {
  if (niv <= 1) {
    const e = choix([{ E: 100, m: 1 }, { E: 200, m: 2 }, { E: 500, m: 5 }, { E: 1000, m: 10 }, { E: 50, m: 0.5 }])
    const n = alea(2, 12), v = arrondi(n * e.m)
    return nombre(
      'echelle', O(4),
      `Sur un plan à l'échelle ${ech(e.E)}, 1 cm représente ${nb(e.E)} cm en réalité, c'est-à-dire ${nb(e.m)} m. ${choix(PIECES)} mesure ${n} cm sur le plan. Quelle est sa longueur réelle, en mètres ?`,
      v, 'm',
      `1 cm sur le plan représente ${nb(e.m)} m en réalité, donc ${n} cm représentent ${n} × ${nb(e.m)} = ${nb(v)} m.`,
      (r) => (egal(r, n * e.E) || puissance10(r, v) ? E('conversion') : egal(r, arrondi(n / e.m)) ? E('coef-inverse') : undefined),
      { indice: 'Chaque centimètre du plan représente la même longueur réelle.' },
    )
  }
  if (niv === 2) {
    if (pile()) {
      const e = choix([{ E: 25000, pas: 2 }, { E: 50000, pas: 1 }, { E: 100000, pas: 1 }, { E: 200000, pas: 1 }, { E: 1000000, pas: 1 }])
      const n = e.pas * alea(2, 7), cm = n * e.E, v = arrondi(cm / 100000)
      return nombre(
        'echelle', O(4),
        `Sur une carte à l'échelle ${ech(e.E)}, ${lieux(e.E)} sont séparés de ${n} cm. Quelle est la distance réelle, en kilomètres ?`,
        v, 'km',
        `Distance réelle : ${n} × ${nb(e.E)} = ${nb(cm)} cm. Comme 1 km = 100 000 cm, cela fait ${nb(cm)} ÷ 100 000 = ${nb(v)} km.`,
        (r) => (egal(r, cm) || puissance10(r, v) ? E('conversion') : undefined),
        { indice: 'Calcule d\'abord la distance réelle en centimètres, puis convertis : 1 km = 100 000 cm.' },
      )
    }
    const E2 = choix([50, 200, 250, 500]), n = alea(2, 12), cm = n * E2, v = arrondi(cm / 100)
    return nombre(
      'echelle', O(4),
      `Sur le plan d'une station à l'échelle ${ech(E2)}, ${choix(PIECES).toLowerCase()} mesure ${n} cm. Quelle est sa longueur réelle, en mètres ?`,
      v, 'm',
      `Longueur réelle : ${n} × ${nb(E2)} = ${nb(cm)} cm. Comme 1 m = 100 cm, cela fait ${nb(v)} m.`,
      (r) => (egal(r, cm) || puissance10(r, v) ? E('conversion') : undefined),
      { indice: 'Calcule d\'abord la longueur réelle en centimètres, puis convertis : 1 m = 100 cm.' },
    )
  }
  const forme = alea(1, 3)
  if (forme === 1) {
    const e = choix([{ E: 25000, ds: [1, 2, 3, 5] }, { E: 50000, ds: [2, 3, 4, 6, 7] }, { E: 100000, ds: [4, 7, 12, 18, 25] }, { E: 200000, ds: [10, 14, 20, 30, 50] }, { E: 1000000, ds: [50, 80, 120, 250, 400] }])
    const d = choix(e.ds), cm = d * 100000, v = arrondi(cm / e.E)
    return nombre(
      'echelle', O(4),
      `En réalité, ${lieux(e.E)} sont distants de ${nb(d)} km. Sur une carte à l'échelle ${ech(e.E)}, quelle distance les sépare, en centimètres ?`,
      v, 'cm',
      `On convertit d'abord : ${nb(d)} km = ${nb(cm)} cm. Sur la carte, tout est ${nb(e.E)} fois plus petit : ${nb(cm)} ÷ ${nb(e.E)} = ${nb(v)} cm.`,
      (r) => (puissance10(r, v) ? E('conversion') : egal(r, arrondi((d * e.E) / 100000)) ? E('coef-inverse') : undefined),
      { indice: 'Convertis d\'abord la distance réelle en centimètres, puis divise par le nombre de l\'échelle.' },
    )
  }
  if (forme === 2) {
    const E2 = choix([20, 25, 50, 100, 200]), v = E2 === 25 ? 4 * alea(3, 15) : E2 === 20 ? 5 * alea(2, 12) : 2 * alea(5, 30)
    const longueur = arrondi((v * E2) / 100)
    return nombre(
      'echelle', O(4),
      `Un vaisseau mesure ${nb(longueur)} m de long. On en construit une maquette à l'échelle ${ech(E2)}. Quelle est la longueur de la maquette, en centimètres ?`,
      v, 'cm',
      `On convertit d'abord : ${nb(longueur)} m = ${nb(longueur * 100)} cm. La maquette est ${E2} fois plus petite : ${nb(longueur * 100)} ÷ ${E2} = ${nb(v)} cm.`,
      (r) => (puissance10(r, v) || egal(r, arrondi(longueur / E2)) ? E('conversion') : egal(r, arrondi(longueur * E2)) ? E('coef-inverse') : undefined),
      { indice: 'Convertis d\'abord la longueur réelle en centimètres, puis divise par le nombre de l\'échelle.' },
    )
  }
  const carte = pile()
  const q = carte ? choix([0.25, 0.5, 1, 2, 5, 10, 20]) : choix([0.5, 2, 5, 10, 20])
  const v = q * (carte ? 100000 : 100)
  return nombre(
    'echelle', O(4),
    `Sur ${carte ? 'une carte' : 'un plan'}, 1 cm représente ${nb(q)} ${carte ? 'km' : 'm'} en réalité. L'échelle s'écrit ${frac(1, '?')}. Quel nombre remplace le « ? » ?`,
    v, '',
    `Une échelle compare deux longueurs écrites dans la même unité. ${nb(q)} ${carte ? 'km' : 'm'} = ${nb(v)} cm, donc 1 cm représente ${nb(v)} cm : l'échelle est ${ech(v)}.`,
    (r) => (puissance10(r, v) || egal(r, q) ? E('conversion') : undefined),
    { indice: `Convertis la longueur réelle en centimètres : ${carte ? '1 km = 100 000 cm' : '1 m = 100 cm'}.` },
  )
}

// ───────────────────────── Objectif 1 : utiliser des proportions, des pourcentages ─────────────────────────

const PARTS: Record<number, [number, number, string]> = { 50: [1, 2, 'la moitié'], 25: [1, 4, 'le quart'], 75: [3, 4, 'les trois quarts'], 10: [1, 10, 'le dixième'], 20: [1, 5, 'le cinquième'] }
const GROUPES = [
  (p: number, t: number) => `${p} cadets sur ${t} ont réussi le test du simulateur.`,
  (p: number, t: number) => `Au tir à l'arc, tu as touché la cible ${p} fois sur ${t}.`,
  (p: number, t: number) => `Dans ton équipe, ${p} joueurs sur ${t} sont gauchers.`,
  (p: number, t: number) => `Sur ${t} vaisseaux du hangar, ${p} sont prêts à décoller.`,
  (p: number, t: number) => `Sur ${t} tirs au but, le gardien en a arrêté ${p}.`,
]
const piegePourcent = (prop: number) => (r: number) => (egal(r, arrondi(prop)) ? E('decimal') : undefined)

const proportion: Generateur = (niv) => {
  const base = { gen: 'proportion', obj: O(1) }
  if (niv <= 1) {
    const forme = alea(1, 3)
    if (forme === 1) {
      const t = choix([4, 5, 8, 10]), p = alea(2, t - 1), [sn, sd] = irreductible(p, t)
      return {
        ...base, kind: 'fraction',
        consigne: `${choix(GROUPES)(p, t)} Écris cette proportion sous la forme d'une fraction.`,
        attendu: frac(p, t), solution: `${p}/${t}`,
        verifier: fraction(p, t, { piege: ([n, d]) => (n * p === d * t || n * (t - p) === d * p ? E('part-tout') : undefined) }),
        explication: `« ${p} sur ${t} » s'écrit ${frac(p, t)} : la partie en haut, le total en bas.${sn !== p ? ` On peut simplifier : ${frac(p, t)} = ${frac(sn, sd)}.` : ''}`,
        indice: 'La partie se place au numérateur, le total au dénominateur.',
      }
    }
    if (forme === 2) {
      const [n, d] = choix([[1, 2], [1, 4], [3, 4], [1, 10], [1, 5], [3, 10], [2, 5], [7, 10], [4, 5]]), pct = (100 * n) / d
      return nombre(
        'proportion', O(1), `Quel pourcentage correspond à la proportion ${frac(n, d)} ?`, pct, '%',
        `Un pourcentage est une proportion écrite sur 100. On multiplie le numérateur et le dénominateur par ${100 / d} : ${frac(n, d)} = ${frac(pct, 100)}, soit ${pct} %.`,
        (r) => piegePourcent(n / d)(r) ?? E('fraction-pourcent'),
        { indice: 'Cherche la fraction égale dont le dénominateur est 100.' },
      )
    }
    const pct = choix([50, 25, 75, 10, 20]), [n, d, mot] = PARTS[pct]
    const phrase = choix([`${pct} % des habitants de la station sont des enfants.`, `Ton équipe a gagné ${pct} % de ses matchs.`, `${pct} % de la serre est plantée de tomates.`, `Tu as terminé ${pct} % du jeu.`])
    return {
      ...base, kind: 'qcm',
      consigne: `${phrase} Quelle part cela représente-t-il ?`,
      choix: melange([mot, ...tirage(Object.values(PARTS).map((x) => x[2]).filter((m) => m !== mot), 3)]),
      attendu: mot,
      verifier: qcm(mot, E('fraction-pourcent')),
      explication: `${pct} % = ${frac(pct, 100)} = ${frac(n, d)} : c'est ${mot}.`,
    }
  }
  if (niv === 2) {
    const forme = alea(1, 4)
    if (forme === 1) {
      const t = choix([5, 10, 20, 25, 50]), p = alea(2, t - 1), pct = (100 * p) / t
      return nombre(
        'proportion', O(1), `${choix(GROUPES)(p, t)} Quel pourcentage cela représente-t-il ?`, pct, '%',
        `« ${p} sur ${t} », c'est la proportion ${frac(p, t)}. On la ramène sur 100 en multipliant par ${100 / t} en haut et en bas : ${frac(p, t)} = ${frac(pct, 100)}, soit ${pct} %.`,
        piegePourcent(p / t), { indice: 'Écris la proportion sous forme de fraction, puis cherche la fraction égale de dénominateur 100.' },
      )
    }
    if (forme === 2) {
      const pct = alea(1, 19) * 5 + choix([0, 0, 2, 3, -4])
      return nombre(
        'proportion', O(1), `Écris la proportion ${pct} % sous la forme d'un nombre décimal.`, pct / 100, '',
        `${pct} % = ${frac(pct, 100)} = ${nb(pct / 100)}. Diviser par 100 décale les chiffres de deux rangs vers la droite.`,
        (r) => (puissance10(r, pct / 100) ? E('sur-100') : undefined),
      )
    }
    if (forme === 3) {
      const pct = alea(1, 19) * 5 + choix([0, 0, 2, 3, -4])
      return nombre(
        'proportion', O(1), `À quel pourcentage correspond la proportion ${nb(pct / 100)} ?`, pct, '%',
        `${nb(pct / 100)} = ${frac(pct, 100)} : c'est ${pct} %. On multiplie le nombre décimal par 100.`,
        (r) => (puissance10(r, pct) ? E('sur-100') : undefined),
      )
    }
    const pct = alea(1, 19) * 5, [sn, sd] = irreductible(pct, 100)
    return {
      ...base, kind: 'fraction',
      consigne: `${pct} % des cadets de l'Académie parlent trois langues. Écris cette proportion sous la forme d'une fraction.`,
      attendu: `${frac(pct, 100)}${sn !== pct ? ` = ${frac(sn, sd)}` : ''}`, solution: `${pct}/100`,
      verifier: fraction(pct, 100, { piege: ([n, d]) => (n * pct === d * 100 ? E('part-tout') : d !== 0 && n === pct && d !== 100 ? E('sur-100') : undefined) }),
      explication: `${pct} % veut dire « ${pct} sur 100 » : ${frac(pct, 100)}.${sn !== pct ? ` En simplifiant : ${frac(sn, sd)}.` : ''}`,
      indice: 'Pour cent veut dire « sur 100 ».',
    }
  }
  const forme = alea(1, 3)
  if (forme === 1) {
    const [n, d] = choix([[1, 8], [3, 8], [5, 8], [7, 8], [1, 40], [3, 40], [7, 20], [9, 25], [3, 20], [11, 50], [13, 20]]), pct = arrondi((100 * n) / d)
    return nombre(
      'proportion', O(1), `Quel pourcentage correspond à la proportion ${frac(n, d)} ?`, pct, '%',
      `On calcule le quotient : ${n} ÷ ${d} = ${nb(n / d)}. Pour l'écrire en pourcentage, on multiplie par 100 : ${nb(n / d)} × 100 = ${nb(pct)}, soit ${nb(pct)} %.`,
      piegePourcent(n / d), { indice: 'Effectue la division du numérateur par le dénominateur, puis écris le résultat sur 100.' },
    )
  }
  if (forme === 2) {
    const pct = alea(6, 94)
    const [phrase, question] = choix([
      [`${pct} % des cadets de l'Académie sont des filles.`, 'Quel est le pourcentage de garçons ?'],
      [`Pendant le match, ton équipe a eu le ballon ${pct} % du temps.`, 'Quel est le pourcentage de possession de l\'équipe adverse ?'],
      [`La batterie du rover est chargée à ${pct} %.`, 'Quel pourcentage reste-t-il à charger ?'],
      [`${pct} % de la surface de cette planète est couverte d'océans.`, 'Quel pourcentage de la surface est émergé ?'],
    ])
    return nombre(
      'proportion', O(1), `${phrase} ${question}`, 100 - pct, '%',
      `Le tout représente 100 %. Il reste donc 100 − ${pct} = ${100 - pct} %.`,
      undefined, { indice: 'Les deux parties réunies forment le tout : 100 %.' },
    )
  }
  for (;;) {
    const [t1, t2] = tirage([4, 5, 10, 20, 25, 50], 2), p1 = alea(1, t1 - 1), p2 = alea(1, t2 - 1)
    const c1 = (100 * p1) / t1, c2 = (100 * p2) / t2
    if (c1 === c2 || Math.abs(c1 - c2) > 30) continue
    const [A, B] = choix([['Aya', 'Noé'], ['Inès', 'Malo'], ['Zoé', 'Sacha']])
    const jeu = choix(['Aux tirs au but', 'Aux lancers francs', 'Au tir à l\'arc'])
    const bonne = c1 > c2 ? A : B
    const surprise = (c1 > c2 && p1 < p2) || (c2 > c1 && p2 < p1)
    return {
      ...base, kind: 'qcm',
      consigne: `${jeu}, ${A} a réussi ${p1} essai${p1 > 1 ? 's' : ''} sur ${t1} et ${B} ${p2} essai${p2 > 1 ? 's' : ''} sur ${t2}. Qui a la meilleure proportion de réussite ?`,
      choix: [A, B],
      attendu: bonne,
      verifier: qcm(bonne, E('comparer')),
      explication: `${A} : ${frac(p1, t1)} = ${frac(c1, 100)}, soit ${c1} %. ${B} : ${frac(p2, t2)} = ${frac(c2, 100)}, soit ${c2} %. ${bonne} a la meilleure proportion.${surprise ? ` Pourtant, ${bonne === A ? B : A} a réussi plus d'essais : ce qui compte, c'est la part de réussite, pas le nombre.` : ''}`,
      indice: 'Écris les deux proportions en pourcentages pour pouvoir les comparer.',
    }
  }
}

// ───────────────────────── Objectif 2 : calculer, appliquer des proportions, des pourcentages ─────────────────────────

const EFFECTIFS = [
  (p: number, t: number) => `Sur les ${t} cadets d'une promotion, ${p} ont choisi l'option pilotage.`,
  (p: number, t: number) => `Cette saison, une équipe a gagné ${p} de ses ${t} matchs.`,
  (p: number, t: number) => `Dans un sac de ${t} billes, ${p} sont rouges.`,
  (p: number, t: number) => `Sur ${t} tirs, le gardien en a arrêté ${p}.`,
  (p: number, t: number) => `Sur les ${t} quêtes d'un jeu vidéo, tu en as terminé ${p}.`,
]

const exprimerPourcentage: Generateur = (niv) => {
  const indice = 'Divise la partie par le total, puis écris le résultat sur 100.'
  const piege = (p: number, t: number) => (r: number) =>
    egal(r, arrondi(p / t)) ? E('decimal') : egal(r, arrondi((100 * t) / p)) || (t > p && egal(r, arrondi((100 * p) / (t - p)))) ? E('part-tout') : egal(r, p) ? E('sur-100') : undefined
  if (niv <= 2) {
    const t = choix(niv <= 1 ? [10, 20, 25, 50, 200] : [30, 40, 60, 80, 120, 150, 16, 24])
    const pct = choix(suite(1, 19).map((x) => 5 * x).filter((x) => Number.isInteger((t * x) / 100) && (t * x) / 100 !== x && (t * x) / 100 >= 2))
    const p = (t * pct) / 100
    return nombre(
      'exprimer-pourcentage', O(2), `${choix(EFFECTIFS)(p, t)} Quel pourcentage cela représente-t-il ?`, pct, '%',
      niv <= 1
        ? `La proportion est ${frac(p, t)}. On la ramène sur 100 : ${frac(p, t)} = ${frac(pct, 100)}, soit ${pct} %. (Ou bien : ${p} ÷ ${t} = ${nb(p / t)}.)`
        : `On divise la partie par le total : ${p} ÷ ${t} = ${nb(p / t)}. Or ${nb(p / t)} = ${frac(pct, 100)} : cela fait ${pct} %.`,
      piege(p, t), { indice },
    )
  }
  const forme = alea(1, 3)
  if (forme === 1) {
    const t = choix([20, 25, 30, 40]), pct = choix(suite(2, 8).map((x) => 10 * x).filter((x) => x !== 50 && Number.isInteger((t * x) / 100))), f = (t * pct) / 100, g = t - f
    return nombre(
      'exprimer-pourcentage', O(2), `Dans un groupe de cadets, il y a ${g} garçons et ${f} filles. Quel est le pourcentage de filles dans ce groupe ?`, pct, '%',
      `Le total d'abord : ${g} + ${f} = ${t} cadets. Puis ${f} ÷ ${t} = ${nb(f / t)} = ${frac(pct, 100)} : il y a ${pct} % de filles.`,
      piege(f, t), { indice: 'Attention, le total n\'est pas donné : calcule-le d\'abord.' },
    )
  }
  if (forme === 2) {
    const [t, voix] = choix<[number, number[]]>([[24, [6, 12, 3, 3]], [40, [16, 10, 8, 6]], [32, [8, 16, 4, 4]], [20, [9, 5, 4, 2]], [80, [28, 24, 18, 10]]])
    const noms = ['Aya', 'Noé', 'Inès', 'Malo'], i = alea(0, 3), pct = arrondi((100 * voix[i]) / t)
    return nombre(
      'exprimer-pourcentage', O(2),
      `À l'élection des délégués, ${t} élèves ont voté : ${noms.map((n, j) => `${n} a obtenu ${voix[j]} voix`).join(', ')}. Quel est le pourcentage de voix ${/^[AEIOUÉÈ]/.test(noms[i]) ? 'd\'' : 'de '}${noms[i]} ?`,
      pct, '%',
      `${voix[i]} voix sur ${t} : ${voix[i]} ÷ ${t} = ${nb(voix[i] / t)}. Pour l'écrire en pourcentage, on multiplie par 100 : ${nb(pct)} %.`,
      piege(voix[i], t), { indice },
    )
  }
  const t = choix([8, 16, 40, 80]), p = choix(suite(2, t - 1).filter((x) => !Number.isInteger((100 * x) / t) && propre((100 * x) / t, 1)))
  const pct = arrondi((100 * p) / t)
  return nombre(
    'exprimer-pourcentage', O(2), `${choix(EFFECTIFS)(p, t)} Quel pourcentage cela représente-t-il ?`, pct, '%',
    `On divise la partie par le total : ${p} ÷ ${t} = ${nb(p / t)}. Pour l'écrire en pourcentage, on multiplie par 100 : ${nb(pct)} %. Un pourcentage n'est pas toujours un nombre entier.`,
    piege(p, t), { indice },
  )
}

const ARTICLES = ['Un jeu vidéo', 'Un maillot de foot', 'Un casque audio', 'Un jeu de société', 'Une maquette de fusée', 'Une paire de crampons']

const pourcentageDe: Generateur = (niv) => {
  const piege = (pct: number, q: number, plus?: (r: number) => string | undefined) => (r: number) =>
    plus?.(r) ?? (egal(r, arrondi(q / pct)) ? E('pourcent-divise') : egal(r, pct * q) ? E('sur-100') : undefined)
  const indice = 'Prendre t % d\'une quantité, c\'est la multiplier par t et diviser par 100.'
  if (niv <= 1) {
    const pct = choix([10, 50, 25, 20]), forme = alea(0, 3)
    // Un article de la boutique coûte entre 20 € et 120 € ; les autres quantités peuvent être plus grandes.
    const q = forme === 1 ? (pct === 25 ? 20 : 10) * alea(2, pct === 25 ? 6 : 12) : pct === 10 ? 10 * alea(2, 50) : pct === 50 ? 2 * alea(5, 100) : pct === 25 ? 4 * alea(2, 50) : 10 * alea(2, 30)
    const v = (pct * q) / 100
    const calcul = pct === 10 ? `10 %, c'est le dixième : ${q} ÷ 10 = ${nb(v)}.` : pct === 50 ? `50 %, c'est la moitié : ${q} ÷ 2 = ${nb(v)}.` : pct === 25 ? `25 %, c'est le quart : ${q} ÷ 4 = ${nb(v)}.` : `${frac(20, 100)} × ${q} = 0,2 × ${q} = ${nb(v)}. (20 %, c'est aussi le cinquième : ${q} ÷ 5 = ${nb(v)}.)`
    const [consigne, unite] = ([
      [`Calcule ${pct} % de ${eur(q)}.`, '€'],
      [`${choix(ARTICLES)} coûte ${eur(q)}. La boutique offre une réduction de ${pct} %. Quel est le montant de la réduction ?`, '€'],
      [`Un trajet fait ${q} km. La navette en a déjà parcouru ${pct} %. Combien de kilomètres a-t-elle parcourus ?`, 'km'],
      [`Un réservoir contient ${q} L de carburant. On en utilise ${pct} %. Combien de litres utilise-t-on ?`, 'L'],
    ] as [string, string][])[forme]
    return nombre('pourcentage-de', O(2), consigne, v, unite, calcul, piege(pct, q), { indice })
  }
  if (niv === 2) {
    const forme = alea(0, 4)
    // Une réduction de boutique reste plausible : au plus 60 %, sur un article de 40 € à 120 €.
    const pct = choix(forme === 2 ? [5, 15, 30, 35, 40, 45, 60] : [5, 15, 30, 35, 40, 45, 60, 70, 75, 80, 90]), q = 20 * alea(2, forme === 2 ? 6 : 20), v = (pct * q) / 100
    const [consigne, unite] = ([
      [`Calcule ${pct} % de ${eur(q)}.`, '€'],
      [`Sur ${q} cadets, ${pct} % font partie du club de foot. Combien de cadets cela fait-il ?`, 'cadets'],
      [`${choix(ARTICLES)} coûte ${eur(q)}. La boutique offre une réduction de ${pct} %. Quel est le montant de la réduction ?`, '€'],
      [`Un trajet fait ${q} km. La navette en a déjà parcouru ${pct} %. Combien de kilomètres a-t-elle parcourus ?`, 'km'],
      [`Un stade compte ${nb(q * 100)} places. ${pct} % des places sont occupées. Combien de places sont occupées ?`, 'places'],
    ] as [string, string][])[forme]
    const grand = unite === 'places', qq = grand ? q * 100 : q, vv = grand ? v * 100 : v
    return nombre(
      'pourcentage-de', O(2), consigne, vv, unite,
      `${pct} % de ${nb(qq)}, c'est ${frac(pct, 100)} × ${nb(qq)} = ${nb(pct / 100)} × ${nb(qq)} = ${nb(vv)}. (Astuce : 10 % font ${nb(qq / 10)}${pct % 10 === 0 ? `, donc ${pct} % font ${pct / 10} × ${nb(qq / 10)}` : `, et 5 % en font la moitié`}.)`,
      piege(pct, qq), { indice },
    )
  }
  const forme = alea(1, 3)
  if (forme === 1) {
    const pct = choix([10, 15, 20, 25, 30, 40, 50, 60]), q = 20 * alea(2, 6), red = (pct * q) / 100, v = q - red
    return nombre(
      'pourcentage-de', O(2), `${choix(ARTICLES)} coûte ${eur(q)}. Pendant les soldes, la boutique offre ${pct} % de réduction. Combien le paies-tu ?`, v, '€',
      `Montant de la réduction : ${frac(pct, 100)} × ${q} = ${nb(red)} €. Prix à payer : ${q} − ${nb(red)} = ${nb(v)} €.`,
      piege(pct, q, (r) => (egal(r, red) ? E('reduction') : egal(r, q - pct) ? E('pourcent-unite') : undefined)),
      { indice: 'Deux étapes : calcule d\'abord le montant de la réduction, puis enlève-le du prix.' },
    )
  }
  if (forme === 2) {
    const pct = choix([5, 15, 20, 30, 35, 45]), q = 20 * alea(3, 15), part = (pct * q) / 100, v = q - part
    return nombre(
      'pourcentage-de', O(2), `L'Académie compte ${q} cadets. ${pct} % d'entre eux sont partis en mission. Combien de cadets sont restés à la base ?`, v, 'cadets',
      `Cadets en mission : ${frac(pct, 100)} × ${q} = ${nb(part)}. Cadets restés à la base : ${q} − ${nb(part)} = ${nb(v)}.`,
      piege(pct, q, (r) => (egal(r, part) ? E('reduction') : egal(r, q - pct) ? E('pourcent-unite') : undefined)),
      { indice: 'Deux étapes : combien sont partis ? Puis combien restent ?' },
    )
  }
  const pct = choix([3, 8, 12, 15, 35, 45]), q = choix([18, 24, 36, 42, 56, 64, 72]), v = arrondi((pct * q) / 100)
  return nombre(
    'pourcentage-de', O(2), `Une roche de ${q} kg rapportée par une sonde contient ${pct} % de fer. Quelle masse de fer contient-elle ?`, v, 'kg',
    `${frac(pct, 100)} × ${q} = ${nb(pct / 100)} × ${q} = ${nb(v)} kg. Le résultat n'est pas toujours un nombre entier.`,
    piege(pct, q), { indice },
  )
}

// ───────────────────────── Objectifs 5, 6 et 7 : tableaux et graphiques ─────────────────────────

const LIGNES_NEUTRES: [string, string][] = [
  ['Durée de location (h)', 'Prix (€)'], ['Nombre de photos', 'Prix (€)'], ['Temps (min)', 'Distance (km)'], ['Nombre de parties', 'Points'],
  ['Masse (kg)', 'Prix (€)'], ['Niveau du jeu', 'Pièces d\'or'], ['Volume d\'eau (L)', 'Hauteur d\'eau (cm)'], ['Nombre de pas', 'Distance (m)'],
]

const LIGNES_CONTINUES = ['Durée de location (h)', 'Temps (min)', 'Masse (kg)', 'Volume d\'eau (L)']

type GenreTableau = 'prop' | 'additif' | 'affine' | 'presque' | 'carre'

function tableAuHasard(niv: number): { as: number[]; bs: number[]; genre: GenreTableau; k: number; d: number } {
  const genre: GenreTableau = pile() ? 'prop' : niv <= 1 ? choix(['additif', 'presque']) : niv === 2 ? choix(['additif', 'affine', 'presque']) : choix(['affine', 'presque', 'carre'])
  for (let essai = 0; essai < 2000; essai++) {
    let as: number[], bs: number[], k = 0, d = 0
    if (niv <= 1) {
      as = croissant(tirage(suite(2, 9), 3))
      k = choix([2, 3, 4, 5])
    } else if (niv === 2) {
      as = croissant(tirage(suite(2, 12), 4))
      k = choix(genre === 'presque' ? [1.5, 2.5, 3, 4, 6] : [1.5, 2.5, 3.5, 0.5, 6, 7, 8, 12])
    } else {
      const decimaux = pile()
      as = croissant(tirage(decimaux ? [0.5, 1.5, 2, 2.5, 3, 4, 5, 6, 8] : [4, 8, 10, 12, 16, 20, 24, 30, 40], 4))
      k = choix(decimaux ? [2, 3, 4, 6, 1.2] : [0.25, 0.75, 1.25, 0.4, 0.6, 1.2, 2.4])
    }
    if (genre === 'prop') bs = as.map((a) => arrondi(a * k))
    else if (genre === 'additif') { d = alea(2, niv <= 1 ? 6 : 12); bs = as.map((a) => a + d) }
    else if (genre === 'affine') {
      const debut = choix(niv === 2 ? [1, 2] : [2, 4, 5]), pas = choix(niv === 2 ? [1, 2] : [2, 3, 5])
      const m = choix(niv === 2 ? [2, 3, 4, 5] : [1.5, 2, 3]), p = choix(niv === 2 ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 5])
      as = [0, 1, 2, 3].map((i) => debut + i * pas)
      bs = as.map((a) => arrondi(m * a + p))
    } else if (genre === 'presque') {
      bs = as.map((a) => arrondi(a * k))
      const j = alea(1, as.length - 1)
      bs[j] = arrondi(bs[j] + choix(niv >= 3 ? [-1, 1, 0.5, -0.5] : [-1, 1, 2]))
    } else { as = choix([[2, 3, 4, 5], [2, 3, 5, 6], [2, 4, 5, 10]]); bs = as.map((a) => a * a) }
    const x = bs[0] / as[0]
    if (!propre(x, niv <= 2 ? 1 : 2) || (niv <= 1 && !Number.isInteger(2 * x)) || egal(x, 1) || bs.some((b) => b <= 0 || !propre(b))) continue
    const proportionnel = as.every((a, i) => egal(arrondi(a * x), bs[i]))
    if (proportionnel !== (genre === 'prop')) continue
    return { as, bs, genre, k: arrondi(x), d }
  }
  return genre === 'prop' ? { as: [2, 3, 5], bs: [6, 9, 15], genre, k: 3, d: 0 } : { as: [2, 3, 5], bs: [6, 9, 16], genre: 'presque', k: 3, d: 0 }
}

const tableauProportionnel: Generateur = (niv) => {
  const { as, bs, genre, k, d } = tableAuHasard(niv)
  const entiers = [...as, ...bs].every((x) => Number.isInteger(x))
  const [a, b] = choix(LIGNES_NEUTRES.filter((l) => entiers || LIGNES_CONTINUES.includes(l[0])))
  const y = arrondi(bs[0] - as[0])
  const oui = `Oui : on multiplie toujours par ${nb(k)}`
  const ajoute = y >= 0 ? `Oui : on ajoute toujours ${nb(y)}` : `Oui : on soustrait toujours ${nb(-y)}`
  const non = 'Non : on ne multiplie pas toujours par le même nombre'
  const bonne = genre === 'prop' ? oui : non
  let explication: string
  if (genre === 'prop')
    explication = `On calcule dans chaque colonne : ${as.map((x, i) => `${nb(bs[i])} ÷ ${nb(x)} = ${nb(k)}`).join(' ; ')}. On multiplie toujours par ${nb(k)} : c'est un tableau de proportionnalité, de coefficient ${nb(k)}.`
  else {
    const j = as.findIndex((x, i) => !egal(arrondi(x * k), bs[i]))
    explication = `Dans la première colonne, on multiplie par ${nb(k)} (${nb(as[0])} × ${nb(k)} = ${nb(bs[0])}). Mais ${nb(as[j])} × ${nb(k)} = ${nb(arrondi(as[j] * k))}, et non ${nb(bs[j])}. On ne multiplie pas toujours par le même nombre : ce n'est pas un tableau de proportionnalité.`
    if (genre === 'additif') explication += ` On ajoute bien ${d} à chaque fois, mais ajouter le même nombre ne donne pas une situation de proportionnalité.`
    if (genre === 'affine') explication += ' La seconde ligne augmente régulièrement, mais cela ne suffit pas.'
  }
  const erreurs = genre === 'prop' ? { [ajoute]: E('additif') } : { [oui]: E('une-colonne'), [ajoute]: genre === 'affine' ? E('regulier') : E('additif') }
  return {
    gen: 'tableau-proportionnel', obj: O(6), kind: 'qcm',
    consigne: 'Ce tableau est-il un tableau de proportionnalité ?',
    figure: tableau(a, b, as, bs),
    choix: [oui, ajoute, non],
    attendu: bonne,
    verifier: qcm(bonne, 'calcul', erreurs),
    explication,
    indice: 'Dans chaque colonne, divise le nombre du bas par le nombre du haut : trouves-tu toujours le même résultat ?',
  }
}

type GenreGraphe = 'prop' | 'decale' | 'brise'
interface Graphe { figure: Figure; genre: GenreGraphe; pts: Pt[]; k: number; ordonneeOrigine: number; intrus: Pt; attendus: number[] }

const AXES_CONTINUS: [string, string][] = [['masse (kg)', 'prix (€)'], ['durée (h)', 'distance (km)'], ['volume (L)', 'masse (kg)'], ['durée (min)', 'volume d\'eau (L)']]
const AXES_DISCRETS: [string, string][] = [['nombre de tickets', 'prix (€)'], ['nombre de paquets', 'nombre de cartes'], ['nombre de tours', 'distance (km)'], ['nombre de matchs', 'nombre de buts'], ['nombre de niveaux', 'pièces d\'or']]

/**
 * Un graphique au hasard : points alignés avec l'origine (« prop »), alignés mais pas avec l'origine (« decale »),
 * ou non alignés (« brise »). « nuage » : points isolés, sans ligne. « unIntrus » : un seul point s'écarte d'une droite passant par l'origine.
 */
function graphe(niv: number, nuage: boolean, genre: GenreGraphe, unIntrus = false): Graphe {
  const [nomX, nomY] = choix(nuage ? AXES_DISCRETS : AXES_CONTINUS)
  // Les pas des deux axes et la pente (en carreaux) : on écarte le coefficient 1 (trop particulier) et les coefficients minuscules.
  let sx = 1, sy = 1, m = 1
  do {
    sx = niv <= 1 ? 1 : choix([1, 2, 5]); sy = niv <= 1 ? choix([1, 2]) : choix([1, 2, 5, 10])
    m = unIntrus ? choix([1, 2]) : niv <= 1 ? choix([1, 2]) : niv === 2 ? choix([1, 2, 0.5, 1.5]) : choix([0.5, 1, 1.5, 2])
  } while (egal(m * sy, sx) || (m * sy) / sx < 0.25)
  const idx = m === 1.5 ? [2, 4, 6] : m === 0.5 ? [2, 4, 6, 8] : niv >= 3 ? choix([[1, 2, 3, 5, 6], [1, 2, 4, 5, 6], [2, 3, 4, 6]]) : [1, 2, 3, 4, 5]
  const decalage = niv <= 1 ? choix([2, 3]) : niv === 2 ? choix([1, 2]) : 1
  const p = genre === 'decale' || (genre === 'brise' && !unIntrus && niv >= 2 && pile()) ? decalage : 0
  const droite = idx.map((i) => m * i + p)
  const g = [...droite]
  let j = 0
  if (genre === 'brise') {
    j = alea(1, idx.length - 1)
    g[j] += niv >= 3 ? choix([-1, 1]) : niv === 2 ? choix([-1, 1, 2]) : choix([-1, 2, 3])
    if (niv <= 1) { const autre = j === 1 ? 3 : 1; g[autre] += j === 1 ? -1 : 2 }
  }
  const nx = Math.max(...idx) + 1, ny = Math.max(...g, 5) + 1
  const pts: Pt[] = idx.map((i, n) => [i * sx, g[n] * sy])
  const dernier = pts[pts.length - 1]
  const lignes = nuage ? undefined : [{ pts: genre === 'brise' ? [[0, p * sy] as Pt, ...pts] : [[0, p * sy] as Pt, dernier] }]
  return {
    figure: { type: 'repere', x: [0, nx * sx, sx], y: [0, ny * sy, sy], nomX, nomY, points: pts.map((pt) => ({ p: pt })), lignes },
    genre, pts, k: arrondi((m * sy) / sx), ordonneeOrigine: p * sy, intrus: pts[j], attendus: droite.map((v) => v * sy),
  }
}

const CHOIX_GRAPHE = {
  prop: 'Oui : les points sont alignés avec l\'origine du repère',
  decale: 'Non : les points sont alignés, mais pas avec l\'origine',
  brise: 'Non : les points ne sont pas alignés',
}

function questionGraphe(gen: string, obj: string, niv: number, nuage: boolean): Question {
  const genre = choix<GenreGraphe>(['prop', 'prop', 'decale', 'brise'])
  const g = graphe(niv, nuage, genre)
  const pt = (q: Pt) => `(${nb(q[0])} ; ${nb(q[1])})`
  let explication: string
  if (genre === 'prop')
    explication = `Les points sont alignés et la droite qui passe par ces points passe aussi par l'origine (0 ; 0) : c'est une situation de proportionnalité. On passe toujours de l'abscisse à l'ordonnée en multipliant par ${nb(g.k)} : ${nb(g.pts[0][0])} × ${nb(g.k)} = ${nb(g.pts[0][1])}, ${nb(g.pts[1][0])} × ${nb(g.k)} = ${nb(g.pts[1][1])}…`
  else if (genre === 'decale') {
    const a = g.pts.find((q) => g.pts.some((r) => egal(r[0], 2 * q[0])))!, b = g.pts.find((r) => egal(r[0], 2 * a[0]))!
    explication = `Les points sont alignés, mais la droite qui passe par ces points coupe l'axe vertical en (0 ; ${nb(g.ordonneeOrigine)}), pas à l'origine. Ce n'est pas une situation de proportionnalité : quand l'abscisse double (de ${nb(a[0])} à ${nb(b[0])}), l'ordonnée ne double pas (de ${nb(a[1])} à ${nb(b[1])}).`
  } else explication = `Les points ne sont pas tous sur une même droite : par exemple, le point ${pt(g.intrus)} s'écarte de la ligne ${niv <= 1 ? 'que forment la plupart des autres' : 'des autres'}. Ce n'est pas une situation de proportionnalité.`
  const erreurs = genre === 'decale' ? { [CHOIX_GRAPHE.prop]: E('origine') } : genre === 'brise' ? { [CHOIX_GRAPHE.prop]: E('alignement'), [CHOIX_GRAPHE.decale]: E('alignement') } : {}
  return {
    gen, obj, kind: 'qcm',
    consigne: nuage ? 'Ce nuage de points est-il associé à une situation de proportionnalité ?' : 'Ce graphique représente-t-il une situation de proportionnalité ?',
    figure: g.figure,
    choix: [CHOIX_GRAPHE.prop, CHOIX_GRAPHE.decale, CHOIX_GRAPHE.brise],
    attendu: CHOIX_GRAPHE[genre],
    verifier: qcm(CHOIX_GRAPHE[genre], 'lecture', erreurs),
    explication,
    indice: 'Pose une règle (ou le bord d\'une feuille) sur l\'écran : passe-t-elle par tous les points ? Et par l\'origine ?',
  }
}

const graphique: Generateur = (niv) => questionGraphe('graphique', O(6), niv, false)

const nuage: Generateur = (niv) => {
  if (niv < 3 || pile()) return questionGraphe('nuage', O(7), niv, true)
  const g = graphe(3, true, 'brise', true)
  const [x, y] = g.intrus, j = g.pts.indexOf(g.intrus)
  return {
    gen: 'nuage', obj: O(7), kind: 'point',
    consigne: 'Dans ce nuage de points, tous les points sauf un sont alignés avec l\'origine du repère. Clique sur l\'intrus, celui qui empêche la proportionnalité.',
    figure: g.figure,
    attendu: `(${nb(x)} ; ${nb(y)})`, solution: `${x};${y}`,
    verifier: (rep) => {
      const r = lireCouple(rep)
      if (r && egal(r[0], x) && egal(r[1], y)) return { ok: true }
      return { ok: false, err: r && g.pts.some((q) => egal(q[0], r[0]) && egal(q[1], r[1])) ? E('alignement') : 'lecture' }
    },
    explication: `Pour les autres points, on passe de l'abscisse à l'ordonnée en multipliant par ${nb(g.k)}. Pour l'abscisse ${nb(x)}, on attendrait donc ${nb(x)} × ${nb(g.k)} = ${nb(g.attendus[j])}, et non ${nb(y)} : ce point n'est pas aligné avec les autres et l'origine.`,
    indice: 'Pose une règle qui passe par l\'origine et par le plus de points possible : un seul point reste à l\'écart.',
  }
}

interface ContexteGraphe {
  nomX: string; nomY: string; ux: string; uy: string; continu: boolean
  /** [pas des abscisses, pas des ordonnées, nombre de pas verticaux par pas horizontal] : coefficient = m × sy ÷ sx. */
  grilles: [number, number, number][]
  phrase: (k: number) => string
  point: (x: number) => string
  /** La grandeur lue en ordonnée, pour une abscisse donnée : « le prix de 4 kg d'oranges ». */
  valeur: (x: number) => string
  pointInverse: (y: number) => string
  situation: string
  qy: (x: number) => string
  qx: (y: number) => string
}

const CONTEXTES_GRAPHE: ContexteGraphe[] = [
  {
    nomX: 'nombre de tickets', nomY: 'prix (€)', ux: 'tickets', uy: '€', continu: false,
    grilles: [[1, 1, 2], [1, 1, 3], [1, 2, 1], [1, 2, 2], [1, 5, 1], [2, 5, 1], [2, 3, 1]],
    phrase: (k) => `Un ticket de manège coûte ${eur(k)}.`,
    point: (x) => `le prix de ${x} tickets`, pointInverse: (y) => `un achat de ${eur(y)}`, valeur: (x) => `le prix de ${nb(x)} tickets`,
    situation: '', qy: () => '', qx: () => '',
  },
  {
    nomX: 'masse (kg)', nomY: 'prix (€)', ux: 'kg', uy: '€', continu: true,
    grilles: [[1, 1, 2], [1, 1, 3], [1, 2, 1], [2, 5, 1], [2, 3, 1], [2, 1, 3]],
    phrase: (k) => `Les oranges coûtent ${eur(k)} le kilogramme.`,
    point: (x) => `le prix de ${x} kg d'oranges`, pointInverse: (y) => `un achat de ${eur(y)} d'oranges`, valeur: (x) => `le prix de ${nb(x)} kg d'oranges`,
    situation: 'le prix des oranges en fonction de la masse achetée',
    qy: (x) => `combien coûtent ${nb(x)} kg d'oranges`, qx: (y) => `quelle masse d'oranges obtient-on pour ${eur(y)}`,
  },
  {
    nomX: 'durée (h)', nomY: 'distance (km)', ux: 'h', uy: 'km', continu: true,
    grilles: [[1, 10, 1], [1, 10, 2], [1, 20, 1], [1, 25, 1], [1, 5, 3], [1, 10, 3], [1, 15, 1]],
    phrase: (k) => `Un cycliste roule à ${nb(k)} km/h de moyenne.`,
    point: (x) => `la distance parcourue en ${x} h`, pointInverse: (y) => `un trajet de ${nb(y)} km`, valeur: (x) => `la distance parcourue par le cycliste en ${nb(x)} h`,
    situation: 'la distance parcourue par un cycliste en fonction de la durée du trajet',
    qy: (x) => `quelle distance le cycliste parcourt-il en ${nb(x)} h`, qx: (y) => `combien d'heures faut-il au cycliste pour parcourir ${nb(y)} km`,
  },
  {
    nomX: 'sur Terre (kg)', nomY: 'sur Jupiter (kg)', ux: 'kg', uy: 'kg', continu: true,
    grilles: [[2, 5, 1], [4, 10, 1]],
    phrase: () => 'Au sommet des nuages de Jupiter, une balance afficherait environ 2,5 fois ce qu\'elle affiche sur Terre.',
    point: (x) => `un objet pour lequel la balance affiche ${x} kg sur Terre`, pointInverse: (y) => `un objet pour lequel la balance afficherait ${nb(y)} kg sur Jupiter`,
    valeur: (x) => `ce qu'afficherait la balance sur Jupiter pour un objet qui affiche ${nb(x)} kg sur Terre`,
    situation: 'ce qu\'une balance afficherait sur Jupiter en fonction de ce qu\'elle affiche sur Terre',
    qy: (x) => `qu'afficherait la balance sur Jupiter pour un objet qui affiche ${nb(x)} kg sur Terre`, qx: (y) => `qu'affiche la balance sur Terre pour un objet qui afficherait ${nb(y)} kg sur Jupiter`,
  },
  {
    nomX: 'durée (min)', nomY: 'volume d\'eau (L)', ux: 'min', uy: 'L', continu: true,
    grilles: [[1, 5, 1], [1, 10, 1], [1, 5, 2], [2, 5, 3], [1, 4, 1], [1, 2, 3]],
    phrase: (k) => `Un robinet remplit une cuve vide : il verse ${nb(k)} L d'eau par minute.`,
    point: (x) => `le volume d'eau dans la cuve au bout de ${x} min`, pointInverse: (y) => `le moment où la cuve contient ${nb(y)} L`, valeur: (x) => `le volume d'eau dans la cuve au bout de ${nb(x)} min`,
    situation: 'le volume d\'eau dans une cuve en fonction de la durée de remplissage',
    qy: (x) => `quel volume d'eau la cuve contient-elle au bout de ${nb(x)} min`, qx: (y) => `au bout de combien de minutes la cuve contient-elle ${nb(y)} L`,
  },
]

/** Le repère d'une situation de proportionnalité : nx pas en abscisse, la droite monte de m pas verticaux par pas horizontal. */
function grilleAuHasard(c: ContexteGraphe) {
  const [sx, sy, m] = choix(c.grilles)
  const nx = m >= 3 ? 4 : m === 2 ? 6 : choix([6, 8])
  const repere = { type: 'repere' as const, x: [0, nx * sx, sx] as [number, number, number], y: [0, m * nx * sy, sy] as [number, number, number], nomX: c.nomX, nomY: c.nomY }
  return { sx, sy, m, nx, k: arrondi((m * sy) / sx), repere, pt: (i: number): Pt => [i * sx, i * m * sy] }
}

const placerPoint: Generateur = (niv) => {
  const c = choix(CONTEXTES_GRAPHE), g = grilleAuHasard(c)
  const i = alea(2, g.nx), [x, y] = g.pt(i)
  const autres = melange(suite(1, g.nx).filter((n) => n !== i)).slice(0, niv <= 1 ? 2 : niv === 2 ? 1 : 0)
  const inverse = niv >= 3 && pile()
  return {
    gen: 'placer-point', obj: O(5), kind: 'point',
    consigne: `${c.phrase(g.k)} Sur le graphique, place le point qui représente ${inverse ? c.pointInverse(y) : c.point(x)}.`,
    figure: { ...g.repere, points: autres.map((n) => ({ p: g.pt(n) })) },
    attendu: `(${nb(x)} ; ${nb(y)})`, solution: `${x};${y}`,
    verifier: (rep) => {
      const r = lireCouple(rep)
      if (r && egal(r[0], x) && egal(r[1], y)) return { ok: true }
      if (r && egal(r[0], y) && egal(r[1], x)) return { ok: false, err: E('coordonnees') }
      return { ok: false, err: r && (egal(r[0], x) || egal(r[1], y)) ? 'calcul' : 'lecture' }
    },
    explication: `${inverse ? `On cherche l'abscisse : ${nb(y)} ÷ ${nb(g.k)} = ${nb(x)}.` : `On calcule l'ordonnée : ${nb(x)} × ${nb(g.k)} = ${nb(y)}.`} Le point a pour abscisse ${nb(x)} (axe horizontal) et pour ordonnée ${nb(y)} (axe vertical) : c'est le point (${nb(x)} ; ${nb(y)}). Comme tous les points de cette situation de proportionnalité, il est aligné avec l'origine.`,
    indice: niv <= 1 ? 'Calcule la valeur demandée, puis repère-la sur les deux axes. Les points déjà placés peuvent t\'aider : ils sont alignés avec l\'origine.' : 'Calcule d\'abord la valeur qui manque, puis repère l\'abscisse sur l\'axe horizontal et l\'ordonnée sur l\'axe vertical.',
  }
}

const lireGraphique: Generateur = (niv) => {
  const c = choix(CONTEXTES_GRAPHE.filter((x) => x.continu)), g = grilleAuHasard(c)
  const figure: Figure = { ...g.repere, lignes: [{ pts: [[0, 0], g.pt(g.nx)] }] }
  const debut = `Ce graphique représente ${c.situation}.`
  const i = alea(2, g.nx - 1), [x, y] = g.pt(i)
  if (niv <= 1)
    return nombre(
      'lire-graphique', O(5), `${debut} D'après le graphique, ${c.qy(x)} ?`, y, c.uy,
      `On part de ${nb(x)} sur l'axe horizontal, on monte jusqu'à la droite, puis on lit l'ordonnée sur l'axe vertical : ${nb(y)}.`,
      () => 'lecture', { figure, indice: 'Pars de l\'axe horizontal, monte jusqu\'à la droite, puis va lire sur l\'axe vertical.' },
    )
  if (niv === 2)
    return nombre(
      'lire-graphique', O(5), `${debut} D'après le graphique, ${c.qx(y)} ?`, x, c.ux,
      `On part de ${nb(y)} sur l'axe vertical, on va jusqu'à la droite, puis on descend lire l'abscisse sur l'axe horizontal : ${nb(x)}.`,
      () => 'lecture', { figure, indice: 'Pars de l\'axe vertical, va jusqu\'à la droite, puis descends lire sur l\'axe horizontal.' },
    )
  const [x1, y1] = g.pt(1), loin = g.sx * choix(suite(g.nx + 2, 3 * g.nx)), v = arrondi(loin * g.k)
  return nombre(
    'lire-graphique', O(5), `${debut} Le graphique s'arrête trop tôt : sers-toi d'un point de la droite pour calculer ${c.valeur(loin)}.`,
    v, c.uy,
    `La droite passe par le point (${nb(x1)} ; ${nb(y1)}) : le coefficient de proportionnalité est ${nb(y1)} ÷ ${nb(x1)} = ${nb(g.k)}. Donc pour ${nb(loin)} : ${nb(loin)} × ${nb(g.k)} = ${nb(v)}.`,
    (r) => (egal(r, arrondi(loin / g.k)) ? E('coef-inverse') : undefined),
    { figure, indice: 'Lis les coordonnées d\'un point de la droite, puis trouve le coefficient de proportionnalité.' },
  )
}

// ───────────────────────── Automatismes du chapitre ─────────────────────────

const autoRecette: Generateur = (niv) => {
  const [de, qs] = choix<[string, number[]]>([['de farine', [200, 240, 300]], ['de riz', [240, 300, 360]], ['de sucre', [60, 80, 120]], ['de beurre', [100, 120, 140]], ['de pâtes', [320, 400, 480]]])
  const q = choix(qs), n = choix(niv <= 1 ? [2, 8] : niv === 2 ? [6, 12, 16, 20, 1] : [3, 5, 7, 10, 14])
  const v = (q / 4) * n
  const explication =
    n === 2 ? `2 personnes, c'est la moitié de 4 : ${q} ÷ 2 = ${v} g.`
    : n === 8 ? `8 personnes, c'est le double de 4 : 2 × ${q} = ${v} g.`
    : n === 6 ? `6 = 4 + 2. Pour 2 personnes, il faut la moitié : ${q / 2} g. Donc ${q} + ${q / 2} = ${v} g.`
    : n === 1 ? `1 personne, c'est le quart de 4 : ${q} ÷ 4 = ${v} g.`
    : n % 4 === 0 ? `${n} = ${n / 4} × 4, donc il faut ${n / 4} fois plus : ${n / 4} × ${q} = ${nb(v)} g.`
    : `On revient à l'unité. Pour 1 personne : ${q} ÷ 4 = ${q / 4} g. Pour ${n} personnes : ${n} × ${q / 4} = ${nb(v)} g.`
  return nombre(
    'auto-recette', O('a1'), `Une recette pour 4 personnes demande ${q} g ${de}. Quelle quantité faut-il pour ${n} personne${n > 1 ? 's' : ''} ?`, v, 'g', explication,
    (r) => (egal(r, q + n - 4) ? E('additif') : undefined),
  )
}

const autoPrix: Generateur = (niv) => {
  const de = choix(['de tomates', 'de courgettes', 'de pommes', 'de poires', 'de raisin', 'de carottes'])
  const [p, m] = niv <= 1 ? [alea(2, 6), alea(2, 9)]
    : niv === 2 ? (pile() ? [choix([1.5, 2.5, 3.5, 4.5]), alea(2, 6)] : [alea(2, 6), choix([0.5, 1.5, 2.5])])
    : [choix([2, 3, 4]), choix(suite(11, 59).filter((x) => x % 10 !== 0)) / 10]
  const v = arrondi(p * m)
  return nombre(
    'auto-prix', O('a2'), `1 kg ${de} coûte ${eur(p)}. Combien coûtent ${nb(m)} kg ?`, v, '€',
    `On multiplie le prix d'un kilogramme par la masse : ${nb(m)} × ${nb(p)} = ${nb(v)}. Cela fait ${eur(v)}.`,
    (r) => (egal(r, arrondi(p + m)) ? E('additif') : undefined),
  )
}

const autoPourcent: Generateur = (niv) => {
  if (niv <= 1) {
    const pct = choix([50, 10, 25])
    const n = pct === 50 ? 2 * alea(5, 100) : pct === 10 ? 10 * alea(2, 40) : 4 * alea(3, 50)
    const d = 100 / pct
    return nombre(
      'auto-pourcent', O('a3'), `Combien font ${pct} % de ${n} ?`, n / d, '',
      `${pct} %, c'est ${PARTS[pct][2]} : ${n} ÷ ${d} = ${n / d}.`,
      (r) => (egal(r, arrondi(n / pct)) && pct !== 10 ? E('pourcent-divise') : E('fraction-pourcent')),
    )
  }
  if (niv === 2) {
    const t = choix([20, 24, 40, 60, 80, 200])
    const pct = choix([50, 25, 75, 10, 20].filter((x) => Number.isInteger((t * x) / 100))), p = (t * pct) / 100
    const [n, d, mot] = PARTS[pct]
    return nombre(
      'auto-pourcent', O('a3'), `${p} voix sur ${t} : quel pourcentage des voix cela représente-t-il ?`, pct, '%',
      `${p} sur ${t}, c'est ${mot} : ${frac(p, t)} = ${frac(n, d)}, soit ${pct} %.`,
      (r) => (egal(r, p / t) ? E('decimal') : E('fraction-pourcent')),
    )
  }
  if (pile()) {
    const t = choix([16, 24, 40, 80]), p = t / 8
    return nombre(
      'auto-pourcent', O('a3'), `${p} voix sur ${t} : quel pourcentage des voix cela représente-t-il ?`, 12.5, '%',
      `${p} sur ${t}, c'est un huitième : la moitié d'un quart. Un quart vaut 25 %, donc un huitième vaut 12,5 %.`,
      (r) => (egal(r, 0.125) ? E('decimal') : E('fraction-pourcent')),
    )
  }
  const pct = choix([75, 20]), n = pct === 75 ? 4 * alea(3, 30) : 5 * alea(3, 40), v = (pct * n) / 100
  return nombre(
    'auto-pourcent', O('a3'), `Combien font ${pct} % de ${n} ?`, v, '',
    pct === 75 ? `75 %, c'est les trois quarts. Un quart de ${n} : ${n} ÷ 4 = ${n / 4}. Trois quarts : 3 × ${n / 4} = ${v}.` : `20 %, c'est le cinquième : ${n} ÷ 5 = ${v}.`,
    (r) => (pct === 75 && egal(r, n / 4) ? E('etape') : E('fraction-pourcent')),
  )
}

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  situations, 'deux-mesures': deuxMesures, 'completer-tableau': completerTableau, coefficient, prix, vitesse, echelle,
  proportion, 'exprimer-pourcentage': exprimerPourcentage, 'pourcentage-de': pourcentageDe,
  'tableau-proportionnel': tableauProportionnel, graphique, nuage, 'placer-point': placerPoint, 'lire-graphique': lireGraphique,
  'auto-recette': autoRecette, 'auto-prix': autoPrix, 'auto-pourcent': autoPourcent,
}

/** Pour chaque objectif, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['proportion'],
  [O(2)]: ['pourcentage-de', 'exprimer-pourcentage'],
  [O(3)]: ['situations', 'deux-mesures'],
  [O(4)]: ['coefficient', 'prix', 'vitesse', 'echelle'],
  [O(5)]: ['completer-tableau', 'placer-point', 'lire-graphique'],
  [O(6)]: ['tableau-proportionnel', 'graphique'],
  [O(7)]: ['nuage'],
  [O('a1')]: ['auto-recette'],
  [O('a2')]: ['auto-prix'],
  [O('a3')]: ['auto-pourcent'],
}

export const AUTOMATISMES = [O('a1'), O('a2'), O('a3')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les dix questions du test de départ : une ou deux par grande idée du chapitre. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O(3), 1, 'situations'), questionPour(O(5), 1, 'completer-tableau'), questionPour(O(4), 1, 'prix'), questionPour(O(4), 2, 'vitesse'),
    questionPour(O(4), 1, 'echelle'), questionPour(O(1), 1), questionPour(O(2), 1, 'pourcentage-de'), questionPour(O(2), 2, 'exprimer-pourcentage'),
    questionPour(O(6), 1, 'tableau-proportionnel'), questionPour(O(7), 2),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'Proportions et pourcentages : le sens',
  [O(2)]: 'Calculer et appliquer un pourcentage',
  [O(3)]: 'Proportionnel ou pas ?',
  [O(4)]: 'Coefficient : prix, vitesse, échelle',
  [O(5)]: 'Représenter : tableau et graphique',
  [O(6)]: 'Reconnaître sur un tableau, un graphique',
  [O(7)]: 'Nuage de points : proportionnel ou pas ?',
  [O('a1')]: 'Calcul mental : adapter une recette',
  [O('a2')]: 'Calcul mental : le prix au kilogramme',
  [O('a3')]: 'Calcul mental : les pourcentages simples',
}
