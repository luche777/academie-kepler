// Chapitre « Opérations » : les questions, fabriquées au hasard, et le diagnostic de chaque erreur.
// Chaque générateur est rattaché à un objectif officiel du programme (operations.1 à .11) ou à un automatisme (.a1 à .a3).

import type { Bloc, Figure, Generateur, Question, Verdict } from '../../../moteur/types'
import { alea, arrondi, choix, egal, melange, nb, pile } from '../../../moteur/nombres'
import { numerique, qcm } from '../../../moteur/verif'
import { calculer } from '../../../moteur/algebre'
import { tirer } from '../../outils'

const O = (n: number | string) => `operations.${n}`

/** Les erreurs que le chapitre sait reconnaître, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  'operations-mot-trompeur': {
    titre: 'Un mot de l\'énoncé t\'a piégé',
    conseil: '« De plus » ou « fois plus » ne veulent pas toujours dire addition ou multiplication : demande-toi qui a le plus, et ce que l\'on cherche.',
  },
  'operations-ordre-grandeur': {
    titre: 'Ce résultat n\'a pas le bon ordre de grandeur',
    conseil: 'Remplace chaque nombre par un nombre proche et simple, calcule de tête, puis garde le résultat le plus proche.',
  },
  'operations-etape-oubliee': {
    titre: 'Il manque une étape',
    conseil: 'Ton calcul est juste, mais il ne répond pas encore à la question : relis-la, puis termine.',
  },
  'operations-question': {
    titre: 'Ce n\'est pas ce que demande la question',
    conseil: 'Relis la dernière phrase de l\'énoncé et souligne ce que l\'on cherche avant de répondre.',
  },
  'operations-div-virgule': {
    titre: 'Les bons chiffres, mais la virgule est mal placée',
    conseil: 'Multiplie le dividende ET le diviseur par le même nombre (10, 100 ou 1 000), puis vérifie avec une multiplication.',
  },
  'operations-div-un-seul': {
    titre: 'Tu n\'as transformé que le diviseur',
    conseil: 'Pour ne pas changer le quotient, on multiplie les deux nombres, le dividende et le diviseur, par le même nombre.',
  },
  'operations-div-multiplie': {
    titre: 'Tu as multiplié au lieu de diviser',
    conseil: 'Diviser par 0,5, c\'est chercher combien de fois 0,5 est contenu dans le nombre : le résultat est plus grand que le nombre de départ.',
  },
  'operations-gauche-droite': {
    titre: 'Tu as calculé de gauche à droite, sans tenir compte des priorités',
    conseil: 'Sans parenthèses, effectue d\'abord les multiplications et les divisions, ensuite seulement les additions et les soustractions.',
  },
  'operations-priorite': {
    titre: 'Une addition ou une soustraction a été faite trop tôt',
    conseil: 'Souligne les multiplications et les divisions : ce sont elles que l\'on calcule en premier.',
  },
  'operations-ordre-egal': {
    titre: 'L\'ordre des calculs n\'est pas le bon',
    conseil: 'Quand il n\'y a que des additions et des soustractions (ou que des multiplications et des divisions), on calcule de gauche à droite.',
  },
  'operations-parentheses-ignorees': {
    titre: 'Tu n\'as pas commencé par les parenthèses',
    conseil: 'Un calcul entre parenthèses passe avant tout le reste : effectue-le d\'abord, puis recopie ce qui reste.',
  },
  'operations-parentheses-oubliees': {
    titre: 'Il manque des parenthèses',
    conseil: 'Si une addition ou une soustraction doit être faite avant une multiplication ou une division, il faut l\'entourer de parenthèses.',
  },
  'operations-deja-calcule': {
    titre: 'Tu as déjà effectué une partie du calcul',
    conseil: 'On demande l\'expression, pas son résultat : elle doit contenir tous les nombres de l\'énoncé, sans rien calculer.',
  },
  'operations-traduction': {
    titre: 'L\'expression ne correspond pas à l\'énoncé',
    conseil: 'Suis l\'énoncé pas à pas, écris chaque opération dans l\'ordre, puis vérifie en calculant ton expression avec les priorités.',
  },
  'operations-derniere-operation': {
    titre: 'Le nom d\'un calcul vient de sa dernière opération',
    conseil: 'Cherche l\'opération que l\'on effectue en dernier : addition, c\'est une somme ; soustraction, une différence ; multiplication, un produit ; division, un quotient.',
  },
  'operations-termes-facteurs': {
    titre: 'Termes et facteurs sont mélangés',
    conseil: 'Les termes s\'additionnent ou se soustraient, les facteurs se multiplient. Un terme peut être lui-même un produit, comme 4 × 5.',
  },
  'operations-phrase': {
    titre: 'La phrase n\'a pas été traduite dans le bon ordre',
    conseil: 'Le premier mot (somme, différence, produit, quotient) annonce la dernière opération : écris d\'abord l\'expression, avec des parenthèses si besoin.',
  },
  'operations-distribuer': {
    titre: 'Le nombre n\'a été distribué qu\'à un seul terme',
    conseil: 'Dans 7 × (100 + 3), le facteur 7 multiplie 100 ET 3 : on obtient 7 × 100 + 7 × 3.',
  },
  'operations-multiple-diviseur': {
    titre: 'Multiple et diviseur sont inversés',
    conseil: '35 = 5 × 7 : le grand nombre, 35, est le multiple ; les petits, 5 et 7, sont ses diviseurs.',
  },
  'operations-liste-incomplete': {
    titre: 'Tout ce que tu as coché est juste, mais il en manque',
    conseil: 'Teste chaque nombre de la liste, l\'un après l\'autre, avant de valider.',
  },
  'operations-diviseurs-evidents': {
    titre: 'Deux diviseurs ont été oubliés',
    conseil: '1 et le nombre lui-même sont toujours des diviseurs : 12 = 1 × 12.',
  },
  'operations-critere-unites': {
    titre: 'Pour 3 et 9, le dernier chiffre ne suffit pas',
    conseil: 'Regarder le chiffre des unités marche pour 2, 5 et 10. Pour 3 et 9, on additionne tous les chiffres du nombre.',
  },
  'operations-critere-trois-neuf': {
    titre: 'Divisible par 3 ne veut pas dire divisible par 9',
    conseil: 'Pour 9, la somme des chiffres doit être dans la table de 9 (9, 18, 27…), pas seulement dans celle de 3.',
  },
  'operations-critere-somme': {
    titre: 'La somme des chiffres est à revoir',
    conseil: 'Additionne tous les chiffres du nombre, puis demande-toi si cette somme est dans la table de 3 (ou de 9).',
  },
  'operations-critere-rappel': {
    titre: 'Les critères par 2, 5 et 10 sont à revoir',
    conseil: 'Divisible par 2 : le chiffre des unités est 0, 2, 4, 6 ou 8. Par 5 : c\'est 0 ou 5. Par 10 : c\'est 0.',
  },
  'operations-algo-arret': {
    titre: 'L\'algorithme ne s\'est pas arrêté au bon moment',
    conseil: 'À chaque étape, relis la condition d\'arrêt avant de continuer, et note tous les résultats intermédiaires.',
  },
  'operations-algo-tours': {
    titre: 'Le nombre de répétitions n\'est pas le bon',
    conseil: 'Fais un tableau avec une ligne par répétition, et coche chaque tour effectué.',
  },
  'operations-quotient-reste': {
    titre: 'Quotient et reste sont inversés',
    conseil: 'Dans 17 = 5 × 3 + 2, le quotient est 3 (le nombre de fois) et le reste est 2 (ce qui est en trop).',
  },
  'operations-dix-sens': {
    titre: 'La virgule est partie du mauvais côté',
    conseil: 'Multiplier par 10 rend le nombre 10 fois plus grand ; diviser par 10 le rend 10 fois plus petit. Vérifie le sens avant d\'écrire.',
  },
  'operations-virgule': {
    titre: 'Les bons chiffres, mais pas au bon rang',
    conseil: 'Compte de combien de rangs chaque chiffre doit se décaler, puis vérifie avec un ordre de grandeur.',
  },
}

// ───────────────────────── Outils : un calcul écrit comme une suite de jetons, effectué pas à pas ─────────────────────────

export type Signe = '+' | '−' | '×' | '÷'
export type Jeton = number | Signe | '(' | ')'

const estSigne = (j: Jeton): j is Signe => j === '+' || j === '−' || j === '×' || j === '÷'
const fort = (j: Jeton) => j === '×' || j === '÷'
const faible = (j: Jeton) => j === '+' || j === '−'

/** Écrit un calcul : [3, '+', 4, '×', 5] donne « 3 + 4 × 5 ». */
export const ecrire = (js: Jeton[]): string =>
  js.map((j) => (typeof j === 'number' ? nb(j) : j)).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')')

const operer = (a: number, s: Signe, b: number) => arrondi(s === '+' ? a + b : s === '−' ? a - b : s === '×' ? a * b : a / b)

export interface Pas { apres: Jeton[]; a: number; signe: Signe; b: number; r: number }

/**
 * Effectue une seule opération : celle que les priorités désignent (parenthèses, puis × et ÷, puis + et −, de gauche à droite),
 * ou celle du signe placé à l'indice « force » (pour montrer ce que donne un autre ordre).
 */
export function unPas(js: Jeton[], force?: number): Pas | null {
  let i = force ?? -1
  if (i < 0) {
    const fin = js.indexOf(')')
    const [d, f] = fin === -1 ? [0, js.length] : [js.lastIndexOf('(', fin) + 1, fin]
    for (let k = d; k < f && i < 0; k++) if (fort(js[k])) i = k
    for (let k = d; k < f && i < 0; k++) if (faible(js[k])) i = k
    if (i < 0) return null
  }
  const a = js[i - 1] as number, b = js[i + 1] as number, signe = js[i] as Signe
  const r = operer(a, signe, b)
  let apres: Jeton[] = [...js.slice(0, i - 1), r, ...js.slice(i + 2)]
  if (apres[i - 2] === '(' && apres[i] === ')') apres = [...apres.slice(0, i - 2), r, ...apres.slice(i + 1)]
  return { apres, a, signe, b, r }
}

/** Effectue tout le calcul : les étapes, les lignes successives à écrire, la valeur. */
export function derouler(js: Jeton[]) {
  const pas: Pas[] = []
  let courant = js
  for (let garde = 0; garde < 30; garde++) {
    const p = unPas(courant)
    if (!p) break
    pas.push(p)
    courant = p.apres
  }
  return { pas, valeur: courant[0] as number, lignes: [js, ...pas.map((p) => p.apres)].map(ecrire) }
}

const sansParentheses = (js: Jeton[]) => js.filter((j) => j !== '(' && j !== ')')

/** Le résultat (faux) obtenu en calculant de gauche à droite, sans priorités ni parenthèses. */
function gaucheDroite(js: Jeton[]): number {
  const p = sansParentheses(js)
  let v = p[0] as number
  for (let i = 1; i < p.length; i += 2) v = operer(v, p[i] as Signe, p[i + 1] as number)
  return v
}

/** Vrai si tous les résultats intermédiaires sont positifs et ont au plus « dec » décimales. */
const sain = (js: Jeton[], dec = 0) => {
  const d = derouler(js)
  return d.pas.length > 0 && d.pas.every((p) => Number.isFinite(p.r) && p.r >= 0 && egal(arrondi(p.r, dec), p.r))
}

function jusqua<T>(f: () => T, ok: (x: T) => boolean, secours: T): T {
  for (let i = 0; i < 400; i++) { const x = f(); if (ok(x)) return x }
  return secours
}

const fabriquer = (modeles: (() => Jeton[])[], dec = 0, autre: (js: Jeton[]) => boolean = () => true): Jeton[] =>
  jusqua(() => choix(modeles)(), (js) => sain(js, dec) && autre(js), [3, '+', 4, '×', 5])

/** Coupe un calcul à sa dernière opération : c'est elle qui lui donne son nom. */
function decouper(js: Jeton[]) {
  let niveau = 0, i = -1
  js.forEach((j, k) => {
    if (j === '(') niveau++
    else if (j === ')') niveau--
    else if (niveau === 0 && estSigne(j) && (i < 0 || faible(j) || fort(js[i]))) i = k
  })
  const nu = (p: Jeton[]) => {
    if (p[0] !== '(' || p[p.length - 1] !== ')') return p
    let n = 0
    for (let k = 0; k < p.length - 1; k++) { if (p[k] === '(') n++; else if (p[k] === ')') n--; if (n === 0) return p }
    return p.slice(1, -1)
  }
  return { signe: js[i] as Signe, gauche: nu(js.slice(0, i)), droite: nu(js.slice(i + 1)) }
}

const NOM_OP: Record<Signe, string> = { '+': 'l\'addition', '−': 'la soustraction', '×': 'la multiplication', '÷': 'la division' }
const NATURE: Record<Signe, string> = { '+': 'une somme', '−': 'une différence', '×': 'un produit', '÷': 'un quotient' }
const LA_NATURE: Record<Signe, string> = { '+': 'la somme', '−': 'la différence', '×': 'le produit', '÷': 'le quotient' }

/** La règle de priorité qui s'applique à ce calcul, en une phrase. */
function regle(js: Jeton[]): string {
  const f = js.some(fort), a = js.some(faible)
  if (js.includes('(')) return 'Le calcul entre parenthèses passe en premier.'
  if (f && a) return 'Sans parenthèses, les multiplications et les divisions passent avant les additions et les soustractions.'
  return `Il n'y a que des ${f ? 'multiplications et des divisions' : 'additions et des soustractions'} : on calcule de gauche à droite.`
}

/** Reconnaît les erreurs d'ordre : parenthèses ignorées, calcul de gauche à droite, addition faite trop tôt. */
function piegeOrdre(js: Jeton[]) {
  const v = derouler(js).valeur
  const plat = sansParentheses(js)
  const aPar = plat.length !== js.length
  const sp = derouler(plat).valeur, gd = gaucheDroite(js)
  const mixte = plat.some(fort) && plat.some(faible)
  const forces: [number, string][] = []
  if (!aPar)
    plat.forEach((j, i) => {
      if (!estSigne(j)) return
      const val = derouler(unPas(plat, i)!.apres).valeur
      if (Number.isFinite(val) && !egal(val, v)) forces.push([val, mixte && faible(j) ? 'operations-priorite' : 'operations-ordre-egal'])
    })
  return (r: number): string | undefined => {
    if (aPar) return (!egal(sp, v) && egal(r, sp)) || (!egal(gd, v) && egal(r, gd)) ? 'operations-parentheses-ignorees' : undefined
    if (!egal(gd, v) && egal(r, gd)) return 'operations-gauche-droite'
    return forces.find(([x]) => egal(x, r))?.[1]
  }
}

/** Un programme de calcul : son texte, l'expression qui le traduit (parenthèses comprises) et les résultats successifs. */
export function programme(depart: number, etapes: [Signe, number][]) {
  let js: Jeton[] = [depart]
  let bas = false
  const dits: string[] = []
  const valeurs = [depart]
  etapes.forEach(([s, n], i) => {
    if (fort(s) && bas) { js = ['(', ...js, ')']; bas = false }
    js = [...js, s, n]
    if (faible(s)) bas = true
    dits.push(s === '+' ? `ajouter ${nb(n)}` : s === '−' ? `soustraire ${nb(n)}` : `${s === '×' ? 'multiplier' : 'diviser'}${i > 0 ? ' le résultat' : ''} par ${nb(n)}`)
    valeurs.push(operer(valeurs[i], s, n))
  })
  // Avec des nombres à virgule, on sépare les étapes par des points-virgules pour ne pas confondre.
  const sep = [depart, ...etapes.map(([, n]) => n)].some((n) => !Number.isInteger(n)) ? ' ; ' : ', '
  const texte = `choisir ${nb(depart)}${sep}${dits.length > 1 ? `${dits.slice(0, -1).join(sep)}${sep}puis ` : ''}${dits[dits.length - 1]}`
  const calculs = etapes.map(([s, n], i) => `${nb(valeurs[i])} ${s} ${nb(n)} = ${nb(valeurs[i + 1])}`).join(' ; ')
  return { js, texte, valeurs, calculs, resultat: valeurs[valeurs.length - 1] }
}

