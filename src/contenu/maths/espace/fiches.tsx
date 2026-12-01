// Chapitre « Représentation de l'espace » : les fiches à imprimer (format A4).
// Les patrons sont dessinés en millimètres : imprimés en taille réelle (100 %), ils donnent des solides aux mesures exactes.

import type { ReactNode } from 'react'
import type { FicheAImprimer } from '../../types'
import './styles.css'

type P = [number, number]
const pts = (p: P[]) => p.map(([x, y]) => `${x},${y}`).join(' ')

/** Une languette de collage : un trapèze gris posé sur le segment [a b], qui dépasse de 7 mm du côté indiqué. */
function Languette({ a, b, vers }: { a: P; b: P; vers: P }) {
  const [ux, uy] = [(b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]), (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1])]
  const c: P = [b[0] - 4 * ux + 7 * vers[0], b[1] - 4 * uy + 7 * vers[1]], d: P = [a[0] + 4 * ux + 7 * vers[0], a[1] + 4 * uy + 7 * vers[1]]
  return <polygon points={pts([a, b, c, d])} fill="#d9d9d9" stroke="#111" strokeWidth="0.4" strokeLinejoin="round" />
}

/** Un patron : ses faces (traits pleins, à découper), ses languettes, puis ses plis (pointillés). */
function Patron({ l, h, faces, languettes, plis, children }: { l: number; h: number; faces: P[][]; languettes: { a: P; b: P; vers: P }[]; plis: [P, P][]; children?: ReactNode }) {
  return (
    <svg width={`${l}mm`} height={`${h}mm`} viewBox={`0 0 ${l} ${h}`} role="img" aria-label="Patron à découper">
      {languettes.map((g, i) => <Languette key={i} {...g} />)}
      {faces.map((f, i) => <polygon key={i} points={pts(f)} fill="#fff" stroke="#111" strokeWidth="0.4" strokeLinejoin="round" />)}
      {children}
      {plis.map(([a, b], i) => (
        <g key={i}>
          <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#fff" strokeWidth="0.9" />
          <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#111" strokeWidth="0.3" strokeDasharray="2 1.5" />
        </g>
      ))}
    </svg>
  )
}

