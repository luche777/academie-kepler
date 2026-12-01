// Chapitre « Fonctions » : les questions, fabriquées au hasard, et le diagnostic de chaque erreur.
// En 5e, on étudie la dépendance entre deux grandeurs avec trois outils : le tableau de valeurs, la formule, le graphique.
// Pas de notation f(x), pas d'image ni d'antécédent : le programme ne les nomme pas.

import type { Figure, Generateur, Pt, Question, Verdict } from '../../../moteur/types'
import { alea, arrondi, choix, egal, melange, nb, pile } from '../../../moteur/nombres'
import { expression, lireCouple, numerique, qcm } from '../../../moteur/verif'
import { analyser } from '../../../moteur/algebre'
import { tirer } from '../../outils'

const O = (n: number | string) => `fonctions.${n}`

/** Les erreurs que le logiciel sait reconnaître dans ce chapitre, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  'fonctions-en-fonction-de': {
    titre: 'Les deux grandeurs sont inversées',
    conseil: '« A en fonction de B » veut dire que A dépend de B : on choisit B, et on en déduit A.',
  },
  'fonctions-constante': {
    titre: 'Cette grandeur ne change pas',
    conseil: 'Cherche la grandeur qui varie d\'un calcul à l\'autre : c\'est d\'elle que le résultat dépend.',
  },
  'fonctions-axes': {
    titre: 'Les deux axes sont échangés',
    conseil: 'Pour « A en fonction de B », B se lit sur l\'axe horizontal et A, qui en dépend, sur l\'axe vertical.',
  },
  'fonctions-sens': {
    titre: 'Tu as lu dans le mauvais sens',
    conseil: 'Repère la grandeur que l\'on te donne et celle que l\'on te demande : on part de la première pour arriver à la seconde.',
  },
  'fonctions-colonne': {
    titre: 'Ce n\'est pas la bonne colonne',
    conseil: 'Deux valeurs qui se correspondent sont dans la même colonne du tableau : suis-la du doigt.',
  },
  'fonctions-ecart': {
    titre: 'Tu as donné une valeur, pas un écart',
    conseil: 'Pour savoir de combien une grandeur a changé, lis ses deux valeurs, puis calcule leur différence.',
  },
  'fonctions-variation': {
    titre: 'Augmente ou diminue ? À revoir',
    conseil: 'Lis de gauche à droite : si les valeurs grandissent (la courbe monte), la grandeur augmente ; si elles baissent (la courbe descend), elle diminue.',
  },
  'fonctions-inversion': {
    titre: 'Abscisse et ordonnée sont inversées',
    conseil: 'L\'abscisse se lit sur l\'axe horizontal et vient en premier ; l\'ordonnée se lit sur l\'axe vertical et vient en second.',
  },
  'fonctions-placement': {
    titre: 'Le point n\'est pas au bon endroit',
    conseil: 'Pars de l\'origine : avance sur l\'axe horizontal jusqu\'à la première valeur, puis monte ou descends jusqu\'à la seconde. Regarde ce que vaut une graduation sur chaque axe.',
  },
  'fonctions-addition': {
    titre: 'Une addition à la place d\'une multiplication',
    conseil: '« 3 € par ticket » veut dire 3 € pour chaque ticket : on multiplie par le nombre de tickets, on ne l\'ajoute pas.',
  },
  'fonctions-fixe': {
    titre: 'La partie fixe est oubliée ou mal placée',
    conseil: 'Sépare ce qui compte une seule fois (on l\'ajoute ou on en part) de ce qui compte à chaque fois (on le multiplie par la lettre).',
  },
  'fonctions-priorite': {
    titre: 'L\'ordre des calculs n\'est pas le bon',
    conseil: 'Dans 2 × n + 3, on calcule d\'abord 2 × n, puis on ajoute 3. S\'il y a des parenthèses, on commence par elles.',
  },
  'fonctions-double': {
    titre: 'c × c, ce n\'est pas 2 × c',
    conseil: 'c × c veut dire « c multiplié par lui-même » : pour c = 5, c\'est 5 × 5 = 25, et non 2 × 5.',
  },
  'fonctions-ecriture': {
    titre: 'Je n\'ai pas réussi à lire ta formule',
    conseil: 'Écris seulement le calcul, avec la lettre demandée, des nombres et les signes × + − : par exemple 3 × n + 5.',
  },
  'fonctions-formule': {
    titre: 'Ta formule ne donne pas les bons résultats',
    conseil: 'Teste ta formule avec un exemple simple : pour 1, pour 2… donne-t-elle ce que dit l\'énoncé ?',
  },
  'fonctions-une-colonne': {
    titre: 'Ta formule ne marche pas pour toutes les colonnes',
    conseil: 'Une formule doit donner le bon résultat pour toutes les colonnes du tableau : teste-la sur au moins deux colonnes.',
  },
  'fonctions-droite-origine': {
    titre: 'Une droite ne suffit pas',
    conseil: 'Pour une situation de proportionnalité, il faut deux choses : des points alignés ET une droite qui passe par l\'origine du repère.',
  },
  'fonctions-alignement': {
    titre: 'Les points ne sont pas alignés avec l\'origine',
    conseil: 'Dans une situation de proportionnalité, tous les points sont sur une même droite qui passe par l\'origine : vérifie avec une règle.',
  },
}

// ───────────────────────── Petits outils ─────────────────────────

const suite = <T,>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i))
const entiers = (a: number, b: number) => suite(b - a + 1, (i) => a + i)
const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
/** Un négatif entre parenthèses, pour l'écrire dans un calcul. */
const parN = (x: number) => (x < 0 ? `(${nb(x)})` : nb(x))
/** Un prix : « 4 » ou « 4,50 ». */
const prix = (x: number) => (Number.isInteger(arrondi(x, 2)) ? nb(x) : arrondi(x, 2).toFixed(2).replace('.', ','))
/** « 1 tour », « 3 tours ». */
const pl = (n: number, mot: string) => `${nb(n)} ${mot}${Math.abs(n) >= 2 ? 's' : ''}`
const dans = (liste: number[], r: number) => liste.some((v) => egal(v, r))
const piegeListe = (pieges: [number, string][]) => (r: number) => pieges.find(([v]) => egal(v, r))?.[1]

interface ParamNombre {
  gen: string; obj: number | string; consigne: string; valeur: number; unite?: string; attendu?: string
  figure?: Figure; calcul?: string; piege?: (r: number) => string | undefined; defaut?: string; explication: string; indice?: string
}
/** Une question dont la réponse est un nombre. « defaut » est l'étiquette donnée à une erreur non reconnue. */
function qNombre(p: ParamNombre): Question {
  return {
    gen: p.gen, obj: O(p.obj), kind: 'nombre', consigne: p.consigne, calcul: p.calcul, figure: p.figure, unite: p.unite,
    attendu: p.attendu ?? `${nb(p.valeur)}${p.unite ? ` ${p.unite}` : ''}`,
    solution: String(p.valeur),
    verifier: numerique(p.valeur, (r) => p.piege?.(r) ?? p.defaut ?? 'calcul'),
    explication: p.explication, indice: p.indice,
  }
}

// ───────────────────────── Les séries de mesures : une grandeur en fonction d'une autre ─────────────────────────
// Chaque série vient d'une vraie petite fonction (affine, par morceaux, en cloche) dont toutes les valeurs
// tombent sur les graduations du repère.

interface Serie {
  intro: string
  /** « l'altitude de la sonde en fonction du temps » */
  enFonction: string
  nomX: string; nomY: string
  axeX: string; axeY: string
  uX: string; uY: string
  xs: number[]; ys: number[]
  pasX: number; pasY: number
  /** Données discrètes : le graphique est un nuage de points, pas une courbe. */
  discret?: boolean
  /** « un temps de 4 min », pour désigner une colonne. */
  pourX: (x: number) => string
  /** Question « quelle est la valeur quand… » et phrase qui donne la réponse. */
  qy: (x: number) => string
  ry: (x: number, y: number) => string
  /** La même phrase pour la valeur de départ (x = 0), quand « au bout de 0 min » sonnerait faux. */
  ry0?: (y: number) => string
  /** Question « pour quelle valeur a-t-on… » (séries qui ne font que monter ou que descendre). */
  qx?: (y: number) => string
  /** La réponse à qx telle qu'on l'affiche, quand ce n'est pas « nombre unité ». */
  repX?: (x: number) => string
  qEcart?: (a: number, b: number) => string
  // Pour l'interprétation (séries qui montent et descendent)
  sujet?: string
  pronom?: 'Elle' | 'Il'
  qMax?: string
  qQuandMax?: string
  qPalier?: string
  entre?: (a: number, b: number) => string
  qVar?: (a: number, b: number, sens: number) => string
  note?: string
}

function sonde(): Serie {
  const d = choix([5, 10, 20]), dt = choix([1, 2]), n = alea(5, 6), depart = d * (n - 1 + alea(1, 3))
  return {
    intro: 'Une sonde de l\'Académie descend lentement vers le sol glacé d\'Europe, une lune de Jupiter.',
    enFonction: 'l\'altitude de la sonde en fonction du temps',
    nomX: 'Temps (min)', nomY: 'Altitude (km)', axeX: 'temps (min)', axeY: 'altitude (km)', uX: 'min', uY: 'km',
    xs: suite(n, (i) => i * dt), ys: suite(n, (i) => depart - d * i), pasX: dt, pasY: d,
    pourX: (x) => `un temps de ${nb(x)} min`,
    qy: (x) => `À quelle altitude se trouve la sonde au bout de ${nb(x)} min ?`,
    ry: (x, y) => `Au bout de ${nb(x)} min, la sonde est à ${nb(y)} km d'altitude.`,
    ry0: (y) => `Au début de la descente, la sonde est à ${nb(y)} km d'altitude.`,
    qx: (y) => `Au bout de combien de minutes la sonde se trouve-t-elle à ${nb(y)} km d'altitude ?`,
    qEcart: (a, b) => `De combien de kilomètres la sonde est-elle descendue entre ${nb(a)} min et ${nb(b)} min de descente ?`,
  }
}

function cuve(): Serie {
  const d = choix([5, 10, 20, 50]), dt = choix([1, 2, 5]), n = alea(5, 6), depart = d * (n - 1 + alea(1, 3))
  return {
    intro: 'On vide lentement une cuve d\'eau de la station.',
    enFonction: 'le volume d\'eau restant dans la cuve en fonction du temps',
    nomX: 'Temps (min)', nomY: 'Volume d\'eau (L)', axeX: 'temps (min)', axeY: 'volume (L)', uX: 'min', uY: 'L',
    xs: suite(n, (i) => i * dt), ys: suite(n, (i) => depart - d * i), pasX: dt, pasY: d,
    pourX: (x) => `un temps de ${nb(x)} min`,
    qy: (x) => `Quel volume d'eau reste-t-il dans la cuve au bout de ${nb(x)} min ?`,
    ry: (x, y) => `Au bout de ${nb(x)} min, il reste ${nb(y)} L d'eau dans la cuve.`,
    ry0: (y) => `Au début, la cuve contient ${nb(y)} L d'eau.`,
    qx: (y) => `Au bout de combien de minutes reste-t-il ${nb(y)} L d'eau dans la cuve ?`,
    qEcart: (a, b) => `Quel volume d'eau s'est écoulé de la cuve entre ${nb(a)} min et ${nb(b)} min ?`,
  }
}

function abonnement(): Serie {
  const a = choix([2, 3, 4, 5]), b = a * alea(1, 4), n = alea(5, 6)
  return {
    intro: 'Un jeu en ligne propose un abonnement : des frais d\'inscription payés une seule fois, puis le même prix chaque mois.',
    enFonction: 'le prix total en fonction du nombre de mois d\'abonnement',
    nomX: 'Nombre de mois', nomY: 'Prix total (€)', axeX: 'nombre de mois', axeY: 'prix total (€)', uX: 'mois', uY: '€',
    xs: suite(n, (i) => i + 1), ys: suite(n, (i) => b + a * (i + 1)), pasX: 1, pasY: a, discret: true,
    pourX: (x) => `${nb(x)} mois d'abonnement`,
    qy: (x) => `Quel est le prix total pour ${nb(x)} mois d'abonnement ?`,
    ry: (x, y) => `Pour ${nb(x)} mois d'abonnement, le prix total est de ${nb(y)} €.`,
    qx: (y) => `Pour combien de mois d'abonnement le prix total est-il de ${nb(y)} € ?`,
    qEcart: (x1, x2) => `Combien paie-t-on de plus pour ${nb(x2)} mois d'abonnement que pour ${nb(x1)} mois ?`,
  }
}

function joueur(): Serie {
  const v = choix([100, 150, 200]), dt = choix([1, 2])
  return {
    intro: 'À l\'entraînement, un joueur de foot court autour du terrain à allure régulière.',
    enFonction: 'la distance parcourue par le joueur en fonction du temps',
    nomX: 'Temps (min)', nomY: 'Distance (m)', axeX: 'temps (min)', axeY: 'distance (m)', uX: 'min', uY: 'm',
    xs: suite(6, (i) => i * dt), ys: suite(6, (i) => v * dt * i), pasX: dt, pasY: v * dt,
    pourX: (x) => `un temps de ${nb(x)} min`,
    qy: (x) => `Quelle distance le joueur a-t-il parcourue au bout de ${nb(x)} min de course ?`,
    ry: (x, y) => `Au bout de ${nb(x)} min de course, le joueur a parcouru ${nb(y)} m.`,
    ry0: (y) => `Au départ, le joueur a parcouru ${nb(y)} m.`,
    qx: (y) => `Au bout de combien de minutes le joueur a-t-il parcouru ${nb(y)} m ?`,
    qEcart: (a, b) => `Quelle distance le joueur a-t-il parcourue entre ${nb(a)} min et ${nb(b)} min de course ?`,
  }
}

function bambou(): Serie {
  const u = choix([2, 5]), p = choix([1, 2]), n = alea(5, 6)
  const ys = [u * alea(1, 2)]
  while (ys.length < n) ys.push(ys[ys.length - 1] + u * alea(1, 2))
  return {
    intro: `Dans la serre de la station, on mesure une pousse de bambou ${p === 1 ? 'chaque jour' : 'tous les 2 jours'}.`,
    enFonction: 'la hauteur de la pousse en fonction du nombre de jours écoulés',
    nomX: 'Jour', nomY: 'Hauteur (cm)', axeX: 'jour', axeY: 'hauteur (cm)', uX: '', uY: 'cm',
    xs: suite(n, (i) => i * p), ys, pasX: p, pasY: u,
    pourX: (x) => `le jour ${nb(x)}`,
    qy: (x) => `Quelle est la hauteur de la pousse le jour ${nb(x)} ?`,
    ry: (x, y) => `Le jour ${nb(x)}, la pousse mesure ${nb(y)} cm.`,
    qx: (y) => `Quel jour la pousse mesure-t-elle ${nb(y)} cm ?`,
    repX: (x) => `le jour ${nb(x)}`,
    qEcart: (a, b) => `De combien de centimètres la pousse a-t-elle grandi entre le jour ${nb(a)} et le jour ${nb(b)} ?`,
  }
}