const decimales = (x: number) => (String(arrondi(x)).split('.')[1] ?? '').length
const plusOuMoins = () => (pile() ? 1 : -1)
const enumerer = (xs: (string | number)[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} et ${xs[xs.length - 1]}`)

/** Choix multiples avec diagnostic : « piege » reçoit les choix cochés à tort et les bons choix oubliés. */
function cocher(bons: string[], piege: (enTrop: string[], oublies: string[]) => string) {
  return (rep: string): Verdict => {
    const coches = rep.split('|').filter(Boolean)
    const enTrop = coches.filter((c) => !bons.includes(c)), oublies = bons.filter((b) => !coches.includes(b))
    return enTrop.length === 0 && oublies.length === 0 ? { ok: true } : { ok: false, err: piege(enTrop, oublies) }
  }
}

/** Reconnaît un résultat qui a les bons chiffres mais pas la bonne virgule (10, 100 ou 1 000 fois trop grand ou trop petit). */
const decale = (r: number, v: number) => [10, 100, 1000].some((k) => egal(r, arrondi(v * k)) || egal(r, arrondi(v / k)))

// ───────────────────────── Objectif 2 : choisir la bonne opération ─────────────────────────

interface Situation { t: string; a: number; b: number; s: Signe; e: string; piege?: Signe }

const SITUATIONS: Record<1 | 2 | 3, (() => Situation)[]> = {
  1: [
    () => { const a = alea(12, 48), b = alea(12, 48); return { t: `Le module Alpha abrite ${a} cadets et le module Bêta en abrite ${b}. Combien de cadets vivent dans ces deux modules ?`, a, b, s: '+', e: 'On réunit deux groupes : c\'est une addition.' } },
    () => { const a = alea(30, 90) * 10, b = alea(4, 25) * 10; return { t: `La citerne de la base contient ${a} L d'eau. L'équipage en utilise ${b} L. Combien de litres reste-t-il ?`, a, b, s: '−', e: 'On retire une quantité : c\'est une soustraction.' } },
    () => { const b = alea(15, 60), a = b + alea(8, 60); return { t: `Le rover Alpha a parcouru ${a} km et le rover Bêta ${b} km. Combien de kilomètres Alpha a-t-il parcourus de plus que Bêta ?`, a, b, s: '−', e: 'On cherche l\'écart entre deux quantités : c\'est une soustraction.' } },
    () => { const a = alea(6, 25), b = choix([8, 12, 20, 24]); return { t: `La navette livre ${a} caisses. Chaque caisse contient ${b} rations. Combien de rations la navette livre-t-elle ?`, a, b, s: '×', e: `La même quantité, ${b} rations, est répétée ${a} fois : c'est une multiplication.` } },
    () => { const b = alea(3, 9), a = b * alea(4, 12); return { t: `On répartit équitablement ${a} rations entre ${b} cadets. Combien de rations chaque cadet reçoit-il ?`, a, b, s: '÷', e: 'On partage en parts égales : c\'est une division.' } },
    () => { const b = choix([4, 5, 6, 8]), a = b * alea(4, 12); return { t: `Un rover peut transporter ${b} caisses par voyage. Combien de voyages faut-il pour transporter ${a} caisses ?`, a, b, s: '÷', e: `On cherche combien de fois ${b} est contenu dans ${a} : c'est une division.` } },
    () => { const a = alea(4, 12), b = alea(25, 60); return { t: `Une flotte viking compte ${a} drakkars. Chaque drakkar embarque ${b} guerriers. Combien de guerriers la flotte transporte-t-elle ?`, a, b, s: '×', e: `Le même équipage de ${b} guerriers est répété ${a} fois : c'est une multiplication.` } },
    () => { const a = alea(18, 45), b = alea(12, 35); return { t: `Cette saison, ton club a marqué ${a} buts à domicile et ${b} buts à l'extérieur. Combien de buts a-t-il marqués en tout ?`, a, b, s: '+', e: 'On réunit les buts marqués à domicile et à l\'extérieur : c\'est une addition.' } },
    () => { const b = alea(12, 45) * 5, a = b + alea(4, 40) * 5; return { t: `Dans ton jeu, tu possèdes ${a} pièces d'or. Tu achètes une épée qui coûte ${b} pièces. Combien de pièces te reste-t-il ?`, a, b, s: '−', e: 'On retire le prix de l\'épée : c\'est une soustraction.' } },
    () => { const a = alea(3, 8), b = alea(2, 4); return { t: `Tu prépares ${a} gâteaux. Il faut ${b} œufs par gâteau. Combien d'œufs te faut-il ?`, a, b, s: '×', e: `Le même nombre d'œufs, ${b}, est répété ${a} fois : c'est une multiplication.` } },
  ],
  2: [
    () => { const a = alea(121, 479) / 10, b = alea(21, 99) / 10; return { t: `Un réservoir contient ${nb(a)} L de carburant. On y ajoute ${nb(b)} L. Quelle quantité contient-il maintenant ?`, a, b, s: '+', e: 'On ajoute une quantité : c\'est une addition.' } },
    () => { const a = choix([0.4, 0.6, 0.8, 1.2, 1.5, 2.5]), b = alea(6, 24); return { t: `Une ration pèse ${nb(a)} kg. Quelle est la masse de ${b} rations ?`, a, b, s: '×', e: `La même masse, ${nb(a)} kg, est répétée ${b} fois : c'est une multiplication.` } },
    () => { const b = alea(4, 9), a = arrondi(b * choix([1.5, 2.4, 0.75, 3.2, 1.25])); return { t: `Un câble de ${nb(a)} m est coupé en ${b} morceaux de même longueur. Quelle est la longueur d'un morceau ?`, a, b, s: '÷', e: 'On partage la longueur en parts égales : c\'est une division.' } },
    () => { const b = choix([1.5, 2.5, 0.5, 1.2]), a = arrondi(b * alea(4, 12)); return { t: `Un câble de ${nb(a)} m est découpé en morceaux de ${nb(b)} m. Combien de morceaux obtient-on ?`, a, b, s: '÷', e: `On cherche combien de fois ${nb(b)} m est contenu dans ${nb(a)} m : c'est une division.` } },
    () => { const a = alea(551, 899) / 10, b = arrondi(a - alea(51, 249) / 10); return { t: `Avant la sortie, la batterie du rover contenait ${nb(a)} kWh. Au retour, il lui en reste ${nb(b)} kWh. Quelle énergie le rover a-t-il consommée ?`, a, b, s: '−', e: 'On cherche l\'écart entre l\'énergie de départ et celle qui reste : c\'est une soustraction.' } },
    () => { const a = choix([62.5, 75, 37.5, 125]), b = alea(3, 9); return { t: `Dans ta recette, il faut ${nb(a)} g de farine par personne. Quelle masse de farine faut-il pour ${b} personnes ?`, a, b, s: '×', e: `La même masse, ${nb(a)} g, est répétée ${b} fois : c'est une multiplication.` } },
    () => { const a = alea(380, 460) / 100, b = arrondi(a - alea(15, 90) / 100); return { t: `Au saut en longueur, Inès a sauté ${nb(a)} m et Tom ${nb(b)} m. Quel est l'écart entre leurs deux sauts ?`, a, b, s: '−', e: 'On cherche un écart : c\'est une soustraction.' } },
    () => { const a = alea(81, 149) / 10, b = alea(305, 995) / 100; return { t: `Un samouraï marche ${nb(a)} km le matin, puis ${nb(b)} km l'après-midi. Quelle distance parcourt-il dans la journée ?`, a, b, s: '+', e: 'On réunit les deux distances : c\'est une addition.' } },
    () => { const a = alea(25, 65) / 10, b = alea(6, 20); return { t: `Au décollage, une navette consomme ${nb(a)} L de carburant par seconde. Combien de litres consomme-t-elle en ${b} secondes ?`, a, b, s: '×', e: `La même quantité, ${nb(a)} L, est répétée ${b} fois : c'est une multiplication.` } },
    () => { const b = alea(3, 8), a = arrondi(b * alea(24, 65) / 10); return { t: `En ${b} heures, le rover a parcouru ${nb(a)} km à vitesse constante. Quelle distance parcourt-il en une heure ?`, a, b, s: '÷', e: `La distance est partagée en ${b} heures égales : c'est une division.` } },
  ],
  3: [
    () => { const a = alea(40, 90), b = alea(8, 30); return { t: `Le rover Alpha a parcouru ${a} km. C'est ${b} km de plus que le rover Bêta. Quelle distance le rover Bêta a-t-il parcourue ?`, a, b, s: '−', piege: '+', e: `C'est Alpha qui a roulé le plus : Bêta a parcouru ${b} km de moins que lui. Malgré les mots « de plus », c'est une soustraction.` } },
    () => { const a = alea(25, 80) * 10, b = alea(4, 20) * 10; return { t: `Ce matin, la citerne contient ${a} L d'eau. C'est ${b} L de moins qu'hier soir. Combien de litres contenait-elle hier soir ?`, a, b, s: '+', piege: '−', e: 'Hier soir, il y avait davantage d\'eau que ce matin. Malgré les mots « de moins », c\'est une addition.' } },
    () => { const b = alea(3, 8), a = b * alea(12, 40); return { t: `La base Olympus compte ${a} habitants : c'est ${b} fois plus que la base Gale. Combien d'habitants la base Gale compte-t-elle ?`, a, b, s: '÷', piege: '×', e: `C'est Olympus la plus peuplée : la base Gale compte ${b} fois moins d'habitants. Malgré les mots « fois plus », c'est une division.` } },
    () => { const a = alea(12, 45), b = alea(3, 8); return { t: `Un robot de la base pèse ${a} kg : c'est ${b} fois moins que le rover. Quelle est la masse du rover ?`, a, b, s: '×', piege: '÷', e: `Le rover est le plus lourd : il pèse ${b} fois plus que le robot. Malgré les mots « fois moins », c'est une multiplication.` } },
    () => { const a = alea(8, 19) + choix([0, 0.5]), b = choix([0.4, 0.6, 0.75, 0.25, 0.8]); return { t: `À la serre, les tomates coûtent ${nb(a)} crédits le kilogramme. Combien coûtent ${nb(b)} kg de tomates ?`, a, b, s: '×', piege: '÷', e: `Prix d'un kilogramme × nombre de kilogrammes : c'est une multiplication, même avec un nombre plus petit que 1. Le résultat sera plus petit que ${nb(a)}, puisqu'on achète moins d'un kilogramme.` } },
    () => { const b = choix([0.25, 0.5, 0.75, 0.2]), a = arrondi(b * alea(8, 24)); return { t: `Une gourde contient ${nb(b)} L. Combien de gourdes peut-on remplir avec ${nb(a)} L d'eau ?`, a, b, s: '÷', piege: '×', e: `On cherche combien de fois ${nb(b)} L est contenu dans ${nb(a)} L : c'est une division. Le résultat sera plus grand que ${nb(a)}, car une gourde contient moins d'un litre.` } },
    () => { const a = alea(12, 60), b = alea(15, 80); return { t: `Après avoir dépensé ${b} crédits, il reste ${a} crédits à Malo. Combien de crédits avait-il au départ ?`, a, b, s: '+', piege: '−', e: 'Au départ, il avait ce qui lui reste et ce qu\'il a dépensé : c\'est une addition, même si l\'énoncé parle de dépense.' } },
    () => { const b = alea(3, 6), a = b * alea(15, 60); return { t: `Dans ton jeu, un bonus a multiplié ton score par ${b} : il vaut maintenant ${a} points. Quel était ton score avant le bonus ?`, a, b, s: '÷', piege: '×', e: `Avant le bonus, le score était ${b} fois plus petit : pour revenir en arrière, on divise.` } },
  ],
}

const sens: Generateur = (niv) => {
  const x = choix(SITUATIONS[niv <= 1 ? 1 : niv === 2 ? 2 : 3])()
  const [g, p] = x.a >= x.b ? [x.a, x.b] : [x.b, x.a]
  const ecrit = (s: Signe) => (s === x.s || s === '+' || s === '×' ? `${nb(x.a)} ${s} ${nb(x.b)}` : `${nb(g)} ${s} ${nb(p)}`)
  const bonne = ecrit(x.s)
  return {
    gen: 'sens', obj: O(2), kind: 'qcm',
    consigne: `${x.t} Quel calcul permet de répondre ? (Inutile de l'effectuer.)`,
    choix: (['+', '−', '×', '÷'] as Signe[]).map(ecrit),
    attendu: bonne,
    verifier: qcm(bonne, 'modele', x.piege ? { [ecrit(x.piege)]: 'operations-mot-trompeur' } : undefined),
    explication: `${x.e} Le calcul est ${bonne}.`,
    indice: 'Raconte la situation avec tes mots : est-ce qu\'on réunit, qu\'on retire, qu\'on répète ou qu\'on partage ?',
  }
}

// ───────────────────────── Objectif 1 : ordre de grandeur et problèmes ─────────────────────────

const ordreGrandeur: Generateur = (niv) => {
  const base = { gen: 'ordre-grandeur', obj: O(1) }
  const trois = (v: number) => [arrondi(v / 10), v, arrondi(v * 10)].map((x) => nb(x, 5))
  const unSeul = 'Sans poser l\'opération, trouve le seul résultat possible grâce à un ordre de grandeur.'
  const indice = 'Remplace chaque nombre par un nombre proche et simple, puis calcule de tête.'

  if (niv <= 1) {
    const s = choix<Signe>(['×', '×', '+', '−', '÷'])
    const B = s === '+' || s === '−' ? alea(1, 3) * 10 : alea(3, 9)
    const A = s === '×' ? alea(2, 9) * 10 : s === '÷' ? B * alea(3, 9) : alea(4, 9) * 10
    const a = arrondi(A + plusOuMoins() * alea(1, 3) / 10), b = arrondi(B + plusOuMoins() * alea(1, 3) / 10)
    const v = operer(A, s, B)
    const exact = s === '÷' ? `Le résultat exact de ${nb(a)} ÷ ${nb(b)} sera donc proche de ${nb(v)}.` : `Le résultat exact, ${nb(operer(a, s, b))}, est bien proche de ${nb(v)}.`
    return {
      ...base, kind: 'nombre',
      consigne: `Pour prévoir le résultat de ${nb(a)} ${s} ${nb(b)}, on arrondit : ${nb(a)} est proche de ${A} et ${nb(b)} est proche de ${B}. Quel ordre de grandeur obtient-on ?`,
      attendu: nb(v),
      verifier: numerique(v),
      explication: `${A} ${s} ${B} = ${nb(v)}. ${exact}`,
      indice: `Calcule ${A} ${s} ${B}.`,
    }
  }

  if (niv === 2) {
    const forme = alea(1, 3)
    if (forme === 1) {
      const A = alea(2, 9) * 10, B = alea(3, 9)
      const a10 = A * 10 + plusOuMoins() * alea(1, 4), b10 = B * 10 + plusOuMoins() * alea(1, 4)
      const v = arrondi(a10 * b10 / 100)
      return {
        ...base, kind: 'qcm', consigne: unSeul, calcul: `${nb(a10 / 10)} × ${nb(b10 / 10)}`, choix: trois(v), attendu: nb(v, 5),
        verifier: qcm(nb(v, 5), 'operations-ordre-grandeur'),
        explication: `${nb(a10 / 10)} est proche de ${A} et ${nb(b10 / 10)} est proche de ${B} : le résultat est proche de ${A} × ${B} = ${nb(A * B)}. Seul ${nb(v, 5)} convient.`,
        indice,
      }
    }
    if (forme === 2) {
      const C = alea(2, 9) * 100, B = alea(2, 9)
      const n = C + plusOuMoins() * alea(2, 9), b10 = B * 10 + plusOuMoins() * alea(1, 3)
      const v = arrondi(n * b10 / 10)
      return {
        ...base, kind: 'qcm', consigne: unSeul, calcul: `${n} × ${nb(b10 / 10)}`, choix: trois(v), attendu: nb(v, 5),
        verifier: qcm(nb(v, 5), 'operations-ordre-grandeur'),
        explication: `${n} est proche de ${C} et ${nb(b10 / 10)} est proche de ${B} : le résultat est proche de ${C} × ${B} = ${nb(C * B)}. Seul ${nb(v, 5)} convient.`,
        indice,
      }
    }
    // Une addition : les mauvaises propositions viennent de virgules mal alignées.
    const a10 = jusqua(() => alea(175, 925), (x) => x % 10 !== 0 && (x % 100 <= 25 || x % 100 >= 75), 487)
    const b100 = jusqua(() => alea(175, 925), (x) => x % 10 !== 0 && (x % 100 <= 25 || x % 100 >= 75), 985)
    const a = a10 / 10, b = b100 / 100
    const v = arrondi(a + b), A = Math.round(a / 10) * 10, B = Math.round(b)
    const propositions = [arrondi(a / 10 + b), v, arrondi(a + b * 10)].map((x) => nb(x, 5))
    return {
      ...base, kind: 'qcm', consigne: unSeul, calcul: `${nb(a)} + ${nb(b)}`, choix: propositions, attendu: nb(v, 5),
      verifier: qcm(nb(v, 5), 'operations-ordre-grandeur'),
      explication: `${nb(a)} est proche de ${A} et ${nb(b)} est proche de ${B} : la somme est proche de ${A} + ${B} = ${A + B}. Seul ${nb(v, 5)} convient. Les deux autres résultats viennent de virgules mal alignées.`,
      indice,
    }
  }

  const forme = alea(1, 3)
  if (forme === 1) {
    // Multiplier par un nombre proche de 0,5 ou de 0,1.
    const A = alea(2, 9) * 10, a10 = A * 10 + plusOuMoins() * alea(1, 4)
    const moitie = pile()
    const b100 = moitie ? choix([48, 49, 51, 52]) : choix([9, 11])
    const v = arrondi(a10 * b100 / 1000)
    return {
      ...base, kind: 'qcm', consigne: unSeul, calcul: `${nb(a10 / 10)} × ${nb(b100 / 100)}`, choix: trois(v), attendu: nb(v, 5),
      verifier: qcm(nb(v, 5), 'operations-ordre-grandeur'),
      explication: moitie
        ? `${nb(b100 / 100)} est proche de 0,5, et multiplier par 0,5 revient à prendre la moitié. La moitié de ${A} est ${A / 2} : seul ${nb(v, 5)} convient.`
        : `${nb(b100 / 100)} est proche de 0,1, et multiplier par 0,1 revient à diviser par 10. ${A} ÷ 10 = ${A / 10} : seul ${nb(v, 5)} convient.`,
      indice: 'Multiplier par un nombre plus petit que 1 donne un résultat plus petit que le nombre de départ.',
    }
  }
  if (forme === 2) {
    // Une division qui tombe juste : le quotient est proche d'un entier simple.
    const D = choix([2, 3, 4, 5, 6, 8, 20]), Q = alea(3, 12)
    const d10 = D * 10 + plusOuMoins() * alea(1, 2), q10 = Q * 10 + plusOuMoins() * alea(1, 3)
    const dividende = arrondi(q10 * d10 / 100), q = q10 / 10
    const R = Math.round(dividende), Qe = Math.round(R / D)
    return {
      ...base, kind: 'qcm', consigne: unSeul, calcul: `${nb(dividende)} ÷ ${nb(d10 / 10)}`, choix: trois(q), attendu: nb(q, 5),
      verifier: qcm(nb(q, 5), 'operations-ordre-grandeur'),
      explication: `${nb(dividende)} ÷ ${nb(d10 / 10)} est proche de ${R} ÷ ${D}. Comme ${D} × ${Qe} = ${D * Qe}, le quotient est proche de ${Qe}. Seul ${nb(q, 5)} convient.`,
      indice,
    }
  }
  // Un total annoncé : est-il vraisemblable ?
  const n = alea(4, 9), P = alea(3, 9), p = arrondi(P + plusOuMoins() * alea(1, 3) / 10)
  const exact = arrondi(n * p), cas = alea(0, 2)
  const annonce = cas === 0 ? exact : cas === 1 ? arrondi(exact * 10) : arrondi(exact / 10)
  const contexte = choix([
    { t: `Un cadet commande ${n} rations à ${nb(p)} crédits l'une. L'ordinateur de bord annonce un total de ${nb(annonce, 5)} crédits.`, u: 'crédits' },
    { t: `Un rover roule pendant ${n} heures à ${nb(p)} km par heure. Son compteur annonce ${nb(annonce, 5)} km parcourus.`, u: 'km' },
    { t: `Un jardinier de la serre récolte ${n} cagettes de ${nb(p)} kg de tomates. La balance annonce ${nb(annonce, 5)} kg en tout.`, u: 'kg' },
  ])
  const propositions = [`Oui : c'est proche de ${n} × ${P} = ${n * P}`, 'Non : c\'est environ 10 fois trop grand', 'Non : c\'est environ 10 fois trop petit']
  return {
    ...base, kind: 'qcm',
    consigne: `${contexte.t} Ce résultat est-il vraisemblable ?`,
    choix: propositions, attendu: propositions[cas],
    verifier: qcm(propositions[cas], 'operations-ordre-grandeur'),
    explication: `Ordre de grandeur : ${n} × ${P} = ${n * P} ${contexte.u}. Le résultat annoncé, ${nb(annonce, 5)} ${contexte.u}, ${cas === 0 ? 'en est proche : il est vraisemblable' : cas === 1 ? 'est environ 10 fois trop grand : la virgule est mal placée' : 'est environ 10 fois trop petit : la virgule est mal placée'}.`,
    indice: `Calcule ${n} × ${P} de tête, puis compare.`,
  }
}

