// Chapitre « Statistiques » : les questions, fabriquées au hasard, et le diagnostic de chaque erreur.
// Chaque générateur est rattaché à un objectif officiel du programme (statistiques.1 à .6) ou à un automatisme (.a1, .a2).
// Toutes les données sont tirées au hasard, mais de façon que les lectures tombent sur des graduations
// et que les fréquences et les moyennes s'écrivent avec deux décimales au plus.

import type { Figure, Generateur, Pt, Question } from '../../../moteur/types'
import { alea, arrondi, choix, egal, fmt, frac, irreductible, melange, pile } from '../../../moteur/nombres'
import { couple, fraction, numerique, qcm } from '../../../moteur/verif'
import { tirer } from '../../outils'

const O = (n: number | string) => `statistiques.${n}`
/** Étiquette d'erreur propre au chapitre. */
const E = (nom: string) => `statistiques-${nom}`

type Tableau = Extract<Figure, { type: 'tableau' }>

/** Les erreurs que le logiciel sait reconnaître dans ce chapitre, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  [E('comptage')]: {
    titre: 'Un oubli (ou un doublon) dans le comptage',
    conseil: 'Barre chaque donnée dès que tu l\'as comptée, puis vérifie : la somme des effectifs doit redonner l\'effectif total.',
  },
  [E('au-moins')]: {
    titre: 'Attention à « au moins » et « au plus »',
    conseil: '« Au moins 3 » veut dire 3 ou plus : la valeur 3 compte. « Au plus 3 » veut dire 3 ou moins : la valeur 3 compte aussi.',
  },
  [E('question')]: {
    titre: 'Tu n\'as pas répondu à la question posée',
    conseil: 'Relis la dernière phrase de l\'énoncé : demande-t-on une valeur, un écart, un total, une part ?',
  },
  [E('valeur-effectif')]: {
    titre: 'Tu as confondu les valeurs et les effectifs',
    conseil: 'Dans un tableau, la ligne des valeurs dit « quoi », la ligne des effectifs dit « combien de fois ». L\'effectif total se calcule avec les effectifs.',
  },
  [E('freq-inversee')]: {
    titre: 'Tu as divisé dans le mauvais sens',
    conseil: `Fréquence = ${frac('effectif', 'effectif total')}. L'effectif total est le plus grand des deux : il va en bas de la fraction.`,
  },
  [E('freq-reste')]: {
    titre: 'Tu as comparé aux autres, pas au total',
    conseil: 'Le dénominateur d\'une fréquence est l\'effectif total : tout le monde, y compris ceux que tu comptes au numérateur.',
  },
  [E('freq-forme')]: {
    titre: 'La bonne fréquence, mais pas sous la forme demandée',
    conseil: `Relis la consigne : ${frac(4, 10)} ; 0,4 et 40 % désignent la même fréquence, mais on te demande une seule de ces écritures.`,
  },
  [E('effectif-frequence')]: {
    titre: 'Tu as donné un effectif, pas une fréquence',
    conseil: 'L\'effectif compte ; la fréquence compare au total : effectif ÷ effectif total. Une fréquence est toujours entre 0 et 1, c\'est-à-dire entre 0 % et 100 %.',
  },
  [E('pourcent-effectif')]: {
    titre: 'Tu as donné le pourcentage, pas l\'effectif',
    conseil: 'Un pourcentage n\'est pas un nombre de personnes. Pour trouver l\'effectif, calcule ce pourcentage de l\'effectif total.',
  },
  [E('axes')]: {
    titre: 'Tu as confondu les deux axes',
    conseil: 'Pars de la valeur connue sur son axe, rejoins le point, puis lis la réponse sur l\'autre axe. L\'axe horizontal porte le temps.',
  },
  [E('echelle')]: {
    titre: 'L\'échelle du diagramme n\'est pas respectée',
    conseil: 'Regarde ce que représente 1 carreau (ou 1 cm), puis divise la valeur à représenter par ce nombre.',
  },
  [E('angle')]: {
    titre: 'L\'angle ne correspond pas à la part',
    conseil: 'Le disque entier mesure 360° et représente l\'effectif total : l\'angle d\'une part est sa fréquence multipliée par 360°.',
  },
  [E('representation')]: {
    titre: 'Cette représentation ne montre pas ce que l\'on cherche',
    conseil: 'Parts d\'un total : diagramme circulaire. Comparer des effectifs : diagramme en barres. Évolution dans le temps : graphique.',
  },
  [E('moy-somme')]: {
    titre: 'Tu as oublié de diviser',
    conseil: 'La moyenne, c\'est le total partagé équitablement : après avoir additionné, divise par le nombre de valeurs.',
  },
  [E('moy-mode')]: {
    titre: 'Tu as donné la valeur la plus fréquente',
    conseil: 'La valeur qui revient le plus souvent n\'est pas la moyenne. Additionne toutes les valeurs, puis divise par leur nombre.',
  },
  [E('moy-milieu')]: {
    titre: 'Tu as pris le milieu entre la plus petite et la plus grande valeur',
    conseil: 'Toutes les valeurs comptent dans une moyenne, pas seulement les deux extrêmes : additionne-les toutes.',
  },
  [E('moy-diviseur')]: {
    titre: 'Tu n\'as pas divisé par le bon nombre',
    conseil: 'On divise par le nombre de valeurs de la série. Une valeur égale à 0 compte aussi : c\'est une valeur comme les autres.',
  },
  [E('moy-moyennes')]: {
    titre: 'Tu as fait la moyenne de l\'ancienne moyenne et de la nouvelle valeur',
    conseil: 'L\'ancienne moyenne résume plusieurs valeurs. Retrouve d\'abord leur total, ajoute la nouvelle valeur, puis divise par le nouveau nombre de valeurs.',
  },
  [E('moy-sens')]: {
    titre: 'Le sens de la moyenne est à revoir',
    conseil: 'La moyenne est la valeur que chacun aurait si l\'on partageait le total équitablement. Elle ne dit pas que toutes les valeurs sont égales.',
  },
}

// ───────────────────────── Outils du chapitre ─────────────────────────

const somme = (t: number[]) => t.reduce((s, x) => s + x, 0)
const addition = (t: number[]) => t.map(fmt).join(' + ')
const enListe = (t: number[]) => t.map(fmt).join(' ; ')
const etListe = (t: string[]) => (t.length <= 1 ? t.join('') : `${t.slice(0, -1).join(', ')} et ${t[t.length - 1]}`)
const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
/** « de cadets », « d'élèves ». */
const de = (mot: string) => (/^[aeéèêiouh]/i.test(mot) ? `d'${mot}` : `de ${mot}`)
/** Un nombre et son unité, accordée : « 3 buts », « 1 but », « 1,5 but ». « solution » est la réponse brute acceptée par verifier. */
const avec = (x: number, u: string) => ({
  attendu: u ? `${fmt(x)} ${x < 2 && /^[a-zéè]{3,}s$/.test(u) ? u.slice(0, -1) : u}` : fmt(x),
  solution: fmt(x),
})
const PRENOMS = ['Léo', 'Adam', 'Noé', 'Inès', 'Jade', 'Tom', 'Lina', 'Hugo']

/** Partage « total » en k nombres tous différents, multiples de « pas » et au moins égaux à « min ». */
function repartir(total: number, k: number, min = 1, pas = 1): number[] {
  const unites = Math.round(total / pas), m = Math.round(min / pas), reste = unites - k * m
  for (let essai = 0; essai < 400; essai++) {
    const coupes = Array.from({ length: k - 1 }, () => alea(0, reste)).sort((a, b) => a - b)
    const parts = [...coupes, reste].map((c, i) => c - (i ? coupes[i - 1] : 0) + m)
    if (new Set(parts).size === k) return melange(parts.map((x) => x * pas))
  }
  // Secours, jamais atteint avec les totaux du chapitre : m, m + 1, m + 2… et le reste sur la dernière part.
  const parts = Array.from({ length: k }, (_, i) => m + i)
  parts[k - 1] += unites - somme(parts)
  return melange(parts.map((x) => x * pas))
}

/** k nombres entiers tous différents entre min et max, multipliés par « pas ». */
function distincts(k: number, min: number, max: number, pas = 1): number[] {
  const pris = new Set<number>()
  while (pris.size < k) pris.add(alea(min, max) * pas)
  return [...pris]
}

// ── Les enquêtes : une population, une question, des réponses possibles

interface Enquete { pop: string; nom: string; quoi: string; entete: string; cats: string[] }
const ENQUETES: Enquete[] = [
  { pop: 'cadets de l\'Académie', nom: 'cadets', quoi: 'leur sport préféré', entete: 'Sport préféré', cats: ['Foot', 'Basket', 'Rugby', 'Judo', 'Natation', 'Tennis'] },
  { pop: 'cadets de l\'Académie', nom: 'cadets', quoi: 'la planète qu\'ils rêvent d\'explorer', entete: 'Planète', cats: ['Mars', 'Jupiter', 'Saturne', 'Vénus', 'Neptune', 'Mercure'] },
  { pop: 'joueurs', nom: 'joueurs', quoi: 'leur genre de jeu vidéo préféré', entete: 'Genre de jeu', cats: ['Aventure', 'Course', 'Sport', 'Combat', 'Construction', 'Énigmes'] },
  { pop: 'élèves de 5e', nom: 'élèves', quoi: 'les guerriers qu\'ils préfèrent étudier en histoire', entete: 'Guerriers', cats: ['Vikings', 'Chevaliers', 'Samouraïs', 'Gladiateurs', 'Spartiates', 'Pirates'] },
  { pop: 'élèves d\'une école de musique', nom: 'élèves', quoi: 'de quel instrument ils jouent', entete: 'Instrument', cats: ['Guitare', 'Piano', 'Batterie', 'Violon', 'Flûte', 'Trompette'] },
  { pop: 'cadets', nom: 'cadets', quoi: 'leur dessert préféré', entete: 'Dessert', cats: ['Crêpe', 'Glace', 'Gâteau', 'Fruit', 'Yaourt', 'Tarte'] },
  { pop: 'supporters', nom: 'supporters', quoi: 'à quel poste ils aimeraient jouer', entete: 'Poste', cats: ['Gardien', 'Défenseur', 'Milieu', 'Attaquant'] },
  { pop: 'visiteurs d\'un zoo', nom: 'visiteurs', quoi: 'leur animal préféré', entete: 'Animal préféré', cats: ['Lion', 'Loup', 'Aigle', 'Dauphin', 'Panda', 'Girafe'] },
]

/** Une enquête au hasard et k de ses réponses possibles. */
function sondage(k: number) {
  const e = choix(ENQUETES.filter((x) => x.cats.length >= k))
  return { e, cats: melange(e.cats).slice(0, k) }
}

const tableauEffectifs = (entete: string, cats: string[], cases: (number | string)[], total?: number): Tableau => ({
  type: 'tableau',
  entetes: [entete, ...cats, ...(total !== undefined ? ['Total'] : [])],
  lignes: [['Effectif', ...cases.map((c) => (typeof c === 'number' ? fmt(c) : c)), ...(total !== undefined ? [fmt(total)] : [])]],
  premiereColonneEnTete: true,
})

/** Des données brutes, rangées en lignes comme sur une feuille de relevé. */
const grille = (donnees: string[], colonnes: number): Tableau => ({
  type: 'tableau',
  lignes: Array.from({ length: Math.ceil(donnees.length / colonnes) }, (_, i) => donnees.slice(i * colonnes, (i + 1) * colonnes)),
})

// ───────────────────────── Objectif 1 : recueillir et organiser des données ─────────────────────────

const RELEVES = [
  { intro: (n: number) => `Voici le nombre de buts marqués par une équipe à chacun de ses ${n} matchs de la saison.`, max: 4, sing: 'but', plur: 'buts', q: (c: string) => `Lors de combien de matchs a-t-elle marqué ${c} ?`, unite: 'matchs' },
  { intro: (n: number) => `Dans un jeu vidéo, chaque niveau terminé rapporte de 0 à 3 étoiles. Voici les étoiles gagnées par un joueur à ses ${n} premiers niveaux.`, max: 3, sing: 'étoile', plur: 'étoiles', q: (c: string) => `Combien de niveaux lui ont rapporté ${c} ?`, unite: 'niveaux' },
  { intro: (n: number) => `On a demandé à ${n} cadets combien de livres ils ont lus pendant les vacances. Voici leurs réponses.`, max: 4, sing: 'livre', plur: 'livres', q: (c: string) => `Combien de cadets ont lu ${c} ?`, unite: 'cadets' },
]

const depouiller: Generateur = (niv) => {
  if (niv >= 3) {
    // Des données chiffrées, et une condition : exactement, au moins, au plus.
    const r = choix(RELEVES)
    const colonnes = choix([5, 6]), n = colonnes * 3
    const type = choix(['exactement', 'au moins', 'au plus'] as const)
    const s = type === 'exactement' ? alea(1, r.max) : type === 'au moins' ? alea(2, r.max - 1) : alea(1, r.max - 2)
    const compte = (v: number) => (type === 'exactement' ? v === s : type === 'au moins' ? v >= s : v <= s)
    const strict = (v: number) => (type === 'au moins' ? v > s : v < s)
    let donnees: number[]
    do {
      donnees = Array.from({ length: n }, () => alea(0, r.max))
      donnees[alea(0, n - 1)] = s
    } while (donnees.filter(compte).length < 2 || donnees.filter(compte).length > n - 2)
    const figure = grille(donnees.map(fmt), colonnes)
    const parLigne = figure.lignes.map((l) => l.filter((x) => compte(Number(x))).length)
    const v = somme(parLigne)
    const valeurs = Array.from({ length: r.max + 1 }, (_, i) => i).filter(compte)
    const debut = type === 'exactement'
      ? `On compte les « ${s} »`
      : `« ${maj(type)} ${s} » veut dire ${s} ou ${type === 'au moins' ? 'plus' : 'moins'} : on compte les valeurs ${etListe(valeurs.map(fmt))}`
    return {
      gen: 'depouiller', obj: O(1), kind: 'nombre',
      consigne: `${r.intro(n)} ${r.q(`${type} ${s} ${s >= 2 ? r.plur : r.sing}`)}`,
      figure, unite: r.unite,
      attendu: `${v} ${r.unite}`,
      verifier: numerique(v, (x) => (type !== 'exactement' && (egal(x, donnees.filter(strict).length) || egal(x, donnees.filter((d) => d === s).length)) ? E('au-moins') : Math.abs(x - v) <= 2 ? E('comptage') : 'lecture')),
      explication: `${debut}, ligne par ligne : ${parLigne.join(' + ')} = ${v}.`,
      indice: type === 'exactement' ? 'Avance ligne par ligne, et note un bâton pour chaque donnée qui convient.' : `Attention au sens de « ${type} » : la valeur ${s} elle-même compte-t-elle ?`,
    }
  }
  const k = niv <= 1 ? 3 : 4
  const colonnes = niv <= 1 ? 5 : choix([5, 6]), rangs = niv <= 1 ? 2 : choix([3, 4])
  const n = colonnes * rangs
  const { e, cats } = sondage(k)
  const eff = repartir(n, k, niv <= 1 ? 1 : 2)
  const figure = grille(melange(cats.flatMap((c, i) => Array<string>(eff[i]).fill(c))), colonnes)
  if (niv === 2 && pile())
    return {
      gen: 'depouiller', obj: O(1), kind: 'nombre',
      consigne: `On a demandé à des ${e.pop} ${e.quoi}. Voici toutes les réponses recueillies. Quel est l'effectif total de cette enquête ?`,
      figure,
      attendu: fmt(n),
      verifier: numerique(n, (x) => (egal(x, k) || egal(x, Math.max(...eff)) ? 'vocabulaire' : Math.abs(x - n) <= 2 ? E('comptage') : undefined)),
      explication: `L'effectif total est le nombre de réponses recueillies. Il y a ${rangs} lignes de ${colonnes} réponses : ${rangs} × ${colonnes} = ${n}.`,
      indice: 'L\'effectif total, c\'est le nombre de données : ici, le nombre de réponses.',
    }
  const i = alea(0, k - 1)
  const parLigne = figure.lignes.map((l) => l.filter((x) => x === cats[i]).length)
  return {
    gen: 'depouiller', obj: O(1), kind: 'nombre',
    consigne: `On a demandé à ${n} ${e.pop} ${e.quoi}. Voici leurs réponses, dans l'ordre où elles ont été données. Quel est l'effectif de la réponse « ${cats[i]} »${niv <= 1 ? ', c\'est-à-dire le nombre de fois où elle apparaît' : ''} ?`,
    figure,
    attendu: fmt(eff[i]),
    verifier: numerique(eff[i], (x) => (egal(x, n) ? E('question') : Math.abs(x - eff[i]) <= 2 ? E('comptage') : 'lecture')),
    explication: `On compte les « ${cats[i]} » ligne par ligne : ${parLigne.join(' + ')} = ${eff[i]}. Pour ne rien oublier, on barre chaque réponse déjà comptée.`,
    indice: 'Avance ligne par ligne, et note un bâton chaque fois que tu rencontres cette réponse.',
  }
}

