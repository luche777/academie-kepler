// Les manipulations de découverte du chapitre « Statistiques ».
// Chacune prévient la mission quand l'élève est allé au bout (onFait).

import { useState, type ReactElement } from 'react'
import type { Figure } from '../../../moteur/types'
import { choix, fmt, frac, lire, melange } from '../../../moteur/nombres'
import { sons } from '../../../moteur/sons'
import { Riche } from '../../../ui/base'
import { FigureVue } from '../../../ui/figures'
import './styles.css'

type Props = { onFait: () => void }

// ───────────── Mission 1 : le dépouillement (des bulletins au tableau, du tableau au diagramme, de l'effectif à la fréquence) ─────────────

const PLANETES = ['Mars', 'Jupiter', 'Saturne', 'Vénus']
const TEINTES = ['#4fd8ff', '#ffb347', '#4ade80', '#f472b6']

/** Vingt bulletins mélangés ; une planète gagne nettement. */
function nouvelleUrne(): number[] {
  const effectifs = melange(choix([[8, 6, 4, 2], [9, 5, 4, 2], [7, 6, 4, 3], [8, 5, 4, 3], [10, 5, 3, 2]]))
  return melange(effectifs.flatMap((e, i) => Array<number>(e).fill(i)))
}

/** Les bâtons du dépouillement, groupés par cinq (le cinquième barre les quatre premiers). */
function Batons({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 100 26" className="statistiques-batons" role="img" aria-label={`${n} bâtons`}>
      {Array.from({ length: n }, (_, i) => {
        const x0 = 6 + Math.floor(i / 5) * 46, r = i % 5
        return r < 4 ? <line key={i} x1={x0 + r * 8} x2={x0 + r * 8} y1="4" y2="22" /> : <line key={i} x1={x0 - 4} x2={x0 + 28} y1="20" y2="6" />
      })}
    </svg>
  )
}