interface Probleme { c: string; v: number; u: string; e: string; p?: [number, string][] }

const PROBLEMES: Record<1 | 2 | 3, (() => Probleme)[]> = {
  1: [
    () => { const a = alea(12, 48) * 10, b = alea(8, 35) * 10; return { c: `Une navette apporte ${a} kg de vivres et ${b} kg de matériel. Quelle masse transporte-t-elle en tout ?`, v: a + b, u: 'kg', e: `On réunit les deux chargements : ${a} + ${b} = ${a + b}. La navette transporte ${a + b} kg.`, p: [[Math.abs(a - b), 'modele']] } },
    () => { const b = alea(15, 60) * 5, a = b + alea(12, 90) * 5; return { c: `Ce matin, la citerne de la base contenait ${a} L d'eau. Ce soir, il en reste ${b} L. Combien de litres ont été utilisés dans la journée ?`, v: a - b, u: 'L', e: `On cherche l'écart entre le matin et le soir : ${a} − ${b} = ${a - b}. L'équipage a utilisé ${a - b} L.`, p: [[a + b, 'modele']] } },
    () => { const a = alea(6, 15), b = alea(8, 24); return { c: `La serre de la base compte ${a} rangées de ${b} plants de tomates. Combien de plants y a-t-il en tout ?`, v: a * b, u: 'plants', e: `${b} plants sont répétés ${a} fois : ${a} × ${b} = ${a * b}. Il y a ${a * b} plants.`, p: [[a + b, 'modele']] } },
    () => { const k = alea(3, 8), q = alea(4, 12); return { c: `${k * q} cadets sont répartis en ${k} équipes de même effectif. Combien de cadets y a-t-il dans chaque équipe ?`, v: q, u: 'cadets', e: `On partage en ${k} parts égales : ${k * q} ÷ ${k} = ${q}. Chaque équipe compte ${q} cadets.`, p: [[k * q - k, 'modele'], [k * q * k, 'modele']] } },
    () => { const a = alea(6, 14), b = alea(3, 9) * 5; return { c: `Dans ton jeu, chaque niveau terminé rapporte ${b} pièces. Tu as terminé ${a} niveaux. Combien de pièces as-tu gagnées ?`, v: a * b, u: 'pièces', e: `${b} pièces sont gagnées ${a} fois : ${a} × ${b} = ${a * b}. Tu as gagné ${a * b} pièces.`, p: [[a + b, 'modele']] } },
    () => { const k = alea(6, 12), q = alea(5, 25); return { c: `Un chef viking partage équitablement ${k * q} pièces d'argent entre ses ${k} guerriers. Combien de pièces chaque guerrier reçoit-il ?`, v: q, u: 'pièces', e: `On partage en ${k} parts égales : ${k * q} ÷ ${k} = ${q}. Chaque guerrier reçoit ${q} pièces.`, p: [[k * q - k, 'modele']] } },
    () => { const a = alea(40, 120) * 500, b = a - alea(6, 30) * 500; return { c: `Un stade peut accueillir ${nb(a)} spectateurs. ${nb(b)} billets sont déjà vendus. Combien de places sont encore libres ?`, v: a - b, u: 'places', e: `On retire les places déjà vendues : ${nb(a)} − ${nb(b)} = ${nb(a - b)}. Il reste ${nb(a - b)} places.`, p: [[a + b, 'modele']] } },
    () => { const a = alea(7, 18) * 5, b = alea(5, 14) * 5; return { c: `Un samouraï s'entraîne au sabre ${a} minutes le matin et ${b} minutes le soir. Combien de minutes s'entraîne-t-il chaque jour ?`, v: a + b, u: 'minutes', e: `On réunit les deux séances : ${a} + ${b} = ${a + b}. Il s'entraîne ${a + b} minutes par jour.`, p: [[Math.abs(a - b), 'modele']] } },
  ],
  2: [
    () => { const p = choix([0.4, 0.6, 0.8, 1.2, 1.5, 2.5]), n = alea(4, 12), v = arrondi(n * p); return { c: `Une ration de survie pèse ${nb(p)} kg. Quelle est la masse de ${n} rations ?`, v, u: 'kg', e: `La même masse, ${nb(p)} kg, est répétée ${n} fois : ${n} × ${nb(p)} = ${nb(v)}. Les rations pèsent ${nb(v)} kg.`, p: [[arrondi(n + p), 'modele']] } },
    () => { const p = choix([1.5, 2.5, 3.5, 4.5]), n = alea(2, 5), B = n * p < 18 ? 20 : 50, v = arrondi(B - n * p); return { c: `Tu achètes ${n} sachets de graines à ${nb(p)} crédits l'un. Tu paies avec un jeton de ${B} crédits. Combien de crédits te rend-on ?`, v, u: 'crédits', e: `Prix des sachets : ${n} × ${nb(p)} = ${nb(n * p)} crédits. Monnaie rendue : ${B} − ${nb(n * p)} = ${nb(v)} crédits.`, p: [[arrondi(n * p), 'operations-etape-oubliee'], [arrondi(B + n * p), 'modele']] } },
    () => { const g = choix([0.5, 0.25, 1.5, 0.2, 0.4]), k = alea(6, 20), T = arrondi(k * g); return { c: `Un bidon contient ${nb(T)} L de carburant. On le verse dans des cartouches de ${nb(g)} L. Combien de cartouches peut-on remplir ?`, v: k, u: 'cartouches', e: `On cherche combien de fois ${nb(g)} L est contenu dans ${nb(T)} L : ${nb(T)} ÷ ${nb(g)} = ${k}. Vérification : ${k} × ${nb(g)} = ${nb(T)}.`, p: [[arrondi(T * g), 'modele']] } },
    () => { const a = alea(81, 189) / 10, b = alea(305, 995) / 100, v = arrondi(a + b); return { c: `Le rover a roulé ${nb(a)} km le matin et ${nb(b)} km l'après-midi. Quelle distance a-t-il parcourue dans la journée ?`, v, u: 'km', e: `On réunit les deux trajets, en alignant bien les virgules : ${nb(a)} + ${nb(b)} = ${nb(v)}. Le rover a parcouru ${nb(v)} km.`, p: [[arrondi(a - b), 'modele']] } },
    () => { const l = choix([1.5, 2.4, 0.75, 3.2, 1.25]), n = alea(4, 8), L = arrondi(n * l); return { c: `Un câble de ${nb(L)} m est coupé en ${n} morceaux de même longueur. Quelle est la longueur de chaque morceau ?`, v: l, u: 'm', e: `On partage en ${n} parts égales : ${nb(L)} ÷ ${n} = ${nb(l)}. Chaque morceau mesure ${nb(l)} m. Vérification : ${n} × ${nb(l)} = ${nb(L)}.`, p: [[arrondi(L * n), 'modele']] } },
    () => { const a = choix([150, 200, 250]), n = alea(2, 4), s = alea(2, (n * a) / 50 - 2) * 50, v = n * a - s; return { c: `Pour un gâteau, il faut ${a} g de farine. Tu veux faire ${n} gâteaux et il te reste ${s} g de farine. Combien de grammes de farine te manque-t-il ?`, v, u: 'g', e: `Farine nécessaire : ${n} × ${a} = ${nb(n * a)} g. Farine manquante : ${nb(n * a)} − ${s} = ${v} g.`, p: [[n * a, 'operations-etape-oubliee'], [n * a + s, 'modele']] } },
    () => { const b = alea(405, 495) / 100, a = arrondi(b + alea(25, 95) / 100), v = arrondi(a - b); return { c: `Pendant un match, Malik court ${nb(a)} km en première mi-temps et ${nb(b)} km en seconde. Combien de kilomètres a-t-il courus de plus en première mi-temps ?`, v, u: 'km', e: `On cherche l'écart entre les deux distances : ${nb(a)} − ${nb(b)} = ${nb(v)}. Il a couru ${nb(v)} km de plus.`, p: [[arrondi(a + b), 'modele']] } },
  ],
  3: [
    () => { const n1 = alea(3, 8), m1 = choix([12.5, 7.5, 20, 15]), n2 = alea(2, 6), m2 = choix([4.5, 8, 2.5, 30]), v = arrondi(n1 * m1 + n2 * m2); return { c: `La navette emporte ${n1} caisses de ${nb(m1)} kg et ${n2} caisses de ${nb(m2)} kg. Quelle masse totale emporte-t-elle ?`, v, u: 'kg', e: `${n1} × ${nb(m1)} = ${nb(n1 * m1)} kg et ${n2} × ${nb(m2)} = ${nb(n2 * m2)} kg. En tout : ${nb(n1 * m1)} + ${nb(n2 * m2)} = ${nb(v)} kg.`, p: [[arrondi(n1 * m1), 'operations-etape-oubliee'], [arrondi((n1 + n2) * (m1 + m2)), 'modele']] } },
    () => { const r = choix([1.5, 2, 2.5]), n = choix([4, 6, 8, 10, 12]), j = alea(5, 20), T = arrondi(n * r * j); return { c: `Chaque cadet boit ${nb(r)} L d'eau par jour. La base compte ${n} cadets et sa citerne contient ${nb(T)} L. Pendant combien de jours la citerne suffira-t-elle ?`, v: j, u: 'jours', e: `En un jour, la base boit ${n} × ${nb(r)} = ${nb(n * r)} L. Nombre de jours : ${nb(T)} ÷ ${nb(n * r)} = ${j}.`, p: [[arrondi(n * r), 'operations-etape-oubliee'], [arrondi(T / n), 'operations-etape-oubliee'], [arrondi(T / r), 'operations-etape-oubliee']] } },
    () => { const c = choix([0.4, 0.6, 0.8, 1.2]), d = alea(5, 25), E = choix([40, 50, 60]), v = arrondi(E - c * d); return { c: `La batterie du rover contient ${E} kWh. Le rover consomme ${nb(c)} kWh par kilomètre. Quelle énergie reste-t-il après ${d} km ?`, v, u: 'kWh', e: `Énergie consommée : ${d} × ${nb(c)} = ${nb(c * d)} kWh. Énergie restante : ${E} − ${nb(c * d)} = ${nb(v)} kWh.`, p: [[arrondi(c * d), 'operations-etape-oubliee'], [arrondi(E + c * d), 'modele']] } },
    () => { const x = jusqua(() => ({ n: alea(2, 4), p: alea(9, 14), b: alea(2, 6) }), (y) => (y.n * y.p + y.b) % 3 === 0, { n: 2, p: 12, b: 3 }); const t = arrondi(x.n * x.p + x.b), v = arrondi(t / 3); return { c: `Trois amis commandent ${x.n} pizzas à ${nb(x.p)} € l'une et une bouteille de jus à ${nb(x.b)} €. Ils partagent l'addition équitablement. Combien chacun paie-t-il ?`, v, u: '€', e: `Addition : ${x.n} × ${nb(x.p)} + ${nb(x.b)} = ${nb(t)} €. Part de chacun : ${nb(t)} ÷ 3 = ${nb(v)} €.`, p: [[t, 'operations-etape-oubliee']] } },
    () => { const vol = choix([2.5, 0.5, 1.5]), k = alea(3, 8), c = choix([12, 15, 18, 24]), q = arrondi(k * vol); return { c: `Pour repeindre un module, il faut ${nb(q)} L de peinture. Elle est vendue en pots de ${nb(vol)} L, à ${c} crédits le pot. Combien coûte la peinture nécessaire ?`, v: k * c, u: 'crédits', e: `Nombre de pots : ${nb(q)} ÷ ${nb(vol)} = ${k}. Prix : ${k} × ${c} = ${k * c} crédits.`, p: [[k, 'operations-etape-oubliee'], [arrondi(q * c), 'modele']] } },
    () => { const vit = choix([7.5, 8, 9.5, 12]), h1 = alea(6, 12), h2 = alea(5, 11), v = arrondi(vit * (h1 + h2)); return { c: `Un drakkar avance de ${nb(vit)} km par heure. Il navigue ${h1} heures le premier jour et ${h2} heures le second. Quelle distance a-t-il parcourue en tout ?`, v, u: 'km', e: `Durée totale : ${h1} + ${h2} = ${h1 + h2} heures. Distance : ${h1 + h2} × ${nb(vit)} = ${nb(v)} km.`, p: [[arrondi(vit * h1), 'operations-etape-oubliee'], [arrondi(vit * h1 + h2), 'modele']] } },
  ],
}

const probleme: Generateur = (niv) => {
  const x = choix(PROBLEMES[niv <= 1 ? 1 : niv === 2 ? 2 : 3])()
  return {
    gen: 'probleme', obj: O(1), kind: 'nombre',
    consigne: x.c,
    unite: x.u,
    attendu: `${nb(x.v)} ${x.u}`,
    verifier: numerique(x.v, (r) => x.p?.find(([faux]) => egal(faux, r))?.[1]),
    explication: x.e,
    indice: 'Écris d\'abord, avec tes mots, ce que tu cherches. Puis vérifie ton résultat avec un ordre de grandeur.',
  }
}

// ───────────────────────── Objectif 3 : diviser par un nombre décimal ─────────────────────────

