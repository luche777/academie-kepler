// Les manipulations de découverte du chapitre « Représentation de l'espace ».
// Chacune prévient la mission quand l'élève est allé au bout (onFait).

import { useState, type ReactElement } from 'react'
import { lire } from '../../../moteur/nombres'
import { sons } from '../../../moteur/sons'
import './styles.css'

type Props = { onFait: () => void }

// ───────────── Mission 1 : le patron qui se replie ─────────────

type V3 = [number, number, number]
/** Une face du patron posé à plat : un rectangle, et le numéro de la face à laquelle il est attaché (−1 pour le fond). */
interface Face { x: number; y: number; w: number; h: number; mere: number }

/** Fait tourner un point de l'angle t autour du pli qui relie la face f à sa face mère m. */
function tourner([x, y, z]: V3, f: Face, m: Face, t: number): V3 {
  const c = Math.cos(t), s = Math.sin(t)
  if (f.x === m.x + m.w) { const d = x - f.x; return [f.x + d * c - z * s, y, d * s + z * c] }
  if (f.x + f.w === m.x) { const d = m.x - x; return [m.x - d * c + z * s, y, d * s + z * c] }
  if (f.y === m.y + m.h) { const d = y - f.y; return [x, f.y + d * c - z * s, d * s + z * c] }
  const d = m.y - y
  return [x, m.y - d * c + z * s, d * s + z * c]
}

/** Les quatre coins d'une face quand tous les plis sont fermés de l'angle t. */
export function coins(faces: Face[], i: number, t: number): V3[] {
  const f = faces[i]
  let pts: V3[] = [[f.x, f.y, 0], [f.x + f.w, f.y, 0], [f.x + f.w, f.y + f.h, 0], [f.x, f.y + f.h, 0]]
  for (let k = i; faces[k].mere >= 0; k = faces[k].mere) pts = pts.map((p) => tourner(p, faces[k], faces[faces[k].mere], t))
  return pts
}

// Le pavé mesure 4 sur 3 sur 2. A est le fond ; B, C et D s'enroulent autour ; E et F sont les deux rabats.
const TOUR: Face[] = [{ x: 2, y: 0, w: 4, h: 3, mere: -1 }, { x: 0, y: 0, w: 2, h: 3, mere: 0 }, { x: 6, y: 0, w: 2, h: 3, mere: 0 }, { x: 8, y: 0, w: 4, h: 3, mere: 2 }]
export const PATRONS: { faces: Face[]; question: string; choix: string[]; bon: string; bilan: string }[] = [
  {
    faces: [...TOUR, { x: 2, y: -2, w: 4, h: 2, mere: 0 }, { x: 2, y: 3, w: 4, h: 2, mere: 0 }],
    question: 'Ce patron va se replier en pavé droit. À ton avis, quelle face viendra juste en face du fond A ?',
    choix: ['B', 'C', 'D', 'E', 'F'], bon: 'D',
    bilan: 'La face D se rabat par-dessus : elle arrive juste en face du fond A. Ces deux faces identiques sont opposées, elles ne se touchent pas. C\'est pareil pour B et C, et pour E et F.',
  },
  {
    faces: [...TOUR, { x: 2, y: 3, w: 4, h: 2, mere: 0 }, { x: 8, y: 3, w: 4, h: 2, mere: 3 }],
    question: 'Voici les six mêmes faces, assemblées autrement. À ton avis, cet assemblage se refermera-t-il en pavé droit ?',
    choix: ['Oui', 'Non'], bon: 'Non',
    bilan: 'Les faces E et F se rabattent toutes les deux à l\'arrière : elles se recouvrent, et le devant reste ouvert. Avoir les six bonnes faces ne suffit pas : il faut qu\'elles soient bien placées.',
  },
  {
    faces: [...TOUR, { x: 0, y: 3, w: 2, h: 4, mere: 1 }, { x: 8, y: -2, w: 4, h: 2, mere: 3 }],
    question: 'Dernier assemblage, avec une forme bizarre. Se refermera-t-il en pavé droit ?',
    choix: ['Oui', 'Non'], bon: 'Oui',
    bilan: 'Le pavé se ferme. Un même pavé droit a plusieurs patrons : pour savoir si un assemblage en est un, il faut le plier dans sa tête et vérifier que chaque face trouve sa place.',
  },
]
const TEINTES = ['#4fd8ff', '#ffb347', '#4ade80', '#f472b6', '#fde047', '#a78bfa']
const CRANS = 4

