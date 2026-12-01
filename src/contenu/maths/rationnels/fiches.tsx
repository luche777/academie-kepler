// Chapitre « Nombres rationnels » : les fiches à imprimer (format A4).

import type { FicheAImprimer } from '../../types'
import { frac } from '../../../moteur/nombres'
import { Riche } from '../../../ui/base'
import './styles.css'

const R = ({ t }: { t: string }) => <Riche texte={t} />
const trou = frac('…', '…')

/** Une part de bande, avec sa fraction écrite au milieu. */
function Part({ x, y, w, n, d }: { x: number; y: number; w: number; n: number; d: number }) {
  const h = 31, cx = x + w / 2, cy = y + h / 2
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#fff" stroke="#111" strokeWidth="1.3" />
      {d === 1 ? <text x={cx} y={cy + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#111">1</text> : (
        <>
          <text x={cx} y={cy - 3} textAnchor="middle" fontSize="11.5" fill="#111">{n}</text>
          <line x1={cx - 7} x2={cx + 7} y1={cy} y2={cy} stroke="#111" strokeWidth="1" />
          <text x={cx} y={cy + 12} textAnchor="middle" fontSize="11.5" fill="#111">{d}</text>
        </>
      )}
    </g>
  )
}

const BANDES = [1, 2, 3, 4, 6, 8, 12]
/** Les pièces détachées pour additionner : [dénominateur, rangée, position de départ]. */
const PIECES: [number, number, number][] = [[2, 0, 0], [4, 0, 332], [6, 0, 504], [3, 1, 0]]

function FicheBandes() {
  const X = 20, L = 640, PAS = 38
  const yPieces = BANDES.length * PAS + 6
  return (
    <div className="rationnels-fiche">
      <h1>Mes bandes de fractions</h1>
      <p className="fiche-meta">Nombres rationnels · mission 1 · matériel : crayons de couleur, ciseaux</p>
      <h2>1. Prépare tes bandes</h2>
      <p>Colorie chaque bande d'une couleur différente, puis découpe les sept bandes en suivant leur contour, sans séparer les parts. Découpe aussi les quatre pièces du bas.</p>
      <svg viewBox={`0 0 680 ${yPieces + 2 * PAS - 4}`} className="rationnels-fiche-bandes">
        {BANDES.map((d, r) => Array.from({ length: d }, (_, k) => <Part key={`${d}-${k}`} x={X + (k * L) / d} y={4 + r * PAS} w={L / d} n={1} d={d} />))}
        <text x={X + L / 3 + 14} y={yPieces + PAS + 20} fontSize="12" fontStyle="italic" fill="#111">← Les quatre pièces à découper pour l'activité 4</text>
        {PIECES.map(([d, r, x]) => <Part key={`p${d}`} x={X + x} y={yPieces + r * PAS} w={L / d} n={1} d={d} />)}
      </svg>
      <h2>2. Compare</h2>
      <p>Pose deux bandes l'une sous l'autre, bien alignées à gauche. Complète avec &lt;, &gt; ou = :</p>
      <p className="rationnels-fiche-ligne">
        {[[2, 3, 3, 4], [5, 6, 7, 8], [1, 2, 4, 8], [3, 4, 5, 6], [5, 12, 1, 2]].map(([a, b, c, d]) => <span key={`${a}${b}${c}${d}`}><R t={`${frac(a, b)} …… ${frac(c, d)}`} /></span>)}
      </p>
      <h2>3. Trouve les fractions égales</h2>
      <p>Cherche, sur les autres bandes, les traits qui tombent exactement au même endroit :</p>
      <p className="rationnels-fiche-ligne">
        <span><R t={`${frac(1, 2)} = ${frac('…', 4)} = ${frac('…', 6)} = ${frac('…', 8)} = ${frac('…', 12)}`} /></span>
        <span><R t={`${frac(2, 3)} = ${frac('…', 6)} = ${frac('…', 12)}`} /></span>
        <span><R t={`${frac(3, 4)} = ${frac('…', 8)} = ${frac('…', 12)}`} /></span>
      </p>
      <h2>4. Additionne avec les pièces</h2>
      <p>Pose deux pièces bout à bout sur la bande « 1 », à partir de la gauche. Cherche la bande dont un trait tombe exactement au bout des deux pièces, et lis le résultat :</p>
      <p className="rationnels-fiche-ligne">
        {[[2, 3], [4, 3], [2, 4], [3, 6]].map(([a, b]) => <span key={`${a}${b}`}><R t={`${frac(1, a)} + ${frac(1, b)} = ${trou}`} /></span>)}
      </p>
      <p><b>Ce que je remarque.</b> Avant de comparer ou d'additionner deux fractions, il faut ………………………………………</p>
    </div>
  )
}