const divDecimal: Generateur = (niv) => {
  let d: number, q: number, fioles = false
  const forme = alea(1, 3)
  if (niv <= 1) { d = alea(2, 9) / 10; q = pile() ? alea(2, 12) : alea(2, 9) * 10 }
  else if (niv === 2) {
    if (forme === 1) { d = alea(2, 9) / 100; q = alea(2, 9) * choix([1, 10]) }
    else if (forme === 2) { d = choix([1.2, 1.5, 2.5, 3.5, 1.1, 2.4, 4.5]); q = alea(2, 9) }
    else { d = choix([0.25, 0.15, 0.12, 0.75]); q = alea(2, 12) }
  } else if (forme === 1) { d = alea(2, 9) / 10; q = jusqua(() => alea(11, 99), (x) => x % 10 !== 0, 49) / 10 }
  else if (forme === 2) { d = choix([0.6, 0.8, 0.9, 1.5, 2.5]); q = alea(2, 9) / 10 }
  else { d = choix([0.15, 0.25, 0.4, 0.6, 0.75, 1.5]); q = alea(4, 16); fioles = true }
  const D = arrondi(d * q)
  const k = 10 ** decimales(d)
  return {
    gen: 'div-decimal', obj: O(3), kind: 'nombre',
    consigne: fioles ? `Une fiole contient ${nb(d)} L. Combien de fioles peut-on remplir avec ${nb(D)} L ?` : 'Calcule.',
    calcul: fioles ? undefined : `${nb(D)} ÷ ${nb(d)}`,
    unite: fioles ? 'fioles' : undefined,
    attendu: fioles ? `${nb(q)} fioles` : nb(q),
    verifier: numerique(q, (r) => (decale(r, q) ? 'operations-div-virgule' : egal(r, arrondi(D * d)) ? 'operations-div-multiplie' : undefined)),
    explication: `${fioles ? `On cherche combien de fois ${nb(d)} L est contenu dans ${nb(D)} L : c'est une division. ` : ''}Pour que le diviseur devienne un nombre entier, on multiplie le dividende et le diviseur par ${nb(k)} : ${nb(D)} ÷ ${nb(d)} = ${nb(arrondi(D * k))} ÷ ${nb(arrondi(d * k))} = ${nb(q)}. Vérification : ${nb(q)} × ${nb(d)} = ${nb(D)}.`,
    indice: `Multiplie les deux nombres par ${nb(k)} : le quotient ne change pas.`,
  }
}

const divTransformer: Generateur = (niv) => {
  const pasRond = (min: number, max: number) => jusqua(() => alea(min, max), (x) => x % 10 !== 0, min + 1)
  let d: number, D: number
  if (niv <= 1) { d = pasRond(2, 95) / 10; D = pile() ? pasRond(11, 99) / 10 : alea(2, 30) }
  else if (niv === 2) { d = pasRond(2, 99) / 100; D = choix([pasRond(11, 99) / 10, pasRond(101, 999) / 100, alea(2, 30)]) }
  else if (pile()) { d = pasRond(2, 95) / 10; D = pasRond(101, 999) / 100 }
  else { d = choix([0.004, 0.005, 0.008, 0.025, 0.125, 0.012]); D = choix([alea(2, 30), pasRond(11, 99) / 10]) }
  const k = 10 ** decimales(d)
  const v = arrondi(D * k), dk = arrondi(d * k)
  return {
    gen: 'div-transformer', obj: O(3), kind: 'nombre',
    consigne: 'On veut diviser par un nombre entier sans changer le quotient. Quel nombre faut-il écrire à la place des pointillés ?',
    calcul: `${nb(D)} ÷ ${nb(d)} = … ÷ ${nb(dk)}`,
    attendu: nb(v),
    verifier: numerique(v, (r) => (egal(r, D) ? 'operations-div-un-seul' : decale(r, v) ? 'operations-div-virgule' : undefined)),
    explication: `Pour passer de ${nb(d)} à ${nb(dk)}, on multiplie par ${nb(k)}. On multiplie donc aussi le dividende par ${nb(k)} : ${nb(D)} × ${nb(k)} = ${nb(v)}. Le quotient ne change pas : ${nb(D)} ÷ ${nb(d)} = ${nb(v)} ÷ ${nb(dk)}.`,
    indice: `Par combien a-t-on multiplié ${nb(d)} pour obtenir ${nb(dk)} ? Fais la même chose au dividende.`,
  }
}

// ───────────────────────── Objectif 7 : les priorités opératoires ─────────────────────────

/** Deux opérations, sans parenthèses. */
const PRIO1: (() => Jeton[])[] = [
  () => [alea(2, 15), '+', alea(2, 9), '×', alea(2, 9)],
  () => [alea(2, 15), '+', alea(2, 9), '×', alea(2, 9)],
  () => { const b = alea(2, 9), c = alea(2, 6); return [b * c + alea(1, 15), '−', b, '×', c] },
  () => { const b = alea(2, 9), c = alea(2, 6); return [b * c + alea(1, 15), '−', b, '×', c] },
  () => { const c = alea(2, 9), q = alea(2, 9); return [alea(2, 15), '+', c * q, '÷', c] },
  () => { const c = alea(2, 9), q = alea(2, 9); return [c * q + alea(0, 12), '−', c * q, '÷', c] },
  () => [alea(2, 9), '×', alea(2, 9), '+', alea(2, 15)],
  () => { const a = alea(3, 9), b = alea(3, 9); return [a, '×', b, '−', alea(2, a * b - 1)] },
]

/** Des parenthèses simples (trois nombres). */
const PARENTHESES: (() => Jeton[])[] = [
  () => ['(', alea(2, 12), '+', alea(2, 9), ')', '×', alea(2, 9)],
  () => [alea(2, 9), '×', '(', alea(2, 12), '+', alea(2, 9), ')'],
  () => { const b = alea(2, 9); return ['(', b + alea(2, 9), '−', b, ')', '×', alea(2, 9)] },
  () => { const b = alea(2, 9), c = alea(2, 9); return [b + c + alea(1, 12), '−', '(', b, '+', c, ')'] },
  () => { const c = alea(2, 8), b = c + alea(1, 9); return [b + alea(2, 12), '−', '(', b, '−', c, ')'] },
  () => { const c = alea(2, 9), q = alea(2, 9), a = alea(1, c * q - 1); return ['(', a, '+', c * q - a, ')', '÷', c] },
  () => { const s = alea(3, 10), b = alea(1, s - 1); return [s * alea(2, 9), '÷', '(', b, '+', s - b, ')'] },
]

/** Trois opérations sans parenthèses. */
const TROIS_OPERATIONS: (() => Jeton[])[] = [
  () => [alea(2, 9), '×', alea(2, 9), '+', alea(2, 9), '×', alea(2, 9)],
  () => { const c = alea(2, 6), d = alea(2, 6); return [alea(4, 9), '×', alea(4, 9), '−', c, '×', d] },
  () => [alea(2, 12), '+', alea(2, 9), '×', alea(2, 9), '−', alea(1, 9)],
]

/** Calculs plus fins : décimaux, parenthèses mêlées à plusieurs opérations. */
const PRIO3: (() => Jeton[])[] = [
  () => [alea(1, 9) + 0.5, '+', alea(1, 4) + 0.5, '×', choix([2, 4, 6])],
  () => [alea(10, 20), '−', alea(2, 9) / 10, '×', 10],
  () => { const b = alea(2, 5), c = alea(2, 6), d = alea(2, 6); return [b * (c + d) + alea(1, 12), '−', b, '×', '(', c, '+', d, ')'] },
  () => { const c = alea(2, 9), q = alea(2, 9); return [q + alea(1, 12), '−', c * q, '÷', c, '+', alea(1, 9)] },
  () => { const s = alea(3, 9), b = alea(1, s - 1); return [s * alea(2, 8), '÷', '(', b, '+', s - b, ')', '×', alea(2, 6)] },
  () => { const a = alea(2, 6), b = alea(2, 6), c = alea(2, 6); return [a, '×', '(', b, '+', c, ')', '−', alea(1, a * (b + c) - 1)] },
  () => { const b = alea(2, 5), c = alea(2, 5); return [alea(2, 9), '×', '(', b * c + alea(1, 9), '−', b, '×', c, ')'] },
]
const DEUX_PARENTHESES: (() => Jeton[])[] = [
  () => { const d = alea(1, 6); return ['(', alea(2, 8), '+', alea(2, 8), ')', '×', '(', d + alea(2, 6), '−', d, ')'] },
]

const calculAuHasard = (niv: number): Jeton[] =>
  niv <= 1 ? fabriquer(PRIO1) : niv === 2 ? fabriquer([...PARENTHESES, ...TROIS_OPERATIONS]) : fabriquer([...PRIO3, ...DEUX_PARENTHESES], 2)

const priorites: Generateur = (niv) => {
  const js = calculAuHasard(niv)
  const d = derouler(js)
  return {
    gen: 'priorites', obj: O(7), kind: 'nombre',
    consigne: 'Calcule en respectant les priorités opératoires.',
    calcul: ecrire(js),
    attendu: nb(d.valeur),
    verifier: numerique(d.valeur, piegeOrdre(js)),
    explication: `${regle(js)} ${d.lignes.join(' = ')}.`,
    indice: 'Repère d\'abord les parenthèses, puis les multiplications et les divisions.',
  }
}

const premierCalcul: Generateur = (niv) => {
  const chaines: (() => Jeton[])[] = [
    () => { const b = alea(2, 9); return [b + alea(2, 15), '−', b, '+', alea(2, 9)] },
    () => { const b = alea(2, 5); return [b * alea(2, 9), '÷', b, '×', alea(2, 9)] },
  ]
  const modeles = niv <= 1 ? PRIO1 : niv === 2 ? [...PARENTHESES, TROIS_OPERATIONS[2], ...chaines] : PRIO3
  const propositions = (js: Jeton[]) => { const p = sansParentheses(js); return p.flatMap((j, i) => (estSigne(j) ? [`${nb(p[i - 1] as number)} ${j} ${nb(p[i + 1] as number)}`] : [])) }
  const js = fabriquer(modeles, niv >= 3 ? 2 : 0, (x) => new Set(propositions(x)).size === propositions(x).length)
  const p = unPas(js)!
  const bonne = `${nb(p.a)} ${p.signe} ${nb(p.b)}`
  const liste = propositions(js)
  const aPar = js.includes('(')
  const parDefaut = aPar ? 'operations-parentheses-ignorees' : js.some(fort) && js.some(faible) ? 'operations-priorite' : 'operations-ordre-egal'
  return {
    gen: 'premier-calcul', obj: O(7), kind: 'qcm',
    consigne: 'Quel calcul faut-il effectuer en premier ?',
    calcul: ecrire(js),
    choix: liste,
    attendu: bonne,
    verifier: qcm(bonne, parDefaut, parDefaut !== 'operations-priorite' || liste[0] === bonne ? undefined : { [liste[0]]: 'operations-gauche-droite' }),
    explication: `${regle(js)} On commence donc par ${bonne} = ${nb(p.r)}, et le calcul devient ${ecrire(p.apres)}.`,
    indice: 'Y a-t-il des parenthèses ? Sinon, cherche une multiplication ou une division.',
  }
}

// ───────────────────────── Objectif 4 : enchaîner des opérations ─────────────────────────

const CHAINES1: (() => Jeton[])[] = [
  () => { const b = alea(2, 9); return [b + alea(2, 15), '−', b, '+', alea(2, 9)] },
  () => { const b = alea(2, 9), c = alea(2, 9); return [b + c + alea(1, 12), '−', b, '−', c] },
  () => [alea(5, 20), '+', alea(2, 9), '−', alea(2, 6), '+', alea(2, 9)],
  () => [alea(12, 30), '−', alea(2, 6), '+', alea(2, 9), '−', alea(2, 6)],
  () => { const c = alea(2, 6); return [c * alea(2, 6), '×', alea(2, 6), '÷', c] },
  () => { const b = alea(2, 9); return [b * alea(2, 9), '÷', b, '×', alea(2, 9)] },
  () => { const b = alea(2, 5), c = alea(2, 5); return [b * c * alea(2, 6), '÷', b, '÷', c] },
]
const CHAINES2: (() => Jeton[])[] = [
  () => [alea(3, 9), '×', alea(3, 9), '−', alea(2, 4), '×', alea(2, 4), '+', alea(1, 9)],
  () => { const e = alea(2, 6); return [alea(2, 12), '+', alea(2, 6), '×', alea(2, 6), '−', e * alea(1, 4), '÷', e] },
  () => { const b = alea(2, 6); return [alea(20, 40), '−', b * alea(2, 6), '÷', b, '+', alea(2, 5), '×', alea(2, 5)] },
]
const CHAINES3: (() => Jeton[])[] = [
  () => { const e = alea(2, 5), d = alea(1, 5); return [alea(2, 12), '+', e * alea(1, 3), '×', '(', d + alea(1, 6), '−', d, ')', '÷', e] },
  () => { const e = alea(2, 6); return ['(', alea(2, 8), '+', alea(2, 8), ')', '×', alea(2, 5), '−', e * alea(1, 5), '÷', e] },
  () => [alea(6, 9), '×', alea(6, 9), '−', '(', alea(2, 6), '+', alea(2, 6), ')', '×', alea(2, 4)],
  () => [alea(1, 6) + 0.5, '×', choix([2, 4]), '−', alea(1, 3) + 0.5, '×', 2, '+', alea(1, 9) / 2],
]

const enchainer: Generateur = (niv) => {
  const commun = { gen: 'enchainer', obj: O(4), kind: 'nombre' as const }
  if (niv >= 2 && pile()) {
    // Un programme de calcul, à suivre étape par étape.
    const decimal = niv >= 3
    const p = jusqua(
      () => {
        const s = decimal ? alea(1, 9) + 0.5 : alea(2, 12) * choix([1, 2, 3])
        const formes: [Signe, number][][] = decimal
          ? [
              [['×', choix([2, 4, 6])], ['+', alea(1, 9) + 0.5], ['÷', choix([2, 4, 5])], ['−', alea(1, 4) / 2]],
              [['+', alea(1, 5) + 0.5], ['×', choix([3, 5, 10])], ['−', alea(1, 9) + 0.5], ['÷', choix([2, 5])]],
              [['×', 10], ['−', alea(2, 9)], ['÷', choix([2, 4])], ['+', alea(1, 9) / 4]],
            ]
          : [
              [['×', alea(2, 6)], ['−', alea(1, 9)], ['÷', alea(2, 5)]],
              [['+', alea(2, 9)], ['×', alea(2, 6)], ['−', alea(1, 9)]],
              [['×', alea(2, 6)], ['+', alea(1, 9)], ['÷', alea(2, 5)]],
              [['−', alea(1, 5)], ['×', alea(2, 6)], ['+', alea(2, 9)]],
              [['÷', alea(2, 4)], ['+', alea(2, 9)], ['×', alea(2, 6)]],
            ]
        return programme(s, choix(formes))
      },
      (x) => x.valeurs.every((v) => v > 0 && v <= 150 && egal(arrondi(v, decimal ? 2 : 0), v)),
      programme(6, [['×', 4], ['−', 9], ['÷', 3]]),
    )
    return {
      ...commun,
      consigne: `Voici un programme de calcul : ${p.texte}. Quel nombre obtient-on à la fin ?`,
      attendu: nb(p.resultat),
      verifier: numerique(p.resultat, (r) => (egal(r, p.valeurs[p.valeurs.length - 2]) ? 'operations-etape-oubliee' : undefined)),
      explication: `On effectue les étapes l'une après l'autre : ${p.calculs}.${ecrire(p.js).includes('((') ? '' : ` En une seule expression : ${ecrire(p.js)} = ${nb(p.resultat)}.`}`,
      indice: 'Écris le résultat de chaque étape avant de passer à la suivante.',
    }
  }
  const js = niv <= 1 ? fabriquer(CHAINES1) : niv === 2 ? fabriquer(CHAINES2) : fabriquer(CHAINES3, 2)
  const d = derouler(js)
  return {
    ...commun,
    consigne: 'Calcule, en écrivant une étape par ligne.',
    calcul: ecrire(js),
    attendu: nb(d.valeur),
    verifier: numerique(d.valeur, piegeOrdre(js)),
    explication: `${regle(js)} ${d.lignes.join(' = ')}.`,
    indice: niv <= 1 ? 'Les opérations ont la même priorité : avance de gauche à droite, une opération à la fois.' : 'Une seule opération par ligne : recopie tout ce que tu n\'as pas encore calculé.',
  }
}

// ───────────────────────── Objectifs 5 et 6 : écrire une expression, nommer un calcul ─────────────────────────

interface Phrase { js: Jeton[]; dit: string }

/** Des calculs décrits avec les mots somme, différence, produit, quotient. */
const PHRASES_SIMPLES: (() => Phrase)[] = [
  () => { const a = alea(2, 12), b = alea(2, 9), c = alea(2, 9); return { js: [a, '+', b, '×', c], dit: `la somme de ${a} et du produit de ${b} par ${c}` } },
  () => { const a = alea(2, 12), b = alea(2, 9), c = alea(2, 9); return { js: ['(', a, '+', b, ')', '×', c], dit: `le produit de la somme de ${a} et de ${b} par ${c}` } },
  () => { const a = alea(2, 9), c = alea(1, 8), b = c + alea(2, 9); return { js: [a, '×', '(', b, '−', c, ')'], dit: `le produit de ${a} par la différence entre ${b} et ${c}` } },
  () => { const b = alea(2, 9), c = alea(2, 6), a = b * c + alea(1, 15); return { js: [a, '−', b, '×', c], dit: `la différence entre ${a} et le produit de ${b} par ${c}` } },
  () => { const c = alea(2, 9), q = alea(2, 9), a = alea(1, c * q - 1); return { js: ['(', a, '+', c * q - a, ')', '÷', c], dit: `le quotient de la somme de ${a} et de ${c * q - a} par ${c}` } },
  () => { const b = alea(2, 9), a = b * alea(2, 9), c = alea(2, 12); return { js: [a, '÷', b, '+', c], dit: `la somme du quotient de ${a} par ${b} et de ${c}` } },
]
const PHRASES_LONGUES: (() => Phrase)[] = [
  () => { const c = alea(2, 5), d = alea(2, 5), a = alea(5, 9), b = alea(5, 9); return { js: [a, '×', b, '−', c, '×', d], dit: `la différence entre le produit de ${a} par ${b} et le produit de ${c} par ${d}` } },
  () => { const a = alea(2, 8), b = alea(2, 8), d = alea(1, 6), c = d + alea(2, 6); return { js: ['(', a, '+', b, ')', '×', '(', c, '−', d, ')'], dit: `le produit de la somme de ${a} et de ${b} par la différence entre ${c} et ${d}` } },
  () => { const a = alea(2, 9), b = alea(2, 9), c = alea(2, 9), d = alea(2, 9); return { js: [a, '×', b, '+', c, '×', d], dit: `la somme du produit de ${a} par ${b} et du produit de ${c} par ${d}` } },
  () => { const s = alea(3, 10), b = alea(1, s - 1), a = s * alea(2, 9); return { js: [a, '÷', '(', b, '+', s - b, ')'], dit: `le quotient de ${a} par la somme de ${b} et de ${s - b}` } },
  () => { const c = alea(2, 9), b = alea(1, 9), a = b + c * alea(2, 9); return { js: ['(', a, '−', b, ')', '÷', c], dit: `le quotient de la différence entre ${a} et ${b} par ${c}` } },
  () => { const a = alea(1, 9) + 0.5, b = alea(1, 5) + 0.5, c = choix([2, 4, 10]); return { js: ['(', a, '+', b, ')', '×', c], dit: `le produit de la somme de ${nb(a)} et de ${nb(b)} par ${c}` } },
]

