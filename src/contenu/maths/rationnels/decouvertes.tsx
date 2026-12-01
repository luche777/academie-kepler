// Les manipulations de découverte du chapitre « Nombres rationnels ».
// Toutes reposent sur la même image : une bande (le tout, qui vaut 1) que l'on partage en parts égales.
// Chacune prévient la mission quand l'élève est allé au bout (onFait).

import { useState, type ReactElement } from 'react'
import { frac, lire } from '../../../moteur/nombres'
import { sons } from '../../../moteur/sons'
import { Riche } from '../../../ui/base'
import './styles.css'

type Props = { onFait: () => void }
type Fr = [number, number]

const f = (x: Fr) => frac(x[0], x[1])
const borne = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** Une bande partagée en « parts » parts égales ; les « pleines » premières sont coloriées. « gros » : un trait épais toutes les « gros » parts. */
function Bande({ y, parts, pleines, couleur, gros = 1 }: { y: number; parts: number; pleines: number; couleur: string; gros?: number }) {
  const X = 10, L = 620, H = 46, pas = L / parts
  return (
    <g>
      <rect x={X} y={y} width={L} height={H} className="rationnels-fond" />
      <rect x={X} y={y} width={pleines * pas} height={H} fill={couleur} opacity="0.85" />
      {Array.from({ length: parts + 1 }, (_, k) => (
        <line key={k} x1={X + k * pas} x2={X + k * pas} y1={y} y2={y + H} className={k % gros === 0 ? 'rationnels-trait gros' : 'rationnels-trait'} />
      ))}
      <rect x={X} y={y} width={L} height={H} className="rationnels-cadre" />
    </g>
  )
}

function Reglage({ texte, apres, v, set, min, max, fige }: { texte: string; apres?: string; v: number; set: (v: number) => void; min: number; max: number; fige?: boolean }) {
  return (
    <div className="rationnels-reglage">
      <span>{texte}</span>
      <button className="touche" disabled={fige || v <= min} onClick={() => set(v - 1)} aria-label="Moins">−</button>
      <b>{v}</b>
      <button className="touche" disabled={fige || v >= max} onClick={() => set(v + 1)} aria-label="Plus">+</button>
      {apres && <span>{apres}</span>}
    </div>
  )
}

// ───────────── Mission 1 : le mur de fractions (fractions égales) ─────────────

const RANGEES = [1, 2, 3, 4, 5, 6, 8, 10, 12]
const NOMS_RANGEES: Record<number, string> = { 1: 'unité', 2: 'demis', 3: 'tiers', 4: 'quarts', 5: 'cinquièmes', 6: 'sixièmes', 8: 'huitièmes', 10: 'dixièmes', 12: 'douzièmes' }
const DEFIS_MUR: { n: number; d: number; combien: number }[] = [{ n: 1, d: 2, combien: 3 }, { n: 2, d: 3, combien: 2 }, { n: 3, d: 4, combien: 2 }]

