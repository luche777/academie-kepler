// Affichage d'une question, correction immédiate, et séance d'entraînement qui s'adapte à l'élève.

import { useEffect, useMemo, useRef, useState } from 'react'
import type { Mode, Question, Verdict } from '../moteur/types'
import { SERIE_ACQUIS, enregistrer, etatDe, lireMemoire, useMemoire } from '../moteur/memoire'
import { fmt, lire, melange } from '../moteur/nombres'
import { sons } from '../moteur/sons'
import { ERREURS, nomCourt, questionPour } from '../contenu'
import { DroiteGraduee } from './base'

export function QuestionVue({ q, mode, onFini, sansRetour = false }: { q: Question; mode: Mode; onFini: (ok: boolean) => void; sansRetour?: boolean }) {
  const [rep, setRep] = useState('')
  const [ordre, setOrdre] = useState<number[]>([])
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
  const reponse = q.kind === 'ordre' ? ordre.join(';') : rep
  const prete =
    q.kind === 'ordre' ? ordre.length === q.nombres!.length
    : saisieNombre ? lire(rep) !== null
    : q.kind === 'droite-placer' ? rep !== ''
    : false

  function valider(r = reponse) {
    if (verdict) return
    const v = q.verifier(r)
    const lisible = q.kind === 'ordre' ? r.split(';').map((x) => fmt(Number(x))).join(' ; ') : lire(r) !== null ? fmt(lire(r)!) : r
    enregistrer({ obj: q.obj, gen: q.gen, ok: v.ok, err: v.ok ? undefined : v.err, ms: Date.now() - debut.current, mode, enonce: `${q.consigne}${q.calcul ? ` ${q.calcul}` : ''}`, rep: lisible, attendu: q.attendu })
    if (sansRetour) { sons.clic(); onFini(v.ok); return }
    v.ok ? sons.juste() : sons.faux()
    setVerdict(v)
  }

  const erreur = verdict && !verdict.ok ? ERREURS[verdict.err ?? 'calcul'] ?? ERREURS.calcul : null

  return (
    <div className={`question ${verdict ? (verdict.ok ? 'juste' : 'fausse') : ''}`}>
      <p className="consigne">{q.consigne}</p>
      {q.calcul && <p className="calcul">{q.calcul}</p>}

      {(q.kind === 'droite-lire' || q.kind === 'droite-placer') && (
        <DroiteGraduee
          d={q.droite!}
          placer={q.kind === 'droite-placer' && !verdict ? (v) => { setRep(String(v)); sons.clic() } : undefined}
          reperes={[
            ...(q.kind === 'droite-placer' && rep !== '' ? [{ v: Number(rep), couleur: 'var(--orange)', nom: 'balise' }] : []),
            ...(q.kind === 'droite-placer' && verdict && !verdict.ok ? [{ v: lire(q.attendu) ?? 0, couleur: 'var(--vert)', nom: 'ici' }] : []),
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

      {q.kind === 'qcm' && (
        <div className={`choix ${q.choix!.length === 2 ? 'deux' : ''}`}>
          {q.choix!.map((c) => (
            <button key={c} disabled={!!verdict} className={`choix-btn ${verdict && c === q.attendu.replace(/^.* ([<>]) .*$/, '$1') ? 'bon' : ''} ${verdict && c === q.attendu ? 'bon' : ''} ${verdict && rep === c && !verdict.ok ? 'mauvais' : ''}`} onClick={() => { setRep(c); valider(c) }}>
              {c}
            </button>
          ))}
        </div>
      )}

      {q.kind === 'ordre' && (
        <div className="ordre">
          <div className="ordre-ligne">
            {q.nombres!.map((v) => (
              <button key={v} className="jeton" disabled={!!verdict || ordre.includes(v)} onClick={() => { setOrdre([...ordre, v]); sons.clic() }}>{fmt(v)}</button>
            ))}
          </div>
          <div className="ordre-ligne rangee">
            {ordre.length === 0 && <span className="discret">Clique sur les nombres dans le bon ordre.</span>}
            {ordre.map((v, i) => (
              <button key={v} className="jeton pose" disabled={!!verdict} onClick={() => setOrdre(ordre.filter((x) => x !== v))} title="Retirer">
                {i > 0 && <i>{q.attendu.includes('<') ? '<' : '>'}</i>}{fmt(v)}
              </button>
            ))}
          </div>
          {!verdict && <button className="bouton" disabled={!prete} onClick={() => valider()}>Valider</button>}
        </div>
      )}

      {q.kind === 'droite-placer' && !verdict && <button className="bouton" disabled={!prete} onClick={() => valider()}>Valider la position</button>}

      {!verdict && q.indice && !sansRetour && (
        indice ? <p className="indice">Indice : {q.indice}</p> : <button className="lien" onClick={() => setIndice(true)}>Besoin d'un indice ?</button>
      )}

      {verdict && (
        <div className="retour" aria-live="polite">
          {verdict.ok ? (
            <p className="retour-titre">Exact !</p>
          ) : (
            <>
              <p className="retour-titre">{erreur!.titre}</p>
              <p>{erreur!.conseil}</p>
              <p><b>La bonne réponse :</b> {q.attendu}</p>
            </>
          )}
          <p className="explication">{q.explication}</p>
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