export function Sondage({ onFait }: Props) {
  const [urne] = useState(nouvelleUrne)
  const [n, setN] = useState(0)
  const [rate, setRate] = useState(false)
  const [total, setTotal] = useState('')
  const [cent, setCent] = useState('')
  const compte = PLANETES.map((_, i) => urne.slice(0, n).filter((b) => b === i).length)
  const fini = n === urne.length
  const g = compte.indexOf(Math.max(...compte)), pourcent = (compte[g] * 100) / urne.length
  const totalOk = lire(total) === urne.length, centOk = lire(cent) === pourcent
  function ranger(i: number) {
    if (fini) return
    if (urne[n] === i) { sons.clic(); setN(n + 1); setRate(false) } else { sons.faux(); setRate(true) }
  }
  return (
    <div>
      <div className="statistiques-urne">
        {fini ? <p className="defi">L'urne est vide : les {urne.length} bulletins sont rangés dans le tableau.</p> : (
          <>
            <p className="discret">Bulletin {n + 1} sur {urne.length}</p>
            <p className="statistiques-bulletin">{PLANETES[urne[n]]}</p>
            <p className="discret">Clique sur la ligne du tableau où ranger ce vote.</p>
          </>
        )}
        {rate && <p className="indice">Relis le bulletin : ce vote ne va pas dans cette ligne.</p>}
      </div>
      <div className="statistiques-depouillement">
        <table className="statistiques-table">
          <thead><tr><th>Planète</th><th>Un bâton par bulletin</th><th>Effectif</th></tr></thead>
          <tbody>
            {PLANETES.map((p, i) => (
              <tr key={p} className={fini ? '' : 'actif'} onClick={() => ranger(i)}>
                <th><button className="statistiques-ligne" disabled={fini} style={{ color: TEINTES[i] }}>{p}</button></th>
                <td><Batons n={compte[i]} /></td>
                <td><b>{compte[i]}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
        <svg viewBox="0 0 260 190" className="statistiques-diagramme" role="img" aria-label="Diagramme en barres des votes">
          {[0, 2, 4, 6, 8, 10].map((v) => (
            <g key={v}>
              <line x1="30" x2="255" y1={160 - v * 14} y2={160 - v * 14} className="statistiques-grille" />
              <text x="24" y={164 - v * 14} textAnchor="end">{v}</text>
            </g>
          ))}
          {PLANETES.map((p, i) => (
            <g key={p}>
              <rect x={42 + i * 54} width="36" y={160 - compte[i] * 14} height={compte[i] * 14} rx="3" fill={TEINTES[i]} />
              <text x={60 + i * 54} y="178" textAnchor="middle">{p}</text>
            </g>
          ))}
        </svg>
      </div>
      {fini && (
        <div className="retour">
          <p><b>1.</b> Combien de bulletins as-tu rangés en tout ? Ce nombre s'appelle l'<b>effectif total</b>.</p>
          <div className="saisie"><input value={total} disabled={totalOk} aria-label="Effectif total" onChange={(e) => { setTotal(e.target.value); if (lire(e.target.value) === urne.length) sons.juste() }} /></div>
          {!totalOk && total.trim().length >= 2 && <p className="indice">Additionne les quatre effectifs du tableau.</p>}
          {totalOk && (
            <>
              <p>{compte.join(' + ')} = {urne.length} : la somme des effectifs redonne bien le nombre de bulletins.</p>
              <p><b>2.</b> « {PLANETES[g]} » a obtenu {compte[g]} voix sur {urne.length}. Si 100 cadets avaient voté dans les mêmes proportions, combien auraient choisi « {PLANETES[g]} » ?</p>
              <div className="saisie"><input value={cent} disabled={centOk} aria-label="Nombre de voix sur 100" onChange={(e) => { setCent(e.target.value); if (lire(e.target.value) === pourcent) { sons.juste(); onFait() } }} /></div>
              {!centOk && cent.trim().length >= 2 && <p className="indice">100 cadets, c'est 5 fois plus que 20 : chaque planète aurait 5 fois plus de voix.</p>}
              {centOk && (
                <p className="defi">
                  <Riche texte={`${compte[g]} sur ${urne.length}, c'est ${pourcent} sur 100 : ${frac(compte[g], urne.length)} = ${frac(pourcent, 100)} = ${fmt(pourcent / 100)} = ${pourcent} %. Ce nombre est la fréquence du vote « ${PLANETES[g]} » : il dit quelle part du total représente un effectif.`} />
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 2 : les mêmes données montrées de trois façons ─────────────

const VOTES = [{ nom: 'Jupiter', valeur: 10 }, { nom: 'Vénus', valeur: 4 }, { nom: 'Mars', valeur: 20 }, { nom: 'Saturne', valeur: 6 }]
const VUES: { nom: string; figure: Figure }[] = [
  { nom: 'Tableau', figure: { type: 'tableau', entetes: ['Planète', ...VOTES.map((v) => v.nom)], lignes: [['Nombre de votes', ...VOTES.map((v) => fmt(v.valeur))]], premiereColonneEnTete: true } },
  { nom: 'Diagramme en barres', figure: { type: 'barres', titre: 'Nombre de votes par planète', categories: VOTES.map((v) => v.nom), valeurs: VOTES.map((v) => v.valeur), max: 20, pas: 5 } },
  { nom: 'Diagramme circulaire', figure: { type: 'circulaire', titre: 'Part de chaque planète dans les votes', parts: VOTES } },
]
const ENQUETE = [
  { q: 'Combien de cadets exactement ont voté pour Saturne ?', choix: ['5', '6', '7'], bon: '6', vue: 0, pourquoi: 'Dans le tableau, la valeur exacte est écrite : 6. Sur le diagramme en barres, la barre s\'arrête entre deux graduations ; sur le diagramme circulaire, aucun effectif n\'est écrit.' },
  { q: 'Quelle part des votes Mars a-t-elle obtenue ?', choix: ['Un quart', 'La moitié', 'Les trois quarts'], bon: 'La moitié', vue: 2, pourquoi: 'Sur le diagramme circulaire, la part de Mars couvre exactement un demi-disque : cela se voit sans aucun calcul. Avec le tableau, il faut d\'abord calculer le total (40), puis comparer 20 à 40.' },
  { q: 'Quelle planète arrive en troisième position du vote ?', choix: ['Jupiter', 'Saturne', 'Vénus'], bon: 'Saturne', vue: 1, pourquoi: 'Sur le diagramme en barres, il suffit de comparer les hauteurs : le classement saute aux yeux, sans lire un seul nombre.' },
]

export function Representations({ onFait }: Props) {
  const [etape, setEtape] = useState(0)
  const [vue, setVue] = useState<number | null>(null)
  const [rate, setRate] = useState<string | null>(null)
  const [bilan, setBilan] = useState<string | null>(null)
  const e = ENQUETE[etape]
  function repondre(c: string) {
    if (vue === null || bilan) return
    if (c !== e.bon) { sons.faux(); setRate(c); return }
    sons.juste(); setRate(null)
    setBilan(`${vue === e.vue ? 'Bien choisi. ' : `Tu as trouvé avec « ${VUES[vue].nom.toLowerCase()} ». Affiche aussi « ${VUES[e.vue].nom.toLowerCase()} » pour comparer. `}${e.pourquoi}`)
    if (etape === ENQUETE.length - 1) onFait()
  }
  return (
    <div>
      <p className="discret">Question {etape + 1} sur {ENQUETE.length}</p>
      <p className="consigne">{e.q}</p>
      <div className="statistiques-vues">
        {VUES.map((v, i) => <button key={v.nom} className={`bouton secondaire ${vue === i ? 'actif' : ''}`} onClick={() => { setVue(i); sons.clic() }}>{v.nom}</button>)}
      </div>
      {vue === null ? <p className="discret">Choisis une représentation pour voir les résultats du vote. Tu peux en changer autant de fois que tu veux.</p> : <FigureVue figure={VUES[vue].figure} />}
      <div className="choix">
        {e.choix.map((c) => <button key={c} className={`choix-btn ${bilan && c === e.bon ? 'bon' : ''} ${rate === c ? 'mauvais' : ''}`} disabled={vue === null || !!bilan} onClick={() => repondre(c)}>{c}</button>)}
      </div>
      {rate && !bilan && <p className="indice">Ce n'est pas cela. Essaie une autre représentation : la réponse y est peut-être plus facile à voir.</p>}
      {bilan && (
        <div className="retour">
          <p>{bilan}</p>
          {etape < ENQUETE.length - 1
            ? <button className="bouton" onClick={() => { setEtape(etape + 1); setBilan(null); setRate(null) }}>Question suivante</button>
            : <p className="defi">Les mêmes données, trois images : le tableau donne les valeurs exactes, le diagramme en barres permet de comparer, le diagramme circulaire montre les parts du total.</p>}
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 3 : la balance des moyennes (niveler des colonnes de cubes) ─────────────

const MANCHES = [
  { depart: [7, 3, 5, 1], prevoir: false },
  { depart: [2, 9, 4, 5, 5], prevoir: true },
  { depart: [8, 0, 6, 10], prevoir: true },
]

export function Balance({ onFait }: Props) {
  const [k, setK] = useState(0)
  const [cols, setCols] = useState(MANCHES[0].depart)
  const [main, setMain] = useState(false)
  const [prevision, setPrevision] = useState('')
  const [lance, setLance] = useState(false)
  const m = MANCHES[k]
  const n = m.depart.length, total = m.depart.reduce((s, x) => s + x, 0), moy = total / n
  const nivele = !main && cols.every((c) => c === moy)
  const peutJouer = !m.prevoir || lance
  function toucher(i: number) {
    if (nivele || !peutJouer) return
    if (!main) {
      if (cols[i] === 0) return
      sons.clic(); setCols(cols.map((c, j) => (j === i ? c - 1 : c))); setMain(true)
      return
    }
    const suite = cols.map((c, j) => (j === i ? c + 1 : c))
    setCols(suite); setMain(false)
    if (suite.every((c) => c === moy)) { sons.juste(); if (k === MANCHES.length - 1) onFait() } else sons.clic()
  }
  function suivante() { setK(k + 1); setCols(MANCHES[k + 1].depart); setPrevision(''); setLance(false) }
  const L = n * 64 + 20
  return (
    <div className="statistiques-balance">
      <p className="discret">Série {k + 1} sur {MANCHES.length} · {n} matchs · buts marqués : {m.depart.join(' ; ')}</p>
      {m.prevoir && !lance && (
        <div className="retour">
          <p>Avant de toucher aux cubes : à ton avis, combien y aura-t-il de cubes dans chaque colonne quand tout sera nivelé ?</p>
          {k === MANCHES.length - 1 && <p className="discret">Pense au nombre total de cubes et au nombre de colonnes.</p>}
          <div className="saisie">
            <input value={prevision} onChange={(e) => setPrevision(e.target.value)} aria-label="Ta prévision" />
            <button className="bouton" disabled={lire(prevision) === null} onClick={() => setLance(true)}>Vérifier avec les cubes</button>
          </div>
        </div>
      )}
      <svg viewBox={`0 0 ${L} 350`} role="img" aria-label="Colonnes de cubes">
        <line x1="4" x2={L - 4} y1="311" y2="311" className="statistiques-sol" />
        {cols.map((c, i) => (
          <g key={i}>
            {Array.from({ length: c }, (_, z) => <rect key={z} x={27 + i * 64} y={310 - (z + 1) * 30} width="30" height="30" className="statistiques-cube" />)}
            <text x={42 + i * 64} y="338" textAnchor="middle" className="statistiques-compte">{c}</text>
            <rect x={10 + i * 64} y="0" width="64" height="345" className={peutJouer && !nivele ? 'statistiques-colonne' : 'statistiques-colonne fige'} onClick={() => toucher(i)}><title>{`Match ${i + 1}`}</title></rect>
          </g>
        ))}
        {nivele && <line x1="4" x2={L - 4} y1={310 - moy * 30} y2={310 - moy * 30} className="statistiques-niveau" />}
      </svg>
      {peutJouer && !nivele && (
        <div className="pied">
          <span className="discret">{main ? 'Tu tiens un cube : clique sur la colonne où le poser.' : 'Clique sur une colonne pour prendre son cube du haut.'}</span>
          <button className="lien" onClick={() => { setCols(m.depart); setMain(false) }}>Remettre les cubes au départ</button>
        </div>
      )}
      {nivele && (
        <div className="retour">
          <p className="defi">
            Toutes les colonnes ont {moy} cubes. {m.prevoir && (lire(prevision) === moy ? 'Ta prévision était juste. ' : `Tu avais prévu ${fmt(lire(prevision) ?? 0)} : la balance donne ${moy}. `)}
            Le calcul : {m.depart.join(' + ')} = {total} cubes, partagés entre {n} colonnes, soit {total} ÷ {n} = {moy}. Ce nombre est la moyenne : {moy} buts par match.
          </p>
          {m.depart.includes(0) && <p>La colonne vide a reçu sa part, elle aussi : un match à 0 but compte comme les autres.</p>}
          {k < MANCHES.length - 1
            ? <button className="bouton" onClick={suivante}>Série suivante</button>
            : <p>Tu sais maintenant trouver une moyenne sans déplacer un seul cube : on additionne, puis on partage.</p>}
        </div>
      )}
    </div>
  )
}

export const WIDGETS: Record<string, (p: Props) => ReactElement> = {
  'statistiques-sondage': Sondage,
  'statistiques-representations': Representations,
  'statistiques-balance': Balance,
}
