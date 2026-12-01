// Les manipulations de découverte du chapitre « Angles ».
// Chacune prévient la mission quand l'élève est allé au bout (onFait).

import { useState, type ReactElement } from 'react'
import { choix, fmt, lire, pile } from '../../../moteur/nombres'
import { sons } from '../../../moteur/sons'
import { FigureVue } from '../../../ui/figures'
import { figureCroisement, figureEtoile, mesure, type Coin, type Croisement } from './geometrie'
import './styles.css'

type Props = { onFait: () => void }
const deg = (x: number) => `${fmt(x)}°`

/** Un réglage en degrés : une glissière, et deux boutons pour avancer d'un degré à la fois. */
function Curseur({ nom, v, min, max, set }: { nom: string; v: number; min: number; max: number; set: (v: number) => void }) {
  return (
    <div className="angles-curseur">
      <span>{nom}</span>
      <button className="touche" aria-label="Un degré de moins" onClick={() => set(Math.max(min, v - 1))}>−</button>
      <input type="range" min={min} max={max} value={v} aria-label={nom} onChange={(e) => set(Number(e.target.value))} />
      <button className="touche" aria-label="Un degré de plus" onClick={() => set(Math.min(max, v + 1))}>+</button>
    </div>
  )
}

// ───────────── Mission 1 : deux lames qui se croisent ─────────────

const DEFIS_LAMES = [
  { texte: 'Forme un angle orange aigu de 40°.', ok: (x: number) => x === 40 },
  { texte: 'Forme un angle orange obtus de 125°.', ok: (x: number) => x === 125 },
  { texte: 'Trouve la position où les quatre angles sont égaux.', ok: (x: number) => x === 90 },
]

