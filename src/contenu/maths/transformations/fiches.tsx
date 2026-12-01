// Chapitre « Transformations » : les fiches à imprimer (format A4, noir sur blanc).

import type { ReactNode } from 'react'
import type { FicheAImprimer } from '../../types'
import './styles.css'

type P = [number, number]
const NOIR = '#111'

/** Un point marqué d'une petite croix, avec son nom. */
function Croix({ p, nom, dx = 8, dy = -8 }: { p: P; nom?: string; dx?: number; dy?: number }) {
  return (
    <g>
      <path d={`M ${p[0] - 4} ${p[1] - 4} l 8 8 M ${p[0] + 4} ${p[1] - 4} l -8 8`} stroke={NOIR} strokeWidth="1.3" />
      {nom && <text x={p[0] + dx} y={p[1] + dy} fontSize="15" fontStyle="italic" fill={NOIR}>{nom}</text>}
    </g>
  )
}

/** Un arc de cercle de centre c, de rayon r, de l'angle a1 à l'angle a2 (en degrés, dans le sens des aiguilles d'une montre à l'écran). */
function arc(c: P, r: number, a1: number, a2: number): string {
  const pt = (a: number) => `${(c[0] + r * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(c[1] + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`
  return `M ${pt(a1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${pt(a2)}`
}

/** Deux petits traits de codage au milieu du segment [a b]. */
function Codage({ a, b }: { a: P; b: P }) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, n = Math.hypot(b[0] - a[0], b[1] - a[1])
  const tx = (b[0] - a[0]) / n, ty = (b[1] - a[1]) / n
  return <>{[-2.5, 2.5].map((d) => <line key={d} x1={mx + tx * d + ty * 6} y1={my + ty * d - tx * 6} x2={mx + tx * d - ty * 6} y2={my + ty * d + tx * 6} stroke={NOIR} strokeWidth="1.2" />)}</>
}

function Etape({ n, texte, children }: { n: number; texte: string; children: ReactNode }) {
  return (
    <div>
      <svg viewBox="0 0 210 120">{children}</svg>
      <p><b>{n}.</b> {texte}</p>
    </div>
  )
}

function Zone({ hauteur, children }: { hauteur: number; children: ReactNode }) {
  return <svg viewBox={`0 0 680 ${hauteur}`} className="transformations-zone">{children}</svg>
}

function FicheConstructions() {
  // La méthode, sur un exemple : A, O, puis A′ de l'autre côté de O, à la même distance.
  const A: P = [40, 85], O: P = [105, 60], A2: P = [170, 35], bout: P = [200, 23.5]
  const r = Math.hypot(O[0] - A[0], O[1] - A[1])
  const rayon = <line x1={A[0]} y1={A[1]} x2={bout[0]} y2={bout[1]} stroke={NOIR} strokeWidth="1.2" />
  return (
    <>
      <h1>Construire un symétrique à la règle et au compas</h1>
      <p className="fiche-meta">Transformations · mission 1 · matériel : règle, compas, crayon bien taillé. Laisse tes traits de construction visibles.</p>

      <h2>La méthode : le symétrique du point A par rapport au point O</h2>
      <div className="transformations-etapes">
        <Etape n={1} texte="Trace la demi-droite [AO) : elle part de A, passe par O et continue.">
          {rayon}<Croix p={A} nom="A" dx={-16} dy={-6} /><Croix p={O} nom="O" dx={-4} dy={-10} />
        </Etape>
        <Etape n={2} texte="Pique le compas sur O et ouvre-le jusqu'à A : tu as pris la longueur OA.">
          {rayon}<Croix p={A} nom="A" dx={-16} dy={-6} /><Croix p={O} nom="O" dx={-4} dy={-10} />
          <path d={arc(O, r, 143, 175)} fill="none" stroke={NOIR} strokeWidth="1" strokeDasharray="4 3" />
        </Etape>
        <Etape n={3} texte="Sans changer l'ouverture, trace un arc de l'autre côté de O : il coupe la demi-droite en A′.">
          {rayon}<Croix p={A} nom="A" dx={-16} dy={-6} /><Croix p={O} nom="O" dx={-4} dy={-10} />
          <path d={arc(O, r, -42, 2)} fill="none" stroke={NOIR} strokeWidth="1" />
          <Croix p={A2} nom="A′" dx={12} dy={22} /><Codage a={A} b={O} /><Codage a={O} b={A2} />
        </Etape>
      </div>
      <p>À la fin, O est le milieu du segment [AA′] : on code les deux longueurs égales avec le même petit signe.</p>

      <h2>1. Le symétrique d'un point</h2>
      <p>Construis les points A′, B′ et C′, symétriques des points A, B et C par rapport au point O.</p>
      <Zone hauteur={200}>
        <Croix p={[340, 100]} nom="O" /><Croix p={[150, 60]} nom="A" /><Croix p={[260, 165]} nom="B" /><Croix p={[470, 150]} nom="C" />
      </Zone>

      <h2>2. Le symétrique d'un segment</h2>
      <p>Construis les symétriques E′ et F′ des deux extrémités, puis trace le segment [E′F′].</p>
      <Zone hauteur={190}>
        <line x1="120" y1="50" x2="260" y2="140" stroke={NOIR} strokeWidth="1.3" />
        <Croix p={[120, 50]} nom="E" dx={-18} /><Croix p={[260, 140]} nom="F" dx={-4} dy={22} /><Croix p={[340, 95]} nom="O" />
      </Zone>
      <p>Mesure : EF = ……… cm et E′F′ = ……… cm. Que remarques-tu ? ………………………………………………………</p>
      <p>Les droites (EF) et (E′F′) semblent ……………………………… (vérifie avec ton équerre et ta règle).</p>

      <h2 className="transformations-saut">3. Le symétrique d'un triangle</h2>
      <p>Construis les symétriques R′, S′ et T′ des trois sommets, puis trace le triangle R′S′T′.</p>
      <Zone hauteur={230}>
        <polygon points="130,155 270,175 190,55" fill="none" stroke={NOIR} strokeWidth="1.3" />
        <text x="112" y="168" fontSize="15" fontStyle="italic">R</text><text x="276" y="190" fontSize="15" fontStyle="italic">S</text><text x="184" y="46" fontSize="15" fontStyle="italic">T</text>
        <Croix p={[340, 115]} nom="O" />
      </Zone>
      <p>Mesure les trois côtés de chaque triangle, puis l'angle de sommet R et l'angle de sommet R′ avec ton rapporteur.</p>
      <table className="transformations-chasse">
        <thead><tr><th>Triangle RST</th><th>RS = ……… cm</th><th>ST = ……… cm</th><th>RT = ……… cm</th><th>angle de sommet R : ………°</th></tr></thead>
        <tbody><tr><th>Triangle R′S′T′</th><td>R′S′ = ……… cm</td><td>S′T′ = ……… cm</td><td>R′T′ = ……… cm</td><td>angle de sommet R′ : ………°</td></tr></tbody>
      </table>
      <p>Ma conclusion, en une phrase :</p>
      <div className="fiche-lignes" style={{ height: 64 }} />

      <h2>4. Défi : retrouve le centre</h2>
      <p>Le triangle U′V′W′ est le symétrique du triangle UVW par rapport à un point O qui a été effacé. Retrouve O en traçant seulement deux segments.</p>
      <Zone hauteur={200}>
        <polygon points="100,45 220,65 140,155" fill="none" stroke={NOIR} strokeWidth="1.3" />
        <polygon points="560,155 440,135 520,45" fill="none" stroke={NOIR} strokeWidth="1.3" />
        <text x="84" y="40" fontSize="15" fontStyle="italic">U</text><text x="226" y="62" fontSize="15" fontStyle="italic">V</text><text x="128" y="174" fontSize="15" fontStyle="italic">W</text>
        <text x="566" y="170" fontSize="15" fontStyle="italic">U′</text><text x="416" y="140" fontSize="15" fontStyle="italic">V′</text><text x="524" y="38" fontSize="15" fontStyle="italic">W′</text>
      </Zone>
      <p>J'explique ma méthode :</p>
      <div className="fiche-lignes" />
    </>
  )
}

