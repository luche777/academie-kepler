// Page d'essai (en développement seulement, adresse #/demo) : toutes les façons de répondre et toutes les figures du socle.

import { useState } from 'react'
import type { Figure, Question } from '../moteur/types'
import { frac } from '../moteur/nombres'
import { couple, expression, fraction, multi, numerique, qcm, texte } from '../moteur/verif'
import { QuestionVue } from './questions'
import { WIDGETS } from '../contenu'
import { FigureVue } from './figures'

const base = { gen: 'demo', obj: 'demo.1', explication: `Explication avec une fraction : ${frac(3, 4)} + ${frac(1, 4)} = 1.` }

const QUESTIONS: Question[] = [
  { ...base, kind: 'fraction', consigne: 'Calcule et donne le résultat sous forme de fraction simplifiée.', calcul: `${frac(1, 2)} + ${frac(1, 3)}`, attendu: frac(5, 6), solution: '5/6', verifier: fraction(5, 6, { simplifiee: true }) },
  { ...base, kind: 'texte', consigne: 'Réduis l\'expression.', calcul: '3x + 5 + 2x − 1', touches: ['x', '²', '+', '−', '(', ')'], aide: 'ex. : 4x + 7', attendu: '5x + 4', verifier: expression((x) => 5 * x + 4, { forme: 'reduite' }) },
  { ...base, kind: 'multi', consigne: 'Quels nombres sont divisibles par 3 ?', choix: ['12', '25', '111', '40', '9'], attendu: '12|111|9', verifier: multi(['12', '111', '9'], 'calcul') },
  { ...base, kind: 'qcm', consigne: 'Quelle fraction est la plus grande ?', choix: [frac(2, 3), frac(3, 5), frac(1, 2)], attendu: frac(2, 3), verifier: qcm(frac(2, 3), 'calcul') },
  {
    ...base, kind: 'point', consigne: 'Place le point M(3 ; −2).', attendu: 'M(3 ; −2)', solution: '3;-2', verifier: couple(3, -2, 'lecture', 'lecture'),
    figure: { type: 'repere', x: [-5, 5, 1], y: [-4, 4, 1], points: [{ p: [-2, 3], nom: 'A' }] },
  },
  {
    ...base, kind: 'point', consigne: 'Clique sur le symétrique de A par rapport à O.', attendu: 'A′(5 ; 1)', solution: '5;1', verifier: couple(5, 1),
    figure: { type: 'geo', vue: [0, 0, 8, 6], grille: true, elements: [{ t: 'point', p: [3, 3], nom: 'O', couleur: 'orange' }, { t: 'point', p: [1, 5], nom: 'A', cote: 'no' }, { t: 'polygone', pts: [[1, 5], [2, 2], [0, 3]], couleur: 'cyan', rempli: true }] },
  },
  {
    ...base, kind: 'nombre', consigne: 'Quelle est la mesure de l\'angle marqué ?', unite: '°', attendu: '50 °', verifier: numerique(50),
    figure: {
      type: 'geo', vue: [0, 0, 10, 6], elements: [
        { t: 'polygone', pts: [[1, 1], [9, 1], [4, 5]], rempli: true, couleur: 'cyan' },
        { t: 'point', p: [1, 1], nom: 'A', cote: 'so' }, { t: 'point', p: [9, 1], nom: 'B', cote: 'se' }, { t: 'point', p: [4, 5], nom: 'C', cote: 'n' },
        { t: 'angle', s: [1, 1], a: [9, 1], b: [4, 5], etiquette: '53°' }, { t: 'angle', s: [9, 1], a: [1, 1], b: [4, 5], etiquette: '?', couleur: 'orange' },
        { t: 'segment', a: [4, 5], b: [4, 1], tirets: true, couleur: 'orange', etiquette: 'h' }, { t: 'angle', s: [4, 1], a: [9, 1], b: [4, 5], droit: true, couleur: 'orange' },
        { t: 'segment', a: [1, 1], b: [4, 5], codage: 2 }, { t: 'droite', a: [0, 5.5], b: [10, 5.5], tirets: true, couleur: 'gris', nom: '(d)' },
      ],
    },
  },
  {
    ...base, kind: 'nombre', consigne: 'Combien de buts l\'équipe a-t-elle marqués en mars ?', attendu: '14', verifier: numerique(14),
    figure: { type: 'barres', titre: 'Buts marqués par mois', categories: ['janv.', 'févr.', 'mars', 'avr.'], valeurs: [8, 11, 14, 6] },
  },
  {
    ...base, kind: 'texte', consigne: 'Quel sport est le plus pratiqué ?', attendu: 'Football', verifier: texte(['football', 'foot', 'le football']),
    figure: { type: 'circulaire', titre: 'Sports pratiqués par les cadets', parts: [{ nom: 'Football', valeur: 45 }, { nom: 'Natation', valeur: 25 }, { nom: 'Escrime', valeur: 30 }], pourcentages: true },
  },
  {
    ...base, kind: 'nombre', consigne: 'Calcule le volume de ce pavé droit.', unite: 'cm³', attendu: '60 cm³', verifier: numerique(60),
    figure: { type: 'solide', forme: 'pave', dims: { L: '5 cm', l: '3 cm', h: '4 cm' } },
  },
  {
    ...base, kind: 'nombre', consigne: 'Que dit le lutin à la fin ?', attendu: '16', verifier: numerique(16),
    figure: { type: 'blocs', blocs: [{ b: 'evenement', txt: 'quand le drapeau vert est cliqué' }, { b: 'variable', txt: 'mettre n à 1' }, { b: 'repeter', fois: 4, corps: [{ b: 'variable', txt: 'mettre n à n × 2' }] }, { b: 'sortie', txt: 'dire n' }] },
  },
  {
    ...base, kind: 'nombre', consigne: 'Quel est le prix de 5 kg ?', unite: '€', attendu: '12,5 €', verifier: numerique(12.5),
    figure: { type: 'tableau', premiereColonneEnTete: true, lignes: [['Masse (kg)', '2', '5', '8'], ['Prix (€)', '5', '?', '20']] },
  },
]

