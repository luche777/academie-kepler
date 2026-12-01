// Les manipulations de découverte du chapitre « La pensée informatique » : ici, l'élève programme.
// Tout ce qui s'exécute passe par l'interpréteur du chapitre (« executer », dans exercices.ts) : le rover, la machine
// à calculer et le traceur font exactement ce que ferait le programme affiché, une instruction à la fois, sur un clic.

import { useState, type ReactElement } from 'react'
import { fmt } from '../../../moteur/nombres'
import { sons } from '../../../moteur/sons'
import type { Pt } from '../../../moteur/types'
import type { Manipulation } from '../../types'
import { ecrire, executer, nommerFigure, substituer, texteInstr, type Expr, type Instr, type Trace } from './exercices'
import './styles.css'

type Props = { onFait: () => void }
const DRAPEAU = 'quand le drapeau vert est cliqué'

// ───────────── Missions 1 et 3 : programmer un rover sur une grille ─────────────

type Commande = 'A' | 'G' | 'D'
const COMMANDES: Record<Commande, { instr: Instr; txt: string }> = {
  A: { instr: { t: 'avancer', n: 1 }, txt: 'avancer de 1 pas' },
  G: { instr: { t: 'gauche', a: 90 }, txt: 'tourner à gauche ↺ de 90 degrés' },
  D: { instr: { t: 'droite', a: 90 }, txt: 'tourner à droite ↻ de 90 degrés' },
}
/** « arret » : le rover doit finir sur la balise (et pas seulement passer dessus). « retour » : il doit finir à son point de départ. */
interface Terrain { depart: Pt; dir: number; balises: Pt[]; rochers: Pt[]; arret?: boolean; retour?: boolean; but: string }
const COLONNES = 7, RANGEES = 5, CASE = 60
const cle = (p: Pt) => `${p[0]};${p[1]}`

/** Exécute les « pas » premières instructions avec l'interpréteur ; le rover s'arrête s'il heurte un rocher ou sort de la zone. */
export function simuler(t: Terrain, suite: Commande[], pas: number) {
  let x = t.depart[0], y = t.depart[1], dir = t.dir, choc = false
  const vues: string[] = []
  for (const c of suite.slice(0, pas)) {
    const e = executer([COMMANDES[c].instr], { x, y, dir })
    if (e.x < 0 || e.x >= COLONNES || e.y < 0 || e.y >= RANGEES || t.rochers.some((r) => r[0] === e.x && r[1] === e.y)) { choc = true; break }
    x = e.x; y = e.y; dir = e.dir
    vues.push(cle([x, y]))
  }
  const fini = choc || pas >= suite.length
  const balisesVues = t.balises.every((b) => vues.includes(cle(b)))
  const fin: Pt | null = t.retour ? t.depart : t.arret ? t.balises[t.balises.length - 1] : null
  const bienArrete = !fin || (x === fin[0] && y === fin[1])
  return { x, y, dir, choc, vues, fini, balisesVues, bienArrete, gagne: fini && !choc && balisesVues && bienArrete }
}