function FicheChasse() {
  const lignes = ['Une carte à jouer : ……………………', 'Une lettre majuscule : ………', 'Un logo : ……………………', '', '', '']
  return (
    <>
      <h1>La chasse aux symétries</h1>
      <p className="fiche-meta">Transformations · fin du chapitre · matériel : un jeu de cartes, des objets de la maison, une règle</p>

      <h2>1. Ce que je retiens (à compléter de mémoire, puis à corriger avec le cahier)</h2>
      <p>La symétrie centrale s'appelle aussi le ……………………………… : on fait tourner la figure autour d'un point, le ………………</p>
      <p>Le symétrique d'un point A par rapport à O est le point A′ tel que O soit le ……………… du segment ………</p>
      <p>Le demi-tour conserve les ………………………, les ……………………… et les ………………………</p>
      <p>Une droite et sa symétrique par rapport à un point sont ………………………………</p>
      <p>Une figure a un centre de symétrie quand ………………………………………………………………………………………</p>

      <h2>2. L'enquête dans la maison</h2>
      <p>Cherche six objets ou dessins. Pour chacun, fais le test du pliage (axe) et le test du demi-tour (centre).</p>
      <table className="transformations-chasse">
        <thead><tr><th style={{ width: '38%' }}>Objet ou dessin</th><th>Un axe de symétrie ?</th><th>Un centre de symétrie ?</th><th style={{ width: '24%' }}>Comment je l'ai vérifié</th></tr></thead>
        <tbody>{lignes.map((l, i) => <tr key={i}><td>{l}</td><td /><td /><td /></tr>)}</tbody>
      </table>

      <h2>3. Le jeu de cartes</h2>
      <p>Étale les cartes d'une seule couleur (les cœurs, par exemple). Fais faire un demi-tour à chacune : lesquelles sont exactement les mêmes qu'avant, lesquelles ont changé ? Regarde bien le sens de chaque petit dessin.</p>
      <p>Exactement les mêmes : ……………………………………………… Changées : ………………………………………………</p>

      <h2>4. Mon blason</h2>
      <p>Dessine un motif dans la partie gauche du quadrillage, puis construis son symétrique par rapport au point O. Ton blason aura alors un centre de symétrie : vérifie en tournant la feuille d'un demi-tour.</p>
      <svg viewBox="0 0 680 330" className="transformations-zone">
        {Array.from({ length: 17 }, (_, i) => <line key={`v${i}`} x1={20 + i * 40} x2={20 + i * 40} y1="5" y2="325" stroke="#bbb" strokeWidth="0.7" />)}
        {Array.from({ length: 9 }, (_, i) => <line key={`h${i}`} x1="20" x2="660" y1={5 + i * 40} y2={5 + i * 40} stroke="#bbb" strokeWidth="0.7" />)}
        <Croix p={[340, 165]} nom="O" />
      </svg>
    </>
  )
}

export const FICHES: Record<string, FicheAImprimer> = {
  'transformations-constructions': { titre: 'Construire un symétrique à la règle et au compas', mission: 'Mission 1', vue: FicheConstructions },
  'transformations-chasse': { titre: 'La chasse aux symétries', mission: 'Fin du chapitre', vue: FicheChasse },
}
