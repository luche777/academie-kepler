// Chapitre « La pensée informatique » : un petit langage par blocs (celui de Scratch, en français), son interpréteur,
// les questions fabriquées au hasard et le diagnostic des erreurs.
//
// Règle du chapitre : la bonne réponse d'une question n'est jamais calculée « à la main » à côté du programme affiché.
// Elle sort toujours de l'interpréteur (fonction « executer »), qui exécute le programme montré à l'élève.
// Les erreurs typiques sont reconnues de la même façon : chaque erreur devient un programme « mal exécuté »
// (boucle faite une fois de trop, gauche et droite échangées…) que l'interpréteur exécute à son tour.

import type { Bloc, Cote, ElementGeo, Figure, Generateur, Pt, Question, Verdict } from '../../../moteur/types'
import { alea, arrondi, choix, egal, fmt, frac, melange, pile } from '../../../moteur/nombres'
import { lireCouple, numerique, qcm } from '../../../moteur/verif'
import { analyser } from '../../../moteur/algebre'
import { tirer } from '../../outils'

const O = (n: number | string) => `la-pensee-informatique.${n}`

/** Les erreurs que le logiciel sait reconnaître dans ce chapitre, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  'informatique-execution': {
    titre: 'Le programme n\'a pas été exécuté à la lettre',
    conseil: 'Joue l\'ordinateur : exécute une seule instruction à la fois, dans l\'ordre, et note où tu en es après chacune.',
  },
  'informatique-ordre': {
    titre: 'Les instructions n\'ont pas été exécutées dans le bon ordre',
    conseil: 'Un programme s\'exécute de haut en bas, une instruction après l\'autre : échanger deux blocs change le résultat.',
  },
  'informatique-gauche-droite': {
    titre: 'La gauche et la droite du robot ont été échangées',
    conseil: 'Mets-toi à la place du robot : tourne ta feuille pour regarder dans la même direction que lui, puis tourne.',
  },
  'informatique-entree-sortie': {
    titre: 'L\'entrée et la sortie ont été confondues',
    conseil: 'L\'entrée, c\'est ce que l\'utilisateur fournit au programme (bloc « demander »). La sortie, c\'est ce que le programme produit (bloc « dire »).',
  },
  'informatique-mettre-ajouter': {
    titre: '« mettre à » et « ajouter à » ont été confondus',
    conseil: '« mettre n à 5 » efface l\'ancienne valeur de n et la remplace par 5. « ajouter 5 à n » augmente n de 5.',
  },
  'informatique-ancienne-valeur': {
    titre: 'L\'ancienne valeur de la variable a été oubliée',
    conseil: 'Pour « mettre n à n + 2 », calcule d\'abord n + 2 avec la valeur actuelle de n, puis range le résultat dans n.',
  },
  'informatique-etoile': {
    titre: 'L\'ordinateur ne devine pas les opérations sous-entendues',
    conseil: 'Écris toutes les multiplications avec le signe *, y compris 3 * x et x * x, et les divisions avec le signe /.',
  },
  'informatique-parentheses': {
    titre: 'Il manque des parenthèses',
    conseil: 'Dès qu\'un numérateur, un dénominateur ou un facteur contient une addition ou une soustraction, entoure-le de parenthèses.',
  },
  'informatique-traduction': {
    titre: 'L\'expression ne calcule pas la même chose que la formule',
    conseil: 'Teste ton expression avec un nombre simple, par exemple 2 : elle doit donner le même résultat que la formule.',
  },
  'informatique-priorite': {
    titre: 'L\'ordre des opérations n\'a pas été respecté',
    conseil: 'L\'ordinateur calcule d\'abord les parenthèses, puis les * et les /, et enfin les + et les −.',
  },
  'informatique-parametre': {
    titre: 'Ce n\'est pas la bonne valeur pour ce paramètre',
    conseil: 'Remplace le nombre par ta réponse, puis exécute le programme à la main pour vérifier qu\'il donne le résultat voulu.',
  },
  'informatique-analyse': {
    titre: 'Le programme ne fait pas cela',
    conseil: 'Exécute le programme à la main sur un exemple simple, puis compare le résultat avec chaque proposition.',
  },
  'informatique-boucle-compte': {
    titre: 'La boucle a fait un tour de trop ou un tour de moins',
    conseil: 'Compte les tours un par un, dans un petit tableau : tour 1, tour 2… jusqu\'au nombre écrit dans « répéter ».',
  },
  'informatique-boucle-oubliee': {
    titre: 'La boucle n\'a été exécutée qu\'une seule fois',
    conseil: '« répéter 4 fois » veut dire que tout ce qui est à l\'intérieur du bloc est exécuté 4 fois de suite.',
  },
  'informatique-boucle-corps': {
    titre: 'Une instruction placée après la boucle a été répétée',
    conseil: 'Seuls les blocs emboîtés dans « répéter » sont répétés. Ceux qui sont en dessous ne s\'exécutent qu\'une fois, à la fin.',
  },
  'informatique-angle': {
    titre: 'L\'angle de la figure a été pris pour l\'angle dont le lutin tourne',
    conseil: 'Pour refermer sa figure, le lutin fait un tour complet sur lui-même : 360° en tout. Divise 360 par le nombre de virages.',
  },
  'informatique-figure': {
    titre: 'Ce n\'est pas la figure que trace le programme',
    conseil: 'Trace la figure à main levée en suivant la boucle tour par tour : un côté, un virage, un côté, un virage…',
  },
  'informatique-motif': {
    titre: 'Le motif repéré n\'est pas le bon',
    conseil: 'Cherche le plus petit groupe de symboles qui, recopié plusieurs fois, redonne toute la suite.',
  },
}

/** Tire jusqu'à obtenir une situation valable (le tirage rend null quand il ne convient pas). */
function essayer<T>(tirage: () => T | null | undefined, max = 500): T {
  for (let i = 0; i < max; i++) {
    const r = tirage()
    if (r !== null && r !== undefined) return r
  }
  throw new Error('aucun tirage valable')
}

// ───────────────────────── Les expressions informatiques ─────────────────────────

export type Op = '+' | '-' | '*' | '/'
/** Une expression : un nombre, le nom d'une variable, ou une opération entre deux expressions. */
export type Expr = number | string | { op: Op; g: Expr; d: Expr }
type Vars = Record<string, number>

const op = (g: Expr, o: Op, d: Expr): Expr => ({ op: o, g, d })
const compose = (e: Expr): e is { op: Op; g: Expr; d: Expr } => typeof e === 'object'
const estSomme = (e: Expr) => compose(e) && (e.op === '+' || e.op === '-')

/** La valeur d'une expression, les variables valant ce qu'indique « vars ». */
export function evaluer(e: Expr, vars: Vars = {}): number {
  if (typeof e === 'number') return e
  if (typeof e === 'string') {
    if (!(e in vars)) throw new Error(`variable sans valeur : ${e}`)
    return vars[e]
  }
  const g = evaluer(e.g, vars), d = evaluer(e.d, vars)
  return arrondi(e.op === '+' ? g + d : e.op === '-' ? g - d : e.op === '*' ? g * d : g / d)
}

/** Remplace des variables par une valeur ou par une autre expression. */
export function substituer(e: Expr, par: Record<string, Expr>): Expr {
  if (typeof e === 'number') return e
  if (typeof e === 'string') return e in par ? par[e] : e
  return { op: e.op, g: substituer(e.g, par), d: substituer(e.d, par) }
}

const mentionne = (e: Expr, v: string): boolean => (typeof e === 'string' ? e === v : compose(e) && (mentionne(e.g, v) || mentionne(e.d, v)))

/** Dans un programme affiché avec un « ? », le nombre caché porte cette valeur (un tel programme n'est jamais exécuté). */
const SECRET = 4242
const num = (x: number) => (x === SECRET ? '?' : fmt(x))
const SIGNES: Record<Op, string> = { '+': '+', '-': '−', '*': '*', '/': '/' }

/** L'expression telle qu'on l'écrit pour un ordinateur : sur une ligne, avec * et /, et les parenthèses nécessaires. */
export function ecrire(e: Expr): string {
  if (!compose(e)) return typeof e === 'number' ? num(e) : e
  const cote = (x: Expr, droite: boolean) => {
    if (!compose(x)) return ecrire(x)
    const besoin =
      e.op === '/' ? droite || estSomme(x)
      : e.op === '*' ? estSomme(x) || x.op === '/'
      : e.op === '-' ? droite && estSomme(x)
      : false
    return besoin ? `(${ecrire(x)})` : ecrire(x)
  }
  return `${cote(e.g, false)} ${SIGNES[e.op]} ${cote(e.d, true)}`
}

/** La même expression écrite comme une formule de mathématiques : 3x, x², trait de fraction. */
export function formule(e: Expr): string {
  if (!compose(e)) return typeof e === 'number' ? fmt(e) : e
  const { g, d } = e
  if (e.op === '/') return frac(formule(g), formule(d))
  if (e.op === '*') {
    const carre = (x: Expr) => compose(x) && x.op === '*' && typeof x.g === 'string' && x.g === x.d
    if (carre(e)) return `${g}²`
    const facteur = (x: Expr) => (estSomme(x) ? `(${formule(x)})` : formule(x))
    const colle = typeof g === 'number' && (typeof d === 'string' || estSomme(d) || carre(d))
    return colle ? `${fmt(g)}${facteur(d)}` : `${facteur(g)} × ${facteur(d)}`
  }
  const droite = e.op === '-' && estSomme(d) ? `(${formule(d)})` : formule(d)
  return `${formule(g)} ${e.op === '+' ? '+' : '−'} ${droite}`
}

/** Le texte sans le dessin des fractions, tel qu'il est noté dans le suivi de l'élève : ‹x + 2/3› devient « x + 2/3 ». */
const aPlat = (t: string) => t.replace(/‹([^‹›]+)›/g, '$1')
/** Garde les fausses formules qui, même écrites à plat, ne se confondent ni avec la bonne ni entre elles. */
function distinctesAPlat(bonne: string, fausses: string[]): string[] {
  const vues = new Set([aPlat(bonne)])
  return fausses.filter((f) => { const p = aPlat(f); if (vues.has(p)) return false; vues.add(p); return true })
}

/** Une seule étape de calcul, celle que l'ordinateur fait en premier (l'opération la plus « à l'intérieur »). */
function reduire(e: Expr): Expr {
  if (!compose(e)) return e
  if (compose(e.g)) return { ...e, g: reduire(e.g) }
  if (compose(e.d)) return { ...e, d: reduire(e.d) }
  return evaluer(e)
}

/** Le calcul d'une expression sans variable, étape par étape : « 3 + 4 * 2 = 3 + 8 = 11 ». */
function etapes(e: Expr): string {
  const lignes = [ecrire(e)]
  for (let c = e; compose(c); ) { c = reduire(c); lignes.push(ecrire(c)) }
  return lignes.join(' = ')
}

/** Vrai si tous les calculs intermédiaires donnent des entiers positifs pas trop grands (calculs faisables de tête). */
function calculSimple(e: Expr, vars: Vars = {}, max = 200): boolean {
  if (!compose(e)) return true
  const v = evaluer(e, vars)
  return Number.isInteger(v) && v >= 0 && v <= max && calculSimple(e.g, vars, max) && calculSimple(e.d, vars, max)
}

// ───────────────────────── Les programmes et leur interpréteur ─────────────────────────

/** Une instruction du langage par blocs. */
export type Instr =
  | { t: 'mettre'; v: string; e: Expr }
  | { t: 'ajouter'; v: string; e: Expr }
  | { t: 'demander'; q: string }
  | { t: 'dire'; e: Expr }
  | { t: 'avancer'; n: number }
  | { t: 'gauche' | 'droite'; a: number }
  | { t: 'stylo' }
  | { t: 'repeter'; n: number; corps: Instr[] }

/** L'état de la machine : les variables, le lutin (position, direction en degrés : 0 = vers la droite, 90 = vers le haut), ce qu'il a dit. */
export interface Etat {
  vars: Vars
  x: number
  y: number
  dir: number
  /** Tout ce que le lutin a dit, dans l'ordre. */
  dit: number[]
  /** Les points par où le lutin est passé, départ compris. */
  chemin: Pt[]
  /** Les nombres que l'utilisateur tapera, dans l'ordre des blocs « demander ». */
  entrees: number[]
  /** Nombre total de pas parcourus, et rotation totale en degrés (positive vers la gauche). */
  distance: number
  rotation: number
}
export type Depart = { vars?: Vars; x?: number; y?: number; dir?: number; entrees?: number[] }

/** L'interpréteur : exécute le programme, instruction par instruction, et rend l'état final. */
export function executer(prog: Instr[], depart: Depart = {}): Etat {
  const e: Etat = { vars: { ...(depart.vars ?? {}) }, x: depart.x ?? 0, y: depart.y ?? 0, dir: depart.dir ?? 0, dit: [], chemin: [], entrees: [...(depart.entrees ?? [])], distance: 0, rotation: 0 }
  e.chemin.push([e.x, e.y])
  const lancer = (suite: Instr[]) => {
    for (const i of suite) {
      switch (i.t) {
        case 'mettre': e.vars[i.v] = evaluer(i.e, e.vars); break
        case 'ajouter': e.vars[i.v] = arrondi((e.vars[i.v] ?? 0) + evaluer(i.e, e.vars)); break
        case 'demander': {
          const r = e.entrees.shift()
          if (r === undefined) throw new Error('le programme attend une entrée')
          e.vars['réponse'] = r
          break
        }
        case 'dire': e.dit.push(evaluer(i.e, e.vars)); break
        case 'avancer': {
          const a = (e.dir * Math.PI) / 180
          e.x = arrondi(e.x + i.n * Math.cos(a)); e.y = arrondi(e.y + i.n * Math.sin(a))
          e.distance += i.n
          e.chemin.push([e.x, e.y])
          break
        }
        case 'gauche': e.dir = (((e.dir + i.a) % 360) + 360) % 360; e.rotation += i.a; break
        case 'droite': e.dir = (((e.dir - i.a) % 360) + 360) % 360; e.rotation -= i.a; break
        case 'stylo': break
        case 'repeter': for (let k = 0; k < i.n; k++) lancer(i.corps); break
      }
    }
  }
  lancer(prog)
  return e
}

