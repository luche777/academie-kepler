// Les manipulations de découverte du chapitre « Opérations ».
// Chacune prévient la mission quand l'élève est allé au bout (onFait).

import { useState } from 'react'
import type { Manipulation } from '../../types'
import { egal, lire, nb } from '../../../moteur/nombres'
import { sons } from '../../../moteur/sons'
import { derouler, ecrire, programme, unPas, type Jeton, type Signe } from './exercices'
import './styles.css'

type Props = { onFait: () => void }

// ───────────── Brique commune : après les essais, l'élève formule lui-même la règle ─────────────

interface Regle { t: string; bon?: boolean; contre?: string }

function Conclusion({ question, regles, bravo, onFait }: { question: string; regles: Regle[]; bravo: string; onFait: () => void }) {
  const [choisi, setChoisi] = useState<number | null>(null)
  const trouve = choisi !== null && !!regles[choisi].bon
  return (
    <div>
      <p className="consigne">{question}</p>
      <div className="choix operations-regles">
        {regles.map((r, k) => (
          <button key={r.t} className={`choix-btn ${choisi === k ? (r.bon ? 'bon' : 'mauvais') : ''}`} disabled={trouve} onClick={() => { setChoisi(k); if (r.bon) { sons.juste(); onFait() } else sons.faux() }}>{r.t}</button>
        ))}
      </div>
      {choisi !== null && !trouve && <p className="indice">{regles[choisi].contre}</p>}
      {trouve && <p className="defi">{bravo}</p>}
    </div>
  )
}

// ───────────── Mission 1 : prévoir un résultat avant de le calculer ─────────────

const PREVISIONS = [
  { a: 19.8, b: 5.1, s: '×', A: 20, B: 5, estime: 100, exact: 100.98, propositions: [10.098, 100.98, 1009.8] },
  { a: 48.7, b: 30.4, s: '+', A: 50, B: 30, estime: 80, exact: 79.1, propositions: [7.91, 79.1, 352.7] },
  { a: 6.2, b: 0.49, s: '×', A: 6, B: 0.5, estime: 3, exact: 3.038, propositions: [0.3038, 3.038, 30.38] },
  { a: 59.4, b: 9.9, s: '÷', A: 60, B: 10, estime: 6, exact: 6, propositions: [0.6, 6, 60] },
]

