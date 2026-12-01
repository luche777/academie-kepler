// Chapitre « Statistiques » : les fiches à imprimer (format A4, noir sur blanc).

import type { FicheAImprimer } from '../../types'
import './styles.css'

/** Un quadrillage avec ses deux axes, à graduer par l'élève. « nomX » et « nomY » : ce que portent les axes (facultatif). */
function Quadrillage({ colonnes, rangs, cote, nomX, nomY, className }: { colonnes: number; rangs: number; cote: number; nomX?: string; nomY?: string; className?: string }) {
  const G = 34, H = 16, L = colonnes * cote, h = rangs * cote
  return (
    <svg viewBox={`0 0 ${G + L + 46} ${H + h + 22}`} className={className}>
      {Array.from({ length: rangs + 1 }, (_, i) => <line key={`h${i}`} x1={G} x2={G + L} y1={H + i * cote} y2={H + i * cote} stroke="#aaa" strokeWidth="0.7" />)}
      {Array.from({ length: colonnes + 1 }, (_, i) => <line key={`v${i}`} y1={H} y2={H + h} x1={G + i * cote} x2={G + i * cote} stroke="#aaa" strokeWidth="0.7" />)}
      <line x1={G} x2={G} y1={H - 10} y2={H + h} stroke="#111" strokeWidth="1.6" />
      <line x1={G} x2={G + L + 10} y1={H + h} y2={H + h} stroke="#111" strokeWidth="1.6" />
      <path d={`M ${G} ${H - 16} l -4 8 h 8 z M ${G + L + 16} ${H + h} l -8 -4 v 8 z`} fill="#111" />
      <text x={G - 6} y={H + h + 14} fontSize="11" textAnchor="end">0</text>
      {nomY && <text x={G + 8} y={H - 5} fontSize="11">{nomY}</text>}
      {nomX && <text x={G + L + 44} y={H + h + 16} fontSize="11" textAnchor="end">{nomX}</text>}
    </svg>
  )
}

const SPORTS = [['Foot', 16], ['Basket', 10], ['Judo', 8], ['Natation', 6]] as const

function FicheTracer() {
  return (
    <>
      <h1>Trois tracés pour les mêmes données</h1>
      <p className="fiche-meta">Statistiques · mission 2 · matériel : règle, rapporteur, crayon bien taillé, crayons de couleur</p>
      <p>Le club de l'Académie compte 40 licenciés. Chacun pratique un seul sport.</p>
      <h2>1. Complète le tableau</h2>
      <table className="statistiques-fiche-tableau">
        <thead><tr><th>Sport</th>{SPORTS.map(([s]) => <th key={s}>{s}</th>)}<th>Total</th></tr></thead>
        <tbody>
          <tr><th>Effectif</th>{SPORTS.map(([s, e]) => <td key={s}>{e}</td>)}<td>40</td></tr>
          <tr><th>Fréquence (fraction)</th>{SPORTS.map(([s]) => <td key={s} />)}<td>1</td></tr>
          <tr><th>Fréquence (en %)</th>{SPORTS.map(([s]) => <td key={s} />)}<td>100 %</td></tr>
          <tr><th>Angle de la part</th>{SPORTS.map(([s]) => <td key={s} />)}<td>360°</td></tr>
        </tbody>
      </table>
      <p>Aide : l'angle d'une part s'obtient en multipliant sa fréquence par 360°. Contrôle : la somme des quatre angles doit faire 360°.</p>
      <div className="statistiques-fiche-duo">
        <div>
          <h2>2. Le diagramme en barres</h2>
          <p>Échelle : 1 carreau pour 2 licenciés. Gradue l'axe vertical, trace les quatre barres à la règle, écris le nom du sport sous chaque barre et donne un titre.</p>
          <Quadrillage colonnes={9} rangs={9} cote={24} nomY="licenciés" />
        </div>
        <div>
          <h2>3. Le diagramme circulaire</h2>
          <p>Trace les quatre parts au rapporteur, en partant du rayon déjà dessiné. Colorie chaque part et écris une légende.</p>
          <svg viewBox="0 0 260 250">
            <circle cx="130" cy="128" r="112" fill="none" stroke="#111" strokeWidth="1.6" />
            <line x1="130" y1="128" x2="130" y2="16" stroke="#111" strokeWidth="1.4" />
            <path d="M 125 128 h 10 M 130 123 v 10" stroke="#111" strokeWidth="1.2" />
          </svg>
        </div>
      </div>
      <div className="statistiques-fiche-duo">
        <div>
          <h2>4. Le graphique</h2>
          <p>Licenciés du club, année après année. Année 1 : 20 ; année 2 : 25 ; année 3 : 25 ; année 4 : 35 ; année 5 : 40. Gradue les axes (1 carreau pour 5 licenciés), place les cinq points, puis relie-les à la règle.</p>
          <Quadrillage colonnes={11} rangs={9} cote={22} nomX="année" nomY="licenciés" />
        </div>
        <div>
          <h2>5. Je choisis</h2>
          <p>Quelle représentation montre le mieux que le foot attire presque la moitié des licenciés ?</p>
          <div className="statistiques-fiche-lignes" />
          <p>Laquelle montre le mieux que le club grandit ?</p>
          <div className="statistiques-fiche-lignes" />
          <p>Tes quatre barres et tes quatre parts sont-elles rangées dans le même ordre ? Pourquoi est-ce plus clair ?</p>
          <div className="statistiques-fiche-lignes" />
        </div>
      </div>
    </>
  )
}