const FIGURES: Figure[] = [
  { type: 'solide', forme: 'cube', dims: { L: '3 cm' } },
  { type: 'solide', forme: 'prisme', dims: { L: '6 cm', h: '4 cm', l: '10 cm' } },
  { type: 'solide', forme: 'cylindre', dims: { r: '3 cm', h: '8 cm' } },
  { type: 'cubes', hauteurs: [[3, 2, 1], [2, 1, 0], [1, 0, 0]] },
  { type: 'repere', x: [0, 10, 1], y: [0, 50, 10], nomX: 'temps (s)', nomY: 'distance (m)', lignes: [{ pts: [[0, 0], [10, 50]] }], points: [{ p: [4, 20], nom: 'A' }] },
  { type: 'geo', vue: [0, 0, 10, 5], elements: [{ t: 'droite', a: [0, 4], b: [10, 4], nom: '(d)' }, { t: 'droite', a: [0, 1], b: [10, 1], nom: '(d′)' }, { t: 'droite', a: [2, 0], b: [6, 5] }, { t: 'angle', s: [5.2, 4], a: [10, 4], b: [6, 5], etiquette: '51°', couleur: 'orange', rempli: true }, { t: 'angle', s: [2.8, 1], a: [10, 1], b: [6, 5], etiquette: '?', couleur: 'vert', rempli: true }, { t: 'cercle', c: [8.5, 2.5], r: 0.8, couleur: 'rose' }, { t: 'fleche', a: [7, 2], b: [8, 3], couleur: 'jaune', etiquette: 'v' }] },
]

export function Demo() {
  const [n, setN] = useState(0)
  return (
    <div className="page">
      <h1>Essai du socle</h1>
      <p className="discret">Question {n + 1} sur {QUESTIONS.length} · <button className="lien" onClick={() => setN((n + 1) % QUESTIONS.length)}>question suivante</button></p>
      <div className="panneau"><QuestionVue key={n} q={QUESTIONS[n]} mode="echauffement" onFini={() => setN((n + 1) % QUESTIONS.length)} /></div>
      <h2 className="titre-section">Figures</h2>
      {FIGURES.map((f, i) => <div key={i} className="panneau"><FigureVue figure={f} /></div>)}
    </div>
  )
}

/** Toutes les manipulations d'un chapitre, l'une sous l'autre (adresse #/demo/<dossier>), pour les essayer à la main. */
export function DemoChapitre({ dossier }: { dossier: string }) {
  const [faits, setFaits] = useState<string[]>([])
  const noms = Object.keys(WIDGETS).filter((n) => n.startsWith(`${dossier}-`))
  return (
    <div className="page">
      <h1>Manipulations : {dossier}</h1>
      {noms.map((n) => {
        const W = WIDGETS[n]
        return (
          <div key={n} className="panneau" id={n}>
            <p className="surtitre">{n} {faits.includes(n) && '· TERMINÉE (onFait appelé)'}</p>
            <W onFait={() => setFaits((f) => [...f, n])} />
          </div>
        )
      })}
    </div>
  )
}
