// Chapitre « Angles » : les fiches à imprimer (format A4, noir sur blanc).
// Les figures sont en vraie grandeur pour les angles : on peut les mesurer au rapporteur.

import type { FicheAImprimer } from '../../types'

const RAD = Math.PI / 180
type Coin = 'NE' | 'NO' | 'SO' | 'SE'

/** Directions (en degrés) qui bordent chaque angle d'un croisement : t = direction de la droite, phi = direction de la sécante. */
const bornes = (coin: Coin, t: number, phi: number): [number, number] =>
  coin === 'NE' ? [t, phi] : coin === 'NO' ? [phi, t + 180] : coin === 'SO' ? [t + 180, phi + 180] : [phi + 180, t + 360]

/**
 * Deux droites coupées par une sécante. « pente » incline la droite du bas (0 = droites parallèles).
 * « numeros » écrit 1 à 4 autour du croisement du haut et 5 à 8 autour de celui du bas ; « arcs » marque et nomme certains angles.
 */
function Secante({ phi, pente = 0, ecart = 170, noms, numeros = false, arcs = [], points, sansHaut = false }: {
  phi: number; pente?: number; ecart?: number; noms: [string, string]; numeros?: boolean
  arcs?: { s: 'A' | 'B'; coin: Coin; nom: string }[]; points?: [string, string]
  /** Ne pas tracer la droite du haut : c'est l'élève qui la construit. */
  sansHaut?: boolean
}) {
  const L = 700, marge = 78, H = ecart + 2 * marge
  const long = ecart / Math.sin((phi - pente / 2) * RAD)
  const ux = Math.cos(phi * RAD), uy = Math.sin(phi * RAD)
  // Coordonnées « mathématiques » (l'axe vertical monte) ; Y() les retourne pour le dessin.
  const S = { A: [L / 2 + (long / 2) * ux, H / 2 + (long / 2) * uy], B: [L / 2 - (long / 2) * ux, H / 2 - (long / 2) * uy] }
  const dir = { A: 0, B: pente }
  const Y = (y: number) => H - y
  const droite = (s: 'A' | 'B') => {
    const [px, py] = S[s], m = Math.tan(dir[s] * RAD)
    return { x1: 14, y1: Y(py + (14 - px) * m), x2: L - 14, y2: Y(py + (L - 14 - px) * m) }
  }
  const k1 = (H - 10 - S.A[1]) / uy, k2 = (S.B[1] - 10) / uy
  const pt = (s: 'A' | 'B', angle: number, r: number) => [S[s][0] + r * Math.cos(angle * RAD), Y(S[s][1] + r * Math.sin(angle * RAD))]
  const ORDRE: Coin[] = ['NO', 'NE', 'SO', 'SE']
  return (
    <svg viewBox={`0 0 ${L} ${H}`} style={{ width: '100%', margin: '6px 0' }}>
      {!sansHaut && <line {...droite('A')} stroke="#111" strokeWidth="1.3" />}
      <line {...droite('B')} stroke="#111" strokeWidth="1.3" />
      <line x1={S.A[0] + k1 * ux} y1={Y(S.A[1] + k1 * uy)} x2={S.B[0] - k2 * ux} y2={Y(S.B[1] - k2 * uy)} stroke="#111" strokeWidth="1.3" />
      {!sansHaut && <text x={L - 18} y={droite('A').y2 - 8} textAnchor="end" fontSize="15" fontStyle="italic">{noms[0]}</text>}
      <text x={L - 18} y={droite('B').y2 - 8} textAnchor="end" fontSize="15" fontStyle="italic">{noms[1]}</text>
      {numeros && (['A', 'B'] as const).map((s, i) => ORDRE.map((coin, j) => {
        const [d1, d2] = bornes(coin, dir[s], phi)
        const [x, y] = pt(s, (d1 + d2) / 2, 27)
        return <text key={s + coin} x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="700">{i * 4 + j + 1}</text>
      }))}
      {arcs.map((a) => {
        const [d1, d2] = bornes(a.coin, dir[a.s], phi)
        const [sx, sy] = pt(a.s, d1, 34), [ex, ey] = pt(a.s, d2, 34), [tx, ty] = pt(a.s, (d1 + d2) / 2, 52)
        return (
          <g key={a.s + a.coin}>
            <path d={`M ${sx} ${sy} A 34 34 0 0 0 ${ex} ${ey}`} fill="none" stroke="#111" strokeWidth="1.3" />
            <text x={tx} y={ty + 5} textAnchor="middle" fontSize="16" fontStyle="italic" fontWeight="700">{a.nom}</text>
          </g>
        )
      })}
      {points && (['A', 'B'] as const).map((s, i) => (
        <g key={s}>
          <circle cx={S[s][0]} cy={Y(S[s][1])} r="3" fill="#111" />
          <text x={S[s][0] + (i === 0 ? -12 : 12)} y={Y(S[s][1]) + (i === 0 ? -9 : 21)} textAnchor={i === 0 ? 'end' : 'start'} fontSize="16" fontWeight="700">{points[i]}</text>
        </g>
      ))}
    </svg>
  )
}

