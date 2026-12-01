// Les manipulations de découverte du chapitre « Repérage sur une droite et dans le plan ».
// Chacune prévient la mission quand l'élève est allé au bout (onFait).

import { useState } from 'react'
import type { Figure, Pt } from '../../../moteur/types'
import type { Manipulation } from '../../types'
import { arrondi, egal, lire, nb } from '../../../moteur/nombres'
import { sons } from '../../../moteur/sons'
import { DroiteGraduee } from '../../../ui/base'
import { FigureVue, type Marque } from '../../../ui/figures'
import './styles.css'

type Props = { onFait: () => void }

const coord = (p: Pt) => `(${nb(p[0])} ; ${nb(p[1])})`
const memePoint = (a: Pt, b: Pt) => egal(a[0], b[0]) && egal(a[1], b[1])
const inverses = (a: Pt, b: Pt) => egal(a[0], b[1]) && egal(a[1], b[0])
const auSignePres = (a: Pt, b: Pt) => egal(Math.abs(a[0]), Math.abs(b[0])) && egal(Math.abs(a[1]), Math.abs(b[1]))

// ───────────── Mission 1 : découper l'unité, et voir ce que vaut une graduation ─────────────

const PARTS = [2, 4, 5, 10]
const CIBLES = [1.5, 0.75, -0.4, -1.3]

