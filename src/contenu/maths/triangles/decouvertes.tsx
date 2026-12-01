// Les manipulations de découverte du chapitre « Triangles ».
// Chacune prévient la mission quand l'élève est allé au bout (onFait).

import { useState } from 'react'
import type { Figure, Pt } from '../../../moteur/types'
import type { Manipulation } from '../../types'
import { fmt, lire } from '../../../moteur/nombres'
import { sons } from '../../../moteur/sons'
import { FigureVue } from '../../../ui/figures'
import './styles.css'

type Props = { onFait: () => void }
const DEG = 180 / Math.PI

// ───────────── Mission 1 : les trois coins déchirés ─────────────

/** Un secteur de disque de centre (cx, cy), entre les directions t0 et t1 (en degrés, sens des mathématiques). */
function secteur(cx: number, cy: number, r: number, t0: number, t1: number) {
  const p = (t: number) => `${cx + r * Math.cos(t / DEG)} ${cy - r * Math.sin(t / DEG)}`
  return `M ${cx} ${cy} L ${p(t0)} A ${r} ${r} 0 0 0 ${p(t1)} Z`
}

const TEINTES_COINS = ['#4fd8ff', '#ffb347', '#f472b6']

export function Coins({ onFait }: Props) {
  const [x, setX] = useState(150)
  const [dechires, setDechires] = useState<number[]>([])
  const [finis, setFinis] = useState<number[]>([])
  const [rep, setRep] = useState('')
  const [gagne, setGagne] = useState(false)
  const A = [60, 190], B = [380, 190], C = [x, 50]
  const alpha = Math.atan2(140, x - 60) * DEG, beta = Math.atan2(140, 380 - x) * DEG, gamma = 180 - alpha - beta
  // Les mesures affichées sont arrondies au degré, de façon que leur somme soit exacte.
  const a = Math.round(alpha), b = Math.round(beta), c = 180 - a - b
  const coins = [
    { nom: 'A', p: A, debut: 0, exact: alpha, mesure: a },
    { nom: 'B', p: B, debut: 180 - beta, exact: beta, mesure: b },
    { nom: 'C', p: C, debut: 180 + alpha, exact: gamma, mesure: c },
  ]
  const tout = dechires.length === 3
  function dechirer(i: number) {
    if (dechires.includes(i)) return
    sons.clic()
    const suite = [...dechires, i]
    setDechires(suite)
    if (suite.length === 3 && !finis.includes(x)) { sons.juste(); setFinis([...finis, x]) }
  }
  function valider(v: string) {
    setRep(v)
    if (lire(v) === 180 && !gagne) { sons.juste(); setGagne(true); onFait() }
  }
  let pose = 0
  return (
    <div className="triangles-manip">
      <svg viewBox="0 0 440 330" className="triangles-dessin" role="img" aria-label="Un triangle et ses trois coins">
        <polygon points={`${A} ${B} ${C}`} className="triangles-trait" />
        {coins.map((k, i) => <path key={k.nom} d={secteur(k.p[0], k.p[1], 34, k.debut, k.debut + k.exact)} fill={dechires.includes(i) ? 'none' : TEINTES_COINS[i]} fillOpacity="0.85" stroke={TEINTES_COINS[i]} strokeDasharray={dechires.includes(i) ? '4 4' : undefined} strokeWidth="1.5" />)}
        <text x={A[0] - 16} y={A[1] + 16} className="triangles-nom">A</text>
        <text x={B[0] + 16} y={B[1] + 16} className="triangles-nom">B</text>
        <text x={C[0]} y={C[1] - 12} className="triangles-nom">C</text>
        <line x1="70" y1="305" x2="370" y2="305" className="triangles-table" />
        {dechires.map((i) => {
          const d = secteur(220, 305, 70, pose, pose + coins[i].exact)
          pose += coins[i].exact
          return <path key={i} d={d} fill={TEINTES_COINS[i]} fillOpacity="0.85" stroke="#0b1030" strokeWidth="1.5" />
        })}
        <circle cx="220" cy="305" r="3.5" fill="#e8ecff" />
      </svg>
      <div className="triangles-cote">
        <label className="triangles-curseur">Déplace le sommet C pour changer la forme du triangle
          <input type="range" min="20" max="420" step="10" value={x} onChange={(e) => { setX(Number(e.target.value)); setDechires([]) }} />
        </label>
        <div className="triangles-jetons">
          {coins.map((k, i) => <button key={k.nom} className={`jeton ${dechires.includes(i) ? 'pose' : ''}`} disabled={dechires.includes(i)} style={{ borderColor: TEINTES_COINS[i] }} onClick={() => dechirer(i)}>Coin {k.nom} : {k.mesure}°</button>)}
        </div>
        {!tout && <p className="discret">Clique sur chaque coin pour le déchirer et le poser sur la table, contre les autres.</p>}
        {tout && <p className="defi">Les trois coins se touchent et s'alignent sur le bord de la table. {finis.length < 2 ? 'Est-ce un hasard ? Change la forme du triangle et recommence.' : 'Et cela marche encore avec ce triangle.'}</p>}
        <ul className="a-faire">
          <li className={finis.length >= 1 ? 'fait' : ''}>Déchirer les trois coins d'un premier triangle</li>
          <li className={finis.length >= 2 ? 'fait' : ''}>Recommencer avec un triangle d'une autre forme</li>
        </ul>
        {finis.length >= 2 && (
          <div className="saisie">
            <label>{a}° + {b}° + {c}° = <input value={rep} onChange={(e) => valider(e.target.value)} aria-label="Somme des trois angles" disabled={gagne} /> °</label>
          </div>
        )}
        {gagne && <p className="defi">Les trois coins forment un angle plat : 180°. C'est vrai pour tous les triangles, et tu vas bientôt savoir le démontrer.</p>}
      </div>
    </div>
  )
}

// ───────────── Mission 2 : le triangle se ferme-t-il ? ─────────────

function Reglage({ nom, v, set }: { nom: string; v: number; set: (v: number) => void }) {
  return (
    <div className="reglage">
      <span>{nom}</span>
      <button className="touche" onClick={() => set(Math.max(1, v - 1))} aria-label={`Raccourcir : ${nom}`}>−</button>
      <b>{v} m</b>
      <button className="touche" onClick={() => set(Math.min(9, v + 1))} aria-label={`Allonger : ${nom}`}>+</button>
    </div>
  )
}

const REGLES = ['plus petite que 10', 'égale à 10', 'plus grande que 10']

export function Fermeture({ onFait }: Props) {
  const [b, setB] = useState(3)
  const [c, setC] = useState(4)
  const [teste, setTeste] = useState(false)
  const [essais, setEssais] = useState<{ b: number; c: number }[]>([])
  const [choisi, setChoisi] = useState<string | null>(null)
  const etat = (p: number, q: number) => (p + q > 10 ? 'ferme' : p + q === 10 ? 'plat' : 'ouvert')
  const vus = { ferme: essais.some((e) => etat(e.b, e.c) === 'ferme'), ouvert: essais.some((e) => etat(e.b, e.c) === 'ouvert'), plat: essais.some((e) => etat(e.b, e.c) === 'plat') }
  const pret = vus.ferme && vus.ouvert && vus.plat
  const u = 22, ax = 110, ay = 215, bx = ax + 10 * u
  const e = etat(b, c)
  // Les extrémités des deux poutres mobiles : elles se rejoignent en C quand le triangle se ferme.
  const xc = (b * b - c * c + 100) / 20, yc = Math.sqrt(Math.max(0, b * b - xc * xc))
  const boutB = !teste ? [ax, ay - b * u] : e === 'ferme' ? [ax + xc * u, ay - yc * u] : e === 'plat' ? [ax + b * u, ay - 5] : [ax + b * u * 0.94, ay - b * u * 0.34]
  const boutC = !teste ? [bx, ay - c * u] : e === 'ferme' ? boutB : e === 'plat' ? [bx - c * u, ay - 5] : [bx - c * u * 0.94, ay - c * u * 0.34]
  function regler(f: () => void) { f(); setTeste(false) }
  function tester() {
    setTeste(true)
    e === 'ferme' ? sons.juste() : sons.clic()
    if (!essais.some((x) => x.b === b && x.c === c)) setEssais([...essais, { b, c }].slice(-6))
  }
  return (
    <div className="triangles-manip">
      <svg viewBox="0 0 440 250" className="triangles-dessin" role="img" aria-label="Trois poutres à assembler">
        <line x1={ax} y1={ay} x2={bx} y2={ay} className="triangles-poutre" />
        <text x={(ax + bx) / 2} y={ay + 24} className="triangles-cote-txt">10 m</text>
        <line x1={ax} y1={ay} x2={boutB[0]} y2={boutB[1]} className={`triangles-poutre ${teste ? e : 'attente'}`} />
        <line x1={bx} y1={ay} x2={boutC[0]} y2={boutC[1]} className={`triangles-poutre ${teste ? e : 'attente'}`} />
        <text x={(ax + boutB[0]) / 2 - 20} y={(ay + boutB[1]) / 2 - 8} className="triangles-cote-txt">{b} m</text>
        <text x={(bx + boutC[0]) / 2 + 20} y={(ay + boutC[1]) / 2 - 8} className="triangles-cote-txt">{c} m</text>
        <circle cx={ax} cy={ay} r="5" fill="#e8ecff" /><circle cx={bx} cy={ay} r="5" fill="#e8ecff" />
      </svg>
      <div className="triangles-cote">
        <div className="reglages">
          <Reglage nom="Poutre de gauche" v={b} set={(v) => regler(() => setB(v))} />
          <Reglage nom="Poutre de droite" v={c} set={(v) => regler(() => setC(v))} />
        </div>
        {!teste
          ? <button className="bouton" onClick={tester}>Rabattre les deux poutres</button>
          : <p className="defi">{b} + {c} = {b + c}. {e === 'ferme' ? 'Les deux poutres se rejoignent : le triangle se ferme.' : e === 'plat' ? 'Les deux poutres se rejoignent tout juste, couchées sur la grande : c\'est un triangle aplati, pas un vrai triangle.' : 'Même couchées, les deux poutres sont trop courtes : il reste un trou.'}</p>}
        <ul className="a-faire">
          <li className={vus.ferme ? 'fait' : ''}>Trouver un triangle qui se ferme</li>
          <li className={vus.ouvert ? 'fait' : ''}>Trouver des poutres qui ne se rejoignent pas</li>
          <li className={vus.plat ? 'fait' : ''}>Trouver le cas limite : les poutres se rejoignent à plat</li>
        </ul>
        {essais.length > 0 && <p className="discret">Tes essais : {essais.map((x) => `${x.b} + ${x.c} = ${x.b + x.c} (${etat(x.b, x.c) === 'ferme' ? 'fermé' : etat(x.b, x.c) === 'plat' ? 'aplati' : 'ouvert'})`).join(' ; ')}</p>}
        {pret && (
          <>
            <p className="consigne">Le triangle se ferme quand la somme des deux petites poutres est…</p>
            <div className="choix">
              {REGLES.map((r) => (
                <button key={r} className={`choix-btn ${choisi === r && r === REGLES[2] ? 'bon' : ''} ${choisi === r && r !== REGLES[2] ? 'mauvais' : ''}`} disabled={choisi === REGLES[2]} onClick={() => { setChoisi(r); if (r === REGLES[2]) { sons.juste(); onFait() } else sons.faux() }}>{r}</button>
              ))}
            </div>
            {choisi && choisi !== REGLES[2] && <p className="indice">Relis tes essais : que vaut la somme chaque fois que le triangle est « fermé » ?</p>}
            {choisi === REGLES[2] && <p className="defi">Exact : le plus long côté doit être plus court que les deux autres réunis.</p>}
          </>
        )}
      </div>
    </div>
  )
}

// ───────────── Mission 3 : le relais des trois bases ─────────────

const BASES: Pt[] = [[2, 2], [8, 2], [4, 6]]
const NOMS_BASES = ['A', 'B', 'C']
const d2 = (p: Pt, q: Pt) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2
const ETAPES_RELAIS = [
  { i: 0, j: 1, texte: 'Place le relais R à la même distance de A et de B. Trouve trois positions différentes.', bilan: 'Les trois positions sont alignées : elles sont sur la médiatrice de [AB], tracée en vert.' },
  { i: 1, j: 2, texte: 'Même mission pour B et C : trouve trois positions à la même distance des deux.', bilan: 'Elles sont alignées elles aussi, sur la médiatrice de [BC].' },
]

export function Relais({ onFait }: Props) {
  const [r, setR] = useState<Pt | null>(null)
  const [etape, setEtape] = useState(0)
  const [trouves, setTrouves] = useState<Pt[]>([])
  const [gagne, setGagne] = useState(false)
  const complet = etape < 2 && trouves.length >= 3
  function poser(p: Pt) {
    if (gagne) return
    setR(p)
    if (etape < 2) {
      if (complet) return
      const { i, j } = ETAPES_RELAIS[etape]
      if (d2(p, BASES[i]) === d2(p, BASES[j]) && !trouves.some((t) => t[0] === p[0] && t[1] === p[1])) { sons.juste(); setTrouves([...trouves, p]) } else sons.clic()
    } else if (d2(p, BASES[0]) === d2(p, BASES[1]) && d2(p, BASES[1]) === d2(p, BASES[2])) { sons.juste(); setGagne(true); onFait() } else sons.clic()
  }
  const figure: Figure = {
    type: 'geo', vue: [-1, -1, 11, 7], grille: true,
    elements: [
      ...(etape >= 1 || complet ? [{ t: 'droite' as const, a: [5, 0] as Pt, b: [5, 6] as Pt, couleur: 'vert' as const, tirets: true }] : []),
      ...(etape >= 2 || (etape === 1 && complet) ? [{ t: 'droite' as const, a: [3, 1] as Pt, b: [7, 5] as Pt, couleur: 'vert' as const, tirets: true }] : []),
      ...(gagne ? [{ t: 'cercle' as const, c: [5, 3] as Pt, r: Math.sqrt(10), couleur: 'orange' as const }] : []),
      { t: 'polygone', pts: BASES, couleur: 'cyan' },
      ...BASES.map((p, i) => ({ t: 'point' as const, p, nom: NOMS_BASES[i], cote: (i === 2 ? 'n' : i === 0 ? 'so' : 'se') as 'n' | 'so' | 'se', couleur: 'cyan' as const })),
      ...(r ? BASES.map((p) => ({ t: 'segment' as const, a: r, b: p, couleur: 'gris' as const, tirets: true })) : []),
    ],
  }
  return (
    <div>
      <FigureVue figure={figure} placer={gagne ? undefined : poser} marques={[...(etape < 2 ? trouves.map((p) => ({ p, couleur: 'vert' as const })) : []), ...(r ? [{ p: r, couleur: 'orange' as const, nom: 'R' }] : [])]} />
      <div className="mesures">
        {BASES.map((p, i) => <div key={i}><span>Distance R{NOMS_BASES[i]}</span><b>{r ? fmt(Math.round(Math.sqrt(d2(r, p)) * 10) / 10) : '…'}</b></div>)}
      </div>
      {etape < 2 && !complet && <p className="defi">Étape {etape + 1} sur 3 : {ETAPES_RELAIS[etape].texte} ({trouves.length}/3)</p>}
      {complet && (
        <>
          <p className="defi">{ETAPES_RELAIS[etape].bilan}</p>
          <button className="bouton secondaire" onClick={() => { setEtape(etape + 1); setTrouves([]); setR(null) }}>Étape suivante</button>
        </>
      )}
      {etape === 2 && !gagne && <p className="defi">Étape 3 sur 3 : place maintenant le relais à la même distance des trois bases à la fois.</p>}
      {gagne && <p className="defi">Le relais est au croisement des deux médiatrices : à la même distance de A et de B, et à la même distance de B et de C. Le cercle de centre R qui passe par A passe donc aussi par B et par C.</p>}
    </div>
  )
}

// ───────────── Mission 4 : le sommet qui glisse ─────────────

export function Glisse({ onFait }: Props) {
  const [cx, setCx] = useState(3)
  const [h, setH] = useState(4)
  const [positions, setPositions] = useState<number[]>([3])
  const [hauteurs, setHauteurs] = useState<number[]>([4])
  const [rep, setRep] = useState('')
  const [gagne, setGagne] = useState(false)
  const u = 26, ox = 118, oy = 215
  const X = (v: number) => ox + v * u, Y = (v: number) => oy - v * u
  const dehors = positions.some((p) => p < 0 || p > 8)
  const pret = positions.length >= 4 && dehors && hauteurs.length >= 2
  function glisser(v: number) { setCx(v); if (!positions.includes(v)) setPositions([...positions, v]) }
  function hausser(v: number) { setH(v); if (!hauteurs.includes(v)) setHauteurs([...hauteurs, v]) }
  function valider(v: string) {
    setRep(v)
    if (lire(v) === 30 && !gagne) { sons.juste(); setGagne(true); onFait() }
  }
  return (
    <div className="triangles-manip">
      <svg viewBox="0 0 440 250" className="triangles-dessin" role="img" aria-label="Un triangle dont le sommet glisse parallèlement à la base">
        {Array.from({ length: 17 }, (_, i) => <line key={`v${i}`} x1={X(i - 4)} x2={X(i - 4)} y1={Y(0)} y2={Y(7)} className="triangles-quadrillage" />)}
        {Array.from({ length: 8 }, (_, i) => <line key={`h${i}`} x1={X(-4)} x2={X(12)} y1={Y(i)} y2={Y(i)} className="triangles-quadrillage" />)}
        <rect x={X(0)} y={Y(h)} width={8 * u} height={h * u} className="triangles-rectangle" />
        <line x1={X(-4)} x2={X(12)} y1={Y(h)} y2={Y(h)} className="triangles-rail" />
        <polygon points={`${X(0)},${Y(0)} ${X(8)},${Y(0)} ${X(cx)},${Y(h)}`} className="triangles-voile" />
        <line x1={X(cx)} y1={Y(h)} x2={X(cx)} y2={Y(0)} className="triangles-hauteur" />
        {(cx < 0 || cx > 8) && <line x1={X(cx)} y1={Y(0)} x2={X(cx < 0 ? 0 : 8)} y2={Y(0)} className="triangles-hauteur" />}
        <path d={`M ${X(cx) + 8} ${Y(0)} v -8 h -8`} className="triangles-hauteur" fill="none" />
        <text x={X(0) - 12} y={Y(0) + 18} className="triangles-nom">A</text>
        <text x={X(8) + 12} y={Y(0) + 18} className="triangles-nom">B</text>
        <text x={X(cx)} y={Y(h) - 10} className="triangles-nom">C</text>
        <text x={X(4)} y={Y(0) + 20} className="triangles-cote-txt">base : 8</text>
      </svg>
      <div className="triangles-cote">
        <label className="triangles-curseur">Fais glisser le sommet C, parallèlement à la base
          <input type="range" min="-4" max="12" step="1" value={cx} onChange={(e) => glisser(Number(e.target.value))} />
        </label>
        <div className="reglages">
          <div className="reglage">
            <span>Hauteur du triangle</span>
            <button className="touche" onClick={() => hausser(Math.max(2, h - 1))} aria-label="Diminuer la hauteur">−</button>
            <b>{h}</b>
            <button className="touche" onClick={() => hausser(Math.min(7, h + 1))} aria-label="Augmenter la hauteur">+</button>
          </div>
        </div>
        <div className="mesures">
          <div><span>Aire du triangle (carreaux)</span><b>{fmt((8 * h) / 2)}</b></div>
          <div><span>Aire du rectangle en pointillés</span><b>{8 * h}</b></div>
        </div>
        <ul className="a-faire">
          <li className={positions.length >= 4 ? 'fait' : ''}>Essayer quatre positions différentes de C ({Math.min(positions.length, 4)}/4)</li>
          <li className={dehors ? 'fait' : ''}>Faire sortir C au-delà de la base : le triangle penche</li>
          <li className={hauteurs.length >= 2 ? 'fait' : ''}>Changer la hauteur et comparer les deux aires</li>
        </ul>
        {pret && (
          <div className="saisie">
            <label>À toi de prévoir. Base 10, hauteur 6 : aire du triangle = <input value={rep} onChange={(e) => valider(e.target.value)} aria-label="Aire du triangle" disabled={gagne} /></label>
          </div>
        )}
        {pret && !gagne && lire(rep) === 60 && <p className="indice">60, c'est l'aire du rectangle. Et le triangle ?</p>}
        {gagne && <p className="defi">Tant que la base et la hauteur ne changent pas, l'aire ne change pas. Et le triangle vaut toujours la moitié du rectangle : base × hauteur ÷ 2.</p>}
      </div>
    </div>
  )
}

// ───────────── Mission 5 : le trait qui partage ─────────────

const PLAQUES: Pt[] = [[3, 7], [9, 5], [14, 6]]
const REPONSES_PARTAGE = ['Au milieu du côté [BC]', 'Au pied de la hauteur issue de A', 'Juste en dessous du sommet A']

export function Partage({ onFait }: Props) {
  const [n, setN] = useState(0)
  const [t, setT] = useState(2)
  const [reussis, setReussis] = useState<number[]>([])
  const [choisi, setChoisi] = useState<string | null>(null)
  const [ax, ah] = PLAQUES[n]
  const u = 24, ox = 60, oy = 215
  const X = (v: number) => ox + v * u, Y = (v: number) => oy - v * u
  const gauche = (t * ah) / 2, droite = ((12 - t) * ah) / 2
  const egal = t === 6
  function deplacer(v: number) {
    setT(v)
    if (v === 6 && !reussis.includes(n)) { sons.juste(); setReussis([...reussis, n]) }
  }
  return (
    <div className="triangles-manip">
      <svg viewBox="0 0 440 250" className="triangles-dessin" role="img" aria-label="Un triangle partagé en deux par un trait qui part du sommet A">
        <polygon points={`${X(ax)},${Y(ah)} ${X(0)},${Y(0)} ${X(t)},${Y(0)}`} className="triangles-part une" />
        <polygon points={`${X(ax)},${Y(ah)} ${X(t)},${Y(0)} ${X(12)},${Y(0)}`} className="triangles-part deux" />
        <polygon points={`${X(ax)},${Y(ah)} ${X(0)},${Y(0)} ${X(12)},${Y(0)}`} className="triangles-trait" />
        <line x1={X(ax)} y1={Y(ah)} x2={X(t)} y2={Y(0)} className="triangles-coupe" />
        {egal && <line x1={X(ax)} y1={Y(ah)} x2={X(ax)} y2={Y(0)} className="triangles-hauteur" />}
        {egal && ax > 12 && <line x1={X(12)} y1={Y(0)} x2={X(ax)} y2={Y(0)} className="triangles-hauteur" />}
        <text x={X(ax)} y={Y(ah) - 10} className="triangles-nom">A</text>
        <text x={X(0) - 12} y={Y(0) + 18} className="triangles-nom">B</text>
        <text x={X(12) + 12} y={Y(0) + 18} className="triangles-nom">C</text>
        <text x={X(t)} y={Y(0) + 20} className="triangles-nom">M</text>
      </svg>
      <div className="triangles-cote">
        <label className="triangles-curseur">Déplace le point M sur le côté [BC]
          <input type="range" min="1" max="11" step="1" value={t} onChange={(e) => deplacer(Number(e.target.value))} />
        </label>
        <div className="mesures">
          <div><span>Aire du triangle ABM</span><b>{fmt(gauche)}</b></div>
          <div><span>Aire du triangle AMC</span><b>{fmt(droite)}</b></div>
        </div>
        <p className="discret">BM = {t} et MC = {12 - t}.{egal ? ' Les pointillés montrent la hauteur issue de A : elle sert aux deux triangles.' : ''}</p>
        <ul className="a-faire">
          <li className={reussis.length >= 1 ? 'fait' : ''}>Partager une première plaque en deux aires égales</li>
          <li className={reussis.length >= 2 ? 'fait' : ''}>Réussir avec une plaque d'une autre forme</li>
        </ul>
        <button className="bouton secondaire" onClick={() => { setN((n + 1) % PLAQUES.length); setT(n === 0 ? 9 : 3) }}>Changer de plaque</button>
        {reussis.length >= 2 && (
          <>
            <p className="consigne">Où se trouve M quand les deux aires sont égales ?</p>
            <div className="choix">
              {REPONSES_PARTAGE.map((r) => (
                <button key={r} className={`choix-btn ${choisi === r && r === REPONSES_PARTAGE[0] ? 'bon' : ''} ${choisi === r && r !== REPONSES_PARTAGE[0] ? 'mauvais' : ''}`} disabled={choisi === REPONSES_PARTAGE[0]} onClick={() => { setChoisi(r); if (r === REPONSES_PARTAGE[0]) { sons.juste(); onFait() } else sons.faux() }}>{r}</button>
              ))}
            </div>
            {choisi && choisi !== REPONSES_PARTAGE[0] && <p className="indice">Regarde les longueurs BM et MC au moment où les aires sont égales. Et essaie la troisième plaque : A n'est même pas au-dessus de [BC].</p>}
            {choisi === REPONSES_PARTAGE[0] && <p className="defi">Oui : le trait qui joint un sommet au milieu du côté opposé s'appelle une médiane. Elle partage toujours le triangle en deux triangles de même aire.</p>}
          </>
        )}
      </div>
    </div>
  )
}

export const WIDGETS: Record<string, Manipulation> = {
  'triangles-coins': Coins, 'triangles-fermeture': Fermeture, 'triangles-relais': Relais, 'triangles-aire': Glisse, 'triangles-mediane': Partage,
}
