// Lire une expression littérale tapée par l'élève : « 3x + 2 », « 2(x − 5) », « x² + 1 », « 4 × x », « 0,5x ».
// On en tire une fonction (pour comparer deux expressions par leurs valeurs) et quelques faits sur son écriture.

export interface Analyse {
  /** La valeur de l'expression pour une valeur de la variable. */
  f: (x: number) => number
  /** La dernière opération à effectuer : c'est elle qui donne son nom à l'expression. */
  nature: 'somme' | 'difference' | 'produit' | 'quotient' | 'puissance' | 'nombre' | 'variable'
  /** L'élève a-t-il écrit des parenthèses ? */
  parentheses: boolean
  /** Vrai si chaque puissance de la variable n'apparaît que dans un seul terme (5x + 3 oui ; 2x + 3x non ; 3 + x + 1 non). */
  reduite: boolean
}

type Noeud =
  | { t: 'n'; v: number }
  | { t: 'x' }
  | { t: '+' | '-' | '*' | '/'; g: Noeud; d: Noeud }
  | { t: 'neg'; g: Noeud }
  | { t: '^'; g: Noeud; e: number }

function jetons(src: string, variable: string): string[] | null {
  const s = src
    .replace(/[−–—]/g, '-').replace(/[×·*]/g, '*').replace(/[÷:]/g, '/').replace(/,/g, '.')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, '')
  const out: string[] = []
  let i = 0
  while (i < s.length) {
    const c = s[i]
    if (/\d/.test(c)) {
      let j = i
      while (j < s.length && /[\d.]/.test(s[j])) j++
      out.push(s.slice(i, j)); i = j
    } else if (c.toLowerCase() === variable.toLowerCase()) { out.push('x'); i++ }
    else if ('+-*/^()'.includes(c)) { out.push(c); i++ }
    else return null
  }
  return out
}

/** Analyse une expression ; rend null si elle est illisible. */
export function analyser(src: string, variable = 'x'): Analyse | null {
  const js = jetons(src, variable)
  if (!js || js.length === 0) return null
  let p = 0
  const voir = () => js[p]
  const debutFacteur = (j?: string) => j !== undefined && (j === 'x' || j === '(' || /^\d/.test(j))

  function somme(): Noeud {
    let g = produit()
    while (voir() === '+' || voir() === '-') { const op = js![p++] as '+' | '-'; g = { t: op, g, d: produit() } }
    return g
  }
  function produit(): Noeud {
    let g = signe()
    for (;;) {
      if (voir() === '*' || voir() === '/') { const op = js![p++] as '*' | '/'; g = { t: op, g, d: signe() } }
      else if (debutFacteur(voir())) g = { t: '*', g, d: puissance() } // multiplication sous-entendue : 3x, 2(x + 1)
      else return g
    }
  }
  function signe(): Noeud {
    if (voir() === '-') { p++; return { t: 'neg', g: signe() } }
    if (voir() === '+') { p++; return signe() }
    return puissance()
  }
  function puissance(): Noeud {
    const base = atome()
    if (voir() === '^') {
      p++
      const e = Number(js![p++])
      if (!Number.isInteger(e) || e < 0 || e > 6) throw new Error('exposant')
      return { t: '^', g: base, e }
    }
    return base
  }
  function atome(): Noeud {
    const j = js![p++]
    if (j === undefined) throw new Error('fin')
    if (j === 'x') return { t: 'x' }
    if (j === '(') { const n = somme(); if (js![p++] !== ')') throw new Error('parenthèse'); return n }
    const v = Number(j)
    if (!/^\d/.test(j) || Number.isNaN(v)) throw new Error('jeton')
    return { t: 'n', v }
  }

  let arbre: Noeud
  try {
    arbre = somme()
    if (p !== js.length) return null
  } catch {
    return null
  }

  const val = (n: Noeud, x: number): number =>
    n.t === 'n' ? n.v : n.t === 'x' ? x : n.t === 'neg' ? -val(n.g, x) : n.t === '^' ? val(n.g, x) ** n.e
    : n.t === '+' ? val(n.g, x) + val(n.d, x) : n.t === '-' ? val(n.g, x) - val(n.d, x) : n.t === '*' ? val(n.g, x) * val(n.d, x) : val(n.g, x) / val(n.d, x)

  // Degré d'un terme (produit de nombres et de la variable) ; null si le terme n'est pas un monôme simple.
  const degre = (n: Noeud): number | null => {
    if (n.t === 'n') return 0
    if (n.t === 'x') return 1
    if (n.t === 'neg') return degre(n.g)
    if (n.t === '^') { const d = degre(n.g); return d === null ? null : d * n.e }
    if (n.t === '*') { const a = degre(n.g), b = degre(n.d); return a === null || b === null ? null : a + b }
    if (n.t === '/') { const a = degre(n.g), b = degre(n.d); return a === null || b !== 0 ? null : a }
    return null
  }
  const termes = (n: Noeud): Noeud[] => (n.t === '+' || n.t === '-' ? [...termes(n.g), ...termes(n.d)] : [n])
  const degres = termes(arbre).map(degre)
  // Réduite : chaque terme est un monôme écrit en un seul morceau (3x et non 3 × x × 2), un seul terme par degré.
  const morceaux = (n: Noeud): number => (n.t === '*' ? morceaux(n.g) + morceaux(n.d) : n.t === 'neg' ? morceaux(n.g) : 1)
  const reduite = degres.every((d) => d !== null) && new Set(degres).size === degres.length && termes(arbre).every((t) => morceaux(t) <= 2)

  const racine = arbre.t === 'neg' ? arbre.g : arbre
  const nature: Analyse['nature'] =
    racine.t === '+' ? 'somme' : racine.t === '-' ? 'difference' : racine.t === '*' ? 'produit' : racine.t === '/' ? 'quotient' : racine.t === '^' ? 'puissance' : racine.t === 'x' ? 'variable' : 'nombre'

  return { f: (x) => val(arbre, x), nature, parentheses: js.includes('('), reduite }
}

/** La valeur d'un calcul numérique tapé par l'élève (« 3 + 4 × 2 », « (5 − 2) × 3 ») ; null s'il est illisible. */
export function calculer(src: string): number | null {
  const a = analyser(src, '\u0000')
  if (!a) return null
  const v = a.f(0)
  return Number.isFinite(v) ? v : null
}
