// Affichage d'une question, correction immédiate, et séance d'entraînement qui s'adapte à l'élève.

import { useEffect, useMemo, useRef, useState } from 'react'
import type { Mode, Question, Verdict } from '../moteur/types'
import { SERIE_ACQUIS, enregistrer, etatDe, lireMemoire, useMemoire } from '../moteur/memoire'
import { fmt, lire, melange, nb } from '../moteur/nombres'
import { lireCouple } from '../moteur/verif'
import { sons } from '../moteur/sons'
import { ERREURS, nomCourt, questionPour } from '../contenu'
import { DroiteGraduee, Riche, plat } from './base'
import { FigureVue } from './figures'

export function QuestionVue({ q, mode, onFini, sansRetour = false }: { q: Question; mode: Mode; onFini: (ok: boolean) => void; sansRetour?: boolean }) {
  const [rep, setRep] = useState('')
  const [den, setDen] = useState('')
  const [ordre, setOrdre] = useState<number[]>([])
  const [coches, setCoches] = useState<string[]>([])
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [indice, setIndice] = useState(false)
  const debut = useRef(Date.now())
  const champ = useRef<HTMLInputElement>(null)
  const suite = useRef<HTMLButtonElement>(null)

  useEffect(() => { champ.current?.focus() }, [])
  // En développement seulement : la question en cours est visible depuis la console, pour les tests automatiques.
  useEffect(() => { if (import.meta.env.DEV) (window as any).__question = q }, [q])
  useEffect(() => { if (verdict) suite.current?.focus() }, [verdict])

  const saisieNombre = q.kind === 'nombre' || q.kind === 'droite-lire'
  const entier = (t: string) => /^\s*[-−]?\d+\s*$/.test(t)
  const reponse =
    q.kind === 'ordre' ? ordre.join(';')
    : q.kind === 'multi' ? q.choix!.filter((c) => coches.includes(c)).join('|')
    : q.kind === 'fraction' ? (den.trim() === '' ? rep.trim() : `${rep.trim()}/${den.trim()}`)
    : rep
  const prete =
    q.kind === 'ordre' ? ordre.length === q.nombres!.length
    : saisieNombre ? lire(rep) !== null
    : q.kind === 'texte' ? rep.trim() !== ''
    : q.kind === 'fraction' ? entier(rep) && (den.trim() === '' || entier(den))
    : q.kind === 'multi' ? coches.length > 0
    : q.kind === 'droite-placer' || q.kind === 'point' ? rep !== ''
    : false

  function valider(r = reponse) {
    if (verdict) return
    const v = q.verifier(r)
    const lisible =
      q.kind === 'ordre' ? r.split(';').map((x) => fmt(Number(x))).join(' ; ')
      : q.kind === 'point' ? `(${r.split(';').map((x) => nb(Number(x))).join(' ; ')})`
      : q.kind === 'multi' ? r.split('|').join(' ; ')
      : saisieNombre && lire(r) !== null ? nb(lire(r)!)
      : r
    enregistrer({ obj: q.obj, gen: q.gen, ok: v.ok, err: v.ok ? undefined : v.err, ms: Date.now() - debut.current, mode, enonce: plat(`${q.consigne}${q.calcul ? ` ${q.calcul}` : ''}`), rep: plat(lisible), attendu: plat(q.attendu) })
    if (sansRetour) { sons.clic(); onFini(v.ok); return }
    v.ok ? sons.juste() : sons.faux()
    setVerdict(v)
  }

  const erreur = verdict && !verdict.ok ? ERREURS[verdict.err ?? 'calcul'] ?? ERREURS.calcul : null
  const pointChoisi = q.kind === 'point' && rep !== '' ? lireCouple(rep) : null
  const pointJuste = q.kind === 'point' && verdict && !verdict.ok ? lireCouple(q.solution ?? q.attendu) : null

  return (
    <div className={`question ${verdict ? (verdict.ok ? 'juste' : 'fausse') : ''}`}>
      <p className="consigne"><Riche texte={q.consigne} /></p>

      {q.figure && (
        <FigureVue
          figure={q.figure}
          placer={q.kind === 'point' && !verdict ? (pt) => { setRep(`${pt[0]};${pt[1]}`); sons.clic() } : undefined}
          marques={[
            ...(pointChoisi ? [{ p: pointChoisi, couleur: 'orange' as const, nom: 'ici ?' }] : []),
            ...(pointJuste ? [{ p: pointJuste, couleur: 'vert' as const, nom: 'ici' }] : []),
          ]}
        />
      )}

      {q.calcul && <p className="calcul"><Riche texte={q.calcul} /></p>}

      {(q.kind === 'droite-lire' || q.kind === 'droite-placer') && (
        <DroiteGraduee
          d={q.droite!}
          placer={q.kind === 'droite-placer' && !verdict ? (v) => { setRep(String(v)); sons.clic() } : undefined}
          reperes={[
            ...(q.kind === 'droite-placer' && rep !== '' ? [{ v: Number(rep), couleur: 'var(--orange)', nom: 'balise' }] : []),
            ...(q.kind === 'droite-placer' && verdict && !verdict.ok ? [{ v: lire(q.solution ?? q.attendu) ?? 0, couleur: 'var(--vert)', nom: 'ici' }] : []),
          ]}
        />
      )}

      {saisieNombre && (
        <form className="saisie" onSubmit={(e) => { e.preventDefault(); if (prete) valider() }}>
          <button type="button" className="touche" disabled={!!verdict} onClick={() => { setRep((r) => (/^\s*[-−]/.test(r) ? r.replace(/^\s*[-−]/, '') : `−${r}`)); champ.current?.focus() }} title="Changer le signe">±</button>
          <input ref={champ} value={rep} onChange={(e) => setRep(e.target.value)} disabled={!!verdict} inputMode="text" autoComplete="off" placeholder="Ta réponse" aria-label="Ta réponse" />
          {q.unite && <span className="unite">{q.unite}</span>}
          {!verdict && <button className="bouton" disabled={!prete}>Valider</button>}
        </form>
      )}

      {q.kind === 'texte' && (
        <form className="saisie texte" onSubmit={(e) => { e.preventDefault(); if (prete) valider() }}>
          <input ref={champ} value={rep} onChange={(e) => setRep(e.target.value)} disabled={!!verdict} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder={q.aide ?? 'Ta réponse'} aria-label="Ta réponse" />
          {q.unite && <span className="unite">{q.unite}</span>}
          {!verdict && <button className="bouton" disabled={!prete}>Valider</button>}
          {q.touches && !verdict && (
            <div className="touches">
              {q.touches.map((t) => <button type="button" key={t} className="touche" onClick={() => { setRep((r) => r + t); champ.current?.focus() }}>{t}</button>)}
              <button type="button" className="touche" title="Effacer le dernier caractère" onClick={() => { setRep((r) => r.slice(0, -1)); champ.current?.focus() }}>⌫</button>
            </div>
          )}
        </form>
      )}

      {q.kind === 'fraction' && (
        <form className="saisie" onSubmit={(e) => { e.preventDefault(); if (prete) valider() }}>
          <span className="frac saisie-frac">
            <input ref={champ} value={rep} onChange={(e) => setRep(e.target.value)} disabled={!!verdict} inputMode="numeric" autoComplete="off" aria-label="Numérateur" />
            <input value={den} onChange={(e) => setDen(e.target.value)} disabled={!!verdict} inputMode="numeric" autoComplete="off" aria-label="Dénominateur" />
          </span>
          {q.unite && <span className="unite">{q.unite}</span>}
          {!verdict && <button className="bouton" disabled={!prete}>Valider</button>}
        </form>
      )}

      {q.kind === 'qcm' && (
        <div className={`choix ${q.choix!.length === 2 ? 'deux' : ''}`}>
          {q.choix!.map((c) => (
            <button key={c} disabled={!!verdict} className={`choix-btn ${verdict && c === (q.solution ?? q.attendu) ? 'bon' : ''} ${verdict && rep === c && !verdict.ok ? 'mauvais' : ''}`} onClick={() => { setRep(c); valider(c) }}>
              <Riche texte={c} />
            </button>
          ))}
        </div>
      )}

      {q.kind === 'multi' && (
        <>
          <p className="discret">Plusieurs réponses sont possibles : coche toutes les bonnes.</p>
          <div className="choix">
            {q.choix!.map((c) => {
              const bonnes = (q.solution ?? q.attendu).split('|')
              return (
                <button key={c} disabled={!!verdict} aria-pressed={coches.includes(c)} className={`choix-btn ${coches.includes(c) ? 'choisi' : ''} ${verdict && bonnes.includes(c) ? 'bon' : ''} ${verdict && coches.includes(c) && !bonnes.includes(c) ? 'mauvais' : ''}`} onClick={() => { setCoches(coches.includes(c) ? coches.filter((x) => x !== c) : [...coches, c]); sons.clic() }}>
                  <Riche texte={c} />
                </button>
              )
            })}
          </div>
          {!verdict && <button className="bouton" disabled={!prete} onClick={() => valider()}>Valider</button>}
        </>
      )}

      {q.kind === 'ordre' && (
        <div className="ordre">
          <div className="ordre-ligne">
            {q.nombres!.map((v) => (
              <button key={v} className="jeton" disabled={!!verdict || ordre.includes(v)} onClick={() => { setOrdre([...ordre, v]); sons.clic() }}>{nb(v)}</button>
            ))}
          </div>
          <div className="ordre-ligne rangee">
            {ordre.length === 0 && <span className="discret">Clique sur les nombres dans le bon ordre.</span>}
            {ordre.map((v, i) => (
              <button key={v} className="jeton pose" disabled={!!verdict} onClick={() => setOrdre(ordre.filter((x) => x !== v))} title="Retirer">
                {i > 0 && <i>{q.attendu.includes('>') ? '>' : '<'}</i>}{nb(v)}
              </button>
            ))}
          </div>
          {!verdict && <button className="bouton" disabled={!prete} onClick={() => valider()}>Valider</button>}
        </div>
      )}

      {q.kind === 'droite-placer' && !verdict && <button className="bouton" disabled={!prete} onClick={() => valider()}>Valider la position</button>}
      {q.kind === 'point' && !verdict && (
        <div className="pied">
          <span className="discret">{rep === '' ? 'Clique sur la figure pour poser ton point.' : 'Tu peux cliquer ailleurs pour le déplacer.'}</span>
          <button className="bouton" disabled={!prete} onClick={() => valider()}>Valider la position</button>
        </div>
      )}

      {!verdict && q.indice && !sansRetour && (
        indice ? <p className="indice">Indice : <Riche texte={q.indice} /></p> : <button className="lien" onClick={() => setIndice(true)}>Besoin d'un indice ?</button>
      )}

      {verdict && (
        <div className="retour" aria-live="polite">
          {verdict.ok ? (
            <p className="retour-titre">Exact !</p>
          ) : (
            <>
              <p className="retour-titre"><Riche texte={erreur!.titre} /></p>
              <p><Riche texte={erreur!.conseil} /></p>
              <p><b>La bonne réponse :</b> <Riche texte={q.kind === 'multi' ? q.attendu.split('|').join(' ; ') : q.attendu} /></p>
            </>
          )}
          <p className="explication"><Riche texte={q.explication} /></p>
          <button ref={suite} className="bouton" onClick={() => onFini(verdict.ok)}>{verdict.ok ? 'Continuer' : 'J\'ai compris'}</button>
        </div>
      )}
    </div>
  )
}