const nombresDe = (js: Jeton[]) => js.filter((j): j is number => typeof j === 'number')
const tousDifferents = (js: Jeton[]) => new Set(nombresDe(js)).size === nombresDe(js).length

/** « C'est un produit ; ses facteurs sont 3 + 4 et 5. » */
function parties(js: Jeton[]): string {
  const d = decouper(js), g = ecrire(d.gauche), dr = ecrire(d.droite)
  return d.signe === '÷' ? `Le dividende est ${g} et le diviseur est ${dr}.` : `Ses ${fort(d.signe) ? 'facteurs' : 'termes'} sont ${g} et ${dr}.`
}

const phrase: Generateur = (niv) => {
  const x = jusqua(() => choix(niv <= 1 ? PHRASES_SIMPLES.slice(0, 2) : niv === 2 ? PHRASES_SIMPLES : PHRASES_LONGUES)(), (p) => sain(p.js, 2), PHRASES_SIMPLES[0]())
  const d = derouler(x.js), signe = decouper(x.js).signe
  const autres = [derouler(sansParentheses(x.js)).valeur, gaucheDroite(x.js)]
  return {
    gen: 'phrase', obj: O(6), kind: 'nombre',
    consigne: `Calcule ${x.dit}.`,
    attendu: nb(d.valeur),
    verifier: numerique(d.valeur, (r) => (autres.some((a) => egal(a, r)) ? 'operations-phrase' : undefined)),
    explication: `C'est ${NATURE[signe]} : on l'écrit ${ecrire(x.js)}. ${parties(x.js)} Puis ${d.lignes.join(' = ')}.`,
    indice: 'Le premier mot de la phrase donne la dernière opération. Écris d\'abord l\'expression, puis calcule.',
  }
}

const nommer: Generateur = (niv) => {
  const commun = { gen: 'nommer', obj: O(6), kind: 'qcm' as const }
  if (niv === 2 && pile()) {
    // Quels sont les termes, quels sont les facteurs ?
    const js = fabriquer([PRIO1[0], PRIO1[2], PRIO1[6], PARENTHESES[0], PARENTHESES[1], PARENTHESES[2]], 0, tousDifferents)
    const d = decouper(js), [a, b, c] = nombresDe(js)
    const plat = sansParentheses(js), autre = plat.findIndex((j) => estSigne(j) && j !== d.signe)
    const bonne = `${ecrire(d.gauche)} et ${ecrire(d.droite)}`
    const propositions = [...new Set([bonne, `${ecrire(plat.slice(0, autre))} et ${ecrire(plat.slice(autre + 1))}`, `${a} et ${b}`, `${b} et ${c}`])]
    const dedans = d.gauche.length > 1 ? d.gauche : d.droite
    const quoi = fort(d.signe) ? 'facteurs' : 'termes'
    return {
      ...commun,
      consigne: `Dans ${LA_NATURE[d.signe]} ${ecrire(js)}, quels sont les deux ${quoi} ?`,
      choix: melange(propositions),
      attendu: bonne,
      verifier: qcm(bonne, 'operations-termes-facteurs'),
      explication: `La dernière opération est ${NOM_OP[d.signe]} : les deux ${quoi} sont ${bonne}. Attention : ${ecrire(dedans)} compte pour un seul ${fort(d.signe) ? 'facteur' : 'terme'}, c'est lui-même ${NATURE[decouper(dedans).signe]}.`,
      indice: `Les ${quoi} sont les deux morceaux que la dernière opération relie.`,
    }
  }
  const js = niv <= 1 ? fabriquer([...PRIO1, PARENTHESES[0], PARENTHESES[1], PARENTHESES[2]]) : niv === 2 ? fabriquer([...PARENTHESES, ...TROIS_OPERATIONS]) : fabriquer([...PRIO3, ...DEUX_PARENTHESES, ...CHAINES3], 2)
  const d = derouler(js), signe = decouper(js).signe
  const premiere = d.pas[0].signe
  return {
    ...commun,
    consigne: 'Ce calcul est-il une somme, une différence, un produit ou un quotient ?',
    calcul: ecrire(js),
    choix: Object.values(NATURE),
    attendu: NATURE[signe],
    verifier: qcm(NATURE[signe], 'operations-derniere-operation'),
    explication: `En respectant les priorités, ${NOM_OP[signe]} est l'opération que l'on effectue en dernier${premiere !== signe ? ` (on commence par ${NOM_OP[premiere]})` : ''} : ce calcul est ${NATURE[signe]}. ${parties(js)}`,
    indice: 'Demande-toi quelle opération tu effectuerais en dernier.',
  }
}

/** Vérifie une expression tapée : mêmes nombres que l'énoncé, même structure (on la teste avec d'autres nombres). */
function verifierExpression(attendue: Jeton[]) {
  const nombres = nombresDe(attendue).map((n) => arrondi(n))
  const tri = [...nombres].sort((a, b) => a - b)
  const modele = ecrire(attendue), sansPar = ecrire(sansParentheses(attendue))
  const valeur = derouler(attendue).valeur
  const motif = /\d+(?:[.,]\d+)?/g
  const lu = (m: string) => arrondi(parseFloat(m.replace(',', '.')))
  const essais = [0, 1, 2].map((k) => new Map(nombres.map((n, i) => [n, 2.3 + 1.37 * k + 3.11 * ((i + k) % nombres.length) + 0.217 * i])))
  const remplacer = (src: string, table: Map<number, number>) => src.replace(motif, (m) => String(table.get(lu(m))))
  const meme = (a: string, b: string) =>
    essais.every((t) => { const x = calculer(remplacer(a, t)), y = calculer(remplacer(b, t)); return x !== null && y !== null && Math.abs(x - y) < 1e-6 })
  return (rep: string): Verdict => {
    const net = rep.split('=')[0].replace(/[xX*]/g, '×').replace(/\[/g, '(').replace(/\]/g, ')')
    const v = calculer(net)
    if (v === null) return { ok: false, err: 'operations-traduction' }
    const lus = (net.match(motif) ?? []).map(lu).sort((a, b) => a - b)
    if (lus.length !== tri.length || lus.some((x, i) => !egal(x, tri[i]))) return { ok: false, err: egal(v, valeur) ? 'operations-deja-calcule' : 'operations-traduction' }
    if (meme(net, modele)) return { ok: true }
    return { ok: false, err: sansPar !== modele && meme(net, sansPar) ? 'operations-parentheses-oubliees' : 'operations-traduction' }
  }
}

interface Traduction { js: Jeton[]; enonce: string; pourquoi: string }

/** Pourquoi faut-il (ou non) des parenthèses pour traduire un programme de calcul ? */
function pourquoiProgramme(js: Jeton[]): string {
  if (!js.includes('(')) return 'On écrit les opérations dans l\'ordre du programme. Ici, les priorités opératoires donnent déjà le bon ordre : pas besoin de parenthèses.'
  // Le calcul entre parenthèses, et l'opération qui le suit (ou le précède) juste à l'extérieur.
  const fin = js.indexOf(')'), debut = js.lastIndexOf('(', fin)
  const dedans = decouper(js.slice(debut + 1, fin)).signe
  const dehors = (estSigne(js[fin + 1]) ? js[fin + 1] : js[debut - 1]) as Signe
  const Dedans = NOM_OP[dedans].replace(/^l'a/, 'L\'a').replace(/^la /, 'La ')
  return `${Dedans} doit être effectuée avant ${NOM_OP[dehors]} : comme elle n'est pas prioritaire, on l'écrit entre parenthèses.`
}

const traduireProgramme = (depart: number, etapes: [Signe, number][]): Traduction => {
  const p = programme(depart, etapes)
  return { js: p.js, enonce: `Écris en une seule expression le calcul que fait ce programme, sans l'effectuer : « ${p.texte} ».`, pourquoi: pourquoiProgramme(p.js) }
}

const TRADUCTIONS: Record<1 | 2 | 3, (() => Traduction)[]> = {
  1: [
    () => traduireProgramme(alea(2, 9), [['+', alea(2, 9)], ['×', alea(2, 9)]]),
    () => traduireProgramme(alea(2, 9), [['×', alea(2, 9)], ['+', alea(2, 12)]]),
    () => { const b = alea(1, 8); return traduireProgramme(b + alea(2, 9), [['−', b], ['×', alea(2, 9)]]) },
    () => traduireProgramme(alea(3, 9), [['×', alea(3, 9)], ['−', alea(2, 8)]]),
  ],
  2: [
    () => { const c = alea(2, 9), q = alea(2, 9), a = alea(1, c * q - 1); return traduireProgramme(a, [['+', c * q - a], ['÷', c]]) },
    () => { const b = alea(2, 9); return traduireProgramme(b * alea(2, 9), [['÷', b], ['+', alea(2, 12)]]) },
    () => { const c = alea(2, 9), b = alea(1, 9); return traduireProgramme(c * alea(2, 9) + b, [['−', b], ['÷', c]]) },
    () => traduireProgramme(alea(2, 9), [['+', alea(2, 9)], ['×', alea(2, 6)], ['−', alea(2, 15)]]),
    () => traduireProgramme(alea(2, 6), [['×', alea(2, 6)], ['+', alea(2, 9)], ['×', alea(2, 6)]]),
    () => { const x = choix(PHRASES_SIMPLES)(), d = decouper(x.js); return { js: x.js, enonce: `Écris en une seule expression, sans l'effectuer : ${x.dit}.`, pourquoi: `C'est ${NATURE[d.signe]} : la dernière opération est ${NOM_OP[d.signe]}. ${parties(x.js)}` } },
  ],
  3: [
    () => { const n = alea(2, 6), p = alea(3, 9), q = alea(10, 25); return { js: [n, '×', p, '+', q], enonce: `Une cadette achète ${n} rations à ${p} crédits l'une et un outil à ${q} crédits. Écris en une seule expression le calcul de sa dépense totale, sans l'effectuer.`, pourquoi: 'Le prix des rations est un produit, auquel on ajoute le prix de l\'outil. La multiplication est prioritaire : pas besoin de parenthèses.' } },
    () => { const n = alea(2, 6), p = alea(3, 9), T = n * p + alea(11, 40); return { js: [T, '−', n, '×', p], enonce: `Hypatie dispose de ${T} crédits. Elle achète ${n} filtres à ${p} crédits l'un. Écris en une seule expression le calcul de ce qui lui reste, sans l'effectuer.`, pourquoi: 'On retire de la somme de départ le prix des filtres, qui est un produit. La multiplication est prioritaire : pas besoin de parenthèses.' } },
    () => { const a = alea(12, 30), b = alea(5, 11), r = alea(2, 4); return { js: ['(', a, '+', b, ')', '×', r], enonce: `Le matin, ${a} cadets arrivent à la base ; l'après-midi, ${b} autres les rejoignent. Chacun reçoit ${r} rations. Écris en une seule expression le calcul du nombre de rations distribuées, sans l'effectuer.`, pourquoi: 'Il faut d\'abord compter tous les cadets, puis multiplier : l\'addition doit être faite en premier, donc on la met entre parenthèses.' } },
    () => { const n = alea(3, 8), d = alea(2, 9), T = n * alea(6, 15) + d; return { js: ['(', T, '−', d, ')', '÷', n], enonce: `Un lot contient ${T} piles. On retire les ${d} piles défectueuses, puis on partage équitablement le reste entre ${n} rovers. Écris en une seule expression le calcul du nombre de piles par rover, sans l'effectuer.`, pourquoi: 'On retire d\'abord les piles défectueuses, puis on partage : la soustraction doit être faite en premier, donc on la met entre parenthèses.' } },
    () => { const n1 = alea(2, 5), m1 = alea(12, 20), n2 = alea(6, 9), m2 = alea(25, 40); return { js: [n1, '×', m1, '+', n2, '×', m2], enonce: `Une navette emporte ${n1} caisses de ${m1} kg et ${n2} caisses de ${m2} kg. Écris en une seule expression le calcul de la masse totale, sans l'effectuer.`, pourquoi: 'C\'est la somme de deux produits. Les multiplications sont prioritaires : pas besoin de parenthèses.' } },
    () => { const a = alea(2, 3), e = alea(4, 6), p = alea(18, 30), q = alea(8, 15); return { js: [a, '×', p, '+', e, '×', q], enonce: `Au stade, une place coûte ${p} € pour un adulte et ${q} € pour un enfant. Écris en une seule expression le prix à payer pour ${a} adultes et ${e} enfants, sans l'effectuer.`, pourquoi: 'C\'est la somme de deux produits : le prix des places adultes et celui des places enfants. Les multiplications sont prioritaires : pas besoin de parenthèses.' } },
    () => { const n = alea(3, 6), d = alea(7, 15), P = n * alea(20, 40); return { js: [P, '÷', n, '−', d], enonce: `Une équipe de ${n} joueurs se partage équitablement une prime de ${P} pièces. Ensuite, chaque joueur dépense ${d} pièces. Écris en une seule expression le calcul de ce qui reste à chaque joueur, sans l'effectuer.`, pourquoi: 'On partage d\'abord, puis on retire la dépense. La division est prioritaire : pas besoin de parenthèses.' } },
  ],
}

const expression: Generateur = (niv) => {
  const x = jusqua(() => choix(TRADUCTIONS[niv <= 1 ? 1 : niv === 2 ? 2 : 3])(), (t) => tousDifferents(t.js) && sain(t.js, 2), traduireProgramme(4, [['+', 3], ['×', 5]]))
  const bonne = ecrire(x.js)
  return {
    gen: 'expression', obj: O(5), kind: 'texte',
    consigne: x.enonce,
    touches: ['(', ')', '+', '−', '×', '÷'],
    aide: 'ex. : (2 + 6) × 3',
    attendu: bonne,
    verifier: verifierExpression(x.js),
    explication: `${x.pourquoi} On écrit : ${bonne}. (Si on la calcule, cette expression vaut ${nb(derouler(x.js).valeur)}.)`,
    indice: 'Écris les nombres de l\'énoncé, sans rien calculer. Demande-toi quelle opération doit être faite en premier : est-elle prioritaire ?',
  }
}

// ───────────────────────── Objectif 8 : la distributivité, sur des exemples numériques ─────────────────────────