function batterie(): Serie {
  const d = choix([10, 20]), dt = choix([1, 2]), n = d === 10 ? 6 : alea(4, 5)
  return {
    intro: 'La batterie d\'un rover se décharge pendant qu\'il explore un cratère.',
    enFonction: 'la charge de la batterie en fonction du temps',
    nomX: 'Temps (h)', nomY: 'Charge (%)', axeX: 'temps (h)', axeY: 'charge (%)', uX: 'h', uY: '%',
    xs: suite(n, (i) => i * dt), ys: suite(n, (i) => 100 - d * i), pasX: dt, pasY: d,
    pourX: (x) => `un temps de ${nb(x)} h`,
    qy: (x) => `Quelle est la charge de la batterie au bout de ${nb(x)} h d'exploration ?`,
    ry: (x, y) => `Au bout de ${nb(x)} h d'exploration, la batterie est chargée à ${nb(y)} %.`,
    ry0: (y) => `Au départ, la batterie est chargée à ${nb(y)} %.`,
    qx: (y) => `Au bout de combien d'heures d'exploration la batterie est-elle chargée à ${nb(y)} % ?`,
    qEcart: (a, b) => `De combien la charge de la batterie a-t-elle baissé entre ${nb(a)} h et ${nb(b)} h d'exploration ?`,
  }
}

function drakkar(): Serie {
  const v = choix([4, 5, 6, 8]), dt = choix([1, 2])
  return {
    intro: 'Un drakkar viking remonte un fleuve à la rame, à allure régulière.',
    enFonction: 'la distance parcourue par le drakkar en fonction du temps',
    nomX: 'Temps (h)', nomY: 'Distance (km)', axeX: 'temps (h)', axeY: 'distance (km)', uX: 'h', uY: 'km',
    xs: suite(6, (i) => i * dt), ys: suite(6, (i) => v * dt * i), pasX: dt, pasY: v * dt,
    pourX: (x) => `un temps de ${nb(x)} h`,
    qy: (x) => `Quelle distance le drakkar a-t-il parcourue au bout de ${nb(x)} h de navigation ?`,
    ry: (x, y) => `Au bout de ${nb(x)} h de navigation, le drakkar a parcouru ${nb(y)} km.`,
    ry0: (y) => `Au départ, le drakkar a parcouru ${nb(y)} km.`,
    qx: (y) => `Au bout de combien d'heures de navigation le drakkar a-t-il parcouru ${nb(y)} km ?`,
    qEcart: (a, b) => `Quelle distance le drakkar a-t-il parcourue entre ${nb(a)} h et ${nb(b)} h de navigation ?`,
  }
}

function crepes(): Serie {
  const [k, m] = choix([[5, 100], [4, 100], [10, 250], [6, 150]])
  return {
    intro: 'Pour la fête de la base, le cuisinier prépare des crêpes : il lui faut la même masse de farine pour chaque crêpe.',
    enFonction: 'la masse de farine en fonction du nombre de crêpes',
    nomX: 'Nombre de crêpes', nomY: 'Farine (g)', axeX: 'nombre de crêpes', axeY: 'farine (g)', uX: 'crêpes', uY: 'g',
    xs: suite(5, (i) => k * (i + 1)), ys: suite(5, (i) => m * (i + 1)), pasX: k, pasY: m, discret: true,
    pourX: (x) => `${nb(x)} crêpes`,
    qy: (x) => `Quelle masse de farine faut-il pour préparer ${nb(x)} crêpes ?`,
    ry: (x, y) => `Pour ${nb(x)} crêpes, il faut ${nb(y)} g de farine.`,
    qx: (y) => `Combien de crêpes peut-on préparer avec ${nb(y)} g de farine ?`,
    qEcart: (a, b) => `Combien de grammes de farine faut-il en plus pour préparer ${nb(b)} crêpes au lieu de ${nb(a)} ?`,
  }
}

/** La température en fonction de l'altitude : elle passe sous zéro (niveau 3). */
function ballonSonde(): Serie {
  const t0 = choix([12, 18, 24]), n = alea(6, 7)
  return {
    intro: 'Un ballon-sonde s\'élève au-dessus de la base et mesure la température de l\'air : plus il monte, plus il fait froid.',
    enFonction: 'la température de l\'air en fonction de l\'altitude',
    nomX: 'Altitude (km)', nomY: 'Température (°C)', axeX: 'altitude (km)', axeY: 'température (°C)', uX: 'km', uY: '°C',
    xs: suite(n, (i) => i), ys: suite(n, (i) => t0 - 6 * i), pasX: 1, pasY: 6,
    pourX: (x) => `une altitude de ${nb(x)} km`,
    qy: (x) => `Quelle température fait-il à ${nb(x)} km d'altitude ?`,
    ry: (x, y) => `À ${nb(x)} km d'altitude, il fait ${nb(y)} °C.`,
    ry0: (y) => `Au sol, il fait ${nb(y)} °C.`,
    qx: (y) => `À quelle altitude la température est-elle de ${nb(y)} °C ?`,
    qEcart: (a, b) => `De combien de degrés la température baisse-t-elle entre ${nb(a)} km et ${nb(b)} km d'altitude ?`,
  }
}

const MONOTONES = [sonde, cuve, abonnement, joueur, bambou, batterie, drakkar, crepes]

function temperatureJour(): Serie {
  const base = alea(4, 6)
  const u = [base + 2, base + 1, base]
  u.push(u[2] + alea(1, 2)); u.push(u[3] + alea(2, 3)); u.push(u[4] + alea(1, 2))
  u.push(u[5] - alea(1, 2)); u.push(u[6] - alea(1, 2)); u.push(u[7] - alea(1, 2))
  return {
    intro: 'À la base, une station météo a relevé la température extérieure toutes les 3 heures pendant une journée.',
    enFonction: 'la température en fonction de l\'heure',
    nomX: 'Heure', nomY: 'Température (°C)', axeX: 'heure', axeY: 'température (°C)', uX: 'h', uY: '°C',
    xs: suite(9, (i) => 3 * i), ys: u.map((v) => 2 * v), pasX: 3, pasY: 2,
    pourX: (x) => `${nb(x)} h`,
    qy: (x) => `Quelle température fait-il à ${nb(x)} h ?`,
    ry: (x, y) => `À ${nb(x)} h, il fait ${nb(y)} °C.`,
    sujet: 'la température', pronom: 'Elle',
    qMax: 'Quelle est la température la plus haute de la journée ?',
    qQuandMax: 'À quelle heure la température est-elle la plus haute ?',
    entre: (a, b) => `entre ${nb(a)} h et ${nb(b)} h`,
    qVar: (a, b, sens) => `De combien de degrés la température ${sens > 0 ? 'a-t-elle monté' : 'a-t-elle baissé'} entre ${nb(a)} h et ${nb(b)} h ?`,
  }
}

function ballonFoot(): Serie {
  const [n, a] = choix([[4, 1], [4, 2], [4, 3], [6, 1], [6, 2]]), dx = choix([5, 10])
  return {
    intro: 'Le gardien dégage le ballon très haut. On a noté la hauteur du ballon selon la distance qui le sépare du gardien.',
    enFonction: 'la hauteur du ballon en fonction de sa distance au gardien',
    nomX: 'Distance au gardien (m)', nomY: 'Hauteur du ballon (m)', axeX: 'distance (m)', axeY: 'hauteur (m)', uX: 'm', uY: 'm',
    xs: suite(n + 1, (i) => i * dx), ys: suite(n + 1, (i) => a * i * (n - i)), pasX: dx, pasY: a,
    pourX: (x) => `une distance de ${nb(x)} m`,
    qy: (x) => `À quelle hauteur est le ballon quand il se trouve à ${nb(x)} m du gardien ?`,
    ry: (x, y) => `À ${nb(x)} m du gardien, le ballon est à ${nb(y)} m de hauteur.`,
    ry0: (y) => `Au départ, le ballon est à ${nb(y)} m de hauteur.`,
    sujet: 'la hauteur du ballon', pronom: 'Elle',
    qMax: 'Quelle est la plus grande hauteur atteinte par le ballon ?',
    qQuandMax: 'À quelle distance du gardien le ballon est-il le plus haut ?',
    entre: (x1, x2) => `entre ${nb(x1)} m et ${nb(x2)} m du gardien`,
    qVar: (x1, x2, sens) => `De combien de mètres le ballon ${sens > 0 ? 'est-il monté' : 'est-il descendu'} entre ${nb(x1)} m et ${nb(x2)} m du gardien ?`,
  }
}

function drone(): Serie {
  const s = choix([10, 20, 50]), dt = choix([1, 2])
  const u = [0]
  for (const m of choix([[1, 1], [2, 1], [1, 2], [1, 1, 1], [2, 2], [1, 2, 1]])) u.push(u[u.length - 1] + m)
  const sommet = u[u.length - 1]
  for (let i = alea(2, 3); i > 0; i--) u.push(sommet)
  for (let reste = sommet; reste > 0;) { reste -= Math.min(reste, alea(1, 2)); u.push(reste) }
  return {
    intro: 'Un drone de surveillance décolle, survole la base, puis revient se poser.',
    enFonction: 'l\'altitude du drone en fonction du temps',
    nomX: 'Temps (min)', nomY: 'Altitude (m)', axeX: 'temps (min)', axeY: 'altitude (m)', uX: 'min', uY: 'm',
    xs: u.map((_, i) => i * dt), ys: u.map((v) => v * s), pasX: dt, pasY: s,
    pourX: (x) => `un temps de ${nb(x)} min`,
    qy: (x) => `À quelle altitude vole le drone au bout de ${nb(x)} min ?`,
    ry: (x, y) => `Au bout de ${nb(x)} min, le drone est à ${nb(y)} m d'altitude.`,
    ry0: (y) => `Au départ, le drone est à ${nb(y)} m d'altitude.`,
    sujet: 'l\'altitude du drone', pronom: 'Elle',
    qMax: 'Quelle est l\'altitude la plus haute atteinte par le drone ?',
    qQuandMax: 'Au bout de combien de minutes le drone atteint-il son altitude la plus haute ?',
    qPalier: 'Pendant combien de minutes le drone reste-t-il à la même altitude ?',
    entre: (a, b) => `entre ${nb(a)} min et ${nb(b)} min`,
    qVar: (a, b, sens) => `De combien de mètres le drone ${sens > 0 ? 'est-il monté' : 'est-il descendu'} entre ${nb(a)} min et ${nb(b)} min ?`,
  }
}

function eauChauffe(): Serie {
  const [depart, pas, k, pasY] = choix([[20, 20, 4, 20], [40, 20, 3, 20], [10, 30, 3, 10], [25, 25, 3, 25], [50, 10, 5, 10], [40, 30, 2, 10], [60, 10, 4, 10]])
  const dt = choix([1, 2])
  const ys = [...suite(k + 1, (i) => depart + pas * i), ...suite(alea(2, 3), () => 100)]
  return {
    intro: `On chauffe une casserole d'eau et on relève sa température ${dt === 1 ? 'toutes les minutes' : 'toutes les 2 minutes'}.`,
    enFonction: 'la température de l\'eau en fonction du temps',
    nomX: 'Temps (min)', nomY: 'Température (°C)', axeX: 'temps (min)', axeY: 'température (°C)', uX: 'min', uY: '°C',
    xs: ys.map((_, i) => i * dt), ys, pasX: dt, pasY,
    pourX: (x) => `un temps de ${nb(x)} min`,
    qy: (x) => `Quelle est la température de l'eau au bout de ${nb(x)} min ?`,
    ry: (x, y) => `Au bout de ${nb(x)} min, l'eau est à ${nb(y)} °C.`,
    ry0: (y) => `Au début, l'eau est à ${nb(y)} °C.`,
    sujet: 'la température de l\'eau', pronom: 'Elle',
    qMax: 'Quelle est la température la plus haute atteinte par l\'eau ?',
    qQuandMax: 'Au bout de combien de minutes l\'eau atteint-elle sa température la plus haute ?',
    entre: (a, b) => `entre ${nb(a)} min et ${nb(b)} min`,
    qVar: (a, b) => `De combien de degrés la température de l'eau a-t-elle monté entre ${nb(a)} min et ${nb(b)} min ?`,
    note: 'L\'eau bout à 100 °C : ensuite, sa température ne monte plus.',
  }
}

function joueursConnectes(): Serie {
  const unite = choix([10, 50, 100]), bas = alea(1, 2)
  const u = [bas + alea(1, 3), bas]
  u.push(u[1] + alea(1, 2)); u.push(u[2] + alea(1, 3)); u.push(u[3] + alea(1, 2)); u.push(u[4] + alea(1, 3))
  u.push(Math.max(2, u[5] - alea(2, 4)))
  return {
    intro: 'Le serveur d\'un jeu en ligne compte les joueurs connectés toutes les 4 heures.',
    enFonction: 'le nombre de joueurs connectés en fonction de l\'heure',
    nomX: 'Heure', nomY: 'Joueurs connectés', axeX: 'heure', axeY: 'joueurs connectés', uX: 'h', uY: 'joueurs',
    xs: suite(7, (i) => 4 * i), ys: u.map((v) => v * unite), pasX: 4, pasY: unite, discret: true,
    pourX: (x) => `${nb(x)} h`,
    qy: (x) => `Combien de joueurs sont connectés à ${nb(x)} h ?`,
    ry: (x, y) => `À ${nb(x)} h, ${nb(y)} joueurs sont connectés.`,
    sujet: 'le nombre de joueurs connectés', pronom: 'Il',
    qMax: 'Quel est le plus grand nombre de joueurs connectés relevé dans la journée ?',
    qQuandMax: 'À quelle heure y a-t-il le plus de joueurs connectés ?',
    entre: (a, b) => `entre ${nb(a)} h et ${nb(b)} h`,
    qVar: (a, b, sens) => `De combien le nombre de joueurs connectés ${sens > 0 ? 'a-t-il augmenté' : 'a-t-il diminué'} entre ${nb(a)} h et ${nb(b)} h ?`,
  }
}

const INTERPRETABLES = [temperatureJour, ballonFoot, drone, eauChauffe, joueursConnectes]

// ───────────────────────── Tableaux et graphiques tirés d'une série ─────────────────────────

const tableauDe = (s: Serie): Figure => ({
  type: 'tableau', premiereColonneEnTete: true,
  lignes: [[s.nomX, ...s.xs.map((x) => nb(x))], [s.nomY, ...s.ys.map((y) => nb(y))]],
})

/** Les axes : ils partent de zéro, et l'axe horizontal déborde d'une graduation quand la série finit près de lui (pour ne pas cacher son nom). */
function axes(s: Serie): { x: [number, number, number]; y: [number, number, number] } {
  const fin = s.ys[s.ys.length - 1]
  const xMax = s.xs[s.xs.length - 1] + (Math.abs(fin) <= 1.5 * s.pasY ? s.pasX : 0)
  const yMin = Math.min(0, Math.floor(Math.min(...s.ys) / s.pasY) * s.pasY)
  return { x: [0, xMax, s.pasX], y: [yMin, Math.ceil(Math.max(...s.ys) / s.pasY) * s.pasY, s.pasY] }
}

/** La phrase qui donne la valeur lue pour x. */
const lu = (s: Serie, x: number, y: number) => (x === 0 && s.ry0 ? s.ry0(y) : s.ry(x, y))

const pointsDe = (s: Serie) => s.xs.map((x, i) => [x, s.ys[i]] as Pt)

/** Le graphique d'une série : une courbe, ou un nuage de points si les données sont discrètes. */
const graphe = (s: Serie): Figure => ({
  type: 'repere', ...axes(s), nomX: s.axeX, nomY: s.axeY,
  ...(s.discret ? { points: pointsDe(s).map((p) => ({ p })) } : { lignes: [{ pts: pointsDe(s) }] }),
})

/** Les phases d'une série : les tranches où elle monte (1), descend (−1) ou ne change pas (0). */
function phases(ys: number[]) {
  const out: { de: number; a: number; sens: number }[] = []
  for (let i = 1; i < ys.length; i++) {
    const sens = Math.sign(ys[i] - ys[i - 1]), d = out[out.length - 1]
    if (d && d.sens === sens) d.a = i
    else out.push({ de: i - 1, a: i, sens })
  }
  return out
}

// ───────────────────────── Objectifs 3 et 5 : lire un tableau, lire un graphique ─────────────────────────