function Estimation({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [ronds, setRonds] = useState([false, false])
  const [saisie, setSaisie] = useState('')
  const [etat, setEtat] = useState<'arrondir' | 'rate' | 'estime'>('arrondir')
  const [choisi, setChoisi] = useState<number | null>(null)
  const p = PREVISIONS[i]
  const trouve = choisi === p.exact
  const dernier = i === PREVISIONS.length - 1
  const tousRonds = ronds[0] && ronds[1]
  function arrondir(k: number) { sons.clic(); setRonds(ronds.map((r, j) => r || j === k)) }
  function validerEstime() { if (lire(saisie) === p.estime) { sons.juste(); setEtat('estime') } else { sons.faux(); setEtat('rate') } }
  function choisir(v: number) { setChoisi(v); if (v === p.exact) { sons.juste(); if (dernier) onFait() } else sons.faux() }
  function suivant() { setI(i + 1); setRonds([false, false]); setSaisie(''); setEtat('arrondir'); setChoisi(null) }
  return (
    <div>
      <p className="discret">Calcul {i + 1} sur {PREVISIONS.length} · L'ordinateur de bord est déréglé : il ne sait plus où placer la virgule.</p>
      <div className="operations-calcul">
        <button className={`operations-nombre ${ronds[0] ? 'rond' : ''}`} disabled={ronds[0]} onClick={() => arrondir(0)}>{nb(ronds[0] ? p.A : p.a)}</button>
        <span>{p.s}</span>
        <button className={`operations-nombre ${ronds[1] ? 'rond' : ''}`} disabled={ronds[1]} onClick={() => arrondir(1)}>{nb(ronds[1] ? p.B : p.b)}</button>
      </div>
      {!tousRonds && <p className="consigne operations-centre">Clique sur chaque nombre pour le remplacer par un nombre proche, plus simple à calculer.</p>}
      {tousRonds && etat !== 'estime' && (
        <form className="operations-ligne" onSubmit={(e) => { e.preventDefault(); validerEstime() }}>
          <span>Calcule de tête : {nb(p.A)} {p.s} {nb(p.B)} =</span>
          <input value={saisie} onChange={(e) => setSaisie(e.target.value)} autoComplete="off" aria-label="Résultat du calcul simplifié" />
          <button className="bouton" disabled={lire(saisie) === null}>Valider</button>
        </form>
      )}
      {etat === 'rate' && <p className="indice">Ce n'est pas ça. Recalcule tranquillement {nb(p.A)} {p.s} {nb(p.B)}.</p>}
      {etat === 'estime' && (
        <>
          <p className="defi">Ton ordre de grandeur : {nb(p.estime)}. Pour {nb(p.a)} {p.s} {nb(p.b)}, l'ordinateur hésite entre trois résultats. Lequel est le bon ?</p>
          <div className="choix">
            {p.propositions.map((v) => (
              <button key={v} className={`choix-btn ${trouve && v === p.exact ? 'bon' : ''} ${choisi === v && !trouve ? 'mauvais' : ''}`} disabled={trouve} onClick={() => choisir(v)}>{nb(v, 5)}</button>
            ))}
          </div>
          {choisi !== null && !trouve && <p className="indice">{nb(choisi, 5)} est bien trop loin de {nb(p.estime)}. Le bon résultat doit être proche de ton ordre de grandeur.</p>}
          {trouve && (
            <div className="retour">
              <p>{p.exact === p.estime ? `Oui : ${nb(p.exact)}, c'est exactement ton ordre de grandeur.` : `Oui : ${nb(p.exact, 5)} est proche de ${nb(p.estime)}.`} Les deux autres résultats sont beaucoup trop grands ou beaucoup trop petits.</p>
              {dernier
                ? <p className="defi">Tu tiens la méthode des éclaireurs : avant de faire confiance à un résultat, on remplace les nombres par des nombres proches et simples. Le résultat exact doit être proche de cet ordre de grandeur.</p>
                : <button className="bouton" onClick={suivant}>Calcul suivant</button>}
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ───────────── Mission 2 : combien de cartouches dans la cuve ? ─────────────

/** Tailles de cartouche proposées, en dixièmes de litre. La cuve contient 24 dixièmes de litre. */
const TAILLES = [8, 6, 4, 3, 2, 1]

function Doses({ onFait }: Props) {
  const [dose, setDose] = useState<number | null>(null)
  const [vues, setVues] = useState<number[]>([])
  const [saisie, setSaisie] = useState('')
  const [etat, setEtat] = useState<'cherche' | 'rate' | 'trouve'>('cherche')
  const pret = vues.length >= 3
  const L = 27
  function choisir(d: number) { sons.clic(); setDose(d); if (!vues.includes(d)) setVues([...vues, d]) }
  function valider() { if (lire(saisie) === 24) { sons.juste(); setEtat('trouve'); onFait() } else { sons.faux(); setEtat('rate') } }
  return (
    <div>
      <p className="discret">La petite cuve contient 2,4 L de carburant. Sur la jauge, une case représente 0,1 L.</p>
      <div className="operations-ligne">
        <span>Contenance d'une cartouche :</span>
        {TAILLES.map((d) => <button key={d} className={`jeton ${dose === d ? 'pose' : ''}`} onClick={() => choisir(d)}>{nb(d / 10)} L</button>)}
      </div>
      <svg viewBox="0 0 664 72" className="operations-jauge" role="img" aria-label="Jauge de la cuve de 2,4 litres, découpée en cartouches">
        {Array.from({ length: 24 }, (_, c) => {
          const groupe = dose ? Math.floor(c / dose) : -1
          return <rect key={c} x={8 + c * L} y={8} width={L - 3} height={38} rx={5} fill={groupe < 0 ? '#2a3558' : groupe % 2 ? '#ffb347' : '#4fd8ff'} />
        })}
        {dose !== null && Array.from({ length: 24 / dose }, (_, g) => <text key={g} x={8 + (g + 0.5) * dose * L - 1.5} y={64} textAnchor="middle" className="operations-num">{g + 1}</text>)}
      </svg>
      {dose !== null ? (
        <>
          <p className="calcul operations-centre">2,4 ÷ {nb(dose / 10)} = {24 / dose}</p>
          <p className="operations-centre">On remplit {24 / dose} cartouches de {nb(dose / 10)} L. En dixièmes de litre, c'est le même partage : 24 ÷ {dose} = {24 / dose}.</p>
        </>
      ) : <p className="consigne operations-centre">Choisis une contenance et regarde combien de cartouches on remplit.</p>}
      <ul className="a-faire"><li className={pret ? 'fait' : ''}>Essayer au moins trois contenances ({Math.min(vues.length, 3)}/3)</li></ul>
      {pret && (
        <div className="retour">
          <p>Tu l'as vu : plus la cartouche est petite, plus on en remplit. Et diviser 2,4 par 0,3 donne le même résultat que diviser 24 par 3.</p>
          <p className="consigne">Sans la jauge, maintenant. La grande cuve contient 7,2 L : combien de cartouches de 0,3 L peut-on remplir ?</p>
          <form className="operations-ligne" onSubmit={(e) => { e.preventDefault(); if (etat !== 'trouve') valider() }}>
            <span>7,2 ÷ 0,3 =</span>
            <input value={saisie} onChange={(e) => setSaisie(e.target.value)} disabled={etat === 'trouve'} autoComplete="off" aria-label="Résultat de 7,2 divisé par 0,3" />
            {etat !== 'trouve' && <button className="bouton" disabled={lire(saisie) === null}>Valider</button>}
          </form>
          {etat === 'rate' && <p className="indice">Pense en dixièmes de litre : 7,2 L, c'est 72 dixièmes ; 0,3 L, c'est 3 dixièmes.</p>}
          {etat === 'trouve' && <p className="defi">7,2 ÷ 0,3 = 72 ÷ 3 = 24. Tu as multiplié les deux nombres par 10, et le quotient n'a pas changé. Vérification : 24 × 0,3 = 7,2.</p>}
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 3 : quelle règle l'ordinateur de bord applique-t-il ? ─────────────

const ENQUETES: { js: Jeton[]; premier: number; nom: string }[] = [
  { js: [3, '+', 4, '×', 5], premier: 3, nom: 'la multiplication' },
  { js: [20, '−', 2, '×', 6], premier: 3, nom: 'la multiplication' },
  { js: [2, '+', 12, '÷', 4], premier: 3, nom: 'la division' },
  { js: [12, '−', 5, '+', 2], premier: 1, nom: 'la soustraction, qui est à gauche' },
]

const REGLES_PRIORITES: Regle[] = [
  { t: 'Il calcule toujours de gauche à droite.', contre: 'Regarde l\'enquête 1 : de gauche à droite, 3 + 4 × 5 donnerait 35, et non 23.' },
  { t: 'Il calcule toujours de droite à gauche.', contre: 'Regarde l\'enquête 4 : de droite à gauche, 12 − 5 + 2 donnerait 5, et non 9.' },
  { t: 'Il effectue d\'abord les multiplications et les divisions. Quand il ne reste que des additions et des soustractions, il va de gauche à droite.', bon: true },
  { t: 'Il effectue d\'abord les additions et les soustractions.', contre: 'Regarde l\'enquête 2 : en commençant par la soustraction, 20 − 2 × 6 donnerait 108, et non 8.' },
]

function Enquete({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [essais, setEssais] = useState<number[]>([])
  if (i >= ENQUETES.length)
    return (
      <div>
        <ul className="operations-essais">
          {ENQUETES.map((e) => <li key={ecrire(e.js)} className="bon"><b>{ecrire(e.js)} = {nb(derouler(e.js).valeur)}</b> : il a commencé par {e.nom}.</li>)}
        </ul>
        <Conclusion question="Tu as tous les indices. Quelle règle l'ordinateur de bord applique-t-il ?" regles={REGLES_PRIORITES} bravo="Enquête résolue. Ces règles s'appellent les priorités opératoires : le monde entier calcule ainsi." onFait={onFait} />
      </div>
    )
  const e = ENQUETES[i], v = derouler(e.js).valeur
  const trouve = essais.includes(e.premier)
  function essayer(k: number) {
    if (trouve || essais.includes(k)) return
    k === e.premier ? sons.juste() : sons.faux()
    setEssais([...essais, k])
  }
  return (
    <div>
      <p className="discret">Enquête {i + 1} sur {ENQUETES.length} · Voici un calcul et le résultat affiché par l'ordinateur de bord.</p>
      <div className="operations-calcul">
        {e.js.map((j, k) => (typeof j === 'number'
          ? <span key={k}>{nb(j)}</span>
          : <button key={k} className="touche" disabled={trouve || essais.includes(k)} onClick={() => essayer(k)} aria-label={`Commencer par l'opération ${j}`}>{j}</button>))}
        <span>= {nb(v)}</span>
      </div>
      {!trouve && <p className="consigne operations-centre">Quelle opération a-t-il effectuée en premier ? Clique sur son signe pour essayer.</p>}
      <ul className="operations-essais">
        {essais.map((k) => {
          const p = unPas(e.js, k)!
          const resultat = derouler(p.apres).valeur
          return (
            <li key={k} className={k === e.premier ? 'bon' : ''}>
              En commençant par {nb(p.a)} {p.signe} {nb(p.b)} = {nb(p.r)}, on obtient <b>{ecrire(p.apres)} = {nb(resultat)}</b>. {k === e.premier ? 'C\'est le résultat de l\'ordinateur.' : `Ce n'est pas ${nb(v)} : l'ordinateur n'a pas fait comme ça.`}
            </li>
          )
        })}
      </ul>
      {trouve && (
        <div className="pied">
          <span className="defi">L'ordinateur a commencé par {e.nom}.</span>
          <button className="bouton" onClick={() => { setI(i + 1); setEssais([]) }}>{i + 1 < ENQUETES.length ? 'Enquête suivante' : 'Tirer la conclusion'}</button>
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 4 : un programme de calcul, une seule expression ─────────────

const PROGRAMMES: { depart: number; etapes: [Signe, number][]; ecritures: Jeton[][] }[] = [
  { depart: 4, etapes: [['+', 3], ['×', 5]], ecritures: [[4, '+', 3, '×', 5], ['(', 4, '+', 3, ')', '×', 5]] },
  { depart: 4, etapes: [['×', 3], ['+', 5]], ecritures: [[4, '×', '(', 3, '+', 5, ')'], [4, '×', 3, '+', 5]] },
  { depart: 20, etapes: [['−', 8], ['÷', 4]], ecritures: [['(', 20, '−', 8, ')', '÷', 4], [20, '−', 8, '÷', 4]] },
  { depart: 9, etapes: [['÷', 3], ['+', 6]], ecritures: [[9, '÷', 3, '+', 6], [9, '÷', '(', 3, '+', 6, ')']] },
]

const REGLES_PARENTHESES: Regle[] = [
  { t: 'Toujours : il faut des parenthèses dans tous les calculs.', contre: 'Regarde le programme 2 : 4 × 3 + 5 donne le bon résultat sans aucune parenthèse.' },
  { t: 'Quand une addition ou une soustraction doit être effectuée avant une multiplication ou une division.', bon: true },
  { t: 'Dès qu\'un calcul contient une multiplication.', contre: 'Regarde le programme 2 : il contient une multiplication, et pourtant 4 × 3 + 5 n\'a pas besoin de parenthèses.' },
]

const dire = ([s, n]: [Signe, number], rang: number) =>
  s === '+' ? `Ajouter ${n}` : s === '−' ? `Soustraire ${n}` : `${s === '×' ? 'Multiplier' : 'Diviser'}${rang > 0 ? ' le résultat' : ''} par ${n}`

function Traducteur({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [lance, setLance] = useState(false)
  const [essais, setEssais] = useState<number[]>([])
  if (i >= PROGRAMMES.length)
    return <Conclusion question="Quatre programmes, quatre expressions. Quand faut-il mettre des parenthèses ?" regles={REGLES_PARENTHESES} bravo="C'est ça : les parenthèses servent à faire passer en premier un calcul qui n'est pas prioritaire." onFait={onFait} />
  const p = PROGRAMMES[i], prog = programme(p.depart, p.etapes)
  const bon = p.ecritures.findIndex((e) => egal(derouler(e).valeur, prog.resultat))
  const trouve = essais.includes(bon)
  function essayer(k: number) {
    if (trouve || essais.includes(k)) return
    k === bon ? sons.juste() : sons.faux()
    setEssais([...essais, k])
  }
  return (
    <div>
      <p className="discret">Programme {i + 1} sur {PROGRAMMES.length}</p>
      <ol className="operations-programme">
        <li><span>Choisir {p.depart}</span><b>{p.depart}</b></li>
        {p.etapes.map((e, k) => <li key={k}><span>{dire(e, k)}</span>{lance && <b>{nb(prog.valeurs[k + 1])}</b>}</li>)}
      </ol>
      {!lance ? (
        <div className="operations-ligne"><button className="bouton" onClick={() => { sons.clic(); setLance(true) }}>Lancer le programme</button></div>
      ) : (
        <>
          <p className="consigne">Le programme donne {nb(prog.resultat)}. Quelle écriture, en une seule ligne, donne le même résultat ? Choisis : l'ordinateur la calculera en respectant les priorités.</p>
          <div className="choix deux">
            {p.ecritures.map((e, k) => (
              <button key={k} className={`choix-btn ${essais.includes(k) ? (k === bon ? 'bon' : 'mauvais') : ''}`} disabled={trouve || essais.includes(k)} onClick={() => essayer(k)}>{ecrire(e)}</button>
            ))}
          </div>
          <ul className="operations-essais">
            {essais.map((k) => (
              <li key={k} className={k === bon ? 'bon' : ''}>
                <b>{derouler(p.ecritures[k]).lignes.join(' = ')}</b>. {k === bon ? 'C\'est bien le résultat du programme.' : `Ce n'est pas ${nb(prog.resultat)} : l'ordinateur n'a pas effectué les opérations dans l'ordre du programme.`}
              </li>
            ))}
          </ul>
          {trouve && <button className="bouton" onClick={() => { setI(i + 1); setLance(false); setEssais([]) }}>{i + 1 < PROGRAMMES.length ? 'Programme suivant' : 'Tirer la conclusion'}</button>}
        </>
      )}
    </div>
  )
}

// ───────────── Mission 4 : compter un champ de panneaux solaires en le coupant en deux ─────────────

const CHAMPS = [{ k: 7, n: 12 }, { k: 6, n: 13 }, { k: 4, n: 23 }]

function Panneaux({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [coupe, setCoupe] = useState(5)
  const [saisie, setSaisie] = useState('')
  const [etat, setEtat] = useState<'cherche' | 'rate' | 'trouve'>('cherche')
  const { k, n } = CHAMPS[i]
  const C = 24, largeur = n * C + 28
  const dernier = i === CHAMPS.length - 1
  const X = (x: number) => 10 + x * C + (x >= coupe ? 8 : 0)
  function bouger(c: number) { if (etat === 'trouve') return; sons.clic(); setCoupe(Math.max(1, Math.min(n - 1, c))) }
  function valider() { if (lire(saisie) === k * n) { sons.juste(); setEtat('trouve'); if (dernier) onFait() } else { sons.faux(); setEtat('rate') } }
  return (
    <div>
      <p className="discret">Champ {i + 1} sur {CHAMPS.length} · {k} rangées de {n} panneaux solaires. Clique sur une colonne (ou utilise les flèches) pour couper le champ en deux zones.</p>
      <svg viewBox={`0 0 ${largeur} ${k * C + 40}`} className="operations-champ" style={{ maxWidth: largeur * 1.15 }} role="img" aria-label={`Champ de ${k} rangées de ${n} panneaux, coupé après la colonne ${coupe}`}>
        {Array.from({ length: k * n }, (_, j) => <rect key={j} x={X(j % n)} y={6 + Math.floor(j / n) * C} width={C - 4} height={C - 4} rx={3} fill={j % n < coupe ? '#4fd8ff' : '#ffb347'} />)}
        {Array.from({ length: n }, (_, x) => <rect key={`c${x}`} x={X(x) - 2} y={0} width={C} height={k * C + 8} className="operations-colonne" onClick={() => bouger(x + 1)}><title>{`Couper après la colonne ${x + 1}`}</title></rect>)}
        <text x={10 + (coupe * C) / 2} y={k * C + 28} textAnchor="middle" className="operations-num" style={{ fill: '#4fd8ff' }}>{coupe}</text>
        <text x={18 + coupe * C + ((n - coupe) * C) / 2} y={k * C + 28} textAnchor="middle" className="operations-num" style={{ fill: '#ffb347' }}>{n - coupe}</text>
      </svg>
      <div className="operations-ligne">
        <button className="touche" onClick={() => bouger(coupe - 1)} aria-label="Déplacer la coupure vers la gauche">◀</button>
        <span>coupure après la colonne {coupe}</span>
        <button className="touche" onClick={() => bouger(coupe + 1)} aria-label="Déplacer la coupure vers la droite">▶</button>
      </div>
      <p className="calcul operations-centre">{k} × {n} = {k} × ({coupe} + {n - coupe}) = <span className="operations-cyan">{k} × {coupe}</span> + <span className="operations-orange">{k} × {n - coupe}</span></p>
      {etat !== 'trouve' ? (
        <form className="operations-ligne" onSubmit={(e) => { e.preventDefault(); valider() }}>
          <span>Nombre total de panneaux :</span>
          <input value={saisie} onChange={(e) => setSaisie(e.target.value)} autoComplete="off" aria-label="Nombre total de panneaux" />
          <button className="bouton" disabled={lire(saisie) === null}>Valider</button>
        </form>
      ) : (
        <div className="retour">
          <p>{k} × {coupe} + {k} × {n - coupe} = {k * coupe} + {k * (n - coupe)} = {k * n}. Le champ compte bien {k * n} panneaux.</p>
          {dernier
            ? <p className="defi">Pour multiplier une somme par un nombre, tu as multiplié chaque terme de la somme, puis additionné les deux résultats. Cette propriété s'appelle la distributivité.</p>
            : <button className="bouton" onClick={() => { setI(i + 1); setCoupe(5); setSaisie(''); setEtat('cherche') }}>Champ suivant</button>}
        </div>
      )}
      {etat === 'rate' && (
        <p className="indice">
          {coupe % 10 === 0 ? `Compte chaque zone séparément : ${k} × ${coupe}, puis ${k} × ${n - coupe}, et additionne.` : `Astuce : place la coupure après la ${n > 20 ? '20e' : '10e'} colonne. Multiplier par ${n > 20 ? 20 : 10}, c'est facile.`}
        </p>
      )}
    </div>
  )
}

// ───────────── Mission 5 : le scanner de divisibilité ─────────────

const sommeChiffres = (n: number) => String(n).split('').reduce((s, c) => s + Number(c), 0)

const DEFIS_SCANNER: { t: string; ok: (n: number) => boolean }[] = [
  { t: 'Fabrique un nombre divisible par 9.', ok: (n) => n % 9 === 0 },
  { t: 'Fabrique un autre nombre divisible par 9, qui se termine par 4.', ok: (n) => n % 9 === 0 && n % 10 === 4 },
  { t: 'Fabrique un nombre divisible par 3, mais pas par 9.', ok: (n) => n % 3 === 0 && n % 9 !== 0 },
  { t: 'Fabrique un nombre divisible par 9 dont la somme des chiffres est plus grande que 9.', ok: (n) => n % 9 === 0 && sommeChiffres(n) > 9 },
]

function Scanner({ onFait }: Props) {
  const [chiffres, setChiffres] = useState([1, 0, 0])
  const [defi, setDefi] = useState(0)
  const [journal, setJournal] = useState<number[]>([])
  const [refus, setRefus] = useState(false)
  const n = chiffres[0] * 100 + chiffres[1] * 10 + chiffres[2]
  const fini = defi >= DEFIS_SCANNER.length
  function changer(k: number, d: number) { sons.clic(); setRefus(false); setChiffres(chiffres.map((c, j) => (j === k ? Math.max(k === 0 ? 1 : 0, Math.min(9, c + d)) : c))) }
  function valider() {
    if (DEFIS_SCANNER[defi].ok(n) && !journal.includes(n)) { sons.juste(); setJournal([...journal, n]); setDefi(defi + 1); setRefus(false) } else { sons.faux(); setRefus(true) }
  }
  const reste = (k: number) => (
    <div>
      <span>Division par {k}</span>
      <b>{n} = {k} × {Math.floor(n / k)} + {n % k}</b>
      <span className={n % k === 0 ? 'operations-oui' : 'operations-non'}>{n % k === 0 ? `reste 0 : divisible par ${k}` : `reste ${n % k} : pas divisible par ${k}`}</span>
    </div>
  )
  return (
    <div>
      <div className="operations-chiffres">
        {['centaines', 'dizaines', 'unités'].map((nom, k) => (
          <div key={nom} className="operations-chiffre">
            <button className="touche" disabled={fini} onClick={() => changer(k, 1)} aria-label={`Augmenter le chiffre des ${nom}`}>+</button>
            <b>{chiffres[k]}</b>
            <button className="touche" disabled={fini} onClick={() => changer(k, -1)} aria-label={`Diminuer le chiffre des ${nom}`}>−</button>
            <span>{nom}</span>
          </div>
        ))}
      </div>
      <div className="mesures">
        <div><span>Somme des chiffres</span><b>{chiffres.join(' + ')} = {sommeChiffres(n)}</b></div>
        {reste(9)}
        {reste(3)}
      </div>
      {!fini ? (
        <>
          <p className="defi">Défi {defi + 1} sur {DEFIS_SCANNER.length} : {DEFIS_SCANNER[defi].t}</p>
          <div className="pied"><button className="bouton" onClick={valider}>Scanner ce nombre</button><span className="discret">Change les chiffres avec les touches + et −, et observe les trois cadrans.</span></div>
          {refus && <p className="indice">{journal.includes(n) ? 'Tu as déjà scanné ce nombre : trouves-en un autre.' : 'Ce nombre ne convient pas. Change un chiffre et regarde les restes.'}</p>}
        </>
      ) : (
        <Conclusion
          question="Relis ton journal. Comment reconnaître un nombre divisible par 9 sans poser la division ?"
          regles={[
            { t: 'Son chiffre des unités est 0 ou 9.', contre: `Ton nombre ${journal[1]} est divisible par 9, et pourtant il se termine par 4.` },
            { t: 'La somme de ses chiffres est divisible par 9.', bon: true },
            { t: 'Il est divisible par 3.', contre: `Ton nombre ${journal[2]} est divisible par 3, mais pas par 9.` },
          ]}
          bravo="Exactement. Et pour 3, c'est la même idée : un nombre est divisible par 3 quand la somme de ses chiffres est divisible par 3."
          onFait={onFait}
        />
      )}
      {journal.length > 0 && (
        <ul className="operations-journal">
          {journal.map((x) => <li key={x}>{x} : somme des chiffres {sommeChiffres(x)} · {x % 9 === 0 ? 'divisible par 9 (et par 3)' : 'divisible par 3, mais pas par 9'}</li>)}
        </ul>
      )}
    </div>
  )
}

export const WIDGETS: Record<string, Manipulation> = {
  'operations-estimation': Estimation,
  'operations-doses': Doses,
  'operations-enquete': Enquete,
  'operations-traducteur': Traducteur,
  'operations-panneaux': Panneaux,
  'operations-scanner': Scanner,
}