const distributivite: Generateur = (niv) => {
  const commun = { gen: 'distributivite', obj: O(8) }
  if (niv <= 1) {
    const k = alea(3, 9), plus = pile()
    const A = plus ? choix([10, 20, 30, 100]) : choix([20, 30, 100])
    const u = jusqua(() => (plus ? alea(1, 9) : alea(1, 3)), (x) => x !== k, 2)
    const s = plus ? '+' : '−'
    const N = plus ? A + u : A - u
    const forme = alea(1, 4)
    if (forme === 4) {
      const bonne = `${k} × ${A} ${s} ${k} × ${u}`
      const oubli = `${k} × ${A} ${s} ${u}`, autre = `${k} × ${A} ${s} ${A} × ${u}`
      return {
        ...commun, kind: 'qcm',
        consigne: `Quelle expression est égale à ${k} × (${A} ${s} ${u}) ?`,
        choix: melange([bonne, oubli, autre]),
        attendu: bonne,
        verifier: qcm(bonne, 'calcul', { [oubli]: 'operations-distribuer' }),
        explication: `Le facteur ${k} multiplie chacun des deux termes : ${k} × (${A} ${s} ${u}) = ${bonne}. Les deux écritures valent ${k * N}.`,
        indice: `Le nombre ${k} doit multiplier ${A}, mais aussi ${u}.`,
      }
    }
    const [calcul, v]: [string, number] =
      forme === 1 ? [`${k} × (${A} ${s} ${u}) = ${k} × ${A} ${s} ${k} × …`, u]
      : forme === 2 ? [`${k} × (${A} ${s} ${u}) = ${k} × ${A} ${s} … × ${u}`, k]
      : [`${k} × ${N} = ${k} × (${A} ${s} …)`, u]
    return {
      ...commun, kind: 'nombre',
      consigne: 'Quel nombre faut-il écrire à la place des pointillés ?',
      calcul,
      attendu: nb(v),
      verifier: numerique(v, (r) => (forme === 2 && (r === u || r === A) ? 'operations-distribuer' : undefined)),
      explication: forme === 3
        ? `${N} = ${A} ${s} ${u}, donc ${k} × ${N} = ${k} × (${A} ${s} ${u}). Ensuite, on distribue : ${k} × ${A} ${s} ${k} × ${u} = ${k * A} ${s} ${k * u} = ${k * N}.`
        : `Le facteur ${k} multiplie chacun des deux termes : ${k} × (${A} ${s} ${u}) = ${k} × ${A} ${s} ${k} × ${u} = ${k * A} ${s} ${k * u} = ${k * N}.`,
      indice: `Dans ${k} × (${A} ${s} ${u}), le nombre ${k} multiplie ${A} et ${u}.`,
    }
  }

  if (niv === 2) {
    // Calcul astucieux : on décompose un facteur en une somme ou une différence simple.
    const cas = choix([
      () => ({ k: alea(4, 25), A: 100, u: alea(1, 3), plus: true }),
      () => ({ k: alea(4, 25), A: 100, u: alea(1, 2), plus: false }),
      () => ({ k: choix([13, 15, 21, 23, 25, 32, 34, 45]), A: 10, u: alea(1, 2), plus: true }),
      () => ({ k: alea(6, 15), A: 20, u: 1, plus: pile() }),
      () => ({ k: alea(3, 9), A: 1000, u: alea(1, 2), plus: true }),
    ])()
    const { k, A, u, plus } = cas
    const s = plus ? '+' : '−', N = plus ? A + u : A - u, v = k * N
    const contexte = pile()
    return {
      ...commun, kind: 'nombre',
      consigne: contexte ? `Le champ solaire de la base compte ${k} rangées de ${nb(N)} panneaux. Combien de panneaux y a-t-il ? Calcule de tête, astucieusement.` : 'Calcule astucieusement, sans poser l\'opération.',
      calcul: contexte ? undefined : `${k} × ${nb(N)}`,
      unite: contexte ? 'panneaux' : undefined,
      attendu: contexte ? `${nb(v)} panneaux` : nb(v),
      verifier: numerique(v, (r) => (egal(r, plus ? k * A + u : k * A - u) ? 'operations-distribuer' : undefined)),
      explication: `${nb(N)} = ${nb(A)} ${s} ${u}, donc ${k} × ${nb(N)} = ${k} × (${nb(A)} ${s} ${u}) = ${k} × ${nb(A)} ${s} ${k} × ${u} = ${nb(k * A)} ${s} ${k * u} = ${nb(v)}.`,
      indice: `Décompose ${nb(N)} : c'est ${nb(A)} ${s} ${u}. Puis multiplie chaque terme par ${k}.`,
    }
  }

  const forme = alea(1, 3)
  if (forme === 1) {
    // Dans l'autre sens : un facteur commun, deux nombres qui se complètent.
    const k = choix([7, 12, 13, 17, 23, 34, 45, 8, 9]), T = choix([10, 100, 100, 1000])
    const a = T === 10 ? choix([6.5, 2.8, 7.4, 3.7, 1.25]) : alea(11, T - 11)
    const b = arrondi(T - a), v = k * T
    const calcul = pile() ? `${k} × ${nb(a)} + ${k} × ${nb(b)}` : `${nb(a)} × ${k} + ${nb(b)} × ${k}`
    return {
      ...commun, kind: 'nombre',
      consigne: 'Calcule astucieusement, sans poser d\'opération.',
      calcul,
      attendu: nb(v),
      verifier: numerique(v),
      explication: `${k} est un facteur commun aux deux produits : ${calcul} = ${k} × (${nb(a)} + ${nb(b)}) = ${k} × ${nb(T)} = ${nb(v)}.`,
      indice: `Les deux produits ont un facteur commun, ${k}. Additionne d'abord les deux autres facteurs.`,
    }
  }
  if (forme === 2) {
    const k = choix([7, 12, 13, 17, 23, 34, 45]), T = choix([10, 100]), b = alea(3, 60), a = b + T, v = k * T
    return {
      ...commun, kind: 'nombre',
      consigne: 'Calcule astucieusement, sans poser d\'opération.',
      calcul: `${k} × ${a} − ${k} × ${b}`,
      attendu: nb(v),
      verifier: numerique(v),
      explication: `${k} est un facteur commun aux deux produits : ${k} × ${a} − ${k} × ${b} = ${k} × (${a} − ${b}) = ${k} × ${T} = ${nb(v)}.`,
      indice: `Les deux produits ont un facteur commun, ${k}. Calcule d'abord ${a} − ${b}.`,
    }
  }
  // Avec des décimaux : 6 × 9,9 = 6 × 10 − 6 × 0,1.
  const k = alea(3, 12), plus = pile(), A = choix([10, 100]), u = A === 10 ? 0.1 : choix([1, 2]) / 10
  const s = plus ? '+' : '−', N = arrondi(plus ? A + u : A - u), v = arrondi(k * N)
  return {
    ...commun, kind: 'nombre',
    consigne: 'Calcule astucieusement, sans poser l\'opération.',
    calcul: `${k} × ${nb(N)}`,
    attendu: nb(v),
    verifier: numerique(v, (r) => (egal(r, arrondi(plus ? k * A + u : k * A - u)) ? 'operations-distribuer' : undefined)),
    explication: `${nb(N)} = ${A} ${s} ${nb(u)}, donc ${k} × ${nb(N)} = ${k} × ${A} ${s} ${k} × ${nb(u)} = ${nb(k * A)} ${s} ${nb(arrondi(k * u))} = ${nb(v)}.`,
    indice: `Décompose ${nb(N)} : c'est ${A} ${s} ${nb(u)}.`,
  }
}

// ───────────────────────── Objectif 9 : multiples et diviseurs ─────────────────────────

const diviseursDe = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0)
const couples = (n: number) => diviseursDe(n).filter((d) => d * d <= n).map((d) => `${d} × ${n / d}`).join(' = ')
/** « 27 est entre 7 × 3 = 21 et 7 × 4 = 28 » : pourquoi n n'est pas un multiple de k. */
const encadre = (n: number, k: number) => { const q = Math.floor(n / k); return `${n} est entre ${k} × ${q} = ${k * q} et ${k} × ${q + 1} = ${k * (q + 1)}` }

const multVocabulaire: Generateur = (niv) => {
  const commun = { gen: 'mult-vocabulaire', obj: O(9) }
  if (niv <= 1) {
    const a = alea(2, 9), b = jusqua(() => alea(2, 9), (x) => x !== a, a + 1), n = a * b
    const d = pile() ? a : b
    const vraie = choix([`${n} est un multiple de ${d}`, `${d} est un diviseur de ${n}`, `${n} est divisible par ${d}`])
    const fausses = [`${d} est un multiple de ${n}`, `${n} est un diviseur de ${d}`, `${d} est divisible par ${n}`]
    return {
      ...commun, kind: 'qcm',
      consigne: `On sait que ${n} = ${a} × ${b}. Une seule de ces phrases est vraie. Laquelle ?`,
      choix: melange([vraie, ...fausses]),
      attendu: vraie,
      verifier: qcm(vraie, 'operations-multiple-diviseur'),
      explication: `${n} = ${a} × ${b} : ${n} est dans la table de ${d}, c'est donc un multiple de ${d}. On dit aussi que ${n} est divisible par ${d}, ou que ${d} est un diviseur de ${n}. Les trois autres phrases inversent les rôles.`,
      indice: 'Le multiple est le résultat de la multiplication ; les diviseurs sont les nombres que l\'on multiplie.',
    }
  }
  const d = alea(3, 9), n = d * alea(6, 12)
  const e = jusqua(() => alea(3, 11), (x) => n % x !== 0, 7)
  type Affirmation = { t: string; v: boolean; inverse?: boolean; e: string }
  const produit = `${n} = ${d} × ${n / d}`
  const vraies: Affirmation[] = [
    { t: `${n} est un multiple de ${d}`, v: true, e: `${produit}, donc ${n} est un multiple de ${d}` },
    { t: `${d} est un diviseur de ${n}`, v: true, e: `${produit}, donc ${d} est un diviseur de ${n}` },
    { t: `${n} est divisible par ${d}`, v: true, e: `${produit}, donc ${n} est divisible par ${d}` },
  ]
  const fausses: Affirmation[] = [
    { t: `${d} est un multiple de ${n}`, v: false, inverse: true, e: `${d} est plus petit que ${n} : il ne peut pas en être un multiple (c'est un diviseur de ${n})` },
    { t: `${n} est un diviseur de ${d}`, v: false, inverse: true, e: `${n} est plus grand que ${d} : il ne peut pas en être un diviseur (c'est un multiple de ${d})` },
    { t: `${e} est un diviseur de ${n}`, v: false, e: `${encadre(n, e)} : la division de ${n} par ${e} ne tombe pas juste` },
  ]
  if (niv >= 3) {
    vraies.push(
      { t: `${n + d} est un multiple de ${d}`, v: true, e: `${n + d} = ${n} + ${d} = ${d} × ${n / d + 1} : c'est le multiple de ${d} qui suit ${n}` },
      { t: `1 est un diviseur de ${n}`, v: true, e: `${n} = 1 × ${n} : 1 est un diviseur de tous les nombres entiers` },
      { t: `${n} est un diviseur de ${n}`, v: true, e: `${n} = ${n} × 1 : tout nombre entier est un diviseur de lui-même` },
    )
    fausses.push({ t: `${n + 1} est un multiple de ${d}`, v: false, e: `le multiple de ${d} qui suit ${n} est ${n + d}, donc ${n + 1} n'en est pas un` })
  }
  const nv = alea(2, 3)
  const retenues = melange([...melange(vraies).slice(0, nv), ...melange(fausses).slice(0, 5 - nv)])
  const bons = retenues.filter((x) => x.v).map((x) => x.t)
  return {
    ...commun, kind: 'multi',
    consigne: 'Coche toutes les phrases vraies.',
    choix: retenues.map((x) => x.t),
    attendu: bons.join('|'),
    verifier: cocher(bons, (enTrop) => (retenues.some((x) => x.inverse && enTrop.includes(x.t)) ? 'operations-multiple-diviseur' : enTrop.length ? 'calcul' : 'operations-liste-incomplete')),
    explication: `${retenues.map((x) => `${x.v ? 'Vrai' : 'Faux'} : ${x.e}`).join('. ')}.`,
    indice: retenues.some((x) => x.t === `${e} est un diviseur de ${n}`)
      ? `Cherche d'abord si ${n} est dans la table de ${d}, puis dans celle de ${e}.`
      : `Cherche d'abord si ${n} est dans la table de ${d}. Puis, pour chaque phrase, demande-toi qui est le multiple et qui est le diviseur.`,
  }
}

const multListes: Generateur = (niv) => {
  const commun = { gen: 'mult-listes', obj: O(9), kind: 'multi' as const }
  const tirerDistincts = (source: () => number, combien: number, exclus: number[] = []) => {
    const pris = new Set<number>()
    for (let i = 0; i < 400 && pris.size < combien; i++) { const x = source(); if (!exclus.includes(x)) pris.add(x) }
    return [...pris]
  }
  const multiples = niv <= 1 || (niv >= 3 && pile())
  if (multiples) {
    // Multiples de k.
    const k = niv <= 1 ? alea(3, 9) : choix([12, 14, 15, 16, 18, 25])
    const bons = tirerDistincts(() => k * (niv <= 1 ? alea(2, 10) : alea(3, 12)), alea(2, 3))
    const proches = tirerDistincts(() => k * (niv <= 1 ? alea(2, 10) : alea(3, 12)) + plusOuMoins() * alea(1, niv <= 1 ? 2 : 5), 5 - bons.length - (niv >= 3 ? 1 : 0)).filter((x) => x % k !== 0)
    const diviseur = niv >= 3 ? choix(diviseursDe(k).filter((d) => d > 1 && d < k)) : 0
    const nombres = [...new Set([...bons, ...proches, ...(diviseur ? [diviseur] : [])])].sort((a, b) => a - b)
    const faux = nombres.filter((x) => x % k !== 0 && x !== diviseur)
    return {
      ...commun,
      consigne: `Parmi ces nombres, lesquels sont des multiples de ${k} ?`,
      choix: nombres.map(String),
      attendu: nombres.filter((x) => x % k === 0).join('|'),
      verifier: cocher(nombres.filter((x) => x % k === 0).map(String), (enTrop) => (diviseur && enTrop.includes(String(diviseur)) ? 'operations-multiple-diviseur' : enTrop.length ? 'calcul' : 'operations-liste-incomplete')),
      explication: `Les multiples de ${k} s'écrivent ${k} × un nombre entier : ${[...bons].sort((a, b) => a - b).map((x) => `${x} = ${k} × ${x / k}`).join(' ; ')}. En revanche, ${faux.map((x) => encadre(x, k)).join(' ; ')}.${diviseur ? ` Quant à ${diviseur}, c'est un diviseur de ${k}, pas un multiple : un multiple de ${k} (autre que 0) n'est jamais plus petit que ${k}.` : ''}`,
      indice: `Récite la table de ${k}, ou divise chaque nombre par ${k} : la division tombe-t-elle juste ?`,
    }
  }
  // Diviseurs de N.
  const N = niv === 2 ? choix([24, 30, 36, 40, 42, 48, 54, 56, 60, 72]) : choix([84, 90, 96, 100, 120, 150, 180])
  const propres = diviseursDe(N).filter((d) => d > 1 && d < N)
  const bons = melange(propres).slice(0, 3)
  const non = tirerDistincts(() => alea(3, niv === 2 ? 16 : 25), 2, diviseursDe(N))
  const contexte = niv >= 3
  const nombres = [...new Set([...bons, ...non, ...(contexte ? [] : [2 * N])])].sort((a, b) => a - b)
  const refuses = nombres.filter((x) => N % x !== 0)
  return {
    ...commun,
    consigne: contexte
      ? `La base compte ${N} cadets. Hypatie veut former des équipes de même effectif, sans laisser personne de côté. Parmi ces effectifs, lesquels sont possibles ?`
      : `Parmi ces nombres, lesquels sont des diviseurs de ${N} ?`,
    choix: nombres.map(String),
    attendu: nombres.filter((x) => N % x === 0).join('|'),
    verifier: cocher(nombres.filter((x) => N % x === 0).map(String), (enTrop) => (enTrop.includes(String(2 * N)) ? 'operations-multiple-diviseur' : enTrop.length ? 'calcul' : 'operations-liste-incomplete')),
    explication: `${contexte ? `L'effectif d'une équipe doit être un diviseur de ${N}. ` : ''}${[...bons].sort((a, b) => a - b).map((x) => `${N} = ${x} × ${N / x}`).join(' ; ')} : ${enumerer([...bons].sort((a, b) => a - b))} sont des diviseurs de ${N}. En revanche, ${refuses.filter((x) => x < N).map((x) => encadre(N, x)).join(' ; ')} : ces divisions ne tombent pas juste.${contexte ? '' : ` Quant à ${2 * N}, c'est un multiple de ${N}, pas un diviseur : un diviseur de ${N} n'est jamais plus grand que ${N}.`}`,
    indice: `Pour chaque nombre, demande-toi si ${N} est dans sa table.`,
  }
}