type Support = 'tableau' | 'graphique'

/** Lecture dans les deux sens (niveaux 1 et 2), puis écart entre deux lectures (niveau 3). */
function lecture(gen: string, niv: number, support: Support): Question {
  const s = niv >= 3 && pile() ? ballonSonde() : choix(MONOTONES)()
  const tab = support === 'tableau'
  const obj = tab ? 3 : 5
  const figure = tab ? tableauDe(s) : graphe(s)
  const debut = `${s.intro} ${tab ? 'Le tableau donne' : 'Le graphique représente'} ${s.enFonction}.`
  const cible = s.discret ? 'au point' : 'à la courbe'
  const k = s.xs.length

  if (niv <= 1) {
    const i = alea(1, k - 1), x = s.xs[i], y = s.ys[i]
    const envers = s.ys.findIndex((v) => egal(v, x))
    return qNombre({
      gen, obj, figure, consigne: `${debut} ${s.qy(x)}`, valeur: y, unite: s.uY,
      piege: (r) => (envers >= 0 && egal(r, s.xs[envers]) ? 'fonctions-sens' : dans(s.ys, r) ? (tab ? 'fonctions-colonne' : 'lecture') : dans(s.xs, r) ? 'fonctions-sens' : 'lecture'),
      explication: tab
        ? `Dans la ligne « ${s.nomX} », on repère ${nb(x)}. Dans la même colonne, la ligne « ${s.nomY} » indique ${nb(y)}. ${s.ry(x, y)}`
        : `On part de ${nb(x)} sur l'axe horizontal, on monte jusqu'${cible}, puis on lit la valeur en face sur l'axe vertical : ${nb(y)}. ${s.ry(x, y)}`,
      indice: tab ? 'Deux valeurs qui se correspondent sont dans la même colonne.' : 'Pars de l\'axe horizontal : c\'est là que se trouve la valeur que l\'on te donne.',
    })
  }

  if (niv === 2) {
    const i = alea(1, k - 1), x = s.xs[i], y = s.ys[i]
    const envers = s.xs.findIndex((v) => egal(v, y))
    return qNombre({
      gen, obj, figure, consigne: `${debut} ${s.qx!(y)}`, valeur: x, unite: s.uX,
      attendu: s.repX ? s.repX(x) : `${nb(x)} ${s.uX}`,
      piege: (r) => (envers >= 0 && egal(r, s.ys[envers]) ? 'fonctions-sens' : dans(s.xs, r) ? (tab ? 'fonctions-colonne' : 'lecture') : dans(s.ys, r) ? 'fonctions-sens' : 'lecture'),
      explication: tab
        ? `Ici, on connaît la valeur de la deuxième ligne : on repère ${nb(y)} dans la ligne « ${s.nomY} ». Dans la même colonne, la ligne « ${s.nomX} » indique ${nb(x)}. ${s.ry(x, y)}`
        : `Ici, on part de l'axe vertical : on repère ${nb(y)}, on va tout droit jusqu'${cible}, puis on descend lire la valeur sur l'axe horizontal : ${nb(x)}. ${s.ry(x, y)}`,
      indice: tab ? 'Cette fois, la valeur donnée se trouve dans la deuxième ligne.' : 'Cette fois, la valeur donnée se lit sur l\'axe vertical.',
    })
  }

  const i = alea(0, k - 3), j = alea(i + 2, k - 1)
  const [x1, x2, y1, y2] = [s.xs[i], s.xs[j], s.ys[i], s.ys[j]]
  const haut = Math.max(y1, y2), bas = Math.min(y1, y2)
  return qNombre({
    gen, obj, figure, consigne: `${debut} ${s.qEcart!(x1, x2)}`, valeur: haut - bas, unite: s.uY,
    piege: (r) => (egal(r, y1) || egal(r, y2) ? 'fonctions-ecart' : egal(r, x2 - x1) ? 'fonctions-sens' : 'lecture'),
    explication: `${lu(s, x1, y1)} ${lu(s, x2, y2)} L'écart : ${nb(haut)} − ${parN(bas)} = ${nb(haut - bas)} ${s.uY}.`,
    indice: `Lis d'abord les deux valeurs dans le ${tab ? 'tableau' : 'graphique'}, puis calcule leur différence.`,
  })
}

/** Interprétation d'une série qui monte et descend : maximum, moment du maximum, sens de variation, palier, écart. */
function interpretation(gen: string, niv: number, support: Support): Question {
  const s = choix(INTERPRETABLES)()
  const tab = support === 'tableau'
  const obj = tab ? 3 : 5
  const figure = tab ? tableauDe(s) : graphe(s)
  const debut = `${s.intro} ${tab ? 'Le tableau donne' : 'Le graphique représente'} ${s.enFonction}.`
  const note = s.note ? ` ${s.note}` : ''
  const ph = phases(s.ys)
  const max = Math.max(...s.ys), iMax = s.ys.indexOf(max), xMax = s.xs[iMax]
  const palier = ph.find((p) => p.sens === 0)
  const forme = niv <= 1 ? choix(['max', 'sens']) : niv === 2 ? choix(['quand', 'sens']) : choix(['ecart', 'ecart', ...(s.qPalier && palier ? ['palier'] : [])])

  if (forme === 'max')
    return qNombre({
      gen, obj, figure, consigne: `${debut} ${s.qMax}`, valeur: max, unite: s.uY,
      piege: (r) => (egal(r, xMax) ? 'fonctions-sens' : 'lecture'),
      explication: (tab
        ? `Dans la ligne « ${s.nomY} », la plus grande valeur est ${nb(max)}. ${s.ry(xMax, max)}`
        : `Le point le plus haut du graphique est en face de ${nb(max)} sur l'axe vertical. ${s.ry(xMax, max)}`) + note,
      indice: tab ? 'Cherche la plus grande valeur de la deuxième ligne.' : 'Cherche le point le plus haut, puis lis sa valeur sur l\'axe vertical.',
    })

  if (forme === 'quand')
    return qNombre({
      gen, obj, figure, consigne: `${debut} ${s.qQuandMax}`, valeur: xMax, unite: s.uX,
      piege: (r) => (egal(r, max) ? 'fonctions-sens' : 'lecture'),
      explication: (tab
        ? `Dans la ligne « ${s.nomY} », la plus grande valeur est ${nb(max)}. Dans la même colonne${palier ? ' (la première où elle apparaît)' : ''}, la ligne « ${s.nomX} » indique ${nb(xMax)}. ${s.ry(xMax, max)}`
        : `Le point le plus haut du graphique${palier ? ', atteint pour la première fois,' : ''} est au-dessus de ${nb(xMax)} sur l'axe horizontal. ${s.ry(xMax, max)}`) + note,
      indice: tab ? 'Cherche la plus grande valeur de la deuxième ligne, puis remonte dans sa colonne.' : 'Cherche le point le plus haut, puis descends lire sa position sur l\'axe horizontal.',
    })

  if (forme === 'sens') {
    // Niveau 1 : une phase entière qui monte ou qui descend. Niveau 2 : un morceau de phase, palier compris.
    const p = niv <= 1 ? choix(ph.filter((q) => q.sens !== 0)) : palier && pile() ? palier : choix(ph)
    const i = niv <= 1 ? p.de : alea(p.de, p.a - 1), j = niv <= 1 ? p.a : alea(i + 1, p.a)
    const reponses = [`${s.pronom} augmente`, `${s.pronom} diminue`, `${s.pronom} ne change pas`]
    const bonne = reponses[p.sens > 0 ? 0 : p.sens < 0 ? 1 : 2]
    const verbe = p.sens > 0 ? 'augmente' : p.sens < 0 ? 'diminue' : 'ne change pas'
    const allure = s.discret
      ? (p.sens > 0 ? 'les points sont de plus en plus hauts' : 'les points sont de plus en plus bas')
      : (p.sens > 0 ? 'la courbe monte quand on va vers la droite' : p.sens < 0 ? 'la courbe descend quand on va vers la droite' : 'la courbe est horizontale')
    const valeurs = p.sens === 0 ? `${s.pronom!.toLowerCase()} reste à ${nb(s.ys[i])} ${s.uY}` : `de ${nb(s.ys[i])} à ${nb(s.ys[j])} ${s.uY}`
    return {
      gen, obj: O(obj), kind: 'qcm', figure,
      consigne: `${debut} Que fait ${s.sujet} ${s.entre!(s.xs[i], s.xs[j])} ?`,
      choix: reponses, attendu: bonne,
      verifier: qcm(bonne, 'fonctions-variation'),
      explication: (tab
        ? `Dans le tableau, ${s.entre!(s.xs[i], s.xs[j])}, ${s.sujet} ${p.sens === 0 ? `garde la même valeur, ${nb(s.ys[i])} ${s.uY}` : `passe de ${nb(s.ys[i])} à ${nb(s.ys[j])} ${s.uY}`} : ${s.pronom!.toLowerCase()} ${verbe}.`
        : `${maj(s.entre!(s.xs[i], s.xs[j]))}, ${allure} : ${s.sujet} ${verbe} (${valeurs}).`) + (p.sens === 0 ? note : ''),
      indice: tab ? 'Compare les valeurs de la deuxième ligne, de gauche à droite.' : 'Suis le graphique du doigt, de gauche à droite : ton doigt monte-t-il ou descend-il ?',
    }
  }

  if (forme === 'palier' && palier) {
    const xa = s.xs[palier.de], xb = s.xs[palier.a], y = s.ys[palier.de]
    return qNombre({
      gen, obj, figure, consigne: `${debut} ${s.qPalier}`, valeur: xb - xa, unite: s.uX,
      piege: (r) => (egal(r, y) ? 'fonctions-sens' : egal(r, xa) || egal(r, xb) ? 'fonctions-ecart' : 'lecture'),
      explication: tab
        ? `Dans le tableau, ${s.sujet} garde la même valeur (${nb(y)} ${s.uY}) de ${nb(xa)} à ${nb(xb)} ${s.uX}. La durée : ${nb(xb)} − ${nb(xa)} = ${nb(xb - xa)} ${s.uX}.`
        : `La courbe est horizontale de ${nb(xa)} à ${nb(xb)} ${s.uX} : ${s.sujet} ne change pas (${nb(y)} ${s.uY}). La durée : ${nb(xb)} − ${nb(xa)} = ${nb(xb - xa)} ${s.uX}.`,
      indice: tab ? 'Cherche les colonnes voisines où la deuxième ligne garde la même valeur.' : 'Cherche la partie horizontale de la courbe : où commence-t-elle, où finit-elle ?',
    })
  }

  // Écart entre deux instants d'une même phase : de combien la grandeur a-t-elle monté ou baissé ?
  const mobiles = ph.filter((q) => q.sens !== 0)
  const longues = mobiles.filter((q) => q.a - q.de >= 2)
  const p = choix(longues.length ? longues : mobiles)
  const i = p.a - p.de >= 2 ? alea(p.de, p.a - 2) : p.de, j = p.a - p.de >= 2 ? alea(i + 2, p.a) : p.a
  const [x1, x2, y1, y2] = [s.xs[i], s.xs[j], s.ys[i], s.ys[j]]
  const haut = Math.max(y1, y2), bas = Math.min(y1, y2)
  return qNombre({
    gen, obj, figure, consigne: `${debut} ${s.qVar!(x1, x2, p.sens)}`, valeur: haut - bas, unite: s.uY,
    piege: (r) => (egal(r, y1) || egal(r, y2) ? 'fonctions-ecart' : egal(r, x2 - x1) ? 'fonctions-sens' : 'lecture'),
    explication: `${lu(s, x1, y1)} ${lu(s, x2, y2)} L'écart : ${nb(haut)} − ${nb(bas)} = ${nb(haut - bas)} ${s.uY}.`,
    indice: `Lis d'abord les deux valeurs dans le ${tab ? 'tableau' : 'graphique'}, puis calcule leur différence.`,
  })
}

const tableauLire: Generateur = (niv) => lecture('tableau-lire', niv, 'tableau')
const tableauInterpreter: Generateur = (niv) => interpretation('tableau-interpreter', niv, 'tableau')
const graphiqueLire: Generateur = (niv) => lecture('graphique-lire', niv, 'graphique')
const graphiqueInterpreter: Generateur = (niv) => interpretation('graphique-interpreter', niv, 'graphique')

// ───────────────────────── Objectif 5 (problème) : deux tarifs sur un même graphique ─────────────────────────

const LOISIRS = [
  { lieu: 'La piscine', un: 'entrée', axe: 'nombre d\'entrées', us: [1, 2] },
  { lieu: 'Le mur d\'escalade', un: 'séance', axe: 'nombre de séances', us: [2, 5] },
  { lieu: 'La piste de karting', un: 'course', axe: 'nombre de courses', us: [5] },
  { lieu: 'La salle de laser game', un: 'partie', axe: 'nombre de parties', us: [2, 5] },
]

const deuxTarifs: Generateur = (niv) => {
  const l = choix(LOISIRS), u = choix(l.us), forfait = pile()
  // Tarif A : 2u par séance. Tarif B : une carte puis u par séance, ou un forfait. Les deux droites se croisent pour « egal » séances.
  const egalA = forfait ? alea(2, 5) : alea(2, 4)
  const fixe = forfait ? 2 * u * egalA : u * egalA
  const A = (x: number) => 2 * u * x, B = (x: number) => (forfait ? fixe : fixe + u * x)
  const figure: Figure = {
    type: 'repere', x: [0, 6, 1], y: [0, 12 * u, forfait ? 2 * u : u], nomX: l.axe, nomY: 'prix (€)',
    lignes: [{ pts: [[0, 0], [6, A(6)]], couleur: 'cyan' }, { pts: [[0, B(0)], [6, B(6)]], couleur: 'orange' }],
    points: [{ p: [6, A(6)], nom: 'A', couleur: 'cyan' }, { p: [6, B(6)], nom: 'B', couleur: 'orange' }],
  }
  const debut = `${l.lieu} propose deux tarifs. Tarif A : ${nb(2 * u)} € par ${l.un}. Tarif B : ${forfait ? `un forfait de ${nb(fixe)} €, quel que soit le ${l.axe}` : `une carte à ${nb(fixe)} €, puis ${nb(u)} € par ${l.un}`}. Le graphique représente le prix à payer en fonction du ${l.axe} : en bleu le tarif A, en orange le tarif B.`
  const lu = (x: number) => `Pour ${pl(x, l.un)}, on lit ${nb(A(x))} € sur la droite bleue (tarif A) et ${nb(B(x))} € sur la droite orange (tarif B).`

  if (niv <= 1) {
    const x = pile() && pile() ? egalA : choix(entiers(1, 6).filter((v) => v !== egalA))
    const reponses = ['Le tarif A', 'Le tarif B', 'Les deux tarifs coûtent le même prix']
    const bonne = reponses[A(x) < B(x) ? 0 : A(x) > B(x) ? 1 : 2]
    return {
      gen: 'deux-tarifs', obj: O(5), kind: 'qcm', figure,
      consigne: `${debut} Pour ${pl(x, l.un)}, quel tarif est le moins cher ?`,
      choix: reponses, attendu: bonne, verifier: qcm(bonne, 'lecture'),
      explication: `${lu(x)} ${A(x) === B(x) ? 'Les deux droites se croisent : les deux tarifs coûtent le même prix.' : `${A(x) < B(x) ? 'Le tarif A' : 'Le tarif B'} est le moins cher : sur le graphique, c'est la droite la plus basse à cet endroit.`}`,
      indice: 'Pars du nombre donné sur l\'axe horizontal et monte jusqu\'à chaque droite : laquelle rencontres-tu en premier ?',
    }
  }
  if (niv === 2)
    return qNombre({
      gen: 'deux-tarifs', obj: 5, figure, consigne: `${debut} Pour quel ${l.axe} les deux tarifs coûtent-ils exactement le même prix ?`,
      valeur: egalA, attendu: pl(egalA, l.un),
      piege: (r) => (egal(r, A(egalA)) ? 'fonctions-sens' : 'lecture'),
      explication: `Les deux droites se croisent au point (${nb(egalA)} ; ${nb(A(egalA))}) : pour ${pl(egalA, l.un)}, les deux tarifs coûtent ${nb(A(egalA))} €. On lit le ${l.axe} sur l'axe horizontal.`,
      indice: 'Deux tarifs coûtent le même prix là où leurs droites se croisent.',
    })
  const x = choix(entiers(1, 6).filter((v) => v !== egalA))
  const haut = Math.max(A(x), B(x)), bas = Math.min(A(x), B(x))
  return qNombre({
    gen: 'deux-tarifs', obj: 5, figure, consigne: `${debut} Pour ${pl(x, l.un)}, combien d'euros économise-t-on en choisissant le tarif le moins cher ?`,
    valeur: haut - bas, unite: '€',
    piege: (r) => (egal(r, haut) || egal(r, bas) ? 'fonctions-ecart' : 'lecture'),
    explication: `${lu(x)} L'économie : ${nb(haut)} − ${nb(bas)} = ${nb(haut - bas)} €.`,
    indice: 'Lis le prix de chaque tarif, puis calcule la différence.',
  })
}

