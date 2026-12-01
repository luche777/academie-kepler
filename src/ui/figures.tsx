// Dessin des figures décrites par les chapitres : géométrie, repères, diagrammes, tableaux, solides, programmes en blocs.
// Les chapitres décrivent la figure (type « Figure ») ; ce fichier la dessine, toujours de la même façon.

import type { ReactNode } from 'react'
import type { Bloc, Cote, Couleur, ElementGeo, Figure, Pt } from '../moteur/types'
import { nb } from '../moteur/nombres'
import { Photo, Riche } from './base'

const TEINTES: Record<Couleur, string> = { cyan: '#4fd8ff', orange: '#ffb347', vert: '#4ade80', rose: '#f472b6', jaune: '#fde047', blanc: '#e8ecff', gris: '#8b93b8' }
const teinte = (c?: Couleur) => TEINTES[c ?? 'blanc']

export interface Marque { p: Pt; couleur?: Couleur; nom?: string }
interface Props { figure: Figure; placer?: (p: Pt) => void; marques?: Marque[] }

const DECALAGES: Record<Cote, [number, number, 'start' | 'middle' | 'end']> = {
  n: [0, -10, 'middle'], s: [0, 20, 'middle'], e: [10, 5, 'start'], o: [-10, 5, 'end'],
  ne: [8, -8, 'start'], no: [-8, -8, 'end'], se: [8, 18, 'start'], so: [-8, 18, 'end'],
}

// ───────────── Géométrie ─────────────

