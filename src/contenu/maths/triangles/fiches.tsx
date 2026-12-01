// Chapitre « Triangles » : les fiches à imprimer (format A4, noir sur blanc).
// Les tracés à la règle, au compas, à l'équerre et au rapporteur se font ici, pas à l'écran.

import type { ReactNode } from 'react'
import type { FicheAImprimer } from '../../types'

type P = [number, number]

/** Un cadre vide pour tracer. */
function Cadre({ h, children }: { h: number; children?: ReactNode }) {
  return (
    <svg viewBox={`0 0 700 ${h}`} style={{ width: '100%', margin: '6px 0 4px' }}>
      <rect x="1" y="1" width="698" height={h - 2} fill="none" stroke="#999" strokeWidth="1" strokeDasharray="4 4" />
      {children}
    </svg>
  )
}

/** Un triangle tracé d'avance, avec le nom de ses sommets. « noms » : [lettre, décalage horizontal, décalage vertical]. */
function Triangle({ pts, noms }: { pts: P[]; noms: [string, number, number][] }) {
  return (
    <g>
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#111" strokeWidth="1.6" strokeLinejoin="round" />
      {pts.map((p, i) => <text key={i} x={p[0] + noms[i][1]} y={p[1] + noms[i][2]} fontSize="15" textAnchor="middle" fill="#111">{noms[i][0]}</text>)}
    </g>
  )
}

function FicheConstruire() {
  return (
    <>
      <h1>Construire un triangle</h1>
      <p className="fiche-meta">Triangles · mission 2 · matériel : règle graduée, compas, rapporteur, crayon bien taillé</p>
      <p><b>La méthode.</b> Avant chaque tracé, fais un schéma à main levée, sans instruments, et écris-y toutes les données : il te montre par où commencer. Laisse toujours tes traits de construction visibles.</p>
      <svg viewBox="0 0 700 120" style={{ width: '100%' }}>
        <text x="20" y="20" fontSize="13" fill="#111">Exemple de schéma à main levée :</text>
        <path d="M 60 100 Q 150 104 250 98 Q 215 62 160 30 Q 105 68 60 100" fill="none" stroke="#111" strokeWidth="1.4" />
        <text x="48" y="112" fontSize="13">A</text><text x="256" y="110" fontSize="13">B</text><text x="156" y="24" fontSize="13">C</text>
        <text x="150" y="116" fontSize="12" textAnchor="middle">6 cm</text><text x="88" y="60" fontSize="12" textAnchor="middle">4 cm</text><text x="232" y="60" fontSize="12" textAnchor="middle">5 cm</text>
        <text x="330" y="52" fontSize="13" fill="#111">Trois côtés connus : règle, puis compas.</text>
        <text x="330" y="74" fontSize="13" fill="#111">Deux côtés et un angle : règle, rapporteur, règle.</text>
        <text x="330" y="96" fontSize="13" fill="#111">Un côté et deux angles : règle, puis rapporteur deux fois.</text>
      </svg>
      <h2>1. On connaît les trois côtés</h2>
      <p>Construis le triangle ABC tel que AB = 6 cm, AC = 4 cm et BC = 5 cm. Trace [AB]. Puis, au compas : un arc de centre A et de rayon 4 cm, un arc de centre B et de rayon 5 cm. Le point C est à leur intersection.</p>
      <Cadre h={215} />
      <h2>2. On connaît deux côtés et l'angle entre eux</h2>
      <p>Construis le triangle DEF tel que DE = 7 cm, DF = 5 cm et l'angle de sommet D mesure 50°. Trace [DE]. Au rapporteur, trace une demi-droite d'origine D qui fait 50° avec [DE). Place F sur cette demi-droite, à 5 cm de D.</p>
      <Cadre h={215} />
      <h2>3. On connaît un côté et deux angles</h2>
      <p>Construis le triangle RST tel que RS = 6 cm, l'angle de sommet R mesure 40° et l'angle de sommet S mesure 65°. Avant de tracer, calcule l'angle de sommet T : 180° − ……… − ……… = ………</p>
      <Cadre h={215} />
      <p>Vérifie au rapporteur l'angle de sommet T de ta figure. Trouves-tu la valeur calculée, à un degré près ? ………</p>
      <h2>4. Mission impossible</h2>
      <p>Essaie de construire un triangle dont les côtés mesurent 9 cm, 4 cm et 3 cm : trace le côté de 9 cm, puis les deux arcs de cercle.</p>
      <Cadre h={130} />
      <p>Que se passe-t-il ? Explique pourquoi avec un calcul.</p>
      <div className="fiche-lignes" />
      <h2>5. L'expérience des trois coins</h2>
      <p>Sur une feuille de brouillon, trace un grand triangle quelconque à la règle. Colorie ses trois coins de trois couleurs, découpe le triangle, puis déchire les trois coins. Colle-les ci-dessous, côte à côte, les trois pointes au même endroit. Qu'obtiens-tu ?</p>
      <Cadre h={120} />
    </>
  )
}

