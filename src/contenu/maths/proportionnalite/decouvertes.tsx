// Les manipulations de découverte du chapitre « Proportionnalité ».
// Chacune prévient la mission quand l'élève est allé au bout (onFait).

import { useState } from 'react'
import type { Figure, Pt } from '../../../moteur/types'
import type { Manipulation } from '../../types'
import { arrondi, choix, egal, frac, lire, nb } from '../../../moteur/nombres'
import { sons } from '../../../moteur/sons'
import { Riche } from '../../../ui/base'
import { FigureVue } from '../../../ui/figures'
import './styles.css'

type Props = { onFait: () => void }

// ───────────── Mission 1 : le doseur de recette ─────────────

/** La pâte à crêpes de la cantine, pour 4 personnes. */
const RECETTE = [
  { nom: 'Farine', base: 200, unite: 'g' },
  { nom: 'Œufs', base: 2, unite: '' },
  { nom: 'Lait', base: 40, unite: 'cL' },
  { nom: 'Sucre', base: 20, unite: 'g' },
]
const REGLAGES = [
  { cible: 8, texte: 'Règle le doseur sur 8 personnes.', bilan: 'Deux fois plus de personnes : toutes les quantités ont doublé. Les 200 g de farine sont devenus 400 g.' },
  { cible: 12, texte: 'Règle maintenant le doseur sur 12 personnes.', bilan: '12 = 3 × 4 : toutes les quantités de la recette de base sont multipliées par 3. Regarde aussi : 12 = 8 + 4, et 600 g = 400 g + 200 g.' },
  { cible: 2, texte: 'Et pour 2 personnes seulement ?', bilan: 'Deux fois moins de personnes que dans la recette de base : toutes les quantités sont divisées par 2.' },
]
const INVARIANTS = ['La quantité de lait', 'Le temps de cuisson d\'une crêpe', 'Le nombre d\'œufs']

