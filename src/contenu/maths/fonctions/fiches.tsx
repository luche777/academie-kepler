// Chapitre « Fonctions » : les fiches à imprimer (format A4, noir sur blanc).

import type { FicheAImprimer } from '../../types'

/**
 * Un repère quadrillé à compléter au crayon et à la règle.
 * « colonnes » × « lignes » carreaux ; « x » et « y » : les graduations déjà écrites (numéro du carreau → texte).
 */
function Quadrillage({ colonnes, lignes, x, y, nomX, nomY, carreau = 20 }: { colonnes: number; lignes: number; x: Record<number, string>; y: Record<number, string>; nomX: string; nomY: string; carreau?: number }) {
  const G = 46, H = 22, largeur = 630 / colonnes, L = G + 630 + 34, haut = lignes * carreau
  return (
    <svg viewBox={`0 0 ${L} ${H + haut + 34}`} className="fiche-grille">
      {Array.from({ length: colonnes + 1 }, (_, i) => <line key={`v${i}`} x1={G + i * largeur} x2={G + i * largeur} y1={H} y2={H + haut} stroke="#aaa" strokeWidth="0.7" />)}
      {Array.from({ length: lignes + 1 }, (_, i) => <line key={`h${i}`} x1={G} x2={G + 630} y1={H + i * carreau} y2={H + i * carreau} stroke="#aaa" strokeWidth="0.7" />)}
      <line x1={G} x2={G + 630 + 16} y1={H + haut} y2={H + haut} stroke="#111" strokeWidth="1.6" />
      <line x1={G} x2={G} y1={H + haut} y2={H - 14} stroke="#111" strokeWidth="1.6" />
      <path d={`M ${G + 630 + 22} ${H + haut} l -9 -4 v 8 z M ${G} ${H - 20} l -4 9 h 8 z`} fill="#111" />
      {Object.entries(x).map(([i, t]) => <text key={`x${i}`} x={G + Number(i) * largeur} y={H + haut + 16} textAnchor="middle" fontSize="12">{t}</text>)}
      {Object.entries(y).map(([i, t]) => <text key={`y${i}`} x={G - 7} y={H + haut - Number(i) * carreau + 4} textAnchor="end" fontSize="12">{t}</text>)}
      <text x={G + 630 + 28} y={H + haut + 30} textAnchor="end" fontSize="12" fontStyle="italic">{nomX}</text>
      <text x={G + 10} y={H - 10} fontSize="12" fontStyle="italic">{nomY}</text>
    </svg>
  )
}

const MINUTES = [0, 2, 4, 6, 8, 10, 15, 20, 25, 30]

function FicheRefroidissement() {
  return (
    <>
      <h1>Expérience : le verre d'eau qui refroidit</h1>
      <p className="fiche-meta">Fonctions · mission 3 · matériel : un verre, de l'eau chaude du robinet, un thermomètre de cuisine ou de bain, un minuteur, une règle, un crayon bien taillé</p>
      <h2>1. La question</h2>
      <p>Comment la température d'un verre d'eau chaude change-t-elle en fonction du temps ?</p>
      <h2>2. Mon hypothèse (avant de mesurer)</h2>
      <p>Je pense que la température va ………………………… Au bout de 30 minutes, elle sera d'environ ……… °C, parce que ………………………………………………</p>
      <h2>3. Mon protocole</h2>
      <p>Avec un adulte, remplis le verre d'eau chaude du robinet (jamais d'eau bouillante). Plonge le thermomètre, attends une minute, puis lance le minuteur : c'est le temps 0. Ensuite, ne déplace plus le verre et relève la température aux instants du tableau.</p>
      <h2>4. Mes mesures : la température en fonction du temps</h2>
      <table className="fiche-tableau">
        <tbody>
          <tr><th>Temps (min)</th>{MINUTES.map((m) => <td key={m} style={{ textAlign: 'center' }}>{m}</td>)}</tr>
          <tr><th>Température (°C)</th>{MINUTES.map((m) => <td key={m} />)}</tr>
        </tbody>
      </table>
      <h2>5. Mon graphique</h2>
      <p>Sur l'axe horizontal, un carreau vaut 2 minutes. Gradue toi-même l'axe vertical : un carreau pour 5 °C. Place un point pour chaque colonne du tableau, puis relie les points à la règle, de proche en proche.</p>
      <Quadrillage colonnes={15} lignes={13} x={{ 0: '0', 5: '10', 10: '20', 15: '30' }} y={{}} nomX="temps (min)" nomY="température (°C)" />
      <h2>6. Je lis mon graphique</h2>
      <p>La température baisse-t-elle plus vite au début ou à la fin ? Comment le vois-tu sur la courbe ? ………………………………………………………………</p>
      <p>D'après mon graphique, au bout de 12 minutes (une mesure que je n'ai pas faite), la température était d'environ ……… °C.</p>
      <p>Mes points sont-ils alignés sur une droite qui passe par l'origine ? La température est-elle proportionnelle au temps ? Mon hypothèse était-elle juste ?</p>
      <div className="fiche-lignes" />
      <p className="fiche-meta">Pas de thermomètre ? Étudie plutôt la hauteur de l'eau (en cm) dans une bouteille en fonction du nombre de verres d'eau versés, de 0 à 9 verres : même tableau, même graphique.</p>
    </>
  )
}