export function PatronQuiSePlie({ onFait }: Props) {
  const [k, setK] = useState(0)
  const [cran, setCran] = useState(0)
  const [avis, setAvis] = useState<string | null>(null)
  const p = PATRONS[k]
  const fini = cran === CRANS
  const c = cran / CRANS, t = (c * Math.PI) / 2
  // Plus le patron se ferme, plus on le regarde de côté : à plat on le voit de dessus, plié on le voit en perspective cavalière.
  // On s'approche aussi un peu, pour que le pavé fermé ne paraisse pas minuscule.
  const zoom = 34 + 14 * c
  const ecran = ([x, y, z]: V3) => `${36 + zoom * (x + 0.38 * c * y)},${296 - zoom * ((1 - 0.68 * c) * y + c * z)}`
  const dessin = p.faces
    .map((_, i) => {
      const pts = coins(p.faces, i, t)
      const g = [0, 1, 2].map((n) => pts.reduce((s, q) => s + q[n], 0) / 4) as V3
      return { i, pts, g, pres: -g[1] + 0.6 * g[0] + 0.6 * g[2] }
    })
    .sort((a, b) => a.pres - b.pres)
  function plier() {
    sons.clic()
    if (cran + 1 === CRANS) { avis === p.bon ? sons.juste() : sons.faux(); if (k === PATRONS.length - 1) onFait() }
    setCran(cran + 1)
  }
  return (
    <div className="espace-pliage">
      <p className="discret">Assemblage {k + 1} sur {PATRONS.length}</p>
      <svg viewBox="0 0 480 372" role="img" aria-label="Patron en cours de pliage">
        {dessin.map((f) => (
          <g key={f.i}>
            <polygon points={f.pts.map(ecran).join(' ')} fill={TEINTES[f.i]} fillOpacity="0.82" stroke="#0b1030" strokeWidth="2" strokeLinejoin="round" />
            <text x={ecran(f.g).split(',')[0]} y={Number(ecran(f.g).split(',')[1]) + 6} textAnchor="middle" className="espace-lettre">{'ABCDEF'[f.i]}</text>
          </g>
        ))}
      </svg>
      {avis === null ? (
        <>
          <p className="consigne">{p.question}</p>
          <div className="choix">
            {p.choix.map((x) => <button key={x} className="choix-btn" onClick={() => { sons.clic(); setAvis(x) }}>{x}</button>)}
          </div>
        </>
      ) : !fini ? (
        <>
          <p className="defi">Ta prédiction : {avis}. Plie le patron, cran après cran, pour vérifier.</p>
          <button className="bouton" onClick={plier}>Plier un peu plus ({cran}/{CRANS})</button>
        </>
      ) : (
        <div className="retour">
          <p className="retour-titre">{avis === p.bon ? 'Bien vu !' : `Ce n'était pas « ${avis} » : regarde bien le pavé.`}</p>
          <p>{p.bilan}</p>
          <div className="pied">
            <button className="bouton secondaire" onClick={() => setCran(0)}>Revoir le pliage</button>
            {k + 1 < PATRONS.length && <button className="bouton" onClick={() => { setK(k + 1); setCran(0); setAvis(null) }}>Assemblage suivant</button>}
          </div>
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 2 : remplir une boîte, couche par couche ─────────────

const BOITES = [{ L: 4, l: 3, h: 2, guide: true }, { L: 5, l: 2, h: 3, guide: true }, { L: 6, l: 4, h: 5, guide: false }]

function Boite({ L, l, h, couches }: { L: number; l: number; h: number; couches: number }) {
  const a = 30, dx = 13, dy = 10
  const W = L * a + l * dx + 32, H = h * a + l * dy + 32
  /** Le point de la boîte situé c cubes vers la droite, r cubes vers le fond et z cubes vers le haut. */
  const pt = (c: number, r: number, z: number) => `${16 + c * a + r * dx},${H - 16 - z * a - r * dy}`
  const quad = (p: string[], cle: string, classe: string) => <polygon key={cle} points={p.join(' ')} className={classe} />
  const formes: ReactElement[] = []
  const suite = (n: number) => Array.from({ length: n }, (_, i) => i)
  if (couches === 0) for (const r of suite(l)) for (const c of suite(L)) formes.push(quad([pt(c, r, 0), pt(c + 1, r, 0), pt(c + 1, r + 1, 0), pt(c, r + 1, 0)], `s${r}-${c}`, 'espace-case'))
  else {
    for (const r of suite(l)) for (const c of suite(L)) formes.push(quad([pt(c, r, couches), pt(c + 1, r, couches), pt(c + 1, r + 1, couches), pt(c, r + 1, couches)], `d${r}-${c}`, 'espace-cube dessus'))
    for (const z of suite(couches)) for (const c of suite(L)) formes.push(quad([pt(c, 0, z), pt(c + 1, 0, z), pt(c + 1, 0, z + 1), pt(c, 0, z + 1)], `f${z}-${c}`, 'espace-cube face'))
    for (const z of suite(couches)) for (const r of suite(l)) formes.push(quad([pt(L, r, z), pt(L, r + 1, z), pt(L, r + 1, z + 1), pt(L, r, z + 1)], `c${z}-${r}`, 'espace-cube cote'))
  }
  return (
    <svg className="espace-boite" viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: W * 1.5 }} role="img" aria-label="Boîte en forme de pavé droit">
      {formes}
      {couches < h && [
        quad([pt(0, 0, 0), pt(L, 0, 0), pt(L, 0, h), pt(0, 0, h)], 'b1', 'espace-bord'),
        quad([pt(0, 0, h), pt(L, 0, h), pt(L, l, h), pt(0, l, h)], 'b2', 'espace-bord'),
        quad([pt(L, 0, 0), pt(L, l, 0), pt(L, l, h), pt(L, 0, h)], 'b3', 'espace-bord'),
      ]}
    </svg>
  )
}

export function Couches({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [etape, setEtape] = useState(0)
  const [saisie, setSaisie] = useState('')
  const [rate, setRate] = useState(false)
  const b = BOITES[i], fond = b.L * b.l, total = fond * b.h
  const questions = b.guide
    ? [
        { t: `Le fond de la boîte mesure ${b.L} cm sur ${b.l} cm. Combien de cubes de 1 cm d'arête faut-il pour le recouvrir ?`, v: fond, aide: 'Compte les cases d\'une rangée, puis le nombre de rangées.' },
        { t: `La première couche est posée : ${fond} cubes. La boîte est haute de ${b.h} cm. Combien de couches comme celle-ci faut-il en tout pour la remplir ?`, v: b.h, aide: 'Chaque couche de cubes est épaisse de 1 cm.' },
        { t: 'Avant de poser les autres couches : combien de cubes la boîte pleine contiendra-t-elle ?', v: total, aide: `Tu connais le nombre de cubes d'une couche (${fond}) et le nombre de couches (${b.h}).` },
      ]
    : [{ t: `Cette boîte mesure ${b.L} cm sur ${b.l} cm sur ${b.h} cm : trop grande pour compter les cubes un par un. Combien de cubes de 1 cm d'arête contient-elle ?`, v: total, aide: 'Nombre de cubes d\'une couche × nombre de couches.' }]
  const fini = etape >= questions.length
  const couches = fini ? b.h : b.guide && etape >= 1 ? 1 : 0
  function valider() {
    if (lire(saisie) === questions[etape].v) {
      sons.juste(); setSaisie(''); setRate(false); setEtape(etape + 1)
      if (etape + 1 >= questions.length && i === BOITES.length - 1) onFait()
    } else { sons.faux(); setRate(true) }
  }
  return (
    <div className="espace-couches">
      <p className="discret">Boîte {i + 1} sur {BOITES.length} · un cube = 1 cm³</p>
      <Boite L={b.L} l={b.l} h={b.h} couches={couches} />
      {!fini ? (
        <>
          <p className="consigne">{questions[etape].t}</p>
          <form className="saisie" onSubmit={(e) => { e.preventDefault(); if (lire(saisie) !== null) valider() }}>
            <input value={saisie} onChange={(e) => setSaisie(e.target.value)} inputMode="numeric" autoComplete="off" aria-label="Ta réponse" placeholder="Ta réponse" />
            <button className="bouton" disabled={lire(saisie) === null}>Vérifier</button>
          </form>
          {rate && <p className="indice">Pas encore. {questions[etape].aide}</p>}
        </>
      ) : (
        <div className="retour">
          <p className="retour-titre">La boîte est pleine : {total} cubes.</p>
          <p>{fond} cubes par couche × {b.h} couches = {total} cubes de 1 cm³. Le volume de la boîte est {b.L} × {b.l} × {b.h} = {total} cm³.</p>
          {i + 1 < BOITES.length
            ? <button className="bouton" onClick={() => { setI(i + 1); setEtape(0); setRate(false) }}>Boîte suivante</button>
            : <p className="defi">Tu viens de trouver la formule : volume du pavé droit = longueur × largeur × hauteur.</p>}
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 3 : le disque découpé en parts ─────────────

const QUESTIONS_DISQUE = [
  { t: 'Regarde la forme de droite : plus les parts sont fines, plus elle ressemble à un rectangle. Sa hauteur est à peu près égale…', choix: ['au diamètre du disque', 'au rayon r du disque', 'au tour complet du disque'], bon: 'au rayon r du disque', aide: 'Chaque part va du centre du disque jusqu\'à son bord.' },
  { t: 'Le bord du bas est fait de tous les arcs bleus : la moitié du tour du disque. Or le tour complet mesure 2 × π × r. La longueur du « rectangle » vaut donc à peu près…', choix: ['2 × π × r', 'π × r', '2 × r'], bon: 'π × r', aide: 'La moitié de 2 × π × r.' },
  { t: 'Aire d\'un rectangle = longueur × largeur. L\'aire du disque, qui est la même, vaut donc…', choix: ['2 × π × r', 'π × r + r', 'π × r × r'], bon: 'π × r × r', aide: 'Multiplie la longueur (π × r) par la hauteur (r).' },
]

export function DisqueEnParts({ onFait }: Props) {
  const [n, setN] = useState(4)
  const [q, setQ] = useState(0)
  const [rate, setRate] = useState<string | null>(null)
  const R = 85, cx = 105, cy = 118, alpha = (2 * Math.PI) / n
  const w = 2 * R * Math.sin(alpha / 2), hauteur = R * Math.cos(alpha / 2)
  const x0 = 235, haut = 118 - hauteur / 2, bas = haut + hauteur
  const bord = (k: number) => `${cx + R * Math.cos(Math.PI + k * alpha)} ${cy + R * Math.sin(Math.PI + k * alpha)}`
  const parts = Array.from({ length: n }, (_, k) => k)
  const fini = q >= QUESTIONS_DISQUE.length
  function repondre(c: string) {
    if (c === QUESTIONS_DISQUE[q].bon) { sons.juste(); setRate(null); setQ(q + 1); if (q + 1 >= QUESTIONS_DISQUE.length) onFait() } else { sons.faux(); setRate(c) }
  }
  return (
    <div className="espace-disque">
      <svg viewBox="0 0 640 236" role="img" aria-label="Un disque découpé en parts, et les mêmes parts rangées tête-bêche">
        {parts.map((k) => <path key={`d${k}`} d={`M ${cx} ${cy} L ${bord(k)} A ${R} ${R} 0 0 1 ${bord(k + 1)} Z`} className={k < n / 2 ? 'bleu' : 'orange'} />)}
        {parts.slice(0, n / 2).map((j) => (
          <g key={`r${j}`}>
            <path d={`M ${x0 + (j + 0.5) * w} ${haut} L ${x0 + j * w} ${bas} A ${R} ${R} 0 0 0 ${x0 + (j + 1) * w} ${bas} Z`} className="bleu" />
            <path d={`M ${x0 + (j + 1) * w} ${bas} L ${x0 + (j + 0.5) * w} ${haut} A ${R} ${R} 0 0 1 ${x0 + (j + 1.5) * w} ${haut} Z`} className="orange" />
          </g>
        ))}
        <line x1={cx} y1={cy} x2={cx + R} y2={cy} className="rayon" />
        <text x={cx + R / 2} y={cy - 7} textAnchor="middle" className="sombre">r</text>
        <text x={cx} y="226" textAnchor="middle">{n} parts</text>
        <text x={x0 + (n * w) / 4 + w / 4} y="226" textAnchor="middle">les mêmes parts, rangées tête-bêche</text>
      </svg>
      {n < 32 ? (
        <>
          <p className="consigne">Le disque est découpé en {n} parts égales : celles du haut en bleu, celles du bas en orange. À droite, on a rangé les mêmes parts tête-bêche. Les deux formes ont donc la même aire.</p>
          <button className="bouton" onClick={() => { sons.clic(); setN(n * 2) }}>Couper chaque part en deux</button>
        </>
      ) : !fini ? (
        <>
          <p className="discret">Question {q + 1} sur {QUESTIONS_DISQUE.length}</p>
          <p className="consigne">{QUESTIONS_DISQUE[q].t}</p>
          <div className="choix">
            {QUESTIONS_DISQUE[q].choix.map((c) => <button key={c} className={`choix-btn ${rate === c ? 'mauvais' : ''}`} onClick={() => repondre(c)}>{c}</button>)}
          </div>
          {rate && <p className="indice">Pas tout à fait. {QUESTIONS_DISQUE[q].aide}</p>}
        </>
      ) : (
        <p className="defi">Tu viens de retrouver la formule : aire du disque = π × r × r, que l'on écrit π × r². Plus les parts sont fines, plus le « rectangle » est parfait.</p>
      )}
    </div>
  )
}

export const WIDGETS: Record<string, (p: Props) => ReactElement> = {
  'espace-patron': PatronQuiSePlie, 'espace-couches': Couches, 'espace-disque': DisqueEnParts,
}
