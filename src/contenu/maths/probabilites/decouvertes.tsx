// Les manipulations de découverte du chapitre « Probabilités ».
// Chacune prévient la mission quand l'élève est allé au bout (onFait). Aucun minuteur : tout se passe au clic.

import { useState } from 'react'
import { alea, frac, irreductible, nb } from '../../../moteur/nombres'
import { sons } from '../../../moteur/sons'
import { Riche } from '../../../ui/base'
import type { Manipulation } from '../../types'
import './styles.css'

type Props = { onFait: () => void }

// ───────────── Mission 1 : ranger des évènements, de l'impossible au certain ─────────────

const ZONES = ['Impossible', 'Peu probable', 'Une chance sur deux', 'Probable', 'Certain']
const FACES = [1, 2, 3, 4, 5, 6]
const EVENEMENTS = [
  { txt: 'Obtenir un nombre pair', ok: (x: number) => x % 2 === 0, zone: 2, pourquoi: 'Trois faces sur six réalisent cet évènement (2, 4 et 6) : exactement la moitié. Il a une chance sur deux de se réaliser.' },
  { txt: 'Obtenir 7', ok: () => false, zone: 0, pourquoi: 'Aucune face ne porte le 7 : cet évènement ne se réalise jamais. Il est impossible.' },
  { txt: 'Obtenir un nombre strictement supérieur à 1', ok: (x: number) => x > 1, zone: 3, pourquoi: 'Cinq faces sur six réalisent cet évènement (2, 3, 4, 5 et 6) : plus de la moitié. Il est probable, mais pas certain.' },
  { txt: 'Obtenir 6', ok: (x: number) => x === 6, zone: 1, pourquoi: 'Une seule face sur six réalise cet évènement : moins de la moitié. Il est peu probable, mais pas impossible.' },
  { txt: 'Obtenir un nombre strictement inférieur à 7', ok: () => true, zone: 4, pourquoi: 'Les six faces réalisent toutes cet évènement : il se réalise à chaque lancer. Il est certain.' },
]

