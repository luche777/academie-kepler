// Chapitre « Probabilités » : les fiches à imprimer (format A4, noir sur blanc).

import type { FicheAImprimer } from '../../types'
import { frac } from '../../../moteur/nombres'
import { Riche } from '../../../ui/base'
import './styles.css'

const FACES = ['1', '2', '3', '4', '5', '6']

function FicheExperience() {
  const cases = Array.from({ length: 5 }, (_, r) => Array.from({ length: 10 }, (_, c) => r * 10 + c + 1))
  return (
    <>
      <h1>Expérience : 50 lancers pour interroger le hasard</h1>
      <p className="fiche-meta">Probabilités · mission 3 · matériel : une pièce de monnaie, un dé à six faces, un crayon (et une calculatrice pour vérifier)</p>

      <h2>1. La question</h2>
      <p>Une pièce a une chance sur deux de tomber sur « pile ». Si je la lance 50 fois, vais-je obtenir exactement 25 fois « pile » ?</p>

      <h2>2. Mon pronostic (avant de lancer)</h2>
      <p>Je pense obtenir ……… fois « pile » sur 50 lancers, parce que ………………………………………………………………………………</p>

      <h2>3. Mon protocole</h2>
      <p>Je lance toujours la pièce de la même façon : je la fais tourner en l'air et je la laisse retomber sur la table. Après chaque lancer, j'écris tout de suite P (pile) ou F (face) dans la case suivante. Je garde tous les lancers, même ceux qui ne me plaisent pas.</p>

      <h2>4. Mes 50 lancers de la pièce</h2>
      <table className="fiche-tableau probabilites-fiche-cases">
        <tbody>{cases.map((rang) => <tr key={rang[0]}>{rang.map((n) => <td key={n}>{n}</td>)}</tr>)}</tbody>
      </table>

      <h2>5. Mon tableau d'effectifs et de fréquences</h2>
      <table className="fiche-tableau">
        <thead><tr><th>Résultat</th><th>Effectif</th><th>Fréquence (fraction)</th><th>Fréquence (nombre décimal)</th><th>Fréquence (pourcentage)</th></tr></thead>
        <tbody>
          <tr><th>Pile</th><td /><td /><td /><td /></tr>
          <tr><th>Face</th><td /><td /><td /><td /></tr>
          <tr><th>Total</th><td>50</td><td><Riche texte={frac(50, 50)} /></td><td>1</td><td>100 %</td></tr>
        </tbody>
      </table>
      <p>
        <Riche texte={`Rappel : fréquence = effectif ÷ effectif total. Astuce pour diviser par 50 : ${frac(27, 50)} = ${frac(54, 100)} = 0,54 = 54 %. Vérifie tes calculs : les deux effectifs font 50 à eux deux, et les deux fréquences font 1.`} />
      </p>

      <h2>6. La même expérience avec un dé : 50 lancers</h2>
      <p>À chaque lancer, trace un bâton dans la colonne de la face obtenue. À la fin, compte les bâtons et calcule les fréquences.</p>
      <table className="fiche-tableau probabilites-fiche-batons">
        <thead><tr><th>Face</th>{FACES.map((f) => <th key={f}>{f}</th>)}<th>Total</th></tr></thead>
        <tbody>
          <tr><th>Bâtons</th>{FACES.map((f) => <td key={f} />)}<td /></tr>
          <tr><th>Effectif</th>{FACES.map((f) => <td key={f} />)}<td>50</td></tr>
          <tr><th>Fréquence (nombre décimal)</th>{FACES.map((f) => <td key={f} />)}<td>1</td></tr>
        </tbody>
      </table>
      <p><Riche texte={`Avec un dé équilibré, la probabilité d'obtenir chaque face est ${frac(1, 6)}, soit environ 0,17. Entoure, dans ton tableau, la fréquence la plus éloignée de 0,17.`} /></p>

      <h2>7. Ma conclusion</h2>
      <p>Avec la pièce, la fréquence de « pile » que j'ai observée est ……………… ; la probabilité d'obtenir « pile » est ………………</p>
      <p>Complète : « Sur 50 lancers, la fréquence observée est …………………… de la probabilité, mais elle ne lui est pas forcément …………………… Si je recommençais l'expérience, je trouverais sans doute une fréquence …………………… »</p>
      <p>Mon pronostic était-il juste ? Que faudrait-il faire pour obtenir une fréquence encore plus proche de la probabilité ? Réponds par une ou deux phrases.</p>
      <div className="fiche-lignes" />
    </>
  )
}