/** Étapes 0 à 2 : trois défis en tournant la lame. Étape 3 : pause. Étapes 4 et 5 : deux prédictions. Étape 6 : fini. */
export function LamesCroisees({ onFait }: Props) {
  const [x, setX] = useState(65)
  const [etape, setEtape] = useState(0)
  const [cibles] = useState(() => [choix([35, 50, 70]), choix([105, 130, 155])])
  const [rep, setRep] = useState({ a: '', b: '' })
  const [rates, setRates] = useState(0)
  const prediction = etape === 4 || etape === 5
  function tourner(v: number) {
    setX(v)
    if (etape < 3 && DEFIS_LAMES[etape].ok(v)) { sons.juste(); setEtape(etape + 1) }
  }
  function verifier() {
    if (lire(rep.a) === x && lire(rep.b) === 180 - x) {
      sons.juste(); setRep({ a: '', b: '' }); setRates(0)
      if (etape === 4) { setEtape(5); setX(cibles[1]) } else { setEtape(6); onFait() }
    } else { sons.faux(); setRates(rates + 1) }
  }
  const marques = prediction
    ? [{ secteur: 0, etiquette: deg(x), couleur: 'orange' as const }, { secteur: 2, etiquette: 'a', couleur: 'cyan' as const }, { secteur: 1, etiquette: 'b', couleur: 'vert' as const }]
    : [0, 1, 2, 3].map((k) => ({ secteur: k, etiquette: deg(k % 2 ? 180 - x : x), couleur: k % 2 ? 'cyan' as const : 'orange' as const }))
  return (
    <div>
      <FigureVue figure={figureEtoile([10, 10 + x], marques)} />
      {!prediction && etape < 6 && <Curseur nom="Tourner la deuxième lame" v={x} min={20} max={160} set={tourner} />}
      {etape < 3 && <p className="angles-defi">Défi {etape + 1} sur 3 : {DEFIS_LAMES[etape].texte}</p>}
      {etape === 3 && (
        <div className="retour">
          <p>Quatre angles de 90° : les deux lames sont perpendiculaires. Avant de continuer, tourne encore la lame et cherche ce qui ne change jamais : que peux-tu dire des deux angles orange ? Et d'un angle orange ajouté à un angle bleu ?</p>
          <button className="bouton" onClick={() => { setEtape(4); setX(cibles[0]) }}>J'ai une idée : je passe aux prédictions</button>
        </div>
      )}
      {prediction && (
        <>
          <p className="angles-defi">Prédiction {etape - 3} sur 2 : la lame est bloquée et l'angle orange mesure {deg(x)}. Sans rien mesurer, donne la mesure des angles a et b.</p>
          <div className="saisie">
            <label>a = <input value={rep.a} aria-label="Mesure de l'angle a, en degrés" onChange={(e) => setRep({ ...rep, a: e.target.value })} /> °</label>
            <label>b = <input value={rep.b} aria-label="Mesure de l'angle b, en degrés" onChange={(e) => setRep({ ...rep, b: e.target.value })} /> °</label>
            <button className="bouton" disabled={lire(rep.a) === null || lire(rep.b) === null} onClick={verifier}>Vérifier</button>
          </div>
          {rates === 1 && <p className="indice">Pas tout à fait. Souviens-toi de tes essais : l'angle a fait face à l'angle orange, l'angle b est juste à côté de lui.</p>}
          {rates >= 2 && <p className="indice">L'angle a fait face à l'angle orange : il a la même mesure, {deg(x)}. L'angle b forme avec l'angle orange un angle plat : calcule 180° − {deg(x)}.</p>}
        </>
      )}
      {etape === 6 && <p className="angles-defi">Exact. Deux angles qui se font face sont égaux : on les appelle des angles opposés par le sommet. Deux angles côte à côte forment un angle plat : leur somme vaut 180°. Un seul angle suffit donc pour connaître les quatre.</p>}
    </div>
  )
}

// ───────────── Mission 2 : la sécante qui pivote, la droite qui s'incline ─────────────

const PAIRES: { nom: string; a: Coin; b: Coin }[] = [
  { nom: 'alternes internes', a: 'SO', b: 'NE' },
  { nom: 'correspondants', a: 'NE', b: 'NE' },
  { nom: 'alternes internes', a: 'SE', b: 'NO' },
  { nom: 'correspondants', a: 'SO', b: 'SO' },
]
const BILAN = ['Toujours, quelle que soit la figure', 'Seulement quand (d₁) et (d₂) sont parallèles', 'Seulement pour certaines positions de la sécante']

export function SecantePivot({ onFait }: Props) {
  const [phi, setPhi] = useState(65)
  const [pente, setPente] = useState(0)
  const [paire, setPaire] = useState(0)
  const [vus, setVus] = useState({ positions: [65], paires: 1, incline: false, remis: false })
  const [choisi, setChoisi] = useState<string | null>(null)
  const c: Croisement = { t1: 0, t2: pente, phi }
  const p = PAIRES[paire]
  const a = mesure(c, 'A', p.a), b = mesure(c, 'B', p.b)
  const pret = vus.positions.length >= 3 && vus.paires >= 2 && vus.incline && vus.remis
  function pivoter(v: number) {
    setPhi(v)
    if (pente === 0 && vus.positions.every((x) => Math.abs(x - v) >= 10)) setVus({ ...vus, positions: [...vus.positions, v] })
  }
  function incliner(v: number) {
    setPente(v)
    if (v !== 0 && !vus.incline) setVus({ ...vus, incline: true })
    if (v === 0 && vus.incline && !vus.remis) { sons.juste(); setVus({ ...vus, remis: true }) }
  }
  return (
    <div>
      <FigureVue figure={figureCroisement(c, [{ s: 'A', coin: p.a, etiquette: deg(a), couleur: 'orange' }, { s: 'B', coin: p.b, etiquette: deg(b), couleur: 'cyan' }], { paralleles: pente === 0 })} />
      <div className="angles-mesures">
        <div className="orange"><span>Angle orange</span><b>{deg(a)}</b></div>
        <div className="bleu"><span>Angle bleu</span><b>{deg(b)}</b></div>
        <div className={a === b ? 'egaux' : ''}><span>Les deux angles sont</span><b>{a === b ? 'égaux' : 'différents'}</b></div>
      </div>
      <div className="angles-paire">
        <span>Paire affichée : deux angles <b>{p.nom}</b></span>
        <button className="bouton secondaire" onClick={() => { sons.clic(); setPaire((paire + 1) % PAIRES.length); setVus({ ...vus, paires: vus.paires + 1 }) }}>Changer de paire</button>
      </div>
      <Curseur nom="Faire pivoter la sécante" v={phi} min={40} max={140} set={pivoter} />
      <Curseur nom="Incliner la droite (d₂)" v={pente} min={-12} max={12} set={incliner} />
      <ul className="angles-a-faire">
        <li className={vus.positions.length >= 3 ? 'fait' : ''}>Droites parallèles : fais pivoter la sécante sur trois positions bien différentes ({Math.min(vus.positions.length, 3)}/3) et compare les deux mesures</li>
        <li className={vus.paires >= 2 ? 'fait' : ''}>Change de paire d'angles, puis fais encore pivoter la sécante</li>
        <li className={vus.incline ? 'fait' : ''}>Incline la droite (d₂) : que deviennent les deux mesures ?</li>
        <li className={vus.remis ? 'fait' : ''}>Remets (d₂) parallèle à (d₁) en regardant seulement les deux mesures</li>
      </ul>
      {pret && (
        <div className="retour">
          <p className="consigne">D'après tes essais, quand les deux angles marqués sont-ils égaux ?</p>
          <div className="choix">
            {BILAN.map((t, i) => (
              <button key={t} className={`choix-btn ${choisi === t ? (i === 1 ? 'bon' : 'mauvais') : ''}`} disabled={choisi === BILAN[1]} onClick={() => { setChoisi(t); if (i === 1) { sons.juste(); onFait() } else sons.faux() }}>{t}</button>
            ))}
          </div>
          {choisi && choisi !== BILAN[1] && <p className="indice">Reprends les curseurs : remets (d₂) parallèle à (d₁) et fais pivoter la sécante ; puis incline (d₂) et recommence. Dans quel cas les deux mesures restent-elles toujours égales ?</p>}
          {choisi === BILAN[1] && <p className="angles-defi">Oui. Tant que les droites sont parallèles, deux angles alternes internes sont égaux, et deux angles correspondants aussi, quelle que soit la position de la sécante. Dès que (d₂) s'incline, l'égalité disparaît.</p>}
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 2 : régler un rail grâce à deux angles ─────────────

const MANCHES: { phi: number; a: Coin; b: Coin; nom: string; depart: number }[] = [
  { phi: 62, a: 'SO', b: 'NE', nom: 'alternes internes', depart: 7 },
  { phi: 118, a: 'NE', b: 'NE', nom: 'correspondants', depart: 5 },
  { phi: 74, a: 'SE', b: 'NO', nom: 'alternes internes', depart: 2 },
]

export function ReglageRails({ onFait }: Props) {
  const [signes] = useState(() => MANCHES.map(() => (pile() ? 1 : -1)))
  const [manche, setManche] = useState(0)
  const [pente, setPente] = useState(MANCHES[0].depart * signes[0])
  const [rate, setRate] = useState(false)
  const fini = manche >= MANCHES.length
  const m = MANCHES[Math.min(manche, MANCHES.length - 1)]
  const c: Croisement = { t1: 0, t2: fini ? 0 : pente, phi: m.phi }
  const a = mesure(c, 'A', m.a), b = mesure(c, 'B', m.b)
  function tourner(d: number) { sons.clic(); setRate(false); setPente(Math.max(-12, Math.min(12, pente + d))) }
  function valider() {
    if (pente !== 0) { sons.faux(); setRate(true); return }
    sons.juste(); setRate(false)
    const suivante = manche + 1
    setManche(suivante)
    if (suivante < MANCHES.length) setPente(MANCHES[suivante].depart * signes[suivante]); else onFait()
  }
  return (
    <div>
      <FigureVue figure={figureCroisement(c, [{ s: 'A', coin: m.a, etiquette: deg(a), couleur: 'orange' }, { s: 'B', coin: m.b, etiquette: deg(b), couleur: 'cyan' }])} />
      <div className="angles-mesures">
        <div className="orange"><span>Angle orange, sur le rail (d₁)</span><b>{deg(a)}</b></div>
        <div className="bleu"><span>Angle bleu, sur le rail (d₂)</span><b>{deg(b)}</b></div>
      </div>
      {fini ? (
        <p className="angles-defi">Les trois lanceurs sont réglés. Tu viens d'utiliser la propriété dans l'autre sens : quand deux angles alternes internes (ou deux angles correspondants) sont égaux, les deux droites sont parallèles.</p>
      ) : (
        <>
          <p className="angles-defi">Lanceur {manche + 1} sur {MANCHES.length} : le rail (d₂) est de travers. Les deux angles marqués sont {m.nom}. Tourne (d₂), degré par degré, jusqu'à ce que les deux rails soient parallèles.</p>
          {manche === 2 && <p className="discret">Cette fois, à l'œil, les rails semblent déjà parallèles. Fais confiance aux mesures, pas à tes yeux.</p>}
          <div className="pied">
            <button className="touche" aria-label="Tourner le rail (d₂) d'un degré dans un sens" onClick={() => tourner(1)}>↺</button>
            <button className="touche" aria-label="Tourner le rail (d₂) d'un degré dans l'autre sens" onClick={() => tourner(-1)}>↻</button>
            <button className="bouton" onClick={valider}>Les rails sont parallèles : je valide</button>
          </div>
          {rate && <p className="indice">Pas encore : {deg(a)} et {deg(b)}, ce n'est pas égal. Si les rails étaient parallèles, ces deux angles {m.nom} auraient la même mesure.</p>}
        </>
      )}
    </div>
  )
}

export const WIDGETS: Record<string, (p: Props) => ReactElement> = {
  'angles-croisement': LamesCroisees, 'angles-secante': SecantePivot, 'angles-reglage': ReglageRails,
}