function FicheSynthese() {
  return (
    <div className="rationnels-fiche">
      <h1>Fractions : ma fiche de synthèse</h1>
      <p className="fiche-meta">Nombres rationnels · fin du chapitre · recto verso · à compléter de mémoire, puis à corriger avec la leçon</p>
      <h2>Fractions égales</h2>
      <p>On obtient une fraction égale en ……………………… (ou en ………………………) le numérateur et le dénominateur par un même nombre.</p>
      <p className="rationnels-fiche-ligne">
        <span><R t={`${frac(2, 3)} = ${frac('…', 12)}`} /></span>
        <span><R t={`${frac(3, 4)} = ${frac('…', 12)}`} /></span>
        <span><R t={`${frac(4, 7)} = ${frac(8, '…')}`} /></span>
        <span><R t={`${frac(10, 15)} = ${frac('…', 3)}`} /></span>
      </p>
      <h2>Comparer</h2>
      <p>Pour comparer deux fractions, je les écris d'abord avec le même ………………………, puis je compare les ………………………</p>
      <p>Complète avec &lt;, &gt; ou = :</p>
      <p className="rationnels-fiche-ligne">
        {[[2, 7, 5, 7], [3, 5, 3, 8], [2, 3, 3, 4], [8, 3, 6, 7], [1, 2, 4, 8]].map(([a, b, c, d]) => <span key={`${a}${b}${c}${d}`}><R t={`${frac(a, b)} …… ${frac(c, d)}`} /></span>)}
      </p>
      <h2>Additionner et soustraire</h2>
      <p>Même dénominateur : j'additionne (ou je soustrais) les ……………………… et je garde le ………………………</p>
      <p>Dénominateurs différents : j'écris d'abord les deux fractions avec ………………………………………………</p>
      <p className="rationnels-fiche-ligne">
        <span><R t={`${frac(3, 5)} + ${frac(4, 5)} = ${trou}`} /></span>
        <span><R t={`${frac(2, 3)} + ${frac(1, 4)} = ${frac('…', 12)} + ${frac('…', 12)} = ${trou}`} /></span>
        <span><R t={`${frac(4, 7)} − ${frac(2, 21)} = ${trou} − ${trou} = ${trou}`} /></span>
      </p>
      <p className="rationnels-fiche-ligne">
        <span><R t={`1 − ${frac(2, 3)} = ${trou}`} /></span>
        <span><R t={`3 + ${frac(2, 5)} = ${trou}`} /></span>
        <span><R t={`${frac(5, 6)} − ${frac(3, 4)} = ${trou} − ${trou} = ${trou}`} /></span>
      </p>
      <h2>L'erreur à ne jamais faire</h2>
      <p><R t={`Un cadet écrit ${frac(1, 2)} + ${frac(1, 3)} = ${frac(2, 5)}. Explique en une ou deux phrases pourquoi ce résultat est impossible.`} /></p>
      <div className="fiche-lignes" />
      <h2 style={{ breakBefore: 'page' }}>Un problème, avec un schéma</h2>
      <p><R t={`La serre utilise ${frac(1, 4)} de la réserve d'eau et l'équipage ${frac(1, 3)}. Quelle fraction de la réserve reste-t-il ? Partage la bande en parts égales et colorie, écris le calcul, puis réponds par une phrase.`} /></p>
      <svg viewBox="0 0 680 50" className="rationnels-fiche-bandes">
        <rect x="20" y="6" width="640" height="38" fill="#fff" stroke="#111" strokeWidth="1.5" />
      </svg>
      <div className="fiche-lignes" />
      <h2>Un problème de mesure</h2>
      <p><R t={`Un rover roule ${frac(3, 4)} km le matin, puis ${frac(5, 8)} km l'après-midi. Quelle distance parcourt-il en tout ? Est-ce plus ou moins que 1 km ?`} /></p>
      <div className="fiche-lignes" />
      <h2>Un problème de mon invention</h2>
      <p><R t={`Invente un problème dont la solution se calcule par ${frac(3, 4)} − ${frac(1, 6)}. Écris-le, puis résous-le : schéma, calcul, phrase de réponse.`} /></p>
      <div className="fiche-lignes" /><div className="fiche-lignes" />
      <h2>Ce que je sais faire</h2>
      <p>☐ Trouver des fractions égales   ☐ Comparer deux fractions   ☐ Additionner et soustraire   ☐ Résoudre un problème</p>
    </div>
  )
}

export const FICHES: Record<string, FicheAImprimer> = {
  'rationnels-bandes': { titre: 'Mes bandes de fractions', mission: 'Mission 1', vue: FicheBandes },
  'rationnels-synthese': { titre: 'Fractions : ma fiche de synthèse', mission: 'Fin du chapitre', vue: FicheSynthese },
}