function EchelleVierge() {
  const x = (i: number) => 30 + i * 64
  return (
    <svg viewBox="0 0 700 64" className="probabilites-fiche-echelle">
      <line x1="30" y1="24" x2="670" y2="24" stroke="#111" strokeWidth="1.6" />
      {Array.from({ length: 11 }, (_, i) => <line key={i} x1={x(i)} x2={x(i)} y1={i % 5 === 0 ? 10 : 17} y2={i % 5 === 0 ? 38 : 31} stroke="#111" strokeWidth={i % 5 === 0 ? 1.6 : 1.1} />)}
      {[0, 5, 10].map((i) => <text key={i} x={x(i)} y="60" textAnchor="middle" fontSize="13" fill="#555">……</text>)}
    </svg>
  )
}

function FicheSynthese() {
  return (
    <>
      <h1>Probabilités : ma fiche de synthèse</h1>
      <p className="fiche-meta">À compléter de mémoire, sans regarder le cahier, puis à corriger avec les encadrés « À retenir »</p>

      <h2>Les mots du hasard</h2>
      <p>Une expérience dont on connaît les résultats possibles, mais dont on ne peut pas prévoir le résultat, est une expérience ………………………</p>
      <p>On lance un dé à six faces. « Obtenir 4 » est une ……………… ; « obtenir un nombre pair » est un ………………………, réalisé par les issues ………………</p>
      <p>Un évènement qui ne se réalise jamais est ……………………… ; un évènement qui se réalise toujours est ………………………</p>

      <h2>L'échelle des probabilités</h2>
      <p>Écris 0 ; 0,5 et 1 sous les trois grandes graduations. Puis place la lettre de chaque évènement au-dessus de l'échelle, au bon endroit.</p>
      <EchelleVierge />
      <p>A : obtenir pile avec une pièce · B : obtenir 7 avec un dé à six faces · C : tirer une boule rouge dans une urne qui ne contient que des boules rouges · D : tirer une boule rouge dans une urne de 2 boules rouges et 8 boules bleues · E : obtenir un nombre strictement inférieur à 8 avec un dé à dix faces</p>

      <h2>Calculer une probabilité</h2>
      <p>Quand toutes les issues ont la même chance : probabilité = nombre d'issues qui ……………………… l'évènement ÷ nombre ……………… d'issues.</p>
      <p><Riche texte={`Un sac contient 3 billes vertes et 5 billes jaunes. La probabilité de tirer une bille verte est ……… (attention : ce n'est pas ${frac(3, 5)} !)`} /></p>
      <p><Riche texte={`Complète : ${frac(1, 4)} = 0,…… = …… % · ${frac(1, 5)} = …… = …… % · « une chance sur dix » = …… = …… %`} /></p>
      <p>Une probabilité est toujours comprise entre …… et ……</p>

      <h2>Fréquence et probabilité</h2>
      <p><Riche texte={`Sur 50 lancers d'une pièce, on obtient 27 fois « pile ». Effectif de « pile » : …… Fréquence de « pile » : ${frac('……', '……')} = …… = …… %`} /></p>
      <p>La ……………………… se calcule sans lancer et ne change pas. La ……………………… s'observe et change d'une série de lancers à l'autre.</p>
      <p>Vrai ou faux ? « Après quatre “pile” de suite, “face” a plus de chances de sortir. » ……………, car ……………………………………………………………</p>

      <h2>Un problème de mon invention</h2>
      <p><Riche texte={`Invente un sac de billes dans lequel la probabilité de tirer une bille bleue est ${frac(2, 5)}. Dessine-le, puis explique ton choix en une phrase.`} /></p>
      <div className="fiche-lignes" /><div className="fiche-lignes" />
    </>
  )
}

export const FICHES: Record<string, FicheAImprimer> = {
  'probabilites-experience': { titre: 'Expérience : 50 lancers pour interroger le hasard', mission: 'Mission 3', vue: FicheExperience },
  'probabilites-synthese': { titre: 'Probabilités : ma fiche de synthèse', mission: 'Fin du chapitre', vue: FicheSynthese },
}