interface Pas { i: Instr; tour?: number; avant: Etat; apres: Etat }

/** L'exécution détaillée : une ligne par instruction réellement exécutée (les boucles sont déroulées, « tour » dit à quel tour on est). */
function pasAPas(prog: Instr[], depart: Depart = {}): Pas[] {
  const liste: { i: Instr; tour?: number }[] = []
  const derouler = (suite: Instr[], tour?: number) => {
    for (const i of suite) {
      if (i.t === 'repeter') for (let k = 1; k <= i.n; k++) derouler(i.corps, k)
      else liste.push({ i, tour })
    }
  }
  derouler(prog)
  let e = executer([], depart)
  return liste.map(({ i, tour }) => {
    const avant = e
    e = executer([i], { vars: avant.vars, x: avant.x, y: avant.y, dir: avant.dir, entrees: avant.entrees })
    return { i, tour, avant, apres: e }
  })
}

const mettre = (v: string, e: Expr): Instr => ({ t: 'mettre', v, e })
const ajouter = (e: Expr, v: string): Instr => ({ t: 'ajouter', v, e })
const dire = (e: Expr): Instr => ({ t: 'dire', e })
const demander = (q: string): Instr => ({ t: 'demander', q })
const avancer = (n: number): Instr => ({ t: 'avancer', n })
const gauche = (a = 90): Instr => ({ t: 'gauche', a })
const droite = (a = 90): Instr => ({ t: 'droite', a })
const repeter = (n: number, corps: Instr[]): Instr => ({ t: 'repeter', n, corps })
const STYLO: Instr = { t: 'stylo' }

/** Le texte d'un bloc, comme dans Scratch en français. */
export function texteInstr(i: Instr): string {
  switch (i.t) {
    case 'mettre': return `mettre ${i.v} à ${ecrire(i.e)}`
    case 'ajouter': return `ajouter ${ecrire(i.e)} à ${i.v}`
    case 'demander': return `demander « ${i.q} » et attendre`
    case 'dire': return `dire ${ecrire(i.e)}`
    case 'avancer': return `avancer de ${num(i.n)} pas`
    case 'gauche': return `tourner à gauche ↺ de ${num(i.a)} degrés`
    case 'droite': return `tourner à droite ↻ de ${num(i.a)} degrés`
    case 'stylo': return 'stylo en position d\'écriture'
    case 'repeter': return `répéter ${num(i.n)} fois`
  }
}

const DRAPEAU = 'quand le drapeau vert est cliqué'
const COULEUR_BLOC = { mettre: 'variable', ajouter: 'variable', demander: 'entree', dire: 'sortie', avancer: 'instruction', gauche: 'instruction', droite: 'instruction', stylo: 'instruction' } as const

function enBloc(i: Instr): Bloc {
  if (i.t === 'repeter') return { b: 'repeter', fois: num(i.n), corps: i.corps.map(enBloc) }
  return { b: COULEUR_BLOC[i.t], txt: texteInstr(i) }
}
/** La figure qui montre le programme en blocs, sous le drapeau vert. */
export const figureBlocs = (prog: Instr[]): Figure => ({ type: 'blocs', blocs: [{ b: 'evenement', txt: DRAPEAU }, ...prog.map(enBloc)] })

/** Le programme écrit sur une ligne (pour les consignes et les choix des questions sur quadrillage). */
function court(i: Instr): string {
  switch (i.t) {
    case 'gauche': return `tourner à gauche de ${num(i.a)}°`
    case 'droite': return `tourner à droite de ${num(i.a)}°`
    case 'repeter': return `répéter ${num(i.n)} fois [ ${enLigne(i.corps)} ]`
    default: return texteInstr(i)
  }
}
const enLigne = (prog: Instr[]) => prog.map(court).join(' → ')

// ───────────────────────── Les erreurs typiques, vues comme des programmes « mal exécutés » ─────────────────────────

type Mutation = 'miroir' | 'boucle+1' | 'boucle-1' | 'boucle1' | 'ajouter-mettre' | 'mettre-ajouter' | 'ancienne-0' | 'ancienne-saute'

function muter(prog: Instr[], m: Mutation): Instr[] {
  return prog.flatMap((i): Instr[] => {
    if (i.t === 'repeter') return [{ ...i, corps: muter(i.corps, m), n: m === 'boucle+1' ? i.n + 1 : m === 'boucle-1' ? i.n - 1 : m === 'boucle1' ? 1 : i.n }]
    if (m === 'miroir' && i.t === 'gauche') return [{ ...i, t: 'droite' }]
    if (m === 'miroir' && i.t === 'droite') return [{ ...i, t: 'gauche' }]
    if (m === 'ajouter-mettre' && i.t === 'ajouter') return [mettre(i.v, i.e)]
    if (m === 'mettre-ajouter' && i.t === 'mettre' && !mentionne(i.e, i.v)) return [ajouter(i.e, i.v)]
    if (m === 'ancienne-0' && i.t === 'mettre' && mentionne(i.e, i.v)) return [mettre(i.v, substituer(i.e, { [i.v]: 0 }))]
    if (m === 'ancienne-saute' && i.t === 'mettre' && mentionne(i.e, i.v)) return []
    return [i]
  })
}

const MUTATIONS: [Mutation, string][] = [
  ['boucle+1', 'informatique-boucle-compte'], ['boucle-1', 'informatique-boucle-compte'], ['boucle1', 'informatique-boucle-oubliee'],
  ['miroir', 'informatique-gauche-droite'],
  ['ajouter-mettre', 'informatique-mettre-ajouter'], ['mettre-ajouter', 'informatique-mettre-ajouter'],
  ['ancienne-0', 'informatique-ancienne-valeur'], ['ancienne-saute', 'informatique-ancienne-valeur'],
]
const estCalcul = (i: Instr) => i.t === 'mettre' || i.t === 'ajouter'
const estMouvement = (i: Instr) => i.t === 'avancer' || i.t === 'gauche' || i.t === 'droite'

/** Toutes les façons typiques de mal exécuter un programme, avec l'étiquette de l'erreur correspondante. */
function malExecutes(prog: Instr[]): [Instr[], string][] {
  const liste: [Instr[], string][] = MUTATIONS.map(([m, err]) => [muter(prog, m), err])
  prog.forEach((i, k) => {
    const suivant = prog[k + 1]
    // l'instruction placée juste après une boucle est répétée avec elle
    if (i.t === 'repeter' && suivant && (estCalcul(suivant) || estMouvement(suivant))) liste.push([[...prog.slice(0, k), { ...i, corps: [...i.corps, suivant] }, ...prog.slice(k + 2)], 'informatique-boucle-corps'])
  })
  // la dernière instruction de calcul n'est pas exécutée
  const dernier = prog.map(estCalcul).lastIndexOf(true)
  if (dernier > 0) liste.push([prog.filter((_, k) => k !== dernier), 'informatique-execution'])
  // deux instructions voisines sont échangées
  prog.forEach((i, k) => {
    const suivant = prog[k + 1]
    if (suivant && ((estCalcul(i) && estCalcul(suivant)) || (estMouvement(i) && estMouvement(suivant)))) liste.push([[...prog.slice(0, k), suivant, i, ...prog.slice(k + 2)], 'informatique-ordre'])
  })
  return liste
}

/** Pour une réponse numérique : reconnaît la valeur qu'aurait donnée un programme mal exécuté. */
function piegeNombre(prog: Instr[], depart: Depart, mesure: (e: Etat) => number, parDefaut = 'informatique-execution') {
  const juste = mesure(executer(prog, depart))
  const table: [number, string][] = []
  for (const [p, err] of malExecutes(prog)) {
    try {
      const v = mesure(executer(p, depart))
      if (Number.isFinite(v) && !egal(v, juste)) table.push([v, err])
    } catch { /* ce programme modifié ne s'exécute pas : on l'ignore */ }
  }
  return (r: number) => table.find(([v]) => egal(v, r))?.[1] ?? parDefaut
}

const dernierDit = (e: Etat) => e.dit[e.dit.length - 1]

// ───────────────────────── Raconter une exécution (pour les explications) ─────────────────────────

/** Ce que change une instruction de calcul : « n = 7 + 5 = 12 ». */
function effet(p: Pas): string {
  const { i, avant, apres } = p
  if (i.t === 'mettre') {
    const s = substituer(i.e, avant.vars)
    return `${i.v} = ${compose(s) ? `${ecrire(s)} = ` : ''}${fmt(apres.vars[i.v])}`
  }
  if (i.t === 'ajouter') return `${i.v} = ${fmt(avant.vars[i.v] ?? 0)} + ${ecrire(substituer(i.e, avant.vars))} = ${fmt(apres.vars[i.v])}`
  if (i.t === 'demander') return `réponse = ${fmt(apres.vars['réponse'])}`
  return ''
}

/** Le suivi des variables, instruction par instruction et tour par tour. */
function suiviVariables(prog: Instr[], depart: Depart = {}): string {
  const morceaux: string[] = []
  let tour: number | undefined
  for (const p of pasAPas(prog, depart)) {
    const e = effet(p)
    if (!e) continue
    if (p.tour !== undefined && p.tour !== tour) morceaux.push(`tour ${p.tour} : ${e}`)
    else if (p.tour !== undefined) morceaux[morceaux.length - 1] += `, puis ${e}`
    else morceaux.push(tour !== undefined ? `après la boucle : ${e}` : e)
    tour = p.tour
  }
  return morceaux.join(' ; ')
}

const NOMS_DIR: Record<number, string> = { 0: 'la droite', 90: 'le haut', 180: 'la gauche', 270: 'le bas' }

/** Le trajet du robot sur le quadrillage, raconté instruction par instruction (les virages sont décrits si « virages » est vrai). */
function trajet(prog: Instr[], depart: Depart, virages: boolean): string {
  const morceaux: string[] = []
  let tour: number | undefined
  for (const p of pasAPas(prog, depart)) {
    const i = p.i
    let txt: string
    if (i.t === 'avancer') txt = `${i.n} pas vers ${NOMS_DIR[p.apres.dir]}`
    else if ((i.t === 'gauche' || i.t === 'droite') && virages) txt = `quart de tour à ${i.t} (il regarde alors vers ${NOMS_DIR[p.apres.dir]})`
    else continue
    if (p.tour !== undefined && p.tour !== tour) morceaux.push(`tour ${p.tour} : ${txt}`)
    else if (p.tour !== undefined) morceaux[morceaux.length - 1] += `, ${txt}`
    else morceaux.push(txt)
    tour = p.tour
  }
  return morceaux.join(' ; ')
}

// ───────────────────────── Le robot sur quadrillage ─────────────────────────

const MOBILES = ['Le rover', 'Le robot explorateur', 'Le robot nettoyeur', 'Le drone']
const COTE_DU_NOM: Record<number, Cote> = { 0: 'so', 90: 'so', 180: 'se', 270: 'no' }
const memePoint = (a: Pt, b: Pt) => egal(a[0], b[0]) && egal(a[1], b[1])
const carreaux = (n: number) => `${n} carreau${n > 1 ? 'x' : ''}`

/** Où se trouve le point « a » par rapport au point de départ D. */
function ecart(de: Pt, a: Pt): string {
  const dx = arrondi(a[0] - de[0]), dy = arrondi(a[1] - de[1])
  const h = dx === 0 ? '' : `${carreaux(Math.abs(dx))} ${dx > 0 ? 'à droite' : 'à gauche'}`
  const v = dy === 0 ? '' : `${carreaux(Math.abs(dy))} ${dy > 0 ? 'au-dessus' : 'au-dessous'}`
  return h && v ? `${h} et ${v} du point D` : h || v ? `${h || v} du point D` : 'sur le point D'
}
const lieu = (de: Pt, a: Pt) => (memePoint(de, a) ? 'sur le point D' : `à ${ecart(de, a)}`)

/** Le quadrillage, avec le point de départ D, la flèche qui montre où regarde le robot, et d'éventuels éléments en plus. */
function quadrillage(depart: Pt, dir: number, plus: ElementGeo[] = []): Figure {
  const a = (dir * Math.PI) / 180
  const bout: Pt = [arrondi(depart[0] + 0.9 * Math.cos(a)), arrondi(depart[1] + 0.9 * Math.sin(a))]
  return {
    type: 'geo', vue: [0, 0, 10, 7], grille: true,
    elements: [{ t: 'fleche', a: depart, b: bout, couleur: 'cyan' }, { t: 'point', p: depart, nom: 'D', cote: COTE_DU_NOM[dir], couleur: 'cyan' }, ...plus],
  }
}

/** Pose le programme sur le quadrillage : choisit un départ tel que tout le trajet reste à l'intérieur, loin des bords. */
function poser(prog: Instr[], dir: number): { depart: Pt; fin: Pt; ou: Depart } | null {
  const c = executer(prog, { dir }).chemin
  const xs = c.map((p) => p[0]), ys = c.map((p) => p[1])
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  if (x1 - x0 > 8 || y1 - y0 > 5) return null
  const depart: Pt = [alea(1 - x0, 9 - x1), alea(1 - y0, 6 - y1)]
  const ou = { x: depart[0], y: depart[1], dir }
  const e = executer(prog, ou)
  return { depart, fin: [e.x, e.y], ou }
}

const virage = () => (pile() ? gauche() : droite())

/** Un trajet sans boucle : trois instructions au niveau 1, cinq au niveau 2, sept au niveau 3 (départ tourné, demi-tour possible). */
function parcours(niv: number): { prog: Instr[]; dir: number } {
  if (niv <= 1) return { prog: [avancer(alea(2, 4)), virage(), avancer(alea(1, 4))], dir: 0 }
  if (niv === 2) return { prog: [avancer(alea(1, 4)), virage(), avancer(alea(1, 3)), virage(), avancer(alea(1, 4))], dir: choix([0, 0, 90]) }
  const demi = virage()
  return pile()
    ? { prog: [avancer(alea(1, 3)), virage(), avancer(alea(1, 3)), virage(), avancer(alea(1, 3)), virage(), avancer(alea(1, 2))], dir: choix([90, 180, 270]) }
    : { prog: [virage(), avancer(alea(2, 3)), demi, demi, avancer(alea(3, 5)), virage(), avancer(alea(1, 3))], dir: choix([0, 90, 180]) }
}

