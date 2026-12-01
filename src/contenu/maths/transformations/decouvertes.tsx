// Les manipulations de découverte du chapitre « Transformations ».
// Chacune prévient la mission quand l'élève est allé au bout (onFait). Aucun minuteur : tout avance au geste de l'élève.

import { useState } from 'react'
import type { Cote, ElementGeo, Pt } from '../../../moteur/types'
import type { Manipulation } from '../../types'
import { alea, arrondi, fmt, pile } from '../../../moteur/nombres'
import { sons } from '../../../moteur/sons'
import { FigureVue } from '../../../ui/figures'
import { FORMES_CONNUES, LETTRES, type Motif } from './exercices'
import './styles.css'

type Props = { onFait: () => void }

const meme = (p: Pt, q: Pt) => Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9
const distance = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1])
/** Le point p après une rotation de « deg » degrés autour de o (180 : le symétrique exact). */
function tourner(p: Pt, deg: number, o: Pt): Pt {
  if (deg === 180) return [2 * o[0] - p[0], 2 * o[1] - p[1]]
  const t = (deg * Math.PI) / 180, dx = p[0] - o[0], dy = p[1] - o[1]
  return [arrondi(o[0] + dx * Math.cos(t) - dy * Math.sin(t), 3), arrondi(o[1] + dx * Math.sin(t) + dy * Math.cos(t), 3)]
}
/** Où écrire le nom d'un sommet : à l'opposé du centre de la figure. */
function cote(p: Pt, pts: Pt[]): Cote {
  const gx = pts.reduce((s, q) => s + q[0], 0) / pts.length, gy = pts.reduce((s, q) => s + q[1], 0) / pts.length
  const v = p[1] - gy > 0.3 ? 'n' : p[1] - gy < -0.3 ? 's' : '', h = p[0] - gx > 0.3 ? 'e' : p[0] - gx < -0.3 ? 'o' : ''
  return ((v + h) || 'ne') as Cote
}

function Curseur({ angle, regler }: { angle: number; regler: (a: number) => void }) {
  return (
    <div className="transformations-curseur">
      <input type="range" min="0" max="180" step="5" value={angle} aria-label="Angle de rotation" onChange={(e) => regler(Number(e.target.value))} />
      <b>{angle}°</b>
      <button className="bouton secondaire" disabled={angle >= 180} onClick={() => regler(Math.min(180, angle + 30))}>Tourner de 30°</button>
    </div>
  )
}

// ───────────── Mission 1 : le demi-tour de la station, puis « à toi de prévoir » ─────────────

const O: Pt = [6, 4]
const STATION: Pt[] = [[9, 5], [7, 7], [7, 4]]
const NOMS = ['A', 'B', 'C']
const pointO: ElementGeo = { t: 'point', p: O, nom: 'O', cote: 's', couleur: 'jaune', croix: true }

function nouveauPoint(n: number): Pt {
  const s = () => (pile() ? 1 : -1)
  if (n === 0) return [6 + s() * alea(2, 4), 4]
  if (n === 1) return [6, 4 + s() * alea(1, 3)]
  return [6 + s() * alea(1, 4), 4 + s() * alea(1, 3)]
}

