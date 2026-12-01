// Chapitre « Proportionnalité » : les fiches à imprimer (format A4).

import type { FicheAImprimer } from '../../types'

const CASE = { display: 'inline-block', width: 13, height: 13, border: '1.5px solid #111', marginRight: 6, verticalAlign: '-2px' } as const

function FicheRecette() {
  const colonnes = ['4 personnes', '2 personnes', '8 personnes', '6 personnes', '10 personnes', 'Ma famille : …… personnes']
  const lignes: [string, string][] = [['Farine (g)', '200'], ['Œufs', '2'], ['Lait (cL)', '40'], ['Sucre (g)', '20']]
  return (
    <>
      <h1>En cuisine : j'adapte une recette</h1>
      <p className="fiche-meta">Proportionnalité · mission 1 · matériel : un crayon, puis une cuisine et un adulte</p>
      <h2>1. La recette de la cantine</h2>
      <p>Pâte à crêpes pour 4 personnes (8 crêpes environ) : 200 g de farine, 2 œufs, 40 cL de lait, 20 g de sucre, 1 pincée de sel.</p>
      <h2>2. Le tableau de proportionnalité</h2>
      <p>Complète le tableau sans calculatrice. Sers-toi des colonnes déjà remplies : le double, la moitié, une somme de deux colonnes…</p>
      <table className="fiche-tableau">
        <thead><tr><th></th>{colonnes.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>{lignes.map(([nom, base]) => <tr key={nom}><th>{nom}</th><td style={{ textAlign: 'center' }}>{base}</td>{colonnes.slice(1).map((c) => <td key={c} />)}</tr>)}</tbody>
      </table>
      <p>Comment as-tu trouvé la colonne « 6 personnes » ? ……………………………………………………………………………………</p>
      <p>Pour 1 personne, il faut ……… g de farine : c'est le coefficient de proportionnalité entre le nombre de personnes et la masse de farine.</p>
      <h2>3. Proportionnel ou pas ?</h2>
      <p>Coche ce qui est proportionnel au nombre de personnes.</p>
      <p>
        <span style={CASE} />la quantité de lait &nbsp;&nbsp; <span style={CASE} />le temps de cuisson d'une crêpe &nbsp;&nbsp; <span style={CASE} />le nombre de crêpes &nbsp;&nbsp; <span style={CASE} />la taille de la poêle
      </p>
      <h2>4. Une recette de la maison</h2>
      <p>Choisis une vraie recette (livre, boîte, site de cuisine). Recopie ses ingrédients, puis adapte-la au nombre de personnes qui la mangeront.</p>
      <table className="fiche-tableau">
        <thead><tr><th>Ingrédient</th><th>Recette d'origine, pour …… personnes</th><th>Ma version, pour …… personnes</th></tr></thead>
        <tbody>{Array.from({ length: 6 }, (_, i) => <tr key={i}><th /><td /><td /></tr>)}</tbody>
      </table>
      <p>Par quel nombre as-tu multiplié toutes les quantités ? ……………… Écris le calcul qui t'a permis de le trouver : ………………………………</p>
      <h2>5. En cuisine</h2>
      <p>Réalise ta recette avec un adulte. As-tu dû arrondir une quantité (un demi-œuf, par exemple) ? Le résultat était-il réussi ?</p>
      <div className="fiche-lignes" />
    </>
  )
}

function FichePlan() {
  const mesures = ['Longueur de la chambre', 'Largeur de la chambre', 'Largeur de la porte', 'Largeur de la fenêtre', 'Longueur du lit', 'Largeur du lit', 'Un meuble : ………………']
  return (
    <>
      <h1>Le plan de ma chambre</h1>
      <p className="fiche-meta">Proportionnalité · mission 2 · matériel : un mètre ruban, une règle graduée, un crayon bien taillé</p>
      <h2>1. L'échelle</h2>
      <p>
        Ton plan sera à l'échelle 1/50 : 1 cm sur le plan représente 50 cm en réalité. Pour passer de la réalité au plan, on écrit la longueur en centimètres, puis on divise par 50.
        Exemple : 3,50 m = 350 cm, et 350 ÷ 50 = 7 cm. (Si un côté de ta chambre dépasse 8 m, prends l'échelle 1/100.)
      </p>
      <h2>2. Mes mesures</h2>
      <table className="fiche-tableau">
        <thead><tr><th></th><th>En réalité (m)</th><th>En réalité (cm)</th><th>Sur le plan (cm)</th></tr></thead>
        <tbody>{mesures.map((m) => <tr key={m}><th>{m}</th><td /><td /><td /></tr>)}</tbody>
      </table>
      <h2>3. Mon plan</h2>
      <p>Trace le contour de la chambre à la règle, puis place la porte, la fenêtre, le lit et le meuble. Écris l'échelle sous le plan.</p>
      <svg viewBox="0 0 700 400" className="fiche-grille">
        <rect x="2" y="2" width="696" height="396" fill="none" stroke="#111" strokeWidth="1.2" strokeDasharray="6 6" />
        <text x="350" y="388" textAnchor="middle" fontSize="13" fill="#555">Plan de ma chambre — échelle : …………</text>
      </svg>
      <h2>4. Je vérifie</h2>
      <p>Sur mon plan, je mesure la diagonale de la chambre (d'un coin au coin opposé) : ……… cm.</p>
      <p>En réalité, elle devrait donc mesurer ……… × 50 = ……… cm, c'est-à-dire ……… m. Je vérifie avec le mètre ruban : ……… m.</p>
      <p>Un ami dessine la même chambre à l'échelle 1/100. Son plan est-il plus grand ou plus petit que le tien ? Explique.</p>
      <div className="fiche-lignes" />
    </>
  )
}

export const FICHES: Record<string, FicheAImprimer> = {
  'proportionnalite-recette': { titre: 'En cuisine : j\'adapte une recette', mission: 'Mission 1', vue: FicheRecette },
  'proportionnalite-plan': { titre: 'Le plan de ma chambre', mission: 'Mission 2', vue: FichePlan },
}