/** Vérifie un point cliqué ; reconnaît le point où mènerait un programme mal exécuté. */
function verifierPoint(prog: Instr[], ou: Depart, fin: Pt) {
  const table: [Pt, string][] = []
  for (const [p, err] of malExecutes(prog)) {
    const e = executer(p, ou)
    if (!memePoint([e.x, e.y], fin)) table.push([[e.x, e.y], err])
  }
  return (rep: string): Verdict => {
    const r = lireCouple(rep)
    if (r && memePoint(r, fin)) return { ok: true }
    return { ok: false, err: (r && table.find(([p]) => memePoint(p, r))?.[1]) || 'informatique-execution' }
  }
}

// ───────────────────────── Objectif 1 : des instructions simples, dans le bon ordre ─────────────────────────

const robotSequence: Generateur = (niv) => {
  const s = essayer(() => {
    const p = parcours(niv)
    const pose = poser(p.prog, p.dir)
    return pose && !memePoint(pose.depart, pose.fin) ? { ...p, ...pose } : null
  })
  const nom = choix(MOBILES)
  return {
    gen: 'robot-sequence', obj: O(1), kind: 'point',
    consigne: `${nom} part du point D et regarde vers ${NOMS_DIR[s.dir]} (flèche). Il exécute ce programme, où 1 pas vaut 1 carreau : ${enLigne(s.prog)}. Clique sur le point où il s'arrête.`,
    figure: quadrillage(s.depart, s.dir),
    attendu: ecart(s.depart, s.fin),
    solution: `${s.fin[0]};${s.fin[1]}`,
    verifier: verifierPoint(s.prog, s.ou, s.fin),
    explication: `On exécute une instruction à la fois, dans l'ordre : ${trajet(s.prog, s.ou, true)}. Il s'arrête ${lieu(s.depart, s.fin)}.`,
    indice: 'Tourner ne fait pas avancer : le robot pivote sur place. Note vers où il regarde après chaque virage.',
  }
}

const ordreInstructions: Generateur = (niv) => {
  const s = essayer(() => {
    // Trois instructions au niveau 1, cinq ensuite ; au niveau 3, le rover ne regarde plus vers la droite au départ.
    const p = niv >= 3 ? { prog: parcours(2).prog, dir: choix([90, 180, 270]) } : { prog: parcours(niv).prog, dir: 0 }
    const pose = poser(p.prog, p.dir)
    if (!pose || memePoint(pose.depart, pose.fin)) return null
    const bon = enLigne(p.prog)
    // Les mauvais ordres : des mélanges des mêmes instructions qui, d'après l'interpréteur, mènent ailleurs (chacun à un endroit différent).
    const faux = new Map<string, Pt>()
    for (let k = 0; k < 120 && faux.size < (niv <= 1 ? 2 : 3); k++) {
      const q = melange(p.prog), txt = enLigne(q)
      if (txt === bon || faux.has(txt)) continue
      const e = executer(q, pose.ou), arrivee: Pt = [e.x, e.y]
      if (!memePoint(arrivee, pose.fin) && ![...faux.values()].some((a) => memePoint(a, arrivee))) faux.set(txt, arrivee)
    }
    return faux.size >= 2 ? { ...p, ...pose, bon, faux } : null
  })
  const [exemple, arrivee] = [...s.faux.entries()][0]
  return {
    gen: 'ordre-instructions', obj: O(1), kind: 'qcm',
    consigne: `Le rover part du point D et regarde vers ${NOMS_DIR[s.dir]} (flèche). Il doit s'arrêter sur la balise A. On a les bonnes instructions, mais dans quel ordre faut-il les placer ? (1 pas vaut 1 carreau.)`,
    figure: quadrillage(s.depart, s.dir, [{ t: 'point', p: s.fin, nom: 'A', couleur: 'orange', croix: true }]),
    choix: melange([s.bon, ...s.faux.keys()]),
    attendu: s.bon,
    verifier: qcm(s.bon, 'informatique-ordre'),
    explication: `Dans le bon ordre : ${trajet(s.prog, s.ou, true)}. Le rover arrive bien en A. Avec « ${exemple} », il s'arrêterait ${lieu(s.depart, arrivee)} : les mêmes instructions dans un autre ordre ne donnent pas le même résultat.`,
    indice: 'Exécute chaque proposition avec ton doigt sur le quadrillage, une instruction à la fois.',
  }
}

const instructionManquante: Generateur = (niv) => {
  const s = essayer(() => {
    const p = parcours(niv)
    const pose = poser(p.prog, p.dir)
    if (!pose || memePoint(pose.depart, pose.fin)) return null
    const trou = niv <= 1 ? 1 : alea(0, p.prog.length - 1)
    const bonne = p.prog[trou]
    const candidats: Instr[] =
      bonne.t === 'avancer' ? [bonne, avancer(bonne.n + 1), avancer(bonne.n > 1 ? bonne.n - 1 : bonne.n + 2), virage()]
      : niv <= 1 ? [gauche(), droite(), avancer(1)]
      : [gauche(), droite(), avancer(1), avancer(2)]
    const avec = (c: Instr) => p.prog.map((i, k) => (k === trou ? c : i))
    const arrivent = candidats.filter((c) => { const e = executer(avec(c), pose.ou); return memePoint([e.x, e.y], pose.fin) })
    return arrivent.length === 1 ? { ...p, ...pose, trou, bonne, candidats } : null
  })
  const texte = s.prog.map((i, k) => (k === s.trou ? '?' : court(i))).join(' → ')
  const miroir = s.bonne.t === 'gauche' ? court(droite()) : s.bonne.t === 'droite' ? court(gauche()) : ''
  return {
    gen: 'instruction-manquante', obj: O(1), kind: 'qcm',
    consigne: `Le rover part du point D, regarde vers ${NOMS_DIR[s.dir]} (flèche) et doit s'arrêter sur la balise A. Une instruction de son programme a été effacée : ${texte}. Quelle instruction faut-il mettre à la place du « ? » ? (1 pas vaut 1 carreau.)`,
    figure: quadrillage(s.depart, s.dir, [{ t: 'point', p: s.fin, nom: 'A', couleur: 'orange', croix: true }]),
    choix: melange(s.candidats.map(court)),
    attendu: court(s.bonne),
    verifier: qcm(court(s.bonne), 'informatique-execution', miroir ? { [miroir]: 'informatique-gauche-droite' } : undefined),
    explication: `Avec « ${court(s.bonne)} », le programme donne : ${trajet(s.prog, s.ou, true)}. Le rover arrive bien en A, ${ecart(s.depart, s.fin)}.`,
    indice: 'Exécute le début du programme, puis regarde ce qu\'il reste à faire pour rejoindre A.',
  }
}

// ───────────────────────── Objectif 2 : les entrées et les sorties ─────────────────────────

interface Situation { intro: string; q: string; entree: string; sortie: string; k: number[]; c: number[]; unite: string; uniteEntree: string; max: number }
const SITUATIONS: Situation[] = [
  { intro: 'Un club de foot utilise ce programme pour vendre ses billets.', q: 'Combien de billets veux-tu ?', entree: 'le nombre de billets', sortie: 'le prix à payer', k: [8, 12, 15, 20], c: [2, 3, 5], unite: '€', uniteEntree: 'billets', max: 9 },
  { intro: 'Dans un jeu vidéo, ce programme calcule le score à la fin d\'un niveau.', q: 'Combien d\'ennemis as-tu vaincus ?', entree: 'le nombre d\'ennemis vaincus', sortie: 'le score', k: [20, 30, 50], c: [10, 25, 40], unite: 'points', uniteEntree: 'ennemis', max: 9 },
  { intro: 'Un loueur de vélos utilise ce programme pour calculer ses prix.', q: 'Combien d\'heures de location ?', entree: 'le nombre d\'heures de location', sortie: 'le prix à payer', k: [3, 4, 6], c: [2, 5, 10], unite: '€', uniteEntree: 'heures', max: 8 },
  { intro: 'Un chef viking utilise ce programme pour compter ses troupes.', q: 'Combien de drakkars dans la flotte ?', entree: 'le nombre de drakkars', sortie: 'le nombre de guerriers', k: [30, 40, 60], c: [5, 12, 20], unite: 'guerriers', uniteEntree: 'drakkars', max: 9 },
  { intro: 'Pour la fête de l\'Académie, ce programme calcule le nombre de crêpes à préparer.', q: 'Combien d\'invités ?', entree: 'le nombre d\'invités', sortie: 'le nombre de crêpes à préparer', k: [3, 4, 5], c: [6, 8, 10], unite: 'crêpes', uniteEntree: 'invités', max: 15 },
  { intro: 'À la piscine, ce programme calcule la distance nagée pendant l\'entraînement.', q: 'Combien de longueurs de bassin ?', entree: 'le nombre de longueurs de bassin', sortie: 'la distance nagée, en mètres', k: [25, 50], c: [100, 150, 200], unite: 'm', uniteEntree: 'longueurs', max: 12 },
]

const entreeSortie: Generateur = (niv) => {
  const s = choix(SITUATIONS)
  const k = choix(s.k), c = choix(s.c)
  const simple = niv <= 1 || pile()
  const calcul: Expr = simple ? op('réponse', '*', k) : op(op('réponse', '*', k), '+', c)
  const prog = [demander(s.q), dire(calcul)]
  const figure = figureBlocs(prog)
  const sortiePour = (x: number) => dernierDit(executer(prog, { entrees: [x] }))

  if (niv <= 1) {
    const surEntree = pile()
    if (pile()) {
      const constante = `le nombre ${k}`
      const bonne = surEntree ? s.entree : s.sortie
      return {
        gen: 'entree-sortie', obj: O(2), kind: 'qcm',
        consigne: `${s.intro} Quelle est ${surEntree ? 'l\'entrée' : 'la sortie'} de ce programme ?`,
        figure,
        choix: melange([s.entree, s.sortie, constante]),
        attendu: bonne,
        verifier: qcm(bonne, 'informatique-entree-sortie'),
        explication: surEntree
          ? `L'entrée, c'est ce que l'utilisateur fournit au programme : il tape ${s.entree} quand le bloc « demander » pose la question. Le nombre ${k}, lui, est écrit dans le programme : ce n'est pas une entrée.`
          : `La sortie, c'est ce que le programme produit : le bloc « dire » affiche ${ecrire(calcul)}, c'est-à-dire ${s.sortie} (le signe * veut dire « multiplié par »).`,
      }
    }
    const blocs = [DRAPEAU, ...prog.map(texteInstr)]
    const bonne = blocs[surEntree ? 1 : 2]
    return {
      gen: 'entree-sortie', obj: O(2), kind: 'qcm',
      consigne: `${s.intro} Quel bloc ${surEntree ? 'reçoit l\'entrée' : 'produit la sortie'} du programme ?`,
      figure,
      choix: blocs,
      attendu: bonne,
      verifier: qcm(bonne, 'informatique-entree-sortie'),
      explication: surEntree
        ? `Le bloc « demander … et attendre » pose la question et attend que l'utilisateur tape ${s.entree} : c'est l'entrée. Le nombre tapé est rangé dans « réponse ».`
        : `Le bloc « dire » affiche le résultat, ${s.sortie} : c'est la sortie du programme.`,
    }
  }

  const entree = alea(2, s.max)
  const sortie = sortiePour(entree)
  const calculFait = etapes(substituer(calcul, { réponse: entree }))
  if (niv === 2)
    return {
      gen: 'entree-sortie', obj: O(2), kind: 'nombre', unite: s.unite,
      consigne: `${s.intro} L'utilisateur tape ${entree}. Quelle est la sortie du programme ?`,
      figure,
      attendu: `${fmt(sortie)} ${s.unite}`,
      verifier: numerique(sortie, (r) => (egal(r, entree) ? 'informatique-entree-sortie' : 'calcul')),
      explication: `L'entrée est ${entree} : le bloc « demander » la range dans « réponse ». Le bloc « dire » affiche ${calculFait}. La sortie est donc ${fmt(sortie)} (${s.sortie}).`,
      indice: 'Remplace « réponse » par le nombre tapé, puis calcule ce que le lutin dit. Le signe * veut dire « multiplié par ».',
    }
  // Niveau 3 : on connaît la sortie, on cherche l'entrée. L'interpréteur essaie toutes les entrées possibles.
  const possibles = Array.from({ length: 200 }, (_, x) => x + 1).filter((x) => egal(sortiePour(x), sortie))
  if (possibles.length !== 1 || possibles[0] !== entree) throw new Error('entrée introuvable')
  return {
    gen: 'entree-sortie', obj: O(2), kind: 'nombre', unite: s.uniteEntree,
    consigne: `${s.intro} Le lutin a affiché ${fmt(sortie)}. Quel nombre l'utilisateur avait-il tapé ?`,
    figure,
    attendu: `${entree} ${s.uniteEntree}`,
    verifier: numerique(entree, (r) => (egal(r, sortie) ? 'informatique-entree-sortie' : 'calcul')),
    explication: `${fmt(sortie)} est la sortie ; on cherche l'entrée. On remonte le calcul : ${simple ? `${fmt(sortie)} ÷ ${k} = ${entree}` : `${fmt(sortie)} − ${c} = ${fmt(sortie - c)}, puis ${fmt(sortie - c)} ÷ ${k} = ${entree}`}. Vérification avec ${entree} : ${calculFait}.`,
    indice: 'Le nombre affiché est la sortie. Défais les calculs du programme, en commençant par le dernier.',
  }
}

// ───────────────────────── Objectif 3 : d'une formule à une expression informatique ─────────────────────────