const rectangle = (x: number, y: number, w: number, h: number): P[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
const HAUT: P = [0, -1], BAS: P = [0, 1], DROITE: P = [1, 0]

/** Pavé droit de 5 cm sur 3 cm sur 2 cm. */
function PatronPave() {
  const x = [3, 53, 83, 133, 163]
  return (
    <Patron
      l={173} h={86}
      faces={[rectangle(3, 3, 50, 30), rectangle(3, 53, 50, 30), ...[0, 1, 2, 3].map((i) => rectangle(x[i], 33, x[i + 1] - x[i], 20))]}
      languettes={[
        ...[1, 2, 3].flatMap((i) => [{ a: [x[i], 33] as P, b: [x[i + 1], 33] as P, vers: HAUT }, { a: [x[i], 53] as P, b: [x[i + 1], 53] as P, vers: BAS }]),
        { a: [163, 33], b: [163, 53], vers: DROITE },
      ]}
      plis={[[[3, 33], [163, 33]], [[3, 53], [163, 53]], ...[1, 2, 3, 4].map((i) => [[x[i], 33], [x[i], 53]] as [P, P])]}
    />
  )
}

/** Prisme droit : base triangulaire de côtés 3 cm, 4 cm et 5 cm, hauteur 6 cm. */
function PatronPrisme() {
  return (
    <Patron
      l={133} h={126}
      faces={[rectangle(3, 33, 30, 60), rectangle(33, 33, 40, 60), rectangle(73, 33, 50, 60), [[33, 33], [73, 33], [33, 3]], [[33, 93], [73, 93], [33, 123]]]}
      languettes={[
        { a: [3, 33], b: [33, 33], vers: HAUT }, { a: [73, 33], b: [123, 33], vers: HAUT },
        { a: [3, 93], b: [33, 93], vers: BAS }, { a: [73, 93], b: [123, 93], vers: BAS },
        { a: [123, 33], b: [123, 93], vers: DROITE },
      ]}
      plis={[[[3, 33], [123, 33]], [[3, 93], [123, 93]], [[33, 33], [33, 93]], [[73, 33], [73, 93]], [[123, 33], [123, 93]]]}
    />
  )
}

/** Cylindre de révolution : rayon 2 cm, hauteur 5 cm. La longueur du rectangle est le périmètre d'un disque : 2 × π × 2 ≈ 12,57 cm. */
function PatronCylindre() {
  const tour = 2 * Math.PI * 20, fin = 3 + tour
  const centre = (cy: number) => <path d={`M 41 ${cy} h 4 M 43 ${cy - 2} v 4`} stroke="#111" strokeWidth="0.3" />
  return (
    <Patron l={Math.ceil(fin) + 10} h={136} faces={[rectangle(3, 43, tour, 50)]} languettes={[{ a: [fin, 43], b: [fin, 93], vers: DROITE }]} plis={[[[fin, 43], [fin, 93]]]}>
      <circle cx="43" cy="23" r="20" fill="#fff" stroke="#111" strokeWidth="0.4" />
      <circle cx="43" cy="113" r="20" fill="#fff" stroke="#111" strokeWidth="0.4" />
      {centre(23)}{centre(113)}
    </Patron>
  )
}

function FichePatrons() {
  return (
    <>
      <h1>Trois patrons à découper</h1>
      <p className="fiche-meta">Représentation de l'espace · mission 1 · matériel : ciseaux, colle, ruban adhésif, règle graduée · à imprimer en taille réelle (100 %), si possible sur du papier épais</p>
      <h2>Avant de découper</h2>
      <p>Regarde chaque patron et écris ta prévision : quel solide vas-tu obtenir ? Combien de faces aura-t-il ? Sur le patron du pavé, colorie de la même couleur les faces qui seront opposées.</p>
      <h2>Mode d'emploi</h2>
      <ol className="espace-fiche-etapes">
        <li>Découpe en suivant les traits pleins. Les languettes grises font partie du patron : ne les coupe pas.</li>
        <li>Marque les plis le long des pointillés, en t'aidant de la règle.</li>
        <li>Plie, puis colle les languettes grises à l'intérieur du solide.</li>
        <li>Pour le cylindre : enroule le rectangle, colle sa languette, puis ferme avec les deux disques et du ruban adhésif.</li>
      </ol>
      <div className="espace-fiche-bloc">
        <h2>Patron 1 : un pavé droit</h2>
        <PatronPave />
      </div>
      <div className="espace-fiche-bloc">
        <h2>Patron 2 : un prisme droit</h2>
        <PatronPrisme />
      </div>
      <div className="espace-fiche-bloc espace-fiche-saut">
        <h2>Patron 3 : un cylindre de révolution</h2>
        <PatronCylindre />
      </div>
      <div className="espace-fiche-bloc">
        <h2>Observe tes trois solides</h2>
        <table className="fiche-tableau espace-fiche-tableau">
          <thead><tr><th>Solide</th><th>Nombre de faces</th><th>Nombre d'arêtes</th><th>Nombre de sommets</th><th>Forme des bases</th></tr></thead>
          <tbody>
            <tr><th>Pavé droit</th><td /><td /><td /><td /></tr>
            <tr><th>Prisme droit</th><td /><td /><td /><td /></tr>
            <tr><th>Cylindre de révolution</th><td>2 bases et une surface courbe</td><td>—</td><td>—</td><td /></tr>
          </tbody>
        </table>
        <p>Sur le patron du cylindre, avant de coller : mesure la longueur du rectangle, puis calcule 2 × π × rayon avec le rayon d'un disque. Que remarques-tu ? Pourquoi ?</p>
        <div className="fiche-lignes" />
      </div>
      <div className="espace-fiche-bloc">
        <h2>Garde tes solides : tu vas calculer leur volume (missions 2 et 3)</h2>
        <p>Mesure à la règle les dimensions utiles, écris ton calcul, puis le volume.</p>
        <table className="fiche-tableau espace-fiche-tableau">
          <thead><tr><th>Solide</th><th>Mes mesures (en cm)</th><th>Mon calcul</th><th>Volume (en cm³)</th></tr></thead>
          <tbody>
            <tr><th>Pavé droit</th><td /><td /><td /></tr>
            <tr><th>Prisme droit</th><td /><td /><td /></tr>
            <tr><th>Cylindre de révolution</th><td /><td /><td /></tr>
          </tbody>
        </table>
      </div>
    </>
  )
}

function FicheEmballages() {
  const objets = ['Une brique de 1 L (lait, jus…)', 'Une boîte en carton (céréales, mouchoirs…)', 'Une boîte de conserve', 'Un objet de mon choix : ………………']
  return (
    <>
      <h1>Expérience : le volume des emballages</h1>
      <p className="fiche-meta">Représentation de l'espace · missions 2 et 3 · matériel : une règle graduée, des emballages vides de la cuisine, un verre doseur</p>
      <h2>1. La question</h2>
      <p>Sur une brique de lait, on lit « 1 L ». Un litre, c'est 1 dm³, c'est-à-dire 1{'\u202f'}000 cm³. Si je mesure la brique et que je calcule son volume, vais-je trouver 1{'\u202f'}000 cm³ ?</p>
      <h2>2. Mon hypothèse (avant de mesurer)</h2>
      <p>Je pense que je vais trouver ………………… parce que ………………………………………………………………………………</p>
      <h2>3. Mon protocole</h2>
      <p>Je mesure chaque dimension à la règle, au millimètre près, et je l'écris en centimètres (exemple : 9,4 cm). Pour une boîte ronde, je mesure le diamètre en passant par le centre, puis je calcule le rayon.</p>
      <h2>4. Mes mesures et mes calculs</h2>
      <table className="fiche-tableau espace-fiche-tableau">
        <thead><tr><th>Objet</th><th>Forme du solide</th><th>Mes mesures (cm)</th><th>Mon calcul</th><th>Volume (cm³)</th><th>Capacité écrite sur l'emballage</th></tr></thead>
        <tbody>{objets.map((o) => <tr key={o}><th>{o}</th><td /><td /><td /><td /><td /></tr>)}</tbody>
      </table>
      <p>Rappels : pavé droit, longueur × largeur × hauteur ; cylindre, π × rayon × rayon × hauteur (mission 3). Et 1 cm³ = 1 mL.</p>
      <h2>5. Je vérifie avec de l'eau</h2>
      <p>Avec le verre doseur, je remplis la brique vide et bien rincée, au-dessus de l'évier. Elle contient ………… mL quand elle est pleine à ras bord.</p>
      <h2>6. Ma conclusion</h2>
      <p>Mon hypothèse était-elle juste ? Le volume calculé est-il exactement égal à la capacité écrite sur l'emballage ? Propose au moins une explication pour l'écart (pense à l'épaisseur du carton, aux plis, à l'air laissé en haut de la brique, à la précision de tes mesures).</p>
      <div className="fiche-lignes" /><div className="fiche-lignes" />
      <h2>7. Pour aller plus loin</h2>
      <p>Trouve dans la maison un objet d'environ 1 cm³, un objet d'environ 1 dm³, et un endroit qui fait environ 1 m³. Écris-les ici :</p>
      <div className="fiche-lignes" />
    </>
  )
}

export const FICHES: Record<string, FicheAImprimer> = {
  'espace-patrons': { titre: 'Trois patrons à découper : pavé, prisme, cylindre', mission: 'Mission 1', vue: FichePatrons },
  'espace-emballages': { titre: 'Expérience : le volume des emballages', mission: 'Mission 2', vue: FicheEmballages },
}
