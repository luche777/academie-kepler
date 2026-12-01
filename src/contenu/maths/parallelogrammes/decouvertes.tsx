// Les manipulations de découverte du chapitre « Parallélogrammes ».
// Chacune prévient la mission quand l'élève est allé au bout (onFait).

import { useState } from 'react'
import type { Manipulation } from '../../types'
import type { ElementGeo, Figure, Pt } from '../../../moteur/types'
import { fmt, lire } from '../../../moteur/nombres'
import { sons } from '../../../moteur/sons'
import { FigureVue } from '../../../ui/figures'
import './styles.css'

type Props = { onFait: () => void }

const r1 = (x: number) => Math.round(x * 10) / 10
const dist = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1])
const vers = (r: number, deg: number): Pt => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)]
const tirets = (a: Pt, b: Pt): ElementGeo => ({ t: 'segment', a, b, couleur: 'gris', tirets: true })

function Curseur({ nom, valeur, min, max, pas, v, set }: { nom: string; valeur: string; min: number; max: number; pas: number; v: number; set: (v: number) => void }) {
  return (
    <label className="parallelogrammes-curseur">
      <span>{nom} : <b>{valeur}</b></span>
      <input type="range" min={min} max={max} step={pas} value={v} onChange={(e) => set(Number(e.target.value))} />
    </label>
  )
}

function Mesures({ lignes }: { lignes: [string, string][] }) {
  return (
    <dl className="parallelogrammes-mesures">
      {lignes.map(([nom, v]) => <div key={nom}><dt>{nom}</dt><dd>{v}</dd></div>)}
    </dl>
  )
}

// ───────────── Mission 1 : le panneau articulé ─────────────

const AFFIRMATIONS = [
  { t: 'Les côtés opposés ont la même longueur.', vrai: true, aide: 'Regarde la ligne des côtés : change-t-elle quand tu bouges le curseur ?' },
  { t: 'Les deux diagonales ont la même longueur.', vrai: false, aide: 'Compare AC et BD quand l\'angle vaut 60°, puis 90°, puis 120°.' },
  { t: 'Le point O est le milieu de la diagonale [AC].', vrai: true, aide: 'Compare OA et OC dans plusieurs positions.' },
  { t: 'Le point O est le milieu de la diagonale [BD].', vrai: true, aide: 'Compare OB et OD dans plusieurs positions.' },
]

