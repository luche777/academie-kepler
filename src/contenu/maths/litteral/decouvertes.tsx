// Les manipulations de découverte du chapitre « Calcul littéral et algébrique ».
// Chacune prévient la mission quand l'élève est allé au bout (onFait).

import { useState } from 'react'
import type { Manipulation } from '../../types'
import { alea, choix, fmt, lire, melange } from '../../../moteur/nombres'
import { analyser } from '../../../moteur/algebre'
import { sons } from '../../../moteur/sons'
import './styles.css'

type Props = { onFait: () => void }
type F = (x: number) => number
const POINTS = [2, 3, -1.5, 0.5, 7, 10]
const memes = (f: F, g: F) => POINTS.every((x) => Math.abs(f(x) - g(x)) < 1e-6)

/** Petits boutons pour taper une expression sans chercher les symboles au clavier. */
function Touches({ lettres, ajouter }: { lettres: string[]; ajouter: (t: string) => void }) {
  return <span className="litteral-touches">{lettres.map((t) => <button key={t} type="button" className="touche" onClick={() => ajouter(t)}>{t}</button>)}</span>
}

function Reglage({ v, set, min, max, pas = 1 }: { v: number; set: (v: number) => void; min: number; max: number; pas?: number }) {
  return (
    <span className="litteral-reglage">
      <button className="touche" onClick={() => set(Math.max(min, v - pas))} aria-label="Diminuer">−</button>
      <b>{fmt(v)}</b>
      <button className="touche" onClick={() => set(Math.min(max, v + pas))} aria-label="Augmenter">+</button>
    </span>
  )
}

// ───────────── Mission 1 : la machine à nombres ─────────────

/** Trois machines de plus en plus coriaces : kn, puis kn + b, puis le carré ou kn − b. */
function tirerMachines(): { f: F; formule: string }[] {
  const k1 = alea(3, 6), k2 = alea(2, 5), b2 = alea(1, 9), k3 = alea(2, 4), b3 = alea(1, k3)
  return [
    { f: (n) => k1 * n, formule: `${k1}n` },
    { f: (n) => k2 * n + b2, formule: `${k2}n + ${b2}` },
    choix([{ f: (n: number) => n * n, formule: 'n²' }, { f: (n: number) => n * n + 1, formule: 'n² + 1' }, { f: (n: number) => k3 * (n + b3), formule: `${k3}(n + ${b3})` }]),
  ]
}

