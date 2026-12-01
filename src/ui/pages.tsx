// Les grands écrans : accueil, carte des mondes, chapitre, test de départ, échauffement, révision ciblée.

import { useMemo, useRef, useState } from 'react'
import { CHAPITRES_OUVERTS, MONDES, PROGRAMME, chapitrePar, nomCourt, peutQuestionner, questionPour } from '../contenu'
import { aReviser, enregistrer, etatDe, gagnerXp, modifier, serieDeJours, useMemoire } from '../moteur/memoire'
import { aujourdhui, melange } from '../moteur/nombres'
import { sons } from '../moteur/sons'
import type { Memoire, Profil, Question } from '../moteur/types'
import { envoyerMaintenant, reessayer, useDepartPermis, useSansSauvegarde } from '../moteur/enligne'
import { Barre, NIVEAUX, Pastille, Photo, aller, urlPhoto } from './base'
import { Entrainement, QuestionVue } from './questions'

const BASES = [
  { id: 'mars-globe', nom: 'Mars' },
  { id: 'saturne', nom: 'Saturne' },
  { id: 'jupiter', nom: 'Jupiter' },
  { id: 'terre', nom: 'Terre' },
  { id: 'europe-lune', nom: 'Europe' },
]

/**
 * Création du profil : prénom et base de départ.
 * « creer » : ce qu'on fait du profil (version en ligne : un nouveau profil sur le serveur) ; sans lui, il est écrit dans la mémoire ouverte.
 * « avertir » : un message d'alerte selon le prénom tapé (un profil du même nom existe déjà).
 */
export function Accueil({ creer, retour, avertir }: { creer?: (p: Profil) => void; retour?: () => void; avertir?: (prenom: string) => string | null } = {}) {
  const [prenom, setPrenom] = useState('')
  const [base, setBase] = useState('mars-globe')
  const pret = prenom.trim().length >= 2
  const alerte = pret ? avertir?.(prenom) : null
  return (
    <div className="accueil" style={{ backgroundImage: `linear-gradient(rgba(7,11,26,.15), rgba(7,11,26,.6)), url(${urlPhoto('ia-academie')})` }}>
      <div className="accueil-carte">
        <p className="surtitre">Mathématiques · classe de 5e</p>
        <h1>Académie Kepler</h1>
        <p>Deviens éclaireur du Système solaire. Chaque mission t'apprend une partie du programme de maths, et le logiciel se souvient de tout ce que tu sais faire.</p>
        <form onSubmit={(e) => {
          e.preventDefault()
          if (!pret) return
          const profil: Profil = { prenom: prenom.trim(), base, creeLe: Date.now() }
          if (creer) creer(profil)
          else modifier((m) => { m.profil = profil })
          sons.victoire()
          aller('carte')
        }}>
          <label className="champ">Ton prénom
            <input value={prenom} onChange={(e) => setPrenom(e.target.value)} autoFocus maxLength={20} />
          </label>
          <p className="champ-titre">Choisis ta base de départ</p>
          <div className="bases">
            {BASES.map((b) => (
              <button type="button" key={b.id} className={`base ${base === b.id ? 'choisie' : ''}`} onClick={() => setBase(b.id)}>
                <img src={urlPhoto(b.id)} alt="" /><span>{b.nom}</span>
              </button>
            ))}
          </div>
          {alerte && <p className="indice">{alerte}</p>}
          <button className="bouton grand" disabled={!pret}>Entrer à l'Académie</button>
        </form>
        {retour && <div className="pied"><button className="lien" onClick={retour}>← Revenir à la liste des profils</button></div>}
      </div>
    </div>
  )
}