// ───────────────────────── Objectif 4 : placer les points d'un tableau de valeurs ─────────────────────────

const placerPoint: Generateur = (niv) => {
  const s = niv >= 3 ? choix([ballonSonde, temperatureJour, ballonFoot, drone, joueursConnectes])() : choix(MONOTONES)()
  const i = choix(s.xs.map((_, k) => k).filter((k) => k > 0 && s.xs[k] !== s.ys[k]))
  const x = s.xs[i], y = s.ys[i]
  const autres = pointsDe(s).filter((_, k) => k !== i)
  const figure: Figure = { type: 'repere', ...axes(s), nomX: s.axeX, nomY: s.axeY, ...(niv >= 3 ? { points: autres.map((p) => ({ p, couleur: 'cyan' as const })) } : {}) }
  const liste = `Voici un tableau de valeurs. ${s.nomX} : ${s.xs.map((v) => nb(v)).join(' | ')}. ${s.nomY} : ${s.ys.map((v) => nb(v)).join(' | ')}.`
  const consigne = niv <= 1
    ? `On étudie ${s.enFonction}. ${s.ry(x, y)} Place dans le repère le point qui correspond.`
    : niv === 2
      ? `${liste} Place dans le repère le point de ce tableau pour ${s.pourX(x)}.`
      : `${liste} Les autres points sont déjà placés : place celui qui manque, pour ${s.pourX(x)}.`
  return {
    gen: 'placer-point', obj: O(4), kind: 'point', figure, consigne,
    attendu: `le point (${nb(x)} ; ${nb(y)})`, solution: `${x};${y}`,
    verifier: (rep): Verdict => {
      const r = lireCouple(rep)
      if (!r) return { ok: false, err: 'fonctions-placement' }
      if (egal(r[0], x) && egal(r[1], y)) return { ok: true }
      if (egal(r[0], y) && egal(r[1], x)) return { ok: false, err: 'fonctions-inversion' }
      if (niv >= 2 && autres.some((p) => egal(p[0], r[0]) && egal(p[1], r[1]))) return { ok: false, err: 'fonctions-colonne' }
      return { ok: false, err: 'fonctions-placement' }
    },
    explication: `${niv <= 1 ? '' : `Dans le tableau, la colonne « ${nb(x)} » donne ${nb(y)}. `}La première valeur, ${nb(x)}, est l'abscisse : on la repère sur l'axe horizontal (${s.axeX}). La seconde, ${nb(y)}, est l'ordonnée : on la repère sur l'axe vertical (${s.axeY}). Le point a pour coordonnées (${nb(x)} ; ${nb(y)}).`,
    indice: 'Avance d\'abord sur l\'axe horizontal, puis monte ou descends. Regarde bien ce que vaut une graduation.',
  }
}

// ───────────────────────── Objectif 2 : produire un tableau de valeurs à partir d'une situation ─────────────────────────

interface Regle {
  texte: string; nomX: string; nomY: string; u: string
  f: (x: number) => number
  pool: number[]
  expl: (x: number, y: number) => string
  pieges: (x: number) => [number, string][]
  ecrire?: (y: number) => string
}

const fois = (a: number, texte: string, nomX: string, nomY: string, u: string, pool: number[], expl: (x: number, y: number) => string, autres: (x: number) => [number, string][] = () => []): Regle => ({
  texte, nomX, nomY, u, f: (x) => a * x, pool, expl, pieges: (x) => [[x + a, 'fonctions-addition'], ...autres(x)],
})

const REGLES: Record<number, (() => Regle)[]> = {
  1: [
    () => { const a = alea(2, 5); return fois(a, `À la fête foraine, un tour de manège coûte ${a} €.`, 'Nombre de tours', 'Prix à payer (€)', '€', entiers(2, 10), (x, y) => `Chaque tour coûte ${a} € : pour ${x} tours, on paie ${x} × ${a} = ${y} €.`) },
    () => fois(4, 'Le périmètre d\'un carré dépend de la longueur de son côté.', 'Côté (cm)', 'Périmètre (cm)', 'cm', entiers(2, 12), (x, y) => `Un carré a 4 côtés de même longueur : pour un côté de ${x} cm, le périmètre est 4 × ${x} = ${y} cm.`, (x) => [[x * x, 'modele'], [2 * x, 'modele']]),
    () => { const a = choix([5, 10, 20, 50]); return fois(a, `Dans un jeu vidéo, chaque étoile ramassée rapporte ${a} points.`, 'Étoiles ramassées', 'Points gagnés', 'points', [...entiers(2, 10), 12, 20], (x, y) => `Chaque étoile rapporte ${a} points : pour ${x} étoiles, on gagne ${x} × ${a} = ${nb(y)} points.`) },
    () => { const a = choix([6, 8, 12, 15, 20]); return fois(a, `Un rover roule à vitesse constante : il parcourt ${a} m chaque minute.`, 'Durée (min)', 'Distance (m)', 'm', entiers(2, 10), (x, y) => `Chaque minute, le rover parcourt ${a} m : en ${x} min, il parcourt ${x} × ${a} = ${y} m.`) },
    () => fois(3, 'Un triangle équilatéral a trois côtés de même longueur. Son périmètre dépend de la longueur de son côté.', 'Côté (cm)', 'Périmètre (cm)', 'cm', entiers(2, 12), (x, y) => `Les 3 côtés ont la même longueur : pour un côté de ${x} cm, le périmètre est 3 × ${x} = ${y} cm.`),
    () => { const a = choix([20, 25, 30]); return fois(a, `Une légion romaine en marche parcourt ${a} km par jour.`, 'Nombre de jours', 'Distance (km)', 'km', [...entiers(2, 8), 10], (x, y) => `Chaque jour, la légion parcourt ${a} km : en ${x} jours, elle parcourt ${x} × ${a} = ${y} km.`) },
    () => { const a = alea(2, 4); return fois(a, `Au marché, les pommes coûtent ${a} € le kilogramme.`, 'Masse (kg)', 'Prix (€)', '€', entiers(2, 10), (x, y) => `Chaque kilogramme coûte ${a} € : pour ${x} kg, on paie ${x} × ${a} = ${y} €.`) },
  ],
  2: [
    () => {
      const a = alea(2, 5), b = choix([10, 15, 20, 30])
      return { texte: `Un club de foot demande ${b} € pour la licence, puis ${a} € par entraînement.`, nomX: 'Nombre d\'entraînements', nomY: 'Prix total (€)', u: '€', f: (x) => b + a * x, pool: [...entiers(2, 10), 20],
        expl: (x, y) => `La licence se paie une seule fois, et chaque entraînement coûte ${a} € : pour ${x} entraînements, ${b} + ${x} × ${a} = ${b} + ${a * x} = ${y} €.`,
        pieges: (x) => [[a * x, 'fonctions-fixe'], [(a + b) * x, 'fonctions-fixe'], [a + b + x, 'fonctions-addition']] }
    },
    () => {
      const a = alea(2, 4), b = alea(3, 9)
      return { texte: `Un plant de haricot mesure ${b} cm quand on le repique. Ensuite, il grandit de ${a} cm par jour.`, nomX: 'Nombre de jours', nomY: 'Hauteur (cm)', u: 'cm', f: (x) => b + a * x, pool: entiers(2, 10),
        expl: (x, y) => `En ${x} jours, le plant grandit de ${x} × ${a} = ${a * x} cm. Il mesure alors ${b} + ${a * x} = ${y} cm.`,
        pieges: (x) => [[a * x, 'fonctions-fixe'], [(a + b) * x, 'fonctions-fixe'], [a + b + x, 'fonctions-addition']] }
    },
    () => {
      const a = alea(2, 5), b = choix([60, 80, 100, 120])
      return { texte: `Une cuve contient ${b} L d'eau. Quand on ouvre la vanne, il s'en écoule ${a} L chaque minute.`, nomX: 'Temps (min)', nomY: 'Volume restant (L)', u: 'L', f: (x) => b - a * x, pool: entiers(2, 10),
        expl: (x, y) => `En ${x} min, il s'écoule ${x} × ${a} = ${a * x} L. Il reste ${b} − ${a * x} = ${y} L.`,
        pieges: (x) => [[b + a * x, 'modele'], [a * x, 'fonctions-fixe'], [b - a - x, 'fonctions-addition']] }
    },
    () => {
      const a = choix([5, 10, 20]), b = choix([50, 100, 150])
      return { texte: `Dans un jeu, tu commences la partie avec ${b} points. Chaque pièce d'or ramassée rapporte ${a} points.`, nomX: 'Pièces ramassées', nomY: 'Score', u: 'points', f: (x) => b + a * x, pool: entiers(2, 10),
        expl: (x, y) => `${x} pièces rapportent ${x} × ${a} = ${a * x} points, qui s'ajoutent aux ${b} points du départ : ${b} + ${a * x} = ${y} points.`,
        pieges: (x) => [[a * x, 'fonctions-fixe'], [(a + b) * x, 'fonctions-fixe'], [a + b + x, 'fonctions-addition']] }
    },
    () => {
      const a = alea(2, 3), b = choix([20, 24, 30])
      return { texte: `Une bougie mesure ${b} cm. Une fois allumée, elle raccourcit de ${a} cm par heure.`, nomX: 'Temps (h)', nomY: 'Hauteur (cm)', u: 'cm', f: (x) => b - a * x, pool: entiers(2, 6),
        expl: (x, y) => `En ${x} h, la bougie raccourcit de ${x} × ${a} = ${a * x} cm. Elle mesure alors ${b} − ${a * x} = ${y} cm.`,
        pieges: (x) => [[b + a * x, 'modele'], [a * x, 'fonctions-fixe'], [b - a - x, 'fonctions-addition']] }
    },
    () => {
      const a = alea(2, 3), b = alea(4, 6)
      return { texte: `Un taxi fait payer ${b} € de prise en charge, puis ${a} € par kilomètre.`, nomX: 'Distance (km)', nomY: 'Prix (€)', u: '€', f: (x) => b + a * x, pool: [...entiers(2, 10), 12, 15, 20],
        expl: (x, y) => `La prise en charge se paie une seule fois, et chaque kilomètre coûte ${a} € : pour ${x} km, ${b} + ${x} × ${a} = ${b} + ${a * x} = ${y} €.`,
        pieges: (x) => [[a * x, 'fonctions-fixe'], [(a + b) * x, 'fonctions-fixe'], [a + b + x, 'fonctions-addition']] }
    },
  ],
  3: [
    () => {
      const a = choix([2.5, 3.5, 4.5, 1.8, 2.4, 3.2])
      return { texte: `Au marché, les cerises coûtent ${prix(a)} € le kilogramme.`, nomX: 'Masse (kg)', nomY: 'Prix (€)', u: '€', f: (x) => arrondi(a * x), pool: [0.5, 1.5, 2, 2.5, 3, 4, 5, 10], ecrire: prix,
        expl: (x, y) => `Chaque kilogramme coûte ${prix(a)} € : pour ${nb(x)} kg, on paie ${nb(x)} × ${prix(a)} = ${prix(y)} €.`,
        pieges: (x) => [[arrondi(x + a), 'fonctions-addition']] }
    },
    () => ({ texte: 'L\'aire d\'un carré dépend de la longueur de son côté.', nomX: 'Côté (cm)', nomY: 'Aire (cm²)', u: 'cm²', f: (x) => arrondi(x * x), pool: [...entiers(3, 12), 0.5, 1.5, 2.5],
      expl: (x, y) => `L'aire d'un carré est côté × côté : pour un côté de ${nb(x)} cm, ${nb(x)} × ${nb(x)} = ${nb(y)} cm².`,
      pieges: (x) => [[2 * x, 'fonctions-double'], [4 * x, 'modele']] }),
    () => {
      const l = alea(2, 6)
      return { texte: `Un rectangle a une largeur de ${l} cm. Son périmètre dépend de sa longueur.`, nomX: 'Longueur (cm)', nomY: 'Périmètre (cm)', u: 'cm', f: (x) => 2 * (x + l), pool: entiers(l + 1, l + 10),
        expl: (x, y) => `Le périmètre d'un rectangle est 2 × (longueur + largeur) : pour une longueur de ${x} cm, 2 × (${x} + ${l}) = 2 × ${x + l} = ${y} cm.`,
        pieges: (x) => [[x + l, 'modele'], [x * l, 'modele'], [2 * x + l, 'fonctions-priorite']] }
    },
    () => {
      const a = choix([1.5, 2.5, 0.5]), b = choix([4, 6, 10])
      return { texte: `Une salle de jeux fait payer ${b} € d'entrée, puis ${prix(a)} € par partie.`, nomX: 'Nombre de parties', nomY: 'Prix total (€)', u: '€', f: (x) => arrondi(b + a * x), pool: [2, 3, 4, 5, 6, 8, 10], ecrire: prix,
        expl: (x, y) => `L'entrée se paie une seule fois, et chaque partie coûte ${prix(a)} € : pour ${x} parties, ${b} + ${x} × ${prix(a)} = ${b} + ${prix(a * x)} = ${prix(y)} €.`,
        pieges: (x) => [[arrondi(a * x), 'fonctions-fixe'], [arrondi((a + b) * x), 'fonctions-fixe'], [arrondi(a + b + x), 'fonctions-addition']] }
    },
    () => {
      const a = choix([1.5, 2.5]), b = choix([40, 50, 60])
      return { texte: `Une cuve contient ${b} L d'eau. Quand on ouvre la vanne, il s'en écoule ${nb(a)} L chaque minute.`, nomX: 'Temps (min)', nomY: 'Volume restant (L)', u: 'L', f: (x) => arrondi(b - a * x), pool: [2, 4, 6, 8, 10, 12],
        expl: (x, y) => `En ${x} min, il s'écoule ${x} × ${nb(a)} = ${nb(a * x)} L. Il reste ${b} − ${nb(a * x)} = ${nb(y)} L.`,
        pieges: (x) => [[arrondi(b + a * x), 'modele'], [arrondi(a * x), 'fonctions-fixe']] }
    },
  ],
}