// ── Les tableaux à double entrée (servent aussi à l'objectif 3 et à l'automatisme .a2)

interface Croise {
  intro: string; coin: string; lignes: string[]; colonnes: string[]; min: number; max: number
  cellule: (l: string, c: string) => string; ligne: (l: string) => string; colonne: (c: string) => string; tout: string
  podium: { q: string; sur: 'lignes' | 'colonnes' }
}
const metal = (c: string) => (c === 'Or' ? 'd\'or' : c === 'Argent' ? 'd\'argent' : 'de bronze')
const CROISES: Croise[] = [
  {
    intro: 'Dans un club, chaque enfant pratique un seul sport.', coin: '', lignes: ['Filles', 'Garçons'], colonnes: ['Foot', 'Judo', 'Natation'], min: 4, max: 18,
    cellule: (l, c) => `Combien de ${l.toLowerCase()} pratiquent le sport « ${c} » ?`,
    ligne: (l) => `Combien de ${l.toLowerCase()} y a-t-il dans le club ?`,
    colonne: (c) => `Combien d'enfants du club pratiquent le sport « ${c} » ?`,
    tout: 'Combien d\'enfants y a-t-il dans le club ?',
    podium: { q: 'Quel sport est pratiqué par le plus grand nombre d\'enfants ?', sur: 'colonnes' },
  },
  {
    intro: 'Voici les médailles gagnées par trois équipes au tournoi de l\'Académie.', coin: 'Équipe', lignes: ['Vikings', 'Samouraïs', 'Chevaliers'], colonnes: ['Or', 'Argent', 'Bronze'], min: 1, max: 9,
    cellule: (l, c) => `Combien de médailles ${metal(c)} les ${l} ont-ils gagnées ?`,
    ligne: (l) => `Combien de médailles les ${l} ont-ils gagnées en tout ?`,
    colonne: (c) => `Combien de médailles ${metal(c)} ces trois équipes ont-elles gagnées à elles trois ?`,
    tout: 'Combien de médailles ces trois équipes ont-elles gagnées en tout ?',
    podium: { q: 'Quelle équipe a gagné le plus de médailles en tout ?', sur: 'lignes' },
  },
  {
    intro: 'À la cantine de la base, chaque cadet choisit un dessert. Voici les choix de trois journées.', coin: 'Jour', lignes: ['Lundi', 'Mardi', 'Jeudi'], colonnes: ['Crêpe', 'Glace', 'Fruit'], min: 6, max: 30,
    cellule: (l, c) => `Combien de cadets ont choisi « ${c} » le ${l.toLowerCase()} ?`,
    ligne: (l) => `Combien de desserts ont été servis le ${l.toLowerCase()} ?`,
    colonne: (c) => `Sur les trois jours, combien de fois le dessert « ${c} » a-t-il été choisi ?`,
    tout: 'Combien de desserts ont été servis en tout pendant ces trois jours ?',
    podium: { q: 'Quel dessert a été le plus choisi sur l\'ensemble des trois jours ?', sur: 'colonnes' },
  },
]

/** Un tableau à double entrée dont toutes les cases sont différentes. */
function tableCroisee() {
  const t = choix(CROISES)
  const cases = distincts(t.lignes.length * t.colonnes.length, t.min, t.max)
  const v = t.lignes.map((_, i) => cases.slice(i * t.colonnes.length, (i + 1) * t.colonnes.length))
  return { t, v, totLignes: v.map(somme), totColonnes: t.colonnes.map((_, j) => somme(v.map((r) => r[j]))) }
}
const figureCroisee = (t: Croise, lignes: string[][], total = false): Tableau => ({
  type: 'tableau', entetes: [t.coin, ...t.colonnes, ...(total ? ['Total'] : [])], lignes, premiereColonneEnTete: true,
})

const tableauManquant: Generateur = (niv) => {
  if (niv >= 3) {
    // Tableau à double entrée avec ses totaux : la case cherchée et le total de sa ligne sont effacés, il faut passer par la colonne.
    const { t, v, totLignes, totColonnes } = tableCroisee()
    const i = alea(0, t.lignes.length - 1), j = alea(0, t.colonnes.length - 1)
    const autres = v.filter((_, a) => a !== i).map((r) => r[j]), s = somme(autres)
    const lignes = [
      ...t.lignes.map((l, a) => [l, ...v[a].map((x, b) => (a === i && b === j ? '?' : fmt(x))), a === i ? '…' : fmt(totLignes[a])]),
      ['Total', ...totColonnes.map(fmt), fmt(somme(totLignes))],
    ]
    return {
      gen: 'tableau-manquant', obj: O(1), kind: 'nombre',
      consigne: `${t.intro} Deux cases du tableau ont été effacées. Quel nombre faut-il écrire à la place du point d'interrogation ?`,
      figure: figureCroisee(t, lignes, true),
      attendu: fmt(v[i][j]),
      verifier: numerique(v[i][j], (x) => (egal(x, s) ? E('question') : egal(x, totColonnes[j] + s) ? 'modele' : undefined)),
      explication: `Le total de la colonne « ${t.colonnes[j]} » est ${totColonnes[j]}. ${autres.length > 1 ? `Les autres cases de cette colonne donnent ${addition(autres)} = ${s}` : `L'autre case de cette colonne contient ${s}`}. Il manque donc ${totColonnes[j]} − ${s} = ${v[i][j]}.`,
      indice: 'Le total de la ligne est effacé lui aussi. Regarde plutôt la colonne : son total est connu.',
    }
  }
  const k = niv <= 1 ? 3 : 4
  const n = niv <= 1 ? alea(12, 25) : alea(30, 60)
  const { e, cats } = sondage(k)
  const eff = repartir(n, k, niv <= 1 ? 2 : 4)
  const i = alea(0, k - 1)
  const autres = eff.filter((_, j) => j !== i), s = somme(autres)
  return {
    gen: 'tableau-manquant', obj: O(1), kind: 'nombre',
    consigne: `On a demandé à ${n} ${e.pop} ${e.quoi}. Dans le tableau des effectifs, une case a été effacée. Quel nombre faut-il y écrire ?`,
    figure: tableauEffectifs(e.entete, cats, eff.map((x, j) => (j === i ? '?' : x)), n),
    attendu: fmt(eff[i]),
    verifier: numerique(eff[i], (x) => (egal(x, s) ? E('question') : egal(x, n + s) ? 'modele' : undefined)),
    explication: `La somme des effectifs est égale à l'effectif total, ${n}. Les cases connues donnent ${addition(autres)} = ${s}. Il manque donc ${n} − ${s} = ${eff[i]}.`,
    indice: 'Tous les effectifs réunis doivent redonner l\'effectif total.',
  }
}

// ───────────────────────── Objectif 2 : effectifs et fréquences ─────────────────────────

const VALEURS = [
  { intro: 'Le tableau résume la saison d\'une équipe de foot.', ligne1: 'Buts marqués dans le match', ligne2: 'Nombre de matchs', max: 4, tout: 'Combien de matchs l\'équipe a-t-elle joués ?', auMoins: (s: number) => `Lors de combien de matchs l'équipe a-t-elle marqué au moins ${s} buts ?`, unite: 'matchs' },
  { intro: 'Dans un jeu vidéo, chaque niveau rapporte de 0 à 3 étoiles. Le tableau résume les résultats d\'un joueur.', ligne1: 'Étoiles gagnées au niveau', ligne2: 'Nombre de niveaux', max: 3, tout: 'Combien de niveaux ce joueur a-t-il terminés ?', auMoins: (s: number) => `Combien de niveaux lui ont rapporté au moins ${s} étoiles ?`, unite: 'niveaux' },
  { intro: 'On a demandé à des cadets combien de livres ils ont lus pendant les vacances.', ligne1: 'Livres lus pendant les vacances', ligne2: 'Nombre de cadets', max: 4, tout: 'Combien de cadets ont répondu à cette enquête ?', auMoins: (s: number) => `Combien de cadets ont lu au moins ${s} livres ?`, unite: 'cadets' },
]

const effectifTotal: Generateur = (niv) => {
  if (niv >= 3) {
    // Un tableau « valeur → effectif » : le piège est d'additionner les valeurs au lieu des effectifs.
    const c = choix(VALEURS)
    const valeurs = Array.from({ length: c.max + 1 }, (_, i) => i)
    const sommeValeurs = somme(valeurs)
    const partiel = pile()
    const s = alea(2, c.max - 1)
    let eff: number[], n: number, v: number
    do {
      eff = valeurs.map(() => alea(1, 9))
      n = somme(eff)
      v = partiel ? somme(eff.slice(s)) : n
    } while ([sommeValeurs, somme(valeurs.map((x, i) => x * eff[i]))].includes(v) || v < 2)
    const figure: Tableau = { type: 'tableau', entetes: [c.ligne1, ...valeurs.map(fmt)], lignes: [[c.ligne2, ...eff.map(fmt)]], premiereColonneEnTete: true }
    const piege = (x: number) =>
      egal(x, sommeValeurs) || egal(x, somme(valeurs.map((y, i) => y * eff[i]))) ? E('valeur-effectif')
      : partiel && egal(x, somme(eff.slice(s + 1))) ? E('au-moins')
      : partiel && egal(x, n) ? E('question')
      : undefined
    return {
      gen: 'effectif-total', obj: O(2), kind: 'nombre',
      consigne: `${c.intro} ${partiel ? c.auMoins(s) : c.tout}`,
      figure, unite: c.unite,
      attendu: `${v} ${c.unite}`,
      verifier: numerique(v, piege),
      explication: partiel
        ? `« Au moins ${s} » veut dire ${s} ou plus : on additionne les effectifs des valeurs ${etListe(valeurs.slice(s).map(fmt))}, lus sur la deuxième ligne : ${addition(eff.slice(s))} = ${v}.`
        : `L'effectif total est la somme des effectifs, qui sont sur la deuxième ligne : ${addition(eff)} = ${v}. La première ligne donne les valeurs possibles, pas des effectifs.`,
      indice: 'Quelle ligne du tableau compte des ' + c.unite + ' ? C\'est celle des effectifs.',
    }
  }
  const k = niv <= 1 ? 3 : choix([4, 5])
  const { e, cats } = sondage(k)
  const eff = niv <= 1 ? distincts(k, 2, 9) : distincts(k, 5, 30)
  const n = somme(eff)
  return {
    gen: 'effectif-total', obj: O(2), kind: 'nombre',
    consigne: `On a demandé à des ${e.pop} ${e.quoi}. Le tableau donne l'effectif de chaque réponse. Quel est l'effectif total${niv <= 1 ? `, c'est-à-dire le nombre ${de(e.nom)} interrogés` : ''} ?`,
    figure: tableauEffectifs(e.entete, cats, eff), unite: e.nom,
    attendu: `${n} ${e.nom}`,
    verifier: numerique(n, (x) => (egal(x, Math.max(...eff)) || egal(x, k) ? 'vocabulaire' : undefined)),
    explication: `L'effectif total est la somme de tous les effectifs : ${addition(eff)} = ${n}.`,
    indice: 'Chaque personne interrogée a donné une seule réponse : elle est comptée dans une seule case.',
  }
}

/** Une question de fréquence : l'effectif e, l'effectif total n, et ce qu'il faut pour l'énoncé et l'explication. */
interface CasFrequence { enonce: string; question: string; figure?: Figure; e: number; n: number; detail: string; autre?: number }

/**
 * Niveau 1 : tout est dit dans l'énoncé. Niveau 2 : un tableau, l'effectif total est à calculer.
 * Niveau 3 : deux réponses réunies, ou tous ceux qui n'ont pas donné une réponse.
 * « convient » dit si la fréquence e/n s'écrit bien sous la forme voulue.
 */
function casFrequence(niv: number, totaux: number[][], convient: (e: number, n: number) => boolean = () => true): CasFrequence {
  for (let essai = 0; essai < 500; essai++) {
    const n = choix(totaux[Math.min(Math.max(niv, 1), 3) - 1])
    if (niv <= 1) {
      const { e, cats } = sondage(1)
      const eff = alea(2, n - 2)
      if (!convient(eff, n)) continue
      return { enonce: `On a demandé à ${n} ${e.pop} ${e.quoi}. Parmi eux, ${eff} ont répondu « ${cats[0]} ».`, question: `Quelle est la fréquence de la réponse « ${cats[0]} » ?`, e: eff, n, detail: '' }
    }
    const k = niv === 2 ? choix([3, 4]) : 4
    const { e, cats } = sondage(k)
    const eff = repartir(n, k, 2)
    const enonce = `On a demandé à des ${e.pop} ${e.quoi}. Le tableau donne l'effectif de chaque réponse.`
    const figure = tableauEffectifs(e.entete, cats, eff)
    const total = `Effectif total : ${addition(eff)} = ${n}. `
    if (niv === 2) {
      if (!convient(eff[0], n)) continue
      return { enonce, figure, question: `Quelle est la fréquence de la réponse « ${cats[0]} » ?`, e: eff[0], n, detail: total }
    }
    if (pile()) {
      const v = eff[0] + eff[1]
      if (!convient(v, n)) continue
      return { enonce, figure, question: `Quelle est la fréquence des ${e.nom} qui ont répondu « ${cats[0]} » ou « ${cats[1]} » ?`, e: v, n, detail: `${total}« ${cats[0]} » ou « ${cats[1]} » : ${eff[0]} + ${eff[1]} = ${v}. `, autre: eff[0] }
    }
    const v = n - eff[0]
    if (!convient(v, n)) continue
    return { enonce, figure, question: `Quelle est la fréquence des ${e.nom} qui n'ont pas répondu « ${cats[0]} » ?`, e: v, n, detail: `${total}Ceux qui n'ont pas répondu « ${cats[0]} » : ${n} − ${eff[0]} = ${v}. `, autre: eff[0] }
  }
  return { enonce: 'On a demandé à 20 cadets leur sport préféré. Parmi eux, 8 ont répondu « Foot ».', question: 'Quelle est la fréquence de la réponse « Foot » ?', e: 8, n: 20, detail: '' }
}