/** À la place d'une activité qu'on ouvre alors que la sauvegarde en ligne est en panne. */
export function DepartBloque({ quoi }: { quoi: string }) {
  return (
    <div className="page"><div className="panneau centre">
      <p className="surtitre">Connexion perdue</p>
      <h2>Attends le retour de la connexion pour commencer {quoi}</h2>
      <p>Ta progression n'est plus enregistrée en ligne. Elle est bien gardée sur cet ordinateur, mais il vaut mieux ne pas avancer davantage sans sauvegarde.</p>
      <div className="pied" style={{ justifyContent: 'center' }}>
        <button className="bouton" onClick={reessayer}>Réessayer</button>
        <button className="bouton secondaire" onClick={() => aller('carte')}>Retour à la carte</button>
      </div>
    </div></div>
  )
}

/** Progression d'un chapitre : nombre d'objectifs officiels acquis ou maîtrisés. */
function avancement(m: Memoire, objectifs: { id: string }[]) {
  return objectifs.filter((o) => etatDe(m, o.id).niveau >= 2).length
}

/** Date de la dernière activité de l'élève dans un chapitre (0 s'il n'y a jamais travaillé). */
function activite(m: Memoire, chap: string): number {
  const c = CHAPITRES_OUVERTS[chap]
  return Math.max(m.diagnostics[chap]?.t ?? 0, ...c.missions.map((x) => (m.missions[x.id] ? m.missions[x.id].finieLe ?? 1 : 0)))
}
const chapitresCommences = (m: Memoire) => Object.keys(CHAPITRES_OUVERTS).filter((c) => activite(m, c) > 0)

/** La mission à proposer : d'abord une mission commencée, puis la suite du chapitre travaillé le plus récemment. */
function prochaineMission(m: Memoire) {
  const ordre = Object.entries(CHAPITRES_OUVERTS).sort((a, b) => activite(m, b[0]) - activite(m, a[0]))
  for (const [chap, c] of ordre) {
    const enCours = c.missions.find((x) => m.missions[x.id] && !m.missions[x.id].finie)
    if (enCours) return { chap, mission: enCours, enCours: true }
  }
  for (const [chap, c] of ordre) {
    const enCours = c.missions.find((x) => m.missions[x.id] && !m.missions[x.id].finie)
    const suivante = enCours ?? c.missions.find((x) => !m.missions[x.id]?.finie)
    if (suivante) return { chap, mission: suivante, enCours: !!enCours }
  }
  return null
}