export function Echelle({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [prono, setProno] = useState<number | null>(null)
  const [effectifs, setEffectifs] = useState<number[] | null>(null)
  const [trouve, setTrouve] = useState(false)
  const fini = i >= EVENEMENTS.length
  const e = EVENEMENTS[Math.min(i, EVENEMENTS.length - 1)]
  const realise = effectifs ? FACES.reduce((s, f) => s + (e.ok(f) ? effectifs[f - 1] : 0), 0) : 0
  const favorables = FACES.filter(e.ok).length

  function juger(zone: number) {
    if (zone === e.zone) { sons.juste(); setTrouve(true); if (i === EVENEMENTS.length - 1) onFait() } else sons.faux()
  }
  function choisir(zone: number) {
    setProno(zone)
    if (effectifs) juger(zone); else sons.clic()
  }
  function lancer() {
    const eff = [0, 0, 0, 0, 0, 0]
    for (let k = 0; k < 60; k++) eff[alea(0, 5)]++
    setEffectifs(eff)
    juger(prono!)
  }
  function suivant() { setI(i + 1); setProno(null); setEffectifs(null); setTrouve(false) }

  return (
    <div>
      {!fini && <p className="probabilites-evt">Évènement {i + 1} sur {EVENEMENTS.length} : <b>« {e.txt} »</b></p>}
      <svg className="probabilites-axe" viewBox="0 0 760 46" role="img" aria-label="Échelle, de l'impossible au certain">
        <line x1="76" y1="16" x2="684" y2="16" stroke="var(--doux)" strokeWidth="3" />
        {[76, 228, 380, 532, 684].map((x, k) => (
          <g key={x}>
            <line x1={x} x2={x} y1="6" y2="26" stroke="var(--doux)" strokeWidth="3" />
            {fini && <text x={x} y="44" textAnchor="middle" fill="var(--orange)" fontSize="17" fontWeight="800">{['0', '', '0,5', '', '1'][k]}</text>}
          </g>
        ))}
      </svg>
      <div className="probabilites-zones">
        {ZONES.map((z, k) => (
          <div key={z}>
            <button className={`choix-btn ${!fini && prono === k ? (trouve ? 'bon' : effectifs ? 'mauvais' : 'choisi') : ''}`} disabled={fini || trouve} onClick={() => choisir(k)}>{z}</button>
            {EVENEMENTS.map((x, j) => (j < i || (j === i && trouve)) && x.zone === k && <span key={x.txt} className="probabilites-pose">{x.txt}</span>)}
          </div>
        ))}
      </div>

      {!fini && prono === null && <p className="discret">Fais ton pronostic : clique sur l'échelle, à l'endroit qui convient pour cet évènement.</p>}
      {!fini && prono !== null && !effectifs && <button className="bouton" onClick={lancer}>Lancer le dé 60 fois pour vérifier</button>}
      {!fini && effectifs && (
        <>
          <table className="probabilites-table">
            <tbody>
              <tr><th>Face obtenue</th>{FACES.map((f) => <td key={f} className={e.ok(f) ? 'probabilites-oui' : ''}>{f}</td>)}</tr>
              <tr><th>Nombre de fois</th>{FACES.map((f) => <td key={f} className={e.ok(f) ? 'probabilites-oui' : ''}>{effectifs[f - 1]}</td>)}</tr>
            </tbody>
          </table>
          <p>Sur ces 60 lancers, l'évènement s'est réalisé <b>{realise} fois</b>. {favorables === 0 ? 'Aucune face ne le réalise.' : favorables === 6 ? 'Toutes les faces le réalisent.' : 'Les faces qui le réalisent sont en couleur.'}</p>
          {!trouve && <p className="indice">Ton pronostic ne colle pas. Compte les faces qui réalisent l'évènement : aucune, moins de la moitié, la moitié, plus de la moitié ou toutes ? Corrige ton choix sur l'échelle.</p>}
          {trouve && (
            <div className="retour">
              <p>{e.pourquoi}</p>
              <button className="bouton" onClick={suivant}>{i + 1 < EVENEMENTS.length ? 'Évènement suivant' : 'Voir l\'échelle complète'}</button>
            </div>
          )}
        </>
      )}
      {fini && (
        <p className="probabilites-bilan">
          Tu as rangé cinq évènements, du moins probable au plus probable. Les mathématiciens mesurent cette chance par un nombre : 0 pour un évènement impossible, 1 pour un évènement certain, 0,5 pour une chance sur deux. Ce nombre s'appelle la probabilité.
        </p>
      )}
    </div>
  )
}

// ───────────── Mission 2 : composer une urne pour obtenir une probabilité donnée ─────────────

const DEFIS: { but: string; n: number; d: number; total?: number; pas?: number }[] = [
  { but: 'Compose une urne où l\'on a une chance sur deux de tirer une boule orange.', n: 1, d: 2 },
  { but: `Compose une urne de 8 boules exactement, où la probabilité de tirer une boule orange est ${frac(1, 4)}.`, n: 1, d: 4, total: 8 },
  { but: `Obtiens encore la probabilité ${frac(1, 4)}, mais avec un autre nombre de boules que 8.`, n: 1, d: 4, pas: 8 },
  { but: `Compose une urne où la probabilité de tirer une boule orange est ${frac(3, 5)}.`, n: 3, d: 5 },
  { but: 'Compose une urne, avec au moins une boule dedans, où tirer une boule orange est impossible.', n: 0, d: 1 },
  { but: 'Compose une urne où tirer une boule orange est certain.', n: 1, d: 1 },
]
const MAX_BOULES = 12

function Compteur({ nom, v, set }: { nom: string; v: number; set: (v: number) => void }) {
  return (
    <div className="probabilites-reglage">
      <span>{nom}</span>
      <button className="touche" aria-label={`Retirer : ${nom}`} disabled={v <= 0} onClick={() => set(v - 1)}>−</button>
      <b>{v}</b>
      <button className="touche" aria-label={`Ajouter : ${nom}`} disabled={v >= MAX_BOULES} onClick={() => set(v + 1)}>+</button>
    </div>
  )
}

export function Urne({ onFait }: Props) {
  const [orange, setOrange] = useState(2)
  const [bleu, setBleu] = useState(1)
  const [k, setK] = useState(0)
  const [avis, setAvis] = useState<{ ok: boolean; msg: string } | null>(null)
  const fini = k >= DEFIS.length
  const d = DEFIS[Math.min(k, DEFIS.length - 1)]
  const total = orange + bleu
  const boules = [...Array(orange).fill('var(--orange)'), ...Array(bleu).fill('var(--cyan)')] as string[]

  function regler(f: () => void) { if (avis?.ok || fini) return; f(); setAvis(null); sons.clic() }
  function verifier() {
    if (total === 0) { sons.faux(); setAvis({ ok: false, msg: 'Ton urne est vide : ajoute des boules.' }); return }
    const [a, b] = irreductible(orange, total)
    const ecrit = orange === 0 ? '0' : orange === total ? `${frac(orange, total)} = 1` : a === orange ? frac(orange, total) : `${frac(orange, total)} = ${frac(a, b)}`
    const compte = `${orange} boule${orange > 1 ? 's' : ''} orange sur ${total} boule${total > 1 ? 's' : ''} en tout`
    const bonneProba = orange * d.d === d.n * total
    const ok = bonneProba && (d.total === undefined || total === d.total) && (d.pas === undefined || total !== d.pas)
    const msg = ok ? `${compte} : la probabilité est ${ecrit}. Défi réussi !`
      : bonneProba ? `${compte} : la probabilité est bien ${ecrit}, mais ${d.total !== undefined ? `il faut exactement ${d.total} boules` : `il faut un autre nombre de boules que ${d.pas}`}.`
      : bleu > 0 && d.n > 0 && d.n < d.d && orange * d.d === d.n * bleu ? `Tu as mis ${orange} orange pour ${bleu} bleue${bleu > 1 ? 's' : ''}. Mais on divise par le nombre total de boules : ${compte}, soit ${ecrit}.`
      : `${compte} : la probabilité est ${ecrit}. Ce n'est pas ce qui est demandé.`
    setAvis({ ok, msg })
    if (ok) { sons.juste(); if (k === DEFIS.length - 1) onFait() } else sons.faux()
  }

  return (
    <div>
      {!fini && <p className="probabilites-evt">Défi {k + 1} sur {DEFIS.length} : <b><Riche texte={d.but} /></b></p>}
      <div className="probabilites-reglages">
        <Compteur nom="Boules orange" v={orange} set={(v) => regler(() => setOrange(v))} />
        <Compteur nom="Boules bleues" v={bleu} set={(v) => regler(() => setBleu(v))} />
      </div>
      <svg className="probabilites-urne" viewBox="0 0 560 112" role="img" aria-label={`Urne : ${orange} boules orange et ${bleu} boules bleues`}>
        {boules.map((c, i) => <circle key={i} cx={38 + (i % 12) * 44} cy={32 + Math.floor(i / 12) * 46} r="17" fill={c} stroke="#0b1030" strokeWidth="2" />)}
        {total === 0 && <text x="280" y="62" textAnchor="middle" fill="var(--doux)" fontSize="16">L'urne est vide.</text>}
      </svg>
      {!fini && !avis?.ok && <button className="bouton" onClick={verifier}>Vérifier mon urne</button>}
      {avis && !fini && <p className={avis.ok ? 'probabilites-bilan' : 'indice'}><Riche texte={avis.msg} /></p>}
      {avis?.ok && !fini && <button className="bouton" onClick={() => { setK(k + 1); setAvis(null) }}>{k + 1 < DEFIS.length ? 'Défi suivant' : 'Voir le bilan'}</button>}
      {fini && (
        <p className="probabilites-bilan">
          <Riche texte={`Tu l'as vu : 1 boule orange sur 4, 2 sur 8 ou 3 sur 12 donnent la même probabilité, ${frac(1, 4)}. Ce qui compte, ce n'est pas le nombre de boules orange, c'est leur part dans le total. Et une probabilité va toujours de 0 (impossible) à 1 (certain).`} />
        </p>
      )}
    </div>
  )
}

// ───────────── Mission 3 : le simulateur de lancers ─────────────

const SIMU = {
  piece: { nom: 'une pièce', issues: ['Pile', 'Face'], cible: 0, p: 0.5, quoi: '« pile »', choix: ['0', '0,5', '1'], bon: '0,5', proba: `la probabilité d'obtenir pile : ${frac(1, 2)} = 0,5` },
  de: { nom: 'un dé à six faces', issues: ['1', '2', '3', '4', '5', '6'], cible: 5, p: 1 / 6, quoi: 'la face 6', choix: ['0,5', `${frac(1, 6)}, soit environ 0,17`, '1'], bon: `${frac(1, 6)}, soit environ 0,17`, proba: `la probabilité d'obtenir 6 : ${frac(1, 6)}, soit environ 0,17` },
}
type Sorte = keyof typeof SIMU
interface Serie { sorte: Sorte; n: number; f: number }
const MAX_LANCERS = 100000

export function Simulateur({ onFait }: Props) {
  const [sorte, setSorte] = useState<Sorte>('piece')
  const [eff, setEff] = useState<number[]>([0, 0])
  const [trace, setTrace] = useState<{ n: number; f: number }[]>([])
  const [journal, setJournal] = useState<Serie[]>([])
  const [dernier, setDernier] = useState<string | null>(null)
  const [essai, setEssai] = useState<string | null>(null)
  const [gagne, setGagne] = useState(false)
  const o = SIMU[sorte]
  const total = eff.reduce((s, v) => s + v, 0)
  const series: Serie[] = [...journal, ...(total > 0 ? [{ sorte, n: total, f: eff[o.cible] / total }] : [])]
  const fait10 = series.some((s) => s.n >= 10), fait2 = series.length >= 2, fait1000 = series.some((s) => s.n >= 1000)
  // La question finale porte sur l'objet en cours : il faut l'avoir lancé au moins 1 000 fois dans une même série.
  const grande = series.some((s) => s.sorte === sorte && s.n >= 1000)

  function lancer(k: number) {
    const e = [...eff]
    let d = 0
    for (let j = 0; j < k; j++) { d = alea(0, e.length - 1); e[d]++ }
    setEff(e); setDernier(k === 1 ? o.issues[d] : null); setTrace([...trace, { n: total + k, f: e[o.cible] / (total + k) }]); sons.clic()
  }
  function nouvelle(s: Sorte) {
    if (total > 0) setJournal([...journal, { sorte, n: total, f: eff[o.cible] / total }])
    setSorte(s); setEff(SIMU[s].issues.map(() => 0)); setTrace([]); setDernier(null); setEssai(null); sons.clic()
  }
  function repondre(c: string) {
    setEssai(c)
    if (c === o.bon) { sons.juste(); setGagne(true); onFait() } else sons.faux()
  }
  const X = (n: number) => 56 + (Math.log10(n) / 5) * 640, Y = (f: number) => 14 + (1 - f) * 120

  return (
    <div>
      <div className="probabilites-boutons">
        <span className="discret">Je lance :</span>
        {(Object.keys(SIMU) as Sorte[]).map((s) => <button key={s} className={`bouton ${s === sorte ? '' : 'secondaire'}`} onClick={() => { if (s !== sorte) nouvelle(s) }}>{SIMU[s].nom}</button>)}
      </div>
      <div className="probabilites-boutons">
        {[1, 10, 100, 1000].map((k) => <button key={k} className="bouton" disabled={total + k > MAX_LANCERS} onClick={() => lancer(k)}>{k === 1 ? '1 lancer' : `${nb(k, 0)} lancers`}</button>)}
        <button className="bouton secondaire" disabled={total === 0} onClick={() => nouvelle(sorte)}>Nouvelle série</button>
      </div>
      <table className="probabilites-table">
        <thead><tr><th>Issue</th><th>Effectif</th><th>Fréquence</th><th>{total > 0 ? `${nb(total, 0)} lancer${total > 1 ? 's' : ''}` : 'Aucun lancer'}</th></tr></thead>
        <tbody>
          {o.issues.map((nom, j) => (
            <tr key={nom} className={j === o.cible ? 'probabilites-oui' : ''}>
              <th>{nom}</th>
              <td>{nb(eff[j], 0)}</td>
              <td>{total > 0 ? nb(eff[j] / total, 3) : '…'}</td>
              <td className="probabilites-barre"><i style={{ width: `${total > 0 ? (100 * eff[j]) / total : 0}%` }} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      {dernier && <p className="discret">Dernier lancer : {dernier.toLowerCase()}.</p>}

      <svg className="probabilites-courbe" viewBox="0 0 760 182" role="img" aria-label={`Fréquence de ${o.quoi} selon le nombre de lancers`}>
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1="56" x2="716" y1={Y(f)} y2={Y(f)} stroke="rgba(130, 165, 255, 0.25)" strokeWidth="1" />
            <text x="48" y={Y(f) + 5} textAnchor="end" fill="#c5cdea" fontSize="13">{nb(f)}</text>
          </g>
        ))}
        {[1, 10, 100, 1000, 10000, 100000].map((n) => <text key={n} x={X(n)} y="156" textAnchor="middle" fill="#c5cdea" fontSize="13">{nb(n, 0)}</text>)}
        <text x="386" y="176" textAnchor="middle" fill="#c5cdea" fontSize="12">nombre de lancers de la série en cours — en hauteur : fréquence de {o.quoi}</text>
        {gagne && <line x1="56" x2="716" y1={Y(o.p)} y2={Y(o.p)} stroke="var(--orange)" strokeWidth="2" strokeDasharray="7 6" />}
        {trace.length > 1 && <polyline points={trace.map((t) => `${X(t.n)},${Y(t.f)}`).join(' ')} fill="none" stroke="var(--cyan)" strokeWidth="2" />}
        {trace.map((t, j) => <circle key={j} cx={X(t.n)} cy={Y(t.f)} r="4.5" fill="var(--cyan)" />)}
      </svg>

      {journal.length > 0 && (
        <ol className="probabilites-journal">
          {series.map((s, j) => <li key={j}>{SIMU[s.sorte].nom} · {nb(s.n, 0)} lancer{s.n > 1 ? 's' : ''} · fréquence de {SIMU[s.sorte].quoi} : <b>{nb(s.f, 3)}</b>{j === journal.length ? ' (série en cours)' : ''}</li>)}
        </ol>
      )}

      <ul className="probabilites-a-faire">
        <li className={fait10 ? 'fait' : ''}>Faire une série d'au moins 10 lancers et lire la fréquence de {o.quoi}</li>
        <li className={fait2 ? 'fait' : ''}>Commencer une nouvelle série et comparer : obtiens-tu la même fréquence ?</li>
        <li className={fait1000 ? 'fait' : ''}>Faire une série d'au moins 1 000 lancers</li>
        <li className={gagne ? 'fait' : ''}>Répondre à la question finale</li>
      </ul>

      {fait10 && fait2 && fait1000 && !grande && !gagne && <p className="indice">Pour répondre à la question finale avec {o.nom}, fais d'abord une série d'au moins 1 000 lancers.</p>}
      {fait10 && fait2 && (grande || gagne) && (
        <div className="retour">
          <p className="consigne">Quand le nombre de lancers devient très grand, de quel nombre la fréquence de {o.quoi} se rapproche-t-elle ?</p>
          <div className="choix">
            {o.choix.map((c) => <button key={c} className={`choix-btn ${gagne && c === o.bon ? 'bon' : ''} ${essai === c && c !== o.bon ? 'mauvais' : ''}`} disabled={gagne} onClick={() => repondre(c)}><Riche texte={c} /></button>)}
          </div>
          {essai && essai !== o.bon && !gagne && <p className="indice">Regarde la colonne « Fréquence » après une série de 1 000 lancers ou plus, et recommence la série pour voir si cela change beaucoup.</p>}
          {gagne && <p className="probabilites-bilan"><Riche texte={`Exact : c'est ${o.proba}. Sur quelques lancers, la fréquence s'en écarte souvent ; plus on lance, plus elle a tendance à s'en rapprocher. La ligne en pointillés montre cette probabilité.`} /></p>}
        </div>
      )}
    </div>
  )
}

export const WIDGETS: Record<string, Manipulation> = {
  'probabilites-echelle': Echelle,
  'probabilites-urne': Urne,
  'probabilites-simulateur': Simulateur,
}