function FicheCercle() {
  return (
    <>
      <h1>Médiatrices et cercle circonscrit</h1>
      <p className="fiche-meta">Triangles · mission 3 · matériel : règle, compas, crayon bien taillé</p>
      <p><b>Tracer une médiatrice au compas.</b> Pour la médiatrice d'un segment [AB] : avec un même écartement, plus grand que la moitié de AB, trace un arc de centre A et un arc de centre B, de façon qu'ils se coupent des deux côtés du segment. La droite qui passe par les deux points d'intersection est la médiatrice de [AB].</p>
      <svg viewBox="0 0 700 160" style={{ width: '100%' }}>
        <line x1="240" y1="80" x2="460" y2="80" stroke="#111" strokeWidth="1.6" />
        <text x="226" y="85" fontSize="14">A</text><text x="466" y="85" fontSize="14">B</text>
        <path d="M 341.1 6.5 A 125 125 0 0 1 356.7 35.2 M 358.9 6.5 A 125 125 0 0 0 343.3 35.2" fill="none" stroke="#111" strokeWidth="1" />
        <path d="M 341.1 153.5 A 125 125 0 0 0 356.7 124.8 M 358.9 153.5 A 125 125 0 0 1 343.3 124.8" fill="none" stroke="#111" strokeWidth="1" />
        <line x1="350" y1="2" x2="350" y2="158" stroke="#111" strokeWidth="1.2" strokeDasharray="6 4" />
        <path d="M 350 70 h 10 v 10" fill="none" stroke="#111" strokeWidth="1" />
        <path d="M 295 75 v 10 M 405 75 v 10" stroke="#111" strokeWidth="1.2" />
      </svg>
      <h2>1. Trois triangles, trois cercles</h2>
      <p>Dans chaque triangle : trace au compas les médiatrices de deux côtés. Elles se coupent en un point : nomme-le O. Trace la troisième médiatrice pour contrôler ton tracé, puis trace le cercle de centre O qui passe par un sommet.</p>
      <svg viewBox="0 0 700 275" style={{ width: '100%', margin: '6px 0' }}>
        <Triangle pts={[[30, 180], [190, 180], [95, 50]]} noms={[['A', -10, 14], ['B', 10, 14], ['C', 0, -8]]} />
        <Triangle pts={[[260, 180], [420, 180], [260, 60]]} noms={[['D', -10, 14], ['E', 10, 14], ['F', -10, -4]]} />
        <path d="M 260 168 h 12 v 12" fill="none" stroke="#111" strokeWidth="1.2" />
        <Triangle pts={[[490, 170], [640, 170], [520, 120]]} noms={[['R', -10, 14], ['S', 10, 14], ['T', -4, -8]]} />
        <text x="110" y="268" fontSize="12" textAnchor="middle">Triangle 1 : trois angles aigus</text>
        <text x="340" y="268" fontSize="12" textAnchor="middle">Triangle 2 : rectangle en D</text>
        <text x="565" y="268" fontSize="12" textAnchor="middle">Triangle 3 : un angle obtus</text>
      </svg>
      <h2>2. Ce que j'observe</h2>
      <p>Le cercle passe-t-il par les trois sommets de chaque triangle ? ………………</p>
      <p>Où se trouve le centre O ? Complète avec « à l'intérieur du triangle », « à l'extérieur du triangle » ou « au milieu du plus long côté ».</p>
      <p>Triangle 1 : O est …………………………………………………………</p>
      <p>Triangle 2 : O est …………………………………………………………</p>
      <p>Triangle 3 : O est …………………………………………………………</p>
      <h2>3. Je mesure</h2>
      <p>Dans le triangle 1, mesure à la règle : OA = ……… cm ; OB = ……… cm ; OC = ……… cm. Que remarques-tu ? Explique pourquoi avec le mot « médiatrice ».</p>
      <div className="fiche-lignes" />
      <h2>4. Le triangle isocèle</h2>
      <p>Sur ton cahier, construis un triangle IJK isocèle en I tel que IJ = IK = 6 cm et JK = 4 cm. Trace la médiatrice de [JK]. Par quel sommet passe-t-elle ? Pourquoi ?</p>
      <div className="fiche-lignes" />
    </>
  )
}