const freqFraction: Generateur = (niv) => {
  const c = casFrequence(niv, [[10, 12, 15, 20, 24, 25, 30], [18, 20, 24, 25, 28, 30, 32, 36, 40], [20, 24, 25, 28, 30, 32, 36, 40]])
  const [sn, sd] = irreductible(c.e, c.n)
  const simple = sn !== c.e
  return {
    gen: 'freq-fraction', obj: O(2), kind: 'fraction',
    consigne: `${c.enonce} ${c.question} Donne-la sous forme de fraction.`,
    figure: c.figure,
    attendu: `${frac(c.e, c.n)}${simple ? ` (ou ${frac(sn, sd)})` : ''}`,
    solution: `${c.e}/${c.n}`,
    verifier: fraction(c.e, c.n, {
      piege: ([a, b]) =>
        a * c.e === b * c.n ? E('freq-inversee')
        : a * (c.n - c.e) === b * c.e ? E('freq-reste')
        : c.autre !== undefined && a * c.n === b * c.autre ? E('question')
        : undefined,
    }),
    explication: `${c.detail}Fréquence = ${frac('effectif', 'effectif total')} = ${frac(c.e, c.n)}${simple ? ` = ${frac(sn, sd)}` : ''}. L'effectif total va toujours au dénominateur.`,
    indice: 'Fréquence = effectif ÷ effectif total. Lequel des deux nombres va en bas de la fraction ?',
  }
}

const freqDecimal: Generateur = (niv) => {
  const c = casFrequence(niv, [[5, 10, 10, 20], [20, 25, 50], [20, 25, 40, 50]], (e, n) => (niv <= 1 ? (10 * e) % n === 0 : (100 * e) % n === 0))
  const f = arrondi(c.e / c.n)
  const sur100 = 100 % c.n === 0 && c.n !== 10 ? ` (${c.e} ÷ ${c.n}, c'est aussi ${(c.e * 100) / c.n} ÷ 100)` : ''
  return {
    gen: 'freq-decimal', obj: O(2), kind: 'nombre',
    consigne: `${c.enonce} ${c.question} Écris-la sous forme de nombre décimal.`,
    figure: c.figure,
    attendu: fmt(f),
    verifier: numerique(f, (x) =>
      egal(x, c.n / c.e) ? E('freq-inversee')
      : egal(x, 100 * f) ? E('freq-forme')
      : egal(x, c.e) ? E('effectif-frequence')
      : c.autre !== undefined && egal(x, c.autre / c.n) ? E('question')
      : undefined),
    explication: `${c.detail}Fréquence = effectif ÷ effectif total = ${c.e} ÷ ${c.n} = ${fmt(f)}${sur100}. Une fréquence est toujours comprise entre 0 et 1.`,
    indice: 'Fréquence = effectif ÷ effectif total : le résultat est un nombre compris entre 0 et 1.',
  }
}

const freqPourcent: Generateur = (niv) => {
  const c = casFrequence(niv, [[10, 20, 50, 100], [20, 25, 40, 50], [20, 25, 40, 50]], (e, n) => (100 * e) % n === 0)
  const p = (100 * c.e) / c.n
  const calcul = c.n === 100 ? `${c.e} sur 100, c'est ${p} %.`
    : 100 % c.n === 0 ? `${frac(c.e, c.n)} = ${frac(p, 100)} (on multiplie en haut et en bas par ${100 / c.n}), soit ${p} %.`
    : `${c.e} ÷ ${c.n} = ${fmt(c.e / c.n)} = ${frac(p, 100)}, soit ${p} %.`
  return {
    gen: 'freq-pourcent', obj: O(2), kind: 'nombre', unite: '%',
    consigne: `${c.enonce} ${c.question} Donne-la en pourcentage.`,
    figure: c.figure,
    attendu: `${p} %`,
    verifier: numerique(p, (x) =>
      egal(x, c.e) ? E('effectif-frequence')
      : egal(x, c.e / c.n) ? E('freq-forme')
      : egal(x, (100 * c.n) / c.e) || egal(x, c.n / c.e) ? E('freq-inversee')
      : c.autre !== undefined && egal(x, (100 * c.autre) / c.n) ? E('question')
      : undefined),
    explication: `${c.detail}Un pourcentage est une fréquence « sur 100 ». ${calcul}`,
    indice: 'Cherche combien cela ferait si l\'effectif total était 100.',
  }
}

const effectifFrequence: Generateur = (niv) => {
  const { e, cats } = sondage(1)
  const c = cats[0]
  const base = { gen: 'effectif-frequence', obj: O(2), kind: 'nombre' as const, unite: e.nom, indice: 'Effectif = fréquence × effectif total.' }
  if (niv <= 1) {
    const p = choix([50, 25, 10])
    const N = p === 50 ? 2 * alea(6, 40) : p === 25 ? 4 * alea(3, 20) : 10 * alea(2, 20)
    const v = (N * p) / 100
    const methode = p === 50 ? `c'est la moitié : ${N} ÷ 2 = ${v}` : p === 25 ? `c'est le quart : ${N} ÷ 4 = ${v}` : `c'est le dixième : ${N} ÷ 10 = ${v}`
    return {
      ...base,
      consigne: `Dans un sondage auprès de ${N} ${e.pop}, ${p} % ont répondu « ${c} ». Combien ${de(e.nom)} ont répondu « ${c} » ?`,
      attendu: `${v} ${e.nom}`,
      verifier: numerique(v, (x) => (egal(x, p) ? E('pourcent-effectif') : undefined)),
      explication: `${p} % de ${N}, ${methode}. Il y a donc ${v} ${e.nom} qui ont répondu « ${c} ».`,
    }
  }
  if (niv === 2) {
    if (pile()) {
      const [a, b] = choix([[1, 3], [2, 3], [2, 5], [3, 5], [3, 4], [1, 6], [3, 10], [7, 10]])
      const N = b * alea(3, 12), v = (a * N) / b
      return {
        ...base,
        consigne: `Dans un sondage auprès de ${N} ${e.pop}, la fréquence de la réponse « ${c} » est ${frac(a, b)}. Combien ${de(e.nom)} ont répondu « ${c} » ?`,
        attendu: `${v} ${e.nom}`,
        verifier: numerique(v),
        explication: `On prend ${frac(a, b)} de ${N} : on partage ${N} en ${b} parts égales (${N} ÷ ${b} = ${N / b})${a === 1 ? ' et on en prend une' : `, puis on en prend ${a} : ${a} × ${N / b} = ${v}`}. L'effectif est ${v}.`,
      }
    }
    const p = choix([20, 30, 40, 60, 70, 75])
    const N = p === 75 ? 4 * alea(3, 20) : 10 * alea(2, 20)
    const v = (N * p) / 100
    return {
      ...base,
      consigne: `Dans un sondage auprès de ${N} ${e.pop}, ${p} % ont répondu « ${c} ». Combien ${de(e.nom)} ont répondu « ${c} » ?`,
      attendu: `${v} ${e.nom}`,
      verifier: numerique(v, (x) => (egal(x, p) ? E('pourcent-effectif') : undefined)),
      explication: p === 75
        ? `75 %, ce sont les trois quarts. Le quart de ${N} est ${N / 4}, donc les trois quarts font 3 × ${N / 4} = ${v}.`
        : `10 % de ${N}, c'est ${N / 10}. Donc ${p} %, c'est ${p / 10} × ${N / 10} = ${v}.`,
    }
  }
  if (pile()) {
    const N = 20 * alea(1, 5), f = choix([0.05, 0.15, 0.35, 0.45, 0.55, 0.65, 0.85])
    const v = arrondi(N * f)
    return {
      ...base,
      consigne: `Dans un sondage auprès de ${N} ${e.pop}, la fréquence de la réponse « ${c} » est ${fmt(f)}. Combien ${de(e.nom)} ont répondu « ${c} » ?`,
      ...avec(v, e.nom),
      verifier: numerique(v, (x) => (egal(x, 100 * f) ? E('pourcent-effectif') : undefined)),
      explication: `Fréquence = effectif ÷ effectif total, donc effectif = fréquence × effectif total = ${fmt(f)} × ${N} = ${v}.`,
    }
  }
  const p = choix([10, 20, 30, 40, 60, 70, 80])
  const N = 10 * alea(2, 12), v = (N * p) / 100
  return {
    ...base,
    consigne: `Dans un sondage auprès de ${N} ${e.pop}, ${p} % ont répondu « ${c} ». Combien ${de(e.nom)} n'ont pas répondu « ${c} » ?`,
    attendu: `${N - v} ${e.nom}`,
    verifier: numerique(N - v, (x) => (egal(x, v) ? E('question') : egal(x, p) || egal(x, 100 - p) ? E('pourcent-effectif') : undefined)),
    explication: `10 % de ${N}, c'est ${N / 10}${p === 10 ? '' : ` ; ${p} %, c'est ${p / 10} × ${N / 10} = ${v}`}. Donc ${v} ${e.nom} ont répondu « ${c} », et les autres sont ${N} − ${v} = ${N - v}. (On peut aussi calculer ${100 - p} % de ${N}.)`,
    indice: 'Cherche d\'abord combien ont répondu cela, puis enlève-les du total.',
  }
}

// ───────────────────────── Objectif 3 : lire et interpréter ─────────────────────────

// ── Les séries représentées par un diagramme en barres : sondages ou quantités

interface Jeu {
  titre: string; intro: string; cats: string[]; ordonne?: boolean; pas: number[]; unite: string; nom?: string
  un: (c: string) => string; plus: (a: string, b: string) => string; tout: string
}
const jeuSondage = (e: Enquete): Jeu => ({
  titre: `${e.entete} : nombre ${de(e.nom)}`, intro: `On a demandé à des ${e.pop} ${e.quoi}.`, cats: e.cats, pas: [1, 2, 5, 10], unite: e.nom, nom: e.nom,
  un: (c) => `Combien ${de(e.nom)} ont répondu « ${c} » ?`,
  plus: (a, b) => `Combien y a-t-il ${de(e.nom)} de plus pour la réponse « ${a} » que pour la réponse « ${b} » ?`,
  tout: `Combien ${de(e.nom)} ont été interrogés en tout ?`,
})
const JEUX: Jeu[] = [
  {
    titre: 'Buts marqués cette saison', intro: 'Voici les buts marqués cette saison par les attaquants d\'un club.', cats: PRENOMS, pas: [1, 2], unite: 'buts',
    un: (c) => `Combien de buts a marqués ${c} ?`, plus: (a, b) => `Combien de buts de plus que ${b} a marqués ${a} ?`, tout: 'Combien de buts ces joueurs ont-ils marqués en tout ?',
  },
  {
    titre: 'Pluie tombée chaque mois (en mm)', intro: 'Une station météo mesure la pluie tombée chaque mois.', cats: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin'], ordonne: true, pas: [10, 20], unite: 'mm',
    un: (c) => `Combien de millimètres de pluie sont tombés en ${c} ?`, plus: (a, b) => `Combien de millimètres de pluie sont tombés de plus en ${a} qu'en ${b} ?`, tout: 'Combien de millimètres de pluie sont tombés en tout pendant ces mois ?',
  },
  {
    titre: 'Visiteurs du musée de l\'Espace', intro: 'Le musée de l\'Espace compte ses visiteurs chaque jour.', cats: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], ordonne: true, pas: [10, 20, 50], unite: 'visiteurs',
    un: (c) => `Combien de visiteurs le musée a-t-il reçus le ${c} ?`, plus: (a, b) => `Combien de visiteurs de plus le musée a-t-il reçus le ${a} que le ${b} ?`, tout: 'Combien de visiteurs le musée a-t-il reçus en tout pendant ces jours ?',
  },
  {
    titre: 'Points marqués au tournoi', intro: 'Voici les points marqués par les équipes du tournoi de l\'Académie.', cats: ['Vikings', 'Samouraïs', 'Chevaliers', 'Spartiates', 'Gaulois', 'Pirates'], pas: [5, 10], unite: 'points',
    un: (c) => `Combien de points ont marqués les ${c} ?`, plus: (a, b) => `Combien de points de plus que les ${b} ont marqués les ${a} ?`, tout: 'Combien de points ces équipes ont-elles marqués en tout ?',
  },
]

/** Un jeu de données à k catégories, gradué avec l'un des pas voulus. */
function tirerJeu(k: number, pasVoulus: number[], sondageSeul = false) {
  const sondages = ENQUETES.filter((e) => e.cats.length >= k).map(jeuSondage)
  const accepte = (j: Jeu) => j.pas.some((p) => pasVoulus.includes(p))
  const autres = JEUX.filter(accepte)
  const jeu = sondageSeul || autres.length === 0 || pile() ? choix(sondages.filter(accepte)) : choix(autres)
  const debut = alea(0, jeu.cats.length - k)
  return { jeu, pas: choix(jeu.pas.filter((p) => pasVoulus.includes(p))), cats: jeu.ordonne ? jeu.cats.slice(debut, debut + k) : melange(jeu.cats).slice(0, k) }
}

/** Le diagramme en barres : toutes les graduations sont écrites, et l'axe monte un peu plus haut que la plus grande barre. */
const barres = (jeu: Jeu, cats: string[], valeurs: number[], pas: number): Figure => ({
  type: 'barres', titre: jeu.titre, categories: cats, valeurs, pas, max: pas * Math.max(5, Math.ceil(Math.max(...valeurs) / pas) + alea(0, 1)),
})