/** Vérifie une expression tapée : même valeur que l'arbre attendu, et toutes les opérations écrites avec * et /. */
function verifierExpression(arbre: Expr, v: string) {
  const essais = [2, 3, 5, 7, 11]
  const meme = (f: (x: number) => number, g: (x: number) => number) => essais.every((x) => Math.abs(f(x) - g(x)) < 1e-6)
  const juste = (x: number) => evaluer(arbre, { [v]: x })
  const sansParentheses = analyser(ecrire(arbre).replace(/[()]/g, ''), v)
  return (rep: string): Verdict => {
    const a = analyser(rep, v)
    if (!a) return { ok: false, err: 'informatique-traduction' }
    if (!meme(a.f, juste)) return { ok: false, err: sansParentheses && meme(a.f, sansParentheses.f) ? 'informatique-parentheses' : 'informatique-traduction' }
    const net = rep.toLowerCase().replace(/\s+/g, '')
    const sousEntendue = /[×·÷:²³]/.test(net) || /\d[a-z(]/.test(net) || /[a-z)][a-z(\d]/.test(net)
    return sousEntendue ? { ok: false, err: 'informatique-etoile' } : { ok: true }
  }
}

function gabaritFormule(niv: number, v: string): { arbre: Expr; pourquoi: string } {
  const a = alea(2, 9), b = alea(1, 9), c = alea(2, 6)
  const mult = `Entre ${a} et ${v}, la multiplication est sous-entendue : l'ordinateur a besoin du signe *.`
  const fraction = 'Le trait de fraction devient le signe /.'
  const numerateur = 'Le trait de fraction regroupe tout le numérateur : sur une seule ligne, il faut des parenthèses, sinon l\'ordinateur ne diviserait que le dernier nombre.'
  if (niv <= 1)
    return choix([
      { arbre: op(op(a, '*', v), '+', b), pourquoi: mult },
      { arbre: op(op(a, '*', v), '-', b), pourquoi: mult },
      { arbre: op(op(v, '/', a), '+', b), pourquoi: fraction },
      { arbre: op(b + 10, '-', op(a, '*', v)), pourquoi: mult },
    ])
  if (niv === 2)
    return choix([
      { arbre: op(a, '*', op(v, '+', b)), pourquoi: `On garde les parenthèses, et on écrit le signe * entre ${a} et la parenthèse.` },
      { arbre: op(a, '*', op(v, '-', b)), pourquoi: `On garde les parenthèses, et on écrit le signe * entre ${a} et la parenthèse.` },
      { arbre: op(op(v, '+', b), '/', c), pourquoi: numerateur },
      { arbre: op(op(v, '-', b), '/', c), pourquoi: numerateur },
      { arbre: op(op(v, '*', v), '+', b), pourquoi: `${v}² veut dire ${v} multiplié par ${v} : on écrit ${v} * ${v}.` },
      { arbre: op(a + 10, '/', op(v, '+', b)), pourquoi: 'Le trait de fraction regroupe tout le dénominateur : sur une seule ligne, il faut des parenthèses.' },
    ])
  return choix([
    { arbre: op(op(op(a, '*', v), '+', b), '/', c), pourquoi: `${numerateur} Et ${a}${v} s'écrit ${a} * ${v}.` },
    { arbre: op(op(v, '+', a), '/', op(v, '+', b === a ? a + 1 : b)), pourquoi: 'Le trait de fraction regroupe le numérateur d\'un côté, le dénominateur de l\'autre : il faut deux paires de parenthèses.' },
    { arbre: op(op(a, '*', op(v, '*', v)), '+', b), pourquoi: `${a}${v}² veut dire ${a} multiplié par ${v} multiplié par ${v}.` },
    { arbre: op(op(a, '*', op(v, '+', b)), '-', c), pourquoi: `On garde les parenthèses, et on écrit le signe * entre ${a} et la parenthèse.` },
    { arbre: op(op(a, '*', op(v, '-', b)), '/', c), pourquoi: `Le numérateur est un produit : on écrit le signe * entre ${a} et la parenthèse, puis on divise le tout par ${c}.` },
  ])
}

const formuleVersExpression: Generateur = (niv) => {
  const v = choix(['x', 'n', 'y'])
  const { arbre, pourquoi } = gabaritFormule(niv, v)
  const attendu = ecrire(arbre)
  return {
    gen: 'formule-vers-expression', obj: O(3), kind: 'texte',
    consigne: 'Écris cette formule sous la forme d\'une expression informatique, comme on la tape au clavier pour un ordinateur.',
    calcul: formule(arbre),
    touches: [v, '*', '/', '(', ')', '+', '−'],
    aide: 'avec * et /',
    attendu,
    verifier: verifierExpression(arbre, v),
    explication: `${pourquoi} On écrit : ${attendu}.`,
    indice: 'Sur une seule ligne, pas de multiplication sous-entendue ni de trait de fraction : il faut des *, des / et parfois des parenthèses.',
  }
}

function gabaritExpression(niv: number): { arbre: Expr; faux: Expr[]; pourquoi: string } {
  const n = 'n'
  const [a, b, c] = melange([2, 3, 4, 5, 6, 7])
  if (niv <= 1)
    return choix([
      { arbre: op(op(a, '*', n), '+', b), faux: [op(a, '*', op(n, '+', b)), op(op(a, '+', n), '+', b)], pourquoi: `Le signe * est la multiplication : ${a} * n, c'est ${a}n. Sans parenthèses, on ne multiplie que n par ${a}, puis on ajoute ${b}.` },
      { arbre: op(op(n, '/', a), '+', b), faux: [op(n, '/', op(b, '+', a)), op(op(n, '+', b), '/', a)], pourquoi: `Le signe / est la division, donc le trait de fraction. Sans parenthèses, seul n est divisé par ${a} ; on ajoute ${b} ensuite.` },
      { arbre: op(b, '+', op(a, '*', n)), faux: [op(op(b, '+', a), '*', n), op(op(b, '+', a), '+', n)], pourquoi: `La multiplication ${a} * n est calculée avant l'addition, même si elle est écrite après.` },
    ])
  if (niv === 2)
    return choix([
      { arbre: op(op(n, '+', a), '/', c), faux: [op(op(a, '/', c), '+', n), op(op(n, '/', c), '+', a)], pourquoi: `Les parenthèses regroupent n + ${a} : c'est tout le numérateur. Sans elles, seul ${a} serait divisé par ${c}.` },
      { arbre: op(a, '*', op(n, '-', b)), faux: [op(op(a, '*', n), '-', b), op(op(a, '+', n), '-', b)], pourquoi: `Le signe * multiplie ${a} par toute la parenthèse : en mathématiques, on n'écrit pas ce signe devant une parenthèse.` },
      { arbre: op(op(n, '*', n), '+', a), faux: [op(op(2, '*', n), '+', a), op(n, '*', op(n, '+', a))], pourquoi: 'n * n, c\'est n multiplié par lui-même : n². Ce n\'est pas 2n, qui vaut n + n.' },
      { arbre: op(a + 6, '/', op(n, '+', b)), faux: [op(b, '+', op(a + 6, '/', n)), op(op(n, '+', b), '/', a + 6)], pourquoi: `Les parenthèses regroupent n + ${b} : c'est tout le dénominateur. Ce qui est écrit avant le signe / va au numérateur.` },
    ])
  return choix([
    { arbre: op(op(op(a, '*', n), '+', b), '/', c), faux: [op(op(b, '/', c), '+', op(a, '*', n)), op(a, '*', op(op(n, '+', b), '/', c)), op(op(op(a, '*', n), '/', c), '+', b)], pourquoi: `Les parenthèses regroupent ${a} * n + ${b} : tout cela est le numérateur, divisé par ${c}.` },
    { arbre: op(op(n, '+', a), '/', op(n, '+', b + 6)), faux: [op(op(op(a, '/', n), '+', n), '+', b + 6), op(b + 6, '+', op(op(n, '+', a), '/', n)), op(op(a, '/', op(n, '+', b + 6)), '+', n)], pourquoi: 'Les premières parenthèses forment le numérateur, les secondes le dénominateur.' },
    { arbre: op(op(a, '*', op(n, '*', n)), '-', b), faux: [op(op(2 * a, '*', n), '-', b), op(a, '*', op(op(n, '*', n), '-', b))], pourquoi: `n * n, c'est n². On le multiplie par ${a}, puis on soustrait ${b} : sans parenthèses, les multiplications passent d'abord.` },
    { arbre: op(op(a, '+', n), '*', op(n, '+', b)), faux: [op(op(a, '+', op(n, '*', n)), '+', b), op(a, '+', op(n, '*', op(n, '+', b)))], pourquoi: 'Le signe * multiplie les deux parenthèses entre elles : aucune ne peut disparaître.' },
  ])
}

const expressionVersFormule: Generateur = (niv) => {
  const g = essayer(() => {
    const t = gabaritExpression(niv)
    const essais = [7, 11, 13]
    const differe = (f: Expr) => essais.some((x) => Math.abs(evaluer(f, { n: x }) - evaluer(t.arbre, { n: x })) > 1e-6)
    const bonne = formule(t.arbre)
    const fausses = distinctesAPlat(bonne, t.faux.filter(differe).map(formule))
    return fausses.length >= 2 ? { ...t, bonne, fausses } : null
  })
  return {
    gen: 'expression-vers-formule', obj: O(3), kind: 'qcm',
    consigne: 'Voici une expression informatique. Quelle formule de mathématiques représente-t-elle ?',
    calcul: ecrire(g.arbre),
    choix: melange([g.bonne, ...g.fausses]),
    attendu: g.bonne,
    verifier: qcm(g.bonne, 'informatique-priorite'),
    explication: `${g.pourquoi} La formule est ${g.bonne}.`,
    indice: 'L\'ordinateur calcule d\'abord les parenthèses, puis les * et les /, et enfin les + et les −.',
  }
}

// ───────────────────────── Objectif 5 : prévoir la valeur d'une expression ─────────────────────────

function gabaritValeur(niv: number): { e: Expr; vars: Vars } {
  const a = alea(2, 9), b = alea(2, 9), c = alea(2, 6)
  if (niv <= 1)
    return {
      vars: {},
      e: choix([op(a, '+', op(b, '*', c)), op(op(a, '*', b), '+', c), op(op(a, '+', b), '*', c), op(op(a, '*', b), '-', c), op(a * c + b, '-', op(a, '*', c)), op(a, '+', op(b * c, '/', c)), op(op(a * c, '/', c), '+', b), op(op(a + b, '-', 1), '*', c)]),
    }
  if (niv === 2) {
    const n = alea(2, 9)
    return {
      vars: { n },
      e: choix([op(op(a, '*', 'n'), '+', b), op(op('n', '+', a), '*', c), op(op('n', '*', 'n'), '-', c), op(op('n', '+', a), '/', c), op(a * 10, '-', op(c, '*', 'n')), op('n', '+', op('n', '*', c)), op(a, '*', op('n', '-', 1)), op(op('n', '*', 'n'), '+', 'n')]),
    }
  }
  const x = alea(2, 6), y = alea(7, 12)
  return {
    vars: { x, y },
    e: choix([
      op(op('x', '+', 'y'), '*', op('y', '-', 'x')), op(op('x', '*', 'y'), '-', op('x', '+', 'y')), op(op('y', '-', op('x', '*', 2)), '+', a),
      op(op(op('y', '-', 'x'), '*', c), '+', op('x', '*', a)), op(op('x', '+', 'y'), '/', op('y', '-', 'x')), op(a, '*', op('y', '-', op('x', '+', 1))),
      op(op('y', '*', 'y'), '-', op('x', '*', 'x')), op(op('x', '*', op('y', '+', a)), '-', 'y'),
    ]),
  }
}

/** La valeur que l'on trouve en calculant de gauche à droite, sans tenir compte des priorités ni des parenthèses. */
function gaucheADroite(e: Expr): number {
  const jetons = ecrire(e).replace(/[()]/g, '').split(' ')
  let v = Number(jetons[0])
  for (let k = 1; k + 1 < jetons.length; k += 2) {
    const d = Number(jetons[k + 1])
    v = jetons[k] === '+' ? v + d : jetons[k] === '−' ? v - d : jetons[k] === '*' ? v * d : v / d
  }
  return arrondi(v)
}

/** La valeur que l'on trouve en oubliant les parenthèses (mais en respectant la priorité de * et de /). */
const sansParentheses = (e: Expr): number => analyser(ecrire(e).replace(/[()]/g, ''))?.f(0) ?? NaN

const valeurExpression: Generateur = (niv) => {
  const { e, vars } = essayer(() => {
    const g = gabaritValeur(niv)
    return calculSimple(g.e, g.vars) ? g : null
  })
  const noms = Object.keys(vars)
  const valeur = evaluer(e, vars)
  const avecValeurs = substituer(e, vars)
  const contexte = noms.length === 0 ? '' : noms.length === 1 ? `La variable ${noms[0]} vaut ${vars[noms[0]]}. ` : `La variable ${noms[0]} vaut ${vars[noms[0]]} et la variable ${noms[1]} vaut ${vars[noms[1]]}. `
  const aParentheses = ecrire(e).includes('(')
  return {
    gen: 'valeur-expression', obj: O(5), kind: 'nombre',
    consigne: `${contexte}Prévois la valeur de cette expression informatique, sans l'exécuter.`,
    calcul: ecrire(e),
    attendu: fmt(valeur),
    verifier: numerique(valeur, (r) => (egal(r, gaucheADroite(avecValeurs)) || egal(r, sansParentheses(avecValeurs)) ? 'informatique-priorite' : 'calcul')),
    explication: `${noms.length ? `${ecrire(e)} = ` : ''}${etapes(avecValeurs)}. ${aParentheses ? 'L\'ordinateur calcule d\'abord les parenthèses, puis les * et les /, et enfin les + et les −.' : 'L\'ordinateur calcule les * et les / avant les + et les −, même s\'ils sont écrits après.'}`,
    indice: noms.length ? 'Remplace d\'abord chaque variable par sa valeur, puis respecte l\'ordre des opérations.' : 'Quelle opération l\'ordinateur fait-il en premier ? Regarde s\'il y a des parenthèses, des * ou des /.',
  }
}

// ───────────────────────── Objectif 4 : calculer avec une suite d'instructions ─────────────────────────

const NOMS_VARIABLES = ['n', 'x', 'score', 'total', 'énergie']

/** Vrai si, tout au long de l'exécution, les variables restent des entiers positifs pas trop grands. */
function executionSimple(prog: Instr[], depart: Depart = {}, max = 300): boolean {
  return pasAPas(prog, depart).every((p) => Object.values(p.apres.vars).every((v) => Number.isInteger(v) && v >= 0 && v <= max))
}

function programmeDeCalcul(niv: number): { prog: Instr[]; entree?: number } {
  const v = choix(NOMS_VARIABLES)
  const plus = (k: number) => ajouter(k, v), fois = (k: number) => mettre(v, op(v, '*', k)), moins = (k: number) => mettre(v, op(v, '-', k)), divise = (k: number) => mettre(v, op(v, '/', k))
  if (niv <= 1) return { prog: [mettre(v, alea(3, 12)), choix([plus(alea(2, 9)), fois(alea(2, 5)), moins(alea(1, 3)), mettre(v, op(v, '+', alea(2, 9)))]), dire(v)] }
  if (niv === 2)
    return choix([
      () => ({ prog: [mettre(v, alea(2, 9)), plus(alea(2, 8)), fois(alea(2, 4)), moins(alea(1, 9)), dire(v)] }),
      () => ({ prog: [mettre(v, alea(2, 9)), fois(alea(2, 5)), plus(alea(1, 9)), divise(choix([2, 3, 5])), dire(v)] }),
      // un deuxième « mettre » efface tout ce qui précède
      () => ({ prog: [mettre(v, alea(2, 9)), plus(alea(2, 9)), mettre(v, alea(10, 20)), plus(alea(2, 9)), dire(v)] }),
      () => ({ prog: [mettre('prix', alea(3, 12)), mettre('nombre', alea(2, 6)), mettre('total', op('prix', '*', 'nombre')), ajouter(alea(2, 9), 'total'), dire('total')] }),
      () => ({ prog: [mettre('longueur', alea(6, 12)), mettre('largeur', alea(2, 5)), mettre('périmètre', op('longueur', '+', 'largeur')), mettre('périmètre', op('périmètre', '*', 2)), dire('périmètre')] }),
    ])()
  const tete = [demander('Choisis un nombre'), mettre(v, 'réponse')]
  return choix([
    () => ({ entree: alea(2, 9), prog: [...tete, plus(alea(2, 9)), fois(alea(2, 5)), moins(alea(1, 9)), dire(v)] }),
    () => ({ entree: alea(2, 9), prog: [...tete, mettre(v, op(v, '*', v)), plus(alea(1, 9)), dire(v)] }),
    () => ({ entree: alea(2, 9), prog: [...tete, plus(alea(2, 6)), fois(alea(2, 4)), mettre(v, op(v, '-', 'réponse')), dire(v)] }),
    () => ({ entree: alea(2, 9), prog: [...tete, fois(alea(2, 5)), plus(alea(2, 9)), mettre(v, op(v, '+', 'réponse')), dire(v)] }),
  ])()
}

const queDitLeLutin: Generateur = (niv) => {
  const { prog, entree } = essayer(() => {
    const p = programmeDeCalcul(niv)
    return executionSimple(p.prog, { entrees: p.entree === undefined ? [] : [p.entree] }) ? p : null
  })
  const depart: Depart = { entrees: entree === undefined ? [] : [entree] }
  const valeur = dernierDit(executer(prog, depart))
  const variables = new Set(prog.flatMap((i) => (i.t === 'mettre' || i.t === 'ajouter' ? [i.v] : [])))
  return {
    gen: 'que-dit-le-lutin', obj: O(4), kind: 'nombre',
    consigne: `${entree === undefined ? '' : `L'utilisateur tape ${entree}. `}Que dit le lutin à la fin de ce programme ?`,
    figure: figureBlocs(prog),
    attendu: fmt(valeur),
    verifier: numerique(valeur, piegeNombre(prog, depart, dernierDit)),
    explication: `On suit ${variables.size > 1 ? 'les variables' : 'la variable'} bloc après bloc : ${suiviVariables(prog, depart)}. Le lutin dit ${fmt(valeur)}.`,
    indice: 'Fais un petit tableau : écris la valeur de la variable après chaque bloc.',
  }
}

const programmeFormule: Generateur = (niv) => {
  const r = 'résultat'
  type Pas1 = { o: Op; k: number }
  const g = essayer(() => {
    const [a, c] = melange([2, 3, 4, 5, 6]), b = choix([7, 8, 9, 10, 12])
    const etapesPossibles: Pas1[][] =
      niv <= 1 ? [[{ o: '+', k: b }, { o: '*', k: a }], [{ o: '*', k: a }, { o: '+', k: b }]]
      : niv === 2 ? [[{ o: '-', k: b }, { o: '*', k: a }], [{ o: '*', k: a }, { o: '-', k: b }], [{ o: '+', k: b }, { o: '/', k: a }], [{ o: '/', k: a }, { o: '+', k: b }]]
      : [[{ o: '*', k: a }, { o: '+', k: b }, { o: '*', k: c }], [{ o: '+', k: b }, { o: '*', k: a }, { o: '-', k: c }], [{ o: '*', k: a }, { o: '+', k: b }, { o: '/', k: c }], [{ o: '-', k: b }, { o: '*', k: a }, { o: '+', k: c }]]
    const suite = choix(etapesPossibles)
    const instruction = (p: Pas1): Instr => (p.o === '+' ? ajouter(p.k, r) : mettre(r, op(r, p.o, p.k)))
    const prog = [demander('Quel est ton nombre ?'), mettre(r, 'réponse'), ...suite.map(instruction), dire(r)]
    // La formule : on applique chaque étape à l'expression déjà obtenue (le nombre en premier dans un produit, pour écrire 3x).
    const appliquer = (arbre: Expr, p: Pas1): Expr => (p.o === '*' ? op(p.k, '*', arbre) : op(arbre, p.o, p.k))
    const partiels = suite.reduce<Expr[]>((l, p) => [...l, appliquer(l[l.length - 1], p)], ['x'])
    const arbre = partiels[partiels.length - 1]
    // L'interpréteur fait foi : la formule doit donner, pour plusieurs entrées, exactement ce que dit le lutin.
    const essais = [2, 5, 9, 11]
    const sorties = essais.map((x) => dernierDit(executer(prog, { entrees: [x] })))
    const colle = (f: Expr) => essais.every((x, k) => Math.abs(evaluer(f, { x }) - sorties[k]) < 1e-6)
    if (!colle(arbre)) throw new Error('la formule ne correspond pas au programme')
    // Les fausses formules : les mêmes étapes dans un autre ordre, la deuxième opération appliquée au seul dernier nombre, * lu comme +.
    const autresOrdres = suite.length === 2 ? [[suite[1], suite[0]]] : [[suite[1], suite[0], suite[2]], [suite[0], suite[2], suite[1]], [suite[2], suite[1], suite[0]]]
    const [p1, p2] = suite
    const paquet: Expr = p2.o === '+' ? op(p2.k, '+', p1.k) : op(p1.k, p2.o, p2.k)
    const groupe: Expr[] = suite.length === 2 && p1.k !== p2.k && !(p2.o === '-' && p1.k < p2.k) ? [p1.o === '+' ? op(paquet, '+', 'x') : op('x', p1.o, paquet)] : []
    const sansFois = suite.reduce<Expr>((t, p) => op(t, p.o === '*' ? '+' : p.o, p.k), 'x')
    const candidats = [...autresOrdres.map((s) => s.reduce(appliquer, 'x' as Expr)), ...groupe, sansFois]
    const bonne = formule(arbre)
    const fausses = distinctesAPlat(bonne, candidats.filter((f) => !colle(f)).map(formule)).slice(0, 3)
    return fausses.length >= 2 ? { prog, partiels, bonne, fausses, suite } : null
  })
  const parentheses = g.bonne.includes('(') || g.bonne.includes('‹')
  return {
    gen: 'programme-formule', obj: O(4), kind: 'qcm',
    consigne: 'On appelle x le nombre tapé par l\'utilisateur. Quelle formule ce programme calcule-t-il ?',
    figure: figureBlocs(g.prog),
    choix: melange([g.bonne, ...g.fausses]),
    attendu: g.bonne,
    verifier: qcm(g.bonne, 'informatique-ordre'),
    explication: `On suit la variable résultat : elle vaut d'abord x, puis ${g.partiels.slice(1).map(formule).join(', puis ')}. ${parentheses ? 'Chaque instruction agit sur tout ce qui a déjà été calculé : c\'est l\'ordre des instructions qui décide de la formule.' : 'L\'ordre des instructions décide de la formule : dans l\'autre ordre, le résultat serait différent.'}`,
    indice: 'Écris ce que vaut la variable après chaque bloc : x, puis…',
  }
}

// ───────────────────────── Objectif 7 : la boucle « répéter n fois » ─────────────────────────

const boucleValeur: Generateur = (niv) => {
  const prog = essayer(() => {
    const v = choix(NOMS_VARIABLES)
    const k = alea(3, 5)
    const p: Instr[] =
      niv <= 1 ? [mettre(v, alea(0, 10)), repeter(alea(2, 5), [ajouter(alea(2, 6), v)]), dire(v)]
      : niv === 2 ? choix([
          () => [mettre(v, alea(1, 3)), repeter(alea(3, 4), [mettre(v, op(v, '*', 2))]), dire(v)],
          () => [mettre(v, alea(40, 60)), repeter(k, [mettre(v, op(v, '-', alea(3, 8)))]), dire(v)],
          () => [mettre(v, alea(1, 9)), repeter(k, [ajouter(alea(2, 6), v)]), ajouter(alea(2, 9), v), dire(v)],
          () => [mettre(v, alea(1, 9)), repeter(alea(2, 3), [ajouter(alea(2, 5), v)]), mettre(v, op(v, '*', 2)), dire(v)],
        ])()
      : choix([
          () => [mettre(v, alea(1, 4)), repeter(alea(2, 3), [mettre(v, op(v, '*', 2)), ajouter(alea(1, 3), v)]), dire(v)],
          () => [mettre(v, alea(1, 4)), repeter(alea(2, 3), [ajouter(alea(1, 4), v), mettre(v, op(v, '*', 2))]), dire(v)],
          () => [mettre('total', 0), mettre('pas', alea(1, 3)), repeter(alea(3, 4), [ajouter('pas', 'total'), ajouter(alea(1, 2), 'pas')]), dire('total')],
          () => [mettre('vies', alea(3, 5)), mettre('score', 0), repeter(alea(2, 3), [ajouter(op('vies', '*', 10), 'score'), mettre('vies', op('vies', '-', 1))]), dire('score')],
        ])()
    return executionSimple(p) ? p : null
  })
  const valeur = dernierDit(executer(prog))
  const boucle = prog.find((i) => i.t === 'repeter') as Extract<Instr, { t: 'repeter' }>
  return {
    gen: 'boucle-valeur', obj: O(7), kind: 'nombre',
    consigne: 'Que dit le lutin à la fin de ce programme ?',
    figure: figureBlocs(prog),
    attendu: fmt(valeur),
    verifier: numerique(valeur, piegeNombre(prog, {}, dernierDit)),
    explication: `La boucle fait ${boucle.n} tours. On note les valeurs tour par tour : ${suiviVariables(prog)}. Le lutin dit ${fmt(valeur)}.`,
    indice: 'Fais un tableau avec une ligne par tour de boucle, et écris la valeur de chaque variable à la fin du tour.',
  }
}

/** Ce que l'on sait d'un tracé : fermé ou non, nombre de côtés, nom de la figure. */
export interface Trace {
  ferme: boolean
  cotes: number
  longueurs: number[]
  /** carré, rectangle, triangle équilatéral, pentagone régulier, hexagone régulier, octogone régulier, polygone régulier, étoile, ouverte, autre */
  nom: string
  /** Longueur du côté, pour un polygone régulier. */
  cote?: number
}
const POLYGONES: Record<number, string> = { 3: 'triangle équilatéral', 4: 'carré', 5: 'pentagone régulier', 6: 'hexagone régulier', 8: 'octogone régulier' }

/** Reconnaît la figure tracée par le lutin à partir des points par où il est passé. */
export function nommerFigure(chemin: Pt[]): Trace {
  const d = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1])
  const pres = (a: number, b: number) => Math.abs(a - b) < 1e-4
  // On retire les points répétés et on réunit deux segments qui se suivent dans la même direction.
  const s: Pt[] = []
  for (const p of chemin) {
    if (s.length && d(s[s.length - 1], p) < 1e-6) continue
    if (s.length >= 2) {
      const [a, b] = [s[s.length - 2], s[s.length - 1]]
      const croix = (b[0] - a[0]) * (p[1] - b[1]) - (b[1] - a[1]) * (p[0] - b[0]), scalaire = (b[0] - a[0]) * (p[0] - b[0]) + (b[1] - a[1]) * (p[1] - b[1])
      if (Math.abs(croix) < 1e-6 && scalaire > 0) { s[s.length - 1] = p; continue }
    }
    s.push(p)
  }
  const n = s.length - 1
  const longueurs = Array.from({ length: Math.max(n, 0) }, (_, i) => arrondi(d(s[i], s[i + 1]), 4))
  if (n < 3 || d(s[0], s[n]) > 1e-4) return { ferme: false, cotes: Math.max(n, 0), longueurs, nom: 'ouverte' }
  const sommets = s.slice(0, n)
  const cap = sommets.map((p, i) => Math.atan2(s[i + 1][1] - p[1], s[i + 1][0] - p[0]) * 180 / Math.PI)
  const virages = cap.map((c, i) => { const v = (((cap[(i + 1) % n] - c) % 360) + 540) % 360 - 180; return pres(v, -180) ? 180 : v })
  const tour = Math.abs(virages.reduce((t, v) => t + v, 0))
  const distincts = sommets.every((p, i) => sommets.every((q, j) => i === j || d(p, q) > 1e-4))
  const memesCotes = longueurs.every((l) => pres(l, longueurs[0])), memesVirages = virages.every((v) => pres(v, virages[0]))
  const base = { ferme: true, cotes: n, longueurs }
  if (distincts && pres(tour, 360) && memesCotes && memesVirages) return { ...base, nom: POLYGONES[n] ?? 'polygone régulier', cote: longueurs[0] }
  if (distincts && pres(tour, 360) && n === 4 && virages.every((v) => pres(Math.abs(v), 90)) && pres(longueurs[0], longueurs[2]) && pres(longueurs[1], longueurs[3])) return { ...base, nom: 'rectangle' }
  if (distincts && memesCotes && memesVirages) return { ...base, nom: 'étoile' }
  return { ...base, nom: 'autre' }
}