const tableauSituation: Generateur = (niv) => {
  const r = choix(REGLES[Math.min(3, Math.max(1, niv))])()
  const ecrire = r.ecrire ?? ((v: number) => nb(v))
  const xs = melange(r.pool).slice(0, 4).sort((a, b) => a - b)
  const i = alea(0, 3), x = xs[i], y = r.f(x)
  return qNombre({
    gen: 'tableau-situation', obj: 2,
    consigne: `${r.texte} Complète la case « ? » de ce tableau de valeurs.`,
    figure: { type: 'tableau', premiereColonneEnTete: true, lignes: [[r.nomX, ...xs.map((v) => nb(v))], [r.nomY, ...xs.map((v, k) => (k === i ? '?' : ecrire(r.f(v))))]] },
    valeur: y, unite: r.u, attendu: `${ecrire(y)} ${r.u}`,
    piege: piegeListe(r.pieges(x)),
    explication: r.expl(x, y),
    indice: 'Les autres colonnes sont déjà remplies : sers-t\'en pour vérifier ta méthode.',
  })
}

// ───────────────────────── Objectif 6 : de la formule au tableau de valeurs ─────────────────────────

interface Formule {
  ecrit: string
  /** Ce que la formule donne : « le prix p (en €) d'un abonnement en fonction du nombre n de mois ». */
  sens: string
  v: string; s: string
  tx: string; ty: string; u: string
  f: (x: number) => number
  pool: number[]
  /** Le calcul détaillé, sans le résultat : « 3 × 4 + 5 = 12 + 5 ». */
  detail: (x: number) => string
  pieges: (x: number) => [number, string][]
  ecrire?: (y: number) => string
}

const FORMULES: Record<number, (() => Formule)[]> = {
  1: [
    () => { const a = alea(2, 5); return { ecrit: `p = ${a} × n`, sens: 'le prix p (en €) à payer pour n tickets de tombola', v: 'n', s: 'p', tx: 'n (tickets)', ty: 'p (€)', u: '€', f: (x) => a * x, pool: [...entiers(2, 10), 12, 20], detail: (x) => `${a} × ${x}`, pieges: (x) => [[a + x, 'fonctions-addition']] } },
    () => ({ ecrit: 'P = 4 × c', sens: 'le périmètre P (en cm) d\'un carré en fonction de la longueur c (en cm) de son côté', v: 'c', s: 'P', tx: 'c (cm)', ty: 'P (cm)', u: 'cm', f: (x) => 4 * x, pool: entiers(2, 12), detail: (x) => `4 × ${x}`, pieges: (x) => [[4 + x, 'fonctions-addition']] }),
    () => { const a = choix([5, 8, 12]); return { ecrit: `d = ${a} × t`, sens: 'la distance d (en km) parcourue par un vaisseau en fonction de la durée t (en s) du trajet', v: 't', s: 'd', tx: 't (s)', ty: 'd (km)', u: 'km', f: (x) => a * x, pool: [...entiers(2, 10), 20, 60], detail: (x) => `${a} × ${x}`, pieges: (x) => [[a + x, 'fonctions-addition']] } },
    () => { const a = choix([10, 20, 50]); return { ecrit: `s = ${a} × n`, sens: 'le score s d\'un joueur en fonction du nombre n d\'ennemis vaincus', v: 'n', s: 's', tx: 'n (ennemis)', ty: 's (points)', u: 'points', f: (x) => a * x, pool: [...entiers(2, 10), 12, 15], detail: (x) => `${a} × ${x}`, pieges: (x) => [[a + x, 'fonctions-addition']] } },
    () => { const a = choix([20, 25, 30]); return { ecrit: `m = ${a} × n`, sens: 'la masse m (en g) de farine nécessaire pour préparer n crêpes', v: 'n', s: 'm', tx: 'n (crêpes)', ty: 'm (g)', u: 'g', f: (x) => a * x, pool: [2, 4, 5, 6, 8, 10, 12, 20], detail: (x) => `${a} × ${x}`, pieges: (x) => [[a + x, 'fonctions-addition']] } },
  ],
  2: [
    () => { const a = alea(2, 6), b = choix([5, 8, 10, 12]); return { ecrit: `p = ${a} × n + ${b}`, sens: 'le prix p (en €) d\'un abonnement en fonction du nombre n de mois', v: 'n', s: 'p', tx: 'n (mois)', ty: 'p (€)', u: '€', f: (x) => a * x + b, pool: [...entiers(2, 10), 12], detail: (x) => `${a} × ${x} + ${b} = ${a * x} + ${b}`, pieges: (x) => [[a * (x + b), 'fonctions-priorite'], [a + x + b, 'fonctions-addition']] } },
    () => { const a = alea(2, 4), b = alea(3, 9); return { ecrit: `h = ${a} × j + ${b}`, sens: 'la hauteur h (en cm) d\'une plante en fonction du nombre j de jours écoulés', v: 'j', s: 'h', tx: 'j (jours)', ty: 'h (cm)', u: 'cm', f: (x) => a * x + b, pool: entiers(2, 10), detail: (x) => `${a} × ${x} + ${b} = ${a * x} + ${b}`, pieges: (x) => [[a * (x + b), 'fonctions-priorite'], [a + x + b, 'fonctions-addition']] } },
    () => { const a = alea(2, 5), b = choix([60, 80, 100]); return { ecrit: `v = ${b} − ${a} × t`, sens: 'le volume v (en L) d\'eau restant dans une cuve en fonction du temps t (en min)', v: 't', s: 'v', tx: 't (min)', ty: 'v (L)', u: 'L', f: (x) => b - a * x, pool: entiers(2, 10), detail: (x) => `${b} − ${a} × ${x} = ${b} − ${a * x}`, pieges: (x) => [[(b - a) * x, 'fonctions-priorite']] } },
    () => { const a = choix([5, 10, 20]), b = choix([50, 100]); return { ecrit: `s = ${a} × n + ${b}`, sens: 'le score s d\'un joueur en fonction du nombre n de pièces d\'or ramassées', v: 'n', s: 's', tx: 'n (pièces)', ty: 's (points)', u: 'points', f: (x) => a * x + b, pool: entiers(2, 10), detail: (x) => `${a} × ${x} + ${b} = ${a * x} + ${b}`, pieges: (x) => [[a * (x + b), 'fonctions-priorite'], [a + x + b, 'fonctions-addition']] } },
    () => { const a = alea(2, 3), b = choix([20, 24, 30]); return { ecrit: `h = ${b} − ${a} × t`, sens: 'la hauteur h (en cm) d\'une bougie en fonction du temps t (en h) écoulé depuis qu\'on l\'a allumée', v: 't', s: 'h', tx: 't (h)', ty: 'h (cm)', u: 'cm', f: (x) => b - a * x, pool: entiers(2, 6), detail: (x) => `${b} − ${a} × ${x} = ${b} − ${a * x}`, pieges: (x) => [[(b - a) * x, 'fonctions-priorite']] } },
  ],
  3: [
    () => { const a = choix([2.5, 3.5, 4.5, 1.8, 2.4, 3.2]); return { ecrit: `p = ${nb(a)} × m`, sens: 'le prix p (en €) à payer en fonction de la masse m (en kg) de cerises achetées', v: 'm', s: 'p', tx: 'm (kg)', ty: 'p (€)', u: '€', f: (x) => arrondi(a * x), pool: [0.5, 1.5, 2, 2.5, 3, 4, 5, 10], detail: (x) => `${nb(a)} × ${nb(x)}`, pieges: (x) => [[arrondi(a + x), 'fonctions-addition']], ecrire: prix } },
    () => ({ ecrit: 'A = c × c', sens: 'l\'aire A (en cm²) d\'un carré en fonction de la longueur c (en cm) de son côté', v: 'c', s: 'A', tx: 'c (cm)', ty: 'A (cm²)', u: 'cm²', f: (x) => arrondi(x * x), pool: [...entiers(3, 12), 0.5, 1.5, 2.5], detail: (x) => `${nb(x)} × ${nb(x)}`, pieges: (x) => [[2 * x, 'fonctions-double']] }),
    () => { const l = alea(2, 6); return { ecrit: `P = 2 × (L + ${l})`, sens: `le périmètre P (en cm) d'un rectangle de largeur ${l} cm en fonction de sa longueur L (en cm)`, v: 'L', s: 'P', tx: 'L (cm)', ty: 'P (cm)', u: 'cm', f: (x) => 2 * (x + l), pool: entiers(l + 1, l + 10), detail: (x) => `2 × (${x} + ${l}) = 2 × ${x + l}`, pieges: (x) => [[2 * x + l, 'fonctions-priorite']] } },
    () => { const t0 = choix([12, 18, 24]); return { ecrit: `T = ${t0} − 6 × a`, sens: 'la température T (en °C) mesurée par un ballon-sonde en fonction de son altitude a (en km)', v: 'a', s: 'T', tx: 'a (km)', ty: 'T (°C)', u: '°C', f: (x) => t0 - 6 * x, pool: entiers(1, 8), detail: (x) => `${t0} − 6 × ${x} = ${t0} − ${6 * x}`, pieges: (x) => [[(t0 - 6) * x, 'fonctions-priorite']] } },
    () => { const a = choix([1.5, 2.5, 0.5]), b = choix([4, 6, 10]); return { ecrit: `p = ${nb(a)} × n + ${b}`, sens: 'le prix p (en €) payé dans une salle de jeux en fonction du nombre n de parties', v: 'n', s: 'p', tx: 'n (parties)', ty: 'p (€)', u: '€', f: (x) => arrondi(a * x + b), pool: [2, 3, 4, 5, 6, 8, 10], detail: (x) => `${nb(a)} × ${x} + ${b} = ${prix(a * x)} + ${b}`, pieges: (x) => [[arrondi(a * (x + b)), 'fonctions-priorite']], ecrire: prix } },
  ],
}

const formuleDe = (niv: number) => choix(FORMULES[Math.min(3, Math.max(1, niv))])()

const formuleValeur: Generateur = (niv) => {
  const F = formuleDe(niv)
  const ecrire = F.ecrire ?? ((v: number) => nb(v))
  const xs = melange(F.pool).slice(0, 4).sort((a, b) => a - b)
  const i = alea(0, 3), x = xs[i], y = F.f(x)
  return qNombre({
    gen: 'formule-valeur', obj: 6,
    consigne: `La formule ${F.ecrit} donne ${F.sens}. Complète la case « ? » du tableau de valeurs.`,
    figure: { type: 'tableau', premiereColonneEnTete: true, lignes: [[F.tx, ...xs.map((v) => nb(v))], [F.ty, ...xs.map((v, k) => (k === i ? '?' : ecrire(F.f(v))))]] },
    valeur: y, unite: F.u, attendu: `${ecrire(y)} ${F.u}`,
    piege: piegeListe(F.pieges(x)),
    explication: `On remplace ${F.v} par ${nb(x)} dans la formule : ${F.s} = ${F.detail(x)} = ${ecrire(y)}.`,
    indice: `Dans la formule, remplace la lettre ${F.v} par sa valeur, puis calcule.`,
  })
}

/** Un tableau rempli par un cadet, avec une seule valeur fausse : il faut refaire les calculs pour la trouver. */
const formuleErreur: Generateur = (niv) => {
  const F = formuleDe(niv)
  const ecrire = F.ecrire ?? ((v: number) => nb(v))
  const xs = melange(F.pool).slice(0, 4).sort((a, b) => a - b)
  const i = alea(0, 3), x = xs[i], y = F.f(x)
  // La valeur fausse : une erreur typique si possible, et jamais un nombre déjà présent dans le tableau.
  const libre = (v: number) => v > 0 && !xs.some((u) => egal(F.f(u), v))
  const typiques = F.pieges(x).map(([v]) => v).filter(libre)
  const faux = typiques.length && pile() ? choix(typiques) : melange([1, 2, 10, 3]).map((d) => arrondi(y + d)).find(libre) ?? arrondi(y + 0.5)
  const montre = (k: number) => (k === i ? faux : F.f(xs[k]))
  const phrase = (k: number) => `${F.v} = ${nb(xs[k])} donne ${F.s} = ${ecrire(montre(k))}`
  return {
    gen: 'formule-erreur', obj: O(6), kind: 'qcm',
    consigne: `Un cadet a rempli ce tableau de valeurs avec la formule ${F.ecrit}. Une seule valeur est fausse : laquelle ?`,
    figure: { type: 'tableau', premiereColonneEnTete: true, lignes: [[F.tx, ...xs.map((v) => nb(v))], [F.ty, ...xs.map((_, k) => ecrire(montre(k)))]] },
    choix: xs.map((_, k) => phrase(k)), attendu: phrase(i),
    verifier: qcm(phrase(i), 'calcul'),
    explication: `Pour ${F.v} = ${nb(x)}, la formule donne ${F.s} = ${F.detail(x)} = ${ecrire(y)}, et non ${ecrire(faux)}. Les trois autres valeurs sont justes.`,
    indice: 'Refais le calcul de chaque colonne avec la formule.',
  }
}

// ───────────────────────── Objectif 7 : produire une formule ─────────────────────────

type Fonction = (x: number) => number
const ESSAIS = [2, 3, -1.5, 0.5, 7, 10]
const memes = (f: Fonction, g: Fonction) => ESSAIS.every((x) => Math.abs(f(x) - g(x)) < 1e-6)

/**
 * Vérifie une formule tapée par l'élève : « 3 × n + 5 », « p = 3n + 5 », « 5 + n x 3 »…
 * La lettre x, quand elle n'est pas la variable, est lue comme un signe de multiplication.
 */
function verifierFormule(f: Fonction, variable: string, piege: (g: Fonction) => string | undefined) {
  return (rep: string): Verdict => {
    const morceaux = rep.replace(/€|euros?/gi, '').split('=').map((m) => (variable.toLowerCase() === 'x' ? m : m.replace(/x/gi, '×')))
    const lisible = [...morceaux].reverse().find((m) => analyser(m, variable))
    if (lisible === undefined) return { ok: false, err: 'fonctions-ecriture' }
    return expression(f, { variable, err: 'fonctions-formule', piege })(lisible)
  }
}

interface Situation { texte: string; demande: string; v: string; s: string; f: Fonction; attendu: string; faux: [Fonction, string][]; expl: string }

const produit = (a: number, texte: string, demande: string, v: string, s: string, expl: string, autres: [Fonction, string][] = []): Situation => ({
  texte, demande, v, s, f: (x) => a * x, attendu: `${s} = ${nb(a)} × ${v}`, faux: [[(x) => x + a, 'fonctions-addition'], ...autres], expl,
})
/** Une partie fixe b, plus a à chaque fois. */
const fixePlus = (a: number, b: number, texte: string, demande: string, v: string, s: string, expl: string): Situation => ({
  texte, demande, v, s, f: (x) => a * x + b, attendu: `${s} = ${a} × ${v} + ${b}`, expl,
  faux: [[(x) => a * x, 'fonctions-fixe'], [(x) => (a + b) * x, 'fonctions-fixe'], [(x) => b * x + a, 'fonctions-fixe'], [(x) => x + a + b, 'fonctions-addition']],
})
/** Un stock b, dont on retire a à chaque fois. */
const fixeMoins = (a: number, b: number, texte: string, demande: string, v: string, s: string, expl: string): Situation => ({
  texte, demande, v, s, f: (x) => b - a * x, attendu: `${s} = ${b} − ${nb(a)} × ${v}`, expl,
  faux: [[(x) => b + a * x, 'modele'], [(x) => a * x - b, 'modele'], [(x) => a * x, 'fonctions-fixe'], [(x) => (b - a) * x, 'fonctions-fixe'], [(x) => b - a - x, 'fonctions-addition']],
})