function FicheHauteurs() {
  const lignes = ['[AB]', '[BC]', '[AC]']
  return (
    <>
      <h1>Hauteurs et aire d'un triangle</h1>
      <p className="fiche-meta">Triangles · mission 4 · matériel : règle graduée, équerre, crayon bien taillé</p>
      <p><b>Tracer une hauteur à l'équerre.</b> Pour la hauteur issue de C : pose un côté de l'angle droit de l'équerre le long de la droite (AB), fais glisser l'équerre jusqu'à ce que l'autre côté de l'angle droit passe par C, puis trace. Code l'angle droit avec un petit carré.</p>
      <h2>1. Les trois hauteurs d'un triangle</h2>
      <p>Trace les trois hauteurs du triangle ABC. Si ton tracé est précis, elles passent toutes les trois par un même point : nomme-le H.</p>
      <svg viewBox="0 0 700 215" style={{ width: '100%', margin: '6px 0' }}>
        <Triangle pts={[[190, 195], [510, 195], [300, 20]]} noms={[['A', -12, 10], ['B', 12, 10], ['C', 0, -6]]} />
      </svg>
      <h2>2. Quand un angle est obtus</h2>
      <p>Dans le triangle DEF, l'angle de sommet D est obtus. Prolonge en pointillés les côtés [DE] et [DF], puis trace les trois hauteurs. Prolonge-les jusqu'à ce qu'elles se coupent : où se trouve leur point commun ?</p>
      <svg viewBox="0 0 700 300" style={{ width: '100%', margin: '6px 0' }}>
        <Triangle pts={[[330, 175], [500, 175], [280, 55]]} noms={[['D', 4, 18], ['E', 12, 8], ['F', -6, -8]]} />
      </svg>
      <p>Le point commun des trois hauteurs est ………………………………… du triangle.</p>
      <h2>3. Une aire, trois calculs</h2>
      <p>Reviens au triangle ABC de la partie 1. Mesure chaque côté et la hauteur qui lui correspond, au millimètre près, puis calcule l'aire de trois façons.</p>
      <table className="fiche-tableau">
        <thead><tr><th>Base choisie</th><th>Longueur de la base (cm)</th><th>Hauteur correspondante (cm)</th><th>Aire = base × hauteur ÷ 2 (cm²)</th></tr></thead>
        <tbody>{lignes.map((l) => <tr key={l}><th>{l}</th><td /><td /><td /></tr>)}</tbody>
      </table>
      <p>Les trois résultats sont-ils proches ? Pourquoi ne sont-ils pas exactement égaux ?</p>
      <div className="fiche-lignes" />
      <h2>4. Le triangle rectangle</h2>
      <p>Sur ton cahier, trace un triangle RST rectangle en R, avec RS = 6 cm et RT = 4 cm. Repasse en couleur ses trois hauteurs (attention : deux d'entre elles sont déjà tracées). Où se coupent-elles ? Calcule l'aire du triangle.</p>
      <div className="fiche-lignes" />
    </>
  )
}

function FicheMedianes() {
  return (
    <>
      <h1>Médianes : le triangle en équilibre</h1>
      <p className="fiche-meta">Triangles · mission 5 · matériel : règle graduée, équerre, ciseaux, un morceau de carton fin, un crayon</p>
      <h2>1. Les trois médianes</h2>
      <p>Mesure chaque côté du triangle ABC et marque son milieu : I pour [BC], J pour [AC], K pour [AB]. Code les longueurs égales. Trace les médianes [AI], [BJ] et [CK]. Que remarques-tu ?</p>
      <svg viewBox="0 0 700 215" style={{ width: '100%', margin: '6px 0' }}>
        <Triangle pts={[[170, 195], [530, 195], [290, 20]]} noms={[['A', -12, 10], ['B', 12, 10], ['C', 0, -6]]} />
      </svg>
      <div className="fiche-lignes" />
      <h2>2. Deux aires égales</h2>
      <p>Dans le triangle ci-dessus, repasse en couleur la médiane [CK], puis trace à l'équerre la hauteur [CH] issue de C. Mesure et complète :</p>
      <p>AK = ……… cm ; KB = ……… cm ; CH = ……… cm.</p>
      <p>Aire du triangle AKC = ……… × ……… ÷ 2 = ……… cm².</p>
      <p>Aire du triangle KBC = ……… × ……… ÷ 2 = ……… cm².</p>
      <p>Pourquoi ces deux aires sont-elles égales ? Réponds avec « base » et « hauteur ».</p>
      <div className="fiche-lignes" />
      <h2>3. L'expérience : le point d'équilibre</h2>
      <p>Sur du carton fin, trace à la règle un grand triangle quelconque et découpe-le. Trace ses trois médianes : elles se coupent en un point G. Pose le triangle à plat sur la pointe d'un crayon tenu bien droit, en plaçant la pointe sous le point G.</p>
      <p>Mon hypothèse avant d'essayer : je pense que le triangle va ………………………………………………</p>
      <p>Ce que j'observe : …………………………………………………………………………………………………</p>
      <p>Essaie aussi de le poser sur le bord d'une règle, le long d'une médiane. Reste-t-il en équilibre ? Quel lien vois-tu avec les deux aires égales ?</p>
      <div className="fiche-lignes" />
      <h2>4. Le pli du triangle isocèle</h2>
      <p>Découpe dans une feuille un triangle isocèle (deux côtés de 10 cm, une base de 8 cm). Plie-le en amenant un sommet de la base exactement sur l'autre, puis déplie. Repasse le pli au crayon. Coche ce qui est vrai pour ce pli :</p>
      <p>☐ il passe par le sommet principal   ☐ il passe par le milieu de la base   ☐ il est perpendiculaire à la base</p>
      <p>Le pli est donc à la fois une ………………………, une ……………………… et la ……………………… de la base.</p>
    </>
  )
}

export const FICHES: Record<string, FicheAImprimer> = {
  'triangles-construire': { titre: 'Construire un triangle', mission: 'Mission 2', vue: FicheConstruire },
  'triangles-cercle': { titre: 'Médiatrices et cercle circonscrit', mission: 'Mission 3', vue: FicheCercle },
  'triangles-hauteurs': { titre: 'Hauteurs et aire d\'un triangle', mission: 'Mission 4', vue: FicheHauteurs },
  'triangles-medianes': { titre: 'Médianes : le triangle en équilibre', mission: 'Mission 5', vue: FicheMedianes },
}