export function Doseur({ onFait }: Props) {
  const [n, setN] = useState(4)
  const [etape, setEtape] = useState(0)
  const [atteint, setAtteint] = useState(false)
  const [rep, setRep] = useState('')
  const [rate, setRate] = useState(false)
  const reglage = REGLAGES[etape]
  function bouger(v: number) {
    setN(v)
    if (reglage && !atteint && v === reglage.cible) { setAtteint(true); sons.juste() }
  }
  function suivante() { setEtape(etape + 1); setAtteint(false); setRate(false) }
  function predire() {
    if (lire(rep) === 1500) { sons.juste(); suivante() } else { sons.faux(); setRate(true) }
  }
  function choisir(c: string) {
    if (c === INVARIANTS[1]) { sons.juste(); setEtape(5); setRate(false); onFait() } else { sons.faux(); setRate(true) }
  }
  return (
    <div className="proportionnalite-doseur">
      <label className="proportionnalite-curseur">
        <span>Nombre de personnes : <b>{n}</b></span>
        <input type="range" min={2} max={20} step={2} value={n} onChange={(e) => bouger(Number(e.target.value))} aria-label="Nombre de personnes" />
      </label>
      <table className="proportionnalite-quantites">
        <tbody>
          {RECETTE.map((r) => {
            const q = (r.base * n) / 4
            return (
              <tr key={r.nom}>
                <th>{r.nom}</th>
                <td className="proportionnalite-jauge"><i style={{ width: `${(100 * n) / 20}%` }} /></td>
                <td><b>{nb(q)}</b> {r.unite}</td>
              </tr>
            )
          })}
          <tr className="proportionnalite-fixe">
            <th>Cuisson d'une crêpe</th>
            <td className="proportionnalite-jauge"><i style={{ width: '20%' }} /></td>
            <td><b>2</b> min</td>
          </tr>
        </tbody>
      </table>
      {reglage && !atteint && <p className="defi">Étape {etape + 1} sur 5 : {reglage.texte}</p>}
      {reglage && atteint && (
        <div className="retour">
          <p>{reglage.bilan}</p>
          <button className="bouton" onClick={suivante}>Continuer</button>
        </div>
      )}
      {etape === 3 && (
        <>
          <p className="defi">Étape 4 sur 5 : le doseur s'arrête à 20 personnes, mais l'équipage en compte 30. Quelle masse de farine faut-il prévoir ?</p>
          <form className="saisie" onSubmit={(e) => { e.preventDefault(); predire() }}>
            <input value={rep} onChange={(e) => setRep(e.target.value)} aria-label="Masse de farine pour 30 personnes" autoComplete="off" />
            <span className="unite">g</span>
            <button className="bouton" disabled={lire(rep) === null}>Vérifier</button>
          </form>
          {rate && <p className="indice">Pas encore. 30 = 3 × 10, ou bien 30 = 20 + 10 : règle le doseur sur 10 ou sur 20 pour t'aider.</p>}
        </>
      )}
      {etape === 4 && (
        <>
          <p className="defi">Étape 5 sur 5 : exact, 1 500 g. Dernière question : quand tu bougeais le curseur, une seule ligne ne changeait jamais. Laquelle ?</p>
          <div className="choix">{INVARIANTS.map((c) => <button key={c} className="choix-btn" onClick={() => choisir(c)}>{c}</button>)}</div>
          {rate && <p className="indice">Bouge encore le curseur et regarde bien chaque ligne.</p>}
        </>
      )}
      {etape === 5 && <p className="defi">La farine, les œufs, le lait et le sucre sont proportionnels au nombre de personnes. Le temps de cuisson d'une crêpe, lui, ne dépend pas du nombre d'invités : tout n'est pas proportionnel.</p>}
    </div>
  )
}

// ───────────── Mission 2 : la machine « × k » ─────────────

const SECRETS = [[2, 3, 4, 5], [1.5, 2.5, 3.5], [0.5, 0.4, 0.2]]

export function Machine({ onFait }: Props) {
  const [secrets] = useState(() => SECRETS.map((l) => choix(l)))
  const [num, setNum] = useState(0)
  const [entrees, setEntrees] = useState<number[]>([])
  const [rep, setRep] = useState('')
  const [etat, setEtat] = useState<'cherche' | 'faux' | 'trouve'>('cherche')
  const k = secrets[num]
  const derniere = entrees[entrees.length - 1]
  const tri = [...entrees].sort((a, b) => a - b)
  const proposition = lire(rep)
  /** L'élève a-t-il proposé un écart « sortie − entrée » ? (raisonnement additif) */
  const additif = etat === 'faux' && proposition !== null ? entrees.find((e) => egal(arrondi(e * k - e), proposition)) : undefined
  function envoyer(e: number) { sons.clic(); if (!entrees.includes(e)) setEntrees([...entrees, e]); else setEntrees([...entrees.filter((x) => x !== e), e]) }
  function verifier() {
    if (proposition !== null && egal(proposition, k)) { sons.juste(); setEtat('trouve'); if (num === SECRETS.length - 1) onFait() } else { sons.faux(); setEtat('faux') }
  }
  function suivante() { setNum(num + 1); setEntrees([]); setRep(''); setEtat('cherche') }
  return (
    <div className="proportionnalite-machine">
      <p className="discret">Machine {num + 1} sur {SECRETS.length}. Choisis un nombre à envoyer dans la machine.</p>
      <div className="proportionnalite-entrees">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((e) => <button key={e} className="touche" disabled={etat === 'trouve'} onClick={() => envoyer(e)}>{e}</button>)}
      </div>
      <div className="proportionnalite-rouage">
        <span className="proportionnalite-case">{derniere === undefined ? '…' : nb(derniere)}</span>
        <span className="proportionnalite-fleche">→</span>
        <span className="proportionnalite-boite">× {etat === 'trouve' ? nb(k) : '?'}</span>
        <span className="proportionnalite-fleche">→</span>
        <span className="proportionnalite-case sortie">{derniere === undefined ? '…' : nb(arrondi(derniere * k))}</span>
      </div>
      {tri.length > 0 && <FigureVue figure={{ type: 'tableau', premiereColonneEnTete: true, lignes: [['Entrée', ...tri.map((e) => nb(e))], ['Sortie', ...tri.map((e) => nb(arrondi(e * k)))]] }} />}
      {etat !== 'trouve' && entrees.length < 2 && <p className="discret">Fais au moins deux essais avant de proposer le nombre secret.</p>}
      {etat !== 'trouve' && entrees.length >= 2 && (
        <form className="saisie" onSubmit={(e) => { e.preventDefault(); verifier() }}>
          <label>La machine multiplie par <input value={rep} onChange={(e) => { setRep(e.target.value); setEtat('cherche') }} aria-label="Nombre secret" autoComplete="off" /></label>
          <button className="bouton" disabled={proposition === null}>Vérifier</button>
        </form>
      )}
      {etat === 'faux' && (
        <p className="indice">
          {additif !== undefined
            ? `Ajouter ${nb(proposition!)} marche pour l'entrée ${additif}, mais pas pour les autres : vérifie. La machine n'ajoute pas, elle multiplie.`
            : 'Pas encore. Pour chaque colonne du tableau, divise la sortie par l\'entrée. Tu peux aussi envoyer le nombre 1.'}
        </p>
      )}
      {etat === 'trouve' && (
        <div className="retour">
          <p>Oui : la machine multiplie toujours par {nb(k)}. Dans chaque colonne, sortie ÷ entrée = {nb(k)} : c'est le coefficient de proportionnalité.{k < 1 ? ' Multiplier par un nombre plus petit que 1 donne un résultat plus petit.' : ''}</p>
          {num < SECRETS.length - 1
            ? <button className="bouton" onClick={suivante}>Machine suivante</button>
            : <p className="defi">Trois machines, trois coefficients. Un prix au kilogramme, une vitesse moyenne ou une échelle fonctionnent exactement comme ces machines.</p>}
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 3 : la grille des 100 ─────────────

const TOTAUX = [2, 4, 5, 10, 20, 25, 50]
const DEFIS_GRILLE: { texte: string; ok: (p: number, t: number) => boolean; bilan: string }[] = [
  { texte: 'Fabrique 50 % avec un total de 4.', ok: (p, t) => t === 4 && p === 2, bilan: '2 sur 4, c\'est la moitié : 50 cases sur 100, donc 50 %.' },
  { texte: 'Fabrique encore 50 %, mais avec un autre total.', ok: (p, t) => t !== 4 && 2 * p === t, bilan: 'Des nombres différents, mais la même proportion : la moitié, c\'est toujours 50 %.' },
  { texte: 'Aya a marqué 12 penaltys sur 20. Fabrique sa proportion.', ok: (p, t) => t === 20 && p === 12, bilan: '12 sur 20, c\'est comme 60 sur 100 : Aya a 60 % de réussite.' },
  { texte: 'Inès a marqué 14 penaltys sur 25. Fabrique sa proportion. Qui est la plus adroite ?', ok: (p, t) => t === 25 && p === 14, bilan: 'Inès a marqué plus de buts (14 contre 12), mais elle a tiré plus souvent : 56 % de réussite, contre 60 % pour Aya. Ramener les proportions sur 100 permet de les comparer.' },
]

export function Grille({ onFait }: Props) {
  const [t, setT] = useState(4)
  const [p, setP] = useState(1)
  const [defi, setDefi] = useState(0)
  const fini = defi >= DEFIS_GRILLE.length
  const reussi = !fini && DEFIS_GRILLE[defi].ok(p, t)
  const pct = (100 * p) / t
  function regler(np: number, nt: number) {
    const q = Math.max(0, Math.min(nt, np))
    setP(q); setT(nt)
    if (!fini && !reussi && DEFIS_GRILLE[defi].ok(q, nt)) sons.juste(); else sons.clic()
  }
  function suivant() {
    const d = defi + 1
    setDefi(d)
    if (d >= DEFIS_GRILLE.length) onFait()
  }
  return (
    <div className="proportionnalite-grille">
      <div className="proportionnalite-reglages">
        <div>
          <span className="discret">Le total</span>
          <div className="proportionnalite-totaux">{TOTAUX.map((x) => <button key={x} className={`touche ${x === t ? 'choisi' : ''}`} disabled={reussi} onClick={() => regler(p, x)}>{x}</button>)}</div>
        </div>
        <div>
          <span className="discret">La partie</span>
          <div className="proportionnalite-partie">
            <button className="touche" disabled={reussi || p <= 0} onClick={() => regler(p - 1, t)} aria-label="Une unité de moins">−</button>
            <b>{p}</b>
            <button className="touche" disabled={reussi || p >= t} onClick={() => regler(p + 1, t)} aria-label="Une unité de plus">+</button>
          </div>
        </div>
      </div>
      <div className="proportionnalite-vues">
        <svg viewBox="0 0 204 204" className="proportionnalite-cent" role="img" aria-label={`${pct} cases colorées sur 100`}>
          {Array.from({ length: 100 }, (_, i) => <rect key={i} x={2 + Math.floor(i / 10) * 20} y={2 + (i % 10) * 20} width="18" height="18" rx="3" className={i < pct ? 'pleine' : 'vide'} />)}
        </svg>
        <div className="proportionnalite-egalites">
          <svg viewBox="0 0 304 34" className="proportionnalite-bande" role="img" aria-label={`${p} parts colorées sur ${t}`}>
            {Array.from({ length: t }, (_, i) => <rect key={i} x={2 + (i * 300) / t} y="2" width={300 / t - 1.5} height="30" rx="3" className={i < p ? 'pleine' : 'vide'} />)}
          </svg>
          <p className="calcul"><Riche texte={`${p} sur ${t} = ${frac(p, t)} = ${frac(pct, 100)} = ${pct} %`} /></p>
        </div>
      </div>
      {!fini && !reussi && <p className="defi">Défi {defi + 1} sur {DEFIS_GRILLE.length} : {DEFIS_GRILLE[defi].texte}</p>}
      {reussi && (
        <div className="retour">
          <p>{DEFIS_GRILLE[defi].bilan}</p>
          <button className="bouton" onClick={suivant}>{defi + 1 < DEFIS_GRILLE.length ? 'Défi suivant' : 'Terminer'}</button>
        </div>
      )}
      {fini && <p className="defi">Un pourcentage, c'est une proportion ramenée à un total de 100. Tu peux continuer à explorer la grille.</p>}
    </div>
  )
}

// ───────────── Mission 4 : du tableau au graphique ─────────────

type Genre = 'prop' | 'decale' | 'brise'
const REPONSES: Record<Genre, string> = {
  prop: 'Les points sont alignés avec l\'origine du repère',
  decale: 'Les points sont alignés, mais pas avec l\'origine',
  brise: 'Les points ne sont pas alignés',
}
const RELEVES: { titre: string; a: string; b: string; pts: Pt[]; ligne: Pt[]; genre: Genre; bilan: string }[] = [
  {
    titre: 'Des tickets de manège à 3 € pièce', a: 'Nombre de tickets', b: 'Prix (€)', pts: [[1, 3], [2, 6], [3, 9], [4, 12]], ligne: [[0, 0], [4, 12]], genre: 'prop',
    bilan: 'Prix = 3 × nombre de tickets : c\'est une situation de proportionnalité, et les points sont alignés avec l\'origine du repère.',
  },
  {
    titre: 'Du karting : 4 € d\'inscription, puis 2 € par tour', a: 'Nombre de tours', b: 'Prix (€)', pts: [[1, 6], [2, 8], [3, 10], [4, 12]], ligne: [[0, 4], [4, 12]], genre: 'decale',
    bilan: 'Les points sont alignés, mais la droite part de 4 € (l\'inscription) et non de l\'origine. Ce n\'est pas une situation de proportionnalité : 2 tours ne coûtent pas le double de 1 tour.',
  },
  {
    titre: 'La hauteur d\'un plant de tomate, semaine après semaine', a: 'Semaine', b: 'Hauteur (cm)', pts: [[1, 2], [2, 5], [3, 9], [4, 10]], ligne: [[1, 2], [2, 5], [3, 9], [4, 10]], genre: 'brise',
    bilan: 'Les points ne sont pas alignés : le plant ne grandit pas de la même façon chaque semaine. Ce n\'est pas une situation de proportionnalité.',
  },
]

export function Points({ onFait }: Props) {
  const [num, setNum] = useState(0)
  const [places, setPlaces] = useState<Pt[]>([])
  const [message, setMessage] = useState('')
  const [juste, setJuste] = useState(false)
  const r = RELEVES[num]
  const complet = places.length === r.pts.length
  const figure: Figure = { type: 'repere', x: [0, 5, 1], y: [0, 13, 1], nomX: r.a.toLowerCase(), nomY: r.b.toLowerCase(), lignes: complet ? [{ pts: r.ligne, tirets: true }] : [] }
  function placer(p: Pt) {
    if (complet) return
    const dansLeTableau = r.pts.some((q) => q[0] === p[0] && q[1] === p[1])
    if (!dansLeTableau) { sons.faux(); setMessage(`Le point (${p[0]} ; ${p[1]}) n'est pas dans le tableau. L'abscisse se lit sur l'axe horizontal, l'ordonnée sur l'axe vertical.`); return }
    if (places.some((q) => q[0] === p[0])) return
    sons.juste(); setMessage(''); setPlaces([...places, p])
  }
  function repondre(g: Genre) {
    if (g === r.genre) { sons.juste(); setJuste(true); setMessage(''); if (num === RELEVES.length - 1) onFait() } else { sons.faux(); setMessage('Regarde bien la ligne en pointillés : est-elle droite ? Passe-t-elle par l\'origine du repère, le point (0 ; 0) ?') }
  }
  function suivant() { setNum(num + 1); setPlaces([]); setJuste(false); setMessage('') }
  return (
    <div className="proportionnalite-points">
      <p className="discret">Tableau {num + 1} sur {RELEVES.length}</p>
      <h3>{r.titre}</h3>
      <FigureVue figure={{ type: 'tableau', premiereColonneEnTete: true, lignes: [[r.a, ...r.pts.map((p) => nb(p[0]))], [r.b, ...r.pts.map((p) => nb(p[1]))]] }} />
      <FigureVue figure={figure} placer={complet ? undefined : placer} marques={places.map((p) => ({ p, couleur: 'vert' as const }))} />
      {!complet && <p className="defi">Clique dans le repère pour placer les {r.pts.length} points du tableau ({places.length} sur {r.pts.length}).</p>}
      {complet && !juste && (
        <>
          <p className="defi">Les points sont placés et reliés. Que remarques-tu ?</p>
          <div className="choix">{(Object.keys(REPONSES) as Genre[]).map((g) => <button key={g} className="choix-btn" onClick={() => repondre(g)}>{REPONSES[g]}</button>)}</div>
        </>
      )}
      {message && <p className="indice">{message}</p>}
      {juste && (
        <div className="retour">
          <p>{r.bilan}</p>
          {num < RELEVES.length - 1
            ? <button className="bouton" onClick={suivant}>Tableau suivant</button>
            : <p className="defi">Voilà le coup d'œil du navigateur : il y a proportionnalité quand les points sont alignés avec l'origine du repère, et seulement dans ce cas.</p>}
        </div>
      )}
    </div>
  )
}

export const WIDGETS: Record<string, Manipulation> = {
  'proportionnalite-doseur': Doseur,
  'proportionnalite-machine': Machine,
  'proportionnalite-grille': Grille,
  'proportionnalite-points': Points,
}
