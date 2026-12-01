// Les manipulations de découverte du chapitre « Puissances ».
// Chacune prévient la mission quand l'élève est allé au bout (onFait).

import { useState } from 'react'
import type { Manipulation } from '../../types'
import { lire, melange, nb } from '../../../moteur/nombres'
import { sons } from '../../../moteur/sons'
import { FigureVue } from '../../../ui/figures'
import './styles.css'

type Props = { onFait: () => void }

/** Un carré de n × n dalles, dessiné dalle par dalle. */
function Dalles({ n, taille = 26 }: { n: number; taille?: number }) {
  const c = n * taille + 4
  return (
    <svg className="puissances-dalles" viewBox={`0 0 ${c} ${c}`} style={{ width: c }} role="img" aria-label={`Carré de ${n} dalles de côté`}>
      {Array.from({ length: n * n }, (_, i) => (
        <rect key={i} className="puissances-dalle" x={2 + (i % n) * taille} y={2 + Math.floor(i / n) * taille} width={taille - 3} height={taille - 3} rx="3" />
      ))}
    </svg>
  )
}

// ───────────── Mission 1 : construire des carrés et des cubes ─────────────

const A_FAIRE = { carre: 3, cube: 2 }

export function Batisseur({ onFait }: Props) {
  const [forme, setForme] = useState<'carre' | 'cube'>('carre')
  const [n, setN] = useState(2)
  const [rep, setRep] = useState('')
  const [rate, setRate] = useState(false)
  const [faits, setFaits] = useState<{ carre: number[]; cube: number[] }>({ carre: [], cube: [] })
  const cube = forme === 'cube'
  const max = cube ? 4 : 7
  const total = cube ? n ** 3 : n * n
  const trouve = faits[forme].includes(n)
  const carresFinis = faits.carre.length >= A_FAIRE.carre
  const fini = carresFinis && faits.cube.length >= A_FAIRE.cube
  const quoi = cube ? 'petits cubes' : 'dalles'

  function changer(v: number) { setN(v); setRep(''); setRate(false); sons.clic() }
  function passer(f: 'carre' | 'cube') { setForme(f); setN(2); setRep(''); setRate(false) }
  function valider() {
    if (lire(rep) !== total) { setRate(true); sons.faux(); return }
    sons.juste()
    setRate(false)
    const suite = { ...faits, [forme]: [...faits[forme], n].sort((a, b) => a - b) }
    setFaits(suite)
    if (suite.carre.length >= A_FAIRE.carre && suite.cube.length >= A_FAIRE.cube && !fini) onFait()
  }

  return (
    <div className="puissances-atelier">
      <div className="puissances-onglets">
        <button className={`choix-btn ${cube ? '' : 'choisi'}`} onClick={() => passer('carre')}>Panneaux carrés</button>
        <button className={`choix-btn ${cube ? 'choisi' : ''}`} disabled={!carresFinis} onClick={() => passer('cube')}>Caisses cubiques{carresFinis ? '' : ' (après trois panneaux)'}</button>
      </div>
      <div className="puissances-etabli">
        <div className="puissances-dessin">
          {/* La largeur suit la taille du cube : les petits cubes gardent ainsi la même taille d'un essai à l'autre. */}
          {cube ? <div style={{ width: n * 46 + 36 }}><FigureVue figure={{ type: 'cubes', hauteurs: Array.from({ length: n }, () => Array(n).fill(n)) }} /></div> : <Dalles n={n} />}
        </div>
        <div>
          <div className="puissances-reglage">
            <span>{cube ? 'Petits cubes sur une arête' : 'Dalles sur un côté'}</span>
            <button className="touche" disabled={n <= 2} onClick={() => changer(n - 1)} aria-label="Plus petit">−</button>
            <b>{n}</b>
            <button className="touche" disabled={n >= max} onClick={() => changer(n + 1)} aria-label="Plus grand">+</button>
          </div>
          {trouve ? (
            <p className="defi">
              {cube
                ? `${n} étages de ${n} × ${n} petits cubes : ${n} × ${n} × ${n} = ${total}. On écrit ${n}³ = ${total} et on dit « ${n} au cube ».`
                : `${n} rangées de ${n} dalles : ${n} × ${n} = ${total}. On écrit ${n}² = ${total} et on dit « ${n} au carré ».`}
            </p>
          ) : (
            <form className="saisie" onSubmit={(e) => { e.preventDefault(); if (lire(rep) !== null) valider() }}>
              <label>Nombre de {quoi} : <input value={rep} onChange={(e) => { setRep(e.target.value); setRate(false) }} inputMode="numeric" autoComplete="off" aria-label={`Nombre de ${quoi}`} /></label>
              <button className="bouton" disabled={lire(rep) === null}>Vérifier</button>
            </form>
          )}
          {rate && !trouve && <p className="indice">{cube ? 'Pas tout à fait. Compte les petits cubes d\'un étage, puis le nombre d\'étages : certains cubes sont cachés.' : 'Pas tout à fait. Compte les dalles d\'une rangée, puis le nombre de rangées.'}</p>}
          {trouve && !fini && <p className="discret">{carresFinis && !cube ? 'Trois panneaux réussis : passe aux caisses cubiques.' : 'Change la taille avec les boutons − et + pour en construire un autre.'}</p>}
        </div>
      </div>
      {(faits.carre.length > 0 || faits.cube.length > 0) && (
        <table className="puissances-carnet">
          <tbody>
            {faits.carre.map((k) => <tr key={`c${k}`}><td>Carré de côté {k}</td><td>{k} × {k} = {k * k}</td><td>{k}² = {k * k}</td></tr>)}
            {faits.cube.map((k) => <tr key={`k${k}`}><td>Cube d'arête {k}</td><td>{k} × {k} × {k} = {k ** 3}</td><td>{k}³ = {k ** 3}</td></tr>)}
          </tbody>
        </table>
      )}
      <ul className="puissances-a-faire">
        <li className={carresFinis ? 'fait' : ''}>Trouver le nombre de dalles de trois panneaux carrés ({Math.min(faits.carre.length, 3)}/3)</li>
        <li className={faits.cube.length >= 2 ? 'fait' : ''}>Trouver le nombre de petits cubes de deux caisses cubiques ({Math.min(faits.cube.length, 2)}/2)</li>
      </ul>
      {fini && <p className="defi">Tu as trouvé le raccourci. Pour un carré : côté × côté. Pour un cube : arête × arête × arête. Ces produits d'un nombre par lui-même ont une écriture rien qu'à eux : les puissances.</p>}
    </div>
  )
}

// ───────────── Mission 2 : d'un carré au suivant ─────────────

const DERNIER = 6

export function Bordure({ onFait }: Props) {
  const [n, setN] = useState(1)
  const [rep, setRep] = useState('')
  const [rate, setRate] = useState(false)
  const fini = n >= DERNIER
  const ajout = 2 * n + 1
  const taille = 26, cote = (DERNIER) * taille + 4
  const cases = fini ? n : n + 1

  function valider() {
    if (lire(rep) !== ajout) { setRate(true); sons.faux(); return }
    sons.juste()
    setRate(false); setRep('')
    setN(n + 1)
    if (n + 1 >= DERNIER) onFait()
  }

  return (
    <div className="puissances-atelier">
      <div className="puissances-etabli">
        <svg className="puissances-dalles" viewBox={`0 0 ${cote} ${cote}`} style={{ width: cote }} role="img" aria-label={`Écran de ${n} pixels de côté`}>
          {Array.from({ length: cases * cases }, (_, i) => {
            const x = i % cases, y = Math.floor(i / cases)
            return <rect key={i} className={x < n && y < n ? 'puissances-dalle' : 'puissances-fantome'} x={2 + x * taille} y={2 + y * taille} width={taille - 3} height={taille - 3} rx="3" />
          })}
        </svg>
        <div>
          <p className="puissances-compte">Écran de côté {n} : <b>{n}² = {n * n}</b> pixels</p>
          {!fini ? (
            <>
              <form className="saisie" onSubmit={(e) => { e.preventDefault(); if (lire(rep) !== null) valider() }}>
                <label>Pixels à ajouter pour passer au côté {n + 1} : <input value={rep} onChange={(e) => { setRep(e.target.value); setRate(false) }} inputMode="numeric" autoComplete="off" aria-label="Pixels à ajouter" /></label>
                <button className="bouton" disabled={lire(rep) === null}>Agrandir</button>
              </form>
              {rate && <p className="indice">Compte les cases en pointillés : une colonne à droite, une rangée en bas… et n'oublie pas le coin.</p>}
              {!rate && n >= 3 && <p className="discret">Regarde les nombres déjà ajoutés. Peux-tu deviner le prochain sans compter ?</p>}
            </>
          ) : (
            <p className="defi">Les nombres ajoutés sont les nombres impairs qui se suivent : 3, 5, 7, 9, 11. C'est ainsi que grandit la liste des carrés. Le prochain ? 36 + 13 = 49, et 49 = 7².</p>
          )}
        </div>
      </div>
      <p className="puissances-chaine">
        {Array.from({ length: n }, (_, i) => i + 1).map((k) => (
          <span key={k}>{k > 1 && <i>+ {2 * k - 1}</i>}<b>{k * k}</b></span>
        ))}
        {!fini && <span><i>+ ?</i><b>…</b></span>}
      </p>
    </div>
  )
}

// ───────────── Mission 2 : le jeu de mémoire des carrés ─────────────

interface CarteMemo { n: number; face: string }

/** Six paires au hasard : une puissance et sa valeur. Le cube de 10 est toujours de la partie. */
function nouveauJeu(): CarteMemo[] {
  const carres = melange([4, 5, 6, 7, 8, 9, 11, 12]).slice(0, 5)
  return melange([
    ...carres.flatMap((n) => [{ n, face: `${n}²` }, { n, face: String(n * n) }]),
    { n: 1000, face: '10³' }, { n: 1000, face: nb(1000) },
  ])
}

export function Memoire({ onFait }: Props) {
  const [jeu, setJeu] = useState(nouveauJeu)
  const [ouvertes, setOuvertes] = useState<number[]>([])
  const [trouvees, setTrouvees] = useState<number[]>([])
  const [coups, setCoups] = useState(0)
  const gagne = trouvees.length === jeu.length / 2

  function retourner(i: number) {
    if (trouvees.includes(jeu[i].n) || (ouvertes.includes(i) && ouvertes.length === 1)) return
    if (ouvertes.length !== 1) { setOuvertes([i]); sons.clic(); return }
    setCoups(coups + 1)
    if (jeu[ouvertes[0]].n === jeu[i].n) {
      sons.juste()
      const suite = [...trouvees, jeu[i].n]
      setTrouvees(suite); setOuvertes([])
      if (suite.length === jeu.length / 2) onFait()
    } else { sons.faux(); setOuvertes([ouvertes[0], i]) }
  }

  const paire = (n: number) => jeu.filter((c) => c.n === n).map((c) => c.face).sort((a, b) => (a.includes('²') || a.includes('³') ? -1 : 1) - (b.includes('²') || b.includes('³') ? -1 : 1)).join(' = ')

  return (
    <div className="puissances-atelier">
      <div className="puissances-memo">
        {jeu.map((c, i) => {
          const visible = trouvees.includes(c.n) || ouvertes.includes(i)
          return (
            <button key={i} className={`puissances-carte ${trouvees.includes(c.n) ? 'trouvee' : visible ? 'ouverte' : ''}`} onClick={() => retourner(i)} aria-label={visible ? c.face : 'Carte retournée'}>
              {visible ? c.face : '?'}
            </button>
          )
        })}
      </div>
      {ouvertes.length === 2 && <p className="indice">Ces deux cartes ne vont pas ensemble. Retiens bien où elles sont, puis choisis une autre carte.</p>}
      {trouvees.length > 0 && <p className="puissances-paires">{trouvees.map((n) => <span key={n}>{paire(n)}</span>)}</p>}
      {gagne ? (
        <>
          <p className="defi">Les six paires en {coups} coups. Chaque carré que tu reconnais sans calculer est un calcul de gagné.</p>
          <button className="bouton secondaire" onClick={() => { setJeu(nouveauJeu()); setOuvertes([]); setTrouvees([]); setCoups(0) }}>Rejouer avec d'autres cartes</button>
        </>
      ) : <p className="discret">Coups joués : {coups}. Une paire, c'est une puissance et sa valeur, par exemple 3² et 9.</p>}
    </div>
  )
}

// ───────────── Mission 3 : quel calcul compte vraiment les dalles ? ─────────────

interface Chantier { reserve: number; reserveDevant: boolean; panneaux: number; cote: number; phrase: string; calcul: string; choix: { t: string; v: number }[] }

const CHANTIERS: Chantier[] = [
  {
    reserve: 0, reserveDevant: false, panneaux: 2, cote: 3,
    phrase: '2 panneaux carrés de 3 dalles de côté', calcul: '2 × 3²',
    choix: [{ t: '2 × 3 = 6, puis 6² = 36', v: 36 }, { t: '3² = 9, puis 2 × 9 = 18', v: 18 }],
  },
  {
    reserve: 3, reserveDevant: true, panneaux: 1, cote: 4,
    phrase: '3 dalles de réserve et 1 panneau carré de 4 dalles de côté', calcul: '3 + 4²',
    choix: [{ t: '4² = 16, puis 3 + 16 = 19', v: 19 }, { t: '3 + 4 = 7, puis 7² = 49', v: 49 }],
  },
  {
    reserve: 5, reserveDevant: false, panneaux: 3, cote: 2,
    phrase: '3 panneaux carrés de 2 dalles de côté et 5 dalles de réserve', calcul: '3 × 2² + 5',
    choix: [{ t: '3 × 2 = 6, puis 6² = 36, puis 36 + 5 = 41', v: 41 }, { t: '2² = 4, puis 3 × 4 = 12, puis 12 + 5 = 17', v: 17 }],
  },
  {
    reserve: 5, reserveDevant: true, panneaux: 2, cote: 3,
    phrase: '5 dalles de réserve et 2 panneaux carrés de 3 dalles de côté', calcul: '5 + 2 × 3²',
    choix: [{ t: '5 + 2 = 7, puis 7 × 3 = 21, puis 21² = 441', v: 441 }, { t: '3² = 9, puis 5 + 2 = 7, puis 7 × 9 = 63', v: 63 }, { t: '3² = 9, puis 2 × 9 = 18, puis 5 + 18 = 23', v: 23 }],
  },
]

function Reserve({ n }: { n: number }) {
  return (
    <svg className="puissances-dalles" viewBox={`0 0 30 ${n * 26 + 4}`} style={{ width: 30 }} role="img" aria-label={`${n} dalles de réserve`}>
      {Array.from({ length: n }, (_, i) => <rect key={i} className="puissances-dalle reserve" x="2" y={2 + i * 26} width="23" height="23" rx="3" />)}
    </svg>
  )
}

export function Compteur({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [choisi, setChoisi] = useState<number | null>(null)
  const c = CHANTIERS[i]
  const total = c.reserve + c.panneaux * c.cote * c.cote
  const juste = choisi === total
  const dernier = i + 1 >= CHANTIERS.length

  function choisir(v: number) {
    setChoisi(v)
    if (v === total) { sons.juste(); if (dernier) onFait() } else sons.faux()
  }

  return (
    <div className="puissances-atelier">
      <p className="discret">Chantier {i + 1} sur {CHANTIERS.length}</p>
      <p className="consigne">{c.phrase}.</p>
      <div className="puissances-chantier">
        {c.reserve > 0 && c.reserveDevant && <Reserve n={c.reserve} />}
        {Array.from({ length: c.panneaux }, (_, k) => <Dalles key={k} n={c.cote} />)}
        {c.reserve > 0 && !c.reserveDevant && <Reserve n={c.reserve} />}
      </div>
      <p className="calcul">{c.calcul} = ?</p>
      <p>Quel calcul donne le vrai nombre de dalles ?</p>
      <div className="choix puissances-calculs">
        {c.choix.map((x) => (
          <button key={x.v} className={`choix-btn ${juste && x.v === total ? 'bon' : ''} ${choisi === x.v && !juste ? 'mauvais' : ''}`} disabled={juste} onClick={() => choisir(x.v)}>{x.t}</button>
        ))}
      </div>
      {choisi !== null && !juste && <p className="indice">Compte les dalles sur le dessin : y en a-t-il vraiment {nb(choisi)} ?</p>}
      {juste && (
        <div className="retour">
          <p>Les dalles ne mentent pas : il y en a bien {total}. {dernier
            ? 'Dans les quatre chantiers, le bon calcul commence par la puissance, continue par la multiplication et finit par l\'addition. C\'est la règle que tous les mathématiciens ont adoptée.'
            : `Pour que l'écriture ${c.calcul} compte bien ces dalles, il faut calculer la puissance en premier.`}</p>
          {!dernier && <button className="bouton" onClick={() => { setI(i + 1); setChoisi(null) }}>Chantier suivant</button>}
        </div>
      )}
    </div>
  )
}

export const WIDGETS: Record<string, Manipulation> = {
  'puissances-batisseur': Batisseur,
  'puissances-bordure': Bordure,
  'puissances-memoire': Memoire,
  'puissances-compteur': Compteur,
}
