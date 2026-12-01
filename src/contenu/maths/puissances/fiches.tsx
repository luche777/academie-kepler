// Chapitre « Puissances » : les fiches à imprimer (format A4, noir sur blanc).

import type { FicheAImprimer } from '../../types'
import { nb } from '../../../moteur/nombres'
import './styles.css'

/** Un quadrillage vierge de « colonnes » × « rangees » carreaux. */
function Quadrillage({ colonnes, rangees }: { colonnes: number; rangees: number }) {
  const c = 26
  return (
    <svg viewBox={`0 0 ${colonnes * c + 2} ${rangees * c + 2}`} className="puissances-fiche-quadrillage">
      {Array.from({ length: colonnes + 1 }, (_, i) => <line key={`v${i}`} x1={1 + i * c} x2={1 + i * c} y1="1" y2={1 + rangees * c} stroke="#111" strokeWidth="0.6" />)}
      {Array.from({ length: rangees + 1 }, (_, i) => <line key={`h${i}`} y1={1 + i * c} y2={1 + i * c} x1="1" x2={1 + colonnes * c} stroke="#111" strokeWidth="0.6" />)}
    </svg>
  )
}

/** Un tableau à compléter : la première ligne est donnée, les autres sont vides. */
function TableauVide({ entete, valeurs, lignes }: { entete: string; valeurs: (number | string)[]; lignes: string[] }) {
  return (
    <table className="puissances-fiche-tableau">
      <thead><tr><th>{entete}</th>{valeurs.map((v) => <th key={v}>{v}</th>)}</tr></thead>
      <tbody>{lignes.map((l) => <tr key={l}><th>{l}</th>{valeurs.map((v) => <td key={v} />)}</tr>)}</tbody>
    </table>
  )
}

function FicheChantier() {
  return (
    <>
      <h1>Chantier : des carrés à tracer, des cubes à empiler</h1>
      <p className="fiche-meta">Puissances · mission 1 · matériel : règle, crayon bien taillé, crayons de couleur ; une trentaine de morceaux de sucre, de dés ou de briques cubiques</p>
      <h2>1. Des carrés sur le quadrillage</h2>
      <p>À la règle, trace cinq carrés : de 1, 2, 3, 4 et 5 carreaux de côté. Colorie-les, puis compte les carreaux de chacun.</p>
      <Quadrillage colonnes={26} rangees={6} />
      <h2>2. Le tableau des carrés</h2>
      <p>Complète. Pour 6, 7 et 10, ne dessine pas : calcule.</p>
      <TableauVide entete="Côté du carré (en carreaux)" valeurs={[1, 2, 3, 4, 5, 6, 7, 10]} lignes={['Le calcul', 'Nombre de carreaux', 'Avec une puissance']} />
      <p>Exemple pour le côté 3 : le calcul est 3 × 3, il y a 9 carreaux, et on écrit 3² = 9.</p>
      <h2>3. Des cubes pour de vrai</h2>
      <p>Avec des morceaux de sucre (ou des dés), construis un cube de 2 d'arête, puis un cube de 3 d'arête. Compte les petits cubes étage par étage. Pour 4, 5 et 10, calcule sans construire.</p>
      <TableauVide entete="Arête du cube (en petits cubes)" valeurs={[1, 2, 3, 4, 5, 10]} lignes={['Petits cubes dans un étage', 'Nombre d\'étages', 'Nombre total de petits cubes', 'Avec une puissance']} />
      <h2>4. Ce que je retiens</h2>
      <p>5² = …… × …… = …… &nbsp;&nbsp;&nbsp; 2³ = …… × …… × …… = …… &nbsp;&nbsp;&nbsp; 10³ = …… × …… × …… = …………</p>
      <p>Explique en une phrase pourquoi 5² n'est pas égal à 10.</p>
      <div className="puissances-fiche-lignes" />
    </>
  )
}

/** Seize paires : les carrés de 0 à 12, et trois cubes dont le cube de 10. */
const PAIRES: [string, number][] = [
  ...Array.from({ length: 13 }, (_, n): [string, number] => [`${n}²`, n * n]),
  ['2³', 8], ['3³', 27], ['10³', 1000],
]

function FicheCartes() {
  return (
    <>
      <h1>Les carrés en mémoire</h1>
      <p className="fiche-meta">Puissances · mission 2 · 1 ou 2 joueurs · à imprimer sur papier épais, puis découper les 32 cartes</p>
      <div className="puissances-fiche-regles">
        <p><b>Contre la montre (seul).</b> Mélange les cartes, faces visibles. Associe chaque puissance à sa valeur le plus vite possible. Note ton temps et bats ton record.</p>
        <p><b>Mémoire (à deux).</b> Cartes retournées. Chacun son tour, on retourne deux cartes : si une puissance et sa valeur vont ensemble, on garde la paire et on rejoue. Sinon, on les retourne de nouveau.</p>
        <p><b>Bataille (à deux).</b> On partage les cartes. Chacun retourne une carte et annonce sa valeur : la plus grande l'emporte. Si les valeurs sont égales (7² contre 49), bataille !</p>
      </div>
      <p>Mes temps contre la montre : ………… &nbsp; ………… &nbsp; ………… &nbsp; ………… &nbsp; Mon record : …………</p>
      <div className="puissances-fiche-cartes">
        {PAIRES.map(([p]) => <div key={p}>{p}</div>)}
        {PAIRES.map(([p, v]) => <div key={`v${p}`} className="valeur">{nb(v)}</div>)}
      </div>
      <h2>Après trois parties</h2>
      <p>Écris de mémoire, sans regarder les cartes, la liste des carrés des nombres entiers de 0 à 12, puis le cube de 10.</p>
      <div className="fiche-lignes" />
    </>
  )
}

export const FICHES: Record<string, FicheAImprimer> = {
  'puissances-chantier': { titre: 'Chantier : des carrés à tracer, des cubes à empiler', mission: 'Mission 1', vue: FicheChantier },
  'puissances-cartes': { titre: 'Jeu de cartes : les carrés en mémoire', mission: 'Mission 2', vue: FicheCartes },
}