const NOM_AVEC_ARTICLE: Record<string, string> = {
  carré: 'un carré', rectangle: 'un rectangle qui n\'est pas un carré', 'triangle équilatéral': 'un triangle équilatéral', 'hexagone régulier': 'un hexagone régulier',
  'pentagone régulier': 'un pentagone régulier', 'octogone régulier': 'un octogone régulier', ouverte: 'une ligne brisée qui ne se referme pas',
}

/** Un programme qui trace : stylo posé, puis une boucle. */
const polygone = (n: number, cote: number, angle: number, sens: 'gauche' | 'droite' = 'gauche'): Instr[] => [STYLO, repeter(n, [avancer(cote), { t: sens, a: angle }])]
const rectangle = (a: number, b: number, sens: 'gauche' | 'droite' = 'gauche'): Instr[] => [STYLO, repeter(2, [avancer(a), { t: sens, a: 90 }, avancer(b), { t: sens, a: 90 }])]
/** Une longueur en pas : jamais 60, 90 ni 120, pour qu'on ne la confonde pas avec un angle du programme. */
const longueur = () => choix([20, 30, 40, 50, 70, 80, 100, 110, 130, 140, 150])
const sensAuHasard = () => (pile() ? 'gauche' : 'droite') as 'gauche' | 'droite'

