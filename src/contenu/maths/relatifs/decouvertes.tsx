// Les manipulations de découverte du chapitre « Nombres relatifs ».
// Chacune prévient la mission quand l'élève est allé au bout (onFait).

import { useState, type ReactElement } from 'react'
import { alea, fmt, lire, melange, par, pile } from '../../../moteur/nombres'
import { sons } from '../../../moteur/sons'
import { DroiteGraduee, Photo } from '../../../ui/base'

type Props = { onFait: () => void }

// ───────────── Mission 1 : six lieux, six nombres ─────────────

const LIEUX = [
  { image: 'everest', lieu: 'Le sommet de l\'Everest', question: 'Quelle est son altitude par rapport au niveau de la mer ?', choix: ['+8 849 m', '−8 849 m', '0 m'], bon: '+8 849 m', fait: 'C\'est le point le plus haut de la Terre : 8 849 m au-dessus du niveau de la mer.' },
  { image: 'mer-morte', lieu: 'Le rivage de la mer Morte', question: 'C\'est le point le plus bas des terres émergées. Quelle est son altitude ?', choix: ['+430 m', '−430 m', '−8 849 m'], bon: '−430 m', fait: 'Le rivage de la mer Morte se trouve environ 430 m sous le niveau de la mer.' },
  { image: 'sous-marin-profondeur', lieu: 'Un robot explore le fond de l\'océan', question: 'L\'endroit le plus profond des océans est le fond de la fosse des Mariannes. Quelle est son altitude ?', choix: ['−430 m', '+10 900 m', '−10 900 m'], bon: '−10 900 m', fait: 'Environ 10 900 m sous la surface : l\'Everest y tiendrait tout entier, avec 2 km d\'eau au-dessus.' },
  { image: 'mars-sol', lieu: 'La surface de Mars', question: 'Quelle est la température moyenne sur Mars ?', choix: ['+63 °C', '0 °C', '−63 °C'], bon: '−63 °C', fait: 'En moyenne, il fait environ 63 degrés au-dessous de zéro sur Mars.' },
  { image: 'venus', lieu: 'Vénus, vue par radar', question: 'Quelle température fait-il à la surface de Vénus ?', choix: ['−465 °C', '+465 °C', '−63 °C'], bon: '+465 °C', fait: 'Environ 465 °C : assez pour faire fondre le plomb. Vénus est la planète la plus chaude du Système solaire.' },
  { image: 'vercingetorix', lieu: 'Alésia, statue de Vercingétorix', question: 'La bataille d\'Alésia a eu lieu 52 ans avant J.-C. Quelle année écrit-on sur une frise ?', choix: ['52', '−52', '−2052'], bon: '−52', fait: 'Les années avant J.-C. se notent avec des nombres négatifs : −52.' },
]

