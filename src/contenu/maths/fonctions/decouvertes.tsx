// Les manipulations de découverte du chapitre « Fonctions ».
// Chacune prévient la mission quand l'élève est allé au bout (onFait).

import { useState } from 'react'
import type { Figure, Pt } from '../../../moteur/types'
import type { Manipulation } from '../../types'
import { fmt, lire } from '../../../moteur/nombres'
import { sons } from '../../../moteur/sons'
import { FigureVue } from '../../../ui/figures'
import './styles.css'

type Props = { onFait: () => void }

function Reglage({ nom, v, min, max, set }: { nom: string; v: number; min: number; max: number; set: (v: number) => void }) {
  return (
    <div className="fonctions-reglage">
      <span>{nom}</span>
      <button className="touche" disabled={v <= min} onClick={() => { set(v - 1); sons.clic() }} aria-label={`${nom} : moins`}>−</button>
      <b>{fmt(v)}</b>
      <button className="touche" disabled={v >= max} onClick={() => { set(v + 1); sons.clic() }} aria-label={`${nom} : plus`}>+</button>
    </div>
  )
}

// ───────────── Mission 1 : le relevé de la sonde ─────────────

const altitude = (t: number) => 120 - 10 * t

export function Releve({ onFait }: Props) {
  const [t, setT] = useState(0)
  const [mesures, setMesures] = useState<number[]>([])
  const [etape, setEtape] = useState<'releve' | 'prevoir' | 'verifie' | 'bilan' | 'fini'>('releve')
  const [cible, setCible] = useState(0)
  const [prevu, setPrevu] = useState('')
  const [rate, setRate] = useState(false)
  const tri = [...mesures].sort((a, b) => a - b)
  const yDe = (alt: number) => 285 - (alt * 260) / 120

  function noter() {
    const suite = [...mesures, t]
    setMesures(suite)
    sons.juste()
    if (suite.length >= 4) {
      // L'instant à prévoir : un instant pas encore mesuré, de préférence entre deux mesures.
      const libres = Array.from({ length: 11 }, (_, i) => i).filter((i) => !suite.includes(i))
      const entre = libres.filter((i) => i > Math.min(...suite) && i < Math.max(...suite))
      setCible((entre.length ? entre : libres)[0])
      setEtape('prevoir')
    }
  }
  function verifier() {
    setT(cible)
    setMesures([...mesures, cible])
    lire(prevu) === altitude(cible) ? sons.juste() : sons.faux()
    setEtape('verifie')
  }

  return (
    <div className="fonctions-releve">
      <svg viewBox="0 0 190 310" className="fonctions-echelle" role="img" aria-label="Altitude de la sonde">
        <line x1="70" x2="70" y1="20" y2="285" stroke="#e8ecff" strokeWidth="2" />
        {[0, 20, 40, 60, 80, 100, 120].map((a) => (
          <g key={a}>
            <line x1="62" x2="78" y1={yDe(a)} y2={yDe(a)} stroke="#e8ecff" strokeWidth="2" />
            <text x="54" y={yDe(a) + 5} textAnchor="end" fill="#c5cdea" fontSize="13" fontWeight="700">{a}</text>
          </g>
        ))}
        <text x="70" y="12" textAnchor="middle" fill="#c5cdea" fontSize="12" fontWeight="700">altitude (km)</text>
        <line x1="20" x2="180" y1="285" y2="285" stroke="#8b93b8" strokeWidth="3" />
        <text x="150" y="302" textAnchor="middle" fill="#8b93b8" fontSize="12" fontWeight="700">sol</text>
        <g style={{ transition: 'transform 0.4s', transform: `translateY(${yDe(altitude(t))}px)` }}>
          <line x1="78" x2="112" y1="0" y2="0" stroke="#4fd8ff" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="124" cy="0" r="11" fill="#4fd8ff" />
          <text x="142" y="5" fill="#4fd8ff" fontSize="13" fontWeight="800">sonde</text>
        </g>
      </svg>

      <div className="fonctions-panneau">
        <div className="fonctions-mesures">
          <div><span>Temps écoulé</span><b>{t} min</b></div>
          <div><span>Altitude de la sonde</span><b>{altitude(t)} km</b></div>
        </div>

        {etape === 'releve' && (
          <>
            <div className="fonctions-ligne">
              <button className="bouton secondaire" disabled={t <= 0} onClick={() => { setT(t - 1); sons.clic() }}>− 1 min</button>
              <button className="bouton secondaire" disabled={t >= 10} onClick={() => { setT(t + 1); sons.clic() }}>+ 1 min</button>
              <button className="bouton" disabled={mesures.includes(t)} onClick={noter}>{mesures.includes(t) ? 'Mesure déjà notée' : 'Noter cette mesure'}</button>
            </div>
            <p className="discret">Fais avancer ou reculer le temps, puis note la mesure. Encore {4 - mesures.length} mesure{4 - mesures.length > 1 ? 's' : ''} à des instants différents.</p>
          </>
        )}

        {mesures.length > 0 && (
          <FigureVue figure={{ type: 'tableau', premiereColonneEnTete: true, lignes: [['Temps (min)', ...tri.map(String)], ['Altitude (km)', ...tri.map((x) => String(altitude(x)))]] }} />
        )}

        {etape === 'prevoir' && (
          <div className="indice">
            <p><b>Défi.</b> Sans déplacer la sonde, prévois son altitude au bout de {cible} min. Aide-toi de ton tableau.</p>
            <form className="saisie" onSubmit={(e) => { e.preventDefault(); if (lire(prevu) !== null) verifier() }}>
              <input value={prevu} onChange={(e) => setPrevu(e.target.value)} aria-label="Altitude prévue" placeholder="Ta prévision" />
              <span className="unite">km</span>
              <button className="bouton" disabled={lire(prevu) === null}>Vérifier avec la sonde</button>
            </form>
          </div>
        )}

        {etape === 'verifie' && (
          <div className="retour">
            <p>{lire(prevu) === altitude(cible)
              ? `Bien vu : au bout de ${cible} min, la sonde est bien à ${altitude(cible)} km. Ton tableau t'a permis de prévoir une mesure que tu n'avais pas faite.`
              : `Tu avais prévu ${prevu} km. La sonde est en fait à ${altitude(cible)} km : regarde ton tableau, elle perd 10 km d'altitude à chaque minute.`}</p>
            <button className="bouton" onClick={() => setEtape('bilan')}>Continuer</button>
          </div>
        )}

        {(etape === 'bilan' || etape === 'fini') && (
          <>
            <p className="consigne">Dans cette expérience, quelle grandeur as-tu choisie toi-même ?</p>
            <div className="choix deux">
              <button className={`choix-btn ${etape === 'fini' ? 'bon' : ''}`} disabled={etape === 'fini'} onClick={() => { sons.juste(); setEtape('fini'); onFait() }}>Le temps écoulé</button>
              <button className={`choix-btn ${rate && etape !== 'fini' ? 'mauvais' : ''}`} disabled={etape === 'fini'} onClick={() => { sons.faux(); setRate(true) }}>L'altitude de la sonde</button>
            </div>
            {rate && etape === 'bilan' && <p className="indice">Souviens-toi des boutons : lequel des deux nombres pouvais-tu régler ?</p>}
            {etape === 'fini' && <p className="defi">Tu choisis l'instant, et la sonde te donne son altitude : à chaque instant correspond une seule altitude. On dit que l'on connaît l'altitude de la sonde en fonction du temps.</p>}
          </>
        )}
      </div>
    </div>
  )
}

// ───────────── Mission 2 : la machine dont on devine la formule ─────────────

const MACHINES = [
  { f: (e: number) => 3 * e, double: false, depart: 2, formule: 's = 3 × e', amorce: 'Premier essai : 2 donne 6. La machine multiplie-t-elle par 3, ou ajoute-t-elle 4 ? Avec un seul essai, impossible de trancher : entre d\'autres nombres.' },
  { f: (e: number) => e + 3, double: false, depart: 3, formule: 's = e + 3', amorce: 'Nouvelle machine. Premier essai : 3 donne 6. Multiplie-t-elle par 2, ou ajoute-t-elle 3 ? À toi de l\'interroger.' },
  { f: (e: number) => 2 * e + 1, double: true, depart: 1, formule: 's = 2 × e + 1', amorce: 'Dernière machine : elle fait deux opérations à la suite, une multiplication puis une addition. Astuce : essaie l\'entrée 0, puis regarde de combien la sortie augmente quand l\'entrée augmente de 1.' },
]

export function Machine({ onFait }: Props) {
  const [m, setM] = useState(0)
  const [entrees, setEntrees] = useState<number[]>([MACHINES[0].depart])
  const [fois, setFois] = useState(true)
  const [k, setK] = useState(1)
  const [b, setB] = useState(0)
  const [teste, setTeste] = useState(false)
  const [rates, setRates] = useState(0)
  const [fini, setFini] = useState(false)
  const M = MACHINES[m]
  const tri = [...entrees].sort((x, y) => x - y)
  const maFormule = (e: number) => (M.double ? k * e + b : fois ? k * e : e + k)
  const gagne = teste && tri.length >= 3 && tri.every((e) => maFormule(e) === M.f(e))
  const changer = (action: () => void) => { if (gagne) return; action(); setTeste(false) }

  function tester() {
    setTeste(true)
    if (tri.every((e) => maFormule(e) === M.f(e))) { sons.juste(); if (m === MACHINES.length - 1) { setFini(true); onFait() } } else { sons.faux(); setRates(rates + 1) }
  }
  function suivante() {
    setM(m + 1); setEntrees([MACHINES[m + 1].depart]); setFois(true); setK(1); setB(0); setTeste(false); setRates(0)
  }

  return (
    <div>
      <p className="discret">Machine {m + 1} sur {MACHINES.length}</p>
      <p>{M.amorce}</p>
      <div className="fonctions-ligne">
        <span className="discret">Entrée à essayer :</span>
        {Array.from({ length: 11 }, (_, e) => (
          <button key={e} className={`touche ${entrees.includes(e) ? 'fonctions-pris' : ''}`} disabled={entrees.includes(e) || gagne} onClick={() => { changer(() => setEntrees([...entrees, e])); sons.clic() }}>{e}</button>
        ))}
      </div>
      <table className="fonctions-table">
        <tbody>
          <tr><th>Entrée e</th>{tri.map((e) => <td key={e}>{e}</td>)}</tr>
          <tr><th>Sortie s</th>{tri.map((e) => <td key={e}><b>{M.f(e)}</b></td>)}</tr>
          {teste && <tr><th>Ta formule donne</th>{tri.map((e) => <td key={e} className={maFormule(e) === M.f(e) ? 'ok' : 'non'}>{maFormule(e)} {maFormule(e) === M.f(e) ? '✓' : '✗'}</td>)}</tr>}
        </tbody>
      </table>

      {tri.length < 3 ? (
        <p className="discret">Remplis au moins trois colonnes du tableau avant de proposer une formule.</p>
      ) : (
        <div className="fonctions-ligne fonctions-formule">
          <span>sortie = entrée</span>
          {M.double ? (
            <>
              <span>×</span><Reglage nom="multiplié par" v={k} min={1} max={5} set={(v) => changer(() => setK(v))} />
              <span>+</span><Reglage nom="plus" v={b} min={0} max={9} set={(v) => changer(() => setB(v))} />
            </>
          ) : (
            <>
              <button className={`touche ${fois ? 'fonctions-choisi' : ''}`} disabled={gagne} onClick={() => { changer(() => setFois(true)); sons.clic() }} aria-label="multiplier">×</button>
              <button className={`touche ${!fois ? 'fonctions-choisi' : ''}`} disabled={gagne} onClick={() => { changer(() => setFois(false)); sons.clic() }} aria-label="ajouter">+</button>
              <Reglage nom="nombre" v={k} min={1} max={9} set={(v) => changer(() => setK(v))} />
            </>
          )}
          {!gagne && <button className="bouton" onClick={tester}>Tester ma formule</button>}
        </div>
      )}

      {teste && !gagne && <p className="indice">Ta formule ne marche pas pour toutes les colonnes : regarde les croix. {rates >= 2 && (M.double ? 'Pour l\'entrée 0, la sortie donne directement le nombre ajouté.' : 'Compare deux colonnes : la sortie est-elle toujours le même nombre de fois l\'entrée, ou toujours l\'entrée plus le même nombre ?')}</p>}
      {gagne && (
        <div className="retour">
          <p>Ta formule marche pour toutes les colonnes. Avec des lettres, si e est le nombre qui entre et s celui qui sort : <b>{M.formule}</b>.</p>
          {fini
            ? <p className="defi">Une formule résume tout le tableau en une seule ligne. Mais retiens la leçon de la première machine : il faut toujours la tester sur plusieurs colonnes.</p>
            : <button className="bouton" onClick={suivante}>Machine suivante</button>}
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 3 : chaque colonne du tableau devient un point ─────────────

const JOURS = [0, 1, 2, 3, 4, 5]
const hauteur = (j: number) => 2 * j + 4

export function Points({ onFait }: Props) {
  const [vals, setVals] = useState<string[]>(JOURS.map(() => ''))
  const [places, setPlaces] = useState<number[]>([])
  const [essai, setEssai] = useState<Pt | null>(null)
  const [relie, setRelie] = useState(false)
  const juste = (j: number) => lire(vals[j]) === hauteur(j)
  // Les quatre premières colonnes font apparaître leur point toutes seules ; les deux dernières, c'est l'élève qui le place.
  const visible = (j: number) => juste(j) && (j < 4 || places.includes(j))
  const actif = JOURS.findIndex((j) => !visible(j))
  const aPlacer = actif >= 4 && juste(actif)
  const tout = actif === -1
  const figure: Figure = {
    type: 'repere', x: [0, 5, 1], y: [0, 14, 2], nomX: 'jour j', nomY: 'hauteur h (cm)',
    points: JOURS.filter(visible).map((j) => ({ p: [j, hauteur(j)] as Pt })),
    ...(relie ? { lignes: [{ pts: [[0, hauteur(0)], [5, hauteur(5)]] as Pt[] }] } : {}),
  }
  function placer(p: Pt) {
    if (p[0] === actif && p[1] === hauteur(actif)) { sons.juste(); setPlaces([...places, actif]); setEssai(null) } else { sons.faux(); setEssai(p) }
  }
  return (
    <div>
      <p>Une pousse de bambou mesure 4 cm, puis grandit de 2 cm par jour. Sa hauteur h (en cm) au bout de j jours est donnée par la formule <b>h = 2 × j + 4</b>.</p>
      <table className="fonctions-table">
        <tbody>
          <tr><th>Jour j</th>{JOURS.map((j) => <td key={j}>{j}</td>)}</tr>
          <tr>
            <th>Hauteur h (cm)</th>
            {JOURS.map((j) => (
              <td key={j} className={juste(j) ? 'ok' : ''}>
                <input value={vals[j]} disabled={juste(j) || (actif !== -1 && j > actif)} aria-label={`Hauteur au jour ${j}`} onChange={(e) => {
                  const v = [...vals]; v[j] = e.target.value; setVals(v); setEssai(null)
                  if (lire(e.target.value) === hauteur(j)) sons.juste()
                }} />
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <FigureVue figure={figure} placer={aPlacer ? placer : undefined} marques={essai ? [{ p: essai, couleur: 'rose', nom: 'ici ?' }] : []} />
      {!tout && !aPlacer && actif < 4 && <p className="discret">Calcule la hauteur du jour {actif} avec la formule : dès qu'elle est juste, la colonne ({actif} ; …) devient un point du repère.</p>}
      {!tout && !aPlacer && actif >= 4 && <p className="discret">Calcule d'abord la hauteur du jour {actif}. Ensuite, c'est toi qui placeras le point.</p>}
      {aPlacer && !essai && <p className="defi">À toi : clique dans le repère pour placer le point de la colonne « jour {actif} ».</p>}
      {aPlacer && essai && (
        <p className="indice">
          {essai[1] === actif
            ? 'Tu as peut-être échangé les deux nombres : le jour se lit sur l\'axe horizontal, la hauteur sur l\'axe vertical.'
            : `Pas tout à fait. Avance jusqu'à ${actif} sur l'axe horizontal, puis monte jusqu'à ${hauteur(actif)} sur l'axe vertical. Attention : une graduation verticale vaut 2.`}
        </p>
      )}
      {tout && !relie && (
        <div className="retour">
          <p>Les six colonnes sont devenues six points. Pose une règle sur l'écran : que remarques-tu ?</p>
          <button className="bouton" onClick={() => { setRelie(true); sons.juste(); onFait() }}>Relier les points</button>
        </div>
      )}
      {relie && <p className="defi">Chaque colonne (j ; h) du tableau est devenue un point : j se lit sur l'axe horizontal, h sur l'axe vertical. Ici, les points sont alignés, car la pousse grandit toujours de 2 cm par jour. Tu viens de tracer un graphique.</p>}
    </div>
  )
}

// ───────────── Mission 3 : raconter le vol d'un drone d'après son graphique ─────────────

const VOL: Pt[] = [[0, 0], [1, 20], [2, 40], [3, 40], [4, 40], [5, 30], [6, 10], [7, 0]]
const VOL2: Pt[] = [[0, 0], [1, 30], [2, 30], [3, 50], [4, 50], [5, 20], [6, 0]]
const GESTES = ['Il monte', 'Il reste à la même altitude', 'Il descend']
const HISTOIRES = [
  {
    pts: VOL,
    choix: [
      { t: 'Le drone monte pendant 2 min, reste à la même altitude pendant 2 min, puis redescend se poser.', bon: true, aide: '' },
      { t: 'Le drone monte pendant 4 min, puis redescend se poser.', bon: false, aide: 'Entre 2 min et 4 min, la courbe est horizontale : l\'altitude ne change pas, le drone ne monte plus.' },
      { t: 'Le drone avance pendant 2 min, s\'arrête 2 min, puis recule.', bon: false, aide: 'Attention : le graphique ne dessine pas le trajet du drone. Il indique à quelle altitude il se trouve à chaque instant.' },
    ],
  },
  {
    pts: VOL2,
    choix: [
      { t: 'Le drone monte à 50 m sans s\'arrêter, puis redescend se poser.', bon: false, aide: 'Regarde entre 1 min et 2 min : la courbe est horizontale, le drone fait une pause.' },
      { t: 'Le drone monte à 30 m, y reste 1 min, monte à 50 m, y reste 1 min, puis redescend se poser.', bon: true, aide: '' },
      { t: 'Le drone monte à 30 m, redescend, remonte à 50 m, puis redescend se poser.', bon: false, aide: 'Entre 1 min et 2 min, la courbe ne descend pas : elle reste à la hauteur 30.' },
    ],
  },
]

export function Histoires({ onFait }: Props) {
  const [n, setN] = useState(0)
  const [recit, setRecit] = useState(0)
  const [message, setMessage] = useState('')
  const [aide, setAide] = useState('')
  const [fini, setFini] = useState(false)
  const enVol = recit === 0 && n < VOL.length - 1
  const H = HISTOIRES[recit]
  const figure: Figure = { type: 'repere', x: [0, 8, 1], y: [0, 50, 10], nomX: 'temps (min)', nomY: 'altitude (m)', lignes: [{ pts: H.pts }] }

  function prevoir(geste: number) {
    const [a, b] = [VOL[n][1], VOL[n + 1][1]]
    const vrai = b > a ? 0 : b === a ? 1 : 2
    if (geste === vrai) {
      sons.juste()
      setMessage(`Oui : entre ${n} min et ${n + 1} min, la courbe ${vrai === 0 ? 'monte' : vrai === 1 ? 'est horizontale' : 'descend'}. Le drone ${vrai === 1 ? `reste à ${a} m` : `passe de ${a} m à ${b} m`}.`)
      setAide(''); setN(n + 1)
    } else { sons.faux(); setAide('Regarde la courbe juste à droite du drone : monte-t-elle, descend-elle, ou reste-t-elle à la même hauteur ?') }
  }
  function raconter(c: { bon: boolean; aide: string }) {
    if (!c.bon) { sons.faux(); setAide(c.aide); return }
    sons.juste(); setAide('')
    if (recit === 0) { setRecit(1); setMessage('Exact. Voici un second vol : cette fois, raconte-le directement.') } else { setFini(true); onFait() }
  }

  return (
    <div>
      <FigureVue figure={figure} marques={recit === 0 ? [{ p: VOL[n], couleur: 'orange', nom: 'drone' }] : []} />
      {message && <p className="retour">{message}</p>}
      {enVol && (
        <>
          <p className="consigne">Entre {n} min et {n + 1} min, que va faire le drone ?</p>
          <div className="choix">{GESTES.map((g, i) => <button key={g} className="choix-btn" onClick={() => prevoir(i)}>{g}</button>)}</div>
        </>
      )}
      {!enVol && !fini && (
        <>
          <p className="consigne">Quelle histoire raconte ce graphique ?</p>
          <div className="choix fonctions-histoires">{H.choix.map((c) => <button key={c.t} className="choix-btn" onClick={() => raconter(c)}>{c.t}</button>)}</div>
        </>
      )}
      {aide && !fini && <p className="indice">{aide}</p>}
      {fini && <p className="defi">Lire un graphique, c'est raconter une histoire, de gauche à droite : quand la courbe monte, la grandeur augmente ; quand elle descend, la grandeur diminue ; quand elle est horizontale, la grandeur ne change pas.</p>}
    </div>
  )
}

// ───────────── Mission 4 : la fabrique de tarifs ─────────────

const MATCHS = [1, 2, 4, 5]
const DEFIS = [
  'Défi 1 : fabrique un tarif pour lequel le prix est proportionnel au nombre de matchs. Indice : tous les quotients du tableau doivent être égaux.',
  'Défi 2 : garde ce prix par match, mais fais payer une carte d\'au moins 2 crédits. Observe la droite et les quotients, puis réponds aux deux questions.',
  'Défi 3 : trouve le tarif proportionnel dont la droite passe par la cible, le point (4 ; 12).',
]

export function Droites({ onFait }: Props) {
  const [a, setA] = useState(2)
  const [b, setB] = useState(4)
  const [defi, setDefi] = useState(0)
  const [message, setMessage] = useState('')
  const [aide, setAide] = useState('')
  const [alignes, setAlignes] = useState<boolean | null>(null)
  const [proportionnel, setProportionnel] = useState<boolean | null>(null)
  const prixDe = (n: number) => a * n + b
  const fini = defi >= DEFIS.length
  const figure: Figure = {
    type: 'repere', x: [0, 6, 1], y: [0, 24, 2], nomX: 'nombre de matchs', nomY: 'prix (crédits)',
    lignes: [{ pts: [[0, prixDe(0)], [6, prixDe(6)]] }],
    points: Array.from({ length: 7 }, (_, n) => ({ p: [n, prixDe(n)] as Pt })),
  }
  const regler = (action: () => void) => { action(); setAide('') }
  function reussir(texte: string) {
    sons.juste(); setMessage(texte); setAide(''); setDefi(defi + 1)
    if (defi + 1 >= DEFIS.length) onFait()
  }
  function verifier() {
    if (defi === 0) {
      if (b === 0) reussir(`Défi 1 réussi : sans carte à payer, tous les quotients valent ${a}. Regarde la droite : elle part de l'origine du repère, le point (0 ; 0).`)
      else { sons.faux(); setAide('Les quotients ne sont pas tous égaux. Quel réglage ajoute la même somme à tous les prix, quel que soit le nombre de matchs ?') }
    } else if (b === 0 && a === 3) reussir('Défi 3 réussi : 3 crédits par match et pas de carte. La droite passe par l\'origine et par la cible (4 ; 12).')
    else { sons.faux(); setAide(b !== 0 ? 'Un tarif proportionnel passe par l\'origine du repère : combien doit coûter la carte ?' : 'La droite passe bien par l\'origine, mais pas par la cible : change le prix d\'un match.') }
  }
  function repondre(al: boolean | null, pr: boolean | null) {
    setAlignes(al); setProportionnel(pr)
    if (al === null || pr === null) { sons.clic(); return }
    if (al && !pr) reussir('Défi 2 réussi : les points restent alignés, mais la droite ne passe plus par l\'origine. Elle coupe l\'axe vertical à la hauteur du prix de la carte, et les quotients ne sont plus égaux : le prix n\'est plus proportionnel au nombre de matchs.')
    else { sons.faux(); setAide(!al ? 'Regarde bien le graphique : la droite passe par tous les points.' : 'Regarde les quotients du tableau : sont-ils tous égaux ?') }
  }

  return (
    <div>
      <div className="fonctions-ligne">
        <Reglage nom="Prix d'un match (crédits)" v={a} min={1} max={3} set={(v) => regler(() => setA(v))} />
        <Reglage nom="Prix de la carte (crédits)" v={b} min={0} max={6} set={(v) => regler(() => setB(v))} />
      </div>
      <FigureVue figure={figure} marques={defi === 2 ? [{ p: [4, 12], couleur: 'rose', nom: 'cible' }] : []} />
      <table className="fonctions-table">
        <tbody>
          <tr><th>Nombre de matchs</th>{MATCHS.map((n) => <td key={n}>{n}</td>)}</tr>
          <tr><th>Prix (crédits)</th>{MATCHS.map((n) => <td key={n}><b>{prixDe(n)}</b></td>)}</tr>
          <tr><th>Quotient : prix ÷ nombre de matchs</th>{MATCHS.map((n) => <td key={n}>{fmt(prixDe(n) / n)}</td>)}</tr>
        </tbody>
      </table>
      {message && <p className="retour">{message}</p>}
      {!fini && <p className="defi">{DEFIS[defi]}</p>}
      {!fini && defi !== 1 && <button className="bouton" onClick={verifier}>Vérifier mon tarif</button>}
      {defi === 1 && b < 2 && <p className="discret">Règle d'abord une carte à 2 crédits ou plus.</p>}
      {defi === 1 && b >= 2 && (
        <div className="fonctions-questions">
          <p>Les points sont-ils encore alignés ?
            <button className={`puce ${alignes === true ? 'fonctions-choisi' : ''}`} onClick={() => repondre(true, proportionnel)}>Oui</button>
            <button className={`puce ${alignes === false ? 'fonctions-choisi' : ''}`} onClick={() => repondre(false, proportionnel)}>Non</button>
          </p>
          <p>Le prix est-il encore proportionnel au nombre de matchs ?
            <button className={`puce ${proportionnel === true ? 'fonctions-choisi' : ''}`} onClick={() => repondre(alignes, true)}>Oui</button>
            <button className={`puce ${proportionnel === false ? 'fonctions-choisi' : ''}`} onClick={() => repondre(alignes, false)}>Non</button>
          </p>
        </div>
      )}
      {aide && !fini && <p className="indice">{aide}</p>}
      {fini && <p className="defi">Avec ces tarifs, les points sont toujours alignés. Mais le prix n'est proportionnel au nombre de matchs que si la droite passe par l'origine du repère.</p>}
    </div>
  )
}

export const WIDGETS: Record<string, Manipulation> = {
  'fonctions-releve': Releve, 'fonctions-machine': Machine, 'fonctions-points': Points, 'fonctions-histoires': Histoires, 'fonctions-droites': Droites,
}