export function Carte() {
  const m = useMemoire()
  const jour = m.jours[aujourdhui()]
  const suite = prochaineMission(m)
  const dues = aReviser(m).filter(peutQuestionner).length
  const [ouvert, setOuvert] = useState<string | null>('nombres-et-calculs')
  const bloque = useSansSauvegarde()
  return (
    <div className="page">
      <section className="jour">
        <div>
          <p className="surtitre">Ta séance du jour</p>
          <h1>Bonjour {m.profil?.prenom}</h1>
        </div>
        {bloque && <p className="indice">Pas de connexion : ta progression n'est plus enregistrée en ligne. Pour ne rien perdre, tu ne peux pas commencer de mission, d'échauffement ni de test tant que la connexion n'est pas revenue. Clique sur « Réessayer » en haut de la page.</p>}
        <div className="jour-etapes">
          <button className={`jour-etape ${jour?.echauffement ? 'faite' : ''}`} disabled={bloque} onClick={() => aller('echauffement')}>
            <b>1 · Échauffement</b>
            <span>{jour?.echauffement ? 'Fait aujourd\'hui' : `5 minutes${dues ? ` · ${dues} notion${dues > 1 ? 's' : ''} à réviser` : ''}`}</span>
          </button>
          {suite ? (
            <button className="jour-etape" disabled={bloque} onClick={() => aller(m.diagnostics[suite.chap] || suite.enCours ? `mission/${suite.mission.id}` : `chapitre/${suite.chap}`)}>
              <b>2 · {suite.enCours ? 'Reprendre' : 'Mission'} : {suite.mission.titre}</b>
              <span>Environ {suite.mission.duree} minutes</span>
            </button>
          ) : (
            <div className="jour-etape faite"><b>2 · Toutes les missions sont finies</b><span>De nouveaux chapitres arrivent.</span></div>
          )}
          <button className="jour-etape" onClick={() => aller('carnet')}>
            <b>3 · Carnet de chercheur</b>
            <span>Tes textes, tes erreurs utiles, tes cartes</span>
          </button>
        </div>
      </section>

      <h2 className="titre-section">Les cinq mondes du programme</h2>
      <p className="discret">Tu peux explorer les chapitres dans l'ordre que tu veux.</p>
      <div className="mondes">
        {PROGRAMME.map((partie) => {
          const w = MONDES[partie.id]
          const total = partie.chapitres.reduce((s, c) => s + c.objectifs.length, 0)
          const acquis = partie.chapitres.reduce((s, c) => s + avancement(m, c.objectifs), 0)
          return (
            <article key={partie.id} className={`monde ${ouvert === partie.id ? 'ouvert' : ''}`}>
              <button className="monde-tete" onClick={() => setOuvert(ouvert === partie.id ? null : partie.id)}>
                <img src={urlPhoto(w.image)} alt="" />
                <div>
                  <span className="surtitre">{w.monde}</span>
                  <h3>{w.court}</h3>
                  <Barre valeur={acquis} max={total} />
                  <span className="discret">{acquis} objectif{acquis > 1 ? 's' : ''} acquis sur {total}</span>
                </div>
              </button>
              {ouvert === partie.id && (
                <div className="monde-chapitres">
                  {partie.chapitres.map((c) => {
                    const pret = c.id in CHAPITRES_OUVERTS
                    return (
                      <button key={c.id} className={`chapitre-lien ${pret ? 'pret' : ''}`} onClick={() => aller(`chapitre/${c.id}`)}>
                        <b>{c.titre}</b>
                        <span>{pret ? `${avancement(m, c.objectifs)}/${c.objectifs.length} objectifs · ouvert` : `${c.objectifs.length} objectifs · en construction`}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}

export function ChapitreVue({ id }: { id: string }) {
  const m = useMemoire()
  const trouve = chapitrePar(id)
  if (!trouve) return <div className="page"><div className="panneau">Chapitre introuvable.</div></div>
  const { chapitre, partie } = trouve
  const ouvert = CHAPITRES_OUVERTS[id]
  const diag = m.diagnostics[id]
  return (
    <div className="page">
      <button className="lien" onClick={() => aller('carte')}>← Carte des mondes</button>
      <header className="chapitre-tete" style={{ backgroundImage: `linear-gradient(90deg, rgba(7,11,26,.95) 35%, rgba(7,11,26,.25)), url(${urlPhoto(ouvert?.image ?? MONDES[partie.id].image)})` }}>
        <p className="surtitre">{MONDES[partie.id].monde} · {partie.titre}</p>
        <h1>{chapitre.titre}</h1>
        <p>{ouvert?.pitch ?? 'Ce chapitre est en construction. Voici déjà ce que tu y apprendras.'}</p>
        {ouvert && (
          <div className="pied">
            {!diag ? <button className="bouton" onClick={() => aller(`test/${id}`)}>Commencer par le test de départ (10 min)</button> : <span className="discret">Test de départ : {diag.score}/{diag.total}</span>}
          </div>
        )}
      </header>

      {ouvert && (
        <>
          <h2 className="titre-section">Les missions</h2>
          <div className="missions">
            {ouvert.missions.map((mi) => {
              const e = m.missions[mi.id]
              return (
                <button key={mi.id} className={`mission-carte ${e?.finie ? 'finie' : ''}`} onClick={() => aller(`mission/${mi.id}`)}>
                  <Photo nom={mi.image} credit={false} />
                  <div className="mission-corps">
                    <span className="surtitre">Mission {mi.numero} · {mi.duree} min{e?.finie ? ' · terminée' : e ? ' · en cours' : ''}</span>
                    <h3>{mi.titre}</h3>
                    <p>{mi.accroche}</p>
                    <div className="pastilles">{mi.objectifs.map((o) => <Pastille key={o} niveau={etatDe(m, o).niveau} />)}</div>
                  </div>
                </button>
              )
            })}
          </div>
          <p className="discret"><a href="#/fiches">Toutes les fiches à imprimer du chapitre</a></p>
        </>
      )}

      <h2 className="titre-section">Les objectifs officiels du programme</h2>
      <div className="legende">{NIVEAUX.map((n, i) => <span key={n.nom}><Pastille niveau={i} /> {n.nom}</span>)}</div>
      <ul className="objectifs">
        {chapitre.objectifs.map((o) => (
          <li key={o.id}>
            <Pastille niveau={etatDe(m, o.id).niveau} />
            <div><b>{o.titre}</b>{o.detail && <span>{o.detail}</span>}</div>
          </li>
        ))}
      </ul>
      {chapitre.prolongements && <p className="discret">Pour aller plus loin : {chapitre.prolongements}</p>}
    </div>
  )
}

export function TestDeDepart({ id }: { id: string }) {
  const ouvert = CHAPITRES_OUVERTS[id]
  const questions = useMemo<Question[]>(() => ouvert?.test() ?? [], [id])
  const [i, setI] = useState(-1)
  const justes = useRef(0)
  const debut = useRef(Date.now())
  const bloque = useSansSauvegarde()
  if (!ouvert) return <div className="page"><div className="panneau">Pas de test pour ce chapitre.</div></div>

  function suite(ok: boolean) {
    if (ok) justes.current++
    debut.current = Date.now()
    if (i + 1 >= questions.length) {
      modifier((m) => { m.diagnostics[id] = { t: Date.now(), score: justes.current, total: questions.length }; gagnerXp(m, 30) })
      envoyerMaintenant()
    }
    setI(i + 1)
  }

  // Le test n'a pas commencé et la sauvegarde est en panne : on attend la connexion.
  if (i === -1 && bloque) return <DepartBloque quoi="le test de départ" />
  if (i === -1)
    return (
      <div className="page"><div className="panneau centre">
        <p className="surtitre">Test de départ</p>
        <h1>D'où pars-tu ?</h1>
        <p>Dix questions pour savoir ce que tu sais déjà. Ce n'est pas noté : le logiciel s'en sert pour t'éviter de refaire ce que tu maîtrises.</p>
        <p>Pas de correction pendant le test. Si tu n'as pas encore appris quelque chose, clique sur « Je ne sais pas encore » : c'est une réponse honnête, et c'est utile.</p>
        <button className="bouton" onClick={() => { debut.current = Date.now(); setI(0) }}>C'est parti</button>
      </div></div>
    )

  if (i >= questions.length)
    return (
      <div className="page"><div className="panneau centre">
        <p className="surtitre">Test terminé</p>
        <h1>{justes.current} sur {questions.length}</h1>
        <p>{justes.current >= 8 ? 'Tu connais déjà une bonne partie du chapitre : les missions iront vite, et tu pourras te concentrer sur les défis.' : justes.current >= 4 ? 'Tu as déjà des bases. Les missions vont consolider ce qui est fragile.' : 'Tout est à découvrir, et c\'est très bien : les missions sont faites pour ça.'}</p>
        <button className="bouton" onClick={() => aller(`chapitre/${id}`)}>Voir les missions</button>
      </div></div>
    )

  const q = questions[i]
  return (
    <div className="page"><div className="panneau">
      <p className="surtitre">Test de départ · question {i + 1} sur {questions.length}</p>
      <Barre valeur={i} max={questions.length} />
      <QuestionVue key={i} q={q} mode="diagnostic" sansRetour onFini={suite} />
      <button className="lien" onClick={() => {
        enregistrer({ obj: q.obj, gen: q.gen, ok: false, ms: Date.now() - debut.current, mode: 'diagnostic', enonce: `${q.consigne}${q.calcul ? ` ${q.calcul}` : ''}`, rep: 'Je ne sais pas encore', attendu: q.attendu })
        suite(false)
      }}>Je ne sais pas encore</button>
    </div></div>
  )
}

/** Les questions de l'échauffement : automatismes, révisions arrivées à échéance, notions en cours. */
function composerEchauffement(m: Memoire): Question[] {
  const commences = chapitresCommences(m)
  const autos = (commences.length ? commences : Object.keys(CHAPITRES_OUVERTS).slice(0, 2)).flatMap((c) => CHAPITRES_OUVERTS[c].automatismes)
  const dues = aReviser(m).filter((o) => peutQuestionner(o) && !autos.includes(o))
  const enCours = Object.entries(m.objectifs).filter(([o, e]) => e.niveau === 1 && peutQuestionner(o) && !autos.includes(o)).map(([o]) => o)
  const acquis = Object.entries(m.objectifs).filter(([o, e]) => e.niveau >= 2 && peutQuestionner(o) && !autos.includes(o)).map(([o]) => o)
  const choisis = [...dues.slice(0, 4), ...melange(enCours).slice(0, 2), ...melange(acquis).slice(0, 2)].filter((o, i, t) => t.indexOf(o) === i).slice(0, 5)
  const liste = [...melange(autos).slice(0, 2), ...choisis]
  while (liste.length < 5) liste.push(autos[liste.length % autos.length])
  return melange(liste).map((o) => questionPour(o, Math.min(3, 1 + Math.floor(etatDe(m, o).serie / 2))))
}

export function Echauffement() {
  const m = useMemoire()
  const questions = useMemo(() => composerEchauffement(m), [])
  const [i, setI] = useState(0)
  const justes = useRef(0)
  const permis = useDepartPermis()
  const serie = serieDeJours(m)
  if (!permis) return <DepartBloque quoi="l'échauffement" />
  if (i >= questions.length)
    return (
      <div className="page"><div className="panneau centre">
        <Photo nom="ia-echauffement" className="bilan-photo" />
        <p className="surtitre">Échauffement terminé</p>
        <h1>{justes.current} sur {questions.length}</h1>
        <p>{serie > 1 ? `${serie} jours d'affilée : la régularité, c'est le secret des champions.` : 'Reviens demain : cinq minutes par jour valent mieux qu\'une heure par semaine.'}</p>
        <button className="bouton" onClick={() => aller('carte')}>Retour à la carte</button>
      </div></div>
    )
  return (
    <div className="page"><div className="panneau">
      <Photo nom="ia-echauffement" className="bandeau" credit={false} />
      <p className="surtitre">Échauffement · question {i + 1} sur {questions.length}</p>
      <Barre valeur={i} max={questions.length} couleur="var(--orange)" />
      <p className="discret">{nomCourt(questions[i].obj)}</p>
      <QuestionVue key={i} q={questions[i]} mode="echauffement" onFini={(ok) => {
        if (ok) justes.current++
        if (i + 1 >= questions.length) { modifier((mem) => { const j = aujourdhui(); mem.jours[j] ??= { sec: 0, xp: 0 }; if (!mem.jours[j].echauffement) { mem.jours[j].echauffement = true; gagnerXp(mem, 15) } }); envoyerMaintenant(); sons.victoire() }
        setI(i + 1)
      }} />
    </div></div>
  )
}

export function Revision({ obj }: { obj: string }) {
  const [fini, setFini] = useState(false)
  if (!peutQuestionner(obj)) return <div className="page"><div className="panneau">Pas encore d'exercices pour ce point.</div></div>
  return (
    <div className="page"><div className="panneau">
      <button className="lien" onClick={() => history.back()}>← Retour</button>
      <p className="surtitre">Entraînement ciblé</p>
      <h2>{nomCourt(obj)}</h2>
      {fini ? <button className="bouton" onClick={() => history.back()}>Terminé · retour</button> : <Entrainement objectifs={[obj]} mode="echauffement" max={12} onFini={() => setFini(true)} />}
    </div></div>
  )
}
