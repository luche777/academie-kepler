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
    .replace(/[\s()]/g, '')
    .replace(/^\+/, '')
  if (!/^-?\d+(\.\d+)?$/.test(net)) return null
  return r2(parseFloat(net))
}

export const egal = (a: number, b: number) => Math.abs(a - b) < 1e-9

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