export function Decoupage({ onFait }: Props) {
  const [parts, setParts] = useState(2)
  const [n, setN] = useState(0)
  const [pose, setPose] = useState<number | null>(null)
  const [rep, setRep] = useState('')
  const [rates, setRates] = useState(0)
  const [fini, setFini] = useState(false)
  const pas = 1 / parts
  const question = n >= CIBLES.length
  const cible = CIBLES[Math.min(n, CIBLES.length - 1)]
  const reussi = pose !== null && egal(pose, cible)
  const atteignable = egal(cible * parts, Math.round(cible * parts))
  const k = Math.round(Math.abs(cible) * parts)

  function poser(v: number) {
    if (reussi) return
    setPose(v)
    if (egal(v, cible)) sons.juste(); else sons.faux()
  }
  function repondre() {
    if (egal(lire(rep) ?? NaN, 0.05)) { sons.juste(); setFini(true); onFait() } else { sons.faux(); setRates(rates + 1) }
  }

  if (question)
    return (
      <div>
        <table className="reperage-table">
          <thead><tr><th>Parts égales dans une unité</th>{PARTS.map((p) => <td key={p}>{p}</td>)}<td>20</td></tr></thead>
          <tbody><tr><th>Valeur d'une graduation</th>{PARTS.map((p) => <td key={p}>{nb(1 / p)}</td>)}<td>{fini ? '0,05' : '?'}</td></tr></tbody>
        </table>
        {!fini ? (
          <>
            <p className="consigne">Dernière question, sans la droite : si l'on découpait chaque unité en 20 parts égales, combien vaudrait une graduation ?</p>
            <form className="saisie" onSubmit={(e) => { e.preventDefault(); if (lire(rep) !== null) repondre() }}>
              <input value={rep} onChange={(e) => setRep(e.target.value)} aria-label="Valeur d'une graduation" placeholder="Ta réponse" autoComplete="off" />
              <button className="bouton" disabled={lire(rep) === null}>Valider</button>
            </form>
            {rates === 1 && <p className="indice">Regarde le tableau : plus il y a de parts, plus une graduation est petite. Avec 20 parts, il y en a deux fois plus qu'avec 10.</p>}
            {rates >= 2 && <p className="indice">Partage 1 unité en 20 parts égales : calcule 1 ÷ 20. C'est aussi la moitié de 0,1.</p>}
          </>
        ) : (
          <p className="reperage-bilan">Tu as trouvé la règle : quand une unité est découpée en plusieurs parts égales, une graduation vaut 1 divisé par le nombre de parts. Ici, 1 ÷ 20 = 0,05.</p>
        )}
      </div>
    )

  return (
    <div>
      <div className="reperage-reglage">
        <span>Découper chaque unité en</span>
        {PARTS.map((p) => (
          <button key={p} className={`touche ${p === parts ? 'reperage-actif' : ''}`} disabled={reussi} aria-pressed={p === parts} onClick={() => { setParts(p); setPose(null); sons.clic() }}>{p}</button>
        ))}
        <span>parts égales</span>
      </div>
      <DroiteGraduee d={{ min: -2, max: 2, pas, etiquettes: [-2, -1, 0, 1, 2] }} placer={poser} reperes={pose !== null ? [{ v: pose, couleur: reussi ? 'var(--vert)' : 'var(--orange)', nom: 'balise' }] : []} />
      <div className="reperage-mesures">
        <div><span>Parts égales dans une unité</span><b>{parts}</b></div>
        <div><span>Une graduation vaut</span><b>{nb(pas)}</b></div>
      </div>
      <p className="reperage-defi">Balise {n + 1} sur {CIBLES.length} : pose-la à l'abscisse {nb(cible)}.</p>
      {pose !== null && !reussi && (
        <p className="indice">
          {atteignable
            ? `Ta balise est à l'abscisse ${nb(pose)}. Compte depuis 0 : chaque graduation vaut ${nb(pas)}.${cible < 0 ? ' Les abscisses négatives sont à gauche de 0.' : ''}`
            : `Avec ce découpage, une graduation vaut ${nb(pas)} : aucune graduation ne tombe sur ${nb(cible)}. Essaie un autre découpage.`}
        </p>
      )}
      {reussi && (
        <div className="retour">
          <p>Balise posée : {k} graduation{k > 1 ? 's' : ''} de {nb(pas)} à {cible < 0 ? 'gauche' : 'droite'} de 0, cela fait bien {nb(cible)}.</p>
          <button className="bouton" onClick={() => { setN(n + 1); setPose(null) }}>{n + 1 < CIBLES.length ? 'Balise suivante' : 'Continuer'}</button>
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 1 : zoomer sur une portion de droite ─────────────

const SIGNAUX = [{ t: 6.4, min: 0 }, { t: -2.7, min: -10 }, { t: 3.58, min: 0 }]

export function Zoom({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [vue, setVue] = useState({ min: SIGNAUX[0].min, pas: 1 })
  const [rep, setRep] = useState('')
  const [aide, setAide] = useState<string | null>(null)
  const [trouve, setTrouve] = useState(false)
  const s = SIGNAUX[i]
  const max = arrondi(vue.min + 10 * vue.pas)
  const rang = (s.t - vue.min) / vue.pas
  const surGraduation = egal(rang, Math.round(rang))
  const gauche = arrondi(vue.min + Math.floor(rang + 1e-9) * vue.pas)
  const dernier = i + 1 >= SIGNAUX.length
  const debut = [0, 1, 2].map((j) => nb(arrondi(vue.min + j * vue.pas))).join(' ; ')

  function zoomer(v: number) {
    if (egal(v, gauche)) { sons.juste(); setVue({ min: v, pas: arrondi(vue.pas / 10) }); setAide(null) }
    else { sons.faux(); setAide(v > s.t ? `${nb(v)} est à droite du signal. Clique sur la graduation située juste à sa gauche.` : 'Il y a une graduation plus proche du signal, toujours à sa gauche.') }
  }
  function valider() {
    if (egal(lire(rep) ?? NaN, s.t)) { sons.juste(); setTrouve(true); setAide(null); if (dernier) onFait() }
    else { sons.faux(); setAide(`Entre ${nb(vue.min)} et ${nb(max)}, il y a 10 intervalles : une graduation vaut ${nb(vue.pas)}. Compte depuis ${nb(vue.min)} en allant vers la droite : ${debut}…`) }
  }
  function suivant() {
    setI(i + 1); setVue({ min: SIGNAUX[i + 1].min, pas: 1 }); setRep(''); setTrouve(false); setAide(null)
  }

  return (
    <div>
      <p className="reperage-defi">
        Signal {i + 1} sur {SIGNAUX.length}. {trouve ? `Localisé : son abscisse est ${nb(s.t)}.` : surGraduation ? 'Il est maintenant pile sur une graduation. Quelle est son abscisse ?' : 'Il est entre deux graduations : clique sur la graduation située juste à sa gauche pour zoomer.'}
      </p>
      <DroiteGraduee
        d={{ min: vue.min, max, pas: vue.pas, etiquettes: vue.pas === 1 ? Array.from({ length: 11 }, (_, j) => vue.min + j) : [vue.min, max] }}
        placer={surGraduation || trouve ? undefined : zoomer}
        reperes={[{ v: s.t, couleur: 'var(--cyan)', nom: 'signal' }]}
      />
      {vue.pas < 1 && <p className="discret">Tu regardes la portion de droite qui va de {nb(vue.min)} à {nb(max)}, découpée en 10 intervalles. On sait donc déjà que {nb(vue.min)} &lt; abscisse du signal &lt; {nb(max)}.</p>}
      {surGraduation && !trouve && (
        <form className="saisie" onSubmit={(e) => { e.preventDefault(); if (lire(rep) !== null) valider() }}>
          <input value={rep} onChange={(e) => setRep(e.target.value)} aria-label="Abscisse du signal" placeholder="Abscisse" autoComplete="off" />
          <button className="bouton" disabled={lire(rep) === null}>Valider</button>
        </form>
      )}
      {aide && <p className="indice">{aide}</p>}
      {trouve && !dernier && <button className="bouton" onClick={suivant}>Signal suivant</button>}
      {trouve && dernier && <p className="reperage-bilan">Entre deux graduations, il y a toujours d'autres nombres : il suffit de zoomer. Et sur une portion de droite, la méthode ne change pas : on cherche ce que vaut une graduation, puis on compte depuis un nombre écrit.</p>}
    </div>
  )
}

// ───────────── Mission 2 : la bataille spatiale ─────────────

const ECRAN: Figure = { type: 'repere', x: [-5, 5, 1], y: [-4, 4, 1] }
const DRONES: Pt[] = [[4, 1], [-3, 2], [2, -3], [-4, -2], [0, 3], [-2, 0]]
/** Pour les trois premiers drones, le viseur affiche ses coordonnées ; ensuite, il tombe en panne. */
const AVEC_AFFICHAGE = 3

export function Bataille({ onFait }: Props) {
  const [n, setN] = useState(0)
  const [viseur, setViseur] = useState<Pt | null>(null)
  const [rate, setRate] = useState<Pt | null>(null)
  const fini = n >= DRONES.length
  const cible = DRONES[Math.min(n, DRONES.length - 1)]
  const affichage = n < AVEC_AFFICHAGE

  function tirer() {
    if (!viseur) return
    if (memePoint(viseur, cible)) { sons.juste(); setN(n + 1); setViseur(null); setRate(null); if (n + 1 >= DRONES.length) onFait() }
    else { sons.faux(); setRate(viseur) }
  }
  const marques: Marque[] = [
    ...DRONES.slice(0, n).map((p): Marque => ({ p, couleur: 'vert', nom: coord(p) })),
    ...(viseur ? [{ p: viseur, couleur: 'orange', nom: affichage ? coord(viseur) : 'viseur' } as Marque] : []),
  ]

  return (
    <div>
      {!fini && (
        <div className="reperage-mesures">
          <div><span>Drone {n + 1} sur {DRONES.length} : le radar annonce</span><b>{coord(cible)}</b></div>
          <div><span>Ton viseur est en</span><b>{!viseur ? '…' : affichage ? coord(viseur) : 'panne !'}</b></div>
        </div>
      )}
      {!fini && !affichage && <p className="indice">Panne d'affichage : le viseur ne donne plus ses coordonnées. Sers-toi de ce que tu as observé.</p>}
      <FigureVue figure={ECRAN} placer={fini ? undefined : (p) => { setViseur(p); setRate(null); sons.clic() }} marques={marques} />
      {!fini && (
        <div className="pied">
          <button className="bouton" disabled={!viseur} onClick={tirer}>Tirer</button>
          <span className="discret">{viseur ? 'Tu peux encore déplacer le viseur avant de tirer.' : 'Clique sur l\'écran pour poser le viseur.'}</span>
        </div>
      )}
      {rate && !fini && (
        <p className="indice">
          Manqué : ton tir est parti en {coord(rate)}, le drone est en {coord(cible)}.
          {inverses(rate, cible) ? ' Tu as échangé les deux nombres : regarde lequel se lit sur l\'axe horizontal.' : auSignePres(rate, cible) ? ' Les distances sont bonnes : regarde de quel côté de 0 il faut aller.' : ''}
        </p>
      )}
      {fini && <p className="reperage-bilan">Six drones détruits. Tu as trouvé la règle du viseur : le premier nombre se lit sur l'axe horizontal (négatif : à gauche de 0), le second sur l'axe vertical (négatif : en dessous de 0).</p>}
    </div>
  )
}

// ───────────── Mission 2 : le dessin mystère ─────────────

const FUSEE: Pt[] = [[0, 5], [2, 2], [2, -2], [4, -4], [1, -3], [0, -5], [-1, -3], [-4, -4], [-2, -2], [-2, 2]]

export function Dessin({ onFait }: Props) {
  const [n, setN] = useState(0)
  const [rate, setRate] = useState<Pt | null>(null)
  const fini = n >= FUSEE.length
  const faits = FUSEE.slice(0, n)
  const cible = FUSEE[Math.min(n, FUSEE.length - 1)]
  const figure: Figure = {
    type: 'repere', x: [-5, 5, 1], y: [-6, 6, 1],
    points: faits.map((p) => ({ p, couleur: 'cyan' })),
    lignes: n >= 2 ? [{ pts: fini ? [...faits, FUSEE[0]] : faits, couleur: 'cyan' }] : [],
  }

  function poser(p: Pt) {
    if (memePoint(p, cible)) { sons.juste(); setRate(null); setN(n + 1); if (n + 1 >= FUSEE.length) onFait() }
    else { sons.faux(); setRate(p) }
  }

  return (
    <div className="reperage-duo">
      <div>
        <FigureVue figure={figure} placer={fini ? undefined : poser} marques={rate && !fini ? [{ p: rate, couleur: 'orange', nom: coord(rate) }] : []} />
        {rate && !fini && (
          <p className="indice">
            Ce point-là a pour coordonnées {coord(rate)}. Tu cherches {coord(cible)}
            {inverses(rate, cible) ? ' : l\'abscisse d\'abord, sur l\'axe horizontal.' : auSignePres(rate, cible) ? ' : regarde bien les signes.' : '.'}
          </p>
        )}
        {fini
          ? <p className="reperage-bilan">Une fusée ! Dix points et quelques traits ont suffi. Les jeux vidéo dessinent leurs décors de la même façon : avec des listes de coordonnées.</p>
          : <p className="discret">Clique sur le repère pour placer le point n° {n + 1}. Il sera relié au précédent.</p>}
      </div>
      <ol className="reperage-liste">
        {FUSEE.map((p, i) => <li key={i} className={i < n ? 'reperage-fait' : i === n ? 'reperage-actuel' : ''}>{coord(p)}</li>)}
        <li className={fini ? 'reperage-fait' : ''}>retour au n° 1</li>
      </ol>
    </div>
  )
}

export const WIDGETS: Record<string, Manipulation> = {
  'reperage-decoupage': Decoupage, 'reperage-zoom': Zoom, 'reperage-bataille': Bataille, 'reperage-dessin': Dessin,
}
