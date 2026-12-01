// Le déroulé d'une mission : récit, découverte, trace écrite, entraînement, défis d'expression, bilan.

import { useEffect, useRef, useState, type ReactElement } from 'react'
import confetti from 'canvas-confetti'
import { CARTES, WIDGETS, missionPar, chapitreDeMission, nomCourt } from '../contenu'
import { etatDe, gagnerXp, modifier, useMemoire } from '../moteur/memoire'
import { lire } from '../moteur/nombres'
import { compterMots, relire } from '../moteur/relecture'
import { sauverAudio } from '../moteur/audio'
import { sons } from '../moteur/sons'
import type { Etape, Retour } from '../moteur/types'
import { Pastille, Photo, Riche, aller, urlPhoto } from './base'
import { FigureVue } from './figures'
import { Entrainement } from './questions'
import { EN_LIGNE, envoyerMaintenant, reessayer, useDepartPermis, useEnLigne } from '../moteur/enligne'
import { DepartBloque } from './pages'

type PropsEtape<T> = { e: T; mission: string; suivant: () => void }
type De<K extends Etape['type']> = Extract<Etape, { type: K }>

function Recit({ e, suivant }: PropsEtape<De<'recit'>>) {
  const prenom = useMemoire().profil?.prenom ?? ''
  return (
    <div className="recit">
      <Photo nom={e.image} className="recit-photo" />
      <div className="recit-texte">
        <p className="transmission"><img src={urlPhoto('ia-hypatie')} alt="" /><span>Transmission de la commandante Hypatie</span></p>
        <h2>{e.titre}</h2>
        {e.texte.map((t, i) => <p key={i}><Riche texte={t.replace('{prenom}', prenom)} /></p>)}
        <button className="bouton" autoFocus onClick={suivant}>Continuer</button>
      </div>
    </div>
  )
}