function Rover({ onFait, terrains, boucle }: Props & { terrains: Terrain[]; boucle: boolean }) {
  const [niveau, setNiveau] = useState(0)
  const [prog, setProg] = useState<Commande[]>([])
  const [fois, setFois] = useState(2)
  const [pas, setPas] = useState<number | null>(null)
  const t = terrains[niveau]
  const max = boucle ? 4 : 14
  const suite = boucle ? Array.from({ length: fois }, () => prog).flat() : prog
  const enCours = pas !== null
  const s = simuler(t, suite, pas ?? 0)
  const dernier = enCours && pas! > 0 ? (boucle ? (pas! - 1) % prog.length : pas! - 1) : -1
  const tour = enCours && boucle && pas! > 0 ? Math.floor((pas! - 1) / prog.length) + 1 : 0

  function allerA(n: number) {
    const apres = simuler(t, suite, n)
    setPas(n)
    if (apres.gagne) { sons.juste(); if (niveau === terrains.length - 1) onFait() } else if (apres.fini) sons.faux(); else sons.clic()
  }
  function jusquAuBout() {
    let n = pas! + 1
    while (!simuler(t, suite, n).fini) n++
    allerA(n)
  }
  function terrainSuivant() { setNiveau(niveau + 1); setProg([]); setPas(null); setFois(2) }

  const Y = (y: number) => (RANGEES - 1 - y) * CASE
  return (
    <div className="informatique-atelier">
      <div>
        <svg className="informatique-terrain" viewBox={`0 0 ${COLONNES * CASE} ${RANGEES * CASE}`} role="img" aria-label="Le terrain du rover, vu de dessus">
          {Array.from({ length: COLONNES * RANGEES }, (_, k) => <rect key={k} x={(k % COLONNES) * CASE} y={Math.floor(k / COLONNES) * CASE} width={CASE} height={CASE} className="informatique-case" />)}
          {t.rochers.map((r) => <rect key={cle(r)} x={r[0] * CASE + 7} y={Y(r[1]) + 7} width={CASE - 14} height={CASE - 14} rx="9" className="informatique-rocher" />)}
          {t.retour && <circle cx={t.depart[0] * CASE + CASE / 2} cy={Y(t.depart[1]) + CASE / 2} r="23" className="informatique-base" />}
          {t.balises.map((b) => <circle key={cle(b)} cx={b[0] * CASE + CASE / 2} cy={Y(b[1]) + CASE / 2} r="11" className={`informatique-balise ${s.vues.includes(cle(b)) ? 'vue' : ''}`} />)}
          <g transform={`translate(${s.x * CASE + CASE / 2} ${Y(s.y) + CASE / 2}) rotate(${-s.dir})`}>
            <path d="M 20 0 L -14 -15 L -7 0 L -14 15 Z" className={`informatique-rover ${s.choc ? 'choc' : ''}`} />
          </g>
        </svg>
        <p className="discret">Terrain {niveau + 1} sur {terrains.length} · le rover est la flèche, il avance dans la direction de sa pointe · 1 pas = 1 case</p>
      </div>
      <div>
        <p className="defi">{t.but}</p>
        <div className="informatique-palette">
          {(Object.keys(COMMANDES) as Commande[]).map((c) => (
            <button key={c} className="informatique-bloc mouvement" disabled={enCours || prog.length >= max} onClick={() => { setProg([...prog, c]); sons.clic() }}>+ {COMMANDES[c].txt}</button>
          ))}
        </div>
        <div className="informatique-pile">
          <div className="informatique-bloc evenement">{DRAPEAU}</div>
          <div className={boucle ? 'informatique-bloc controle' : 'informatique-suite'}>
            {boucle && (
              <span>
                répéter <button className="informatique-plus" disabled={enCours || fois <= 1} onClick={() => setFois(fois - 1)} aria-label="Une répétition de moins">−</button>
                <b>{fois}</b>
                <button className="informatique-plus" disabled={enCours || fois >= 8} onClick={() => setFois(fois + 1)} aria-label="Une répétition de plus">+</button> fois
              </span>
            )}
            <div className={boucle ? 'informatique-corps' : 'informatique-suite'}>
              {prog.length === 0 && <span className="informatique-vide">{boucle ? 'Pose ici les blocs à répéter.' : 'Ton programme est vide : clique sur un bloc ci-dessus.'}</span>}
              {prog.map((c, k) => <div key={k} className={`informatique-bloc mouvement ${k === dernier ? 'actif' : ''}`}>{COMMANDES[c].txt}</div>)}
            </div>
          </div>
        </div>
        <p className="discret">{prog.length} bloc{prog.length > 1 ? 's' : ''} sur {max} au maximum{boucle && prog.length > 0 ? ` · ${fois} × ${prog.length} = ${suite.length} instructions à exécuter` : ''}</p>
        {!enCours ? (
          <div className="pied">
            <button className="bouton" disabled={prog.length === 0} onClick={() => { setPas(0); sons.clic() }}>Lancer le programme</button>
            <button className="bouton secondaire" disabled={prog.length === 0} onClick={() => setProg(prog.slice(0, -1))}>Retirer le dernier bloc</button>
            <button className="lien" onClick={() => setProg([])}>Tout effacer</button>
          </div>
        ) : (
          <div className="pied">
            <button className="bouton" disabled={s.fini} onClick={() => allerA(pas! + 1)}>Instruction suivante</button>
            <button className="bouton secondaire" disabled={s.fini} onClick={jusquAuBout}>Jusqu'au bout</button>
            {!s.gagne && <button className="lien" onClick={() => setPas(null)}>Modifier mon programme</button>}
          </div>
        )}
        {enCours && !s.fini && <p className="discret">{pas === 0 ? 'Le rover attend. Chaque clic exécute une instruction, dans l\'ordre.' : `Instruction ${pas} sur ${suite.length} exécutée${tour ? ` (tour ${tour} de la boucle)` : ''}.`}</p>}
        {s.choc && <p className="indice">Choc ! Le rover a exécuté ton programme à la lettre et il est bloqué par un obstacle ou par le bord du terrain. Un robot ne devine pas ce que tu voulais : modifie ton programme.</p>}
        {enCours && s.fini && !s.choc && !s.gagne && <p className="indice">Programme terminé, mais {!s.balisesVues ? 'il reste une balise à atteindre' : t.retour ? 'le rover n\'est pas revenu à son point de départ' : 'le rover ne s\'est pas arrêté sur la balise : il l\'a dépassée'}. Le rover a fait exactement ce qui est écrit : cherche l'instruction à changer.</p>}
        {s.gagne && (
          <div className="retour">
            <p>
              Réussi : {suite.length} instructions exécutées dans l'ordre, sans une seule initiative du rover.
              {boucle && ` Ta boucle ne contient que ${prog.length} bloc${prog.length > 1 ? 's' : ''} : sans elle, il aurait fallu en empiler ${suite.length}.`}
            </p>
            {niveau < terrains.length - 1 ? <button className="bouton" onClick={terrainSuivant}>Terrain suivant</button> : <p className="defi">{boucle ? 'Une boucle remplace une longue suite d\'instructions par quelques blocs répétés.' : 'Un programme est une suite d\'instructions exécutées dans l\'ordre, exactement comme elles sont écrites.'}</p>}
          </div>
        )}
      </div>
    </div>
  )
}

export const TERRAINS_SEQUENCE: Terrain[] = [
  { depart: [0, 2], dir: 0, balises: [[4, 2]], rochers: [], arret: true, but: 'Amène le rover sur la balise orange : il doit s\'arrêter dessus. Empile les blocs, puis lance le programme.' },
  { depart: [0, 0], dir: 0, balises: [[3, 3]], rochers: [[5, 1]], arret: true, but: 'La balise n\'est plus en face : il faudra tourner. Attention, « tourner » fait pivoter le rover sur place, sans le faire avancer.' },
  { depart: [6, 0], dir: 90, balises: [[1, 3]], rochers: [[6, 2], [3, 2], [4, 3]], arret: true, but: 'Cette fois, le rover regarde vers le haut et des rochers barrent la route. Sa gauche n\'est pas forcément la tienne : mets-toi à sa place.' },
]

export const TERRAINS_BOUCLE: Terrain[] = [
  { depart: [0, 2], dir: 0, balises: [[6, 2]], rochers: [], but: 'La balise est à 6 cases, mais la boucle n\'accepte que 4 blocs. Règle le nombre de répétitions.' },
  { depart: [0, 0], dir: 0, balises: [[1, 1], [2, 2], [3, 3], [4, 4]], rochers: [], but: 'Un escalier ! Le rover doit passer sur les quatre balises. Trouve le motif qui se répète, et mets-le dans la boucle.' },
  { depart: [1, 0], dir: 0, balises: [[4, 0], [4, 3], [1, 3]], rochers: [[2, 1], [3, 1], [2, 2], [3, 2]], retour: true, but: 'Fais le tour du cratère : passe sur les trois balises et reviens au point de départ (le cercle).' },
]

// ───────────── Mission 2 : la machine à calculer programmable ─────────────

const N = 'n'
const OPERATIONS: Instr[] = [
  { t: 'ajouter', v: N, e: 3 },
  { t: 'mettre', v: N, e: { op: '*', g: N, d: 2 } },
  { t: 'mettre', v: N, e: { op: '-', g: N, d: 1 } },
  { t: 'mettre', v: N, e: { op: '*', g: N, d: N } },
]
const TETE: Instr[] = [{ t: 'demander', q: 'Nombre de départ ?' }, { t: 'mettre', v: N, e: 'réponse' }]
const QUEUE: Instr = { t: 'dire', e: N }
const ENTREES = [2, 5, 10]
const programme = (blocs: number[]): Instr[] => [...TETE, ...blocs.map((b) => OPERATIONS[b]), QUEUE]
export const sortie = (blocs: number[], x: number) => executer(programme(blocs), { entrees: [x] }).dit[0]
/** L'expression que calcule le programme : chaque bloc agit sur tout ce qui a déjà été calculé. */
export const expression = (blocs: number[]) => blocs.reduce<Expr>((arbre, b) => {
  const i = OPERATIONS[b]
  return i.t === 'ajouter' ? { op: '+', g: arbre, d: i.e } : i.t === 'mettre' ? substituer(i.e, { [N]: arbre }) : arbre
}, 'réponse')

/** Les défis : les sorties voulues sont celles d'un programme modèle, exécuté par l'interpréteur. */
export const DEFIS_MACHINE = [
  { modele: [1, 0], indice: 'Compare les entrées et les sorties : quand l\'entrée augmente de 3, de combien la sortie augmente-t-elle ?', bravo: 'D\'abord doubler, ensuite ajouter 3.' },
  { modele: [0, 1], indice: 'Tu as déjà utilisé ces deux blocs. Et si tu les mettais dans l\'autre ordre ?', bravo: 'Les mêmes blocs que tout à l\'heure, dans l\'autre ordre : le résultat change. L\'expression a maintenant besoin de parenthèses.' },
  { modele: [3, 2], indice: 'Les sorties grandissent très vite : 3, 24, 99… Elles sont juste au-dessous de 4, 25 et 100.', bravo: 'Multiplier n par lui-même, puis retirer 1.' },
  { modele: [2, 1, 0], indice: 'Il faut trois blocs. Commence par retirer 1.', bravo: 'Trois instructions, dans le seul ordre qui convient.' },
].map((d) => ({ ...d, voulues: ENTREES.map((x) => sortie(d.modele, x)) }))

function Machine({ onFait }: Props) {
  const [defi, setDefi] = useState(0)
  const [blocs, setBlocs] = useState<number[]>([])
  const [lance, setLance] = useState(false)
  const [rates, setRates] = useState(0)
  const d = DEFIS_MACHINE[defi]
  const sorties = ENTREES.map((x) => sortie(blocs, x))
  const gagne = lance && sorties.every((v, k) => v === d.voulues[k])
  const changer = (b: number[]) => { setBlocs(b); setLance(false); sons.clic() }
  function lancer() {
    setLance(true)
    if (sorties.every((v, k) => v === d.voulues[k])) { sons.juste(); if (defi === DEFIS_MACHINE.length - 1) onFait() } else { sons.faux(); setRates(rates + 1) }
  }
  // Le suivi de la variable pour la première entrée : on exécute le début du programme, un bloc de plus à chaque fois.
  const suivi = blocs.map((_, k) => executer(programme(blocs.slice(0, k + 1)), { entrees: [ENTREES[0]] }).vars[N])
  return (
    <div className="informatique-atelier">
      <div>
        <p className="defi">Défi {defi + 1} sur {DEFIS_MACHINE.length} : construis le programme qui transforme chaque entrée en la sortie voulue.</p>
        <table className="informatique-table">
          <thead><tr><th>Entrée (nombre tapé)</th>{ENTREES.map((x) => <td key={x}>{x}</td>)}</tr></thead>
          <tbody>
            <tr><th>Sortie voulue</th>{d.voulues.map((v, k) => <td key={k}>{fmt(v)}</td>)}</tr>
            <tr><th>Sortie de ton programme</th>{sorties.map((v, k) => <td key={k} className={!lance ? '' : v === d.voulues[k] ? 'bon' : 'mauvais'}>{lance ? fmt(v) : '?'}</td>)}</tr>
          </tbody>
        </table>
        {lance && blocs.length > 0 && <p className="discret">Pas à pas avec l'entrée {ENTREES[0]} : n = {ENTREES[0]}{suivi.map((v) => ` → ${fmt(v)}`).join('')}. Le lutin dit {fmt(sorties[0])}.</p>}
        {lance && !gagne && <p className="indice">Ce n'est pas encore ça : la machine a fait exactement ce que tu as écrit. {rates >= 2 ? d.indice : 'Change un bloc, ou l\'ordre des blocs, puis relance.'}</p>}
        {gagne && (
          <div className="retour">
            <p>Réussi. {blocs.join() === d.modele.join() ? d.bravo : 'Ton programme convient : il existe parfois plusieurs programmes pour un même calcul.'} En une seule expression, ton programme calcule : <b>{ecrire(expression(blocs))}</b></p>
            {defi < DEFIS_MACHINE.length - 1
              ? <button className="bouton" onClick={() => { setDefi(defi + 1); setBlocs([]); setLance(false); setRates(0) }}>Défi suivant</button>
              : <p className="defi">Les mêmes instructions dans un autre ordre ne calculent pas la même chose : l'ordre des blocs joue le rôle des parenthèses.</p>}
          </div>
        )}
      </div>
      <div>
        <div className="informatique-palette">
          {OPERATIONS.map((i, b) => <button key={b} className="informatique-bloc variable" disabled={gagne || blocs.length >= 3} onClick={() => changer([...blocs, b])}>+ {texteInstr(i)}</button>)}
        </div>
        <div className="informatique-pile">
          <div className="informatique-bloc evenement">{DRAPEAU}</div>
          <div className="informatique-bloc entree">{texteInstr(TETE[0])}</div>
          <div className="informatique-bloc variable">{texteInstr(TETE[1])}</div>
          {blocs.length === 0 && <span className="informatique-vide">Ajoute ici un, deux ou trois blocs de calcul.</span>}
          {blocs.map((b, k) => <div key={k} className="informatique-bloc variable">{texteInstr(OPERATIONS[b])}</div>)}
          <div className="informatique-bloc sortie">{texteInstr(QUEUE)}</div>
        </div>
        {!gagne && (
          <div className="pied">
            <button className="bouton" disabled={blocs.length === 0} onClick={lancer}>Lancer la machine</button>
            <button className="bouton secondaire" disabled={blocs.length === 0} onClick={() => changer(blocs.slice(0, -1))}>Retirer le dernier bloc</button>
          </div>
        )}
      </div>
    </div>
  )
}

// ───────────── Mission 4 : régler les paramètres d'un programme qui trace ─────────────

interface Reglages { n: number; cote: number; angle: number }
export const traceur = (r: Reglages): Instr[] => [{ t: 'stylo' }, { t: 'repeter', n: r.n, corps: [{ t: 'avancer', n: r.cote }, { t: 'gauche', a: r.angle }] }]
export const DEFIS_TRACEUR: { but: string; ok: (t: Trace) => boolean; bravo: string }[] = [
  { but: 'Ce programme trace un carré de côté 50 pas. Change un seul nombre pour tracer un carré de côté 80 pas.', ok: (t) => t.nom === 'carré' && t.cote === 80, bravo: 'Un seul paramètre à changer : la longueur du bloc « avancer ». Le nombre de tours et l\'angle restent ceux du carré.' },
  { but: 'Transforme maintenant le programme pour tracer un triangle équilatéral de côté 80 pas.', ok: (t) => t.nom === 'triangle équilatéral' && t.cote === 80, bravo: 'Le lutin tourne de 120°, alors que les angles du triangle mesurent 60° : il tourne de ce qui manque pour faire demi-tour, 180° − 60°.' },
  { but: 'Dernier défi : un hexagone régulier (6 côtés égaux, 6 angles égaux) de côté 40 pas.', ok: (t) => t.nom === 'hexagone régulier' && t.cote === 40, bravo: 'Pour refermer une figure, le lutin fait un tour complet sur lui-même : l\'angle de chaque virage vaut 360° divisé par le nombre de côtés.' },
]

function Reglage({ v, set, pas, min, max, nom, fige }: { v: number; set: (v: number) => void; pas: number; min: number; max: number; nom: string; fige: boolean }) {
  return (
    <>
      <button className="informatique-plus" disabled={fige || v - pas < min} onClick={() => set(v - pas)} aria-label={`Diminuer ${nom}`}>−</button>
      <b>{v}</b>
      <button className="informatique-plus" disabled={fige || v + pas > max} onClick={() => set(v + pas)} aria-label={`Augmenter ${nom}`}>+</button>
    </>
  )
}

function Traceur({ onFait }: Props) {
  const [r, setR] = useState<Reglages>({ n: 4, cote: 50, angle: 90 })
  const [lance, setLance] = useState(false)
  const [defi, setDefi] = useState(0)
  const d = DEFIS_TRACEUR[defi]
  const e = executer(traceur(r))
  const figure = nommerFigure(e.chemin)
  const gagne = lance && d.ok(figure)
  const regler = (plus: Partial<Reglages>) => { setR({ ...r, ...plus }); setLance(false); sons.clic() }
  function lancer() {
    setLance(true)
    if (d.ok(figure)) { sons.juste(); if (defi === DEFIS_TRACEUR.length - 1) onFait() } else sons.faux()
  }
  // Mise à l'échelle du tracé dans un carré de 300 sur 300 (les ordonnées montent).
  const xs = e.chemin.map((p) => p[0]), ys = e.chemin.map((p) => p[1])
  const large = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1)
  const k = 240 / large
  const X = (x: number) => 30 + (x - Math.min(...xs)) * k, Y = (y: number) => 270 - (y - Math.min(...ys)) * k
  const constat =
    figure.nom === 'ouverte' ? 'La ligne ne se referme pas : le lutin ne revient pas à son point de départ.'
    : figure.nom === 'autre' ? 'Le lutin revient au départ, mais il repasse sur ses propres traces.'
    : figure.nom === 'étoile' ? 'Une étoile ! Jolie figure, mais ce n\'est pas celle du défi.'
    : `Le lutin a tracé un ${figure.nom}${figure.nom === 'polygone régulier' ? ` à ${figure.cotes} côtés` : ''}${figure.cote ? ` de côté ${fmt(figure.cote)} pas` : ''}.`
  return (
    <div className="informatique-atelier">
      <div>
        <svg className="informatique-terrain" viewBox="0 0 300 300" style={{ maxWidth: 400 }} role="img" aria-label="Le tracé du lutin">
          {lance && <polyline points={e.chemin.map((p) => `${X(p[0])},${Y(p[1])}`).join(' ')} className="informatique-trace" />}
          <circle cx={X(0)} cy={Y(0)} r="5" className="informatique-origine" />
          {lance && (
            <g transform={`translate(${X(e.x)} ${Y(e.y)}) rotate(${-e.dir})`}><path d="M 13 0 L -9 -9 L -4 0 L -9 9 Z" className="informatique-rover" /></g>
          )}
          {!lance && <text x="150" y="150" textAnchor="middle" className="informatique-attente">Lance le programme pour voir le tracé</text>}
        </svg>
        {lance && (
          <div className="mesures">
            <div><span>Distance parcourue</span><b>{r.n} × {r.cote} = {fmt(e.distance)} pas</b></div>
            <div><span>Rotation totale</span><b>{r.n} × {r.angle} = {fmt(e.rotation)}°</b></div>
          </div>
        )}
      </div>
      <div>
        <p className="defi">Défi {defi + 1} sur {DEFIS_TRACEUR.length} : {d.but}</p>
        <div className="informatique-pile">
          <div className="informatique-bloc evenement">{DRAPEAU}</div>
          <div className="informatique-bloc mouvement">stylo en position d'écriture</div>
          <div className="informatique-bloc controle">
            <span>répéter <Reglage v={r.n} set={(n) => regler({ n })} pas={1} min={1} max={12} nom="le nombre de répétitions" fige={gagne} /> fois</span>
            <div className="informatique-corps">
              <div className="informatique-bloc mouvement">avancer de <Reglage v={r.cote} set={(cote) => regler({ cote })} pas={10} min={10} max={120} nom="la longueur" fige={gagne} /> pas</div>
              <div className="informatique-bloc mouvement">tourner à gauche ↺ de <Reglage v={r.angle} set={(angle) => regler({ angle })} pas={15} min={15} max={180} nom="l'angle" fige={gagne} /> degrés</div>
            </div>
          </div>
        </div>
        {!gagne && <div className="pied"><button className="bouton" disabled={lance} onClick={lancer}>Lancer le programme</button></div>}
        {lance && !gagne && <p className="indice">{constat} {figure.nom === 'ouverte' ? 'Regarde la rotation totale : pour le carré, elle valait 4 × 90 = 360°, un tour complet.' : 'Relis le défi, change un paramètre, puis relance.'}</p>}
        {gagne && (
          <div className="retour">
            <p>Réussi. {d.bravo}</p>
            {defi < DEFIS_TRACEUR.length - 1
              ? <button className="bouton" onClick={() => { setDefi(defi + 1); setLance(false) }}>Défi suivant</button>
              : <p className="defi">Analyser un programme, c'est comprendre ce que commande chaque nombre. Le modifier, c'est changer la bonne valeur, puis tester.</p>}
          </div>
        )}
      </div>
    </div>
  )
}

export const WIDGETS: Record<string, Manipulation> = {
  'informatique-rover': ({ onFait }: Props): ReactElement => <Rover onFait={onFait} terrains={TERRAINS_SEQUENCE} boucle={false} />,
  'informatique-machine': Machine,
  'informatique-boucle': ({ onFait }: Props): ReactElement => <Rover onFait={onFait} terrains={TERRAINS_BOUCLE} boucle />,
  'informatique-traceur': Traceur,
}