const multProbleme: Generateur = (niv) => {
  const commun = { gen: 'mult-probleme', obj: O(9), kind: 'nombre' as const }
  if (niv <= 1) {
    const k = alea(3, 9), q = alea(3, 11), x = k * q + alea(1, k - 1)
    const dessus = pile()
    const v = dessus ? k * (q + 1) : k * q
    return {
      ...commun,
      consigne: dessus ? `Quel est le plus petit multiple de ${k} qui soit supérieur à ${x} ?` : `Quel est le plus grand multiple de ${k} qui soit inférieur à ${x} ?`,
      attendu: nb(v),
      verifier: numerique(v, (r) => (egal(r, dessus ? k * q : k * (q + 1)) ? 'operations-question' : undefined)),
      explication: `Dans la table de ${k} : ${k} × ${q} = ${k * q} et ${k} × ${q + 1} = ${k * (q + 1)}. Le nombre ${x} est entre les deux : la réponse est ${v}.`,
      indice: `Cherche les deux multiples de ${k} qui encadrent ${x}.`,
    }
  }
  if (niv === 2) {
    const forme = alea(1, 3)
    if (forme === 1) {
      const k = choix([6, 8, 12, 15, 20, 24]), q = alea(3, 9), x = k * q + alea(1, k - 1), v = k * (q + 1)
      return {
        ...commun,
        consigne: `Les rations sont livrées par caisses de ${k}, jamais à l'unité. La base a besoin d'au moins ${x} rations. Combien de rations doit-elle commander au minimum ?`,
        unite: 'rations', attendu: `${v} rations`,
        verifier: numerique(v, (r) => (egal(r, k * q) ? 'operations-question' : egal(r, q + 1) ? 'operations-etape-oubliee' : undefined)),
        explication: `Le nombre de rations commandées est un multiple de ${k}. ${k} × ${q} = ${k * q}, c'est trop peu ; ${k} × ${q + 1} = ${v} suffit. Il faut commander ${v} rations (${q + 1} caisses).`,
        indice: `On ne peut commander qu'un multiple de ${k}. Lequel est juste au-dessus de ${x} ?`,
      }
    }
    if (forme === 2) {
      const k = alea(6, 9), q = alea(4, 11), x = k * q - alea(1, k - 2), v = k * q
      return {
        ...commun,
        consigne: `Je suis un multiple de ${k} compris entre ${x} et ${x + k - 2}. Qui suis-je ?`,
        attendu: nb(v),
        verifier: numerique(v),
        explication: `Dans la table de ${k} : ${k} × ${q - 1} = ${k * (q - 1)}, trop petit ; ${k} × ${q} = ${v}, qui est bien entre ${x} et ${x + k - 2}.`,
        indice: `Récite la table de ${k} jusqu'à dépasser ${x}.`,
      }
    }
    const k = alea(4, 9), N = choix([40, 50, 60, 70, 80, 100]), v = Math.floor(N / k)
    return {
      ...commun,
      consigne: `Combien y a-t-il de multiples de ${k} parmi les nombres entiers de 1 à ${N} ?`,
      attendu: nb(v),
      verifier: numerique(v, (r) => (egal(r, k * v) ? 'operations-question' : undefined)),
      explication: `Les multiples de ${k} sont ${k} × 1, ${k} × 2, ${k} × 3… Le dernier qui ne dépasse pas ${N} est ${k} × ${v} = ${k * v}. Il y en a donc ${v}.`,
      indice: `Quel est le plus grand multiple de ${k} qui ne dépasse pas ${N} ? Par combien a-t-on multiplié ${k} ?`,
    }
  }
  if (pile()) {
    const N = choix([12, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50]), ds = diviseursDe(N)
    return {
      ...commun,
      consigne: `Combien de diviseurs le nombre ${N} possède-t-il en tout ?`,
      attendu: nb(ds.length),
      verifier: numerique(ds.length, (r) => (egal(r, ds.length - 2) ? 'operations-diviseurs-evidents' : undefined)),
      explication: `On cherche toutes les façons d'écrire ${N} comme un produit de deux entiers : ${N} = ${couples(N)}. Les diviseurs de ${N} sont ${enumerer(ds)} : il y en a ${ds.length}.`,
      indice: `Essaie de diviser ${N} par 1, 2, 3, 4… Chaque division qui tombe juste donne deux diviseurs.`,
    }
  }
  const [a, b, v] = choix([[4, 6, 12], [6, 8, 24], [6, 9, 18], [4, 10, 20], [8, 12, 24], [10, 15, 30], [6, 10, 30], [9, 12, 36]])
  const liste = (k: number) => Array.from({ length: v / k }, (_, i) => k * (i + 1)).join(', ')
  return {
    ...commun,
    consigne: `La navette A décolle toutes les ${a} minutes et la navette B toutes les ${b} minutes. Elles viennent de décoller en même temps. Dans combien de minutes décolleront-elles de nouveau en même temps pour la première fois ?`,
    unite: 'minutes', attendu: `${v} minutes`,
    verifier: numerique(v, (r) => (r > v && r % v === 0 ? 'operations-question' : undefined)),
    explication: `La navette A décolle après ${liste(a)}… minutes (les multiples de ${a}) ; la navette B après ${liste(b)}… minutes (les multiples de ${b}). Le premier nombre commun aux deux listes est ${v}.`,
    indice: `Écris la liste des multiples de ${a}, puis celle des multiples de ${b}, et cherche le premier nombre qui est dans les deux.`,
  }
}

// ───────────────────────── Objectif 10 : critères de divisibilité par 3 et par 9 ─────────────────────────

const chiffresDe = (n: number) => String(n).split('').map(Number)
const sommeChiffres = (n: number) => chiffresDe(n).reduce((s, c) => s + c, 0)
/** « 2 + 5 + 2 = 9 » */
const sommeEcrite = (n: number) => `${chiffresDe(n).join(' + ')} = ${sommeChiffres(n)}`

const critere: Generateur = (niv) => {
  const commun = { gen: 'critere', obj: O(10), kind: 'multi' as const }
  if (niv >= 3) {
    const N = jusqua(
      () => (Math.random() < 0.6 ? 3 * alea(334, 3333) : alea(1000, 9999)),
      (x) => { const n = [2, 3, 5, 9, 10].filter((k) => x % k === 0).length; return n >= 1 && n <= 4 },
      1266,
    )
    const bons = [2, 3, 5, 9, 10].filter((k) => N % k === 0).map(String)
    const u = N % 10
    const bilan = (ks: number[]) => {
      const oui = ks.filter((k) => N % k === 0), non = ks.filter((k) => N % k !== 0)
      const positif = oui.length ? `est divisible ${oui.length === 1 ? `par ${oui[0]}` : `${oui.slice(0, -1).map((k) => `par ${k}`).join(', ')} et par ${oui[oui.length - 1]}`}` : ''
      const negatif = non.length === 0 ? '' : non.length === 1 ? `n'est pas divisible par ${non[0]}` : `n'est divisible ${non.map((k) => `ni par ${k}`).join(non.length > 2 ? ', ' : ' ')}`
      return `${nb(N)} ${positif}${positif && negatif ? ', mais il ' : ''}${negatif}`
    }
    return {
      ...commun,
      consigne: `Parmi ces nombres, lesquels sont des diviseurs de ${nb(N)} ?`,
      choix: ['2', '3', '5', '9', '10'],
      attendu: bons.join('|'),
      verifier: cocher(bons, (enTrop, oublies) => {
        const touche = (k: string) => enTrop.includes(k) || oublies.includes(k)
        if (enTrop.includes('9') && N % 3 === 0) return 'operations-critere-trois-neuf'
        return touche('3') || touche('9') ? 'operations-critere-somme' : 'operations-critere-rappel'
      }),
      explication: `Le chiffre des unités est ${u} : ${bilan([2, 5, 10])}. La somme des chiffres est ${sommeEcrite(N)} : ${bilan([3, 9])}.`,
      indice: 'Pour 2, 5 et 10, regarde le chiffre des unités. Pour 3 et 9, additionne tous les chiffres.',
    }
  }
  const k = niv <= 1 ? 3 : 9
  const [min, max] = niv <= 1 ? [100, 999] : [1000, 9999]
  const tire = (ok: (n: number) => boolean) => jusqua(() => alea(min, max), ok, min)
  const finPiege = (n: number) => (k === 3 ? [3, 6, 9].includes(n % 10) : n % 10 === 9)
  const bon1 = tire((n) => n % k === 0 && !finPiege(n))
  const bon2 = tire((n) => n % k === 0 && n !== bon1)
  const piegeUnites = tire((n) => n % 3 !== 0 && finPiege(n))
  const piege39 = k === 9 ? tire((n) => n % 3 === 0 && n % 9 !== 0) : 0
  const autre = tire((n) => n % 3 !== 0 && !finPiege(n) && n !== piegeUnites)
  const nombres = melange([...new Set([bon1, bon2, piegeUnites, autre, ...(piege39 ? [piege39] : [])])])
  const bons = nombres.filter((n) => n % k === 0).map((n) => nb(n))
  return {
    ...commun,
    consigne: `Parmi ces nombres, lesquels sont divisibles par ${k} ?`,
    choix: nombres.map((n) => nb(n)),
    attendu: bons.join('|'),
    verifier: cocher(bons, (enTrop) => (enTrop.includes(nb(piegeUnites)) ? 'operations-critere-unites' : piege39 && enTrop.includes(nb(piege39)) ? 'operations-critere-trois-neuf' : enTrop.length ? 'operations-critere-somme' : 'operations-liste-incomplete')),
    explication: `On additionne les chiffres de chaque nombre. ${nombres.map((n) => `${nb(n)} : ${sommeEcrite(n)}, ${sommeChiffres(n) % k === 0 ? `qui est divisible par ${k}, donc oui` : `qui n'est pas divisible par ${k}, donc non`}`).join('. ')}.`,
    indice: `Additionne les chiffres de chaque nombre : la somme est-elle dans la table de ${k} ?`,
  }
}

const chiffreManquant: Generateur = (niv) => {
  const commun = { gen: 'chiffre-manquant', obj: O(10), kind: 'nombre' as const }
  const longueur = niv <= 1 ? 3 : 4
  if (niv >= 3 && pile()) {
    // Combien de chiffres conviennent pour que le nombre soit divisible par 3 ?
    const c = [alea(1, 9), alea(0, 9)], place = alea(1, 2)
    const s = c[0] + c[1]
    const possibles = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => (s + x) % 3 === 0)
    const ecrit = [String(c[0]), String(c[1])]
    ecrit.splice(place, 0, '■')
    return {
      ...commun,
      consigne: `Dans le nombre ${ecrit.join('')}, un chiffre est caché par le carré. Combien de chiffres différents peut-on mettre à sa place pour que le nombre soit divisible par 3 ?`,
      attendu: nb(possibles.length),
      verifier: numerique(possibles.length, (r) => (r === 1 ? 'operations-critere-somme' : undefined)),
      explication: `La somme des deux chiffres visibles est ${c[0]} + ${c[1]} = ${s}. En ajoutant le chiffre caché, on doit tomber sur un multiple de 3 : les chiffres ${enumerer(possibles)} conviennent. Il y en a ${possibles.length}.`,
      indice: 'Additionne les chiffres visibles, puis essaie tous les chiffres de 0 à 9.',
    }
  }
  if (niv >= 3) {
    // Le même chiffre est caché deux fois.
    const x = jusqua(() => ({ a: alea(1, 9), b: alea(0, 9) }), (y) => (y.a + y.b) % 9 !== 0, { a: 3, b: 4 })
    const s = x.a + x.b
    const v = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find((c) => (s + 2 * c) % 9 === 0)!
    return {
      ...commun,
      consigne: `Dans le nombre ${x.a}■${x.b}■, les deux carrés cachent le même chiffre. Quel est ce chiffre, sachant que le nombre est divisible par 9 ?`,
      attendu: nb(v),
      verifier: numerique(v, (r) => (Number.isInteger(r) && r >= 0 && r <= 9 && (s + 2 * r) % 3 === 0 ? 'operations-critere-trois-neuf' : 'operations-critere-somme')),
      explication: `La somme des chiffres visibles est ${x.a} + ${x.b} = ${s}. Avec le chiffre caché compté deux fois, la somme doit être un multiple de 9 : ${s} + ${v} + ${v} = ${s + 2 * v}, qui est bien dans la table de 9. Le chiffre caché est ${v}.`,
      indice: 'Le chiffre caché compte deux fois dans la somme des chiffres. Essaie les chiffres un par un.',
    }
  }
  const x = jusqua(
    () => ({ c: Array.from({ length: longueur - 1 }, (_, i) => alea(i === 0 ? 1 : 0, 9)), place: alea(1, longueur - 1) }),
    (y) => y.c.reduce((s, v) => s + v, 0) % 9 !== 0,
    { c: [4, 5], place: 1 },
  )
  const s = x.c.reduce((t, v) => t + v, 0)
  const v = 9 - (s % 9)
  const ecrit = x.c.map(String)
  ecrit.splice(x.place, 0, '■')
  return {
    ...commun,
    consigne: `Dans le nombre ${ecrit.join('')}, un chiffre est caché par le carré. Quel est ce chiffre, sachant que le nombre est divisible par 9 ?`,
    attendu: nb(v),
    verifier: numerique(v, (r) => (Number.isInteger(r) && r >= 0 && r <= 9 && (s + r) % 3 === 0 ? 'operations-critere-trois-neuf' : 'operations-critere-somme')),
    explication: `La somme des chiffres visibles est ${x.c.join(' + ')} = ${s}. Pour que le nombre soit divisible par 9, la somme de tous ses chiffres doit être dans la table de 9 : ${s} + ${v} = ${s + v}. Le chiffre caché est ${v}.`,
    indice: 'Additionne les chiffres visibles. Que faut-il ajouter pour atteindre le prochain multiple de 9 ?',
  }
}

// ───────────────────────── Objectif 11 : suivre un algorithme de calcul ─────────────────────────

const tableauEtapes = (lignes: string[]): Figure => ({ type: 'tableau', premiereColonneEnTete: true, lignes: lignes.map((l, i) => [`Étape ${i + 1}`, l]) })

/** La suite obtenue en appliquant la règle « pair : diviser par 2 ; impair : multiplier par 3 et ajouter 1 » jusqu'à 1. */
function suitePairImpair(depart: number): number[] {
  const s = [depart]
  while (s[s.length - 1] !== 1 && s.length < 40) { const n = s[s.length - 1]; s.push(n % 2 === 0 ? n / 2 : 3 * n + 1) }
  return s
}
const REGLE_PAIR_IMPAIR: Figure = { type: 'tableau', entetes: ['Si le nombre est…', 'alors…'], lignes: [['pair', 'on le divise par 2'], ['impair', 'on le multiplie par 3, puis on ajoute 1']] }

const algoEtapes: Generateur = (niv) => {
  const commun = { gen: 'algo-etapes', obj: O(11), kind: 'nombre' as const }
  const forme = alea(1, 3)

  if (niv <= 1 || (niv === 2 && forme === 1)) {
    // Soustractions répétées : c'est la division euclidienne.
    const d = alea(4, 9), q = alea(3, 6), r = jusqua(() => alea(1, d - 1), (x) => x !== q, 1), N = d * q + r
    const suite = Array.from({ length: q + 1 }, (_, i) => N - d * i)
    const reste = niv <= 1
    return {
      ...commun,
      consigne: reste ? 'Suis cet algorithme pas à pas. Quel nombre as-tu quand tu t\'arrêtes ?' : 'Suis cet algorithme pas à pas. Combien de soustractions fais-tu avant de t\'arrêter ?',
      figure: tableauEtapes([`Pars du nombre ${N}.`, `Si ton nombre est plus petit que ${d}, arrête-toi.`, `Sinon, soustrais ${d} à ton nombre, puis reprends à l'étape 2.`]),
      attendu: nb(reste ? r : q),
      verifier: numerique(reste ? r : q, (x) => (reste ? (egal(x, r + d) ? 'operations-algo-arret' : egal(x, q) ? 'operations-question' : undefined) : egal(x, q - 1) || egal(x, q + 1) ? 'operations-algo-arret' : egal(x, r) ? 'operations-question' : undefined)),
      explication: `${suite.join(' → ')}. On s'arrête à ${r}, car ${r} est plus petit que ${d}. On a soustrait ${q} fois le nombre ${d} : cet algorithme effectue la division euclidienne, ${N} = ${d} × ${q} + ${r}.`,
      indice: 'Écris chaque résultat, et relis la condition d\'arrêt avant chaque soustraction.',
    }
  }

  if (niv === 2 && forme === 2) {
    // Règle pair / impair, appliquée un nombre de fois donné.
    const k = alea(3, 4)
    const depart = jusqua(() => alea(3, 30), (x) => { const s = suitePairImpair(x); return s.length > k + 1 && Math.max(...s.slice(0, k + 2)) <= 100 && s.slice(0, k).some((n) => n % 2 === 1) && s.slice(0, k).some((n) => n % 2 === 0) }, 6)
    const s = suitePairImpair(depart)
    return {
      ...commun,
      consigne: `On part du nombre ${depart} et on applique cette règle ${k} fois de suite. Quel nombre obtient-on ?`,
      figure: REGLE_PAIR_IMPAIR,
      attendu: nb(s[k]),
      verifier: numerique(s[k], (x) => (egal(x, s[k - 1]) || egal(x, s[k + 1]) ? 'operations-algo-tours' : undefined)),
      explication: `${s.slice(0, k + 1).join(' → ')}. À chaque fois, on regarde si le nombre est pair ou impair avant de choisir l'opération. Après ${k} applications, on obtient ${s[k]}.`,
      indice: 'Un nombre pair se termine par 0, 2, 4, 6 ou 8. Note chaque résultat.',
    }
  }

  if (niv === 2 || (niv >= 3 && forme === 1)) {
    // Somme des chiffres, répétée jusqu'à n'avoir qu'un seul chiffre.
    const passes = (n: number) => { const s = [n]; while (s[s.length - 1] > 9) s.push(sommeChiffres(s[s.length - 1])); return s }
    const N = niv === 2 ? jusqua(() => alea(100, 999), (x) => passes(x).length === 3, 478) : jusqua(() => alea(1000, 99999), (x) => passes(x).length === 4, 4789)
    const s = passes(N)
    return {
      ...commun,
      consigne: `Applique cet algorithme au nombre ${nb(N)}. Quel chiffre obtiens-tu à la fin ?`,
      figure: tableauEtapes(['Additionne tous les chiffres du nombre.', 'Si le résultat n\'a qu\'un seul chiffre, arrête-toi.', 'Sinon, reprends à l\'étape 1 avec ce résultat.']),
      attendu: nb(s[s.length - 1]),
      verifier: numerique(s[s.length - 1], (x) => (s.slice(1, -1).some((y) => egal(x, y)) ? 'operations-algo-arret' : undefined)),
      explication: `${s.slice(0, -1).map((n) => sommeEcrite(n)).join(' ; puis ')}. On s'arrête à ${s[s.length - 1]}, qui n'a qu'un seul chiffre.`,
      indice: 'Tant que le résultat a deux chiffres, il faut recommencer.',
    }
  }

  if (forme === 2) {
    // Règle pair / impair, jusqu'à obtenir 1.
    const depart = jusqua(() => alea(3, 48), (x) => { const s = suitePairImpair(x); return s.length >= 6 && s.length <= 11 && Math.max(...s) <= 60 }, 6)
    const s = suitePairImpair(depart), v = s.length - 1
    return {
      ...commun,
      consigne: `On part du nombre ${depart} et on applique cette règle encore et encore, jusqu'à obtenir 1. Combien de fois faut-il l'appliquer ?`,
      figure: REGLE_PAIR_IMPAIR,
      attendu: nb(v),
      verifier: numerique(v, (x) => (egal(x, v - 1) || egal(x, v + 1) ? 'operations-algo-arret' : undefined)),
      explication: `${s.join(' → ')}. Il y a ${v} flèches : on a appliqué la règle ${v} fois.`,
      indice: 'Écris la suite des nombres, puis compte les flèches, pas les nombres.',
    }
  }

  // Recherche systématique des diviseurs.
  const N = choix([36, 48, 60, 64, 72, 84, 90, 96, 100]), ds = diviseursDe(N)
  return {
    ...commun,
    consigne: `Applique cet algorithme au nombre ${N}. Combien de diviseurs différents trouves-tu en tout ?`,
    figure: tableauEtapes([`Essaie de diviser ${N} par 1, puis par 2, puis par 3, et ainsi de suite.`, 'Chaque fois que la division tombe juste, note le nombre essayé et le quotient : ce sont deux diviseurs.', 'Arrête-toi dès que le nombre essayé dépasse le quotient.']),
    attendu: nb(ds.length),
    verifier: numerique(ds.length, (x) => (egal(x, ds.length - 2) ? 'operations-diviseurs-evidents' : Math.abs(x - ds.length) === 1 ? 'operations-algo-arret' : undefined)),
    explication: `Les divisions qui tombent juste donnent ${N} = ${couples(N)}. Les diviseurs de ${N} sont ${enumerer(ds)} : il y en a ${ds.length}.`,
    indice: 'Range les diviseurs par paires : le nombre essayé et le quotient.',
  }
}