const JOURS = [0, 1, 2, 3, 4, 5]

function FicheSynthese() {
  return (
    <>
      <h1>Fonctions : ma fiche de synthèse</h1>
      <p className="fiche-meta">Fonctions · mission 4 · à compléter de mémoire, sans regarder le cahier, puis à corriger avec les leçons</p>
      <h2>« En fonction de »</h2>
      <p>Le prix à payer dépend de la masse achetée : on étudie ………………………… en fonction de …………………………</p>
      <p>Sur un graphique qui représente l'altitude en fonction du temps, on lit le temps sur l'axe ………………… et l'altitude sur l'axe …………………</p>
      <h2>Le tableau de valeurs</h2>
      <table className="fiche-tableau">
        <tbody>
          <tr><th>Temps (min)</th>{[0, 2, 4, 6, 8].map((v) => <td key={v} style={{ textAlign: 'center' }}>{v}</td>)}</tr>
          <tr><th>Altitude (km)</th>{[120, 100, 80, 60, 40].map((v) => <td key={v} style={{ textAlign: 'center' }}>{v}</td>)}</tr>
        </tbody>
      </table>
      <p>Au bout de 4 min, l'altitude est de ……… km. L'altitude est de 40 km au bout de ……… min. Entre 2 min et 8 min, la sonde est descendue de ……… km.</p>
      <h2>La formule</h2>
      <p>À 3 € le ticket, le prix p de n tickets est : p = ……………… Avec 5 € d'inscription puis 3 € par mois, le prix p pour n mois est : p = ………………</p>
      <p>Complète ce tableau de valeurs avec la formule h = 2 × j + 4.</p>
      <table className="fiche-tableau">
        <tbody>
          <tr><th>Jour j</th>{JOURS.map((v) => <td key={v} style={{ textAlign: 'center' }}>{v}</td>)}</tr>
          <tr><th>Hauteur h (cm)</th>{JOURS.map((v) => <td key={v} />)}</tr>
        </tbody>
      </table>
      <h2>Le graphique</h2>
      <p>Place dans ce repère les six points du tableau ci-dessus, puis relie-les à la règle.</p>
      <Quadrillage colonnes={6} lignes={8} carreau={22} x={{ 0: '0', 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6' }} y={{ 1: '2', 2: '4', 3: '6', 4: '8', 5: '10', 6: '12', 7: '14', 8: '16' }} nomX="jour j" nomY="hauteur h (cm)" />
      <h2>La proportionnalité</h2>
      <p>Sur un graphique, une situation de proportionnalité se reconnaît à des points ………………… sur une ………………… qui passe par …………………………………</p>
      <p>La hauteur h est-elle proportionnelle au nombre de jours j ? ……… , car ………………………………………………………………</p>
      <h2>Une situation de mon invention</h2>
      <p>Invente une situation dont la formule est p = 5 × n + 10. Écris-la, puis calcule p pour n = 4.</p>
      <div className="fiche-lignes" />
    </>
  )
}

export const FICHES: Record<string, FicheAImprimer> = {
  'fonctions-refroidissement': { titre: 'Expérience : le verre d\'eau qui refroidit', mission: 'Mission 3', vue: FicheRefroidissement },
  'fonctions-synthese': { titre: 'Fonctions : ma fiche de synthèse', mission: 'Mission 4', vue: FicheSynthese },
}