const lireBarres: Generateur = (niv) => {
  if (niv <= 1) {
    const { jeu, pas, cats } = tirerJeu(choix([3, 4]), [1, 2])
    const v = distincts(cats.length, 2, 8, pas), i = alea(0, cats.length - 1)
    return {
      gen: 'lire-barres', obj: O(3), kind: 'nombre', unite: jeu.unite,
      consigne: `${jeu.intro} ${jeu.un(cats[i])}`,
      figure: barres(jeu, cats, v, pas),
      attendu: `${v[i]} ${jeu.unite}`,
      verifier: numerique(v[i], () => 'lecture'),
      explication: `Le haut de la barre « ${cats[i]} » arrive en face de la graduation ${v[i]} de l'axe vertical${pas > 1 ? ` (d'une graduation à la suivante, on avance de ${pas})` : ''}.`,
      indice: 'Suis le haut de la barre jusqu\'à l\'axe vertical.',
    }
  }
  if (niv === 2) {
    const { jeu, pas, cats } = tirerJeu(4, [2, 5, 10])
    const v = distincts(4, 1, 8, pas)
    let [i, j] = melange([0, 1, 2, 3])
    if (v[i] < v[j]) [i, j] = [j, i]
    const d = v[i] - v[j]
    return {
      gen: 'lire-barres', obj: O(3), kind: 'nombre', unite: jeu.unite,
      consigne: `${jeu.intro} ${jeu.plus(cats[i], cats[j])}`,
      figure: barres(jeu, cats, v, pas),
      attendu: `${d} ${jeu.unite}`,
      verifier: numerique(d, (x) => (egal(x, v[i] + v[j]) ? 'modele' : egal(x, v[i]) || egal(x, v[j]) ? E('question') : 'lecture')),
      explication: `Barre « ${cats[i]} » : ${v[i]}. Barre « ${cats[j]} » : ${v[j]}. L'écart est ${v[i]} − ${v[j]} = ${d}.`,
      indice: 'Lis la hauteur de chacune des deux barres, puis calcule l\'écart.',
    }
  }
  if (pile()) {
    const { jeu, pas, cats } = tirerJeu(choix([4, 5]), [5, 10, 20])
    const v = distincts(cats.length, 1, 8, pas), n = somme(v)
    return {
      gen: 'lire-barres', obj: O(3), kind: 'nombre', unite: jeu.unite,
      consigne: `${jeu.intro} ${jeu.tout}`,
      figure: barres(jeu, cats, v, pas),
      attendu: `${n} ${jeu.unite}`,
      verifier: numerique(n, (x) => (v.includes(x) ? E('question') : 'lecture')),
      explication: `On lit la hauteur de chaque barre, puis on additionne : ${addition(v)} = ${n}.`,
      indice: 'Le total n\'est pas écrit sur le diagramme : il faut lire toutes les barres.',
    }
  }
  // Quelle barre représente exactement la moitié (ou le quart) du total ?
  const { jeu, cats } = tirerJeu(4, [2], true)
  const part = choix([2, 4])
  const n = part === 2 ? choix([24, 32, 40]) : choix([24, 32, 40, 48])
  const cible = n / part
  let autres: number[]
  do autres = repartir(n - cible, 3, 2, 2)
  while (autres.includes(cible) || Math.max(...autres) > 20)
  const i = alea(0, 3)
  const v = [...autres.slice(0, i), cible, ...autres.slice(i)]
  return {
    gen: 'lire-barres', obj: O(3), kind: 'qcm',
    consigne: `${jeu.intro} Quelle réponse a été donnée par exactement ${part === 2 ? 'la moitié' : 'un quart'} des ${jeu.nom} interrogés ?`,
    figure: barres(jeu, cats, v, 2),
    choix: cats,
    attendu: cats[i],
    verifier: qcm(cats[i], E('question')),
    explication: `Effectif total : ${addition(v)} = ${n}. ${part === 2 ? 'La moitié' : 'Un quart'} de ${n}, c'est ${n} ÷ ${part} = ${cible} : c'est la hauteur de la barre « ${cats[i]} ».`,
    indice: 'Calcule d\'abord l\'effectif total en additionnant toutes les barres.',
  }
}

const QUARTS = ['', 'un quart', 'la moitié', 'les trois quarts']

const lireCirculaire: Generateur = (niv) => {
  const k = choix([3, 4])
  const { e, cats } = sondage(k)
  const titre = `${e.entete} : répartition des réponses`
  if (niv <= 1 && pile()) {
    // Sans pourcentages : des moitiés et des quarts à reconnaître.
    const parts = choix([melange([2, 1, 1]), melange([2, 1, 1]), melange([3, 1]), [1, 1, 1, 1]])
    const noms = cats.concat(sondageAutre(e, cats)).slice(0, parts.length)
    const i = alea(0, parts.length - 1)
    const [a, b] = irreductible(parts[i], 4)
    return {
      gen: 'lire-circulaire', obj: O(3), kind: 'fraction',
      consigne: `On a demandé à des ${e.pop} ${e.quoi}. Le diagramme circulaire montre la répartition des réponses. Quelle fraction des ${e.nom} a répondu « ${noms[i]} » ?`,
      figure: { type: 'circulaire', titre, parts: noms.map((nom, j) => ({ nom, valeur: parts[j] })) },
      attendu: frac(a, b), solution: `${a}/${b}`,
      verifier: fraction(a, b, { err: 'lecture' }),
      explication: `La part « ${noms[i]} » occupe ${QUARTS[parts[i]]} du disque : cette réponse a été donnée par ${frac(a, b)} des ${e.nom}.`,
      indice: 'Imagine le disque coupé en quatre quarts : combien de quarts cette part occupe-t-elle ?',
    }
  }
  const p = repartir(100, k, 10, 5)
  const figure: Figure = { type: 'circulaire', titre, parts: cats.map((nom, j) => ({ nom, valeur: p[j] })), pourcentages: true }
  if (niv <= 1)
    return {
      gen: 'lire-circulaire', obj: O(3), kind: 'nombre', unite: '%',
      consigne: `On a demandé à des ${e.pop} ${e.quoi}. Le diagramme circulaire montre la répartition des réponses. Quel pourcentage des ${e.nom} a répondu « ${cats[0]} » ?`,
      figure,
      attendu: `${p[0]} %`,
      verifier: numerique(p[0], () => 'lecture'),
      explication: `On repère la couleur de « ${cats[0]} » dans la légende, puis on lit le pourcentage écrit dans la part de cette couleur : ${p[0]} %.`,
      indice: 'La légende, à côté du disque, donne la couleur de chaque réponse.',
    }
  const N = choix([20, 40, 60, 80, 200])
  const eff = p.map((x) => (N * x) / 100)
  const enonce = `On a demandé à ${N} ${e.pop} ${e.quoi}. Le diagramme circulaire montre la répartition des réponses.`
  if (niv === 2)
    return {
      gen: 'lire-circulaire', obj: O(3), kind: 'nombre', unite: e.nom,
      consigne: `${enonce} Combien ${de(e.nom)} ont répondu « ${cats[0]} » ?`,
      figure,
      attendu: `${eff[0]} ${e.nom}`,
      verifier: numerique(eff[0], (x) => (egal(x, p[0]) ? E('pourcent-effectif') : eff.includes(x) ? 'lecture' : undefined)),
      explication: `« ${cats[0]} » représente ${p[0]} % des ${N} ${e.nom}. ${p[0]} % de ${N}, c'est ${frac(p[0], 100)} × ${N} = ${fmt(p[0] / 100)} × ${N} = ${eff[0]}.`,
      indice: 'Le diagramme donne un pourcentage. L\'effectif, c\'est ce pourcentage de l\'effectif total.',
    }
  if (pile()) {
    const ps = p[0] + p[1], v = eff[0] + eff[1]
    return {
      gen: 'lire-circulaire', obj: O(3), kind: 'nombre', unite: e.nom,
      consigne: `${enonce} Combien ${de(e.nom)} ont répondu « ${cats[0]} » ou « ${cats[1]} » ?`,
      figure,
      attendu: `${v} ${e.nom}`,
      verifier: numerique(v, (x) => (egal(x, ps) ? E('pourcent-effectif') : egal(x, eff[0]) || egal(x, eff[1]) ? E('question') : undefined)),
      explication: `Les deux parts réunies : ${p[0]} % + ${p[1]} % = ${ps} %. Et ${ps} % de ${N}, c'est ${fmt(ps / 100)} × ${N} = ${v}.`,
      indice: 'Additionne d\'abord les deux pourcentages.',
    }
  }
  // Retrouver l'effectif total à partir d'une part simple : 10 %, 20 %, 25 % ou 50 %.
  const p0 = choix([10, 20, 25, 50])
  let reste: number[]
  do reste = repartir(100 - p0, k - 1, 10, 5)
  while (reste.includes(p0))
  const i = alea(0, k - 1)
  const pc = [...reste.slice(0, i), p0, ...reste.slice(i)]
  const total = choix([20, 40, 60, 80, 120, 200]), v = (total * p0) / 100
  return {
    gen: 'lire-circulaire', obj: O(3), kind: 'nombre', unite: e.nom,
    consigne: `On a demandé à des ${e.pop} ${e.quoi}. Le diagramme circulaire montre la répartition des réponses. On sait que ${v} ${e.nom} ont répondu « ${cats[i]} ». Combien ${de(e.nom)} ont été interrogés en tout ?`,
    figure: { type: 'circulaire', titre, parts: cats.map((nom, j) => ({ nom, valeur: pc[j] })), pourcentages: true },
    attendu: `${total} ${e.nom}`,
    verifier: numerique(total, (x) => (egal(x, p0) || egal(x, 100) ? E('pourcent-effectif') : undefined)),
    explication: `« ${cats[i]} » représente ${p0} % du total, et cela fait ${v} ${e.nom}. Or ${100 / p0} × ${p0} % = 100 % : l'effectif total est ${100 / p0} × ${v} = ${total}.`,
    indice: `Combien de fois faut-il prendre ${p0} % pour obtenir 100 % ?`,
  }
}
/** Les réponses de l'enquête qui ne sont pas déjà prises (pour compléter une légende). */
function sondageAutre(e: Enquete, prises: string[]) { return e.cats.filter((c) => !prises.includes(c)) }

// ── Les évolutions : une grandeur relevée à intervalles réguliers, représentée par des points dans un repère

interface Evolution {
  intro: string; nomX: string; nomY: string; pas: number; haut: number; n: number; u: string; sujet: string
  lire: (x: number) => string; quand: (y: number) => string; maxX: string; minX: string
  hausse: (a: number, b: number) => string; baisse: (a: number, b: number) => string; dessus: (s: number) => string
  rep: (x: number) => string; fait: (x: number, y: number) => string; faitInverse: (x: number, y: number) => string
}
const EVOLUTIONS: Evolution[] = [
  {
    intro: 'Sur la base, un cadet relève la température chaque jour à midi.', nomX: 'jour', nomY: '°C', pas: 2, haut: 12, n: 7, u: '°C', sujet: 'la température',
    lire: (x) => `Quelle température a-t-il relevée le jour ${x} ?`,
    quand: (y) => `Quel jour a-t-il relevé ${y} °C ? Écris le numéro du jour.`,
    maxX: 'Quel jour la température est-elle la plus haute ? Écris le numéro du jour.',
    minX: 'Quel jour la température est-elle la plus basse ? Écris le numéro du jour.',
    hausse: (a, b) => `De combien de degrés la température a-t-elle augmenté entre le jour ${a} et le jour ${b} ?`,
    baisse: (a, b) => `De combien de degrés la température a-t-elle baissé entre le jour ${a} et le jour ${b} ?`,
    dessus: (s) => `Combien de jours la température a-t-elle dépassé ${s} °C ?`,
    rep: (x) => `le jour ${x}`,
    fait: (x, y) => `Le jour ${x}, la température est de ${y} °C.`, faitInverse: (x, y) => `On a relevé ${y} °C le jour ${x}.`,
  },
  {
    intro: 'Un joueur note son score à chaque partie de son jeu préféré.', nomX: 'partie', nomY: 'points', pas: 10, haut: 10, n: 6, u: 'points', sujet: 'le score',
    lire: (x) => `Quel est son score à la partie ${x} ?`,
    quand: (y) => `À quelle partie a-t-il marqué ${y} points ? Écris le numéro de la partie.`,
    maxX: 'À quelle partie son score est-il le plus élevé ? Écris le numéro de la partie.',
    minX: 'À quelle partie son score est-il le plus bas ? Écris le numéro de la partie.',
    hausse: (a, b) => `De combien de points son score a-t-il augmenté entre la partie ${a} et la partie ${b} ?`,
    baisse: (a, b) => `De combien de points son score a-t-il baissé entre la partie ${a} et la partie ${b} ?`,
    dessus: (s) => `À combien de parties son score a-t-il dépassé ${s} points ?`,
    rep: (x) => `la partie ${x}`,
    fait: (x, y) => `À la partie ${x}, le score est de ${y} points.`, faitInverse: (x, y) => `Le joueur a marqué ${y} points à la partie ${x}.`,
  },
  {
    intro: 'Un drone de l\'Académie survole le terrain. On note son altitude à chaque minute.', nomX: 'minute', nomY: 'm', pas: 5, haut: 10, n: 7, u: 'm', sujet: 'l\'altitude du drone',
    lire: (x) => `À quelle altitude le drone vole-t-il à la minute ${x} ?`,
    quand: (y) => `À quelle minute le drone vole-t-il à ${y} m d'altitude ? Écris le numéro de la minute.`,
    maxX: 'À quelle minute le drone vole-t-il le plus haut ? Écris le numéro de la minute.',
    minX: 'À quelle minute le drone vole-t-il le plus bas ? Écris le numéro de la minute.',
    hausse: (a, b) => `De combien de mètres le drone est-il monté entre la minute ${a} et la minute ${b} ?`,
    baisse: (a, b) => `De combien de mètres le drone est-il descendu entre la minute ${a} et la minute ${b} ?`,
    dessus: (s) => `Combien de relevés indiquent une altitude de plus de ${s} m ?`,
    rep: (x) => `la minute ${x}`,
    fait: (x, y) => `À la minute ${x}, le drone vole à ${y} m d'altitude.`, faitInverse: (x, y) => `Le drone vole à ${y} m d'altitude à la minute ${x}.`,
  },
  {
    intro: 'Chaque dimanche, Léo compte l\'argent de sa tirelire.', nomX: 'semaine', nomY: '€', pas: 5, haut: 10, n: 6, u: '€', sujet: 'le contenu de la tirelire',
    lire: (x) => `Combien d'euros la tirelire contient-elle la semaine ${x} ?`,
    quand: (y) => `Quelle semaine la tirelire contient-elle ${y} € ? Écris le numéro de la semaine.`,
    maxX: 'Quelle semaine la tirelire est-elle la plus remplie ? Écris le numéro de la semaine.',
    minX: 'Quelle semaine la tirelire est-elle la moins remplie ? Écris le numéro de la semaine.',
    hausse: (a, b) => `De combien d'euros le contenu de la tirelire a-t-il augmenté entre la semaine ${a} et la semaine ${b} ?`,
    baisse: (a, b) => `De combien d'euros le contenu de la tirelire a-t-il diminué entre la semaine ${a} et la semaine ${b} ?`,
    dessus: (s) => `Combien de semaines la tirelire a-t-elle contenu plus de ${s} € ?`,
    rep: (x) => `la semaine ${x}`,
    fait: (x, y) => `La semaine ${x}, la tirelire contient ${y} €.`, faitInverse: (x, y) => `La tirelire contient ${y} € la semaine ${x}.`,
  },
]

/** Une série de n valeurs (comptées en graduations) qui monte et descend, sans palier. */
function serie(n: number, haut: number): number[] {
  const t = [alea(2, haut - 2)]
  while (t.length < n) {
    const v = t[t.length - 1] + choix([-3, -2, -1, 1, 2, 3])
    if (v >= 1 && v <= haut - 1) t.push(v)
  }
  return t
}
const unique = (t: number[], v: number) => t.filter((x) => x === v).length === 1

/** Le graphique : les points (abscisses 1, 2, 3…) et, si on le veut, la ligne qui les relie. */
function graphique(ev: Evolution, ys: (number | null)[], ligne = true): Figure {
  const pts = ys.map((y, i) => (y === null ? null : ([i + 1, y] as Pt))).filter((p): p is Pt => p !== null)
  return { type: 'repere', x: [0, ev.n, 1], y: [0, ev.haut * ev.pas, ev.pas], nomX: ev.nomX, nomY: ev.nomY, points: pts.map((p) => ({ p })), lignes: ligne && pts.length > 1 ? [{ pts }] : [] }
}

const lireGraphique: Generateur = (niv) => {
  const ev = choix(EVOLUTIONS)
  let g: number[]
  do g = serie(ev.n, ev.haut)
  while (!unique(g, Math.max(...g)) || !unique(g, Math.min(...g)))
  const y = g.map((v) => v * ev.pas)
  const base = { gen: 'lire-graphique', obj: O(3), kind: 'nombre' as const }
  if (niv <= 1) {
    const i = alea(0, ev.n - 1), x = i + 1
    if (pile() && unique(y, y[i]))
      return {
        ...base,
        consigne: `${ev.intro} ${ev.quand(y[i])}`,
        figure: graphique(ev, y),
        attendu: ev.rep(x), solution: `${x}`,
        verifier: numerique(x, () => 'lecture'),
        explication: `On part de ${y[i]} sur l'axe vertical, on avance à l'horizontale jusqu'au point, puis on descend lire l'axe horizontal : c'est ${ev.rep(x)}.`,
        indice: 'Cette fois, la valeur connue est sur l\'axe vertical.',
      }
    return {
      ...base, unite: ev.u,
      consigne: `${ev.intro} ${ev.lire(x)}`,
      figure: graphique(ev, y),
      attendu: `${y[i]} ${ev.u}`,
      verifier: numerique(y[i], (r) => (egal(r, x) ? E('axes') : 'lecture')),
      explication: `On part de ${x} sur l'axe horizontal, on monte jusqu'au point, puis on lit sa hauteur sur l'axe vertical : ${y[i]} ${ev.u}.`,
      indice: 'Repère d\'abord le bon numéro sur l\'axe horizontal, puis monte jusqu\'au point.',
    }
  }
  if (niv === 2) {
    if (pile()) {
      // Entre deux relevés qui se suivent : ça monte, ça descend, ou ça ne change pas ?
      const i = alea(0, ev.n - 2)
      if (alea(1, 4) === 1) y[i + 1] = y[i]
      const bonne = y[i + 1] > y[i] ? 'augmente' : y[i + 1] < y[i] ? 'diminue' : 'ne change pas'
      return {
        gen: 'lire-graphique', obj: O(3), kind: 'qcm',
        consigne: `${ev.intro} Entre ${ev.rep(i + 1)} et ${ev.rep(i + 2)}, ${ev.sujet}…`,
        figure: graphique(ev, y),
        choix: ['augmente', 'diminue', 'ne change pas'],
        attendu: bonne,
        verifier: qcm(bonne, 'lecture'),
        explication: `${maj(ev.rep(i + 1))} : ${y[i]} ${ev.u}. ${maj(ev.rep(i + 2))} : ${y[i + 1]} ${ev.u}. Entre ces deux points, la ligne ${bonne === 'augmente' ? 'monte' : bonne === 'diminue' ? 'descend' : 'reste horizontale'} : ${ev.sujet} ${bonne}.`,
        indice: 'Regarde le morceau de ligne entre ces deux points : monte-t-il, descend-il ?',
      }
    }
    const haut = pile()
    const v = haut ? Math.max(...y) : Math.min(...y), x = y.indexOf(v) + 1
    return {
      ...base,
      consigne: `${ev.intro} ${haut ? ev.maxX : ev.minX}`,
      figure: graphique(ev, y),
      attendu: ev.rep(x), solution: `${x}`,
      verifier: numerique(x, (r) => (egal(r, v) ? E('axes') : 'lecture')),
      explication: `Le point le plus ${haut ? 'haut' : 'bas'} du graphique est à la hauteur ${v} ${ev.u}. On descend lire son numéro sur l'axe horizontal : c'est ${ev.rep(x)}.`,
      indice: `Cherche le point le plus ${haut ? 'haut' : 'bas'}, puis lis son numéro sur l'axe horizontal.`,
    }
  }
  if (pile()) {
    // Combien de relevés au-dessus d'un seuil (aucun point n'est exactement sur le seuil) ?
    const seuils = Array.from({ length: ev.haut - 1 }, (_, i) => (i + 1) * ev.pas).filter((s) => !y.includes(s) && y.filter((v) => v > s).length >= 2 && y.filter((v) => v > s).length <= ev.n - 2)
    if (seuils.length > 0) {
      const s = choix(seuils)
      const bons = y.map((v, i) => (v > s ? ev.rep(i + 1) : '')).filter(Boolean)
      return {
        ...base,
        consigne: `${ev.intro} ${ev.dessus(s)}`,
        figure: graphique(ev, y),
        attendu: fmt(bons.length),
        verifier: numerique(bons.length, (r) => (egal(r, ev.n - bons.length) ? E('question') : 'lecture')),
        explication: `On repère la ligne horizontale ${s} et on compte les points situés au-dessus : ${etListe(bons)}. Il y en a ${bons.length}.`,
        indice: `Repère ${s} sur l'axe vertical et imagine une ligne horizontale à cette hauteur.`,
      }
    }
  }
  let a = alea(0, ev.n - 3), b = alea(a + 2, ev.n - 1)
  while (y[a] === y[b]) { a = alea(0, ev.n - 3); b = alea(a + 2, ev.n - 1) }
  const d = Math.abs(y[b] - y[a])
  return {
    ...base, unite: ev.u,
    consigne: `${ev.intro} ${y[b] > y[a] ? ev.hausse(a + 1, b + 1) : ev.baisse(a + 1, b + 1)}`,
    figure: graphique(ev, y),
    attendu: `${d} ${ev.u}`,
    verifier: numerique(d, (r) => (egal(r, y[a]) || egal(r, y[b]) ? E('question') : egal(r, b - a) ? E('axes') : 'lecture')),
    explication: `${maj(ev.rep(a + 1))} : ${y[a]} ${ev.u}. ${maj(ev.rep(b + 1))} : ${y[b]} ${ev.u}. L'écart est ${Math.max(y[a], y[b])} − ${Math.min(y[a], y[b])} = ${d} ${ev.u}.`,
    indice: 'Lis les deux valeurs sur l\'axe vertical, puis calcule leur écart.',
  }
}

/** Lire une case d'un tableau à double entrée (objectif 3, niveau 1, et automatisme .a2). */
function questionCellule(gen: string, obj: string): Question {
  const { t, v } = tableCroisee()
  const i = alea(0, t.lignes.length - 1), j = alea(0, t.colonnes.length - 1)
  return {
    gen, obj, kind: 'nombre',
    consigne: `${t.intro} ${t.cellule(t.lignes[i], t.colonnes[j])}`,
    figure: figureCroisee(t, t.lignes.map((l, a) => [l, ...v[a].map(fmt)])),
    attendu: fmt(v[i][j]),
    verifier: numerique(v[i][j], () => 'lecture'),
    explication: `On se place sur la ligne « ${t.lignes[i]} », puis on avance jusqu'à la colonne « ${t.colonnes[j]} » : la case contient ${v[i][j]}.`,
    indice: 'La réponse est à la rencontre d\'une ligne et d\'une colonne.',
  }
}

const lireTableau: Generateur = (niv) => {
  if (niv <= 1) return questionCellule('lire-tableau', O(3))
  let c = tableCroisee()
  const maxUnique = (t: number[]) => unique(t, Math.max(...t))
  while (!maxUnique(c.totLignes) || !maxUnique(c.totColonnes)) c = tableCroisee()
  const { t, v, totLignes, totColonnes } = c
  const figure = figureCroisee(t, t.lignes.map((l, a) => [l, ...v[a].map(fmt)]))
  const base = { gen: 'lire-tableau', obj: O(3), figure }
  if (niv === 2) {
    const enLigne = pile()
    const i = alea(0, (enLigne ? t.lignes : t.colonnes).length - 1)
    const cases = enLigne ? v[i] : v.map((r) => r[i]), total = somme(cases)
    return {
      ...base, kind: 'nombre',
      consigne: `${t.intro} ${enLigne ? t.ligne(t.lignes[i]) : t.colonne(t.colonnes[i])}`,
      attendu: fmt(total),
      verifier: numerique(total, (x) => (cases.includes(x) ? E('question') : 'lecture')),
      explication: `La réponse n'est pas écrite dans le tableau : on additionne toute la ${enLigne ? `ligne « ${t.lignes[i]} »` : `colonne « ${t.colonnes[i]} »`}. ${addition(cases)} = ${total}.`,
      indice: `Il faut réunir plusieurs cases : toutes celles d'une même ${enLigne ? 'ligne' : 'colonne'}.`,
    }
  }
  if (pile()) {
    const total = somme(totLignes)
    return {
      ...base, kind: 'nombre',
      consigne: `${t.intro} ${t.tout}`,
      attendu: fmt(total),
      verifier: numerique(total, (x) => (totLignes.includes(x) || totColonnes.includes(x) ? E('question') : 'lecture')),
      explication: `On additionne toutes les cases, ligne par ligne. ${t.lignes.map((l, a) => `${l} : ${addition(v[a])} = ${totLignes[a]}`).join('. ')}. En tout : ${addition(totLignes)} = ${total}.`,
      indice: 'Calcule d\'abord le total de chaque ligne.',
    }
  }
  const noms = t.podium.sur === 'lignes' ? t.lignes : t.colonnes, tot = t.podium.sur === 'lignes' ? totLignes : totColonnes
  const bonne = noms[tot.indexOf(Math.max(...tot))]
  return {
    ...base, kind: 'qcm',
    consigne: `${t.intro} ${t.podium.q}`,
    choix: noms,
    attendu: bonne,
    verifier: qcm(bonne, 'lecture'),
    explication: `On calcule le total de chaque ${t.podium.sur === 'lignes' ? 'ligne' : 'colonne'}. ${noms.map((nom, a) => `${nom} : ${tot[a]}`).join(' ; ')}. Le plus grand total est ${Math.max(...tot)} : « ${bonne} ».`,
    indice: `Une seule case ne suffit pas : il faut le total de chaque ${t.podium.sur === 'lignes' ? 'ligne' : 'colonne'}.`,
  }
}

// ───────────────────────── Objectif 4 : représenter ─────────────────────────

const placerPoint: Generateur = (niv) => {
  const ev = choix(EVOLUTIONS)
  const g = serie(ev.n, ev.haut), y = g.map((v) => v * ev.pas)
  // Niveau 1 : repère vide. Niveau 2 : le graphique est commencé, il faut le continuer. Niveau 3 : un point oublié, à retrouver dans la liste des relevés.
  const i = niv <= 1 ? alea(0, ev.n - 1) : niv === 2 ? alea(2, ev.n - 1) : alea(1, ev.n - 2)
  const x = i + 1
  const figure = niv <= 1 ? graphique(ev, []) : niv === 2 ? graphique(ev, y.slice(0, i)) : graphique(ev, y.map((v, a) => (a === i ? null : v)), false)
  const consigne =
    niv <= 1 ? `${ev.fait(x, y[i])} Place dans le repère le point qui représente cette donnée.`
    : niv === 2 ? `${ev.intro} ${ev.faitInverse(x, y[i])} Place le point qui continue le graphique.`
    : `${ev.intro} Voici tous les relevés : ${y.map((v, a) => `${ev.nomX} ${a + 1} : ${v} ${ev.u}`).join(' ; ')}. Sur le graphique, un point a été oublié. Place-le.`
  return {
    gen: 'placer-point', obj: O(4), kind: 'point',
    consigne, figure,
    attendu: `le point (${x} ; ${y[i]})`, solution: `${x};${y[i]}`,
    verifier: couple(x, y[i], 'lecture', E('axes')),
    explication: `${niv >= 3 ? `Il manque le point du relevé « ${ev.nomX} ${x} ». ` : ''}On part de ${x} sur l'axe horizontal (${ev.nomX}), puis on monte jusqu'à la hauteur ${y[i]} lue sur l'axe vertical (${ev.nomY}) : le point a pour coordonnées (${x} ; ${y[i]}).`,
    indice: niv >= 3 ? 'Compare un par un les relevés de la liste et les points déjà placés.' : `Le numéro (${ev.nomX}) se lit sur l'axe horizontal, la mesure (${ev.nomY}) sur l'axe vertical.`,
  }
}

const barreFausse: Generateur = (niv) => {
  const k = niv <= 1 ? 3 : niv === 2 ? 4 : 5
  const { jeu, pas, cats } = tirerJeu(k, niv <= 1 ? [1, 2] : niv === 2 ? [2, 5] : [5, 10, 20])
  const v = distincts(k, 2, 7, pas), i = alea(0, k - 1)
  // La barre fausse : décalée de deux ou trois graduations au niveau 1, d'une seule ensuite.
  const ecart = (niv <= 1 ? choix([2, 3]) : 1) * pas
  const faux = v[i] - ecart >= pas && pile() ? v[i] - ecart : v[i] + ecart
  const dessin = v.map((x, j) => (j === i ? faux : x))
  return {
    gen: 'barre-fausse', obj: O(4), kind: 'qcm',
    consigne: `${jeu.intro} Les données : ${cats.map((c, j) => `${c} : ${v[j]}`).join(' ; ')}. Sur le diagramme en barres tracé à partir de ces données, une barre est fausse. Laquelle ?`,
    figure: { type: 'barres', titre: jeu.titre, categories: cats, valeurs: dessin, pas, max: pas * Math.max(5, Math.ceil(Math.max(...dessin, ...v) / pas) + 1) },
    choix: cats,
    attendu: cats[i],
    verifier: qcm(cats[i], 'lecture'),
    explication: `D'après les données, la barre « ${cats[i]} » doit monter jusqu'à ${v[i]}. Sur le diagramme, elle s'arrête à ${faux} : elle est fausse. Les autres barres ont la bonne hauteur.`,
    indice: 'Contrôle les barres une par une : lis la hauteur de chacune sur l\'axe et compare avec la donnée.',
  }
}

const QUANTITES = ['buts', 'cadets', 'visiteurs', 'points', 'médailles']

const echelleBarres: Generateur = (niv) => {
  let u = choix(QUANTITES)
  if (niv <= 1) {
    const k = choix([2, 5, 10]), h = alea(2, 9), v = k * h
    return {
      gen: 'echelle-barres', obj: O(4), kind: 'nombre', unite: 'carreaux',
      consigne: `Tu traces un diagramme en barres sur du papier quadrillé, avec cette échelle : 1 carreau de hauteur pour ${k} ${u}. Combien de carreaux de hauteur donnes-tu à la barre qui représente ${v} ${u} ?`,
      attendu: `${h} carreaux`,
      verifier: numerique(h, (x) => (egal(x, v) || egal(x, v * k) ? E('echelle') : undefined)),
      explication: `Chaque carreau représente ${k} ${u}. Dans ${v}, il y a ${v} ÷ ${k} = ${h} fois ${k} : la barre mesure ${h} carreaux de hauteur.`,
      indice: `Combien de fois ${k} dans ${v} ?`,
    }
  }
  if (niv === 2 || pile()) {
    // La hauteur tombe sur un demi-centimètre.
    const k = niv === 2 ? choix([2, 4, 10]) : choix([20, 40, 50]), h = alea(1, 8) + 0.5, v = k * h
    if (k >= 20) u = choix(['visiteurs', 'points', 'spectateurs'])
    return {
      gen: 'echelle-barres', obj: O(4), kind: 'nombre', unite: 'cm',
      consigne: `Tu traces un diagramme en barres à la règle, avec cette échelle : 1 cm de hauteur pour ${k} ${u}. Quelle hauteur, en centimètres, donnes-tu à la barre qui représente ${v} ${u} ?`,
      attendu: `${fmt(h)} cm`,
      verifier: numerique(h, (x) => (egal(x, v) || egal(x, v * k) ? E('echelle') : undefined)),
      explication: `Chaque centimètre représente ${k} ${u}. ${v} ÷ ${k} = ${fmt(h)} : la barre mesure ${fmt(h)} cm (${Math.floor(h)} cm pour ${Math.floor(h) * k} ${u}, et encore un demi-centimètre pour ${k === 2 ? `le dernier ${u.slice(0, -1)}` : `les ${k / 2} qui restent`}).`,
      indice: `Combien de fois ${k} dans ${v} ? Le résultat n'est pas forcément un nombre entier.`,
    }
  }
  // Choisir l'échelle pour que la plus grande barre tienne sur la feuille.
  const [s1, s2, s3] = choix([[1, 2, 5], [2, 5, 10], [5, 10, 20]])
  if (s3 >= 10) u = choix(['visiteurs', 'points', 'spectateurs'])
  const H = choix([8, 10, 12])
  const M = s3 * alea(Math.floor((s2 * H) / s3) + 1, H)
  const nomme = (s: number) => `1 carreau pour ${s} ${s === 1 ? u.slice(0, -1) : u}`
  return {
    gen: 'echelle-barres', obj: O(4), kind: 'qcm',
    consigne: `Tu veux tracer un diagramme en barres. La plus grande valeur à représenter est ${M} ${u}, et ta feuille n'a que ${H} carreaux de hauteur. Quelle échelle choisir pour que la plus grande barre tienne sur la feuille ?`,
    choix: [nomme(s1), nomme(s2), nomme(s3)],
    attendu: nomme(s3),
    verifier: qcm(nomme(s3), E('echelle')),
    explication: `Avec ${nomme(s3)}, la plus grande barre mesure ${M} ÷ ${s3} = ${M / s3} carreaux : elle tient dans ${H} carreaux. Avec ${nomme(s2)}, il faudrait ${M} ÷ ${s2} = ${fmt(M / s2)} carreaux : la barre dépasserait de la feuille.`,
    indice: 'Pour chaque échelle, calcule la hauteur de la plus grande barre, en carreaux.',
  }
}

const angleCirculaire: Generateur = (niv) => {
  const { e, cats } = sondage(1)
  const c = cats[0]
  const base = { gen: 'angle-circulaire', obj: O(4), kind: 'nombre' as const, unite: '°' }
  if (niv <= 1) {
    const quarts = choix([1, 2, 2, 3]), N = 4 * alea(2, 10), v = (N * quarts) / 4, a = 90 * quarts
    return {
      ...base,
      consigne: `Dans un sondage auprès de ${N} ${e.pop}, ${v} ont répondu « ${c} ». Tu traces le diagramme circulaire : quel angle donnes-tu à la part « ${c} » ?`,
      attendu: `${a}°`,
      verifier: numerique(a, (x) => (egal(x, v) || egal(x, 25 * quarts) ? E('angle') : undefined)),
      explication: `${v} sur ${N}, cela représente ${QUARTS[quarts]} des réponses : la part occupe ${QUARTS[quarts]} du disque. Le disque entier mesure 360°, donc l'angle est ${quarts === 2 ? '360° ÷ 2' : quarts === 1 ? '360° ÷ 4' : '3 × 90°'} = ${a}°.`,
      indice: 'Le disque entier mesure 360° et représente toutes les réponses. Quelle part du disque faut-il ?',
    }
  }
  if (niv === 2) {
    const N = choix([10, 12, 18, 20, 24, 30, 36, 40, 60, 72, 90]), un = 360 / N
    let v = alea(2, N - 2)
    while ((4 * v) % N === 0) v = alea(2, N - 2)
    return {
      ...base,
      consigne: `Dans un sondage auprès de ${N} ${e.pop}, ${v} ont répondu « ${c} ». Tu traces le diagramme circulaire : quel angle donnes-tu à la part « ${c} » ?`,
      attendu: `${v * un}°`,
      verifier: numerique(v * un, (x) => (egal(x, v) || egal(x, (100 * v) / N) ? E('angle') : undefined)),
      explication: `Le disque entier (360°) représente les ${N} ${e.nom} : chacun compte pour 360° ÷ ${N} = ${un}°. Pour ${v} ${e.nom} : ${v} × ${un}° = ${v * un}°.`,
      indice: `360° pour ${N} ${e.nom} : combien de degrés pour un seul ?`,
    }
  }
  if (pile()) {
    const p = 5 * alea(1, 14), a = (p * 18) / 5
    return {
      ...base,
      consigne: `Dans un sondage, la réponse « ${c} » a une fréquence de ${p} %. Tu traces le diagramme circulaire : quel angle donnes-tu à la part « ${c} » ?`,
      attendu: `${a}°`,
      verifier: numerique(a, (x) => (egal(x, p) ? E('angle') : undefined)),
      explication: `L'angle est ${p} % de 360° : ${fmt(p / 100)} × 360° = ${a}°. Astuce : 10 % du disque font 36°, et 5 % font 18°.`,
      indice: 'Le disque entier mesure 360° et représente 100 %.',
    }
  }
  let angles: number[]
  do angles = repartir(360, 4, 30, 10)
  while (angles.some((x) => x > 180))
  const [a, b, d, x] = angles
  return {
    ...base,
    consigne: `Un diagramme circulaire a quatre parts. Trois d'entre elles mesurent ${a}°, ${b}° et ${d}°. Combien mesure l'angle de la quatrième part ?`,
    attendu: `${x}°`,
    verifier: numerique(x, (r) => (egal(r, a + b + d) ? E('question') : egal(r, 180 - (a + b + d)) ? E('angle') : undefined)),
    explication: `Les quatre parts remplissent tout le disque : la somme de leurs angles est 360°. ${a}° + ${b}° + ${d}° = ${a + b + d}°, donc la quatrième part mesure 360° − ${a + b + d}° = ${x}°.`,
    indice: 'À elles quatre, les parts font le tour complet du disque.',
  }
}

// ───────────────────────── Objectif 5 : choisir une représentation ─────────────────────────

const CIRC = 'Un diagramme circulaire', BARRES = 'Un diagramme en barres', GRAPH = 'Un graphique (des points dans un repère)'
const RAISON: Record<string, string> = {
  [CIRC]: 'Un diagramme circulaire montre la part de chaque catégorie dans le total : le disque entier représente 100 %.',
  [BARRES]: 'Un diagramme en barres permet de comparer des effectifs ou des quantités : il suffit de comparer les hauteurs des barres.',
  [GRAPH]: 'Pour montrer une évolution, on place des points dans un repère, le temps sur l\'axe horizontal : on voit tout de suite quand la grandeur monte et quand elle descend.',
}
interface Situation { t: () => string; bonne: string; plus: string }
const SITUATIONS: Situation[][] = [
  // Niveau 1 : le but est dit avec les mots de la leçon (part, comparer, évolution).
  [
    { t: () => { const { e } = sondage(3); return `On a demandé à ${10 * alea(3, 12)} ${e.pop} ${e.quoi}. On veut montrer la part de chaque réponse dans le total des réponses.` }, bonne: CIRC, plus: 'Un diagramme en barres montrerait bien les effectifs, mais pas ce que chacun représente par rapport au total.' },
    { t: () => 'Un club de foot veut montrer comment son budget se partage entre le matériel, les déplacements et les goûters : quelle part pour chaque dépense ?', bonne: CIRC, plus: 'Ici, le total (tout le budget) est le disque entier.' },
    { t: () => 'On veut montrer quelle part de la surface de la Terre est couverte par les océans, et quelle part par les continents.', bonne: CIRC, plus: 'Océans et continents se partagent toute la surface : ce sont bien les parts d\'un total.' },
    { t: () => `On a compté les buts marqués par chacun des ${alea(4, 8)} attaquants d'un club. On veut comparer ces nombres de buts.`, bonne: BARRES, plus: 'Le joueur qui a la plus haute barre est le meilleur buteur.' },
    { t: () => `On veut comparer le nombre de médailles gagnées par ${alea(4, 8)} équipes d'un tournoi.`, bonne: BARRES, plus: 'On voit d\'un coup d\'œil quelle équipe est devant.' },
    { t: () => `On a compté les visiteurs de ${alea(4, 8)} musées pendant une journée. On veut comparer ces effectifs.`, bonne: BARRES, plus: 'Une barre par musée : la plus haute désigne le plus visité.' },
    { t: () => `On a relevé la température de la base toutes les ${choix(['heures', 'deux heures', 'trois heures'])}. On veut montrer son évolution au cours de la journée.`, bonne: GRAPH, plus: 'Un diagramme circulaire n\'aurait pas de sens : des températures ne sont pas les parts d\'un total.' },
    { t: () => `Un joueur note son score à chaque partie pendant ${choix(['une semaine', 'un mois', 'tout l\'été'])}. Il veut montrer l'évolution de son score au fil des parties.`, bonne: GRAPH, plus: 'Les points, reliés dans l\'ordre des parties, dessinent la progression.' },
    { t: () => `On mesure la hauteur d'un plant de tomate chaque ${choix(['jour', 'semaine'])}. On veut montrer l'évolution de sa hauteur.`, bonne: GRAPH, plus: 'La ligne qui relie les points montre la croissance.' },
  ],
  // Niveau 2 : le but est décrit par ce que l'on veut voir, sans les mots de la leçon.
  [
    { t: () => `${10 * alea(3, 9)} cadets ont voté pour élire leur délégué parmi trois candidats. On veut voir d'un coup d'œil si l'un d'eux a obtenu plus de la moitié des voix.`, bonne: CIRC, plus: 'Plus de la moitié des voix, c\'est une part plus grande qu\'un demi-disque : cela se voit immédiatement.' },
    { t: () => `${choix(PRENOMS)} veut montrer comment les 24 heures de sa journée se répartissent entre le sommeil, l'école, les repas et les loisirs.`, bonne: CIRC, plus: 'Les 24 heures forment le total : chaque activité en occupe une part.' },
    { t: () => 'L\'air est un mélange de gaz. On veut faire voir que l\'un d\'eux, l\'azote, en représente à lui seul près des quatre cinquièmes.', bonne: CIRC, plus: 'La part de l\'azote couvrirait presque tout le disque.' },
    { t: () => `Un entraîneur a noté le nombre de passes réussies par chacun de ses ${alea(5, 11)} joueurs. Il veut repérer tout de suite qui en a réussi le plus et qui en a réussi le moins.`, bonne: BARRES, plus: 'La plus haute barre et la plus basse sautent aux yeux.' },
    { t: () => `On connaît le nombre de visiteurs de ${alea(5, 8)} musées. On veut les classer du plus visité au moins visité.`, bonne: BARRES, plus: 'Classer, c\'est comparer : on range les barres de la plus haute à la plus basse.' },
    { t: () => `Un site de jeux connaît le nombre de téléchargements de ${alea(4, 7)} jeux. On veut voir lequel est en tête et de combien il devance le deuxième.`, bonne: BARRES, plus: 'L\'écart entre deux jeux se lit sur l\'axe gradué, entre les hauteurs des deux barres.' },
    { t: () => `Un médecin note la température d'un malade toutes les ${choix(['deux', 'trois', 'quatre'])} heures. Il veut voir si la fièvre monte ou descend.`, bonne: GRAPH, plus: 'Une ligne qui monte : la fièvre augmente. Une ligne qui descend : elle baisse.' },
    { t: () => `Chaque année, à son anniversaire, on mesure la taille ${de(choix(PRENOMS))}. On veut repérer les années où la croissance a été la plus forte.`, bonne: GRAPH, plus: 'Les années de forte croissance sont celles où la ligne monte le plus vite.' },
    { t: () => `Un rover martien mesure la charge de sa batterie toutes les ${choix(['heures', 'demi-heures'])}. On veut repérer à quel moment de la journée elle baisse le plus vite.`, bonne: GRAPH, plus: 'Le moment où la ligne descend le plus vite se repère d\'un coup d\'œil.' },
  ],
]

const choisirRepresentation: Generateur = (niv) => {
  const base = { gen: 'choisir-representation', obj: O(5), kind: 'qcm' as const }
  if (niv <= 2) {
    const s = choix(SITUATIONS[Math.max(niv, 1) - 1])
    return {
      ...base,
      consigne: `${s.t()} Quelle représentation est la plus adaptée ?`,
      choix: [CIRC, BARRES, GRAPH],
      attendu: s.bonne,
      verifier: qcm(s.bonne, E('representation')),
      explication: `${RAISON[s.bonne]} ${s.plus}`,
      indice: 'Demande-toi ce que l\'on veut faire voir : des parts d\'un total, une comparaison, ou une évolution dans le temps ?',
    }
  }
  const forme = alea(1, 3)
  if (forme === 1) {
    // Un diagramme circulaire pour une évolution : pourquoi est-ce un mauvais choix ?
    const [quoi, court, releves] = choix([
      ['la température de chaque jour de la semaine', 'les températures', 'relevées'],
      ['le score d\'un joueur à chacune de ses dix parties', 'les scores', 'relevés'],
      ['l\'altitude d\'un drone à chaque minute de son vol', 'les altitudes', 'relevées'],
      ['la taille d\'un enfant à chacun de ses anniversaires', 'les tailles', 'relevées'],
      ['la vitesse d\'une fusée à chaque seconde du décollage', 'les vitesses', 'relevées'],
    ])
    const bonne = `Parce que ${court} ${releves} ne sont pas les parts d'un total.`
    return {
      ...base,
      consigne: `Un journal a représenté ${quoi} par un diagramme circulaire. Pourquoi est-ce un mauvais choix ?`,
      choix: melange([bonne, 'Parce qu\'un diagramme circulaire ne peut pas avoir autant de parts.', 'Parce qu\'un diagramme circulaire ne s\'utilise qu\'avec des pourcentages entiers.']),
      attendu: bonne,
      verifier: qcm(bonne, E('representation')),
      explication: `Un diagramme circulaire a un sens quand le disque entier représente un total que l'on partage. Additionner ${court} ne donne rien d'utile : ce ne sont pas des parts. Pour montrer une évolution, on choisit un graphique.`,
      indice: 'Que représenterait le disque entier ?',
    }
  }
  if (forme === 2) {
    // Ce qu'un diagramme circulaire, seul, permet de savoir.
    const { e, cats } = sondage(4)
    const p = repartir(100, 4, 10, 5)
    const c = choix(cats)
    const bonne = 'Quelle réponse a été la plus donnée ?'
    return {
      ...base,
      consigne: `On a demandé à des ${e.pop} ${e.quoi}. Ce diagramme circulaire, donné sans aucun nombre, permet de répondre à une seule de ces questions. Laquelle ?`,
      figure: { type: 'circulaire', titre: `${e.entete} : répartition des réponses`, parts: cats.map((nom, j) => ({ nom, valeur: p[j] })) },
      choix: melange([bonne, `Combien ${de(e.nom)} ont été interrogés ?`, `Combien ${de(e.nom)} ont répondu « ${c} » ?`]),
      attendu: bonne,
      verifier: qcm(bonne, E('representation')),
      explication: `Un diagramme circulaire montre des parts : la plus grande est celle de « ${cats[p.indexOf(Math.max(...p))]} ». Mais sans l'effectif total, on ne peut retrouver aucun effectif : pour cela, il faudrait un tableau ou un diagramme en barres.`,
      indice: 'Un disque montre des parts, pas des nombres de personnes.',
    }
  }
  // Deux groupes de tailles différentes : comparer les effectifs serait injuste.
  let nA: number, nB: number, eA: number, eB: number
  do {
    nA = choix([30, 40, 50]); nB = choix([10, 20, 25])
    eA = Math.round((nA * 5 * alea(4, 14)) / 100); eB = Math.round((nB * 5 * alea(4, 16)) / 100)
  } while ((100 * eA) % nA !== 0 || (100 * eB) % nB !== 0 || eA <= eB || eA * nB >= eB * nA)
  const bonne = 'Les fréquences, en pourcentage.'
  return {
    ...base,
    consigne: `Dans l'équipe Alpha, ${eA} cadets sur ${nA} aiment le foot. Dans l'équipe Bêta, ${eB} cadets sur ${nB} aiment le foot. Pour montrer dans quelle équipe le foot a le plus de succès, que faut-il représenter ?`,
    choix: melange([bonne, 'Les effectifs.', 'Les effectifs totaux.']),
    attendu: bonne,
    verifier: qcm(bonne, E('representation')),
    explication: `Les deux équipes n'ont pas la même taille : comparer ${eA} et ${eB} serait injuste. ${eA} sur ${nA}, c'est ${(100 * eA) / nA} % ; ${eB} sur ${nB}, c'est ${(100 * eB) / nB} %. Avec les fréquences, on voit que le foot a plus de succès chez les Bêta, qui sont pourtant moins nombreux à l'aimer.`,
    indice: 'Les deux équipes ont-elles le même nombre de cadets ?',
  }
}

// ───────────────────────── Objectif 6 : la moyenne ─────────────────────────

interface SerieMoyenne { enonce: (l: string, n: number) => string; min: number; max: number; u: string; quoi: string }
const SERIES: SerieMoyenne[] = [
  { min: 7, max: 18, u: '', quoi: 'note', enonce: (l, n) => `Voici les ${n} notes sur 20 ${de(choix(PRENOMS))} en mathématiques ce trimestre : ${l}. Quelle est la moyenne de ces notes ?` },
  { min: 1, max: 6, u: 'buts', quoi: 'match', enonce: (l, n) => `Buts marqués par une équipe de foot lors de ses ${n} derniers matchs : ${l}. Combien de buts a-t-elle marqués en moyenne par match ?` },
  { min: 6, max: 24, u: 'points', quoi: 'match', enonce: (l, n) => `Points marqués par ${choix(PRENOMS)} lors de ses ${n} derniers matchs de basket : ${l}. Combien de points cela fait-il en moyenne par match ?` },
  { min: 9, max: 27, u: '°C', quoi: 'jour', enonce: (l, n) => `Températures relevées à midi pendant ${n} jours, en °C : ${l}. Quelle est la température moyenne ?` },
  { min: 4, max: 16, u: 'km', quoi: 'sortie', enonce: (l, n) => `Distances parcourues par un éclaireur lors de ses ${n} dernières sorties, en kilomètres : ${l}. Quelle distance a-t-il parcourue en moyenne par sortie ?` },
  { min: 40, max: 95, u: 'km', quoi: 'jour', enonce: (l, n) => `Un drakkar viking a navigué pendant ${n} jours. Distances parcourues chaque jour, en kilomètres : ${l}. Quelle distance a-t-il parcourue en moyenne par jour ?` },
]
const SERIES_ZERO: SerieMoyenne[] = [
  { min: 0, max: 5, u: 'buts', quoi: 'match', enonce: (l, n) => `Buts marqués par une équipe de foot lors de ses ${n} derniers matchs : ${l}. Combien de buts a-t-elle marqués en moyenne par match ?` },
  { min: 0, max: 8, u: 'livres', quoi: 'cadet', enonce: (l, n) => `Nombre de livres lus cet été par chacun des ${n} cadets d'une équipe : ${l}. Combien de livres un cadet a-t-il lus en moyenne ?` },
  { min: 0, max: 9, u: 'paniers', quoi: 'match', enonce: (l, n) => `Paniers réussis par ${choix(PRENOMS)} lors de ses ${n} derniers matchs de basket : ${l}. Combien de paniers cela fait-il en moyenne par match ?` },
]
/** Séries à une décimale : les bornes sont en dixièmes. */
const SERIES_DECIMALES: SerieMoyenne[] = [
  { min: 85, max: 119, u: 's', quoi: 'course', enonce: (l, n) => `Temps ${de(choix(PRENOMS))} au 60 mètres lors de ses ${n} dernières courses, en secondes : ${l}. Quel est son temps moyen ?` },
  { min: 28, max: 45, u: 'm', quoi: 'saut', enonce: (l, n) => `Longueurs des ${n} sauts ${de(choix(PRENOMS))} au concours de saut en longueur, en mètres : ${l}. Quelle est la longueur moyenne d'un saut ?` },
  { min: 5, max: 39, u: 'kg', quoi: 'caillou', enonce: (l, n) => `Masses des ${n} cailloux rapportés par le rover, en kilogrammes : ${l}. Quelle est la masse moyenne d'un caillou ?` },
]

/** La valeur la plus fréquente d'une série, si elle apparaît au moins deux fois et plus souvent que toutes les autres. */
function plusFrequente(t: number[]): number | undefined {
  const compte = new Map<number, number>()
  for (const x of t) compte.set(x, (compte.get(x) ?? 0) + 1)
  const tri = [...compte.entries()].sort((a, b) => b[1] - a[1])
  return tri[0][1] >= 2 && (tri.length === 1 || tri[1][1] < tri[0][1]) ? tri[0][0] : undefined
}

const moyenne: Generateur = (niv) => {
  let vals: number[], c: SerieMoyenne, zeros = 0, plus = ''
  if (niv <= 1) {
    // Moyenne entière de trois ou quatre petites valeurs.
    c = choix(SERIES.slice(0, 5))
    const n = choix([3, 4])
    do {
      vals = Array.from({ length: n }, () => alea(c.min, c.max))
      if (alea(1, 3) === 1) vals[1] = vals[0]
    } while (somme(vals) % n !== 0 || new Set(vals).size === 1 || Math.max(...vals) - Math.min(...vals) > 10)
  } else if (niv === 2) {
    // Moyenne décimale de quatre ou cinq valeurs entières.
    c = choix(SERIES)
    const n = choix([4, 5])
    do {
      vals = Array.from({ length: n }, () => alea(c.min, c.max))
      if (alea(1, 3) === 1) vals[n - 1] = vals[0]
    } while (somme(vals) % n === 0)
    plus = ' Une moyenne n\'est pas forcément un nombre entier, ni une valeur de la série.'
  } else if (pile()) {
    // Une série qui contient un zéro : il compte comme les autres valeurs.
    c = choix(SERIES_ZERO)
    const n = choix([4, 5])
    do {
      vals = Array.from({ length: n }, () => alea(c.min, c.max))
      vals[alea(0, n - 1)] = 0
      zeros = vals.filter((x) => x === 0).length
    } while (zeros > 1 || somme(vals) < n)
    plus = ` Le 0 est une valeur comme les autres : on divise bien par ${n}, pas par ${n - 1}.`
  } else {
    // Des valeurs à une décimale (tirées en dixièmes, pour que la moyenne ait deux décimales au plus).
    c = choix(SERIES_DECIMALES)
    const n = choix([4, 5])
    let dixiemes: number[]
    do dixiemes = Array.from({ length: n }, () => alea(c.min, c.max))
    while ((n === 4 && somme(dixiemes) % 2 !== 0) || new Set(dixiemes).size < n)
    vals = dixiemes.map((x) => x / 10)
  }
  const n = vals.length, S = arrondi(somme(vals)), m = arrondi(S / n)
  const mode = plusFrequente(vals), milieu = (Math.min(...vals) + Math.max(...vals)) / 2
  return {
    gen: 'moyenne', obj: O(6), kind: 'nombre', unite: c.u || undefined,
    consigne: c.enonce(enListe(vals), n),
    ...avec(m, c.u),
    verifier: numerique(m, (x) =>
      egal(x, S) ? E('moy-somme')
      : zeros > 0 && egal(x, S / (n - zeros)) ? E('moy-diviseur')
      : mode !== undefined && egal(x, mode) ? E('moy-mode')
      : egal(x, milieu) ? E('moy-milieu')
      : undefined),
    explication: `On additionne les ${n} valeurs : ${addition(vals)} = ${fmt(S)}. On divise par le nombre de valeurs : ${fmt(S)} ÷ ${n} = ${fmt(m)}.${plus}`,
    indice: 'Additionne toutes les valeurs, puis partage ce total en autant de parts qu\'il y a de valeurs.',
  }
}

const MANQUES = [
  { min: 6, max: 19, u: '', debut: (n: number, m: string) => `${choix(PRENOMS)} veut avoir exactement ${m} de moyenne sur ${n} contrôles notés sur 20.`, connus: (n: number, l: string) => `Ses ${n - 1} premières notes sont : ${l}.`, q: 'Quelle note lui faut-il au dernier contrôle ?' },
  { min: 0, max: 7, u: 'buts', debut: (n: number, m: string) => `En ${n} matchs, une équipe a marqué en moyenne ${m} ${Number(m.replace(',', '.')) < 2 ? 'but' : 'buts'} par match.`, connus: (n: number, l: string) => `Buts marqués lors des ${n - 1} premiers matchs : ${l}.`, q: 'Combien de buts a-t-elle marqués au dernier match ?' },
  { min: 20, max: 90, u: 'points', debut: (n: number, m: string) => `Un joueur a fait ${n} parties, avec un score moyen de ${m} points.`, connus: (n: number, l: string) => `Ses scores aux ${n - 1} premières parties : ${l}.`, q: 'Quel est son score à la dernière partie ?' },
  { min: 8, max: 28, u: '°C', debut: (n: number, m: string) => `Sur ${n} jours, la température moyenne à midi est de ${m} °C.`, connus: (n: number, l: string) => `Températures des ${n - 1} premiers jours, en °C : ${l}.`, q: 'Quelle température a-t-on relevée le dernier jour ?' },
]
const TOTAUX = [
  { m: () => alea(2, 4), n: () => alea(4, 12), t: (m: string, n: number) => `Une équipe a joué ${n} matchs et a marqué en moyenne ${m} buts par match. Combien de buts a-t-elle marqués en tout ?`, u: 'buts' },
  { m: () => 5 * alea(4, 12), n: () => alea(3, 6), t: (m: string, n: number) => `Un joueur a fait ${n} parties, avec un score moyen de ${m} points. Combien de points a-t-il marqués en tout ?`, u: 'points' },
  { m: () => alea(6, 15), n: () => alea(3, 7), t: (m: string, n: number) => `Un éclaireur a marché en moyenne ${m} km par jour pendant ${n} jours. Quelle distance a-t-il parcourue en tout ?`, u: 'km' },
]

const moyenneManquante: Generateur = (niv) => {
  const base = { gen: 'moyenne-manquante', obj: O(6), kind: 'nombre' as const }
  if (niv <= 1 && pile()) {
    // Retrouver le total à partir de la moyenne.
    const c = choix(TOTAUX), m = c.m(), n = c.n()
    return {
      ...base, unite: c.u,
      consigne: c.t(fmt(m), n),
      attendu: `${m * n} ${c.u}`,
      verifier: numerique(m * n, (x) => (egal(x, m + n) || egal(x, m / n) ? 'modele' : undefined)),
      explication: `La moyenne est le total divisé par le nombre de valeurs. Donc le total est la moyenne multipliée par le nombre de valeurs : ${m} × ${n} = ${m * n}.`,
      indice: 'Si chaque valeur était égale à la moyenne, combien cela ferait-il en tout ?',
    }
  }
  if (niv >= 3 && pile()) {
    // Une nouvelle valeur arrive : quelle est la nouvelle moyenne ?
    const notes = pile()
    const n = choix([3, 4])
    const m = notes ? alea(9, 15) : 10 * alea(3, 7)
    let v = m
    while (v === m) v = notes ? alea(Math.max(2, m - 6), Math.min(20, m + 6)) : 10 * alea(1, 9)
    const T = m * n, nouvelle = arrondi((T + v) / (n + 1))
    return {
      ...base, unite: notes ? undefined : 'points',
      consigne: notes
        ? `Après ${n} contrôles, ${choix(PRENOMS)} a exactement ${m} de moyenne. Au contrôle suivant, la note obtenue est ${v}. Quelle est la nouvelle moyenne, sur les ${n + 1} contrôles ?`
        : `Après ${n} parties, le score moyen d'un joueur est de ${m} points. À la partie suivante, il marque ${v} points. Quel est son nouveau score moyen, sur les ${n + 1} parties ?`,
      attendu: notes ? fmt(nouvelle) : `${fmt(nouvelle)} points`,
      verifier: numerique(nouvelle, (x) => (egal(x, (m + v) / 2) ? E('moy-moyennes') : egal(x, T + v) ? E('moy-somme') : egal(x, (T + v) / n) ? E('moy-diviseur') : undefined)),
      explication: `Total des ${n} premières valeurs : ${m} × ${n} = ${T}. Avec la nouvelle : ${T} + ${v} = ${T + v}. Nouvelle moyenne : ${T + v} ÷ ${n + 1} = ${fmt(nouvelle)}.`,
      indice: 'Retrouve d\'abord le total des premières valeurs, grâce à leur moyenne.',
    }
  }
  // Retrouver la valeur qui manque : moyenne entière aux niveaux 1 et 2, décimale au niveau 3.
  const c = choix(MANQUES)
  // Les scores sont des multiples de 5 : avec cinq parties, leur moyenne serait toujours entière, d'où quatre parties au niveau 3.
  const n = niv <= 1 ? 3 : niv >= 3 && c.u === 'points' ? 4 : choix([4, 5])
  let vals: number[]
  do vals = Array.from({ length: n }, () => (c.u === 'points' ? 5 * alea(c.min / 5, c.max / 5) : alea(c.min, c.max)))
  while ((niv >= 3) === (somme(vals) % n === 0) || new Set(vals).size === 1 || (c.u === 'buts' && somme(vals) < n))
  const T = somme(vals), m = arrondi(T / n), connus = vals.slice(0, n - 1), S = somme(connus), x = vals[n - 1]
  return {
    ...base, unite: c.u || undefined,
    consigne: `${c.debut(n, fmt(m))} ${c.connus(n, enListe(connus))} ${c.q}`,
    ...avec(x, c.u),
    verifier: numerique(x, (r) => (egal(r, m) ? E('moy-sens') : egal(r, T) ? E('question') : egal(r, m * (n - 1) - S) ? E('moy-diviseur') : undefined)),
    explication: `Pour une moyenne de ${fmt(m)} sur ${n} valeurs, il faut un total de ${fmt(m)} × ${n} = ${T}. Les ${n - 1} valeurs connues donnent ${addition(connus)} = ${S}. Il manque donc ${T} − ${S} = ${x}.`,
    indice: 'Quel total faut-il atteindre pour obtenir cette moyenne ? Compare-le avec le total déjà obtenu.',
  }
}

const moyenneInterpreter: Generateur = (niv) => {
  const base = { gen: 'moyenne-interpreter', obj: O(6), kind: 'qcm' as const }
  const sens = E('moy-sens')
  if (niv <= 1) {
    if (pile()) {
      const m = alea(9, 14)
      const [debut, tous, un, partage] = choix([
        [`Au dernier contrôle, la moyenne de la classe est ${m} sur 20.`, `Tous les élèves ont eu ${m}.`, `Au moins un élève a eu exactement ${m}.`, `Si l'on partageait équitablement tous les points de la classe, chaque élève aurait ${m}.`],
        [`Dans une équipe de cadets, on compte en moyenne ${m} pompes par cadet à l'entraînement.`, `Tous les cadets ont fait ${m} pompes.`, `Au moins un cadet a fait exactement ${m} pompes.`, `Si l'on partageait équitablement toutes les pompes de l'équipe, chaque cadet en aurait fait ${m}.`],
        [`Les joueurs d'un club ont en moyenne ${m} ans.`, `Tous les joueurs ont ${m} ans.`, `Au moins un joueur a exactement ${m} ans.`, `Si tous les joueurs avaient le même âge, avec le même total d'années, ils auraient ${m} ans.`],
      ])
      return {
        ...base,
        consigne: `${debut} Quelle phrase est forcément vraie ?`,
        choix: melange([tous, un, partage]),
        attendu: partage,
        verifier: qcm(partage, sens),
        explication: `La moyenne est la valeur que chacun aurait si le total était partagé équitablement. En réalité, les valeurs peuvent être très différentes, et il se peut que personne n'ait exactement ${m} : avec seulement deux valeurs, ${m - 3} et ${m + 3}, la moyenne est déjà ${m}.`,
        indice: 'La moyenne ne dit rien de chaque valeur prise une à une : elle résume le total.',
      }
    }
    const n = choix([2, 4, 6]), m = alea(1, 3) + 0.5, T = m * n
    const mb = avec(m, 'buts').attendu
    const bonne = `Elle a marqué ${T} buts en tout.`
    return {
      ...base,
      consigne: `En ${n} matchs, une équipe de foot a marqué en moyenne ${mb} par match. Que peut-on affirmer ?`,
      choix: melange([bonne, `Elle a marqué ${mb} à chaque match.`, `Elle a marqué ${mb} à au moins un match.`]),
      attendu: bonne,
      verifier: qcm(bonne, sens),
      explication: `Total = moyenne × nombre de matchs : ${fmt(m)} × ${n} = ${T} buts. Personne ne marque ${mb} dans un match : une moyenne n'est pas forcément une valeur de la série, ni même une valeur possible.`,
      indice: 'Peut-on marquer un demi-but ?',
    }
  }
  if (niv === 2) {
    if (pile()) {
      // Une nouvelle note : la moyenne monte, descend ou ne bouge pas.
      const n = choix([3, 4]), m = alea(9, 15)
      const v = choix([m, alea(Math.max(2, m - 6), m - 1), alea(m + 1, Math.min(20, m + 5))])
      const bonne = v > m ? 'Elle augmente.' : v < m ? 'Elle diminue.' : 'Elle ne change pas.'
      const T = m * n, nouvelle = arrondi((T + v) / (n + 1))
      return {
        ...base,
        consigne: `Après ${n} contrôles, ${choix(PRENOMS)} a exactement ${m} de moyenne. Au contrôle suivant, la note obtenue est ${v}. Que devient la moyenne ?`,
        choix: ['Elle augmente.', 'Elle diminue.', 'Elle ne change pas.'],
        attendu: bonne,
        verifier: qcm(bonne, sens),
        explication: `${v > m ? `${v} est au-dessus de la moyenne ${m} : cette note tire la moyenne vers le haut.` : v < m ? `${v} est en dessous de la moyenne ${m} : cette note tire la moyenne vers le bas.` : `Une note égale à la moyenne ne la change pas.`} Vérification : total ${m} × ${n} = ${T}, puis ${T} + ${v} = ${T + v}, et ${T + v} ÷ ${n + 1} = ${fmt(nouvelle)}.`,
        indice: 'Compare la nouvelle note à la moyenne actuelle.',
      }
    }
    // Une moyenne est toujours comprise entre la plus petite et la plus grande valeur.
    let vals: number[]
    do vals = Array.from({ length: 4 }, () => alea(5, 19))
    while (somme(vals) % 4 !== 0 || new Set(vals).size < 4)
    const m = somme(vals) / 4, min = Math.min(...vals), max = Math.max(...vals)
    const bas = min - alea(1, 3), haut = max + alea(1, 3)
    return {
      ...base,
      consigne: `Sans poser de calcul : une seule de ces valeurs peut être la moyenne de la série ${enListe(vals)}. Laquelle ?`,
      choix: melange([fmt(m), fmt(bas), fmt(haut)]),
      attendu: fmt(m),
      verifier: qcm(fmt(m), sens),
      explication: `Une moyenne est toujours comprise entre la plus petite valeur (${min}) et la plus grande (${max}) : ${bas} et ${haut} sont impossibles. Vérification : ${addition(vals)} = ${somme(vals)}, et ${somme(vals)} ÷ 4 = ${m}.`,
      indice: 'Repère la plus petite et la plus grande valeur de la série.',
    }
  }
  const forme = alea(1, 3)
  if (forme === 1) {
    const m = alea(10, 14), a = m - alea(2, 5)
    const bonne = `Elle est supérieure à ${m}.`
    return {
      ...base,
      consigne: `La moyenne de quatre notes est ${m}. La plus basse des quatre est ${a}. Que peut-on dire de la plus haute ?`,
      choix: melange([bonne, `Elle est égale à ${m}.`, `Elle est inférieure à ${m}.`]),
      attendu: bonne,
      verifier: qcm(bonne, sens),
      explication: `La note ${a} est en dessous de la moyenne : il lui manque ${m - a} points pour atteindre ${m}. Pour que la moyenne soit quand même ${m}, il faut qu'au moins une note dépasse ${m} et compense. La plus haute note est donc supérieure à ${m}.`,
      indice: 'Si aucune note ne dépassait la moyenne, le total serait-il suffisant ?',
    }
  }
  if (forme === 2) {
    const n = choix([3, 4, 5]), m = 10 * alea(3, 8), d = 10 * alea(1, 2)
    const bonne = 'Ils ont marqué le même nombre de points au total.'
    const exemple = [m - d, ...Array<number>(n - 2).fill(m), m + d]
    return {
      ...base,
      consigne: `Deux joueurs ont chacun fait ${n} parties et ont la même moyenne : ${m} points par partie. Que peut-on affirmer ?`,
      choix: melange([bonne, 'Ils ont fait exactement les mêmes scores.', 'Ils ont le même meilleur score.']),
      attendu: bonne,
      verifier: qcm(bonne, sens),
      explication: `Même moyenne et même nombre de parties, donc même total : ${m} × ${n} = ${m * n} points. Mais les scores peuvent être très différents : ${enListe(Array<number>(n).fill(m))} pour l'un, ${enListe(exemple)} pour l'autre, et la moyenne est ${m} dans les deux cas.`,
      indice: 'Que connaît-on vraiment quand on connaît la moyenne et le nombre de parties ?',
    }
  }
  // Une valeur très grande tire la moyenne vers le haut.
  let petits: number[], grand: number
  do {
    petits = Array.from({ length: 4 }, () => alea(6, 14))
    grand = alea(50, 80)
  } while ((somme(petits) + grand) % 5 !== 0)
  const vals = melange([...petits, grand]), m = somme(vals) / 5
  const bonne = 'Quatre amis sur cinq ont moins de cartes que la moyenne.'
  return {
    ...base,
    consigne: `Cinq amis comptent leurs cartes à collectionner : ${enListe(vals)}. La moyenne est ${m} cartes. Que peut-on affirmer ?`,
    choix: melange([bonne, 'Plus de la moitié des amis ont plus de cartes que la moyenne.', `Les cinq amis ont tous à peu près ${m} cartes.`]),
    attendu: bonne,
    verifier: qcm(bonne, sens),
    explication: `${addition(vals)} = ${somme(vals)}, et ${somme(vals)} ÷ 5 = ${m}. Une seule valeur très grande (${grand}) tire la moyenne vers le haut : les quatre autres amis sont en dessous de ${m}. La moyenne seule ne décrit pas toujours bien un groupe.`,
    indice: 'Compare chaque valeur à la moyenne.',
  }
}

// ───────────────────────── Automatismes du chapitre ─────────────────────────

const autoPourcentage: Generateur = (niv) => {
  const p = choix(niv <= 1 ? [50, 10, 25] : [50, 10, 25, 20, 75, 30])
  const N = p === 50 ? 2 * alea(6, 60) : p === 10 ? (niv <= 1 ? 10 * alea(2, 30) : 5 * alea(3, 40)) : p === 25 ? 4 * alea(3, 30) : p === 20 ? 5 * alea(3, 30) : p === 75 ? 4 * alea(2, 20) : 10 * alea(2, 12)
  const v = arrondi((N * p) / 100)
  const methode =
    p === 50 ? `50 %, c'est la moitié : ${N} ÷ 2 = ${fmt(v)}.`
    : p === 10 ? `10 %, c'est le dixième : ${N} ÷ 10 = ${fmt(v)}.`
    : p === 25 ? `25 %, c'est le quart : ${N} ÷ 4 = ${fmt(v)} (la moitié de la moitié).`
    : p === 20 ? `20 %, c'est le cinquième : ${N} ÷ 5 = ${fmt(v)} (ou deux fois 10 %).`
    : p === 75 ? `75 %, ce sont les trois quarts : le quart de ${N} est ${N / 4}, et 3 × ${N / 4} = ${fmt(v)}.`
    : `10 % de ${N}, c'est ${N / 10} ; 30 %, c'est trois fois plus : 3 × ${N / 10} = ${fmt(v)}.`
  return {
    gen: 'auto-pourcentage', obj: O('a1'), kind: 'nombre',
    consigne: 'Calcule de tête.',
    calcul: `${p} % de ${N}`,
    attendu: fmt(v),
    verifier: numerique(v),
    explication: methode,
  }
}

const autoTableau: Generateur = () => questionCellule('auto-tableau', O('a2'))

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  depouiller, 'tableau-manquant': tableauManquant,
  'effectif-total': effectifTotal, 'freq-fraction': freqFraction, 'freq-decimal': freqDecimal, 'freq-pourcent': freqPourcent, 'effectif-frequence': effectifFrequence,
  'lire-barres': lireBarres, 'lire-circulaire': lireCirculaire, 'lire-graphique': lireGraphique, 'lire-tableau': lireTableau,
  'placer-point': placerPoint, 'barre-fausse': barreFausse, 'echelle-barres': echelleBarres, 'angle-circulaire': angleCirculaire,
  'choisir-representation': choisirRepresentation,
  moyenne, 'moyenne-manquante': moyenneManquante, 'moyenne-interpreter': moyenneInterpreter,
  'auto-pourcentage': autoPourcentage, 'auto-tableau': autoTableau,
}