const SITUATIONS: Record<number, (() => Situation)[]> = {
  1: [
    () => { const a = alea(2, 5); return produit(a, `À la fête foraine, un tour de manège coûte ${a} €.`, 'Écris une formule qui donne le prix p (en €) de n tours de manège.', 'n', 'p', `Chaque tour coûte ${a} € : pour n tours, on paie n fois ${a} €, soit ${a} × n.`) },
    () => produit(4, 'Un carré a pour côté c (en cm).', 'Écris une formule qui donne son périmètre P (en cm) en fonction de c.', 'c', 'P', 'Un carré a 4 côtés de même longueur c : son périmètre est 4 × c.', [[(x) => x * x, 'modele']]),
    () => { const a = choix([6, 8, 12, 15, 20]); return produit(a, `Un rover roule à vitesse constante : il parcourt ${a} m chaque minute.`, 'Écris une formule qui donne la distance d (en m) parcourue en t minutes.', 't', 'd', `Chaque minute, le rover parcourt ${a} m : en t minutes, il parcourt t fois ${a} m, soit ${a} × t.`) },
    () => { const a = choix([5, 10, 20, 50]); return produit(a, `Dans un jeu vidéo, chaque ennemi vaincu rapporte ${a} points.`, 'Écris une formule qui donne le score s obtenu pour n ennemis vaincus.', 'n', 's', `Chaque ennemi rapporte ${a} points : pour n ennemis, le score est n fois ${a}, soit ${a} × n.`) },
    () => { const a = choix([20, 25, 30]); return produit(a, `Une recette demande ${a} g de farine par crêpe.`, 'Écris une formule qui donne la masse m (en g) de farine nécessaire pour n crêpes.', 'n', 'm', `Il faut ${a} g pour chaque crêpe : pour n crêpes, il faut n fois ${a} g, soit ${a} × n.`) },
    () => { const a = choix([20, 25, 30]); return produit(a, `Une légion romaine en marche parcourt ${a} km par jour.`, 'Écris une formule qui donne la distance d (en km) parcourue en j jours.', 'j', 'd', `Chaque jour, la légion parcourt ${a} km : en j jours, elle parcourt j fois ${a} km, soit ${a} × j.`) },
    () => produit(3, 'Un triangle équilatéral a pour côté c (en cm).', 'Écris une formule qui donne son périmètre P (en cm) en fonction de c.', 'c', 'P', 'Un triangle équilatéral a 3 côtés de même longueur c : son périmètre est 3 × c.'),
  ],
  2: [
    () => { const a = alea(2, 6), b = choix([8, 10, 12, 15]); return fixePlus(a, b, `Un jeu en ligne fait payer ${b} € d'inscription, puis ${a} € par mois.`, 'Écris une formule qui donne le prix total p (en €) pour n mois.', 'n', 'p', `Les n mois coûtent ${a} × n. L'inscription, payée une seule fois, s'ajoute : ${a} × n + ${b}.`) },
    () => { const a = alea(4, 7), b = alea(2, 3); return fixePlus(a, b, `Au bowling, on paie ${b} € pour louer les chaussures, puis ${a} € par partie.`, 'Écris une formule qui donne le prix total p (en €) pour n parties.', 'n', 'p', `Les n parties coûtent ${a} × n. La location des chaussures, payée une seule fois, s'ajoute : ${a} × n + ${b}.`) },
    () => { const a = alea(2, 4), b = alea(5, 9); return fixePlus(a, b, `Un plant de haricot mesure ${b} cm quand on le repique, puis il grandit de ${a} cm par jour.`, 'Écris une formule qui donne la hauteur h (en cm) du plant au bout de j jours.', 'j', 'h', `En j jours, le plant grandit de ${a} × j. On ajoute sa hauteur de départ : ${a} × j + ${b}.`) },
    () => { const a = choix([5, 10, 20]), b = choix([50, 100, 150]); return fixePlus(a, b, `Dans un jeu, tu commences avec ${b} points, et chaque pièce d'or ramassée rapporte ${a} points.`, 'Écris une formule qui donne ton score s quand tu as ramassé n pièces.', 'n', 's', `Les n pièces rapportent ${a} × n. On ajoute les ${b} points du départ : ${a} × n + ${b}.`) },
    () => { const a = alea(2, 3), b = alea(4, 6); return fixePlus(a, b, `Un taxi fait payer ${b} € de prise en charge, puis ${a} € par kilomètre.`, 'Écris une formule qui donne le prix p (en €) d\'une course de d kilomètres.', 'd', 'p', `Les d kilomètres coûtent ${a} × d. La prise en charge, payée une seule fois, s'ajoute : ${a} × d + ${b}.`) },
  ],
  3: [
    () => { const a = alea(2, 5), b = choix([60, 80, 100, 120]); return fixeMoins(a, b, `Une cuve contient ${b} L d'eau. Quand on ouvre la vanne, il s'en écoule ${a} L chaque minute.`, 'Écris une formule qui donne le volume v (en L) d\'eau restant au bout de t minutes.', 't', 'v', `En t minutes, il s'écoule ${a} × t litres. On les retire des ${b} L du départ : ${b} − ${a} × t.`) },
    () => { const a = alea(2, 3), b = choix([20, 24, 30]); return fixeMoins(a, b, `Une bougie mesure ${b} cm. Une fois allumée, elle raccourcit de ${a} cm par heure.`, 'Écris une formule qui donne la hauteur h (en cm) de la bougie au bout de t heures.', 't', 'h', `En t heures, la bougie raccourcit de ${a} × t. On le retire de sa hauteur de départ : ${b} − ${a} × t.`) },
    () => { const a = alea(2, 4), b = choix([24, 30, 36, 40]); return fixeMoins(a, b, `Un archer part au combat avec ${b} flèches. À chaque salve, il en tire ${a}.`, 'Écris une formule qui donne le nombre r de flèches qui lui restent après n salves.', 'n', 'r', `En n salves, l'archer tire ${a} × n flèches. On les retire des ${b} flèches du départ : ${b} − ${a} × n.`) },
    () => { const a = choix([2.5, 3.5, 4.5, 1.8, 2.4]); return produit(a, `Au marché, les cerises coûtent ${prix(a)} € le kilogramme.`, 'Écris une formule qui donne le prix p (en €) de m kilogrammes de cerises.', 'm', 'p', `Chaque kilogramme coûte ${prix(a)} € : pour m kilogrammes, on paie ${nb(a)} × m.`) },
    () => {
      const l = alea(2, 6)
      return { texte: `Un rectangle a pour largeur ${l} cm et pour longueur L (en cm).`, demande: 'Écris une formule qui donne son périmètre P (en cm) en fonction de L.', v: 'L', s: 'P', f: (x) => 2 * (x + l), attendu: `P = 2 × (L + ${l})`,
        faux: [[(x) => x + l, 'modele'], [(x) => x * l, 'modele'], [(x) => 2 * x + l, 'fonctions-priorite']],
        expl: `Le périmètre d'un rectangle est 2 × (longueur + largeur), ici 2 × (L + ${l}). On peut aussi écrire 2 × L + ${2 * l}.` }
    },
    () => { const a = alea(3, 6), b = choix([40, 50, 60, 80]); return fixeMoins(a, b, `Tu as ${b} crédits galactiques. Chaque partie de simulateur en coûte ${a}.`, 'Écris une formule qui donne le nombre c de crédits qui te restent après n parties.', 'n', 'c', `Les n parties coûtent ${a} × n crédits. On les retire des ${b} crédits du départ : ${b} − ${a} × n.`) },
  ],
}

const formuleSituation: Generateur = (niv) => {
  const S = choix(SITUATIONS[Math.min(3, Math.max(1, niv))])()
  return {
    gen: 'formule-situation', obj: O(7), kind: 'texte',
    consigne: `${S.texte} ${S.demande}`,
    aide: `${S.s} = …`, touches: [S.v, '×', '+', '−', '(', ')'],
    attendu: S.attendu,
    verifier: verifierFormule(S.f, S.v, (g) => S.faux.find(([h]) => memes(g, h))?.[1]),
    explication: `${S.expl} La formule : ${S.attendu}.`,
    indice: `Essaie d'abord avec des nombres : que vaut ${S.s} quand ${S.v} = 1 ? quand ${S.v} = 2 ? Quel calcul as-tu fait ?`,
  }
}

/** La machine : elle transforme une entrée e en une sortie s. On cherche sa formule à partir de son tableau de valeurs. */
const formuleMachine: Generateur = (niv) => {
  const debut = 'Une machine transforme chaque nombre qu\'on lui donne (l\'entrée e) en un autre nombre (la sortie s).'
  const tableau = (xs: number[], f: Fonction): Figure => ({ type: 'tableau', premiereColonneEnTete: true, lignes: [['Entrée e', ...xs.map((v) => nb(v))], ['Sortie s', ...xs.map((v) => nb(f(v)))]] })
  const calculs = (xs: number[], ecrit: (x: number) => string, f: Fonction) => xs.map((x) => `${ecrit(x)} = ${nb(f(x))}`).join(' ; ')

  if (niv <= 1) {
    // Deux mauvaises formules qui marchent chacune pour une seule colonne : il faut en tester au moins deux.
    if (pile()) {
      const a = alea(3, 6), xs = [choix([2, 3]), ...melange(entiers(4, 10)).slice(0, 3)].sort((p, q) => p - q)
      const f: Fonction = (x) => a * x, x0 = xs[0], x3 = xs[3]
      const bonne = `s = ${a} × e`, f1 = `s = e + ${(a - 1) * x0}`, f2 = `s = e + ${(a - 1) * x3}`
      return {
        gen: 'formule-machine', obj: O(7), kind: 'qcm', figure: tableau(xs, f),
        consigne: `${debut} Quelle formule correspond à ce tableau de valeurs ?`,
        choix: melange([bonne, f1, f2]), attendu: bonne, verifier: qcm(bonne, 'fonctions-une-colonne'),
        explication: `Une formule doit marcher pour toutes les colonnes. Avec ${bonne} : ${calculs(xs, (x) => `${a} × ${x}`, f)}. Tout est juste. La formule ${f1} ne marche que pour l'entrée ${x0} : pour l'entrée ${xs[1]}, elle donnerait ${xs[1] + (a - 1) * x0} au lieu de ${a * xs[1]}.`,
        indice: 'Teste chaque formule sur au moins deux colonnes du tableau.',
      }
    }
    const [x0, x1, b] = choix([[2, 3, 6], [2, 3, 12], [2, 4, 4], [2, 4, 8], [2, 4, 12], [3, 6, 6], [3, 6, 12], [2, 5, 10]])
    const xs = [x0, x1, ...melange(entiers(7, 12)).slice(0, 2)].sort((p, q) => p - q)
    const f: Fonction = (x) => x + b
    const bonne = `s = e + ${b}`, f1 = `s = ${(x0 + b) / x0} × e`, f2 = `s = ${(x1 + b) / x1} × e`
    return {
      gen: 'formule-machine', obj: O(7), kind: 'qcm', figure: tableau(xs, f),
      consigne: `${debut} Quelle formule correspond à ce tableau de valeurs ?`,
      choix: melange([bonne, f1, f2]), attendu: bonne, verifier: qcm(bonne, 'fonctions-une-colonne'),
      explication: `Une formule doit marcher pour toutes les colonnes. Avec ${bonne} : ${calculs(xs, (x) => `${x} + ${b}`, f)}. Tout est juste. La formule ${f1} ne marche que pour l'entrée ${x0} : pour l'entrée ${x1}, elle donnerait ${((x0 + b) / x0) * x1} au lieu de ${x1 + b}.`,
      indice: 'Teste chaque formule sur au moins deux colonnes du tableau.',
    }
  }

  if (niv === 2) {
    const sorte = choix(['fois', 'plus', 'moins'])
    const k = sorte === 'fois' ? alea(3, 9) : alea(3, 12)
    const xs = melange(sorte === 'moins' ? entiers(k + 1, k + 12) : entiers(1, 10)).slice(0, 4).sort((p, q) => p - q)
    const f: Fonction = sorte === 'fois' ? (x) => k * x : sorte === 'plus' ? (x) => x + k : (x) => x - k
    const bonne = sorte === 'fois' ? `s = ${k} × e` : sorte === 'plus' ? `s = e + ${k}` : `s = e − ${k}`
    const ecrit = (x: number) => (sorte === 'fois' ? `${k} × ${x}` : sorte === 'plus' ? `${x} + ${k}` : `${x} − ${k}`)
    return {
      gen: 'formule-machine', obj: O(7), kind: 'texte', figure: tableau(xs, f),
      consigne: `${debut} Écris la formule qui correspond à ce tableau de valeurs.`,
      aide: 's = …', touches: ['e', '×', '+', '−'],
      attendu: bonne,
      verifier: verifierFormule(f, 'e', (g) => (xs.some((x) => Math.abs(g(x) - f(x)) < 1e-6) ? 'fonctions-une-colonne' : undefined)),
      explication: `Dans chaque colonne, ${sorte === 'fois' ? `la sortie est ${k} fois l'entrée` : sorte === 'plus' ? `la sortie vaut l'entrée plus ${k}` : `la sortie vaut l'entrée moins ${k}`} : ${calculs(xs, ecrit, f)}. La formule : ${bonne}.`,
      indice: 'Cherche une opération qui marche pour la première colonne, puis vérifie-la sur les autres. Si elle échoue, essaies-en une autre.',
    }
  }

  // Niveau 3 : deux opérations. Les trois mauvaises formules donnent toutes la bonne sortie pour l'entrée 1.
  const a = alea(2, 5), b = choix(entiers(2, 9).filter((v) => v !== a))
  const xs = [1, ...melange(entiers(2, 8)).slice(0, 3)].sort((p, q) => p - q)
  const f: Fonction = (x) => a * x + b
  const bonne = `s = ${a} × e + ${b}`
  const fausses = [`s = ${a + b} × e`, `s = e + ${a + b - 1}`, `s = ${b} × e + ${a}`]
  return {
    gen: 'formule-machine', obj: O(7), kind: 'qcm', figure: tableau(xs, f),
    consigne: `${debut} Quelle formule correspond à ce tableau de valeurs ?`,
    choix: melange([bonne, ...fausses]), attendu: bonne, verifier: qcm(bonne, 'fonctions-une-colonne'),
    explication: `Avec ${bonne} : ${calculs(xs, (x) => `${a} × ${x} + ${b}`, f)}. Tout est juste. Les trois autres formules donnent bien ${a + b} pour l'entrée 1, mais elles sont fausses dès l'entrée ${xs[1]} : une formule doit marcher pour toutes les colonnes.`,
    indice: 'Teste chaque formule sur au moins deux colonnes du tableau.',
  }
}

// ───────────────────────── Objectif 8 : reconnaître la proportionnalité sur un graphique ─────────────────────────

const REPONSES_PROP = [
  'Oui : les points sont sur une droite qui passe par l\'origine.',
  'Non : les points sont sur une droite, mais elle ne passe pas par l\'origine.',
  'Non : les points ne sont pas alignés.',
]

interface Allure { sorte: 'P' | 'D' | 'C'; enFonction: string; axeX: string; axeY: string; pts: Pt[]; pasY: number; expl: string }