function Decouverte({ e, suivant }: PropsEtape<De<'decouverte'>>) {
  const [fait, setFait] = useState(false)
  const Widget = WIDGETS[e.widget]
  return (
    <div className="panneau">
      <p className="surtitre">Découverte</p>
      <h2>{e.titre}</h2>
      <p className="consigne"><Riche texte={e.consigne} /></p>
      {Widget ? <Widget onFait={() => setFait(true)} /> : <p className="indice">Cette manipulation n'est pas disponible. <button className="lien" onClick={() => setFait(true)}>Passer</button></p>}
      <div className="pied"><button className="bouton" disabled={!fait} onClick={suivant}>{fait ? 'Continuer' : 'Termine la manipulation pour continuer'}</button></div>
    </div>
  )
}

function Retenir({ e, suivant }: PropsEtape<De<'retenir'>>) {
  const deja = !!useMemoire().papier[`cahier:${e.id}`]
  const [coche, setCoche] = useState(deja)
  return (
    <div className="panneau">
      <p className="surtitre">À retenir · dans ton cahier de leçons</p>
      <div className="lecon">
        <h2>{e.titre}</h2>
        <ul>{e.points.map((p) => <li key={p}><Riche texte={p} /></li>)}</ul>
        {e.figure && <div className="lecon-figure"><FigureVue figure={e.figure} /></div>}
        <div className="exemples">{e.exemples.map((x) => <span key={x}><Riche texte={x} /></span>)}</div>
      </div>
      <label className="case">
        <input type="checkbox" checked={coche} onChange={(ev) => setCoche(ev.target.checked)} />
        J'ai recopié cet encadré dans mon cahier, à la main, en soignant l'écriture.
      </label>
      <div className="pied">
        <button className="bouton" disabled={!coche} onClick={() => {
          if (!deja) modifier((m) => { m.papier[`cahier:${e.id}`] = Date.now(); gagnerXp(m, 10) })
          suivant()
        }}>Continuer</button>
      </div>
    </div>
  )
}

function EtapeEntrainement({ e, suivant }: PropsEtape<De<'entrainement'>>) {
  return (
    <div className="panneau">
      <p className="surtitre">Entraînement</p>
      <h2>{e.titre}</h2>
      <Entrainement objectifs={e.objectifs} onFini={suivant} />
    </div>
  )
}

function Conjecture({ e, suivant }: PropsEtape<De<'conjecture'>>) {
  const [avis, setAvis] = useState<'vraie' | 'fausse' | null>(null)
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [essai, setEssai] = useState<string | null>(null)
  const [prouve, setProuve] = useState(false)
  const na = lire(a), nb = lire(b)
  const conclu = prouve || (e.vraie && avis === 'vraie')
  function tester() {
    if (na === null || nb === null) return
    if (e.contre?.(na, nb)) { sons.juste(); setProuve(true); setEssai(null) } else { sons.clic(); setEssai(e.essai(na, nb)) }
  }
  return (
    <div className="panneau">
      <p className="surtitre">Laboratoire des conjectures</p>
      <h2>Vrai ou faux ? Prouve-le.</h2>
      <blockquote className="conjecture">« <Riche texte={e.enonce} /> »</blockquote>
      <p className="discret">Une conjecture est une affirmation que l'on pense vraie, mais que l'on n'a pas encore prouvée. Pour montrer qu'elle est fausse, un seul contre-exemple suffit.</p>
      {!conclu && (
        <div className="choix deux">
          <button className={`choix-btn ${avis === 'vraie' ? 'choisi' : ''}`} onClick={() => setAvis('vraie')}>Je pense qu'elle est toujours vraie</button>
          <button className={`choix-btn ${avis === 'fausse' ? 'choisi' : ''}`} onClick={() => setAvis('fausse')}>Je pense qu'elle est fausse</button>
        </div>
      )}
      {avis && !conclu && (
        <div className="essais">
          <p>{avis === 'vraie' && !e.vraie ? 'Un scientifique teste avant d\'affirmer. Essaie plusieurs nombres : des petits, des grands, des cas particuliers.' : 'Alors donne un contre-exemple.'} <Riche texte={e.aideContre} /></p>
          <div className="saisie">
            <label>a = <input value={a} onChange={(ev) => setA(ev.target.value)} aria-label="a" /></label>
            <label>b = <input value={b} onChange={(ev) => setB(ev.target.value)} aria-label="b" /></label>
            <button className="bouton" disabled={na === null || nb === null} onClick={tester}>Tester</button>
          </div>
          {essai && <p className="indice"><Riche texte={essai} /></p>}
          {e.vraie && essai && <button className="lien" onClick={() => setAvis('vraie')}>Je change d'avis : elle est toujours vraie</button>}
        </div>
      )}
      {conclu && (
        <div className="retour">
          <p className="retour-titre">{e.vraie ? 'Elle est vraie.' : 'Contre-exemple trouvé : elle est fausse.'}</p>
          <p><Riche texte={e.conclusion} /></p>
          <button className="bouton" onClick={suivant}>Continuer</button>
        </div>
      )}
    </div>
  )
}

function Ecrit({ e, mission, suivant }: PropsEtape<De<'ecrit'>>) {
  const ancien = useMemoire().ecrits.filter((x) => x.id.startsWith(e.id)).at(-1)
  const [texte, setTexte] = useState(ancien?.texte ?? '')
  const [retour, setRetour] = useState<Retour | null>(null)
  const [attente, setAttente] = useState(false)
  const [auto, setAuto] = useState<string[]>([])
  const mots = compterMots(texte)
  async function faireRelire() {
    setAttente(true)
    setRetour(await relire(texte, e.consigne, e.attendus, e.mots))
    setAttente(false)
  }
  function ranger() {
    modifier((m) => {
      m.ecrits.push({ id: `${e.id}:${Date.now()}`, t: Date.now(), mission, consigne: e.consigne, texte, auto, retour: retour ?? undefined })
      if (!ancien) gagnerXp(m, 30)
    })
    suivant()
  }
  return (
    <div className="panneau">
      <p className="surtitre">Défi d'écriture · carnet de chercheur</p>
      <h2>Explique avec tes mots</h2>
      <p className="consigne"><Riche texte={e.consigne} /></p>
      <div className="deux-colonnes">
        <div>
          <textarea value={texte} onChange={(ev) => { setTexte(ev.target.value); setRetour(null) }} rows={8} placeholder="Écris ici…" spellCheck lang="fr" />
          <div className="amorces">
            <span className="discret">Pour démarrer :</span>
            {e.amorces.map((am) => <button key={am} className="puce" onClick={() => setTexte((t) => `${t}${t && !t.endsWith(' ') ? ' ' : ''}${am.replace('…', '')} `)}>{am}</button>)}
          </div>
          <p className="discret">{mots} mot{mots > 1 ? 's' : ''} · mots utiles : {e.mots.join(', ')}</p>
        </div>
        <div className="criteres">
          <h3>Critères de réussite</h3>
          {e.attendus.map((c) => (
            <label key={c} className="case">
              <input type="checkbox" checked={auto.includes(c)} onChange={(ev) => setAuto(ev.target.checked ? [...auto, c] : auto.filter((x) => x !== c))} />
              {c}
            </label>
          ))}
          <p className="discret">Relis-toi et coche ce que tu penses avoir réussi.</p>
        </div>
      </div>
      {retour && (
        <div className="retour relecture">
          <p className="retour-titre">{retour.source === 'ia' ? (retour.juste === false ? 'Relecture : une erreur à corriger' : 'Relecture : rien de faux dans ton texte') : 'Relecture rapide (forme du texte)'}</p>
          {retour.points.map((p) => <p key={p} className="plus-point">{p}</p>)}
          {retour.conseils.map((c) => <p key={c} className="conseil">{c}</p>)}
          {retour.source === 'local' && <p className="discret">Fais lire ton texte à un adulte pour vérifier que ton explication est juste.</p>}
        </div>
      )}
      <div className="pied">
        {!retour ? (
          <button className="bouton" disabled={mots < 15 || attente} onClick={faireRelire}>{attente ? 'Relecture en cours…' : mots < 15 ? `Encore ${15 - mots} mots au moins` : 'Faire relire mon texte'}</button>
        ) : (
          <button className="bouton" onClick={ranger}>Ranger dans mon carnet</button>
        )}
        {retour && <span className="discret">Tu peux encore modifier ton texte avant de le ranger.</span>}
      </div>
    </div>
  )
}

function Oral({ e, mission, suivant }: PropsEtape<De<'oral'>>) {
  const [etat, setEtat] = useState<'pret' | 'enregistre' | 'ecoute' | 'sans-micro'>('pret')
  const [reste, setReste] = useState(e.duree)
  const [url, setUrl] = useState<string | null>(null)
  const [auto, setAuto] = useState<string[]>([])
  const enregistreur = useRef<MediaRecorder | null>(null)
  const son = useRef<Blob | null>(null)
  const debut = useRef(0)
  const duree = useRef(0)

  useEffect(() => {
    if (etat !== 'enregistre') return
    const i = setInterval(() => {
      const r = e.duree - Math.floor((Date.now() - debut.current) / 1000)
      setReste(r)
      if (r <= -15) arreter()
    }, 250)
    return () => clearInterval(i)
    // eslint-disable-next-line
  }, [etat])
  useEffect(() => () => { enregistreur.current?.stream.getTracks().forEach((t) => t.stop()) }, [])

  async function demarrer() {
    try {
      const flux = await navigator.mediaDevices.getUserMedia({ audio: true })
      const rec = new MediaRecorder(flux)
      const morceaux: Blob[] = []
      rec.ondataavailable = (ev) => morceaux.push(ev.data)
      rec.onstop = () => {
        flux.getTracks().forEach((t) => t.stop())
        son.current = new Blob(morceaux, { type: rec.mimeType })
        setUrl(URL.createObjectURL(son.current))
        setEtat('ecoute')
      }
      enregistreur.current = rec
      debut.current = Date.now()
      setReste(e.duree)
      rec.start()
      setEtat('enregistre')
    } catch {
      setEtat('sans-micro')
    }
  }
  function arreter() {
    duree.current = Math.round((Date.now() - debut.current) / 1000)
    if (enregistreur.current?.state === 'recording') enregistreur.current.stop()
  }
  async function garder() {
    const id = `${e.id}:${Date.now()}`
    if (son.current) await sauverAudio(id, son.current).catch(() => {})
    modifier((m) => {
      const premier = !m.oraux.some((o) => o.id.startsWith(e.id))
      m.oraux.push({ id, t: Date.now(), mission, consigne: e.consigne, duree: duree.current, auto })
      if (premier) gagnerXp(m, 30)
    })
    suivant()
  }
  return (
    <div className="panneau">
      <p className="surtitre">Défi d'éloquence · {e.duree} secondes pour convaincre</p>
      <h2>À voix haute</h2>
      <p className="consigne"><Riche texte={e.consigne} /></p>
      <ol className="conseils-oral">
        <li>Prépare-toi une minute : note trois mots-clés sur un brouillon, pas de phrases.</li>
        <li>Parle debout, lentement, en regardant devant toi.</li>
        <li>Commence par annoncer ce que tu vas expliquer et finis par une phrase de conclusion.</li>
      </ol>
      {etat === 'pret' && <button className="bouton micro" onClick={demarrer}>Démarrer l'enregistrement</button>}
      {etat === 'enregistre' && (
        <div className="chrono">
          <span className={`compte ${reste <= 10 ? 'presse' : ''}`}>{reste >= 0 ? reste : `+${-reste}`}</span>
          <span className="discret">{reste >= 0 ? 'secondes restantes' : 'secondes de dépassement'}</span>
          <button className="bouton" onClick={arreter}>J'ai terminé</button>
        </div>
      )}
      {(etat === 'ecoute' || etat === 'sans-micro') && (
        <div>
          {etat === 'ecoute' && url && (
            <>
              <p>Écoute-toi une fois en entier ({duree.current} secondes), puis évalue-toi honnêtement.</p>
              <audio controls src={url} />
            </>
          )}
          {etat === 'sans-micro' && <p className="indice">Le micro n'est pas disponible. Fais ta présentation à voix haute devant quelqu'un de la maison, puis évalue-toi.</p>}
          <div className="criteres">
            {e.grille.map((c) => (
              <label key={c} className="case">
                <input type="checkbox" checked={auto.includes(c)} onChange={(ev) => setAuto(ev.target.checked ? [...auto, c] : auto.filter((x) => x !== c))} />
                {c}
              </label>
            ))}
          </div>
          <div className="pied">
            <button className="bouton" onClick={garder}>Garder cette présentation</button>
            {etat === 'ecoute' && <button className="bouton secondaire" onClick={() => { setUrl(null); setAuto([]); setEtat('pret') }}>Recommencer</button>}
          </div>
        </div>
      )}
    </div>
  )
}

function Papier({ e, suivant }: PropsEtape<De<'papier'>>) {
  const fait = !!useMemoire().papier[e.id]
  return (
    <div className="panneau">
      <p className="surtitre">Papier, crayon, règle</p>
      <h2>{e.titre}</h2>
      <p className="consigne"><Riche texte={e.consigne} /></p>
      <div className="pied">
        <a className="bouton secondaire" href={`#/fiche/${e.fiche}`} target="_blank" rel="noreferrer">Ouvrir la fiche à imprimer</a>
        {fait ? (
          <button className="bouton" onClick={suivant}>Déjà fait · continuer</button>
        ) : (
          <>
            <button className="bouton" onClick={() => { modifier((m) => { m.papier[e.id] = Date.now(); gagnerXp(m, 20) }); suivant() }}>C'est fait</button>
            <button className="lien" onClick={suivant}>Je le ferai plus tard</button>
          </>
        )}
      </div>
    </div>
  )
}

function CarteGagnee({ e, suivant }: PropsEtape<De<'carte'>>) {
  const c = CARTES[e.id]
  useEffect(() => { modifier((m) => { if (!m.cartes.includes(e.id)) m.cartes.push(e.id) }) }, [e.id])
  return (
    <div className="panneau centre">
      <p className="surtitre">Carte de savant gagnée</p>
      <div className="carte-savant">
        <Photo nom={c.image} />
        <h2>{c.nom}</h2>
        <p className="epoque">{c.epoque}</p>
        {c.texte.map((t) => <p key={t}><Riche texte={t} /></p>)}
        <p className="discret">{c.legende}</p>
      </div>
      <button className="bouton" onClick={suivant}>Ajouter à ma collection</button>
    </div>
  )
}

const VUES: Record<Etape['type'], (p: PropsEtape<any>) => ReactElement> = {
  recit: Recit, decouverte: Decouverte, retenir: Retenir, entrainement: EtapeEntrainement, conjecture: Conjecture, ecrit: Ecrit, oral: Oral, papier: Papier, carte: CarteGagnee,
}

const NOMS: Record<Etape['type'], string> = {
  recit: 'Récit', decouverte: 'Découverte', retenir: 'Leçon', entrainement: 'Entraînement', conjecture: 'Conjecture', ecrit: 'Écriture', oral: 'Oral', papier: 'Papier', carte: 'Carte',
}

export function MissionVue({ id }: { id: string }) {
  const mission = missionPar(id)
  const m = useMemoire()
  const [etape, setEtape] = useState(() => {
    const e = m.missions[id]
    return e && !e.finie ? Math.min(e.etape, (mission?.etapes.length ?? 1) - 1) : 0
  })
  const [bilan, setBilan] = useState(false)
  const permis = useDepartPermis()
  const { sauvegarde } = useEnLigne()
  if (!mission) return <div className="panneau">Mission introuvable.</div>
  if (!permis) return <DepartBloque quoi="une mission" />
  const chapitre = chapitreDeMission(id)

  function suivant() {
    if (etape + 1 < mission!.etapes.length) {
      modifier((mem) => { mem.missions[id] = { ...(mem.missions[id] ?? { finie: false }), etape: etape + 1 } })
      setEtape(etape + 1)
      window.scrollTo(0, 0)
    } else {
      modifier((mem) => {
        if (!mem.missions[id]?.finie) gagnerXp(mem, 50)
        mem.missions[id] = { etape: 0, finie: true, finieLe: mem.missions[id]?.finieLe ?? Date.now() }
      })
      envoyerMaintenant()
      sons.victoire()
      confetti({ particleCount: 140, spread: 80, origin: { y: 0.3 } })
      setBilan(true)
    }
  }

  if (bilan)
    return (
      <div className="page">
        <div className="panneau centre">
          <Photo nom="ia-victoire" className="bilan-photo" />
          <p className="surtitre">Mission {mission.numero} accomplie</p>
          <h1>{mission.titre}</h1>
          <div className="bilan-objectifs">
            {mission.objectifs.map((o) => (
              <div key={o}><Pastille niveau={etatDe(m, o).niveau} /> {nomCourt(o)}</div>
            ))}
          </div>
          <p className="discret">Les objectifs acquis reviendront à l'échauffement dans quelques jours : c'est en les retrouvant après un délai que ta mémoire les garde pour de bon.</p>
          {EN_LIGNE && (
            sauvegarde === 'a-jour' ? <p className="etat-sauvegarde ok">Ta progression est enregistrée en ligne.</p>
            : sauvegarde === 'hors-ligne' ? <p className="etat-sauvegarde panne">Ta progression n'est pas encore enregistrée en ligne : pas de connexion. Elle est gardée sur cet ordinateur et partira dès le retour de la connexion. <button className="lien" onClick={reessayer}>Réessayer</button></p>
            : <p className="etat-sauvegarde">Enregistrement de ta progression en ligne…</p>
          )}
          <button className="bouton" onClick={() => aller(`chapitre/${chapitre}`)}>Retour au chapitre</button>
        </div>
      </div>
    )

  const e = mission.etapes[etape]
  const Vue = VUES[e.type]
  return (
    <div className="page mission">
      <header className="mission-tete">
        <button className="lien" onClick={() => aller(`chapitre/${chapitre}`)}>← Quitter la mission</button>
        <span className="mission-titre">Mission {mission.numero} · {mission.titre}</span>
        <ol className="fil">
          {mission.etapes.map((x, i) => (
            <li key={i} className={i < etape ? 'passe' : i === etape ? 'actuel' : ''} title={NOMS[x.type]}>
              {i < etape ? <button onClick={() => setEtape(i)} aria-label={`Revoir l'étape ${NOMS[x.type]}`} /> : null}
            </li>
          ))}
        </ol>
      </header>
      <Vue key={etape} e={e} mission={id} suivant={suivant} />
    </div>
  )
}
