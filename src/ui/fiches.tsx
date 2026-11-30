// Les fiches à imprimer (format A4) : travail à la règle, jeu de cartes, expérience, synthèse.

import type { ReactElement } from 'react'
import { fmt } from '../moteur/nombres'

function DroiteVierge({ n = 16, zero }: { n?: number; zero?: number }) {
  const L = 680, pas = L / n
  return (
    <svg viewBox={`0 0 ${L + 40} 56`} className="fiche-droite">
      <line x1="6" y1="22" x2={L + 30} y2="22" stroke="#111" strokeWidth="1.5" />
      <path d={`M ${L + 36} 22 l -10 -5 v 10 z`} fill="#111" />
      {Array.from({ length: n + 1 }, (_, i) => (
        <g key={i}>
          <line x1={10 + i * pas} x2={10 + i * pas} y1="14" y2="30" stroke="#111" strokeWidth="1.2" />
          {zero === i && <text x={10 + i * pas} y="48" textAnchor="middle" fontSize="14">0</text>}
          {zero !== undefined && zero + 1 === i && <text x={10 + i * pas} y="48" textAnchor="middle" fontSize="14">1</text>}
        </g>
      ))}
    </svg>
  )
}

function FicheDroite() {
  return (
    <>
      <h1>Ma droite graduée</h1>
      <p className="fiche-meta">Nombres relatifs · mission 2 · matériel : règle graduée, crayon bien taillé</p>
      <h2>1. Place les points</h2>
      <p>Sur cette droite, une graduation vaut 1. Place les points A(−3), B(5), C(−7) et D(2). Écris leur nom au-dessus.</p>
      <DroiteVierge zero={8} />
      <h2>2. Lis les abscisses</h2>
      <p>Écris sous chaque graduation marquée d'une croix le nombre qui convient (fais d'abord les croix toi-même sur la 2e, la 5e, la 11e et la 15e graduation).</p>
      <DroiteVierge zero={7} />
      <h2>3. Avec des demis</h2>
      <p>Ici, une graduation vaut 0,5. Écris 0 sous la graduation du milieu, puis place E(−2,5), F(1,5) et G(−0,5).</p>
      <DroiteVierge n={16} />
      <h2>4. À toi de tracer</h2>
      <p>Sur ton cahier, trace à la règle une droite graduée de −6 à 6, avec 1 cm pour unité. Place un point M(4) et son opposé M′. Mesure à la règle la distance de chacun à zéro : que remarques-tu ? Écris ta réponse en une phrase.</p>
      <div className="fiche-lignes" />
    </>
  )
}

const CARTES_BATAILLE = [...Array.from({ length: 21 }, (_, i) => i - 10), -9, -8, -7, -6, -5, -4, -3, -2, 3, 5, 7]

function FicheBataille() {
  return (
    <>
      <h1>La bataille des relatifs</h1>
      <p className="fiche-meta">Nombres relatifs · mission 6 · 2 joueurs · à imprimer sur papier épais, puis découper</p>
      <div className="fiche-regles">
        <p><b>Bataille classique.</b> On partage les cartes. Chacun retourne une carte : la plus grande l'emporte. Attention, −2 bat −9 !</p>
        <p><b>Bataille des sommes.</b> Chacun retourne deux cartes et les additionne à voix haute. La plus grande somme l'emporte.</p>
        <p><b>Bataille des différences.</b> Chacun retourne deux cartes et calcule « la première moins la seconde ». Le plus grand résultat l'emporte. Celui qui se trompe donne ses cartes.</p>
      </div>
      <div className="fiche-cartes">
        {CARTES_BATAILLE.map((v, i) => <div key={i} className={v < 0 ? 'neg' : v > 0 ? 'pos' : ''}>{fmt(v)}</div>)}
      </div>
    </>
  )
}