/** Niveau de difficulté d'une question d'après le nombre de bonnes réponses d'affilée. */
const niveauPour = (serie: number) => (serie <= 1 ? 1 : serie === 2 ? 2 : 3)

interface Fin { questions: number; justes: number; acquis: string[]; aRevoir: string[] }

/**
 * Séance d'entraînement : on travaille chaque objectif jusqu'à ce qu'il soit acquis
 * (plusieurs bonnes réponses d'affilée, de plus en plus difficiles), puis on mélange tout.
 */
export function Entrainement({ objectifs, mode = 'mission', onFini, max = 30 }: { objectifs: string[]; mode?: Mode; onFini: (f: Fin) => void; max?: number }) {
  const m = useMemoire()
  const [cle, setCle] = useState(0)
  const compte = useRef({ questions: 0, justes: 0, parObj: {} as Record<string, number>, mixtes: 0 })
  const [fini, setFini] = useState<Fin | null>(null)

  const termine = (obj: string, mem = lireMemoire()) => etatDe(mem, obj).niveau >= 2 && (compte.current.parObj[obj] ?? 0) >= 2

  const question = useMemo(() => {
    const mem = lireMemoire()
    const restant = objectifs.find((o) => !termine(o, mem))
    const obj = restant ?? melange(objectifs)[0]
    return questionPour(obj, niveauPour(etatDe(mem, obj).serie))
    // eslint-disable-next-line
  }, [cle])

  function suite(ok: boolean) {
    const c = compte.current
    c.questions++
    if (ok) { c.justes++; c.parObj[question.obj] = (c.parObj[question.obj] ?? 0) + 1 }
    const tousFinis = objectifs.every((o) => termine(o))
    if (tousFinis) c.mixtes++
    const assezDeMelange = c.mixtes > Math.min(3, objectifs.length + 1)
    if ((tousFinis && assezDeMelange) || c.questions >= max) {
      const mem = lireMemoire()
      const f = { questions: c.questions, justes: c.justes, acquis: objectifs.filter((o) => etatDe(mem, o).niveau >= 2), aRevoir: objectifs.filter((o) => etatDe(mem, o).niveau < 2) }
      sons.victoire()
      setFini(f)
    } else setCle((k) => k + 1)
  }

  if (fini)
    return (
      <div className="panneau centre">
        <h3>{fini.aRevoir.length === 0 ? 'Objectifs atteints !' : 'On s\'arrête là pour aujourd\'hui'}</h3>
        <p className="grand">{fini.justes} bonnes réponses sur {fini.questions}</p>
        {fini.aRevoir.length > 0 && <p>Ces points reviendront à l'échauffement des prochains jours : {fini.aRevoir.map(nomCourt).join(' ; ')}.</p>}
        <button className="bouton" onClick={() => onFini(fini)}>Continuer</button>
      </div>
    )

  return (
    <div>
      <div className="suivi">
        {objectifs.map((o) => {
          const e = etatDe(m, o)
          return (
            <div key={o} className={`suivi-obj ${o === question.obj ? 'actif' : ''} ${e.niveau >= 2 ? 'ok' : ''}`}>
              <span>{nomCourt(o)}</span>
              <span className="points">{Array.from({ length: SERIE_ACQUIS }, (_, i) => <i key={i} className={e.niveau >= 2 || i < e.serie ? 'plein' : ''} />)}</span>
            </div>
          )
        })}
      </div>
      <QuestionVue key={cle} q={question} mode={mode} onFini={suite} />
    </div>
  )
}