export function DemiTour({ onFait }: Props) {
  const [angle, setAngle] = useState(0)
  const [phase, setPhase] = useState<'observer' | 'prevoir'>('observer')
  const [m, setM] = useState<Pt>(() => nouveauPoint(0))
  const [essai, setEssai] = useState<Pt | null>(null)
  const [valide, setValide] = useState(false)
  const [reussis, setReussis] = useState(0)

  if (phase === 'observer') {
    const copie = STATION.map((p) => tourner(p, angle, O))
    const fini = angle === 180
    const elements: ElementGeo[] = [
      { t: 'cercle', c: O, r: distance(O, STATION[0]), couleur: 'gris', tirets: true },
      { t: 'cercle', c: O, r: distance(O, STATION[2]), couleur: 'gris', tirets: true },
      { t: 'polygone', pts: STATION, couleur: 'cyan', rempli: true },
      ...STATION.map((p, i): ElementGeo => ({ t: 'point', p, nom: NOMS[i], cote: cote(p, STATION), couleur: 'cyan' })),
      ...(angle > 0 ? [{ t: 'polygone', pts: copie, couleur: 'orange', rempli: true } as ElementGeo] : []),
      ...(fini
        ? STATION.flatMap((p, i): ElementGeo[] => [
            { t: 'segment', a: p, b: O, couleur: 'gris', tirets: true, codage: (i + 1) as 1 | 2 | 3 },
            { t: 'segment', a: O, b: copie[i], couleur: 'gris', tirets: true, codage: (i + 1) as 1 | 2 | 3 },
            { t: 'point', p: copie[i], nom: `${NOMS[i]}′`, cote: cote(copie[i], copie), couleur: 'orange' },
          ])
        : []),
      pointO,
    ]
    return (
      <div>
        <FigureVue figure={{ type: 'geo', vue: [0, 0, 12, 8], grille: true, elements }} />
        <Curseur angle={angle} regler={(a) => { setAngle(a); a === 180 ? sons.juste() : sons.clic() }} />
        {!fini && <p className="discret">La station bleue est au départ. La copie orange montre où elle se trouve pendant la manœuvre. Chaque sommet reste sur son cercle : il ne s'éloigne ni ne se rapproche de O.</p>}
        {fini && (
          <div className="retour">
            <p><b>Demi-tour terminé.</b> Regarde les pointillés qui relient chaque sommet à son arrivée : ils passent tous par O, et les petits traits montrent que O est exactement au milieu de [AA′], de [BB′] et de [CC′].</p>
            <button className="bouton" onClick={() => setPhase('prevoir')}>À moi de prévoir</button>
          </div>
        )}
      </div>
    )
  }

  const image = tourner(m, 180, O)
  const juste = valide && essai !== null && meme(essai, image)
  const termine = reussis >= 3
  const elements: ElementGeo[] = [
    ...(valide ? [
      { t: 'cercle', c: O, r: distance(O, m), couleur: 'gris', tirets: true } as ElementGeo,
      { t: 'segment', a: m, b: O, couleur: 'vert', tirets: true, codage: 1 } as ElementGeo,
      { t: 'segment', a: O, b: image, couleur: 'vert', tirets: true, codage: 1 } as ElementGeo,
      { t: 'point', p: image, nom: 'M′', cote: cote(image, [O]), couleur: 'vert' } as ElementGeo,
    ] : []),
    { t: 'point', p: m, nom: 'M', cote: cote(m, [O]), couleur: 'cyan' },
    { ...pointO, cote: m[1] === O[1] ? 's' : m[0] === O[0] ? 'e' : (m[0] - O[0]) * (m[1] - O[1]) > 0 ? 'se' : 'ne' } as ElementGeo,
  ]
  function valider() {
    if (!essai) return
    setValide(true)
    if (meme(essai, image)) { sons.juste(); setReussis(reussis + 1); if (reussis + 1 === 3) onFait() } else sons.faux()
  }
  return (
    <div>
      <p className="transformations-compteur">Prévisions réussies : {Math.min(reussis, 3)} sur 3</p>
      <FigureVue
        figure={{ type: 'geo', vue: [0, 0, 12, 8], grille: true, elements }}
        placer={valide ? undefined : (p) => { setEssai(p); sons.clic() }}
        marques={essai && !juste ? [{ p: essai, couleur: 'orange', nom: valide ? 'ton point' : 'ici ?' }] : []}
      />
      {!valide && <p className="defi">Clique à l'endroit où le point M arrivera après un demi-tour autour de O.</p>}
      {!valide && <button className="bouton" disabled={!essai} onClick={valider}>Lancer le demi-tour</button>}
      {valide && (
        <div className="retour">
          <p>{juste
            ? 'Exact ! M′ est juste en face de M, de l\'autre côté de O et à la même distance : O est le milieu de [MM′].'
            : 'Pas tout à fait. Regarde le cercle : pendant le demi-tour, M reste à la même distance de O et arrive juste en face. O est le milieu de [MM′].'}</p>
          {termine && <p><b>Tu as trouvé la règle :</b> le symétrique de M par rapport à O est le point M′ tel que O soit le milieu du segment [MM′].</p>}
          <button className="bouton secondaire" onClick={() => { setM(nouveauPoint(reussis)); setEssai(null); setValide(false) }}>{termine ? 'Encore un point, pour le plaisir' : 'Point suivant'}</button>
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 2 : les mesures d'un triangle et de son symétrique ─────────────

const TRIANGLE: Pt[] = [[5, 4], [9, 4], [6, 6]]
const DEPART: Pt = [8, 6]
/** Où écrire le nom du centre quand il est posé sur A, sur B ou sur C : là où aucun côté ne passe. */
const COTES_SOMMETS: Cote[] = ['no', 'ne', 'e']
const DEFIS: { texte: string; ok: (o: Pt) => boolean; bravo: string }[] = [
  { texte: 'Clique sur le quadrillage pour déplacer le centre O où tu veux, près du triangle bleu.', ok: (o) => !meme(o, DEPART), bravo: 'Le triangle orange a changé de place. Et ses mesures ?' },
  { texte: 'Place maintenant le centre O sur le sommet C.', ok: (o) => meme(o, TRIANGLE[2]), bravo: 'Les deux triangles se touchent par le sommet C : le symétrique du centre, c\'est lui-même.' },
  { texte: 'Place le centre O au milieu du côté [AB].', ok: (o) => meme(o, [7, 4]), bravo: 'A′ est arrivé sur B et B′ sur A : les deux triangles forment un parallélogramme.' },
]
const aire = (t: Pt[]) => Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1])) / 2
const angleEn = (s: Pt, a: Pt, b: Pt) => {
  const d = Math.abs(Math.atan2(a[1] - s[1], a[0] - s[0]) - Math.atan2(b[1] - s[1], b[0] - s[0])) * 180 / Math.PI
  return Math.round(d > 180 ? 360 - d : d)
}
const mesures = (t: Pt[]) => [fmt(arrondi(distance(t[0], t[1]), 1)), fmt(arrondi(distance(t[1], t[2]), 1)), fmt(arrondi(distance(t[0], t[2]), 1)), `${angleEn(t[0], t[1], t[2])}°`, fmt(aire(t))]
const LIGNES = ['Côté [AB] et son symétrique', 'Côté [BC] et son symétrique', 'Côté [AC] et son symétrique', 'Angle de sommet A et son symétrique', 'Aire (en carreaux)']

export function Mesures({ onFait }: Props) {
  const [o, setO] = useState<Pt>(DEPART)
  const [defi, setDefi] = useState(0)
  const [message, setMessage] = useState('')
  const image = TRIANGLE.map((p) => tourner(p, 180, o))
  const fini = defi >= DEFIS.length
  function placer(p: Pt) {
    if (TRIANGLE.some((q) => { const r = tourner(q, 180, p); return r[0] < 0 || r[0] > 14 || r[1] < 0 || r[1] > 10 })) {
      sons.faux(); setMessage('Trop loin : le triangle orange sortirait du quadrillage. Choisis un point plus près du triangle bleu.'); return
    }
    setO(p)
    if (!fini && DEFIS[defi].ok(p)) { sons.juste(); setMessage(DEFIS[defi].bravo); setDefi(defi + 1); if (defi + 1 >= DEFIS.length) onFait() } else { sons.clic(); setMessage('') }
  }
  const sur = TRIANGLE.findIndex((q) => meme(q, o))
  const elements: ElementGeo[] = [
    { t: 'droite', a: TRIANGLE[0], b: TRIANGLE[2], couleur: 'gris', tirets: true },
    { t: 'droite', a: image[0], b: image[2], couleur: 'gris', tirets: true },
    { t: 'polygone', pts: TRIANGLE, couleur: 'cyan', rempli: true },
    { t: 'polygone', pts: image, couleur: 'orange', rempli: true },
    ...TRIANGLE.map((p, i): ElementGeo => ({ t: 'point', p, nom: i === sur ? undefined : NOMS[i], cote: cote(p, TRIANGLE), couleur: 'cyan' })),
    ...image.map((p, i): ElementGeo => ({ t: 'point', p, nom: i === sur ? undefined : `${NOMS[i]}′`, cote: cote(p, image), couleur: 'orange' })),
    // Quand O est posé sur un sommet, ce sommet est son propre symétrique : un seul nom pour les trois points confondus.
    { t: 'point', p: o, nom: sur >= 0 ? `O = ${NOMS[sur]} = ${NOMS[sur]}′` : 'O', cote: sur >= 0 ? COTES_SOMMETS[sur] : 'o', couleur: 'jaune', croix: true },
  ]
  const bleu = mesures(TRIANGLE), orange = mesures(image)
  return (
    <div className="transformations-deux">
      <div>
        <FigureVue figure={{ type: 'geo', vue: [0, 0, 14, 10], grille: true, elements }} placer={placer} />
      </div>
      <div>
        <p className="defi">{fini ? 'Les trois essais sont faits. Tu peux encore déplacer O pour vérifier.' : `Essai ${defi + 1} sur ${DEFIS.length} : ${DEFIS[defi].texte}`}</p>
        <p className="transformations-compteur">Les longueurs sont comptées en côtés de carreau.</p>
        <table className="transformations-tableau">
          <thead><tr><th></th><th className="transformations-bleu">ABC</th><th className="transformations-orange">A′B′C′</th></tr></thead>
          <tbody>{LIGNES.map((l, i) => <tr key={l}><th>{l}</th><td className="transformations-bleu">{bleu[i]}</td><td className="transformations-orange">{orange[i]}</td></tr>)}</tbody>
        </table>
        {message && <p className="indice">{message}</p>}
        {fini && <p className="retour">Où que soit le centre O, le triangle orange a exactement les mêmes longueurs, les mêmes angles et la même aire que le bleu : le demi-tour ne déforme rien. Regarde aussi les pointillés : la droite (A′C′) reste toujours parallèle à la droite (AC).</p>}
      </div>
    </div>
  )
}

// ───────────── Mission 2 : quelles figures ont un centre de symétrie ? ─────────────

const CARTE: Motif = {
  court: 'carte à jouer', le: 'la carte', il: 'elle', centre: true, axes: null,
  traits: [[[0, 0], [2, 0], [2, 3], [0, 3], [0, 0]], [[0.25, 2.75], [0.75, 2.75], [0.5, 2.3], [0.25, 2.75]], [[1.75, 0.25], [1.25, 0.25], [1.5, 0.7], [1.75, 0.25]], [[0.5, 0.7], [1.5, 2.3]]],
}
const motif = (nom: string) => [...LETTRES, ...FORMES_CONNUES].find((x) => x.court === nom)!
const GALERIE: { m: Motif; nom: string; mot: string }[] = [
  { m: motif('N'), nom: 'la lettre N', mot: 'Aucun pliage ne superpose ses deux moitiés, et pourtant elle résiste au demi-tour.' },
  { m: motif('A'), nom: 'la lettre A', mot: 'Elle a un axe de symétrie (on peut la plier en deux), mais pas de centre.' },
  { m: CARTE, nom: 'une carte à jouer', mot: 'C\'est pour cela qu\'on peut la tenir dans les deux sens.' },
  { m: motif('triangle équilatéral'), nom: 'un triangle équilatéral', mot: 'Il a trois axes de symétrie, mais sa pointe se retrouve en bas : pas de centre.' },
  { m: motif('parallélogramme'), nom: 'un parallélogramme', mot: 'Il n\'a aucun axe de symétrie, mais il a un centre : le point où ses diagonales se coupent.' },
  { m: motif('hélice à 3 pales'), nom: 'une hélice à 3 pales', mot: 'Elle semble très régulière, mais il lui faut un tiers de tour, pas un demi-tour, pour retomber sur elle-même.' },
]
const MILIEU: Pt = [1, 1.5]
const traits = (m: Motif, deg: number, style: Partial<Extract<ElementGeo, { t: 'segment' }>>): ElementGeo[] =>
  m.traits.flatMap((t) => t.slice(1).map((p, i): ElementGeo => ({ t: 'segment', a: tourner(t[i], deg, MILIEU), b: tourner(p, deg, MILIEU), ...style })))

export function Centre({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [prevu, setPrevu] = useState<boolean | null>(null)
  const [angle, setAngle] = useState(0)
  const g = GALERIE[i], dernier = i === GALERIE.length - 1, fini = angle === 180
  const elements: ElementGeo[] = [
    ...traits(g.m, 0, { couleur: 'cyan', epais: true }),
    ...(prevu !== null ? traits(g.m, angle, { couleur: 'orange', tirets: true }) : []),
    { t: 'point', p: MILIEU, couleur: 'jaune', croix: true },
  ]
  function regler(a: number) {
    setAngle(a)
    if (a === 180) { sons.juste(); if (dernier) onFait() } else sons.clic()
  }
  return (
    <div>
      <p className="transformations-compteur">Figure {i + 1} sur {GALERIE.length} : {g.nom}</p>
      <FigureVue figure={{ type: 'geo', vue: [-3.5, -0.6, 5.5, 3.6], elements }} />
      {prevu === null && (
        <>
          <p className="consigne">À ton avis, après un demi-tour autour de la croix jaune, cette figure sera-t-elle exactement la même ?</p>
          <div className="choix deux">
            <button className="choix-btn" onClick={() => { setPrevu(true); sons.clic() }}>Oui, exactement la même</button>
            <button className="choix-btn" onClick={() => { setPrevu(false); sons.clic() }}>Non, elle sera différente</button>
          </div>
        </>
      )}
      {prevu !== null && (
        <>
          <p className="discret">Tu as prévu : {prevu ? 'exactement la même' : 'différente'}. Vérifie en faisant tourner la copie en pointillés orange jusqu'à 180°.</p>
          <Curseur angle={angle} regler={regler} />
        </>
      )}
      {fini && (
        <div className="retour">
          <p>{g.m.centre
            ? 'Après un demi-tour, les pointillés orange recouvrent exactement la figure bleue : la croix jaune est un centre de symétrie de cette figure.'
            : 'Après un demi-tour, les pointillés orange ne recouvrent pas la figure bleue : cette figure n\'a pas de centre de symétrie.'} {g.mot}</p>
          <p className="discret">{prevu === g.m.centre ? 'Tu l\'avais prévu.' : 'Ce n\'est pas ce que tu avais prévu : c\'est justement en essayant qu\'on l\'apprend.'}</p>
          {dernier
            ? <p><b>À retenir :</b> une figure a un centre de symétrie quand un demi-tour autour de ce point la laisse exactement la même.</p>
            : <button className="bouton" onClick={() => { setI(i + 1); setPrevu(null); setAngle(0) }}>Figure suivante</button>}
        </div>
      )}
    </div>
  )
}

export const WIDGETS: Record<string, Manipulation> = {
  'transformations-demi-tour': DemiTour,
  'transformations-mesures': Mesures,
  'transformations-centre': Centre,
}