function FicheTemperatures() {
  const jours = ['Jour 1', 'Jour 2', 'Jour 3', 'Jour 4', 'Jour 5']
  return (
    <>
      <h1>Expérience : le relevé de températures</h1>
      <p className="fiche-meta">Nombres relatifs · mission 1 · matériel : un thermomètre extérieur (ou la température relevée sur un site de météo, toujours le même)</p>
      <h2>1. La question</h2>
      <p>De combien de degrés la température change-t-elle entre le matin et le soir, là où j'habite ?</p>
      <h2>2. Mon hypothèse (avant de mesurer)</h2>
      <p>Je pense que l'écart sera d'environ ……… degrés, parce que ………………………………………………………………………</p>
      <h2>3. Mon protocole</h2>
      <p>Je mesure toujours au même endroit, à l'ombre, à la même heure : le matin à ……… h et le soir à ……… h.</p>
      <h2>4. Mes mesures</h2>
      <table className="fiche-tableau">
        <thead><tr><th></th>{jours.map((j) => <th key={j}>{j}</th>)}</tr></thead>
        <tbody>
          <tr><th>Date</th>{jours.map((j) => <td key={j} />)}</tr>
          <tr><th>Matin (°C)</th>{jours.map((j) => <td key={j} />)}</tr>
          <tr><th>Soir (°C)</th>{jours.map((j) => <td key={j} />)}</tr>
          <tr><th>Écart : soir − matin</th>{jours.map((j) => <td key={j} />)}</tr>
        </tbody>
      </table>
      <h2>5. Mon graphique</h2>
      <p>Place un point pour chaque mesure (bleu pour le matin, rouge pour le soir). Gradue toi-même l'axe vertical, en prévoyant des températures négatives.</p>
      <svg viewBox="0 0 700 300" className="fiche-grille">
        {Array.from({ length: 13 }, (_, i) => <line key={`h${i}`} x1="50" x2="690" y1={10 + i * 23} y2={10 + i * 23} stroke="#bbb" strokeWidth="0.7" />)}
        {Array.from({ length: 11 }, (_, i) => <line key={`v${i}`} y1="10" y2="286" x1={50 + i * 64} x2={50 + i * 64} stroke="#bbb" strokeWidth="0.7" />)}
        <line x1="50" x2="50" y1="6" y2="290" stroke="#111" strokeWidth="1.5" />
        <text x="8" y="16" fontSize="12">°C</text>
        {jours.map((j, i) => <text key={j} x={82 + i * 128} y="299" fontSize="11" textAnchor="middle">{j}</text>)}
      </svg>
      <h2>6. Ma conclusion</h2>
      <p>La température la plus basse : ……… °C. La plus haute : ……… °C. L'écart entre les deux : ……… degrés (écris le calcul).</p>
      <p>Mon hypothèse était-elle juste ? Qu'est-ce qui pourrait fausser mes mesures ?</p>
      <div className="fiche-lignes" />
    </>
  )
}

function FicheSynthese() {
  return (
    <>
      <h1>Nombres relatifs : ma fiche de synthèse</h1>
      <p className="fiche-meta">À compléter de mémoire, sans regarder le cahier, puis à corriger avec le mémo du carnet</p>
      <h2>Le vocabulaire</h2>
      <p>Les nombres relatifs sont les nombres ……………… et les nombres ………………</p>
      <p>Le seul nombre à la fois positif et négatif est ………</p>
      <p>L'opposé de 6 est ……… ; l'opposé de −2,5 est ……… ; la distance à zéro de −9 est ………</p>
      <h2>Comparer</h2>
      <p>Entre deux nombres négatifs, le plus grand est celui qui est le plus ……………… de zéro.</p>
      <p>Complète avec &lt; ou &gt; : −8 …… −3 ; −1 …… 0 ; −4,5 …… −4,05 ; 2 …… −20</p>
      <h2>Additionner</h2>
      <p>Même signe : j'……………… les distances à zéro et je garde le signe.</p>
      <p>Signes contraires : je ……………… les distances à zéro et je prends le signe du nombre le plus ……………… de zéro.</p>
      <p>(−7) + (−5) = ……… ; (−7) + 5 = ……… ; 7 + (−5) = ……… ; (−3) + 9 + (−6) = ………</p>
      <h2>Soustraire</h2>
      <p>Soustraire un nombre, c'est ……………… son ………………</p>
      <p>4 − (−6) = ……… ; (−4) − 6 = ……… ; (−4) − (−6) = ………</p>
      <h2>Simplifier une écriture</h2>
      <p>(+5) + (−3) − (−2) = ……………………… = ………</p>
      <h2>Un problème de mon invention</h2>
      <p>Invente un problème dont la solution est −12 + 20, écris-le, puis résous-le avec la méthode en quatre temps.</p>
      <div className="fiche-lignes" /><div className="fiche-lignes" />
    </>
  )
}

export const FICHES: Record<string, { titre: string; mission: string; vue: () => ReactElement }> = {
  temperatures: { titre: 'Expérience : le relevé de températures', mission: 'Mission 1', vue: FicheTemperatures },
  droite: { titre: 'Ma droite graduée', mission: 'Mission 2', vue: FicheDroite },
  bataille: { titre: 'Jeu de cartes : la bataille des relatifs', mission: 'Mission 6', vue: FicheBataille },
  synthese: { titre: 'Ma fiche de synthèse', mission: 'Fin du chapitre', vue: FicheSynthese },
}

export function Fiche({ id }: { id: string }) {
  const f = FICHES[id]
  if (!f) return <div className="page"><div className="panneau">Fiche introuvable.</div></div>
  const Vue = f.vue
  return (
    <div className="fiche-page">
      <div className="fiche-barre">
        <a href="#/fiches">← Toutes les fiches</a>
        <button className="bouton" onClick={() => window.print()}>Imprimer</button>
      </div>
      <article className="fiche">
        <div className="fiche-entete"><span>Académie Kepler · Mathématiques 5e</span><span>Prénom : ………………… Date : …………</span></div>
        <Vue />
      </article>
    </div>
  )
}

export function ListeFiches() {
  return (
    <div className="page">
      <h1>Fiches à imprimer</h1>
      <p className="discret">Du travail sur papier, à la règle et au crayon : indispensable pour apprendre à tracer, à rédiger et à mener une expérience.</p>
      <div className="liste-fiches">
        {Object.entries(FICHES).map(([id, f]) => (
          <a key={id} className="panneau" href={`#/fiche/${id}`}><span className="surtitre">{f.mission}</span><h3>{f.titre}</h3></a>
        ))}
      </div>
    </div>
  )
}