/** Explique pourquoi le programme trace cette figure, à partir de ce que l'interpréteur a réellement exécuté. */
function pourquoiCetteFigure(prog: Instr[]): string {
  const e = executer(prog), t = nommerFigure(e.chemin)
  const boucle = prog.find((i) => i.t === 'repeter') as Extract<Instr, { t: 'repeter' }>
  const tourComplet = Math.abs(e.rotation) === 360
  const rotation = `En tout, il tourne de ${fmt(Math.abs(e.rotation))}°`
  if (t.nom === 'carré') return `Le lutin trace ${t.cotes} côtés de ${fmt(t.cote!)} pas et tourne de 90° après chacun : 4 côtés égaux et 4 angles droits, c'est un carré.`
  if (t.nom === 'rectangle') return `À chaque tour de boucle, le lutin trace un côté de ${fmt(t.longueurs[0])} pas puis un côté de ${fmt(t.longueurs[1])} pas, avec un angle droit après chacun. En ${boucle.n} tours : 4 côtés, égaux deux à deux, et 4 angles droits. C'est un rectangle.`
  if (t.nom === 'triangle équilatéral') return `Le lutin trace 3 côtés de ${fmt(t.cote!)} pas. ${rotation} : 3 × 120° = 360°, un tour complet, donc la figure se referme. Trois côtés égaux : c'est un triangle équilatéral (ses angles mesurent 180° − 120° = 60°).`
  if (t.ferme && t.cote) return `Le lutin trace ${t.cotes} côtés de ${fmt(t.cote)} pas. ${rotation} : un tour complet, donc la figure se referme. ${t.cotes} côtés égaux et ${t.cotes} angles égaux : c'est un ${t.nom}.`
  const conseil = !tourComplet && boucle.n >= 3 && 360 % boucle.n === 0 && boucle.corps.length === 2 ? ` Pour refermer une figure à ${boucle.n} côtés, il faudrait tourner de 360 ÷ ${boucle.n} = ${360 / boucle.n}° à chaque virage.` : ''
  return `Le lutin trace ${t.cotes} segment${t.cotes > 1 ? 's' : ''}. ${rotation}${tourComplet ? '' : ', et non de 360°'} : il ne revient pas à son point de départ, la ligne ne se referme pas.${conseil}`
}

const boucleFigure: Generateur = (niv) => {
  const L = longueur(), sens = sensAuHasard()
  const distance = (prog: Instr[]): Question => {
    const e = executer(prog)
    const boucle = prog.find((i) => i.t === 'repeter') as Extract<Instr, { t: 'repeter' }>
    const parTour = executer(boucle.corps).distance
    return {
      gen: 'boucle-figure', obj: O(7), kind: 'nombre', unite: 'pas',
      consigne: 'Combien de pas le lutin parcourt-il en tout pendant ce programme ?',
      figure: figureBlocs(prog),
      attendu: `${fmt(e.distance)} pas`,
      verifier: numerique(e.distance, piegeNombre(prog, {}, (x) => x.distance)),
      explication: `À chaque tour de boucle, le lutin avance de ${fmt(parTour)} pas (tourner ne fait pas avancer). La boucle fait ${boucle.n} tours : ${boucle.n} × ${fmt(parTour)} = ${fmt(e.distance)} pas.`,
      indice: 'Compte d\'abord les pas d\'un seul tour de boucle.',
    }
  }
  const reconnaitre = (prog: Instr[], autres: string[]): Question => {
    const t = nommerFigure(executer(prog).chemin)
    const bonne = NOM_AVEC_ARTICLE[t.nom]
    if (!bonne) throw new Error(`figure sans nom : ${t.nom}`)
    const piegeAngle = t.nom === 'ouverte' ? NOM_AVEC_ARTICLE['triangle équilatéral'] : ''
    return {
      gen: 'boucle-figure', obj: O(7), kind: 'qcm',
      consigne: 'Le stylo du lutin est posé : il trace un trait quand il avance. Quelle figure ce programme trace-t-il ?',
      figure: figureBlocs(prog),
      choix: melange([...new Set([bonne, ...autres.map((a) => NOM_AVEC_ARTICLE[a])])]),
      attendu: bonne,
      verifier: qcm(bonne, 'informatique-figure', piegeAngle ? { [piegeAngle]: 'informatique-angle' } : undefined),
      explication: pourquoiCetteFigure(prog),
      indice: 'Trace la figure à main levée : un côté, un virage, un côté, un virage…',
    }
  }
  /** Un nombre du programme est caché : l'interpréteur essaie toutes les valeurs et garde celles qui tracent la figure voulue. */
  const trou = (construire: (p: number) => Instr[], candidats: number[], cible: string, quoi: string, piege?: number): Question => {
    const bons = candidats.filter((p) => nommerFigure(executer(construire(p)).chemin).nom === cible)
    if (bons.length !== 1) throw new Error('la valeur cachée n\'est pas unique')
    const bon = bons[0], angle = quoi === 'angle'
    return {
      gen: 'boucle-figure', obj: O(7), kind: 'nombre', unite: angle ? 'degrés' : 'fois',
      consigne: `Le lutin doit tracer ${NOM_AVEC_ARTICLE[cible].replace(' qui n\'est pas un carré', '')}. Par quel nombre faut-il remplacer le « ? » ?`,
      figure: figureBlocs(construire(SECRET)),
      attendu: `${bon} ${angle ? 'degrés' : 'fois'}`,
      verifier: numerique(bon, (r) => (piege !== undefined && egal(r, piege) ? 'informatique-angle' : angle ? 'informatique-figure' : 'informatique-boucle-compte')),
      explication: `La bonne valeur est ${bon}. ${pourquoiCetteFigure(construire(bon))}`,
      indice: angle ? 'Pour refermer la figure, le lutin fait un tour complet sur lui-même : 360° en tout.' : 'Combien de fois faut-il exécuter l\'intérieur de la boucle pour tracer tous les côtés ?',
    }
  }
  const angles = Array.from({ length: 179 }, (_, k) => k + 1), tours = Array.from({ length: 12 }, (_, k) => k + 1)
  const a = choix([50, 70, 80, 100, 110, 130]), b = alea(2, 4) * 10
  if (niv <= 1)
    return choix([
      () => reconnaitre(polygone(4, L, 90, sens), ['rectangle', 'triangle équilatéral', 'ouverte']),
      () => reconnaitre(rectangle(a, b, sens), ['carré', 'triangle équilatéral', 'ouverte']),
      () => reconnaitre(polygone(3, L, 120, sens), ['carré', 'rectangle', 'ouverte']),
      () => distance(polygone(4, L, 90, sens)),
    ])()
  if (niv === 2)
    return choix([
      () => reconnaitre(polygone(3, L, 90, sens), ['carré', 'triangle équilatéral', 'rectangle']),
      () => reconnaitre(polygone(6, L, 60, sens), ['carré', 'triangle équilatéral', 'ouverte']),
      () => reconnaitre(polygone(3, L, 120, sens), ['carré', 'hexagone régulier', 'ouverte']),
      () => distance(rectangle(a, b, sens)),
      () => distance(pile() ? polygone(3, L, 120, sens) : polygone(6, L, 60, sens)),
      () => trou((p) => polygone(p, L, 90, sens), tours, 'carré', 'tours'),
    ])()
  return choix([
    () => reconnaitre(polygone(3, L, 60, sens), ['carré', 'triangle équilatéral', 'hexagone régulier']),
    () => trou((p) => polygone(3, L, p, sens), angles, 'triangle équilatéral', 'angle', 60),
    () => trou((p) => polygone(6, L, p, sens), angles, 'hexagone régulier', 'angle', 120),
    () => trou((p) => polygone(p, L, 60, sens), tours, 'hexagone régulier', 'tours'),
    () => trou((p) => [STYLO, repeter(p, [avancer(a), { t: sens, a: 90 }, avancer(b), { t: sens, a: 90 }])], tours, 'rectangle', 'tours'),
    () => trou((p) => polygone(p, L, 120, sens), tours, 'triangle équilatéral', 'tours'),
  ])()
}

const robotBoucle: Generateur = (niv) => {
  const s = essayer(() => {
    const v = virage(), w: Instr = v.t === 'gauche' ? droite() : gauche()
    const p: { prog: Instr[]; dir: number } =
      niv <= 1 ? { prog: [repeter(alea(2, 4), [avancer(alea(1, 2))]), v, avancer(alea(1, 3))], dir: 0 }
      : niv === 2 ? { prog: [repeter(alea(2, 3), [avancer(alea(1, 2)), v, avancer(alea(1, 2)), w])], dir: 0 }
      : choix([
          () => ({ prog: [repeter(3, [avancer(alea(2, 4)), v])], dir: choix([0, 90, 180]) }),
          () => ({ prog: [repeter(alea(2, 3), [avancer(alea(1, 2)), v, avancer(1), w]), w, avancer(alea(1, 3))], dir: choix([0, 90]) }),
          () => ({ prog: [repeter(2, [avancer(alea(2, 4)), v, avancer(alea(1, 3))]), avancer(alea(1, 2))], dir: choix([0, 90, 270]) }),
        ])()
    const pose = poser(p.prog, p.dir)
    return pose && !memePoint(pose.depart, pose.fin) ? { ...p, ...pose } : null
  })
  const boucle = s.prog.find((i) => i.t === 'repeter') as Extract<Instr, { t: 'repeter' }>
  return {
    gen: 'robot-boucle', obj: O(7), kind: 'point',
    consigne: `${choix(MOBILES)} part du point D et regarde vers ${NOMS_DIR[s.dir]} (flèche). Il exécute ce programme, où 1 pas vaut 1 carreau : ${enLigne(s.prog)}. Clique sur le point où il s'arrête.`,
    figure: quadrillage(s.depart, s.dir),
    attendu: ecart(s.depart, s.fin),
    solution: `${s.fin[0]};${s.fin[1]}`,
    verifier: verifierPoint(s.prog, s.ou, s.fin),
    explication: `Tout ce qui est entre crochets est exécuté ${boucle.n} fois de suite. Le trajet : ${trajet(s.prog, s.ou, false)}. Le robot s'arrête ${lieu(s.depart, s.fin)}.`,
    indice: 'Exécute l\'intérieur de la boucle une première fois en entier, puis recommence depuis l\'endroit où le robot est arrivé.',
  }
}

// ───────────────────────── Objectif 6 : analyser un programme, modifier ses paramètres ─────────────────────────

/** Un programme dont un nombre (le paramètre) peut être changé : l'interpréteur cherche la valeur qui donne le résultat voulu. */
function reglage(o: { construire: (p: number) => Instr[]; actuel: number; nouveau: number; candidats: number[]; mesure: (e: Etat) => number; consigne: (avant: number, cible: number) => string; pourquoi: (cible: number) => string; piege?: (r: number) => string | undefined; unite?: string }): Question | null {
  const avant = o.mesure(executer(o.construire(o.actuel))), cible = o.mesure(executer(o.construire(o.nouveau)))
  const bons = o.candidats.filter((p) => egal(o.mesure(executer(o.construire(p))), cible))
  // Le paramètre doit être reconnaissable (seul nombre de cette valeur dans le programme) et la bonne valeur unique.
  const autres = JSON.stringify(o.construire(SECRET)).match(/\d+/g)?.map(Number) ?? []
  if (o.actuel === o.nouveau || egal(avant, cible) || bons.length !== 1 || bons[0] !== o.nouveau || autres.includes(o.actuel)) return null
  return {
    gen: 'modifier-parametre', obj: O(6), kind: 'nombre', unite: o.unite,
    consigne: o.consigne(avant, cible),
    figure: figureBlocs(o.construire(o.actuel)),
    attendu: `${fmt(o.nouveau)}${o.unite ? ` ${o.unite}` : ''}`,
    verifier: numerique(o.nouveau, (r) => o.piege?.(r) ?? 'informatique-parametre'),
    explication: o.pourquoi(cible),
    indice: 'Repère d\'abord ce que ce nombre commande dans le programme, puis cherche la valeur qui donne le résultat voulu.',
  }
}

const de1a = (n: number) => Array.from({ length: n }, (_, k) => k + 1)