export function Articule({ onFait }: Props) {
  const [angle, setAngle] = useState(60)
  const [vus, setVus] = useState<number[]>([60])
  const [avis, setAvis] = useState<(boolean | null)[]>(AFFIRMATIONS.map(() => null))
  const [essai, setEssai] = useState<'juste' | 'faux' | null>(null)
  const A: Pt = [0, 0], B: Pt = [6, 0], D = vers(4, angle), C: Pt = [6 + D[0], D[1]], o: Pt = [C[0] / 2, C[1] / 2]
  const ac = r1(dist(A, C)), bd = r1(dist(B, D))
  const figure: Figure = {
    type: 'geo', vue: [-4.3, -1, 10.3, 5],
    elements: [
      { t: 'polygone', pts: [A, B, C, D], couleur: 'cyan', rempli: true }, tirets(A, C), tirets(B, D),
      { t: 'point', p: A, nom: 'A', cote: 'so' }, { t: 'point', p: B, nom: 'B', cote: 'se' }, { t: 'point', p: C, nom: 'C', cote: 'ne' }, { t: 'point', p: D, nom: 'D', cote: 'no' },
      { t: 'point', p: o, nom: 'O', cote: 's', couleur: 'orange' },
    ],
  }
  function bouger(v: number) { setAngle(v); if (!vus.includes(v)) setVus([...vus, v]) }
  function valider() {
    const juste = AFFIRMATIONS.every((a, i) => avis[i] === a.vrai)
    setEssai(juste ? 'juste' : 'faux')
    if (juste) { sons.juste(); onFait() } else sons.faux()
  }
  const assez = vus.length >= 4
  return (
    <div>
      <FigureVue figure={figure} />
      <Curseur nom="Angle du bras, en A" valeur={`${angle}°`} min={30} max={150} pas={5} v={angle} set={bouger} />
      <Mesures lignes={[
        ['Côtés (en m)', 'AB = 6 · DC = 6 · AD = 4 · BC = 4'],
        ['Diagonales (en m)', `AC = ${fmt(ac)} · BD = ${fmt(bd)}`],
        ['Depuis le centre O (en m)', `OA = ${fmt(ac / 2)} · OC = ${fmt(ac / 2)} · OB = ${fmt(bd / 2)} · OD = ${fmt(bd / 2)}`],
      ]} />
      {!assez && <p className="discret">Déforme le panneau et observe les mesures : essaie au moins quatre positions ({vus.length}/4).</p>}
      {assez && essai !== 'juste' && (
        <div>
          <p className="consigne">Quand le panneau se déforme, qu'est-ce qui reste vrai dans toutes les positions ?</p>
          {AFFIRMATIONS.map((a, i) => (
            <div key={a.t} className="parallelogrammes-avis">
              <span>{a.t}</span>
              <button className={`choix-btn ${avis[i] === true ? 'choisi' : ''}`} onClick={() => { setAvis(avis.map((x, k) => (k === i ? true : x))); setEssai(null); sons.clic() }}>Toujours vrai</button>
              <button className={`choix-btn ${avis[i] === false ? 'choisi' : ''}`} onClick={() => { setAvis(avis.map((x, k) => (k === i ? false : x))); setEssai(null); sons.clic() }}>Pas toujours</button>
              {essai === 'faux' && avis[i] !== a.vrai && <p className="indice">{a.aide}</p>}
            </div>
          ))}
          <button className="bouton" disabled={avis.includes(null)} onClick={valider}>Vérifier mes réponses</button>
        </div>
      )}
      {essai === 'juste' && <p className="parallelogrammes-bilan">Bien vu. Dans tous les parallélogrammes, les côtés opposés ont la même longueur et les diagonales se coupent en leur milieu. Mais les diagonales n'ont la même longueur que dans une seule position : à 90°, quand le panneau est un rectangle.</p>}
    </div>
  )
}

// ───────────── Mission 2 : les deux baguettes ─────────────

const ETAPES_BAGUETTES = [
  'Défi 1 sur 3 : règle les deux premiers curseurs pour que ABCD soit un parallélogramme.',
  'Défi 2 sur 3 : sans toucher aux deux premiers curseurs, change l\'angle. Est-ce encore un parallélogramme ?',
  'Défi 3 sur 3 : laisse O au milieu de [AC], mais déplace-le sur [BD]. Que devient ABCD ?',
]
const BILANS_BAGUETTES = [
  '',
  'Réussi : OA = OC et OB = OD. Les deux baguettes se croisent en leur milieu.',
  'Oui, encore un parallélogramme ! Tant que les baguettes se croisent en leur milieu, l\'angle ne change rien.',
  'Ce n\'est plus un parallélogramme. Une seule diagonale coupée en son milieu ne suffit pas : il faut les deux. Tu sais maintenant reconnaître un parallélogramme grâce à ses diagonales.',
]

export function Baguettes({ onFait }: Props) {
  const [oa, setOa] = useState(2.5)
  const [ob, setOb] = useState(2)
  const [angle, setAngle] = useState(70)
  const [etape, setEtape] = useState(0)
  const [angleReussi, setAngleReussi] = useState(0)
  const e = vers(1, angle)
  const A: Pt = [-oa, 0], C: Pt = [8 - oa, 0], B: Pt = [-ob * e[0], -ob * e[1]], D: Pt = [(6 - ob) * e[0], (6 - ob) * e[1]]
  const par1 = Math.abs(8 * ob - 6 * oa) < 1e-9, par2 = Math.abs(6 * oa + 8 * ob - 48) < 1e-9
  function regler(a: number, b: number, t: number) {
    setOa(a); setOb(b); setAngle(t)
    const para = a === 4 && b === 3
    const suite = etape === 0 && para ? 1 : etape === 1 && para && t !== angleReussi ? 2 : etape === 2 && a === 4 && b !== 3 ? 3 : etape
    if (suite === etape) return
    sons.juste(); setEtape(suite)
    if (suite === 1) setAngleReussi(t)
    if (suite === 3) onFait()
  }
  const figure: Figure = {
    type: 'geo', vue: [-8, -5.2, 8, 5.2], hauteur: 380,
    elements: [
      { t: 'polygone', pts: [A, B, C, D], couleur: par1 && par2 ? 'vert' : 'cyan', rempli: true },
      { t: 'segment', a: A, b: C, couleur: 'orange', epais: true }, { t: 'segment', a: B, b: D, couleur: 'jaune', epais: true },
      { t: 'point', p: A, nom: 'A', cote: 'o' }, { t: 'point', p: B, nom: 'B', cote: 's' }, { t: 'point', p: C, nom: 'C', cote: 'e' }, { t: 'point', p: D, nom: 'D', cote: 'n' },
      { t: 'point', p: [0, 0], nom: 'O', cote: 'se', couleur: 'blanc' },
    ],
  }
  const oui = (v: boolean) => (v ? 'oui' : 'non')
  return (
    <div>
      <FigureVue figure={figure} />
      <Curseur nom="Position de O sur la baguette [AC], longue de 8" valeur={`OA = ${fmt(oa)} et OC = ${fmt(8 - oa)}`} min={1} max={7} pas={0.5} v={oa} set={(v) => regler(v, ob, angle)} />
      <Curseur nom="Position de O sur la baguette [BD], longue de 6" valeur={`OB = ${fmt(ob)} et OD = ${fmt(6 - ob)}`} min={1} max={5} pas={0.5} v={ob} set={(v) => regler(oa, v, angle)} />
      <Curseur nom="Angle entre les deux baguettes" valeur={`${angle}°`} min={40} max={140} pas={10} v={angle} set={(v) => regler(oa, ob, v)} />
      <Mesures lignes={[
        ['Côtés', `AB = ${fmt(r1(dist(A, B)))} · DC = ${fmt(r1(dist(D, C)))} · AD = ${fmt(r1(dist(A, D)))} · BC = ${fmt(r1(dist(B, C)))}`],
        ['Côtés opposés parallèles ?', `(AB) et (DC) : ${oui(par1)} · (AD) et (BC) : ${oui(par2)}`],
      ]} />
      {etape > 0 && <p className="parallelogrammes-bilan">{BILANS_BAGUETTES[etape]}</p>}
      {etape < 3 && <p className="parallelogrammes-defi">{ETAPES_BAGUETTES[etape]}</p>}
    </div>
  )
}

// ───────────── Mission 3 : l'atelier des diagonales ─────────────

const DEFIS_DIAGONALES = [
  { t: 'un rectangle qui n\'est pas un carré', ok: (a: number, b: number, t: number) => a === b && t !== 90, bilan: 'Rectangle obtenu : les quatre angles sont droits. Regarde tes diagonales : elles ont la même longueur.' },
  { t: 'un losange qui n\'est pas un carré', ok: (a: number, b: number, t: number) => a !== b && t === 90, bilan: 'Losange obtenu : les quatre côtés ont la même longueur. Regarde tes diagonales : elles sont perpendiculaires.' },
  { t: 'un carré', ok: (a: number, b: number, t: number) => a === b && t === 90, bilan: 'Carré obtenu : il faut les deux réglages à la fois.' },
]
const REGLES = [
  { debut: 'Un parallélogramme dont les diagonales ont la même longueur est', bon: 'un rectangle' },
  { debut: 'Un parallélogramme dont les diagonales sont perpendiculaires est', bon: 'un losange' },
]

export function AtelierDiagonales({ onFait }: Props) {
  const [a, setA] = useState(4.5)
  const [b, setB] = useState(3)
  const [angle, setAngle] = useState(60)
  const [defi, setDefi] = useState(0)
  const [gagne, setGagne] = useState(false)
  const [regles, setRegles] = useState<(string | null)[]>([null, null])
  const A: Pt = [-a, 0], C: Pt = [a, 0], D = vers(b, angle), B: Pt = [-D[0], -D[1]]
  const angleA = Math.round((Math.acos(((B[0] - A[0]) * (D[0] - A[0]) + (B[1] - A[1]) * (D[1] - A[1])) / (dist(A, B) * dist(A, D))) * 180) / Math.PI)
  const fini = defi >= DEFIS_DIAGONALES.length
  function regler(na: number, nb: number, t: number) {
    setA(na); setB(nb); setAngle(t)
    if (!fini && !gagne && DEFIS_DIAGONALES[defi].ok(na, nb, t)) { sons.juste(); setGagne(true) }
  }
  function choisir(i: number, c: string) {
    const suite = regles.map((x, k) => (k === i ? c : x))
    setRegles(suite)
    if (c === REGLES[i].bon) { sons.juste(); if (suite.every((x, k) => x === REGLES[k].bon)) onFait() } else sons.faux()
  }
  const figure: Figure = {
    type: 'geo', vue: [-7.6, -5.4, 7.6, 5.4], hauteur: 380,
    elements: [
      { t: 'polygone', pts: [A, B, C, D], couleur: gagne ? 'vert' : 'cyan', rempli: true },
      { t: 'segment', a: A, b: C, couleur: 'orange', epais: true }, { t: 'segment', a: B, b: D, couleur: 'jaune', epais: true },
      ...(angle === 90 ? [{ t: 'angle', s: [0, 0], a: C, b: D, droit: true, couleur: 'blanc' } as ElementGeo] : []),
      { t: 'point', p: A, nom: 'A', cote: 'o' }, { t: 'point', p: B, nom: 'B', cote: 's' }, { t: 'point', p: C, nom: 'C', cote: 'e' }, { t: 'point', p: D, nom: 'D', cote: 'n' },
    ],
  }
  return (
    <div>
      <FigureVue figure={figure} />
      <Curseur nom="Diagonale [AC]" valeur={fmt(2 * a)} min={2} max={5} pas={0.5} v={a} set={(v) => regler(v, b, angle)} />
      <Curseur nom="Diagonale [BD]" valeur={fmt(2 * b)} min={2} max={5} pas={0.5} v={b} set={(v) => regler(a, v, angle)} />
      <Curseur nom="Angle entre les diagonales" valeur={`${angle}°`} min={30} max={150} pas={10} v={angle} set={(v) => regler(a, b, v)} />
      <Mesures lignes={[
        ['Côtés', `AB = DC = ${fmt(r1(dist(A, B)))} · AD = BC = ${fmt(r1(dist(A, D)))}`],
        ['Angles', `en A et en C : ${angleA}° · en B et en D : ${180 - angleA}°`],
      ]} />
      {!fini && !gagne && <p className="parallelogrammes-defi">Défi {defi + 1} sur 3 : les diagonales se coupent toujours en leur milieu, donc ABCD est toujours un parallélogramme. Règle-les pour fabriquer {DEFIS_DIAGONALES[defi].t}.</p>}
      {!fini && gagne && (
        <div className="parallelogrammes-bilan">
          <p>{DEFIS_DIAGONALES[defi].bilan}</p>
          <button className="bouton" onClick={() => { setDefi(defi + 1); setGagne(false) }}>{defi + 1 < DEFIS_DIAGONALES.length ? 'Défi suivant' : 'Écrire les règles'}</button>
        </div>
      )}
      {fini && (
        <div>
          <p className="consigne">Complète les deux règles que tu viens de découvrir.</p>
          {REGLES.map((r, i) => (
            <div key={r.debut} className="parallelogrammes-avis">
              <span>{r.debut}…</span>
              {['un rectangle', 'un losange'].map((c) => (
                <button key={c} className={`choix-btn ${regles[i] === c ? (c === r.bon ? 'bon' : 'mauvais') : ''}`} onClick={() => choisir(i, c)}>{c}</button>
              ))}
            </div>
          ))}
          {regles.every((x, k) => x === REGLES[k].bon) && <p className="parallelogrammes-bilan">Et pour un carré, il faut les deux : des diagonales de même longueur et perpendiculaires.</p>}
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 4 : du parallélogramme au rectangle ─────────────

const FORMES = [{ b: 6, h: 4, d: 2 }, { b: 5, h: 3, d: 3 }, { b: 7, h: 2, d: 1 }]

export function Decoupe({ onFait }: Props) {
  const [n, setN] = useState(0)
  const [glisse, setGlisse] = useState(0)
  const [rep, setRep] = useState('')
  const [juste, setJuste] = useState(false)
  const [rate, setRate] = useState(false)
  const { b, h, d } = FORMES[n]
  const dernier = n === FORMES.length - 1
  const x = glisse * b
  const figure: Figure = {
    type: 'geo', vue: [-1, -1, 10, 5], grille: true,
    elements: [
      { t: 'polygone', pts: [[d, 0], [b, 0], [b + d, h], [d, h]], couleur: 'cyan', rempli: true },
      { t: 'polygone', pts: [[x, 0], [x + d, 0], [x + d, h]], couleur: 'orange', rempli: true },
      { t: 'segment', a: [d, 0], b: [d, h], couleur: 'blanc', tirets: true },
    ],
  }
  const pret = dernier || glisse === 1
  function verifier() {
    if (lire(rep) === b * h) { sons.juste(); setJuste(true); if (dernier) onFait() } else { sons.faux(); setRate(true) }
  }
  return (
    <div>
      <FigureVue figure={figure} />
      <Curseur nom="Fais glisser le triangle orange" valeur={glisse === 0 ? 'à gauche' : glisse === 1 ? 'recollé à droite' : 'en route…'} min={0} max={1} pas={0.05} v={glisse} set={(v) => { setGlisse(v); if (v === 1) sons.clic() }} />
      {!pret && <p className="parallelogrammes-defi">Parallélogramme {n + 1} sur 3 : on découpe le triangle orange le long des pointillés. Fais-le glisser tout à droite et regarde ce que devient la figure.</p>}
      {pret && !juste && (
        <div>
          <p className="parallelogrammes-defi">{dernier ? 'Parallélogramme 3 sur 3 : cette fois, prédis son aire avant de découper (tu peux ensuite vérifier avec le curseur).' : 'Le parallélogramme est devenu un rectangle, sans rien ajouter ni enlever.'}</p>
          <div className="saisie">
            <label>{dernier ? 'Aire du parallélogramme' : 'Aire du rectangle'}, en carreaux : <input value={rep} onChange={(e) => { setRep(e.target.value); setRate(false) }} onKeyDown={(e) => { if (e.key === 'Enter') verifier() }} aria-label="Aire en carreaux" /></label>
            <button className="bouton" disabled={lire(rep) === null} onClick={verifier}>Vérifier</button>
          </div>
          {rate && <p className="indice">Pas encore. {dernier ? 'Fais glisser le triangle pour vérifier, puis compte' : 'Compte'} les carreaux d'une rangée et le nombre de rangées.</p>}
        </div>
      )}
      {juste && (
        <div className="parallelogrammes-bilan">
          <p>{b} carreaux de base, {h} carreaux de hauteur : {b} × {h} = {b * h} carreaux. {dernier ? 'Tu as trouvé la règle : aire du parallélogramme = base × hauteur. Le côté penché, lui, ne sert pas.' : 'Le parallélogramme avait donc la même aire que ce rectangle.'}</p>
          {!dernier && <button className="bouton" onClick={() => { setN(n + 1); setGlisse(0); setRep(''); setJuste(false) }}>Parallélogramme suivant</button>}
        </div>
      )}
    </div>
  )
}

export const WIDGETS: Record<string, Manipulation> = {
  'parallelogrammes-articule': Articule,
  'parallelogrammes-baguettes': Baguettes,
  'parallelogrammes-diagonales': AtelierDiagonales,
  'parallelogrammes-decoupe': Decoupe,
}