/** Proportionnalité : y = a × x. */
const allureP = (): Allure => {
  const [enFonction, axeX, axeY, as] = choix<[string, string, string, number[]]>([
    ['le prix à payer en fonction de la masse de fruits achetée', 'masse (kg)', 'prix (€)', [2, 3, 4]],
    ['la distance parcourue par un rover en fonction du temps', 'temps (min)', 'distance (m)', [10, 20, 50]],
    ['le périmètre d\'un carré en fonction de la longueur de son côté', 'côté (cm)', 'périmètre (cm)', [4]],
    ['le nombre de points gagnés en fonction du nombre d\'étoiles ramassées', 'étoiles', 'points', [5, 10]],
  ])
  const a = choix(as)
  return { sorte: 'P', enFonction, axeX, axeY, pasY: a, pts: suite(6, (i) => [i, a * i] as Pt), expl: `Par exemple, les points (1 ; ${a}), (2 ; ${2 * a}) et (4 ; ${4 * a}) : on passe toujours de la première coordonnée à la seconde en multipliant par ${a}.` }
}
/** Droite qui ne passe pas par l'origine : y = a × x + b, ou une cuve qui se vide. « k » : à combien de graduations de l'origine elle coupe l'axe vertical. */
const allureD = (k: number): Allure => {
  if (pile() && pile()) {
    const u = choix([5, 10, 20]), haut = k + 5
    return { sorte: 'D', enFonction: 'le volume d\'eau restant dans une cuve en fonction du temps', axeX: 'temps (min)', axeY: 'volume (L)', pasY: u, pts: suite(6, (i) => [i, (haut - i) * u] as Pt), expl: `Au temps 0, la cuve contient déjà ${haut * u} L, et non 0 L.` }
  }
  const [enFonction, axeX, axeY, us, zero] = choix<[string, string, string, number[], (b: number) => string]>([
    ['le prix d\'un abonnement en fonction du nombre de mois', 'mois', 'prix (€)', [2, 5], (b) => `Pour 0 mois, on paie déjà ${b} € : ce sont les frais d'inscription.`],
    ['la hauteur d\'une plante en fonction du nombre de jours', 'jour', 'hauteur (cm)', [1, 2], (b) => `Le jour 0, la plante mesure déjà ${b} cm, et non 0 cm.`],
    ['le prix d\'une course en taxi en fonction de la distance', 'distance (km)', 'prix (€)', [1, 2], (b) => `Pour 0 km, on paie déjà ${b} € : c'est la prise en charge.`],
  ])
  const u = choix(us), pente = k <= 2 ? alea(1, 2) : 1
  return { sorte: 'D', enFonction, axeX, axeY, pasY: u, pts: suite(6, (i) => [i, (k + pente * i) * u] as Pt), expl: zero(k * u) }
}
/** Points non alignés, même si le premier est à l'origine. « subtil » : la cassure est discrète. */
const allureC = (subtil: boolean): Allure => {
  if (subtil) {
    const u = choix([50, 100]), casse = alea(2, 3)
    const pts = suite(6, (i) => [i, (i <= casse ? 2 * i : casse + i) * u] as Pt)
    return { sorte: 'C', enFonction: 'la distance parcourue par un coureur qui se fatigue en fonction du temps', axeX: 'temps (min)', axeY: 'distance (m)', pasY: u, pts, expl: `Le coureur avance de ${2 * u} m par minute au début, puis seulement de ${u} m par minute : à partir du point (${casse} ; ${2 * casse * u}), les points quittent la droite.` }
  }
  return pile()
    ? { sorte: 'C', enFonction: 'l\'aire d\'un carré en fonction de la longueur de son côté', axeX: 'côté (cm)', axeY: 'aire (cm²)', pasY: 1, pts: [[0, 0], [1, 1], [2, 4], [3, 9]], expl: 'Quand le côté passe de 1 à 2 puis à 3 cm, l\'aire passe de 1 à 4 puis à 9 cm² : elle augmente de plus en plus vite.' }
    : { sorte: 'C', enFonction: 'la distance parcourue par une bille qui dévale une pente en fonction du temps', axeX: 'temps (s)', axeY: 'distance (cm)', pasY: 5, pts: [[0, 0], [1, 5], [2, 20], [3, 45]], expl: 'La bille va de plus en plus vite : elle parcourt 5 cm pendant la première seconde, 15 cm pendant la deuxième, 25 cm pendant la troisième.' }
}

const proportionnaliteGraphique: Generateur = (niv) => {
  const sorte = choix(['P', 'D', 'C'])
  const g = sorte === 'P' ? allureP() : sorte === 'D' ? allureD(niv <= 1 ? alea(2, 3) : 1) : allureC(niv === 2)
  // Niveau 1 : la ligne est tracée. Niveau 2 : un nuage de points. Niveau 3 : le point d'abscisse 0 n'est pas placé.
  const pts = niv >= 3 ? g.pts.slice(1) : g.pts
  const xMax = g.pts[g.pts.length - 1][0], yMax = Math.max(...g.pts.map((p) => p[1]))
  const figure: Figure = {
    type: 'repere', x: [0, xMax, 1], y: [0, Math.ceil(yMax / g.pasY) * g.pasY, g.pasY], nomX: g.axeX, nomY: g.axeY,
    points: pts.map((p) => ({ p })), ...(niv <= 1 ? { lignes: [{ pts }] } : {}),
  }
  const bonne = REPONSES_PROP[g.sorte === 'P' ? 0 : g.sorte === 'D' ? 1 : 2]
  const erreurs: Record<string, string> = g.sorte === 'D' ? { [REPONSES_PROP[0]]: 'fonctions-droite-origine' } : g.sorte === 'C' ? { [REPONSES_PROP[0]]: 'fonctions-alignement', [REPONSES_PROP[1]]: 'fonctions-alignement' } : {}
  const b = g.pts[0][1]
  const prolonge = niv >= 3 ? ' En prolongeant la droite vers la gauche, on arrive' : ' La droite coupe l\'axe vertical'
  const explication =
    g.sorte === 'P' ? `Les points sont alignés${niv >= 3 ? ', et la droite qui les porte, prolongée vers la gauche, passe par l\'origine du repère, le point (0 ; 0)' : ' sur une droite qui passe par l\'origine du repère, le point (0 ; 0)'} : c'est une situation de proportionnalité. ${g.expl}`
    : g.sorte === 'D' ? `Les points sont bien alignés.${prolonge} au point (0 ; ${nb(b)}), et non à l'origine (0 ; 0) : ce n'est pas une situation de proportionnalité. ${g.expl}`
    : `Pose une règle sur le graphique : les points ne sont pas alignés. Ce n'est donc pas une situation de proportionnalité${niv >= 3 ? '' : ', même si le premier point est à l\'origine'}. ${g.expl}`
  return {
    gen: 'proportionnalite-graphique', obj: O(8), kind: 'qcm', figure,
    consigne: `Le graphique représente ${g.enFonction}. Est-ce une situation de proportionnalité ?`,
    choix: REPONSES_PROP, attendu: bonne,
    verifier: qcm(bonne, 'lecture', erreurs),
    explication,
    indice: 'Deux vérifications : les points sont-ils alignés ? La droite passe-t-elle par l\'origine du repère ?',
  }
}

const PROPORTIONS: { intro: string; axeX: string; axeY: string; unites: [number, number][]; dit: (x: number, y: number) => string; pour: (x: number) => string }[] = [
  { intro: 'Au marché, le prix des abricots est proportionnel à la masse achetée.', axeX: 'masse (kg)', axeY: 'prix (€)', unites: [[1, 2], [1, 3], [1, 4], [2, 3], [2, 5]], dit: (x, y) => `${nb(x)} kg d'abricots coûtent ${nb(y)} €`, pour: (x) => `${nb(x)} kg d'abricots` },
  { intro: 'Un rover roule à vitesse constante : la distance qu\'il parcourt est proportionnelle à la durée du trajet.', axeX: 'durée (min)', axeY: 'distance (m)', unites: [[1, 10], [1, 20], [2, 30], [2, 50], [5, 100]], dit: (x, y) => `en ${nb(x)} min, le rover parcourt ${nb(y)} m`, pour: (x) => `une durée de ${nb(x)} min` },
  { intro: 'Dans une recette, la masse de farine est proportionnelle au nombre de crêpes.', axeX: 'crêpes', axeY: 'farine (g)', unites: [[1, 20], [2, 50], [4, 100], [5, 100]], dit: (x, y) => `pour ${nb(x)} crêpes, il faut ${nb(y)} g de farine`, pour: (x) => pl(x, 'crêpe') },
  { intro: 'Dans un jeu, le nombre de points gagnés est proportionnel au nombre d\'étoiles ramassées.', axeX: 'étoiles', axeY: 'points', unites: [[1, 5], [1, 10], [2, 30], [1, 50]], dit: (x, y) => `${nb(x)} étoiles rapportent ${nb(y)} points`, pour: (x) => pl(x, 'étoile') },
]

/** Une situation de proportionnalité, un point A connu : placer un autre point du graphique. */
const proportionnalitePoint: Generateur = (niv) => {
  const c = choix(PROPORTIONS), [p, q] = choix(c.unites)
  // A est le point numéro i de la droite, la cible le point numéro j (le point numéro k est (k × p ; k × q)).
  let i: number, j: number
  if (niv <= 1) { i = alea(p === 1 ? 2 : 1, 3); j = choix(entiers(0, 6).filter((v) => v !== i)) }
  else if (niv === 2) { i = 2; j = choix([1, 4, 6]) }
  else { i = alea(2, 4); j = choix(entiers(1, 6).filter((v) => v % i !== 0 && i % v !== 0)) }
  const [x0, y0, x1, y1] = [i * p, i * q, j * p, j * q]
  const figure: Figure = {
    type: 'repere', x: [0, 6 * p, p], y: [0, 6 * q, q], nomX: c.axeX, nomY: c.axeY,
    points: [{ p: [x0, y0], nom: 'A' }],
    ...(niv <= 1 ? { lignes: [{ pts: [[0, 0], [6 * p, 6 * q]], tirets: true, couleur: 'gris' as const }] } : {}),
  }
  const explication =
    j === 0 ? `Pour ${c.pour(0)}, l'autre grandeur vaut 0 aussi. Dans une situation de proportionnalité, le graphique passe toujours par l'origine du repère, le point (0 ; 0).`
    : niv <= 1 ? `Les points d'une situation de proportionnalité sont alignés avec l'origine : ils sont tous sur la droite en pointillés. On part de ${nb(x1)} sur l'axe horizontal et on monte jusqu'à cette droite : on arrive en face de ${nb(y1)}. Le point est (${nb(x1)} ; ${nb(y1)}).`
    : j % i === 0 ? `${nb(x1)} = ${j / i} × ${nb(x0)} : on multiplie donc aussi ${nb(y0)} par ${j / i}, ce qui donne ${nb(y1)}. Le point (${nb(x1)} ; ${nb(y1)}) est aligné avec A et l'origine du repère.`
    : i % j === 0 ? `${nb(x1)} = ${nb(x0)} ÷ ${i / j} : on divise donc aussi ${nb(y0)} par ${i / j}, ce qui donne ${nb(y1)}. Le point (${nb(x1)} ; ${nb(y1)}) est aligné avec A et l'origine du repère.`
    : `Le point A est (${nb(x0)} ; ${nb(y0)}). En divisant ses deux coordonnées par ${i}, on obtient (${nb(p)} ; ${nb(q)}), qui est aussi sur la droite. En les multipliant par ${j} : (${nb(x1)} ; ${nb(y1)}).`
  return {
    gen: 'proportionnalite-point', obj: O(8), kind: 'point', figure,
    consigne: `${c.intro} Le point A indique ceci : ${c.dit(x0, y0)}.${niv <= 1 ? ' La droite en pointillés passe par A et par l\'origine du repère.' : ''} Place le point qui correspond à ${c.pour(x1)}.`,
    attendu: `le point (${nb(x1)} ; ${nb(y1)})`, solution: `${x1};${y1}`,
    verifier: (rep): Verdict => {
      const r = lireCouple(rep)
      if (!r) return { ok: false, err: 'fonctions-placement' }
      if (egal(r[0], x1) && egal(r[1], y1)) return { ok: true }
      if (egal(r[0], y1) && egal(r[1], x1)) return { ok: false, err: 'fonctions-inversion' }
      if (egal(r[0], x1) && egal(r[1], y0 + (x1 - x0))) return { ok: false, err: 'fonctions-addition' }
      return { ok: false, err: egal(r[0], x1) ? 'fonctions-alignement' : 'fonctions-placement' }
    },
    explication,
    indice: niv <= 1 ? 'Le point cherché est sur la droite en pointillés.' : 'Dans une situation de proportionnalité, si l\'on multiplie une grandeur par un nombre, l\'autre est multipliée par le même nombre.',
  }
}

// ───────────────────────── Objectif 1 : « en fonction de » ─────────────────────────

const GRANDEURS: { dep: string; bon: string; inv: string; Y: string; X: string }[] = [
  { dep: 'Au marché, le prix à payer dépend de la masse de pommes achetée.', bon: 'le prix à payer en fonction de la masse de pommes achetée', inv: 'la masse de pommes achetée en fonction du prix à payer', Y: 'Le prix à payer', X: 'La masse de pommes achetée' },
  { dep: 'Le périmètre d\'un carré dépend de la longueur de son côté.', bon: 'le périmètre du carré en fonction de la longueur de son côté', inv: 'la longueur du côté en fonction du périmètre du carré', Y: 'Le périmètre du carré', X: 'La longueur du côté' },
  { dep: 'Pendant la descente, l\'altitude de la sonde dépend du temps écoulé.', bon: 'l\'altitude de la sonde en fonction du temps écoulé', inv: 'le temps écoulé en fonction de l\'altitude de la sonde', Y: 'L\'altitude de la sonde', X: 'Le temps écoulé' },
  { dep: 'Le prix d\'un abonnement à un jeu dépend du nombre de mois.', bon: 'le prix de l\'abonnement en fonction du nombre de mois', inv: 'le nombre de mois en fonction du prix de l\'abonnement', Y: 'Le prix de l\'abonnement', X: 'Le nombre de mois' },
  { dep: 'La distance parcourue par un coureur dépend de la durée de sa course.', bon: 'la distance parcourue en fonction de la durée de la course', inv: 'la durée de la course en fonction de la distance parcourue', Y: 'La distance parcourue', X: 'La durée de la course' },
  { dep: 'Dans la serre, la hauteur d\'une plante dépend du nombre de jours écoulés depuis sa plantation.', bon: 'la hauteur de la plante en fonction du nombre de jours écoulés', inv: 'le nombre de jours écoulés en fonction de la hauteur de la plante', Y: 'La hauteur de la plante', X: 'Le nombre de jours écoulés' },
  { dep: 'En montagne, la température de l\'air dépend de l\'altitude.', bon: 'la température de l\'air en fonction de l\'altitude', inv: 'l\'altitude en fonction de la température de l\'air', Y: 'La température de l\'air', X: 'L\'altitude' },
  { dep: 'Dans un jeu vidéo, le score dépend du nombre de niveaux terminés.', bon: 'le score en fonction du nombre de niveaux terminés', inv: 'le nombre de niveaux terminés en fonction du score', Y: 'Le score', X: 'Le nombre de niveaux terminés' },
  { dep: 'L\'aire d\'un carré dépend de la longueur de son côté.', bon: 'l\'aire du carré en fonction de la longueur de son côté', inv: 'la longueur du côté en fonction de l\'aire du carré', Y: 'L\'aire du carré', X: 'La longueur du côté' },
  { dep: 'Pour faire des crêpes, la masse de farine nécessaire dépend du nombre de crêpes à préparer.', bon: 'la masse de farine en fonction du nombre de crêpes', inv: 'le nombre de crêpes en fonction de la masse de farine', Y: 'La masse de farine', X: 'Le nombre de crêpes' },
  { dep: 'Le volume d\'eau qui reste dans une cuve que l\'on vide dépend du temps écoulé.', bon: 'le volume d\'eau restant en fonction du temps écoulé', inv: 'le temps écoulé en fonction du volume d\'eau restant', Y: 'Le volume d\'eau restant', X: 'Le temps écoulé' },
  { dep: 'La distance parcourue par un drakkar dépend de la durée de la navigation.', bon: 'la distance parcourue en fonction de la durée de la navigation', inv: 'la durée de la navigation en fonction de la distance parcourue', Y: 'La distance parcourue', X: 'La durée de la navigation' },
]