const modifierParametre: Generateur = (niv) =>
  essayer(() => {
    const dit = (avant: number, cible: number, actuel: number) => `Avec ce programme, le lutin dit ${fmt(avant)}. On veut qu'il dise ${fmt(cible)} en changeant un seul nombre : le ${actuel}. Par quel nombre faut-il le remplacer ?`
    const a = alea(2, 9), b = alea(2, 9), k = alea(3, 6)
    if (niv <= 1)
      return choix([
        () => {
          const [u, t] = choix([['prix', 'total'], ['points', 'score'], ['vitesse', 'distance']])
          const q = alea(2, 6), q2 = alea(3, 12), p = alea(3, 12)
          return reglage({ construire: (x) => [mettre(u, p), mettre(t, op(u, '*', x)), dire(t)], actuel: q, nouveau: q2, candidats: de1a(60), mesure: dernierDit, consigne: (av, ci) => dit(av, ci, q), pourquoi: (ci) => `Le lutin dit ${u} * ?, avec ${u} = ${p}. Il faut ${p} * ? = ${fmt(ci)}, donc ? = ${fmt(ci)} ÷ ${p} = ${q2}. Vérification : ${p} * ${q2} = ${fmt(ci)}.` })
        },
        () => {
          const b2 = alea(2, 15)
          return reglage({ construire: (x) => [mettre('n', a), ajouter(x, 'n'), dire('n')], actuel: b, nouveau: b2, candidats: de1a(60), mesure: dernierDit, consigne: (av, ci) => dit(av, ci, b), pourquoi: (ci) => `Le lutin dit ${a} + ?. Il faut ${a} + ? = ${fmt(ci)}, donc ? = ${fmt(ci)} − ${a} = ${b2}. Vérification : ${a} + ${b2} = ${fmt(ci)}.` })
        },
        () => {
          const a2 = alea(2, 12), c = alea(2, 4), d = alea(1, 9)
          return reglage({ construire: (x) => [mettre('n', x), mettre('n', op('n', '*', c)), ajouter(d, 'n'), dire('n')], actuel: a, nouveau: a2, candidats: de1a(60), mesure: dernierDit, consigne: (av, ci) => dit(av, ci, a), pourquoi: (ci) => `Le lutin dit ? * ${c} + ${d}. On remonte le calcul : ${fmt(ci)} − ${d} = ${fmt(ci - d)}, puis ${fmt(ci - d)} ÷ ${c} = ${a2}. Vérification : ${a2} * ${c} + ${d} = ${fmt(ci)}.` })
        },
      ])()
    if (niv === 2)
      return choix([
        () => {
          const k2 = alea(2, 9)
          return reglage({ construire: (x) => [mettre('score', a), repeter(x, [ajouter(b, 'score')]), dire('score')], actuel: k, nouveau: k2, candidats: de1a(40), mesure: dernierDit, consigne: (av, ci) => dit(av, ci, k), pourquoi: (ci) => `Chaque tour de boucle ajoute ${b}. Pour passer de ${a} à ${fmt(ci)}, il faut ajouter ${fmt(ci - a)}, soit ${fmt(ci - a)} ÷ ${b} = ${k2} tours.`, piege: (r) => (Math.abs(r - k2) === 1 ? 'informatique-boucle-compte' : undefined) })
        },
        () => {
          const b2 = alea(2, 12)
          return reglage({ construire: (x) => [mettre('score', a), repeter(k, [ajouter(x, 'score')]), dire('score')], actuel: b, nouveau: b2, candidats: de1a(60), mesure: dernierDit, consigne: (av, ci) => dit(av, ci, b), pourquoi: (ci) => `La boucle fait ${k} tours. Pour passer de ${a} à ${fmt(ci)}, il faut ajouter ${fmt(ci - a)} en ${k} tours, soit ${fmt(ci - a)} ÷ ${k} = ${b2} à chaque tour.` })
        },
        () => {
          const a2 = alea(1, 20)
          return reglage({ construire: (x) => [mettre('énergie', x), repeter(k, [ajouter(b, 'énergie')]), dire('énergie')], actuel: a, nouveau: a2, candidats: de1a(80), mesure: dernierDit, consigne: (av, ci) => dit(av, ci, a), pourquoi: (ci) => `Les ${k} tours de boucle ajoutent ${k} × ${b} = ${k * b} en tout. Il faut donc partir de ${fmt(ci)} − ${k * b} = ${a2}.` })
        },
        () => {
          const L = longueur(), L2 = alea(2, 12) * 10
          return reglage({ construire: (x) => polygone(4, x, 90), actuel: L, nouveau: L2, candidats: de1a(150), mesure: (e) => e.distance, unite: 'pas', consigne: (av, ci) => `Ce programme trace un carré : le lutin parcourt ${fmt(av)} pas en tout. On veut un carré dont le tour mesure ${fmt(ci)} pas. Par quel nombre faut-il remplacer ${L} ?`, pourquoi: (ci) => `Le lutin trace 4 côtés égaux : chaque côté doit mesurer ${fmt(ci)} ÷ 4 = ${L2} pas. C'est le nombre du bloc « avancer » qu'il faut changer, pas celui de la boucle.` })
        },
      ])()
    return choix([
      () => {
        const n = choix([3, 3, 6, 6, 5, 8]), L = longueur()
        const nom = `${NOM_AVEC_ARTICLE[POLYGONES[n]]}${n === 5 ? ' (5 côtés égaux, 5 angles égaux)' : n === 8 ? ' (8 côtés égaux, 8 angles égaux)' : n === 6 ? ' (6 côtés égaux, 6 angles égaux)' : ''}`
        const bons = de1a(179).filter((x) => nommerFigure(executer(polygone(n, L, x)).chemin).nom === POLYGONES[n])
        if (bons.length !== 1) throw new Error('angle introuvable')
        const interieur = 180 - bons[0]
        return {
          gen: 'modifier-parametre', obj: O(6), kind: 'nombre', unite: 'degrés',
          consigne: `Ce programme trace un carré. Pour tracer ${nom}, on a déjà décidé de remplacer 4 par ${n} dans le bloc « répéter ». Par quel nombre faut-il aussi remplacer 90 ?`,
          figure: figureBlocs(polygone(4, L, 90)),
          attendu: `${bons[0]} degrés`,
          verifier: numerique(bons[0], (r) => (egal(r, interieur) && interieur !== bons[0] ? 'informatique-angle' : 'informatique-parametre')),
          explication: `Pour revenir à son point de départ en regardant dans la même direction, le lutin fait un tour complet sur lui-même : 360° en tout. Avec ${n} virages égaux, chacun mesure 360 ÷ ${n} = ${bons[0]}°.${n === 3 ? ' Attention : 60° est l\'angle à l\'intérieur du triangle, pas l\'angle dont le lutin tourne.' : ''}`,
          indice: 'Pour le carré : 4 virages de 90°, soit 360° en tout. Et avec un autre nombre de virages ?',
        } as Question
      },
      () => {
        const l = alea(2, 5) * 10, a1 = choix([60, 70, 80, 100]), a2 = alea(6, 14) * 10
        return reglage({ construire: (x) => rectangle(x, l), actuel: a1, nouveau: a2, candidats: de1a(200), mesure: (e) => e.distance, unite: 'pas', consigne: (av, ci) => `Ce programme trace un rectangle : le lutin parcourt ${fmt(av)} pas en tout. On veut un rectangle de même largeur dont le tour mesure ${fmt(ci)} pas. Par quel nombre faut-il remplacer ${a1} ?`, pourquoi: (ci) => `La boucle fait 2 tours, et chaque tour trace une longueur et une largeur : il faut ${fmt(ci)} ÷ 2 = ${fmt(ci / 2)} pas par tour. La largeur reste ${l}, donc la longueur vaut ${fmt(ci / 2)} − ${l} = ${a2} pas.` })
      },
      () => {
        const d = alea(1, 3), k1 = alea(2, 4), k2 = alea(2, 6)
        return reglage({ construire: (x) => [mettre('n', d), repeter(x, [mettre('n', op('n', '*', 2))]), dire('n')], actuel: k1, nouveau: k2, candidats: de1a(12), mesure: dernierDit, consigne: (av, ci) => dit(av, ci, k1), pourquoi: (ci) => `À chaque tour, n est doublé. Avec ${k2} tours : ${suiviVariables([mettre('n', d), repeter(k2, [mettre('n', op('n', '*', 2))])])}. On atteint bien ${fmt(ci)}.`, piege: (r) => (Math.abs(r - k2) === 1 ? 'informatique-boucle-compte' : undefined) })
      },
      () => {
        const c = alea(2, 9), k2 = alea(2, 8), f = alea(2, 3)
        return reglage({ construire: (x) => [mettre('score', 0), repeter(x, [ajouter(b, 'score')]), mettre('score', op('score', '*', f)), ajouter(c, 'score'), dire('score')], actuel: k, nouveau: k2, candidats: de1a(40), mesure: dernierDit, consigne: (av, ci) => dit(av, ci, k), pourquoi: (ci) => `On remonte le programme depuis la fin : ${fmt(ci)} − ${c} = ${fmt(ci - c)}, puis ${fmt(ci - c)} ÷ ${f} = ${fmt((ci - c) / f)}. La boucle doit donc ajouter ${fmt((ci - c) / f)} par paquets de ${b} : ${fmt((ci - c) / f)} ÷ ${b} = ${k2} tours.`, piege: (r) => (Math.abs(r - k2) === 1 ? 'informatique-boucle-compte' : undefined) })
      },
    ])()
  })

interface Proposition { txt: string; vrai: boolean }

/** Une question « Que fait ce programme ? » : chaque proposition est jugée par l'interpréteur ; une seule doit être vraie. */
function analyse(prog: Instr[], propositions: Proposition[], explication: string): Question | null {
  const vraies = propositions.filter((p) => p.vrai)
  if (vraies.length !== 1 || new Set(propositions.map((p) => p.txt)).size !== propositions.length) return null
  return {
    gen: 'analyser-programme', obj: O(6), kind: 'qcm',
    consigne: 'Que fait ce programme ?',
    figure: figureBlocs(prog),
    choix: melange(propositions.map((p) => p.txt)),
    attendu: vraies[0].txt,
    verifier: qcm(vraies[0].txt, 'informatique-analyse'),
    explication,
    indice: 'Exécute le programme à la main sur un exemple simple, en notant tout ce qui change.',
  }
}

const DESCRIPTIONS: { nom: (x: number) => string; txt: string; f: (x: number) => number }[] = [
  { nom: (x) => `le double de ${x}`, txt: 'Il affiche le double du nombre tapé.', f: (x) => 2 * x },
  { nom: (x) => `le triple de ${x}`, txt: 'Il affiche le triple du nombre tapé.', f: (x) => 3 * x },
  { nom: (x) => `le carré de ${x}`, txt: 'Il affiche le carré du nombre tapé.', f: (x) => x * x },
  { nom: (x) => `la moitié de ${x}`, txt: 'Il affiche la moitié du nombre tapé.', f: (x) => x / 2 },
  { nom: (x) => `${x} augmenté de 2`, txt: 'Il affiche le nombre tapé augmenté de 2.', f: (x) => x + 2 },
  { nom: (x) => `${x} augmenté de 3`, txt: 'Il affiche le nombre tapé augmenté de 3.', f: (x) => x + 3 },
]