export function Mur({ onFait }: Props) {
  const [sel, setSel] = useState<Record<number, number>>({})
  const [defi, setDefi] = useState(0)
  const [gagne, setGagne] = useState(false)
  const cible = DEFIS_MUR[defi]
  const dernier = defi === DEFIS_MUR.length - 1
  const egalesDans = (e: Record<number, number>) => RANGEES.filter((d) => d !== cible.d && e[d] > 0 && e[d] * cible.d === cible.n * d)
  const pose = sel[cible.d] === cible.n
  const egales = egalesDans(sel)
  const G = 112, W = 580, H = 30, PAS = 36

  function colorier(d: number, j: number) {
    if (gagne) return
    const suite = { ...sel, [d]: sel[d] === j ? 0 : j }
    setSel(suite)
    if (suite[cible.d] === cible.n && egalesDans(suite).length >= cible.combien) {
      sons.juste(); setGagne(true)
      if (dernier) onFait()
    } else sons.clic()
  }

  return (
    <div>
      <p className="rationnels-defi">
        <Riche texte={`Défi ${defi + 1} sur ${DEFIS_MUR.length} : colorie ${frac(cible.n, cible.d)} dans la rangée des ${NOMS_RANGEES[cible.d]}. Puis trouve au moins ${cible.combien} autres rangées où la partie coloriée s'arrête exactement au même endroit.`} />
      </p>
      <svg className="rationnels-svg" viewBox={`0 0 760 ${RANGEES.length * PAS + 8}`} role="img" aria-label="Mur de fractions">
        {RANGEES.map((d, r) => {
          const y = 6 + r * PAS, n = sel[d] ?? 0
          const classe = d === cible.d ? (pose ? 'ref' : 'autre') : egales.includes(d) && pose ? 'egale' : 'autre'
          return (
            <g key={d}>
              <text x={G - 10} y={y + 20} textAnchor="end" className="rationnels-texte">{NOMS_RANGEES[d]}</text>
              {Array.from({ length: d }, (_, k) => (
                <rect key={k} x={G + (k * W) / d + 1} y={y} width={W / d - 2} height={H} rx="4" className={`rationnels-brique ${k < n ? classe : ''}`} onClick={() => colorier(d, k + 1)}>
                  <title>{`${k + 1}/${d}`}</title>
                </rect>
              ))}
              <text x={G + W + 12} y={y + 20} className="rationnels-texte fort">{n > 0 ? `${n}/${d}` : ''}</text>
            </g>
          )
        })}
        {pose && <line x1={G + (W * cible.n) / cible.d} x2={G + (W * cible.n) / cible.d} y1="0" y2={RANGEES.length * PAS + 8} className="rationnels-guide" />}
      </svg>
      {!gagne && (
        <p className="discret">
          {!pose ? 'Clique sur une brique : la rangée se colorie depuis la gauche jusqu\'à cette brique. Clique de nouveau dessus pour effacer.'
            : `Fractions égales trouvées : ${egales.length} sur ${cible.combien}. Le trait en pointillés montre où il faut s'arrêter. Attention : dans certaines rangées, aucune brique ne s'arrête sur ce trait.`}
        </p>
      )}
      {gagne && (
        <div className="retour">
          <p><Riche texte={`${[frac(cible.n, cible.d), ...egales.map((d) => frac(sel[d], d))].join(' = ')}. Même longueur coloriée : ces fractions sont égales.`} /></p>
          <p><Riche texte={`Regarde les nombres : ${egales.map((d) => `pour ${frac(sel[d], d)}, le numérateur et le dénominateur de ${frac(cible.n, cible.d)} ont été multipliés par ${d / cible.d}`).join(' ; ')}.`} /></p>
          {dernier
            ? <p className="rationnels-defi">Multiplier le numérateur et le dénominateur par un même nombre, c'est recouper chaque part en parts plus petites : la longueur coloriée ne change pas. On obtient une fraction égale.</p>
            : <button className="bouton" onClick={() => { setSel({}); setGagne(false); setDefi(defi + 1) }}>Défi suivant</button>}
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 1 : le duel des bandes (comparer) ─────────────

const DUELS: { a: Fr; b: Fr; lecon: string }[] = [
  { a: [2, 7], b: [5, 7], lecon: 'Même dénominateur : les parts ont la même taille, il suffit de les compter.' },
  { a: [2, 3], b: [2, 5], lecon: 'Même numérateur, mais pas la même taille de parts : les cinquièmes sont plus petits que les tiers. Un grand dénominateur ne fait pas une grande fraction !' },
  { a: [3, 4], b: [5, 8], lecon: '8 est dans la table de 4 : il suffisait de recouper la bande des quarts.' },
  { a: [2, 3], b: [3, 4], lecon: '12 est à la fois dans la table de 3 et dans la table de 4 : il a fallu recouper les deux bandes.' },
  { a: [1, 2], b: [3, 6], lecon: 'Deux écritures différentes pour le même nombre : des fractions égales.' },
]

export function Duel({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [prediction, setPrediction] = useState<string | null>(null)
  const [k, setK] = useState<[number, number]>([1, 1])
  const { a, b, lecon } = DUELS[i]
  const dernier = i === DUELS.length - 1
  const vrai = a[0] * b[1] > b[0] * a[1] ? '>' : a[0] * b[1] < b[0] * a[1] ? '<' : '='
  const aligne = prediction !== null && a[1] * k[0] === b[1] * k[1]
  const A: Fr = [a[0] * k[0], a[1] * k[0]], B: Fr = [b[0] * k[1], b[1] * k[1]]

  function controler(p: string | null, ka: number, kb: number) {
    if (p !== null && a[1] * ka === b[1] * kb) { sons.juste(); if (dernier) onFait() } else sons.clic()
  }
  function recouper(qui: 0 | 1, v: number) {
    const suite: [number, number] = qui === 0 ? [v, k[1]] : [k[0], v]
    setK(suite)
    controler(prediction, suite[0], suite[1])
  }

  return (
    <div>
      <p className="discret">Duel {i + 1} sur {DUELS.length}</p>
      <p className="rationnels-duel"><Riche texte={`${f(a)} ${aligne ? vrai : '?'} ${f(b)}`} /></p>
      {prediction === null ? (
        <>
          <p className="consigne">À ton avis, laquelle est la plus grande ? Fais ta prédiction, les bandes te répondront.</p>
          <div className="choix">
            {[['>', f(a)], ['<', f(b)], ['=', 'Elles sont égales']].map(([p, t]) => (
              <button key={p} className="choix-btn" onClick={() => { setPrediction(p); controler(p, k[0], k[1]) }}><Riche texte={t} /></button>
            ))}
          </div>
        </>
      ) : (
        <>
          <svg className="rationnels-svg" viewBox="0 0 640 122" role="img" aria-label="Deux bandes à comparer">
            <Bande y={6} parts={A[1]} pleines={A[0]} couleur="var(--cyan)" gros={k[0]} />
            <Bande y={70} parts={B[1]} pleines={B[0]} couleur="var(--orange)" gros={k[1]} />
          </svg>
          <div className="rationnels-reglages">
            <div>
              <Reglage texte="Bande bleue : chaque part recoupée en" v={k[0]} set={(v) => recouper(0, v)} min={1} max={6} fige={aligne} />
              <p className="rationnels-egalite bleu"><Riche texte={k[0] === 1 ? f(a) : `${f(a)} = ${f(A)}`} /></p>
            </div>
            <div>
              <Reglage texte="Bande orange : chaque part recoupée en" v={k[1]} set={(v) => recouper(1, v)} min={1} max={6} fige={aligne} />
              <p className="rationnels-egalite orange"><Riche texte={k[1] === 1 ? f(b) : `${f(b)} = ${f(B)}`} /></p>
            </div>
          </div>
          {!aligne && <p className="indice">Recoupe les parts jusqu'à ce que les deux bandes aient le même nombre de parts. Cherche un nombre qui est à la fois dans la table de {a[1]} et dans la table de {b[1]}.</p>}
          {aligne && (
            <div className="retour">
              <p><Riche texte={`Les deux bandes ont ${A[1]} parts de même taille. On compare les numérateurs : ${A[0]} ${vrai} ${B[0]}, donc ${f(a)} ${vrai} ${f(b)}.`} /></p>
              <p>{lecon}</p>
              <p className="discret">{prediction === vrai ? 'Ta prédiction était juste.' : 'Ta prédiction n\'était pas la bonne : c\'est pour cela qu\'on vérifie.'}</p>
              {dernier
                ? <p className="rationnels-defi">La méthode est trouvée : on écrit les deux fractions avec le même dénominateur, puis on compare les numérateurs.</p>
                : <button className="bouton" onClick={() => { setI(i + 1); setPrediction(null); setK([1, 1]) }}>Duel suivant</button>}
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ───────────── Mission 2 : additionner des parts (le dénominateur commun) ─────────────

const SOMMES: { a: Fr; b: Fr; depart: number }[] = [
  { a: [1, 2], b: [1, 3], depart: 5 },
  { a: [1, 4], b: [3, 8], depart: 12 },
  { a: [2, 3], b: [1, 4], depart: 7 },
]

export function Addition({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [n, setN] = useState(SOMMES[0].depart)
  const [rep, setRep] = useState('')
  const { a, b } = SOMMES[i]
  const dernier = i === SOMMES.length - 1
  const okA = n % a[1] === 0, okB = n % b[1] === 0
  const A = (a[0] * n) / a[1], B = (b[0] * n) / b[1]
  const total = A + B
  const trouve = okA && okB && lire(rep) === total
  const X = 10, L = 620
  const finA = X + (L * a[0]) / a[1], finB = finA + (L * b[0]) / b[1]

  return (
    <div>
      <p className="discret">Somme {i + 1} sur {SOMMES.length}</p>
      <p className="rationnels-duel"><Riche texte={`${f(a)} + ${f(b)} = ?`} /></p>
      <svg className="rationnels-svg" viewBox="0 0 640 214" role="img" aria-label="Deux morceaux posés bout à bout">
        <Bande y={6} parts={a[1]} pleines={a[0]} couleur="var(--cyan)" />
        <Bande y={64} parts={b[1]} pleines={b[0]} couleur="var(--orange)" />
        <text x={X} y="138" className="rationnels-texte">Les deux morceaux bout à bout, sur une bande découpée en {n} parts :</text>
        <rect x={X} y="148" width={L} height="46" className="rationnels-fond" />
        <rect x={X} y="148" width={finA - X} height="46" fill="var(--cyan)" opacity="0.85" />
        <rect x={finA} y="148" width={finB - finA} height="46" fill="var(--orange)" opacity="0.85" />
        {Array.from({ length: n + 1 }, (_, j) => <line key={j} x1={X + (j * L) / n} x2={X + (j * L) / n} y1="142" y2="200" className="rationnels-trait gros" />)}
        <rect x={X} y="148" width={L} height="46" className="rationnels-cadre" />
        <path d={`M ${finA} 200 l -7 12 h 14 z`} className={okA ? 'rationnels-repere ok' : 'rationnels-repere'} />
        <path d={`M ${finB} 200 l -7 12 h 14 z`} className={okA && okB ? 'rationnels-repere ok' : 'rationnels-repere'} />
      </svg>
      <label className="rationnels-curseur">
        <span>Découper la bande du bas en <b>{n}</b> parts égales</span>
        <input type="range" min="2" max="12" step="1" value={n} disabled={trouve} onChange={(e) => { setN(Number(e.target.value)); setRep(''); sons.clic() }} />
      </label>
      {!(okA && okB) && (
        <p className="indice">
          {okA ? `Le morceau bleu s'arrête sur un trait (${n} est dans la table de ${a[1]}), mais pas le morceau orange. `
            : okB ? `Le morceau orange mesure un nombre entier de parts (${n} est dans la table de ${b[1]}), mais le morceau bleu ne s'arrête pas sur un trait. `
            : `Avec ${n} parts, aucun morceau ne s'arrête sur un trait : impossible de compter. `}
          {n === a[1] + b[1] && `Tu vois : additionner les dénominateurs (${a[1]} + ${b[1]} = ${n}) ne donne pas le bon découpage. `}
          Les deux petites flèches doivent passer au vert.
        </p>
      )}
      {okA && okB && (
        <div className="retour">
          <p><Riche texte={`Tout tombe juste : ${[[a, A], [b, B]].filter(([x]) => x[1] !== n).map(([x, X]) => `${f(x as Fr)} = ${frac(X as number, n)}`).join(' et ') || 'les deux fractions ont déjà le même dénominateur'}. Compte les parts coloriées :`} /></p>
          <p className="rationnels-reponse">
            <Riche texte={`${f(a)} + ${f(b)} =`} />
            <span className="frac"><span><input value={rep} disabled={trouve} inputMode="numeric" aria-label="Numérateur de la somme" onChange={(e) => {
              setRep(e.target.value)
              if (lire(e.target.value) === total) { sons.juste(); if (dernier) onFait() }
            }} /></span><span>{n}</span></span>
          </p>
          {rep !== '' && !trouve && <p className="discret">Compte toutes les parts coloriées, les bleues puis les orange.</p>}
          {trouve && (
            <>
              <p><Riche texte={`Oui : ${frac(A, n)} + ${frac(B, n)} = ${frac(total, n)}. Avec des parts de même taille, on additionne les numérateurs. Le dénominateur, lui, ne change pas : il dit seulement la taille des parts.`} /></p>
              {dernier
                ? <p className="rationnels-defi">Pour additionner deux fractions, on les écrit d'abord avec le même dénominateur : un nombre qui est dans la table des deux dénominateurs.</p>
                : <button className="bouton" onClick={() => { setI(i + 1); setN(SOMMES[i + 1].depart); setRep('') }}>Somme suivante</button>}
            </>
          )}
        </div>
      )}
    </div>
  )
}

// ───────────── Mission 3 : le schéma en bande d'un problème ─────────────

const SCENARIOS: { a: Fr; b: Fr; depart: number }[] = [
  { a: [1, 4], b: [1, 3], depart: 4 },
  { a: [1, 2], b: [2, 5], depart: 5 },
]
const COULEURS = ['rgba(79, 216, 255, 0.28)', 'var(--vert)', 'var(--orange)']

export function Reservoir({ onFait }: Props) {
  const [i, setI] = useState(0)
  const [cases, setCases] = useState<number[]>(() => Array(SCENARIOS[0].depart).fill(0))
  const [pinceau, setPinceau] = useState(1)
  const { a, b } = SCENARIOS[i]
  const n = cases.length
  const dernier = i === SCENARIOS.length - 1
  const compte = (c: number[], qui: number) => c.filter((x) => x === qui).length
  const juste = (c: number[]) => compte(c, 1) * a[1] === a[0] * c.length && compte(c, 2) * b[1] === b[0] * c.length
  const fini = juste(cases)
  const c1 = compte(cases, 1), c2 = compte(cases, 2), reste = n - c1 - c2
  const possible = n % a[1] === 0 && n % b[1] === 0
  const X = 10, L = 620

  function peindre(j: number) {
    if (fini) return
    const suite = cases.map((x, m) => (m === j ? (x === pinceau ? 0 : pinceau) : x))
    setCases(suite)
    if (juste(suite)) { sons.juste(); if (dernier) onFait() } else sons.clic()
  }
  const etat = (nom: string, x: Fr, c: number) =>
    c * x[1] === x[0] * n ? `${nom} : ${c} part${c > 1 ? 's' : ''} sur ${n}, c'est bien ${f(x)} du réservoir.`
    : n % x[1] !== 0 ? `${nom} : avec ${n} parts, impossible de colorier exactement ${f(x)} du réservoir.`
    : `${nom} : ${c} part${c > 1 ? 's' : ''} sur ${n} pour l'instant. Il en faut ${f(x)} du réservoir.`

  return (
    <div>
      <p className="discret">Problème {i + 1} sur {SCENARIOS.length}</p>
      <p className="consigne"><Riche texte={`Le réservoir d'eau est plein. La serre en utilise ${f(a)} et l'équipage ${f(b)}. Quelle fraction du réservoir reste-t-il ?`} /></p>
      <Reglage texte="Découper le réservoir en" apres="parts égales" v={n} set={(v) => { setCases(Array(borne(v, 2, 12)).fill(0)); sons.clic() }} min={2} max={12} fige={fini} />
      <svg className="rationnels-svg" viewBox="0 0 640 86" role="img" aria-label="Le réservoir, découpé en parts égales">
        {cases.map((c, j) => (
          <rect key={j} x={X + (j * L) / n} y="8" width={L / n} height="70" fill={COULEURS[c]} className="rationnels-case" onClick={() => peindre(j)}>
            <title>{['Eau restante', 'Serre', 'Équipage'][c]}</title>
          </rect>
        ))}
        <rect x={X} y="8" width={L} height="70" className="rationnels-cadre" />
      </svg>
      {!fini && (
        <div className="rationnels-pinceaux">
          <span className="discret">Clique sur les parts pour les colorier. Pinceau :</span>
          <button className={`rationnels-pinceau vert ${pinceau === 1 ? 'actif' : ''}`} aria-pressed={pinceau === 1} onClick={() => setPinceau(1)}>Serre</button>
          <button className={`rationnels-pinceau orange ${pinceau === 2 ? 'actif' : ''}`} aria-pressed={pinceau === 2} onClick={() => setPinceau(2)}>Équipage</button>
        </div>
      )}
      <ul className="rationnels-etat">
        <li className={c1 * a[1] === a[0] * n ? 'ok' : ''}><Riche texte={etat('Serre', a, c1)} /></li>
        <li className={c2 * b[1] === b[0] * n ? 'ok' : ''}><Riche texte={etat('Équipage', b, c2)} /></li>
      </ul>
      {!fini && !possible && <p className="indice">Avec {n} parts, on ne peut pas représenter les deux fractions à la fois. Choisis un nombre de parts qui est dans la table de {a[1]} et dans la table de {b[1]}.</p>}
      {fini && (
        <div className="retour">
          <p><Riche texte={`Il reste ${reste} part${reste > 1 ? 's' : ''} sur ${n} : ${frac(reste, n)} du réservoir.`} /></p>
          <p><Riche texte={`Le calcul : 1 − ${f(a)} − ${f(b)} = ${frac(n, n)} − ${frac(c1, n)} − ${frac(c2, n)} = ${frac(reste, n)}.`} /></p>
          {dernier
            ? <p className="rationnels-defi">Le tout vaut 1. Un schéma en bande, un dénominateur commun, et le problème est résolu.</p>
            : <button className="bouton" onClick={() => { setI(i + 1); setCases(Array(SCENARIOS[i + 1].depart).fill(0)); setPinceau(1) }}>Problème suivant</button>}
        </div>
      )}
    </div>
  )
}

export const WIDGETS: Record<string, (p: Props) => ReactElement> = {
  'rationnels-mur': Mur, 'rationnels-duel': Duel, 'rationnels-addition': Addition, 'rationnels-reservoir': Reservoir,
}