function FicheRapporteur() {
  const angles = [1, 2, 3, 4, 5, 6, 7, 8]
  return (
    <>
      <h1>Rapporteur en main : angles et droites parallèles</h1>
      <p className="fiche-meta">Angles · mission 2 · matériel : rapporteur, règle, crayon bien taillé</p>
      <h2>1. Huit angles à mesurer</h2>
      <p>Les droites (d₁) et (d₂) sont parallèles. Mesure les huit angles au rapporteur, au degré près (prolonge les traits à la règle si ton rapporteur est plus grand que la figure), puis complète le tableau.</p>
      <Secante phi={62} noms={['(d₁)', '(d₂)']} numeros />
      <table className="fiche-tableau">
        <tbody>
          <tr><th>Angle</th>{angles.map((n) => <th key={n}>{n}</th>)}</tr>
          <tr><th>Mesure (en degrés)</th>{angles.map((n) => <td key={n} />)}</tr>
        </tbody>
      </table>
      <p>a. Les angles 3 et 6 sont alternes internes. Leurs mesures : ……… et ………</p>
      <p>b. Les angles 2 et 6 sont correspondants. Leurs mesures : ……… et ………</p>
      <p>c. Une autre paire d'angles alternes internes : les angles …… et …… . Une autre paire d'angles correspondants : les angles …… et ……</p>
      <p>d. Ce que je remarque : ………………………………………………………………………………………………………</p>
      <h2>2. Parallèles ou pas ?</h2>
      <p>Mesure les angles a et b. Les droites (d₃) et (d₄) sont-elles parallèles ? Ne te fie pas à ton œil : rédige ta réponse en trois temps.</p>
      <Secante phi={62} pente={4} ecart={130} noms={['(d₃)', '(d₄)']} arcs={[{ s: 'A', coin: 'SO', nom: 'a' }, { s: 'B', coin: 'NE', nom: 'b' }]} />
      <p>a = ………° et b = ………°</p>
      <p>Je sais que ……………………………………………………………………………………………………………………</p>
      <p>Or ………………………………………………………………………………………………………………………………</p>
      <p>Donc ……………………………………………………………………………………………………………………………</p>
      <h2>3. Trace une parallèle grâce à un angle</h2>
      <p>Tu vas tracer la droite (d′) qui passe par A et qui est parallèle à (d), sans équerre : seulement avec le rapporteur.</p>
      <Secante phi={55} ecart={150} noms={['', '(d)']} arcs={[{ s: 'B', coin: 'NE', nom: '' }]} points={['A', 'B']} sansHaut />
      <p>a. Mesure l'angle marqué en B, entre la droite (d) et la sécante (AB) : ………°</p>
      <p>b. Pose le centre du rapporteur sur A. L'angle marqué est à droite de la sécante : trace, à gauche de la sécante, un angle de même mesure dont un côté est la demi-droite [AB). Les deux angles seront alternes internes.</p>
      <p>c. Prolonge à la règle le nouveau côté, des deux côtés de A : c'est la droite (d′).</p>
      <p>d. Justifie que (d′) est parallèle à (d) : « Je sais que… Or… Donc… »</p>
      <div className="fiche-lignes" />
      <p>e. Vérifie ton tracé : avec l'équerre et la règle, mesure l'écart entre (d) et (d′) tout à gauche, puis tout à droite de la figure. Tu dois trouver deux fois la même longueur : ……… mm et ……… mm.</p>
    </>
  )
}

function FicheSynthese() {
  return (
    <>
      <h1>Angles : ma fiche de synthèse</h1>
      <p className="fiche-meta">À compléter de mémoire, sans regarder le cahier, puis à corriger avec la leçon</p>
      <h2>Le vocabulaire des angles</h2>
      <p>Un angle droit mesure ………°, un angle plat ………°, un angle plein ………°, un angle nul ………°.</p>
      <p>Un angle aigu mesure moins de ………°. Un angle obtus mesure entre ………° et ………°.</p>
      <p>Deux angles supplémentaires ont une somme égale à ………°. L'angle supplémentaire d'un angle de 47° mesure ………°.</p>
      <p>La bissectrice d'un angle le partage en deux angles ……………… . La bissectrice d'un angle de 84° donne deux angles de ………°.</p>
      <p>Les angles de mes équerres : ………°, ………° et 90° pour l'une ; ………°, ………° et 90° pour l'autre.</p>
      <h2>Deux droites qui se coupent</h2>
      <p>Deux angles opposés par le sommet sont ……………… . Deux angles adjacents formés par deux droites qui se coupent sont ………………………… .</p>
      <p>Deux droites se coupent en formant un angle de 65°. Les trois autres angles mesurent ………°, ………° et ………°.</p>
      <h2>Deux droites coupées par une sécante</h2>
      <p>Sur cette figure, les droites (d₁) et (d₂) sont parallèles.</p>
      <Secante phi={118} ecart={120} noms={['(d₁)', '(d₂)']} numeros />
      <p>Deux angles alternes internes : …… et …… . Deux angles correspondants : …… et …… . Deux angles opposés par le sommet : …… et ……</p>
      <p>L'angle 1 mesure 62°. Alors l'angle 5 mesure ………° car …………………………………………………………………</p>
      <p>L'angle 4 mesure ………° car ……………………………………… L'angle 2 mesure ………° car ………………………………………</p>
      <h2>Les deux propriétés à connaître</h2>
      <p>Si deux droites sont parallèles, alors ………………………………………………………………………………………</p>
      <p>Si deux angles alternes internes (ou correspondants) sont égaux, alors …………………………………………………………</p>
      <h2>Mon exercice</h2>
      <p>Invente un exercice où il faut prouver que deux droites sont parallèles. Fais la figure, puis rédige la solution : « Je sais que… Or… Donc… ».</p>
      <div className="fiche-lignes" /><div className="fiche-lignes" />
    </>
  )
}

export const FICHES: Record<string, FicheAImprimer> = {
  'angles-rapporteur': { titre: 'Rapporteur en main : angles et droites parallèles', mission: 'Mission 2', vue: FicheRapporteur },
  'angles-synthese': { titre: 'Angles : ma fiche de synthèse', mission: 'Fin du chapitre', vue: FicheSynthese },
}