function FicheEnquete() {
  const vides = [1, 2, 3, 4, 5, 6]
  return (
    <>
      <h1>Mon enquête de statisticien</h1>
      <p className="fiche-meta">Statistiques · mission 3 · matériel : règle, crayon, et un peu de patience</p>
      <h2>1. Ma question</h2>
      <p>Choisis <b>un sondage</b> (au moins 12 personnes : famille, amis, voisins, par téléphone aussi) ou <b>un relevé</b> (une mesure par jour, pendant 5 à 7 jours). Idées de sondage : sport préféré, plat préféré, saison préférée. Idées de relevé : température à midi, minutes de lecture, nombre de pas.</p>
      <p>Ma question : ……………………………………………………………………………………………………………</p>
      <h2>2. Je recueille et j'organise mes données</h2>
      <p>Sondage : un bâton par réponse, dès que tu l'obtiens, puis compte les effectifs. Relevé : écris le jour dans la première colonne et la mesure dans la colonne « Effectif ou mesure » ; laisse les autres colonnes vides.</p>
      <table className="statistiques-fiche-tableau">
        <thead><tr><th>Réponse (ou jour)</th><th>Bâtons</th><th>Effectif ou mesure</th><th>Fréquence (fraction)</th><th>Fréquence (en %)</th></tr></thead>
        <tbody>
          {vides.map((i) => <tr key={i}><th /><td /><td /><td /><td /></tr>)}
          <tr><th>Total</th><td /><td /><td>1</td><td>100 %</td></tr>
        </tbody>
      </table>
      <h2>3. Mon diagramme, à la règle</h2>
      <p>Sondage : un diagramme en barres. Relevé : un graphique (un point par jour). N'oublie pas le titre, ce que porte chaque axe, et des graduations régulières.</p>
      <Quadrillage colonnes={26} rangs={7} cote={23} className="statistiques-fiche-large" />
      <h2>4. Mes calculs et ma conclusion</h2>
      <p>Sondage — effectif total : ……… ; réponse la plus donnée : ………………………… , soit environ ……… % des réponses.</p>
      <p>Relevé — moyenne : ( ………………………………………………………… ) ÷ ……… = ………</p>
      <p>Ma conclusion, en une phrase qui répond à ma question :</p>
      <div className="statistiques-fiche-lignes" />
      <p>Mon œil critique : qu'est-ce qui pourrait rendre mon enquête peu fiable (trop peu de réponses, question mal posée, mesures prises à des heures différentes…) ?</p>
      <div className="statistiques-fiche-lignes une" />
    </>
  )
}

export const FICHES: Record<string, FicheAImprimer> = {
  'statistiques-tracer': { titre: 'Trois tracés pour les mêmes données', mission: 'Mission 2', vue: FicheTracer },
  'statistiques-enquete': { titre: 'Mon enquête de statisticien', mission: 'Mission 3', vue: FicheEnquete },
}