export function Machine({ onFait }: Props) {
  const [machines] = useState(tirerMachines)
  const [i, setI] = useState(0)
  const [entree, setEntree] = useState('')
  const [essais, setEssais] = useState<number[]>([])
  const [formule, setFormule] = useState('')
  const [retour, setRetour] = useState<string | null>(null)
  const [rates, setRates] = useState(0)
  const [trouve, setTrouve] = useState(false)
  const m = machines[i]
  const n = lire(entree)
  function envoyer() {
    if (n === null || essais.includes(n)) return
    sons.clic(); setEssais([...essais, n]); setEntree('')
  }
  function tester() {
    const a = analyser(formule, 'n')
    if (!a) { setRetour('Je ne comprends pas cette écriture. Utilise la lettre n, des nombres et les signes + − ×, par exemple : 3n + 2.'); return }
    if (memes(a.f, m.f)) { sons.juste(); setTrouve(true); setRetour(null); if (i + 1 >= machines.length) onFait(); return }
    sons.faux(); setRates(rates + 1)
    const v = [...essais, 1, 2, 3, 5, ...POINTS].find((x) => !(Math.abs(a.f(x) - m.f(x)) <= 1e-6))!
    setRetour(Number.isFinite(a.f(v)) ? `Pour n = ${fmt(v)}, ta formule donne ${fmt(a.f(v))}, mais la machine sort ${fmt(m.f(v))}. Corrige ta formule.` : `Pour n = ${fmt(v)}, ta formule ne donne pas de résultat. Corrige-la.`)
  }
  function suivante() { setI(i + 1); setEssais([]); setFormule(''); setRetour(null); setRates(0); setTrouve(false) }
  return (
    <div className="litteral-machine">
      <p className="discret">Machine {i + 1} sur {machines.length}</p>
      <form className="saisie" onSubmit={(e) => { e.preventDefault(); envoyer() }}>
        <label>Nombre à faire entrer : <input value={entree} onChange={(e) => setEntree(e.target.value)} disabled={trouve} aria-label="Nombre à faire entrer" /></label>
        <button className="bouton secondaire" disabled={n === null || trouve}>Envoyer dans la machine</button>
      </form>
      <table className="litteral-table">
        <thead><tr><th>Nombre entré (n)</th><th>Nombre sorti</th></tr></thead>
        <tbody>
          {essais.length === 0 && <tr><td colSpan={2} className="discret">Fais entrer un nombre : 1, 2, 3, 10…</td></tr>}
          {essais.map((x) => <tr key={x}><td>{fmt(x)}</td><td>{fmt(m.f(x))}</td></tr>)}
        </tbody>
      </table>
      {!trouve && essais.length < 3 && <p className="discret">Encore {3 - essais.length} essai{3 - essais.length > 1 ? 's' : ''} avant de proposer une formule.</p>}
      {!trouve && essais.length >= 3 && (
        <form className="saisie texte" onSubmit={(e) => { e.preventDefault(); if (formule.trim()) tester() }}>
          <label>Ma formule : pour n, la machine sort <input value={formule} onChange={(e) => setFormule(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="Ma formule" /></label>
          <Touches lettres={['n', '²', '+', '−', '×', '(', ')']} ajouter={(t) => setFormule(formule + t)} />
          <button className="bouton" disabled={!formule.trim()}>Tester ma formule</button>
        </form>
      )}
      {retour && <p className="indice">{retour}</p>}
      {!trouve && rates >= 2 && <p className="indice">Fais entrer 0, 1, 2 et 3 à la suite. De combien la sortie augmente-t-elle à chaque fois ? Et que sort la machine pour 0 ?</p>}
      {trouve && (
        <div className="retour">
          <p>Règle percée : pour n'importe quel nombre n, cette machine sort <b>{m.formule}</b>. Une seule formule décrit tous les calculs de la machine.</p>
          {i + 1 < machines.length ? <button className="bouton" onClick={suivante}>Machine suivante</button> : <p className="defi">Les trois machines sont percées. Une lettre suffit pour parler de tous les nombres à la fois.</p>}
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 2 : le testeur d'égalités ─────────────

const EGALITES: { g: string; d: string; fg: F; fd: F; rep: 'une' | 'toutes' | 'aucune'; bilan: string }[] = [
  { g: '2x + 1', d: '7', fg: (x) => 2 * x + 1, fd: () => 7, rep: 'une', bilan: 'Entre 0 et 10, cette égalité n\'est vraie que pour x = 3. Pour tous les autres nombres testés, elle est fausse.' },
  { g: '3x + 2', d: '5x', fg: (x) => 3 * x + 2, fd: (x) => 5 * x, rep: 'une', bilan: '3x + 2 = 5x n\'est vraie que pour x = 1. On n\'a donc pas le droit de remplacer 3x + 2 par 5x dans un calcul.' },
  { g: '2(x + 3)', d: '2x + 6', fg: (x) => 2 * (x + 3), fd: (x) => 2 * x + 6, rep: 'toutes', bilan: 'Les deux membres sont égaux pour toutes les valeurs testées : ces deux expressions semblent toujours égales. Tu sauras bientôt pourquoi.' },
  { g: 'x + 1', d: 'x', fg: (x) => x + 1, fd: (x) => x, rep: 'aucune', bilan: 'Ajouter 1 à un nombre le change toujours : cette égalité n\'est vraie pour aucun nombre.' },
]
const AVIS = [['une', 'pour une seule valeur'], ['toutes', 'pour toutes les valeurs'], ['aucune', 'pour aucune valeur']] as const

export function Egalites({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [x, setX] = useState(5)
  const [testes, setTestes] = useState<number[]>([5])
  const [avis, setAvis] = useState<string | null>(null)
  const e = EGALITES[i]
  const juste = avis === e.rep
  const vg = e.fg(x), vd = e.fd(x)
  function changer(v: number) { sons.clic(); setX(v); if (!testes.includes(v)) setTestes([...testes, v]) }
  function repondre(a: string) {
    setAvis(a)
    if (a === e.rep) { sons.juste(); if (i + 1 >= EGALITES.length) onFait() } else sons.faux()
  }
  return (
    <div className="litteral-egalite">
      <p className="discret">Égalité {i + 1} sur {EGALITES.length}</p>
      <p className="calcul">{e.g} = {e.d}</p>
      <p className="litteral-ligne">Je teste avec x = <Reglage v={x} set={changer} min={0} max={10} /></p>
      <div className="mesures">
        <div><span>Membre de gauche : {e.g}</span><b>{fmt(vg)}</b></div>
        <div><span>Membre de droite : {e.d}</span><b>{fmt(vd)}</b></div>
      </div>
      <p className={vg === vd ? 'defi' : 'indice'}>{vg === vd ? `${fmt(vg)} = ${fmt(vd)} : l'égalité est vraie pour x = ${x}.` : `${fmt(vg)} ≠ ${fmt(vd)} : l'égalité est fausse pour x = ${x}.`}</p>
      <div className="litteral-essais" aria-label="Valeurs déjà testées">
        {Array.from({ length: 11 }, (_, v) => <button key={v} className={`litteral-case ${testes.includes(v) ? (e.fg(v) === e.fd(v) ? 'vraie' : 'fausse') : ''} ${v === x ? 'ici' : ''}`} onClick={() => changer(v)}>{v}</button>)}
      </div>
      {testes.length < 6 ? <p className="discret">Teste au moins six valeurs de x (encore {6 - testes.length}). Une case verte : égalité vraie. Une case rouge : égalité fausse.</p> : !juste && (
        <>
          <p className="consigne">Pour x entre 0 et 10, cette égalité est vraie…</p>
          <div className="choix">{AVIS.map(([cle, txt]) => <button key={cle} className={`choix-btn ${avis === cle ? 'mauvais' : ''}`} onClick={() => repondre(cle)}>{txt}</button>)}</div>
          {avis && <p className="indice">Pas tout à fait. Teste toutes les valeurs de 0 à 10, puis compte les cases vertes.</p>}
        </>
      )}
      {juste && (
        <div className="retour">
          <p>{e.bilan}</p>
          {i + 1 < EGALITES.length ? <button className="bouton" onClick={() => { setI(i + 1); setX(5); setTestes([5]); setAvis(null) }}>Égalité suivante</button> : <p className="defi">Une égalité avec une lettre peut être vraie pour une valeur, pour toutes, ou pour aucune. Pour le savoir, on teste : on remplace, on calcule, on compare.</p>}
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 3 : le rectangle coupé en deux ─────────────

const RECTANGLES = [{ k: 3, b: 2, mode: 'dev' }, { k: 2, b: 5, mode: 'dev' }, { k: 4, b: 3, mode: 'fact' }] as const

/** Un rectangle de k lignes : dans chaque ligne, une barre de longueur x puis b carrés de côté 1. */
function Tuiles({ k, b, x }: { k: number; b: number; x: number }) {
  const u = 30, gx = 44, gy = 34
  return (
    <svg viewBox={`0 0 ${gx + (6 + b) * u + 16} ${gy + k * u + 12}`} className="litteral-svg" role="img" aria-label={`Rectangle de ${k} lignes : une barre x et ${b} carrés par ligne`}>
      <text x={gx + (x * u) / 2} y="22" textAnchor="middle" className="litteral-cote x">x</text>
      <text x={gx + x * u + (b * u) / 2} y="22" textAnchor="middle" className="litteral-cote un">{b}</text>
      <text x="18" y={gy + (k * u) / 2 + 6} textAnchor="middle" className="litteral-cote">{k}</text>
      {Array.from({ length: k }, (_, r) => (
        <g key={r}>
          <rect x={gx} y={gy + r * u} width={x * u} height={u} className="litteral-barre" />
          <text x={gx + (x * u) / 2} y={gy + r * u + 20} textAnchor="middle" className="litteral-dans">x</text>
          {Array.from({ length: b }, (_, c) => <rect key={c} x={gx + x * u + c * u} y={gy + r * u} width={u} height={u} className="litteral-unite" />)}
        </g>
      ))}
    </svg>
  )
}

export function Rectangle({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [x, setX] = useState(3)
  const [r1, setR1] = useState('')
  const [r2, setR2] = useState('')
  const [etat, setEtat] = useState<'saisie' | 'faux' | 'juste'>('saisie')
  const { k, b, mode } = RECTANGLES[i]
  const v1 = lire(r1), v2 = lire(r2)
  const pret = mode === 'dev' ? v1 !== null && v2 !== null : v2 !== null
  function verifier() {
    const ok = mode === 'dev' ? v1 === k && v2 === k * b : v2 === b
    if (ok) { sons.juste(); setEtat('juste'); if (i + 1 >= RECTANGLES.length) onFait() } else { sons.faux(); setEtat('faux') }
  }
  const total = k * (x + b)
  return (
    <div className="litteral-rectangle">
      <p className="discret">Rectangle {i + 1} sur {RECTANGLES.length}</p>
      <Tuiles k={k} b={b} x={x} />
      <p className="litteral-ligne">Longueur de la barre : x = <Reglage v={x} set={(v) => { sons.clic(); setX(v) }} min={1} max={6} pas={0.5} /></p>
      {mode === 'dev' ? (
        <>
          <p>D'un seul coup : le grand rectangle a {k} lignes de longueur x + {b}. Son aire est <b>{k}(x + {b})</b>.</p>
          <p>Morceau par morceau : compte les barres x, puis les petits carrés.</p>
          <form className="saisie" onSubmit={(e) => { e.preventDefault(); if (pret) verifier() }}>
            <label>{k}(x + {b}) = <input value={r1} onChange={(e) => { setR1(e.target.value); setEtat('saisie') }} disabled={etat === 'juste'} aria-label="Nombre de barres x" /> x + <input value={r2} onChange={(e) => { setR2(e.target.value); setEtat('saisie') }} disabled={etat === 'juste'} aria-label="Nombre de petits carrés" /></label>
            <button className="bouton" disabled={!pret || etat === 'juste'}>Vérifier</button>
          </form>
        </>
      ) : (
        <>
          <p>Cette fois, on part des morceaux : {k} barres x et {k * b} petits carrés, rangés en {k} lignes égales. L'aire est <b>{k}x + {k * b}</b>.</p>
          <p>Combien de petits carrés dans chaque ligne ? Écris l'aire comme un produit.</p>
          <form className="saisie" onSubmit={(e) => { e.preventDefault(); if (pret) verifier() }}>
            <label>{k}x + {k * b} = {k}(x + <input value={r2} onChange={(e) => { setR2(e.target.value); setEtat('saisie') }} disabled={etat === 'juste'} aria-label="Nombre de petits carrés par ligne" />)</label>
            <button className="bouton" disabled={!pret || etat === 'juste'}>Vérifier</button>
          </form>
        </>
      )}
      {etat === 'faux' && <p className="indice">{mode === 'dev' ? `Regarde le dessin : combien de barres x y a-t-il en tout ? Et combien de petits carrés (${k} lignes de ${b}) ?` : `Les ${k * b} petits carrés sont partagés en ${k} lignes égales.`}</p>}
      {etat === 'juste' && (
        <div className="retour">
          <p><b>{k}(x + {b}) = {k}x + {k * b}</b>. Fais varier x : pour x = {fmt(x)}, les deux calculs donnent {k} × {fmt(x + b)} = {fmt(total)} et {fmt(k * x)} + {k * b} = {fmt(total)}. L'égalité tient pour toutes les longueurs.</p>
          {i + 1 < RECTANGLES.length ? <button className="bouton" onClick={() => { setI(i + 1); setR1(''); setR2(''); setEtat('saisie') }}>Rectangle suivant</button> : <p className="defi">Le nombre de lignes multiplie chaque morceau : k(a + b) = ka + kb. Dans un sens, on développe ; dans l'autre, on factorise.</p>}
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 4 : barres et carrés ─────────────

/** Chaque expression est une suite de termes : [nombre de barres x, nombre de carrés 1] tour à tour. */
const TRIS = [
  { termes: [{ x: 2 }, { u: 3 }, { x: 1 }, { u: 1 }], nx: 3, nu: 4 },
  { termes: [{ x: 1 }, { u: 2 }, { x: 3 }, { u: 4 }], nx: 4, nu: 6 },
  { termes: [{ u: 4 }, { x: 2 }, { u: 1 }, { x: 2 }], nx: 4, nu: 5 },
] as { termes: { x?: number; u?: number }[]; nx: number; nu: number }[]
const ecrireTerme = (t: { x?: number; u?: number }) => (t.x ? `${t.x === 1 ? '' : t.x}x` : String(t.u))

function Rangee({ termes, x }: { termes: { x?: number; u?: number }[]; x: number }) {
  const u = 22
  let cx = 6
  const formes: { cle: string; x: number; l: number; barre: boolean }[] = []
  termes.forEach((t, k) => {
    for (let j = 0; j < (t.x ?? t.u ?? 0); j++) { const l = t.x ? x * u : u; formes.push({ cle: `${k}-${j}`, x: cx, l, barre: !!t.x }); cx += l + 3 }
    cx += 12
  })
  return (
    <svg viewBox={`0 0 ${Math.max(cx, 560)} 40`} className="litteral-svg" role="img" aria-label="Barres x et carrés 1">
      {formes.map((f) => <rect key={f.cle} x={f.x} y="8" width={f.l} height={u} className={f.barre ? 'litteral-barre' : 'litteral-unite'} />)}
    </svg>
  )
}

export function Tri({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [x, setX] = useState(2)
  const [nx, setNx] = useState(0)
  const [nu, setNu] = useState(0)
  const [etat, setEtat] = useState<'compte' | 'faux' | 'range' | 'fini'>('compte')
  const [leo, setLeo] = useState<'raison' | 'tort' | null>(null)
  const t = TRIS[i]
  const ecrit = t.termes.map(ecrireTerme).join(' + ')
  const reduit = `${t.nx}x + ${t.nu}`
  const dernier = i + 1 >= TRIS.length
  function verifier() {
    if (nx !== t.nx || nu !== t.nu) { sons.faux(); setEtat('faux'); return }
    sons.juste()
    if (i === 0) setEtat('range')
    else { setEtat('fini'); if (dernier) onFait() }
  }
  function juger(a: 'raison' | 'tort') {
    setLeo(a)
    if (a === 'tort') { sons.juste(); setEtat('fini'); if (dernier) onFait() } else sons.faux()
  }
  const range = etat === 'range' || etat === 'fini'
  return (
    <div className="litteral-tri">
      <p className="discret">Expression {i + 1} sur {TRIS.length}</p>
      <p className="calcul">{ecrit}{range ? ` = ${reduit}` : ''}</p>
      <Rangee termes={range ? [{ x: t.nx }, { u: t.nu }] : t.termes} x={x} />
      <p className="litteral-ligne">Longueur d'une barre : x = <Reglage v={x} set={(v) => { sons.clic(); setX(v) }} min={1} max={4} pas={0.5} /></p>
      {!range && (
        <>
          <p className="litteral-ligne">Barres x en tout : <Reglage v={nx} set={(v) => { setNx(v); setEtat('compte') }} min={0} max={12} /> Carrés 1 en tout : <Reglage v={nu} set={(v) => { setNu(v); setEtat('compte') }} min={0} max={12} /></p>
          <button className="bouton" onClick={verifier}>Ranger les tuiles</button>
          {etat === 'faux' && <p className="indice">Recompte : les barres bleues d'un côté, les petits carrés orange de l'autre. Dans l'expression, x tout seul compte pour une barre.</p>}
        </>
      )}
      {range && (
        <div className="retour">
          <p>Tuiles rangées : {t.nx} barres et {t.nu} carrés, soit <b>{reduit}</b>. Pour x = {fmt(x)}, cela vaut {fmt(t.nx * x + t.nu)}.</p>
          {etat === 'range' && (
            <>
              <p className="consigne">Léo veut aller plus loin : « {reduit}, ça fait {t.nx + t.nu}x. » Pour x = {fmt(x)}, {t.nx + t.nu}x vaut {fmt((t.nx + t.nu) * x)}. Fais varier x, puis décide.</p>
              <div className="choix deux">
                <button className={`choix-btn ${leo === 'raison' ? 'mauvais' : ''}`} onClick={() => juger('raison')}>Léo a raison</button>
                <button className="choix-btn" onClick={() => juger('tort')}>Léo a tort</button>
              </div>
              {leo === 'raison' && <p className="indice">Change la longueur x et compare les deux valeurs : sont-elles toujours égales ?</p>}
            </>
          )}
          {etat === 'fini' && (
            <>
              {i === 0 && <p>Léo a tort : {reduit} et {t.nx + t.nu}x ne sont égales que pour x = 1. Une barre x et un carré 1 ne sont pas des tuiles semblables : on ne peut pas les compter ensemble.</p>}
              {dernier ? <p className="defi">Réduire, c'est regrouper les termes en x entre eux et les nombres entre eux. Et on s'arrête là.</p> : <button className="bouton" onClick={() => { setI(i + 1); setNx(0); setNu(0); setLeo(null); setEtat('compte') }}>Expression suivante</button>}
            </>
          )}
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 5 : le laboratoire des essais ─────────────

interface Tour {
  titre: string
  colonnes: string[]
  ligne: (n: number) => number[]
  f: F
  propositions: { txt: string; contre?: number; pourquoi?: string }[]
  expression: string
  preuve: string
}
const TOURS: Tour[] = [
  {
    titre: 'Pense à un nombre n. Ajoute 4. Multiplie par 2. Retire 8.',
    colonnes: ['n', 'n + 4', '× 2', '− 8'], ligne: (n) => [n, n + 4, 2 * (n + 4), 2 * (n + 4) - 8], f: (n) => 2 * n,
    propositions: [
      { txt: 'Le résultat est toujours le nombre de départ plus 4.', contre: 1, pourquoi: 'Pour 1, le résultat est 2, et non 1 + 4 = 5.' },
      { txt: 'Le résultat est toujours le double du nombre de départ.' },
      { txt: 'Le résultat est toujours un multiple de 4.', contre: 3, pourquoi: 'Pour 3, le résultat est 6, qui n\'est pas un multiple de 4.' },
    ],
    expression: '2(n + 4) − 8', preuve: '2(n + 4) − 8 = 2n + 8 − 8 = 2n. Le résultat est le double de n, quel que soit n : la conjecture est démontrée.',
  },
  {
    titre: 'Choisis un entier n. Ajoute-lui les deux entiers qui le suivent.',
    colonnes: ['n', 'n + 1', 'n + 2', 'somme'], ligne: (n) => [n, n + 1, n + 2, 3 * n + 3], f: (n) => 3 * n + 3,
    propositions: [
      { txt: 'La somme est toujours un nombre pair.', contre: 2, pourquoi: 'Pour 2, la somme est 2 + 3 + 4 = 9, un nombre impair.' },
      { txt: 'La somme est toujours le triple du premier entier.', contre: 1, pourquoi: 'Pour 1, la somme est 1 + 2 + 3 = 6, et non 3 × 1 = 3.' },
      { txt: 'La somme est toujours un multiple de 3.' },
    ],
    expression: 'n + (n + 1) + (n + 2)', preuve: 'n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1). La somme est 3 fois un entier : c\'est un multiple de 3, quel que soit n. La conjecture est démontrée.',
  },
]

export function Labo({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [entree, setEntree] = useState('')
  const [essais, setEssais] = useState<number[]>([])
  const [conj, setConj] = useState<number | null>(null)
  const [formule, setFormule] = useState('')
  const [retour, setRetour] = useState<string | null>(null)
  const [prouve, setProuve] = useState(false)
  const t = TOURS[i]
  const n = lire(entree)
  const bonne = t.propositions.findIndex((p) => p.contre === undefined)
  const conjOk = conj === bonne
  const ajouter = (ns: number[]) => setEssais([...new Set([...essais, ...ns])])
  function choisir(k: number) {
    setConj(k)
    const p = t.propositions[k]
    if (p.contre === undefined) { sons.juste(); setRetour(null) } else { sons.faux(); ajouter([p.contre]); setRetour(`Un essai de plus la contredit. ${p.pourquoi} Un seul contre-exemple suffit : choisis une autre conjecture.`) }
  }
  function tester() {
    const a = analyser(formule, 'n')
    if (!a) { setRetour('Je ne comprends pas cette écriture. Utilise la lettre n, par exemple : 5n + 2.'); return }
    if (!memes(a.f, t.f)) { sons.faux(); setRetour(`Pour n = 2, ton expression donne ${fmt(a.f(2))}, alors que le résultat est ${fmt(t.f(2))}. Développe, puis regroupe les n et les nombres.`); return }
    if (!(a.reduite && !a.parentheses) && !(a.nature === 'produit' && a.parentheses)) { setRetour('C\'est bien la même expression, mais elle n\'est pas encore réduite. Regroupe les n entre eux et les nombres entre eux.'); return }
    sons.juste(); setRetour(null); setProuve(true)
    if (i + 1 >= TOURS.length) onFait()
  }
  return (
    <div className="litteral-labo">
      <p className="discret">Enquête {i + 1} sur {TOURS.length}</p>
      <p className="consigne">{t.titre}</p>
      <form className="saisie" onSubmit={(e) => { e.preventDefault(); if (n !== null && Number.isInteger(n)) { sons.clic(); ajouter([n]); setEntree('') } }}>
        <label>Un entier à essayer : <input value={entree} onChange={(e) => setEntree(e.target.value)} aria-label="Un entier à essayer" /></label>
        <button className="bouton secondaire" disabled={n === null || !Number.isInteger(n)}>Ajouter une ligne</button>
        <button type="button" className="lien" onClick={() => { sons.clic(); ajouter(melange(Array.from({ length: 30 }, (_, k) => k + 1)).slice(0, 5)) }}>Cinq essais au hasard</button>
      </form>
      <table className="litteral-table">
        <thead><tr>{t.colonnes.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>
          {essais.length === 0 && <tr><td colSpan={t.colonnes.length} className="discret">Aucun essai pour l'instant.</td></tr>}
          {[...essais].sort((u, v) => u - v).map((x) => <tr key={x}>{t.ligne(x).map((v, k) => <td key={k} className={k === t.colonnes.length - 1 ? 'fin' : ''}>{fmt(v)}</td>)}</tr>)}
        </tbody>
      </table>
      {essais.length < 4 ? <p className="discret">Fais au moins quatre essais (encore {4 - essais.length}), puis observe la dernière colonne.</p> : !conjOk && (
        <>
          <p className="consigne">Quelle conjecture tes essais permettent-ils de formuler ?</p>
          <div className="choix">{t.propositions.map((p, k) => <button key={p.txt} className={`choix-btn litteral-petit ${conj === k ? 'mauvais' : ''}`} onClick={() => choisir(k)}>{p.txt}</button>)}</div>
        </>
      )}
      {conjOk && !prouve && (
        <>
          <p className="defi">Bonne conjecture : tous tes essais vont dans ce sens. Mais des essais ne prouvent rien pour les nombres que tu n'as pas testés. Passe à la lettre n.</p>
          <form className="saisie texte" onSubmit={(e) => { e.preventDefault(); if (formule.trim()) tester() }}>
            <label>Réduis : {t.expression} = <input value={formule} onChange={(e) => setFormule(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="Expression réduite" /></label>
            <Touches lettres={['n', '+', '−', '(', ')']} ajouter={(c) => setFormule(formule + c)} />
            <button className="bouton" disabled={!formule.trim()}>Valider ma preuve</button>
          </form>
        </>
      )}
      {retour && <p className="indice">{retour}</p>}
      {prouve && (
        <div className="retour">
          <p>{t.preuve}</p>
          {i + 1 < TOURS.length ? <button className="bouton" onClick={() => { setI(i + 1); setEssais([]); setConj(null); setFormule(''); setRetour(null); setProuve(false) }}>Enquête suivante</button> : <p className="defi">Des essais pour conjecturer, une lettre pour prouver, un contre-exemple pour réfuter : c'est la méthode des mathématiciens.</p>}
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 6 : la balance ─────────────

const PESEES = [{ boites: 1, masse: 3, droite: 8 }, { boites: 3, masse: 0, droite: 12 }, { boites: 1, masse: 5, droite: 12 }, { boites: 4, masse: 0, droite: 10 }]

function DessinBalance({ boites, masse, droite, penche }: { boites: number; masse: number; droite: number; penche: number }) {
  return (
    <svg viewBox="0 0 520 200" className="litteral-svg" role="img" aria-label="Balance à deux plateaux">
      <polygon points="240,192 280,192 260,140" className="litteral-pied" />
      <g transform={`rotate(${penche} 260 138)`}>
        <line x1="30" y1="138" x2="490" y2="138" className="litteral-fleau" />
        {Array.from({ length: boites }, (_, j) => (
          <g key={j}>
            <rect x={40 + j * 48} y="94" width="44" height="44" rx="5" className="litteral-barre" />
            <text x={62 + j * 48} y="123" textAnchor="middle" className="litteral-dans">x</text>
          </g>
        ))}
        {masse > 0 && (
          <g>
            <rect x={48 + boites * 48} y="102" width="84" height="36" rx="5" className="litteral-unite" />
            <text x={90 + boites * 48} y="126" textAnchor="middle" className="litteral-dans">{fmt(masse)} kg</text>
          </g>
        )}
        <rect x="350" y="94" width="100" height="44" rx="5" className="litteral-unite" />
        <text x="400" y="123" textAnchor="middle" className="litteral-dans">{fmt(droite)} kg</text>
      </g>
    </svg>
  )
}

export function Balance({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [etat, setEtat] = useState(PESEES[0])
  const [msg, setMsg] = useState<string | null>(null)
  const [bancale, setBancale] = useState(false)
  const depart = PESEES[i]
  const resolu = etat.boites === 1 && etat.masse === 0
  const masse = etat.masse - (bancale ? 1 : 0)
  const equation = `${etat.boites > 1 ? etat.boites : ''}x${masse > 0 ? ` + ${fmt(masse)}` : ''} ${bancale ? '≠' : '='} ${fmt(etat.droite)}`
  function passer(suite: typeof etat) {
    setMsg(null); setEtat(suite)
    if (suite.boites === 1 && suite.masse === 0) { sons.juste(); if (i + 1 >= PESEES.length) onFait() } else sons.clic()
  }
  const refuser = (message: string) => { sons.faux(); setMsg(message) }
  const retirerDesDeux = () => (etat.masse > 0 ? passer({ ...etat, masse: etat.masse - 1, droite: etat.droite - 1 }) : refuser('Il n\'y a pas de masse de 1 kg à gauche : impossible d\'en retirer une de chaque côté.'))
  const retirerAGauche = () => {
    if (etat.masse === 0) return refuser('Il n\'y a pas de masse de 1 kg à retirer à gauche.')
    sons.faux(); setBancale(true)
    setMsg('La balance penche : l\'équilibre est rompu, l\'égalité n\'est plus vraie. Pour garder une égalité, il faut faire la même chose des deux côtés.')
  }
  const partager = () => (etat.masse > 0 ? refuser('Tant que des masses accompagnent la boîte, le partage ne l\'isole pas. Commence par les retirer… des deux côtés.') : passer({ boites: 1, masse: 0, droite: etat.droite / etat.boites }))
  return (
    <div className="litteral-balance">
      <p className="discret">Pesée {i + 1} sur {PESEES.length} · {depart.boites > 1 ? 'toutes les boîtes ont la même masse x' : 'la boîte a une masse x'}</p>
      <DessinBalance boites={etat.boites} masse={masse} droite={etat.droite} penche={bancale ? 5 : 0} />
      <p className="calcul">{equation}</p>
      {bancale && <div className="litteral-actions"><button className="bouton" onClick={() => { sons.clic(); setBancale(false); setMsg(null) }}>Remettre la masse de 1 kg</button></div>}
      {!resolu && !bancale && (
        <div className="litteral-actions">
          <button className="bouton secondaire" onClick={retirerDesDeux}>Retirer 1 kg de chaque côté</button>
          <button className="bouton secondaire" onClick={retirerAGauche}>Retirer 1 kg à gauche seulement</button>
          {depart.boites > 1 && <button className="bouton secondaire" onClick={partager}>Partager chaque côté en {depart.boites} parts égales et en garder une</button>}
        </div>
      )}
      {msg && <p className="indice">{msg}</p>}
      {resolu && (
        <div className="retour">
          <p>{depart.boites > 1
            ? `Une boîte pèse ${fmt(etat.droite)} kg. Tu as partagé chaque côté en ${depart.boites} : ${depart.boites}x = ${depart.droite} donne x = ${depart.droite} ÷ ${depart.boites} = ${fmt(etat.droite)}.`
            : `La boîte pèse ${fmt(etat.droite)} kg. Tu as retiré ${depart.masse} kg de chaque côté : x + ${depart.masse} = ${depart.droite} donne x = ${depart.droite} − ${depart.masse} = ${fmt(etat.droite)}.`}</p>
          {i + 1 < PESEES.length ? <button className="bouton" onClick={() => { setI(i + 1); setEtat(PESEES[i + 1]); setMsg(null) }}>Pesée suivante</button> : <p className="defi">Pour isoler x, on défait l'opération : on soustrait ce qui était ajouté, on divise par ce qui multipliait. Et toujours la même chose des deux côtés.</p>}
        </div>
      )}
    </div>
  )
}

export const WIDGETS: Record<string, Manipulation> = {
  'litteral-machine': Machine, 'litteral-egalite': Egalites, 'litteral-tuiles': Rectangle, 'litteral-tri': Tri, 'litteral-labo': Labo, 'litteral-balance': Balance,
}
