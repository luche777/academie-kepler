// Chapitre « Opérations » : les fiches à imprimer (format A4).

import type { FicheAImprimer } from '../../types'
import './styles.css'

const POINTILLES = '……………………………………………………'

function FicheQuatre() {
  return (
    <>
      <h1>Le défi des quatre 4</h1>
      <p className="fiche-meta">Opérations · mission 4 · seul ou à deux · matériel : un crayon, une gomme, de la patience</p>
      <h2>1. La règle du jeu</h2>
      <p>
        Avec <b>exactement quatre fois le chiffre 4</b>, les signes +, −, ×, ÷ et des parenthèses, fabrique tous les nombres de 0 à 9.
        Chaque calcul s'écrit en une seule expression. Attention aux priorités opératoires : vérifie chaque expression en la calculant étape par étape.
      </p>
      <p>Exemple : 0 = 4 + 4 − 4 − 4</p>
      <div className="operations-deux-colonnes">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <p key={n}>{n} = {POINTILLES}</p>)}
      </div>
      <h2>2. Nomme tes calculs</h2>
      <p>Recopie deux de tes expressions. Pour chacune, écris si c'est une somme, une différence, un produit ou un quotient, et explique pourquoi en une phrase.</p>
      <div className="fiche-lignes" />
      <h2>3. Le compte est bon</h2>
      <p>Avec les nombres <b>2, 3, 5 et 10</b> (chacun une fois au plus), atteins chaque cible en une seule expression.</p>
      <div className="operations-deux-colonnes">
        {[25, 17, 80, 56].map((n) => <p key={n}>{n} = {POINTILLES}</p>)}
      </div>
      <p>Même défi avec les nombres <b>4, 6, 7 et 25</b>.</p>
      <div className="operations-deux-colonnes">
        {[81, 108, 113, 122].map((n) => <p key={n}>{n} = {POINTILLES}</p>)}
      </div>
      <h2>4. À toi d'inventer</h2>
      <p>Choisis quatre nombres et une cible, vérifie que ton défi a une solution, puis lance-le à quelqu'un de la maison.</p>
      <div className="fiche-lignes" />
      <p className="operations-envers">
        Des solutions possibles (il en existe d'autres) — Quatre 4 : (4 + 4) ÷ (4 + 4) = 1 ; 4 ÷ 4 + 4 ÷ 4 = 2 ; (4 + 4 + 4) ÷ 4 = 3 ; 4 + (4 − 4) × 4 = 4 ; (4 × 4 + 4) ÷ 4 = 5 ;
        4 + (4 + 4) ÷ 4 = 6 ; 4 + 4 − 4 ÷ 4 = 7 ; 4 + 4 + 4 − 4 = 8 ; 4 + 4 + 4 ÷ 4 = 9. Compte est bon : (2 + 3) × 5 = 25 ; 2 × 10 − 3 = 17 ; (3 + 5) × 10 = 80 ; 5 × 10 + 2 × 3 = 56 ;
        (7 − 4) × 25 + 6 = 81 ; (25 − 7) × 6 = 108 ; 4 × 25 + 6 + 7 = 113 ; 25 × 6 − 7 × 4 = 122.
      </p>
    </>
  )
}

function FicheCrible() {
  const L = 68, H = 34
  return (
    <>
      <h1>Le crible d'Ératosthène</h1>
      <p className="fiche-meta">Opérations · mission 5 · pour aller plus loin · matériel : un crayon à papier et un crayon de couleur</p>
      <p>
        Il y a plus de 2 200 ans, le savant grec Ératosthène a inventé un algorithme pour trouver des nombres très particuliers.
        Un crible est une passoire : elle laisse passer certains nombres et retient les autres. Suis les étapes dans l'ordre, sans en sauter.
      </p>
      <h2>1. L'algorithme</h2>
      <p><b>Étape 1.</b> Barre le nombre 1.</p>
      <p><b>Étape 2.</b> Entoure 2 en couleur, puis barre tous les autres multiples de 2 : 4, 6, 8…</p>
      <p><b>Étape 3.</b> Entoure le plus petit nombre qui n'est ni barré ni entouré, puis barre tous ses autres multiples.</p>
      <p><b>Étape 4.</b> Recommence l'étape 3 tant que le nombre que tu entoures est plus petit que 10.</p>
      <p><b>Étape 5.</b> Entoure tous les nombres qui ne sont pas barrés.</p>
      <svg viewBox={`0 0 ${10 * L + 2} ${10 * H + 2}`} className="operations-grille">
        {Array.from({ length: 100 }, (_, i) => (
          <g key={i}>
            <rect x={1 + (i % 10) * L} y={1 + Math.floor(i / 10) * H} width={L} height={H} fill="none" stroke="#111" strokeWidth="1" />
            <text x={1 + (i % 10) * L + L / 2} y={1 + Math.floor(i / 10) * H + H / 2 + 6} textAnchor="middle" fontSize="16" fill="#111">{i + 1}</text>
          </g>
        ))}
      </svg>
      <h2>2. Observe</h2>
      <p>Combien de nombres as-tu entourés ? ……… Ces nombres s'appellent les <b>nombres premiers</b> : chacun a exactement deux diviseurs, 1 et lui-même.</p>
      <p>Pourquoi a-t-on barré 1 ? Combien de diviseurs possède-t-il ?</p>
      <div className="fiche-lignes" style={{ height: 64 }} />
      <p>À l'étape 4, on s'arrête avant 11. Cherche le plus petit multiple de 11 qui n'était pas déjà barré : pourquoi n'est-il pas dans la grille ?</p>
      <div className="fiche-lignes" style={{ height: 64 }} />
      <h2>3. Sans la grille</h2>
      <p>Avec les critères de divisibilité et tes tables, dis si chacun de ces nombres est premier, et justifie : 87 ; 91 ; 97.</p>
      <div className="fiche-lignes" />
      <p className="operations-envers">
        Pour vérifier : il y a 25 nombres premiers plus petits que 100. Le plus petit multiple de 11 non barré serait 11 × 11 = 121, qui dépasse 100.
        87 = 3 × 29 (8 + 7 = 15), 91 = 7 × 13, et 97 est premier.
      </p>
    </>
  )
}

export const FICHES: Record<string, FicheAImprimer> = {
  'operations-quatre': { titre: 'Jeu : le défi des quatre 4', mission: 'Mission 4', vue: FicheQuatre },
  'operations-crible': { titre: 'Le crible d\'Ératosthène', mission: 'Mission 5', vue: FicheCrible },
}