const algoBlocs: Generateur = (niv) => {
  const commun = { gen: 'algo-blocs', obj: O(11), kind: 'nombre' as const }
  const debut = (n: number): Bloc[] => [{ b: 'evenement', txt: 'quand le programme démarre' }, { b: 'variable', txt: `mettre N à ${n}` }]
  const fin: Bloc = { b: 'sortie', txt: 'afficher N' }
  if (niv >= 3) {
    // Une condition dans la boucle.
    const x = jusqua(
      () => ({ n: alea(3, 30), k: choix([3, 5, 7, 9, 11]), tours: 4 }),
      (y) => { const vus = [y.n]; for (let t = 0; t < 5; t++) { const n = vus[t]; vus.push(n % 2 === 0 ? n / 2 : n + y.k) } return new Set(vus).size === vus.length },
      { n: 6, k: 5, tours: 4 },
    )
    const valeurs = [x.n], dits: string[] = []
    for (let t = 0; t < x.tours + 1; t++) {
      const n = valeurs[t], suivant = n % 2 === 0 ? n / 2 : n + x.k
      if (t < x.tours) dits.push(n % 2 === 0 ? `${n} est pair : ${n} ÷ 2 = ${suivant}` : `${n} est impair : ${n} + ${x.k} = ${suivant}`)
      valeurs.push(suivant)
    }
    const v = valeurs[x.tours]
    return {
      ...commun,
      consigne: 'Quel nombre ce programme affiche-t-il ?',
      figure: { type: 'blocs', blocs: [...debut(x.n), { b: 'repeter', fois: x.tours, corps: [{ b: 'si', condition: 'N est pair', alors: [{ b: 'variable', txt: 'diviser N par 2' }], sinon: [{ b: 'variable', txt: `ajouter ${x.k} à N` }] }] }, fin] },
      attendu: nb(v),
      verifier: numerique(v, (r) => (egal(r, valeurs[x.tours - 1]) || egal(r, valeurs[x.tours + 1]) ? 'operations-algo-tours' : undefined)),
      explication: `Au départ, N vaut ${x.n}. ${dits.map((d, i) => `Tour ${i + 1} : ${d}`).join('. ')}. Le programme affiche ${v}.`,
      indice: 'À chaque tour, demande-toi d\'abord si N est pair, puis fais une seule des deux opérations.',
    }
  }
  const tours = niv <= 1 ? 2 : 3
  const x = jusqua(
    () => ({ n: alea(1, 6), m: choix([2, 2, 3]), k: alea(1, 5), plus: pile(), dabord: pile() }),
    (y) => { let n = y.n; const vus = new Set([n]); for (let t = 0; t < tours + 1; t++) { n = y.dabord ? n * y.m + (y.plus ? y.k : -y.k) : (n + (y.plus ? y.k : -y.k)) * y.m; if (n <= 0 || n > 400 || vus.has(n)) return false; vus.add(n) } return true },
    { n: 5, m: 2, k: 3, plus: true, dabord: true },
  )
  const s = x.plus ? '+' : '−'
  const corps: Bloc[] = [{ b: 'variable', txt: `multiplier N par ${x.m}` }, { b: 'variable', txt: x.plus ? `ajouter ${x.k} à N` : `soustraire ${x.k} à N` }]
  if (!x.dabord) corps.reverse()
  const valeurs = [x.n], dits: string[] = []
  for (let t = 0; t < tours + 1; t++) {
    const n = valeurs[t]
    const milieu = x.dabord ? n * x.m : x.plus ? n + x.k : n - x.k
    const suivant = x.dabord ? (x.plus ? milieu + x.k : milieu - x.k) : milieu * x.m
    if (t < tours) dits.push(x.dabord ? `${n} × ${x.m} = ${milieu}, puis ${milieu} ${s} ${x.k} = ${suivant}` : `${n} ${s} ${x.k} = ${milieu}, puis ${milieu} × ${x.m} = ${suivant}`)
    valeurs.push(suivant)
  }
  const v = valeurs[tours]
  return {
    ...commun,
    consigne: 'Quel nombre ce programme affiche-t-il ?',
    figure: { type: 'blocs', blocs: [...debut(x.n), { b: 'repeter', fois: tours, corps }, fin] },
    attendu: nb(v),
    verifier: numerique(v, (r) => (egal(r, valeurs[tours - 1]) || egal(r, valeurs[tours + 1]) ? 'operations-algo-tours' : undefined)),
    explication: `Au départ, N vaut ${x.n}. ${dits.map((d, i) => `Tour ${i + 1} : ${d}`).join('. ')}. Le programme affiche ${v}.`,
    indice: 'Les deux instructions de la boucle s\'effectuent dans l\'ordre, et la boucle recommence autant de fois qu\'indiqué.',
  }
}

// ───────────────────────── Automatismes du chapitre ─────────────────────────

const autoDix: Generateur = (niv) => {
  const commun = { gen: 'auto-dix', obj: O('a1'), kind: 'nombre' as const }
  const fois = pile()
  const k = niv <= 1 ? choix([10, 100]) : choix([10, 100, 1000])
  const x =
    niv <= 1 ? (fois ? choix([alea(2, 99), alea(11, 99) / 10]) : choix([alea(2, 99) * 10, alea(11, 99)]))
    : niv === 2 ? (fois ? choix([alea(11, 999) / 100, alea(11, 99) / 1000]) : choix([alea(11, 99) / 10, alea(2, 99), alea(101, 999) / 10]))
    : fois ? choix([alea(11, 999) / 100, alea(2, 99) / 1000]) : choix([alea(2, 9) / 10, alea(2, 99), alea(11, 99) / 10])
  const v = arrondi(fois ? x * k : x / k)
  const rangs = String(k).length - 1
  const pourquoi = fois
    ? `Multiplier par ${nb(k)} rend le nombre ${nb(k)} fois plus grand : chaque chiffre gagne ${rangs} rang${rangs > 1 ? 's' : ''} vers la gauche.`
    : `Diviser par ${nb(k)} rend le nombre ${nb(k)} fois plus petit : chaque chiffre recule de ${rangs} rang${rangs > 1 ? 's' : ''} vers la droite.`
  if (niv >= 3 && pile())
    return {
      ...commun,
      consigne: 'Quel nombre faut-il écrire à la place des pointillés : 10, 100 ou 1 000 ?',
      calcul: `${nb(x, 6)} ${fois ? '×' : '÷'} … = ${nb(v, 6)}`,
      attendu: nb(k),
      verifier: numerique(k, (r) => ([10, 100, 1000].includes(r) ? 'operations-virgule' : undefined)),
      explication: `De ${nb(x, 6)} à ${nb(v, 6)}, chaque chiffre s'est décalé de ${rangs} rang${rangs > 1 ? 's' : ''} vers la ${fois ? 'gauche' : 'droite'} : on a ${fois ? 'multiplié' : 'divisé'} par ${nb(k)}.`,
    }
  return {
    ...commun,
    consigne: 'Calcule de tête.',
    calcul: `${nb(x, 6)} ${fois ? '×' : '÷'} ${nb(k)}`,
    attendu: nb(v, 6),
    verifier: numerique(v, (r) => (egal(r, arrondi(fois ? x / k : x * k)) ? 'operations-dix-sens' : decale(r, v) ? 'operations-virgule' : undefined)),
    explication: `${pourquoi} ${nb(x, 6)} ${fois ? '×' : '÷'} ${nb(k)} = ${nb(v, 6)}.`,
  }
}

const autoEuclide: Generateur = (niv) => {
  const commun = { gen: 'auto-euclide', obj: O('a2'), kind: 'nombre' as const }
  if (niv >= 3) {
    const d = choix([6, 8, 12, 15, 20, 25]), q = alea(3, 12), r = jusqua(() => alea(2, d - 1), (x) => x !== q && x !== q + 1, 2), n = d * q + r
    const forme = alea(1, 3)
    const egalite = `${n} = ${d} × ${q} + ${r}`
    if (forme === 1)
      return {
        ...commun, consigne: `On range ${n} rations dans des caisses de ${d}. Combien de caisses sont entièrement remplies ?`, unite: 'caisses', attendu: `${q} caisses`,
        verifier: numerique(q, (x) => (egal(x, r) ? 'operations-quotient-reste' : egal(x, q + 1) ? 'operations-question' : undefined)),
        explication: `${egalite} : on remplit ${q} caisses, et il reste ${r} rations (pas assez pour une caisse de plus).`,
      }
    if (forme === 2)
      return {
        ...commun, consigne: `On range ${n} rations dans des caisses de ${d}. Une fois les caisses pleines fermées, combien de rations reste-t-il ?`, unite: 'rations', attendu: `${r} rations`,
        verifier: numerique(r, (x) => (egal(x, q) ? 'operations-quotient-reste' : undefined)),
        explication: `${egalite} : on remplit ${q} caisses, et il reste ${r} rations.`,
      }
    return {
      ...commun, consigne: `Une navette emporte ${d} passagers au maximum. ${n} cadets attendent. Combien de voyages faut-il pour les emmener tous ?`, unite: 'voyages', attendu: `${q + 1} voyages`,
      verifier: numerique(q + 1, (x) => (egal(x, q) ? 'operations-question' : egal(x, r) ? 'operations-quotient-reste' : undefined)),
      explication: `${egalite} : ${q} voyages complets ne suffisent pas, il reste ${r} cadets. Il faut un voyage de plus : ${q + 1} voyages.`,
    }
  }
  const d = alea(niv <= 1 ? 2 : 6, 9), q = alea(2, niv <= 1 ? 9 : 12), r = jusqua(() => alea(1, d - 1), (x) => x !== q, 1), n = d * q + r
  const veutQuotient = pile()
  const v = veutQuotient ? q : r
  const piege = (x: number) => (egal(x, veutQuotient ? r : q) ? 'operations-quotient-reste' : undefined)
  if (niv <= 1)
    return {
      ...commun,
      consigne: `Dans la division euclidienne de ${n} par ${d}, quel est le ${veutQuotient ? 'quotient' : 'reste'} ?`,
      attendu: nb(v),
      verifier: numerique(v, piege),
      explication: `${n} = ${d} × ${q} + ${r}, et ${r} est plus petit que ${d}. Le quotient est ${q} et le reste est ${r}.`,
    }
  return {
    ...commun,
    consigne: 'Complète cette égalité de division euclidienne (le reste doit être plus petit que le diviseur).',
    calcul: veutQuotient ? `${n} = ${d} × … + ${r}` : `${n} = ${d} × ${q} + …`,
    attendu: nb(v),
    verifier: numerique(v, piege),
    explication: veutQuotient ? `${n} − ${r} = ${n - r}, et ${n - r} = ${d} × ${q}. Donc ${n} = ${d} × ${q} + ${r}.` : `${d} × ${q} = ${d * q}, et ${n} − ${d * q} = ${r}. Donc ${n} = ${d} × ${q} + ${r}.`,
  }
}

const autoTables: Generateur = (niv) => {
  const A = alea(2, 9), B = alea(2, 9)
  const [sa, sb] = niv <= 1 ? [0.1, 1] : niv === 2 ? choix([[10, 0.01], [100, 0.1], [0.01, 1], [10, 0.1]]) : choix([[0.1, 0.1], [0.1, 0.01], [0.01, 100], [0.1, 100]])
  const inverse = pile()
  const [x, y] = inverse ? [arrondi(B * sb), arrondi(A * sa)] : [arrondi(A * sa), arrondi(B * sb)]
  const [X, Y] = inverse ? [B, A] : [A, B]
  const v = arrondi(x * y)
  const s = arrondi(sa * sb)
  const effet = egal(s, 1) ? 'a la même valeur' : s < 1 ? `est ${nb(arrondi(1 / s))} fois plus petit` : `est ${nb(s)} fois plus grand`
  return {
    gen: 'auto-tables', obj: O('a3'), kind: 'nombre',
    consigne: 'Calcule de tête.',
    calcul: `${nb(x)} × ${nb(y)}`,
    attendu: nb(v, 5),
    verifier: numerique(v, (r) => (decale(r, v) ? 'operations-virgule' : undefined)),
    explication: `On pense à ${X} × ${Y} = ${A * B}. Le produit ${nb(x)} × ${nb(y)} ${effet} : il vaut ${nb(v, 5)}.`,
  }
}

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  sens, 'ordre-grandeur': ordreGrandeur, probleme, 'div-decimal': divDecimal, 'div-transformer': divTransformer,
  priorites, 'premier-calcul': premierCalcul, enchainer, expression, nommer, phrase, distributivite,
  'mult-vocabulaire': multVocabulaire, 'mult-listes': multListes, 'mult-probleme': multProbleme,
  critere, 'chiffre-manquant': chiffreManquant, 'algo-etapes': algoEtapes, 'algo-blocs': algoBlocs,
  'auto-dix': autoDix, 'auto-euclide': autoEuclide, 'auto-tables': autoTables,
}

/** Pour chaque objectif, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['ordre-grandeur', 'probleme'],
  [O(2)]: ['sens'],
  [O(3)]: ['div-decimal', 'div-transformer'],
  [O(4)]: ['enchainer'],
  [O(5)]: ['expression'],
  [O(6)]: ['nommer', 'phrase'],
  [O(7)]: ['priorites', 'premier-calcul'],
  [O(8)]: ['distributivite'],
  [O(9)]: ['mult-vocabulaire', 'mult-listes', 'mult-probleme'],
  [O(10)]: ['critere', 'chiffre-manquant'],
  [O(11)]: ['algo-etapes', 'algo-blocs'],
  [O('a1')]: ['auto-dix'],
  [O('a2')]: ['auto-euclide'],
  [O('a3')]: ['auto-tables'],
}

export const AUTOMATISMES = [O('a1'), O('a2'), O('a3')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les dix questions du test de départ : une par grande idée du chapitre. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O(2), 1), questionPour(O(1), 1, 'probleme'), questionPour(O(3), 1, 'div-decimal'), questionPour(O(7), 1, 'priorites'),
    questionPour(O(7), 2, 'priorites'), questionPour(O(5), 1), questionPour(O(6), 1, 'nommer'), questionPour(O(8), 2),
    questionPour(O(9), 1, 'mult-listes'), questionPour(O(10), 1, 'critere'),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'Résoudre un problème, vérifier un résultat',
  [O(2)]: 'Choisir la bonne opération',
  [O(3)]: 'Diviser par un nombre décimal',
  [O(4)]: 'Enchaîner des opérations',
  [O(5)]: 'Écrire un calcul en une seule expression',
  [O(6)]: 'Somme ou produit ? Termes ou facteurs ?',
  [O(7)]: 'Les priorités opératoires',
  [O(8)]: 'La distributivité pour calculer vite',
  [O(9)]: 'Multiples et diviseurs',
  [O(10)]: 'Divisible par 3 ? Par 9 ?',
  [O(11)]: 'Suivre un algorithme de calcul',
  [O('a1')]: 'Calcul mental : × et ÷ par 10, 100, 1 000',
  [O('a2')]: 'Calcul mental : quotient et reste',
  [O('a3')]: 'Calcul mental : produits à virgule',
}
