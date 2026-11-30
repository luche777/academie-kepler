// Écrire et lire les nombres à la française, tirer au hasard.

export const r2 = (x: number) => Math.round(x * 100) / 100

/** 2.5 -> « 2,5 » ; -3 -> « −3 » (vrai signe moins). */
export const fmt = (x: number) => {
  const v = r2(x)
  return (Object.is(v, -0) ? 0 : v).toString().replace('.', ',').replace('-', '−')
}

/** Comme fmt, mais un nombre négatif est mis entre parenthèses : « (−3) ». */
export const par = (x: number) => (x < 0 ? `(${fmt(x)})` : fmt(x))

/** Lit ce que l'élève a tapé : accepte « -3 », « −3 », « (−3) », « +2,5 », « 2.5 ». Rend null si ce n'est pas un nombre. */
export function lire(s: string): number | null {
  const net = s
    .trim()
    .replace(/[−–—]/g, '-')
    .replace(/,/g, '.')
    .replace(/[\s\u00a0\u202f()]/g, '')
    .replace(/^\+/, '')
  if (!/^-?\d+(\.\d+)?$/.test(net)) return null
  return Math.round(parseFloat(net) * 1e6) / 1e6
}

export const egal = (a: number, b: number) => Math.abs(a - b) < 1e-9

/** Arrondi à « d » décimales (par défaut 6 : efface les erreurs d'arrondi de l'ordinateur). */
export const arrondi = (x: number, d = 6) => Math.round(x * 10 ** d) / 10 ** d

/**
 * Écrit un nombre à la française avec jusqu'à « d » décimales et des espaces entre les milliers :
 * nb(12500) -> « 12 500 » ; nb(0.125, 3) -> « 0,125 » ; nb(-3.5) -> « −3,5 ».
 */
export function nb(x: number, d = 4): string {
  const v = arrondi(x, d)
  const [ent, dec] = Math.abs(v).toString().split('.')
  const milliers = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f')
  return `${v < 0 ? '−' : ''}${milliers}${dec ? `,${dec}` : ''}`
}

export function pgcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b)
  while (b) [a, b] = [b, a % b]
  return a
}
export const ppcm = (a: number, b: number) => Math.abs(a * b) / pgcd(a, b)

/** Une fraction écrite pour l'affichage : frac(3, 4) -> « ‹3/4› », que le logiciel dessine avec un trait horizontal. */
export const frac = (n: number | string, d: number | string) => `‹${n}/${d}›`
/** La fraction n/d rendue irréductible, sous forme [numérateur, dénominateur] (dénominateur positif). */
export function irreductible(n: number, d: number): [number, number] {
  const g = pgcd(n, d) || 1
  const s = d < 0 ? -1 : 1
  return [(s * n) / g, (s * d) / g]
}

export const alea = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
export const choix = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)]
export const pile = () => Math.random() < 0.5

export function melange<T>(xs: T[]): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Un nombre relatif non nul : entier jusqu'au niveau 2, à une décimale au niveau 3. */
export function relatif(niveau: number, max?: number): number {
  const borne = max ?? (niveau <= 1 ? 9 : niveau === 2 ? 25 : 12)
  const v = niveau >= 3 ? alea(1, borne * 10) / 10 : alea(1, borne)
  return pile() ? v : -v
}

export const aujourdhui = (t = Date.now()) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const JOUR = 24 * 3600 * 1000