/** Pour chaque objectif, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['depouiller', 'tableau-manquant'],
  [O(2)]: ['effectif-total', 'freq-fraction', 'freq-decimal', 'freq-pourcent', 'effectif-frequence'],
  [O(3)]: ['lire-barres', 'lire-circulaire', 'lire-graphique', 'lire-tableau'],
  [O(4)]: ['placer-point', 'barre-fausse', 'echelle-barres', 'angle-circulaire'],
  [O(5)]: ['choisir-representation'],
  [O(6)]: ['moyenne', 'moyenne-manquante', 'moyenne-interpreter'],
  [O('a1')]: ['auto-pourcentage'],
  [O('a2')]: ['auto-tableau'],
}

export const AUTOMATISMES = [O('a1'), O('a2')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les dix questions du test de départ : une ou deux par grande idée du chapitre. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O(1), 1, 'depouiller'), questionPour(O(2), 1, 'effectif-total'), questionPour(O(2), 1, 'freq-fraction'), questionPour(O(2), 1, 'freq-pourcent'),
    questionPour(O(3), 1, 'lire-barres'), questionPour(O(3), 2, 'lire-circulaire'), questionPour(O(3), 1, 'lire-graphique'),
    questionPour(O(5), 1), questionPour(O(6), 1, 'moyenne'), questionPour(O(6), 1, 'moyenne-interpreter'),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'Recueillir et organiser des données',
  [O(2)]: 'Effectifs et fréquences',
  [O(3)]: 'Lire tableaux, diagrammes et graphiques',
  [O(4)]: 'Représenter des données',
  [O(5)]: 'Choisir la bonne représentation',
  [O(6)]: 'Calculer et interpréter une moyenne',
  [O('a1')]: 'Calcul mental : pourcentage d\'un nombre',
  [O('a2')]: 'Lire une valeur dans un tableau',
}