function Geo({ figure, placer, marques = [] }: Props & { figure: Extract<Figure, { type: 'geo' }> }) {
  const [x0, y0, x1, y1] = figure.vue
  const M = 18, L = 640
  const k = (L - 2 * M) / (x1 - x0)
  const H = (y1 - y0) * k + 2 * M
  const X = (x: number) => M + (x - x0) * k
  const Y = (y: number) => M + (y1 - y) * k
  const pas = typeof figure.grille === 'number' ? figure.grille : 1
  const lignes: ReactNode[] = []
  if (figure.grille) {
    for (let x = Math.ceil(x0 / pas) * pas; x <= x1 + 1e-9; x += pas) lignes.push(<line key={`v${x}`} x1={X(x)} x2={X(x)} y1={Y(y0)} y2={Y(y1)} className="fig-grille" />)
    for (let y = Math.ceil(y0 / pas) * pas; y <= y1 + 1e-9; y += pas) lignes.push(<line key={`h${y}`} x1={X(x0)} x2={X(x1)} y1={Y(y)} y2={Y(y)} className="fig-grille" />)
  }
  const loin = (a: Pt, b: Pt, f: number): Pt => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
  const tirets = (t?: boolean) => (t ? '7 6' : undefined)

  function dessiner(e: ElementGeo, i: number): ReactNode {
    const c = teinte('couleur' in e ? e.couleur : undefined)
    switch (e.t) {
      case 'point': {
        const [dx, dy, ancre] = DECALAGES[e.cote ?? 'ne']
        return (
          <g key={i}>
            {e.croix
              ? <path d={`M ${X(e.p[0]) - 5} ${Y(e.p[1]) - 5} l 10 10 M ${X(e.p[0]) + 5} ${Y(e.p[1]) - 5} l -10 10`} stroke={c} strokeWidth="2.2" />
              : <circle cx={X(e.p[0])} cy={Y(e.p[1])} r="4.5" fill={c} />}
            {e.nom && <text x={X(e.p[0]) + dx} y={Y(e.p[1]) + dy} textAnchor={ancre} className="fig-nom" fill={c}>{e.nom}</text>}
          </g>
        )
      }
      case 'segment': {
        const mx = (X(e.a[0]) + X(e.b[0])) / 2, my = (Y(e.a[1]) + Y(e.b[1])) / 2
        const ux = X(e.b[0]) - X(e.a[0]), uy = Y(e.b[1]) - Y(e.a[1])
        const n = Math.hypot(ux, uy) || 1
        const [tx, ty, nx, ny] = [ux / n, uy / n, -uy / n, ux / n]
        return (
          <g key={i}>
            <line x1={X(e.a[0])} y1={Y(e.a[1])} x2={X(e.b[0])} y2={Y(e.b[1])} stroke={c} strokeWidth={e.epais ? 4 : 2.2} strokeDasharray={tirets(e.tirets)} strokeLinecap="round" />
            {e.codage && Array.from({ length: e.codage }, (_, j) => {
              const d = (j - (e.codage! - 1) / 2) * 6
              return <line key={j} x1={mx + tx * d - nx * 7} y1={my + ty * d - ny * 7} x2={mx + tx * d + nx * 7} y2={my + ty * d + ny * 7} stroke={c} strokeWidth="2" />
            })}
            {e.etiquette && <text x={mx - nx * 16} y={my - ny * 16 + 5} textAnchor="middle" className="fig-etiquette" fill={c}>{e.etiquette}</text>}
          </g>
        )
      }
      case 'droite': {
        const a = loin(e.a, e.b, -200), b = loin(e.a, e.b, 200)
        return (
          <g key={i}>
            <line x1={X(a[0])} y1={Y(a[1])} x2={X(b[0])} y2={Y(b[1])} stroke={c} strokeWidth="2" strokeDasharray={tirets(e.tirets)} />
            {e.nom && <text x={X(e.b[0]) - 6} y={Y(e.b[1]) - 10} textAnchor="end" className="fig-etiquette" fill={c}>{e.nom}</text>}
          </g>
        )
      }
      case 'demi-droite': {
        const b = loin(e.a, e.b, 200)
        return <line key={i} x1={X(e.a[0])} y1={Y(e.a[1])} x2={X(b[0])} y2={Y(b[1])} stroke={c} strokeWidth="2" strokeDasharray={tirets(e.tirets)} />
      }
      case 'fleche': {
        const ang = Math.atan2(Y(e.b[1]) - Y(e.a[1]), X(e.b[0]) - X(e.a[0]))
        const bx = X(e.b[0]), by = Y(e.b[1])
        const aile = (s: number) => `${bx - 12 * Math.cos(ang - s)} ${by - 12 * Math.sin(ang - s)}`
        return (
          <g key={i}>
            <line x1={X(e.a[0])} y1={Y(e.a[1])} x2={bx} y2={by} stroke={c} strokeWidth="2.2" />
            <path d={`M ${aile(0.45)} L ${bx} ${by} L ${aile(-0.45)}`} fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" />
            {e.etiquette && <text x={(X(e.a[0]) + bx) / 2 + 12 * Math.sin(ang)} y={(Y(e.a[1]) + by) / 2 - 12 * Math.cos(ang) + 5} textAnchor="middle" className="fig-etiquette" fill={c}>{e.etiquette}</text>}
          </g>
        )
      }
      case 'polygone':
        return <polygon key={i} points={e.pts.map((p) => `${X(p[0])},${Y(p[1])}`).join(' ')} fill={e.rempli ? c : 'none'} fillOpacity="0.22" stroke={c} strokeWidth="2.2" strokeDasharray={tirets(e.tirets)} strokeLinejoin="round" />
      case 'cercle':
        return <circle key={i} cx={X(e.c[0])} cy={Y(e.c[1])} r={e.r * k} fill={e.rempli ? c : 'none'} fillOpacity="0.22" stroke={c} strokeWidth="2.2" strokeDasharray={tirets(e.tirets)} />
      case 'angle': {
        // On dessine toujours le plus petit des deux angles formés par les demi-droites [s a) et [s b).
        let ta = Math.atan2(e.a[1] - e.s[1], e.a[0] - e.s[0]), tb = Math.atan2(e.b[1] - e.s[1], e.b[0] - e.s[0])
        let delta = (((tb - ta) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
        if (delta > Math.PI + 1e-9) { [ta, tb] = [tb, ta]; delta = 2 * Math.PI - delta }
        const r = e.rayon ?? 26
        const sx = X(e.s[0]), sy = Y(e.s[1])
        const P = (t: number, d: number) => `${sx + d * Math.cos(t)} ${sy - d * Math.sin(t)}`
        const mi = ta + delta / 2
        return (
          <g key={i}>
            {e.droit
              ? <path d={`M ${P(ta, 14)} L ${sx + 14 * Math.cos(ta) + 14 * Math.cos(tb)} ${sy - 14 * Math.sin(ta) - 14 * Math.sin(tb)} L ${P(tb, 14)}`} fill="none" stroke={c} strokeWidth="2" />
              : <path d={`M ${P(ta, r)} A ${r} ${r} 0 0 0 ${P(tb, r)}${e.rempli ? ` L ${sx} ${sy} Z` : ''}`} fill={e.rempli ? c : 'none'} fillOpacity="0.3" stroke={c} strokeWidth="2" />}
            {e.etiquette && <text x={sx + (r + 17) * Math.cos(mi)} y={sy - (r + 17) * Math.sin(mi) + 5} textAnchor="middle" className="fig-etiquette" fill={c}>{e.etiquette}</text>}
          </g>
        )
      }
      case 'texte':
        return <text key={i} x={X(e.p[0])} y={Y(e.p[1]) + 5} textAnchor="middle" className={e.petit ? 'fig-etiquette petit' : 'fig-etiquette'} fill={c}>{e.txt}</text>
    }
  }

  const clic = (ev: React.MouseEvent<SVGRectElement>) => {
    const r = ev.currentTarget.ownerSVGElement!.getBoundingClientRect()
    const ech = L / r.width
    const x = x0 + ((ev.clientX - r.left) * ech - M) / k, y = y1 - ((ev.clientY - r.top) * ech - M) / k
    const rond = (v: number) => Math.round(v / pas) * pas
    placer!([Math.min(x1, Math.max(x0, rond(x))), Math.min(y1, Math.max(y0, rond(y)))])
  }

  return (
    <svg className="figure" viewBox={`0 0 ${L} ${H}`} style={figure.hauteur ? { maxHeight: figure.hauteur } : undefined} role="img" aria-label="Figure">
      {lignes}
      {figure.elements.map(dessiner)}
      {marques.map((m, i) => dessiner({ t: 'point', p: m.p, nom: m.nom, couleur: m.couleur ?? 'orange', croix: true }, 1000 + i))}
      {placer && <rect x="0" y="0" width={L} height={H} className="fig-clic" onClick={clic} />}
    </svg>
  )
}

// ───────────── Repère du plan ─────────────

function Repere({ figure, placer, marques = [] }: Props & { figure: Extract<Figure, { type: 'repere' }> }) {
  const [xa, xb, px] = figure.x, [ya, yb, py] = figure.y
  const G = 46, D = 30, Ht = 24, B = 34, L = 640
  const k = (L - G - D) / (xb - xa)
  const hauteurUtile = Math.min(430, Math.max(220, (yb - ya) / py * Math.max(28, Math.min(46, k * px))))
  const ky = hauteurUtile / (yb - ya)
  const H = hauteurUtile + Ht + B
  const X = (x: number) => G + (x - xa) * k
  const Y = (y: number) => Ht + (yb - y) * ky
  const axeX = ya <= 0 && yb >= 0 ? 0 : ya, axeY = xa <= 0 && xb >= 0 ? 0 : xa
  const suite = (a: number, b: number, p: number) => Array.from({ length: Math.round((b - a) / p) + 1 }, (_, i) => Math.round((a + i * p) * 1e6) / 1e6)
  const clic = (ev: React.MouseEvent<SVGRectElement>) => {
    const r = ev.currentTarget.ownerSVGElement!.getBoundingClientRect()
    const ech = L / r.width
    const x = xa + ((ev.clientX - r.left) * ech - G) / k, y = yb - ((ev.clientY - r.top) * ech - Ht) / ky
    const rond = (v: number, p: number, a: number, b: number) => Math.min(b, Math.max(a, Math.round(Math.round(v / p) * p * 1e6) / 1e6))
    placer!([rond(x, px, xa, xb), rond(y, py, ya, yb)])
  }
  return (
    <svg className="figure" viewBox={`0 0 ${L} ${H}`} style={figure.hauteur ? { maxHeight: figure.hauteur } : undefined} role="img" aria-label="Repère">
      {suite(xa, xb, px).map((x) => <line key={`v${x}`} x1={X(x)} x2={X(x)} y1={Y(ya)} y2={Y(yb)} className="fig-grille" />)}
      {suite(ya, yb, py).map((y) => <line key={`h${y}`} x1={X(xa)} x2={X(xb)} y1={Y(y)} y2={Y(y)} className="fig-grille" />)}
      <line x1={X(xa)} x2={X(xb) + 14} y1={Y(axeX)} y2={Y(axeX)} className="fig-axe" />
      <line x1={X(axeY)} x2={X(axeY)} y1={Y(ya)} y2={Y(yb) - 14} className="fig-axe" />
      <path d={`M ${X(xb) + 20} ${Y(axeX)} l -9 -5 v 10 z M ${X(axeY)} ${Y(yb) - 20} l -5 9 h 10 z`} fill="#e8ecff" />
      {suite(xa, xb, px).map((x) => (x !== axeY || axeX !== 0) && <text key={`x${x}`} x={X(x)} y={Y(axeX) + 20} textAnchor="middle" className="fig-graduation">{nb(x)}</text>)}
      {suite(ya, yb, py).map((y) => (y !== axeX || axeY !== 0) && <text key={`y${y}`} x={X(axeY) - 9} y={Y(y) + 5} textAnchor="end" className="fig-graduation">{nb(y)}</text>)}
      {axeX === 0 && axeY === 0 && <text x={X(0) - 9} y={Y(0) + 20} textAnchor="end" className="fig-graduation">0</text>}
      {figure.nomX && <text x={X(xb) + 16} y={Y(axeX) - 10} textAnchor="end" className="fig-etiquette petit">{figure.nomX}</text>}
      {figure.nomY && <text x={X(axeY) + 10} y={Y(yb) - 12} textAnchor="start" className="fig-etiquette petit">{figure.nomY}</text>}
      {figure.lignes?.map((l, i) => <polyline key={i} points={l.pts.map((p) => `${X(p[0])},${Y(p[1])}`).join(' ')} fill="none" stroke={teinte(l.couleur ?? 'cyan')} strokeWidth="2.4" strokeDasharray={l.tirets ? '7 6' : undefined} strokeLinejoin="round" />)}
      {figure.points?.map((pt, i) => (
        <g key={i}>
          <path d={`M ${X(pt.p[0]) - 5} ${Y(pt.p[1]) - 5} l 10 10 M ${X(pt.p[0]) + 5} ${Y(pt.p[1]) - 5} l -10 10`} stroke={teinte(pt.couleur ?? 'orange')} strokeWidth="2.4" />
          {pt.nom && <text x={X(pt.p[0]) + 9} y={Y(pt.p[1]) - 9} className="fig-nom" fill={teinte(pt.couleur ?? 'orange')}>{pt.nom}</text>}
        </g>
      ))}
      {marques.map((m, i) => (
        <g key={`m${i}`}>
          <circle cx={X(m.p[0])} cy={Y(m.p[1])} r="7" fill={teinte(m.couleur ?? 'orange')} fillOpacity="0.9" />
          {m.nom && <text x={X(m.p[0]) + 11} y={Y(m.p[1]) - 10} className="fig-nom" fill={teinte(m.couleur ?? 'orange')}>{m.nom}</text>}
        </g>
      ))}
      {placer && <rect x="0" y="0" width={L} height={H} className="fig-clic" onClick={clic} />}
    </svg>
  )
}

// ───────────── Diagrammes ─────────────

function Barres({ figure }: { figure: Extract<Figure, { type: 'barres' }> }) {
  const L = 640, H = 300, G = 50, B = 46, Ht = 30
  const haut = figure.max ?? Math.max(...figure.valeurs)
  const brut = haut / 5
  const ordre = 10 ** Math.floor(Math.log10(brut || 1))
  const pas = figure.pas ?? [1, 2, 2.5, 5, 10].map((m) => m * ordre).find((p) => p >= brut)!
  const max = Math.ceil(haut / pas - 1e-9) * pas
  const n = figure.categories.length
  const lb = (L - G - 20) / n
  const Y = (v: number) => Ht + (H - Ht - B) * (1 - v / max)
  return (
    <svg className="figure" viewBox={`0 0 ${L} ${H}`} role="img" aria-label={figure.titre ?? 'Diagramme en barres'}>
      {figure.titre && <text x={L / 2} y="18" textAnchor="middle" className="fig-etiquette">{figure.titre}</text>}
      {Array.from({ length: Math.round(max / pas) + 1 }, (_, i) => i * pas).map((v) => (
        <g key={v}>
          <line x1={G} x2={L - 10} y1={Y(v)} y2={Y(v)} className="fig-grille" />
          <text x={G - 8} y={Y(v) + 5} textAnchor="end" className="fig-graduation">{nb(v)}</text>
        </g>
      ))}
      {figure.unite && <text x={G - 8} y={Ht - 12} textAnchor="end" className="fig-graduation">{figure.unite}</text>}
      {figure.valeurs.map((v, i) => (
        <g key={i}>
          <rect x={G + i * lb + lb * 0.18} width={lb * 0.64} y={Y(v)} height={Y(0) - Y(v)} rx="4" fill={Object.values(TEINTES)[i % 5]} fillOpacity="0.85" />
          <text x={G + i * lb + lb / 2} y={H - B + 20} textAnchor="middle" className="fig-graduation">{figure.categories[i]}</text>
        </g>
      ))}
      <line x1={G} x2={L - 10} y1={Y(0)} y2={Y(0)} className="fig-axe" />
    </svg>
  )
}

function Circulaire({ figure }: { figure: Extract<Figure, { type: 'circulaire' }> }) {
  const total = figure.parts.reduce((s, p) => s + p.valeur, 0)
  let debut = -Math.PI / 2
  const R = 110, cx = 130, cy = 130
  return (
    <div className="figure-circulaire">
      {figure.titre && <p className="fig-titre">{figure.titre}</p>}
      <svg viewBox="0 0 260 260" role="img" aria-label={figure.titre ?? 'Diagramme circulaire'}>
        {figure.parts.map((p, i) => {
          const a = (p.valeur / total) * 2 * Math.PI, fin = debut + a
          const d = `M ${cx} ${cy} L ${cx + R * Math.cos(debut)} ${cy + R * Math.sin(debut)} A ${R} ${R} 0 ${a > Math.PI ? 1 : 0} 1 ${cx + R * Math.cos(fin)} ${cy + R * Math.sin(fin)} Z`
          const mi = debut + a / 2
          debut = fin
          return (
            <g key={i}>
              <path d={d} fill={Object.values(TEINTES)[i % 5]} fillOpacity="0.85" stroke="#0b1030" strokeWidth="2" />
              {figure.pourcentages && <text x={cx + R * 0.62 * Math.cos(mi)} y={cy + R * 0.62 * Math.sin(mi) + 5} textAnchor="middle" className="fig-part">{nb((100 * p.valeur) / total, 1)} %</text>}
            </g>
          )
        })}
      </svg>
      <ul>{figure.parts.map((p, i) => <li key={i}><i style={{ background: Object.values(TEINTES)[i % 5] }} />{p.nom}</li>)}</ul>
    </div>
  )
}

function Tableau({ figure }: { figure: Extract<Figure, { type: 'tableau' }> }) {
  return (
    <div className="figure-tableau">
      <table>
        {figure.entetes && <thead><tr>{figure.entetes.map((e, i) => <th key={i}><Riche texte={e} /></th>)}</tr></thead>}
        <tbody>
          {figure.lignes.map((l, i) => (
            <tr key={i}>{l.map((c, j) => (j === 0 && figure.premiereColonneEnTete ? <th key={j}><Riche texte={c} /></th> : <td key={j}><Riche texte={c} /></td>))}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ───────────── Solides en perspective cavalière ─────────────

function Solide({ figure }: { figure: Extract<Figure, { type: 'solide' }> }) {
  const d = figure.dims
  const cache = figure.cache !== false
  const txt = (x: number, y: number, t?: string, ancre: 'start' | 'middle' | 'end' = 'middle') => t && <text x={x} y={y} textAnchor={ancre} className="fig-etiquette" fill="#ffb347">{t}</text>
  if (figure.forme === 'cylindre')
    return (
      <svg className="figure solide" viewBox="0 0 320 250" role="img" aria-label="Cylindre">
        <ellipse cx="150" cy="56" rx="86" ry="26" className="sol-face" />
        <path d="M 64 56 V 190 A 86 26 0 0 0 236 190 V 56" className="sol-arete" fill="none" />
        {cache && <path d="M 64 190 A 86 26 0 0 1 236 190" className="sol-cache" />}
        <line x1="150" y1="56" x2="236" y2="56" stroke="#ffb347" strokeWidth="2" />
        <circle cx="150" cy="56" r="3" fill="#ffb347" />
        {txt(193, 48, d.r)}{txt(248, 128, d.h, 'start')}
      </svg>
    )
  if (figure.forme === 'prisme')
    return (
      <svg className="figure solide" viewBox="0 0 400 250" role="img" aria-label="Prisme droit">
        {/* triangle avant A B C, triangle arrière décalé */}
        {cache && <path d="M 150 150 L 330 150 M 150 150 L 60 210 M 150 150 L 220 40" className="sol-cache" />}
        <polygon points="60,210 240,210 130,100" className="sol-face" />
        <path d="M 240 210 L 330 150 L 220 40 L 130 100 M 220 40 L 330 150" className="sol-arete" fill="none" />
        <path d="M 130 100 V 210" stroke="#ffb347" strokeWidth="2" strokeDasharray="5 5" />
        <path d="M 130 198 h 12 v 12" fill="none" stroke="#ffb347" strokeWidth="2" />
        {txt(150, 232, d.L)}{txt(122, 165, d.h, 'end')}{txt(298, 196, d.l, 'start')}
      </svg>
    )
  const cube = figure.forme === 'cube'
  const w = cube ? 130 : 210, h = cube ? 130 : 120, px = cube ? 62 : 80, py = cube ? 46 : 54
  const x = 40, y = 30 + py
  return (
    <svg className="figure solide" viewBox={`0 0 ${x + w + px + 70} ${y + h + 40}`} role="img" aria-label={cube ? 'Cube' : 'Pavé droit'}>
      {cache && <path d={`M ${x + px} ${y + h - py} H ${x + w + px} M ${x + px} ${y + h - py} V ${y - py} M ${x + px} ${y + h - py} L ${x} ${y + h}`} className="sol-cache" />}
      <rect x={x} y={y} width={w} height={h} className="sol-face" />
      <path d={`M ${x} ${y} L ${x + px} ${y - py} H ${x + w + px} L ${x + w} ${y} M ${x + w + px} ${y - py} V ${y + h - py} L ${x + w} ${y + h}`} className="sol-arete" fill="none" />
      {txt(x + w / 2, y + h + 22, d.L)}{txt(x - 8, y + h / 2 + 5, d.h, 'end')}{txt(x + w + px / 2 + 12, y + h - py / 2 + 12, d.l, 'start')}
    </svg>
  )
}

/** Empilement de cubes, vu en perspective : on dessine du fond vers l'avant et de bas en haut. */
function Cubes({ figure }: { figure: Extract<Figure, { type: 'cubes' }> }) {
  const a = 34, dx = 17, dy = 12
  const rangs = figure.hauteurs.length, cols = Math.max(...figure.hauteurs.map((r) => r.length))
  const hmax = Math.max(1, ...figure.hauteurs.flat())
  const L = cols * a + rangs * dx + 40, H = hmax * a + rangs * dy + 40
  const cubes: ReactNode[] = []
  figure.hauteurs.forEach((rang, r) => {
    // r = 0 : rangée du fond
    const recul = rangs - 1 - r
    rang.forEach((h, c) => {
      for (let z = 0; z < h; z++) {
        const x = 20 + c * a + recul * dx, y = H - 20 - (z + 1) * a - recul * dy
        cubes.push(
          <g key={`${r}-${c}-${z}`}>
            <rect x={x} y={y} width={a} height={a} fill="#2a6f97" stroke="#0b1030" strokeWidth="1.5" />
            <polygon points={`${x},${y} ${x + dx},${y - dy} ${x + a + dx},${y - dy} ${x + a},${y}`} fill="#61a5c2" stroke="#0b1030" strokeWidth="1.5" />
            <polygon points={`${x + a},${y} ${x + a + dx},${y - dy} ${x + a + dx},${y + a - dy} ${x + a},${y + a}`} fill="#1b4965" stroke="#0b1030" strokeWidth="1.5" />
          </g>,
        )
      }
    })
  })
  return <svg className="figure cubes" viewBox={`0 0 ${L} ${H}`} style={{ maxWidth: Math.max(220, L * 1.4) }} role="img" aria-label="Empilement de cubes">{cubes}</svg>
}

// ───────────── Programmes en blocs ─────────────

function UnBloc({ bloc }: { bloc: Bloc }) {
  if (bloc.b === 'repeter')
    return (
      <div className="fig-bloc controle">
        <span>répéter <b>{bloc.fois}</b> fois</span>
        <div className="fig-bloc-corps">{bloc.corps.map((x, i) => <UnBloc key={i} bloc={x} />)}</div>
      </div>
    )
  if (bloc.b === 'si')
    return (
      <div className="fig-bloc controle">
        <span>si <b>{bloc.condition}</b> alors</span>
        <div className="fig-bloc-corps">{bloc.alors.map((x, i) => <UnBloc key={i} bloc={x} />)}</div>
        {bloc.sinon && <><span>sinon</span><div className="fig-bloc-corps">{bloc.sinon.map((x, i) => <UnBloc key={i} bloc={x} />)}</div></>}
      </div>
    )
  return <div className={`fig-bloc ${bloc.b}`}><Riche texte={bloc.txt} /></div>
}

// ───────────── L'entrée ─────────────

export function FigureVue({ figure, placer, marques }: Props) {
  switch (figure.type) {
    case 'geo': return <Geo figure={figure} placer={placer} marques={marques} />
    case 'repere': return <Repere figure={figure} placer={placer} marques={marques} />
    case 'barres': return <Barres figure={figure} />
    case 'circulaire': return <Circulaire figure={figure} />
    case 'tableau': return <Tableau figure={figure} />
    case 'solide': return <Solide figure={figure} />
    case 'cubes': return <Cubes figure={figure} />
    case 'blocs': return <div className="figure-blocs">{figure.blocs.map((b, i) => <UnBloc key={i} bloc={b} />)}</div>
    case 'photo': return <Photo nom={figure.nom} className="figure-photo" />
  }
}