/** Des relevés : on choisit une grandeur, on note l'autre. */
const RELEVES: { texte: string; choisi: string; g: number }[] = [
  { texte: 'Toutes les 2 minutes, un technicien note l\'altitude de la sonde.', choisi: 'les instants (toutes les 2 minutes)', g: 2 },
  { texte: 'Chaque matin, une botaniste mesure la hauteur de la plante.', choisi: 'les jours (chaque matin)', g: 5 },
  { texte: 'Un ballon-sonde s\'élève : tous les 500 m d\'altitude, il mesure la température de l\'air.', choisi: 'les altitudes (tous les 500 m)', g: 6 },
  { texte: 'Toutes les minutes, on note le volume d\'eau qui reste dans la cuve.', choisi: 'les instants (toutes les minutes)', g: 10 },
]

const dependance: Generateur = (niv) => {
  const base = { gen: 'dependance', obj: O(1), kind: 'qcm' as const }
  if (niv <= 1) {
    const g = choix(GRANDEURS)
    if (pile()) {
      const bonne = `On étudie ${g.bon}.`
      return {
        ...base, consigne: `${g.dep} Comment le dit-on avec l'expression « en fonction de » ?`,
        choix: melange([bonne, `On étudie ${g.inv}.`]), attendu: bonne, verifier: qcm(bonne, 'fonctions-en-fonction-de'),
        explication: `« A dépend de B » se dit aussi « A en fonction de B ». La grandeur qui dépend de l'autre vient en premier : ${g.bon}.`,
      }
    }
    return {
      ...base, consigne: `On étudie ${g.bon}. Dans cette phrase, quelle est la grandeur qui dépend de l'autre ?`,
      choix: melange([g.Y, g.X]), attendu: g.Y, verifier: qcm(g.Y, 'fonctions-en-fonction-de'),
      explication: `« A en fonction de B » veut dire que A dépend de B. ${g.dep}`,
    }
  }
  if (niv === 2) {
    if (pile()) {
      const g = choix(GRANDEURS), horizontal = pile(), bonne = horizontal ? g.X : g.Y
      return {
        ...base, consigne: `Un graphique représente ${g.bon}. Quelle grandeur lit-on sur l'axe ${horizontal ? 'horizontal' : 'vertical'} ?`,
        choix: melange([g.Y, g.X]), attendu: bonne, verifier: qcm(bonne, 'fonctions-axes'),
        explication: `Pour « A en fonction de B », on lit B sur l'axe horizontal et A, la grandeur qui en dépend, sur l'axe vertical. Ici : ${g.X.charAt(0).toLowerCase() + g.X.slice(1)} sur l'axe horizontal, ${g.Y.charAt(0).toLowerCase() + g.Y.slice(1)} sur l'axe vertical.`,
      }
    }
    const r = choix(RELEVES), g = GRANDEURS[r.g]
    return {
      ...base, consigne: `${r.texte} Que donne son relevé ?`,
      choix: melange([maj(g.bon), maj(g.inv)]), attendu: maj(g.bon), verifier: qcm(maj(g.bon), 'fonctions-en-fonction-de'),
      explication: `On choisit d'abord ${r.choisi}, puis on note la mesure qui correspond à chacun de ces choix : le relevé donne ${g.bon}.`,
    }
  }
  if (pile()) {
    const a = alea(2, 6), b = alea(2, 9)
    const f = choix([
      { intro: 'La formule P = 4 × c donne le périmètre P d\'un carré de côté c.', quoi: 'le périmètre', bon: 'du côté c', meme: 'du périmètre P', fixe: 'du nombre 4', v: 'c', s: 'P' },
      { intro: `La formule p = ${a} × n donne le prix p de n tickets à ${a} € l'un.`, quoi: 'le prix', bon: 'du nombre n de tickets', meme: 'du prix p', fixe: `du nombre ${a}`, v: 'n', s: 'p' },
      { intro: `La formule d = ${a + 4} × t donne la distance d parcourue par un vaisseau en t secondes.`, quoi: 'la distance', bon: 'de la durée t', meme: 'de la distance d', fixe: `du nombre ${a + 4}`, v: 't', s: 'd' },
      { intro: `La formule h = ${a} × j + ${b} donne la hauteur h d'une plante au bout de j jours.`, quoi: 'la hauteur', bon: 'du nombre j de jours', meme: 'de la hauteur h', fixe: `du nombre ${b}`, v: 'j', s: 'h' },
      { intro: `La formule m = ${a * 10} × n donne la masse m de farine nécessaire pour préparer n crêpes.`, quoi: 'la masse de farine', bon: 'du nombre n de crêpes', meme: 'de la masse m', fixe: `du nombre ${a * 10}`, v: 'n', s: 'm' },
    ])
    return {
      ...base, consigne: `${f.intro} Cette formule exprime ${f.quoi} en fonction…`,
      choix: melange([f.bon, f.meme, f.fixe]), attendu: f.bon,
      verifier: qcm(f.bon, 'fonctions-en-fonction-de', { [f.fixe]: 'fonctions-constante' }),
      explication: `Dans la formule, la lettre ${f.v} est celle que l'on choisit : quand ${f.v} change, ${f.s} change aussi. La formule exprime donc ${f.quoi} en fonction ${f.bon}.`,
    }
  }
  const a = alea(2, 5), b = choix([5, 8, 10, 12]), l = alea(2, 6)
  const s = choix([
    { texte: `Un abonnement à un jeu coûte ${b} € d'inscription, puis ${a} € par mois. On calcule le prix total pour 1 mois, 2 mois, 3 mois…`, quoi: 'Le prix total', bon: 'du nombre de mois', fixe: 'du prix de l\'inscription', meme: 'du prix total', expl: `l'inscription reste toujours à ${b} €` },
    { texte: `Une cuve contient ${b * 10} L d'eau et se vide de ${a} L par minute. On calcule le volume restant au bout de 1 min, 2 min, 3 min…`, quoi: 'Le volume restant', bon: 'du temps écoulé', fixe: 'du volume de départ', meme: 'du volume restant', expl: `le volume de départ reste toujours ${b * 10} L` },
    { texte: `Un plant mesure ${b} cm quand on le repique, puis il grandit de ${a} cm par jour. On calcule sa hauteur au bout de 1 jour, 2 jours, 3 jours…`, quoi: 'La hauteur du plant', bon: 'du nombre de jours', fixe: 'de sa hauteur de départ', meme: 'de sa hauteur', expl: `la hauteur de départ reste toujours ${b} cm` },
    { texte: `On dessine des rectangles qui ont tous ${l} cm de largeur, mais des longueurs différentes. On calcule le périmètre de chacun.`, quoi: 'Le périmètre', bon: 'de la longueur', fixe: 'de la largeur', meme: 'du périmètre', expl: `la largeur reste toujours ${l} cm` },
    { texte: `Un taxi fait payer ${b} € de prise en charge, puis ${a} € par kilomètre. On calcule le prix de courses de 2 km, 5 km, 10 km…`, quoi: 'Le prix de la course', bon: 'de la distance parcourue', fixe: 'de la prise en charge', meme: 'du prix de la course', expl: `la prise en charge reste toujours à ${b} €` },
    { texte: `Dans un jeu, tu commences avec ${b * 10} points et chaque pièce ramassée rapporte ${a * 5} points. On calcule le score pour 1 pièce, 2 pièces, 3 pièces…`, quoi: 'Le score', bon: 'du nombre de pièces ramassées', fixe: 'du nombre de points de départ', meme: 'du score', expl: `le nombre de points de départ reste toujours ${b * 10}` },
  ])
  return {
    ...base, consigne: `${s.texte} ${s.quoi} s'exprime en fonction…`,
    choix: melange([s.bon, s.fixe, s.meme]), attendu: s.bon,
    verifier: qcm(s.bon, 'fonctions-en-fonction-de', { [s.fixe]: 'fonctions-constante' }),
    explication: `D'un calcul à l'autre, une seule grandeur change : c'est d'elle que dépend le résultat. Ici, ${s.expl} : ${s.quoi.charAt(0).toLowerCase() + s.quoi.slice(1)} s'exprime en fonction ${s.bon}.`,
  }
}

// ───────────────────────── Automatismes ─────────────────────────

/** Calculer la valeur d'une formule simple pour une valeur de la lettre. */
const autoFormule: Generateur = (niv) => {
  const v = choix(['n', 't', 'c', 'k']), x = alea(2, 10), a = alea(2, 9), b = alea(1, 9)
  const formes: { ecrit: string; y: number; detail: string; pieges: [number, string][] }[] =
    niv <= 1 ? [
      { ecrit: `${a} × ${v}`, y: a * x, detail: `${a} × ${x}`, pieges: [[a + x, 'fonctions-addition']] },
      { ecrit: `${v} × ${a}`, y: a * x, detail: `${x} × ${a}`, pieges: [[a + x, 'fonctions-addition']] },
      { ecrit: `${v} + ${a}`, y: x + a, detail: `${x} + ${a}`, pieges: [] },
    ] : niv === 2 ? [
      { ecrit: `${a} × ${v} + ${b}`, y: a * x + b, detail: `${a} × ${x} + ${b} = ${a * x} + ${b}`, pieges: [[a * (x + b), 'fonctions-priorite'], [a + x + b, 'fonctions-addition']] },
      { ecrit: `${a} × ${v} − ${b}`, y: a * x - b, detail: `${a} × ${x} − ${b} = ${a * x} − ${b}`, pieges: [[a * (x - b), 'fonctions-priorite']] },
      { ecrit: `${b} + ${a} × ${v}`, y: b + a * x, detail: `${b} + ${a} × ${x} = ${b} + ${a * x}`, pieges: [[(b + a) * x, 'fonctions-priorite']] },
    ] : [
      { ecrit: `${100 + b} − ${a} × ${v}`, y: 100 + b - a * x, detail: `${100 + b} − ${a} × ${x} = ${100 + b} − ${a * x}`, pieges: [[(100 + b - a) * x, 'fonctions-priorite']] },
      { ecrit: `${v} × ${v}`, y: x * x, detail: `${x} × ${x}`, pieges: [[2 * x, 'fonctions-double']] },
      { ecrit: `${a} × (${v} + ${b})`, y: a * (x + b), detail: `${a} × (${x} + ${b}) = ${a} × ${x + b}`, pieges: [[a * x + b, 'fonctions-priorite']] },
      { ecrit: `${nb(a + 0.5)} × ${v}`, y: (a + 0.5) * x, detail: `${nb(a + 0.5)} × ${x}`, pieges: [[a + 0.5 + x, 'fonctions-addition']] },
    ]
  const f = choix(formes)
  return qNombre({
    gen: 'auto-formule', obj: 'a1',
    consigne: `Calcule cette expression pour ${v} = ${x}.`, calcul: f.ecrit,
    valeur: f.y, piege: piegeListe(f.pieges),
    explication: `On remplace ${v} par ${x} : ${f.detail} = ${nb(f.y)}.`,
  })
}

/** Lire les coordonnées d'un point dans un repère. */
const autoCoordonnees: Generateur = (niv) => {
  // Niveau 1 : graduations de 1 en 1. Niveau 2 : l'axe vertical est gradué de 2 en 2, de 5 en 5 ou de 10 en 10. Niveau 3 : coordonnées négatives.
  const pas = niv === 2 ? choix([2, 5, 10]) : 1
  const borne = niv >= 3 ? 4 : 6, debut = niv >= 3 ? -borne : 0
  let X = 0, Y = 0
  while (X === Y || X === 0 || Y === 0 || (niv >= 3 && X > 0 && Y > 0)) { X = alea(debut, borne); Y = alea(debut, borne) * pas }
  const figure: Figure = { type: 'repere', x: [debut, borne, 1], y: [debut * pas, borne * pas, pas], points: [{ p: [X, Y], nom: 'A' }] }
  const lectures = `On part du point A. En rejoignant l'axe horizontal, on lit son abscisse : ${nb(X)}. En rejoignant l'axe vertical, on lit son ordonnée : ${nb(Y)}.`
  const forme = alea(1, 3)
  if (forme === 3)
    return {
      gen: 'auto-coordonnees', obj: O('a2'), kind: 'texte', figure,
      consigne: 'Quelles sont les coordonnées du point A ? Écris-les sous la forme (abscisse ; ordonnée).',
      aide: '( … ; … )', touches: ['(', ';', ')', '−'],
      attendu: `(${nb(X)} ; ${nb(Y)})`,
      verifier: (rep): Verdict => {
        const r = lireCouple(rep)
        if (r && egal(r[0], X) && egal(r[1], Y)) return { ok: true }
        return { ok: false, err: r && egal(r[0], Y) && egal(r[1], X) ? 'fonctions-inversion' : 'lecture' }
      },
      explication: `${lectures} Les coordonnées de A sont (${nb(X)} ; ${nb(Y)}) : l'abscisse d'abord.`,
    }
  const abscisse = forme === 1
  return qNombre({
    gen: 'auto-coordonnees', obj: 'a2', figure,
    consigne: `Quelle est l'${abscisse ? 'abscisse' : 'ordonnée'} du point A ?`,
    valeur: abscisse ? X : Y,
    piege: (r) => (egal(r, abscisse ? Y : X) ? 'fonctions-inversion' : 'lecture'),
    explication: `${lectures} ${abscisse ? 'L\'abscisse' : 'L\'ordonnée'} de A est ${nb(abscisse ? X : Y)}.`,
  })
}

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  dependance, 'tableau-situation': tableauSituation, 'tableau-lire': tableauLire, 'tableau-interpreter': tableauInterpreter,
  'placer-point': placerPoint, 'graphique-lire': graphiqueLire, 'graphique-interpreter': graphiqueInterpreter, 'deux-tarifs': deuxTarifs,
  'formule-valeur': formuleValeur, 'formule-erreur': formuleErreur, 'formule-situation': formuleSituation, 'formule-machine': formuleMachine,
  'proportionnalite-graphique': proportionnaliteGraphique, 'proportionnalite-point': proportionnalitePoint,
  'auto-formule': autoFormule, 'auto-coordonnees': autoCoordonnees,
}

/** Pour chaque objectif, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['dependance'],
  [O(2)]: ['tableau-situation'],
  [O(3)]: ['tableau-lire', 'tableau-interpreter'],
  [O(4)]: ['placer-point'],
  [O(5)]: ['graphique-lire', 'graphique-interpreter', 'deux-tarifs'],
  [O(6)]: ['formule-valeur', 'formule-erreur'],
  [O(7)]: ['formule-situation', 'formule-machine'],
  [O(8)]: ['proportionnalite-graphique', 'proportionnalite-point'],
  [O('a1')]: ['auto-formule'],
  [O('a2')]: ['auto-coordonnees'],
}

export const AUTOMATISMES = [O('a1'), O('a2')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les dix questions du test de départ : une ou deux par grande idée du chapitre. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O(1), 1), questionPour(O(3), 1, 'tableau-lire'), questionPour(O(3), 2, 'tableau-lire'), questionPour(O(2), 1),
    questionPour(O(6), 1, 'formule-valeur'), questionPour(O(7), 1, 'formule-situation'), questionPour(O(4), 1),
    questionPour(O(5), 1, 'graphique-lire'), questionPour(O(5), 2, 'graphique-interpreter'), questionPour(O(8), 1, 'proportionnalite-graphique'),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'Comprendre « en fonction de »',
  [O(2)]: 'Remplir un tableau de valeurs',
  [O(3)]: 'Lire un tableau de valeurs',
  [O(4)]: 'Placer les points d\'un tableau',
  [O(5)]: 'Lire et interpréter un graphique',
  [O(6)]: 'Passer de la formule au tableau',
  [O(7)]: 'Trouver une formule',
  [O(8)]: 'Proportionnalité sur un graphique',
  [O('a1')]: 'Calcul mental : la valeur d\'une formule',
  [O('a2')]: 'Lire les coordonnées d\'un point',
}