export function Galerie({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [choisi, setChoisi] = useState<string | null>(null)
  const l = LIEUX[i]
  const juste = choisi === l.bon
  return (
    <div className="galerie">
      <Photo nom={l.image} className="galerie-photo"><span className="etiquette">{l.lieu}</span></Photo>
      <div className="galerie-texte">
        <p className="discret">Lieu {i + 1} sur {LIEUX.length}</p>
        <p className="consigne">{l.question}</p>
        <div className="choix">
          {l.choix.map((c) => (
            <button key={c} className={`choix-btn ${choisi && c === l.bon ? 'bon' : ''} ${choisi === c && !juste ? 'mauvais' : ''}`} disabled={juste} onClick={() => { setChoisi(c); c === l.bon ? sons.juste() : sons.faux() }}>{c}</button>
          ))}
        </div>
        {choisi && !juste && <p className="indice">Regarde bien : au-dessus ou au-dessous de zéro ?</p>}
        {juste && (
          <div className="retour">
            <p>{l.fait}</p>
            <button className="bouton" onClick={() => { if (i + 1 < LIEUX.length) { setI(i + 1); setChoisi(null) } else onFait() }}>{i + 1 < LIEUX.length ? 'Lieu suivant' : 'J\'ai tout trouvé'}</button>
          </div>
        )}
      </div>
    </div>
  )
}

// ───────────── Mission 2 : le vaisseau et son opposé ─────────────

const DEFIS_OPPOSES = [
  { texte: 'Amène le vaisseau sur le point d\'abscisse −5.', ok: (v: number) => v === -5 },
  { texte: 'Amène le vaisseau sur le nombre dont l\'opposé est 3.', ok: (v: number) => v === -3 },
  { texte: 'Amène le vaisseau à une distance de 6 de la base, du côté négatif.', ok: (v: number) => v === -6 },
  { texte: 'Trouve le seul nombre qui est égal à son opposé.', ok: (v: number) => v === 0 },
]

export function Opposes({ onFait }: Props) {
  const [v, setV] = useState(4)
  const [defi, setDefi] = useState(0)
  const fini = defi >= DEFIS_OPPOSES.length
  function poser(x: number) {
    setV(x)
    if (!fini && DEFIS_OPPOSES[defi].ok(x)) { sons.juste(); setDefi(defi + 1); if (defi + 1 >= DEFIS_OPPOSES.length) onFait() } else sons.clic()
  }
  return (
    <div>
      <DroiteGraduee d={{ min: -8, max: 8, pas: 1, etiquettes: [-8, -6, -4, -2, 0, 2, 4, 6, 8] }} placer={poser} reperes={[{ v, couleur: 'var(--cyan)', nom: 'vaisseau' }, ...(v !== 0 ? [{ v: -v, couleur: 'var(--orange)', nom: 'jumeau' }] : [])]} />
      <div className="mesures">
        <div><span>Abscisse du vaisseau</span><b>{fmt(v)}</b></div>
        <div><span>Son opposé</span><b>{fmt(-v)}</b></div>
        <div><span>Distance à zéro</span><b>{fmt(Math.abs(v))}</b></div>
      </div>
      <p className="defi">{fini ? 'Bravo, les quatre manœuvres sont réussies.' : `Manœuvre ${defi + 1} sur ${DEFIS_OPPOSES.length} : ${DEFIS_OPPOSES[defi].texte}`}</p>
    </div>
  )
}

// ───────────── Mission 3 : classer cinq mondes par température ─────────────

const MONDES_TEMP = [
  { nom: 'Vénus', image: 'venus', t: 465 },
  { nom: 'Mars', image: 'mars-globe', t: -63 },
  { nom: 'La Terre', image: 'terre', t: 15 },
  { nom: 'Europe, lune de Jupiter', image: 'europe-lune', t: -160 },
  { nom: 'La Lune, la nuit', image: 'lune-terre', t: -130 },
]

export function Classement({ onFait }: Props) {
  const [ordre, setOrdre] = useState<number[]>([])
  const [rate, setRate] = useState<number | null>(null)
  const tri = [...MONDES_TEMP].sort((a, b) => a.t - b.t)
  const fini = ordre.length === MONDES_TEMP.length
  function choisir(t: number) {
    if (tri[ordre.length].t === t) {
      sons.juste(); setRate(null)
      const suite = [...ordre, t]
      setOrdre(suite)
      if (suite.length === MONDES_TEMP.length) onFait()
    } else { sons.faux(); setRate(t) }
  }
  return (
    <div>
      <div className="mondes-temp">
        {MONDES_TEMP.map((w) => {
          const rang = ordre.indexOf(w.t)
          return (
            <button key={w.nom} className={`monde-temp ${rang >= 0 ? 'pris' : ''} ${rate === w.t ? 'secoue' : ''}`} disabled={rang >= 0} onClick={() => choisir(w.t)}>
              <Photo nom={w.image} credit={false} />
              <b>{w.nom}</b>
              <span className="temp">{fmt(w.t)} °C</span>
              {rang >= 0 && <span className="rang">{rang + 1}</span>}
            </button>
          )
        })}
      </div>
      {rate !== null && <p className="indice">Pas encore : il existe un monde plus froid. Sur un thermomètre, lequel serait le plus bas ?</p>}
      {fini && <p className="defi">Classement terminé : {tri.map((w) => fmt(w.t)).join(' < ')}. Le plus froid est le nombre le plus éloigné de zéro du côté négatif.</p>}
      {!fini && rate === null && <p className="discret">Clique sur le monde le plus froid en premier, puis le suivant, jusqu'au plus chaud.</p>}
    </div>
  )
}

// ───────────── Mission 4 : particules et antiparticules ─────────────

function Reglage({ nom, v, set }: { nom: string; v: number; set: (v: number) => void }) {
  return (
    <div className="reglage">
      <span>{nom}</span>
      <button className="touche" onClick={() => set(Math.max(-9, v - 1))}>−</button>
      <b>{fmt(v)}</b>
      <button className="touche" onClick={() => set(Math.min(9, v + 1))}>+</button>
    </div>
  )
}

export function Particules({ onFait }: Props) {
  const [a, setA] = useState(-3)
  const [b, setB] = useState(5)
  const [reagi, setReagi] = useState(false)
  const [vus, setVus] = useState({ memes: false, contraires: false, n: 0 })
  const jetons = [...Array(Math.abs(a)).fill(Math.sign(a)), ...Array(Math.abs(b)).fill(Math.sign(b))] as number[]
  const paires = a < 0 !== b < 0 ? Math.min(Math.abs(a), Math.abs(b)) : 0
  // Les paires qui s'annulent : les premières particules de a avec les premières de b.
  const annule = (i: number) => reagi && paires > 0 && (i < paires || (i >= Math.abs(a) && i < Math.abs(a) + paires))
  function changer(f: () => void) { f(); setReagi(false) }
  function reagir() {
    setReagi(true)
    paires > 0 ? sons.annihilation() : sons.clic()
    const v = { memes: vus.memes || (a < 0 && b < 0), contraires: vus.contraires || (a !== 0 && b !== 0 && a < 0 !== b < 0), n: vus.n + 1 }
    setVus(v)
    if (v.memes && v.contraires && v.n >= 3) onFait()
  }
  return (
    <div>
      <div className="reglages">
        <Reglage nom="Premier nombre" v={a} set={(v) => changer(() => setA(v))} />
        <span className="plus">+</span>
        <Reglage nom="Deuxième nombre" v={b} set={(v) => changer(() => setB(v))} />
      </div>
      <div className="reacteur">
        {jetons.length === 0 && <span className="discret">Le réacteur est vide.</span>}
        {jetons.map((s, i) => <span key={`${a}/${b}/${i}`} className={`particule ${s > 0 ? 'pos' : 'neg'} ${annule(i) ? 'annulee' : ''}`}>{s > 0 ? '+' : '−'}</span>)}
      </div>
      <p className="calcul">{par(a)} + {par(b)} = {reagi ? fmt(a + b) : '?'}</p>
      {!reagi ? <button className="bouton" onClick={reagir}>Lancer la réaction</button> : (
        <p className="defi">
          {paires > 0 ? `${paires} paire${paires > 1 ? 's' : ''} s'annule${paires > 1 ? 'nt' : ''}. Il reste ${Math.abs(a + b)} ${a + b < 0 ? 'antiparticule' : 'particule'}${Math.abs(a + b) > 1 ? 's' : ''} : le résultat est ${fmt(a + b)}.` : `Rien ne s'annule : on compte tout. Le résultat est ${fmt(a + b)}.`}
        </p>
      )}
      <ul className="a-faire">
        <li className={vus.memes ? 'fait' : ''}>Essayer avec deux nombres négatifs</li>
        <li className={vus.contraires ? 'fait' : ''}>Essayer avec un positif et un négatif</li>
        <li className={vus.n >= 3 ? 'fait' : ''}>Lancer au moins trois réactions ({Math.min(vus.n, 3)}/3)</li>
      </ul>
    </div>
  )
}

// ───────────── Mission 5 : la suite de soustractions ─────────────

const SUITE = [3, 2, 1, 0, -1, -2, -3]

export function Suite({ onFait }: Props) {
  const [rep, setRep] = useState<string[]>(SUITE.map(() => ''))
  const juste = (i: number) => lire(rep[i]) === 5 - SUITE[i]
  const tout = SUITE.every((_, i) => juste(i))
  const avance = SUITE.findIndex((_, i) => !juste(i))
  return (
    <div>
      <table className="suite">
        <tbody>
          {SUITE.map((b, i) => (
            <tr key={b} className={juste(i) ? 'ok' : ''}>
              <td>5 − {par(b)} =</td>
              <td>
                <input value={rep[i]} disabled={avance !== -1 && i > avance} aria-label={`5 moins ${b}`} onChange={(e) => {
                  const r = [...rep]; r[i] = e.target.value; setRep(r)
                  if (lire(e.target.value) === 5 - b) { sons.juste(); if (r.every((x, k) => lire(x) === 5 - SUITE[k])) onFait() }
                }} />
              </td>
              <td className="miroir">{tout ? `5 + ${par(-b)} = ${fmt(5 - b)}` : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!tout && avance >= 4 && <p className="indice">Observe la colonne des résultats : que se passe-t-il chaque fois que l'on soustrait un nombre plus petit de 1 ?</p>}
      {tout && <p className="defi">Ta conjecture se confirme : soustraire −2 donne le même résultat qu'ajouter 2. Soustraire un nombre, c'est ajouter son opposé.</p>}
    </div>
  )
}

// ───────────── Mission 6 : la machine à simplifier ─────────────

/** Une somme de quatre termes qui contient toujours un « + (−…) » et un « − (−…) », dans un ordre au hasard. */
function nouvelleSomme() {
  const suite = melange([{ op: 1, signe: -1 }, { op: -1, signe: -1 }, { op: pile() ? 1 : -1, signe: 1 }])
  return [{ op: 1, signe: pile() ? 1 : -1 }, ...suite].map((t) => ({ op: t.op, v: t.signe * alea(1, 9) }))
}

export function Simplificateur({ onFait }: Props) {
  const [termes, setTermes] = useState(nouvelleSomme)
  const [simples, setSimples] = useState<boolean[]>([false, false, false, false])
  const [faits, setFaits] = useState(0)
  const tout = simples.every(Boolean)
  const total = termes.reduce((s, t) => s + t.op * t.v, 0)
  function simplifier(i: number) {
    if (simples[i]) return
    sons.clic()
    const s = simples.map((x, k) => x || k === i)
    setSimples(s)
    if (s.every(Boolean)) { sons.juste(); const n = faits + 1; setFaits(n); if (n >= 2) onFait() }
  }
  return (
    <div>
      <div className="machine">
        {termes.map((t, i) => {
          const effet = t.op * t.v
          const long = `${i === 0 ? '' : t.op === 1 ? '+ ' : '− '}(${t.v > 0 ? '+' : ''}${fmt(t.v)})`
          const court = i === 0 ? fmt(effet) : `${effet < 0 ? '−' : '+'} ${fmt(Math.abs(effet))}`
          return <button key={i} className={`bloc ${simples[i] ? 'simple' : ''}`} onClick={() => simplifier(i)}>{simples[i] ? court : long}</button>
        })}
        {tout && <span className="bloc resultat">= {fmt(total)}</span>}
      </div>
      {tout ? (
        <>
          <p className="defi">« + (−…) » est devenu « − … » et « − (−…) » est devenu « + … ». {faits < 2 ? 'Encore un exemple pour vérifier que ça marche toujours.' : 'La règle tient : tu peux continuer.'}</p>
          <button className="bouton secondaire" onClick={() => { setTermes(nouvelleSomme()); setSimples([false, false, false, false]) }}>Un autre exemple</button>
        </>
      ) : <p className="discret">Clique sur chaque bloc. Avant de cliquer, devine ce qu'il va devenir.</p>}
    </div>
  )
}

export const WIDGETS: Record<string, (p: Props) => ReactElement> = {
  galerie: Galerie, opposes: Opposes, classement: Classement, particules: Particules, suite: Suite, simplificateur: Simplificateur,
}