const analyserProgramme: Generateur = (niv) =>
  essayer(() => {
    const r = 'résultat', rep = 'réponse'
    const figure = (prog: Instr[]) => nommerFigure(executer(prog).chemin)
    if (niv <= 1) {
      const corps = choix<Instr[]>([
        [mettre(r, op(rep, '*', 2))], [mettre(r, op(rep, '+', rep))], [mettre(r, op(rep, '*', rep))], [mettre(r, op(rep, '*', 3))], [mettre(r, op(rep, '+', 2))], [mettre(r, op(rep, '/', 2))],
        [mettre(r, rep), ajouter(rep, r)], [mettre(r, rep), mettre(r, op(r, '*', r))], [mettre(r, op(op(rep, '+', rep), '+', rep))], [mettre(r, rep), ajouter(3, r)],
      ])
      const prog = [demander('Quel est ton nombre ?'), ...corps, dire(r)]
      const sortie = (x: number) => dernierDit(executer(prog, { entrees: [x] }))
      const juge = DESCRIPTIONS.map((d) => ({ ...d, vrai: [1, 4, 6, 10].every((x) => egal(sortie(x), d.f(x))) }))
      const bonne = juge.find((d) => d.vrai)
      if (!bonne) return null
      const autres = melange(juge.filter((d) => !d.vrai)).slice(0, 3)
      return analyse(prog, [bonne, ...autres], `Teste avec le nombre 4 : ${suiviVariables(prog, { entrees: [4] })}. Le lutin dit ${fmt(sortie(4))} : c'est ${bonne.nom(4)}. Avec les autres propositions, on aurait : ${autres.map((d) => `${d.nom(4)} = ${fmt(d.f(4))}`).join(' ; ')}.`)
    }
    if (niv === 2) {
      const k = alea(3, 5), b = alea(2, 6), a = alea(2, 9), L = longueur()
      return choix([
        () => {
          const prog = [mettre('n', 0), repeter(k, [ajouter(b, 'n')]), dire('n')]
          const v = dernierDit(executer(prog))
          const props = [{ txt: `Il calcule ${k} × ${b}.`, v: k * b }, { txt: `Il calcule ${k} + ${b}.`, v: k + b }, { txt: `Il calcule ${Array(k).fill(b).join(' × ')}.`, v: b ** k }, { txt: `Il calcule ${k + 1} × ${b}.`, v: (k + 1) * b }]
          return analyse(prog, props.map((p) => ({ txt: p.txt, vrai: egal(p.v, v) })), `On suit la variable : ${suiviVariables(prog)}. Le lutin dit ${fmt(v)}. Ajouter ${k} fois de suite le nombre ${b}, c'est calculer ${k} × ${b}.`)
        },
        () => {
          const prog = [mettre('n', a), repeter(k, [ajouter(b, 'n')]), dire('n')]
          const v = dernierDit(executer(prog))
          const props = [{ txt: `Il calcule ${a} + ${k} × ${b}.`, v: a + k * b }, { txt: `Il calcule (${a} + ${b}) × ${k}.`, v: (a + b) * k }, { txt: `Il calcule ${a} + ${k} + ${b}.`, v: a + k + b }, { txt: `Il calcule ${a} × ${k} × ${b}.`, v: a * k * b }]
          return analyse(prog, props.map((p) => ({ txt: p.txt, vrai: egal(p.v, v) })), `On suit la variable : ${suiviVariables(prog)}. Le lutin dit ${fmt(v)}. On part de ${a}, puis on ajoute ${k} fois le nombre ${b} : ${a} + ${k} × ${b}.`)
        },
        () => {
          const prog = [mettre('n', 1), repeter(k, [mettre('n', op('n', '*', 2))]), dire('n')]
          const v = dernierDit(executer(prog))
          const props = [{ txt: `Il calcule ${Array(k).fill(2).join(' × ')}.`, v: 2 ** k }, { txt: `Il calcule 2 × ${k}.`, v: 2 * k }, { txt: `Il calcule 2 + ${k}.`, v: 2 + k }, { txt: `Il calcule 1 + 2 × ${k}.`, v: 1 + 2 * k }]
          return analyse(prog, props.map((p) => ({ txt: p.txt, vrai: egal(p.v, v) })), `On suit la variable : ${suiviVariables(prog)}. Le lutin dit ${fmt(v)}. À chaque tour, n est multiplié par 2 : en ${k} tours, on a multiplié ${k} fois par 2.`)
        },
        () => {
          const prog = polygone(4, L, 90, sensAuHasard()), t = figure(prog)
          return analyse(prog, [
            { txt: `Il trace un carré de côté ${L} pas.`, vrai: t.nom === 'carré' && egal(t.cote!, L) },
            { txt: 'Il trace un carré de côté 4 pas.', vrai: t.nom === 'carré' && egal(t.cote!, 4) },
            { txt: `Il trace un triangle équilatéral de côté ${L} pas.`, vrai: t.nom === 'triangle équilatéral' },
            { txt: `Il trace un segment de ${4 * L} pas.`, vrai: !t.ferme && t.cotes === 1 },
          ], `${pourquoiCetteFigure(prog)} Le 4 est le nombre de tours de boucle (donc de côtés), ${L} est la longueur d'un côté.`)
        },
      ])()
    }
    const k = alea(3, 6), L = longueur(), a = choix([50, 70, 80, 100, 110, 130]), b = alea(2, 4) * 10
    return choix([
      () => {
        const prog = [demander('Quel est ton nombre ?'), mettre('total', 0), repeter(k, [ajouter(rep, 'total')]), dire('total')]
        const sortie = (x: number) => dernierDit(executer(prog, { entrees: [x] }))
        const juge = (f: (x: number) => number) => [3, 5, 7].every((x) => egal(sortie(x), f(x)))
        return analyse(prog, [
          { txt: `Il affiche le produit du nombre tapé par ${k}.`, vrai: juge((x) => k * x) },
          { txt: `Il affiche le nombre tapé augmenté de ${k}.`, vrai: juge((x) => x + k) },
          { txt: 'Il affiche le nombre tapé, sans le changer.', vrai: juge((x) => x) },
          { txt: `Il affiche toujours ${k}.`, vrai: juge(() => k) },
        ], `Teste avec le nombre 5 : ${suiviVariables(prog, { entrees: [5] })}. Le lutin dit ${fmt(sortie(5))}. Ajouter ${k} fois le nombre tapé, c'est le multiplier par ${k}.`)
      },
      () => {
        const prog = polygone(3, L, 120, sensAuHasard()), t = figure(prog)
        return analyse(prog, [
          { txt: `Il trace un triangle équilatéral de côté ${L} pas.`, vrai: t.nom === 'triangle équilatéral' && egal(t.cote!, L) },
          { txt: 'Il trace un triangle équilatéral de côté 120 pas.', vrai: t.nom === 'triangle équilatéral' && egal(t.cote!, 120) },
          { txt: `Il trace trois côtés d'un carré de côté ${L} pas.`, vrai: !t.ferme && t.cotes === 3 },
          { txt: `Il trace un hexagone régulier de côté ${L} pas.`, vrai: t.nom === 'hexagone régulier' },
        ], pourquoiCetteFigure(prog))
      },
      () => {
        const prog = rectangle(a, b, sensAuHasard()), t = figure(prog)
        return analyse(prog, [
          { txt: `Il trace un rectangle de ${a} pas sur ${b} pas.`, vrai: t.nom === 'rectangle' && egal(t.longueurs[0], a) && egal(t.longueurs[1], b) },
          { txt: `Il trace un carré de côté ${a} pas.`, vrai: t.nom === 'carré' },
          { txt: `Il trace un rectangle de ${2 * a} pas sur ${2 * b} pas.`, vrai: t.nom === 'rectangle' && egal(t.longueurs[0], 2 * a) },
          { txt: 'Il trace une ligne brisée qui ne se referme pas.', vrai: !t.ferme },
        ], pourquoiCetteFigure(prog))
      },
      () => {
        const prog = polygone(3, L, 90, sensAuHasard()), t = figure(prog)
        return analyse(prog, [
          { txt: `Il trace trois côtés d'un carré de côté ${L} pas : la figure ne se referme pas.`, vrai: !t.ferme && t.cotes === 3 && t.longueurs.every((l) => egal(l, L)) },
          { txt: `Il trace un carré de côté ${L} pas.`, vrai: t.nom === 'carré' },
          { txt: `Il trace un triangle équilatéral de côté ${L} pas.`, vrai: t.nom === 'triangle équilatéral' },
          { txt: `Il trace un rectangle de ${L} pas sur 90 pas.`, vrai: t.nom === 'rectangle' },
        ], `${pourquoiCetteFigure(prog)} Avec des virages de 90°, il faudrait 4 tours de boucle pour fermer un carré.`)
      },
    ])()
  })

// ───────────────────────── Automatismes du chapitre ─────────────────────────

const autoSequence: Generateur = (niv) => {
  const s = essayer(() => {
    const depart = alea(2, niv <= 1 ? 9 : 12)
    const etape = () => choix<{ o: Op; k: number; txt: string }>([
      (() => { const k = alea(2, 9); return { o: '+', k, txt: `ajouter ${k}` } })(),
      (() => { const k = alea(2, niv >= 3 ? 6 : 4); return { o: '*', k, txt: `multiplier par ${k}` } })(),
      (() => { const k = alea(1, 9); return { o: '-', k, txt: `soustraire ${k}` } })(),
      ...(niv >= 2 ? [(() => { const k = choix([2, 3, 5]); return { o: '/' as Op, k, txt: `diviser par ${k}` } })()] : []),
    ])
    const suite = [etape(), etape(), etape()]
    if (new Set(suite.map((e) => e.o)).size < 2) return null
    const prog = [mettre('n', depart), ...suite.map((e) => mettre('n', op('n', e.o, e.k)))]
    return executionSimple(prog, {}, 150) && pasAPas(prog).every((p) => p.apres.vars.n >= 2) ? { depart, suite, prog } : null
  })
  const pas = pasAPas(s.prog)
  const valeur = executer(s.prog).vars.n
  const signe: Record<Op, string> = { '+': '+', '-': '−', '*': '×', '/': '÷' }
  return {
    gen: 'auto-sequence', obj: O('a1'), kind: 'nombre',
    consigne: 'Suis ce programme de calcul de tête, une instruction après l\'autre. Quel nombre obtiens-tu ?',
    calcul: `${s.depart} → ${s.suite.map((e) => e.txt).join(' → ')}`,
    attendu: fmt(valeur),
    verifier: numerique(valeur),
    explication: `${s.suite.map((e, k) => `${fmt(pas[k + 1].avant.vars.n)} ${signe[e.o]} ${e.k} = ${fmt(pas[k + 1].apres.vars.n)}`).join(' ; ')}. Chaque instruction part du résultat de la précédente.`,
  }
}

/** La longueur du plus court motif qui, recopié, redonne toute la suite. */
function periode(suite: string[]): number {
  for (let p = 1; p <= suite.length; p++) if (suite.length % p === 0 && suite.every((s, i) => s === suite[i % p])) return p
  return suite.length
}
const ALPHABETS = [['→', '↑', '↓', '←'], ['●', '▲', '■', '◆'], ['do', 'ré', 'mi', 'sol'], ['A', 'B', 'C', 'D']]
const rang = (n: number) => (n === 1 ? '1er' : `${n}e`)

const autoMotif: Generateur = (niv) => {
  const s = essayer(() => {
    const lettres = melange(choix(ALPHABETS)).slice(0, alea(2, 3))
    const taille = alea(2, niv <= 1 ? 3 : 4), fois = alea(niv <= 1 ? 2 : 3, niv <= 1 ? 4 : 5)
    const motif = Array.from({ length: taille }, () => choix(lettres))
    const suite = Array.from({ length: fois }, () => motif).flat()
    return periode(motif) === taille && taille * fois <= 16 ? { lettres, motif, suite, fois, taille } : null
  })
  const ecrit = (l: string[]) => l.join(' ')
  const p = periode(s.suite), repetitions = s.suite.length / p, motif = s.suite.slice(0, p)
  const base = { gen: 'auto-motif', obj: O('a2'), calcul: ecrit(s.suite) }
  if (niv <= 1)
    return {
      ...base, kind: 'nombre', unite: 'fois',
      consigne: `Cette suite répète toujours le même motif : « ${ecrit(motif)} ». Combien de fois le motif est-il écrit ?`,
      attendu: `${repetitions} fois`,
      verifier: numerique(repetitions, () => 'informatique-motif'),
      explication: `Le motif « ${ecrit(motif)} » compte ${p} symboles et la suite en compte ${s.suite.length} : ${s.suite.length} ÷ ${p} = ${repetitions}. Un programmeur écrirait : répéter ${repetitions} fois [ ${ecrit(motif)} ].`,
    }
  if (niv === 2) {
    const candidats = [motif.slice(0, -1), [...motif, motif[0]], [...motif.slice(1), motif[0]], [...motif, ...motif]]
    const valable = (m: string[]) => m.length > 0 && s.suite.length % m.length === 0 && s.suite.every((x, i) => x === m[i % m.length])
    const faux = [...new Set(candidats.filter((m) => !valable(m) || m.length > p).map(ecrit))].filter((t) => t !== ecrit(motif)).slice(0, 3)
    return {
      ...base, kind: 'qcm',
      consigne: 'Cette suite est faite d\'un motif recopié plusieurs fois. Quel est le plus court motif possible ?',
      choix: melange([ecrit(motif), ...faux]),
      attendu: ecrit(motif),
      verifier: qcm(ecrit(motif), 'informatique-motif'),
      explication: `En recopiant ${repetitions} fois « ${ecrit(motif)} », on retrouve exactement la suite, et aucun motif plus court ne convient. Un programmeur écrirait : répéter ${repetitions} fois [ ${ecrit(motif)} ].`,
    }
  }
  const n = alea(s.suite.length + 2, 30)
  const complets = Math.floor((n - 1) / p), position = ((n - 1) % p) + 1
  const bon = motif[position - 1]
  return {
    ...base, kind: 'qcm',
    consigne: `On continue cette suite en recopiant toujours le même motif. Quel sera le ${rang(n)} symbole ?`,
    choix: s.lettres,
    attendu: bon,
    verifier: qcm(bon, 'informatique-motif'),
    explication: `Le motif « ${ecrit(motif)} » compte ${p} symboles. ${n} = ${complets} × ${p} + ${position} : après ${complets} motifs complets, le ${rang(n)} symbole est le ${rang(position)} du motif, c'est-à-dire « ${bon} ».`,
    indice: 'Repère le motif, compte ses symboles, puis cherche combien de motifs complets tiennent avant ce symbole.',
  }
}

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  'robot-sequence': robotSequence, 'ordre-instructions': ordreInstructions, 'instruction-manquante': instructionManquante,
  'entree-sortie': entreeSortie,
  'formule-vers-expression': formuleVersExpression, 'expression-vers-formule': expressionVersFormule,
  'que-dit-le-lutin': queDitLeLutin, 'programme-formule': programmeFormule,
  'valeur-expression': valeurExpression,
  'modifier-parametre': modifierParametre, 'analyser-programme': analyserProgramme,
  'boucle-valeur': boucleValeur, 'boucle-figure': boucleFigure, 'robot-boucle': robotBoucle,
  'auto-sequence': autoSequence, 'auto-motif': autoMotif,
}

/** Pour chaque objectif, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['robot-sequence', 'ordre-instructions', 'instruction-manquante'],
  [O(2)]: ['entree-sortie'],
  [O(3)]: ['formule-vers-expression', 'expression-vers-formule'],
  [O(4)]: ['que-dit-le-lutin', 'programme-formule'],
  [O(5)]: ['valeur-expression'],
  [O(6)]: ['modifier-parametre', 'analyser-programme'],
  [O(7)]: ['boucle-valeur', 'boucle-figure', 'robot-boucle'],
  [O('a1')]: ['auto-sequence'],
  [O('a2')]: ['auto-motif'],
}

export const AUTOMATISMES = [O('a1'), O('a2')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les dix questions du test de départ : une ou deux par grande idée du chapitre. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O(1), 1, 'robot-sequence'), questionPour(O(1), 1, 'ordre-instructions'), questionPour(O(2), 1),
    questionPour(O(5), 1), questionPour(O(3), 1, 'formule-vers-expression'), questionPour(O(4), 1, 'que-dit-le-lutin'), questionPour(O(4), 2, 'que-dit-le-lutin'),
    questionPour(O(7), 1, 'boucle-valeur'), questionPour(O(7), 1, 'boucle-figure'), questionPour(O(6), 1, 'modifier-parametre'),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'Mettre des instructions dans l\'ordre',
  [O(2)]: 'Repérer les entrées et les sorties',
  [O(3)]: 'Écrire une formule pour l\'ordinateur',
  [O(4)]: 'Calculer avec une suite d\'instructions',
  [O(5)]: 'Prévoir la valeur d\'une expression',
  [O(6)]: 'Analyser et modifier un programme',
  [O(7)]: 'La boucle « répéter »',
  [O('a1')]: 'Calcul mental : suivre trois instructions',
  [O('a2')]: 'Repérer un motif qui se répète',
}
