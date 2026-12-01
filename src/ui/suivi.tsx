// Le carnet de chercheur (côté élève) et l'espace parent.

import { useEffect, useRef, useState } from 'react'
import { CARTES, CHAPITRES_OUVERTS, ERREURS, PROGRAMME, TOUTES_LES_MISSIONS, chapitrePar, missionPar, peutQuestionner, titreObjectif } from '../contenu'
import { etatDe, exporter, grade, importer, remettreAZero, serieDeJours, toutEffacer, useMemoire } from '../moteur/memoire'
import { JOUR, aujourdhui } from '../moteur/nombres'
import { lireAudio } from '../moteur/audio'
import type { Oral, Tentative } from '../moteur/types'
import { NIVEAUX, Pastille, Photo, aller } from './base'
import { EN_LIGNE, changerDeProfil, effacerEnLigne, envoyerMaintenant, restaurerEnLigne, sortir, useEnLigne } from '../moteur/enligne'
import { dateLongue } from './acces'

const date = (t: number) => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
const dateHeure = (t: number) => new Date(t).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

function Ecoute({ o }: { o: Oral }) {
  const [url, setUrl] = useState<string | null>(null)
  const [absent, setAbsent] = useState(false)
  useEffect(() => {
    let u: string | null = null
    lireAudio(o.id).then((b) => { if (b) { u = URL.createObjectURL(b); setUrl(u) } else setAbsent(true) })
    return () => { if (u) URL.revokeObjectURL(u) }
  }, [o.id])
  return url ? <audio controls src={url} /> : <span className="discret">{absent ? 'Présentation faite sans enregistrement.' : 'Chargement…'}</span>
}

/** Les erreurs des 30 derniers jours, regroupées par type, les plus fréquentes d'abord. */
function erreursRecentes(tentatives: Tentative[]) {
  const limite = Date.now() - 30 * JOUR
  const groupes: Record<string, Tentative[]> = {}
  for (const t of tentatives) if (!t.ok && t.err && t.t >= limite && t.mode !== 'diagnostic') (groupes[t.err] ??= []).push(t)
  return Object.entries(groupes).sort((a, b) => b[1].length - a[1].length)
}

export function Carnet() {
  const m = useMemoire()
  const [onglet, setOnglet] = useState<'erreurs' | 'textes' | 'oraux' | 'memo' | 'cartes'>('erreurs')
  const erreurs = erreursRecentes(m.tentatives)
  const lecons = TOUTES_LES_MISSIONS.flatMap((mi) => mi.etapes.filter((e) => e.type === 'retenir' && m.papier[`cahier:${(e as any).id}`]).map((e) => ({ mi, e: e as any })))
  const ONGLETS = [['erreurs', 'Mes erreurs utiles'], ['textes', 'Mes textes'], ['oraux', 'Mes présentations'], ['memo', 'Mon mémo'], ['cartes', 'Mes cartes']] as const
  return (
    <div className="page">
      <h1>Carnet de chercheur</h1>
      <p className="discret">Un chercheur garde la trace de tout : ce qu'il a compris, ce qu'il a écrit, et surtout ses erreurs, parce que ce sont elles qui font progresser.</p>
      <div className="onglets">{ONGLETS.map(([id, nom]) => <button key={id} className={onglet === id ? 'actif' : ''} onClick={() => setOnglet(id)}>{nom}</button>)}</div>

      {onglet === 'erreurs' && (
        erreurs.length === 0 ? <div className="panneau">Aucune erreur enregistrée pour l'instant. Elles apparaîtront ici avec un conseil pour chacune.</div> :
        erreurs.map(([err, liste]) => {
          const dernier = liste.at(-1)!
          return (
            <div key={err} className="panneau">
              <h3>{ERREURS[err]?.titre ?? 'Autre erreur'} <span className="compteur">{liste.length} fois</span></h3>
              <p>{ERREURS[err]?.conseil}</p>
              <p className="discret">Dernier exemple, le {date(dernier.t)} : {dernier.enonce} Tu as répondu {dernier.rep} ; la bonne réponse était {dernier.attendu}.</p>
              {peutQuestionner(dernier.obj) && <button className="bouton secondaire" onClick={() => aller(`revision/${dernier.obj}`)}>M'entraîner sur ce point</button>}
            </div>
          )
        })
      )}

      {onglet === 'textes' && (
        m.ecrits.length === 0 ? <div className="panneau">Tes textes apparaîtront ici après ton premier défi d'écriture.</div> :
        [...m.ecrits].reverse().map((e) => (
          <div key={e.id} className="panneau">
            <p className="surtitre">{date(e.t)} · {missionPar(e.mission)?.titre}</p>
            <p className="discret">{e.consigne}</p>
            <p className="texte-eleve">{e.texte}</p>
            {e.retour?.conseils.map((c) => <p key={c} className="conseil">{c}</p>)}
          </div>
        ))
      )}

      {onglet === 'oraux' && (
        m.oraux.length === 0 ? <div className="panneau">Tes présentations orales apparaîtront ici.</div> :
        [...m.oraux].reverse().map((o) => (
          <div key={o.id} className="panneau">
            <p className="surtitre">{date(o.t)} · {missionPar(o.mission)?.titre} · {o.duree} s</p>
            <p className="discret">{o.consigne}</p>
            <Ecoute o={o} />
            <p className="discret">Critères cochés : {o.auto.length ? o.auto.join(' ') : 'aucun'}</p>
          </div>
        ))
      )}

      {onglet === 'memo' && (
        lecons.length === 0 ? <div className="panneau">Les leçons que tu as recopiées dans ton cahier seront résumées ici.</div> :
        lecons.map(({ mi, e }) => (
          <div key={e.id} className="panneau lecon">
            <p className="surtitre">Mission {mi.numero}</p>
            <h3>{e.titre}</h3>
            <ul>{e.points.map((p: string) => <li key={p}>{p}</li>)}</ul>
            <div className="exemples">{e.exemples.map((x: string) => <span key={x}>{x}</span>)}</div>
          </div>
        ))
      )}

      {onglet === 'cartes' && (
        m.cartes.length === 0 ? <div className="panneau">Termine un chapitre pour gagner la carte d'un savant.</div> :
        <div className="cartes">{m.cartes.map((id) => { const c = CARTES[id]; return c && (
          <div key={id} className="carte-savant"><Photo nom={c.image} /><h2>{c.nom}</h2><p className="epoque">{c.epoque}</p>{c.texte.map((t) => <p key={t}>{t}</p>)}</div>
        ) })}</div>
      )}
    </div>
  )
}

export function Parent() {
  const m = useMemoire()
  const fichier = useRef<HTMLInputElement>(null)
  const ligne = useEnLigne()
  const suivi = ligne.acces?.role === 'parent'
  const [message, setMessage] = useState('')
  const nom = m.profil?.essai ? 'le profil d\'essai' : m.profil?.prenom ?? 'l\'élève'
  const jours7 = Array.from({ length: 7 }, (_, i) => aujourdhui(Date.now() - (6 - i) * JOUR))
  const minutes7 = jours7.reduce((s, j) => s + (m.jours[j]?.sec ?? 0), 0) / 60
  const actifs7 = jours7.filter((j) => m.jours[j]?.xp).length
  const tousObjectifs = PROGRAMME.flatMap((p) => p.chapitres.flatMap((c) => c.objectifs))
  const acquis = tousObjectifs.filter((o) => etatDe(m, o.id).niveau >= 2).length
  const finies = TOUTES_LES_MISSIONS.filter((mi) => m.missions[mi.id]?.finie).length
  const g = grade(m.xp)

  function telecharger() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([exporter()], { type: 'application/json' }))
    a.download = `memoire-${(m.profil?.prenom ?? 'eleve').toLowerCase()}-${aujourdhui()}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="page parent">
      <h1>Espace parent</h1>
      <p className="discret">Tout ce que le logiciel a retenu du travail de {m.profil?.prenom ?? 'l\'élève'}. Les objectifs sont ceux du programme officiel de 5e (BO du 5 mars 2026).</p>
      {EN_LIGNE && (
        <div className="panneau sauvegarde-en-ligne">
          <p><b>Profil suivi :</b> {m.profil?.essai ? 'profil d\'essai (sa progression ne compte pas)' : m.profil?.prenom} · <button className="lien" onClick={() => {
            if (!suivi && ligne.sauvegarde !== 'a-jour' && !window.confirm('Les derniers changements de ce profil ne sont pas encore enregistrés en ligne. Ils restent sur cet ordinateur et partiront à la prochaine ouverture de ce profil. Changer de profil quand même ?')) return
            changerDeProfil()
          }}>Changer de profil</button></p>
          <p><b>Dernière sauvegarde en ligne :</b> {ligne.majServeur ? dateLongue(ligne.majServeur) : 'aucune pour l\'instant'}
            {!suivi && ligne.panne && <span className="etat-sauvegarde panne"> · Pas de connexion : les derniers changements attendent sur cet ordinateur.</span>}
            {!suivi && !ligne.panne && (ligne.sauvegarde === 'attente' || ligne.sauvegarde === 'envoi') && <span className="discret"> · Des changements plus récents vont partir dans quelques secondes.</span>}
          </p>
        </div>
      )}

      <div className="chiffres">
        <div><b>{Math.round(minutes7)} min</b><span>de travail sur 7 jours</span></div>
        <div><b>{actifs7}/7</b><span>jours actifs · série de {serieDeJours(m)}</span></div>
        <div><b>{acquis}/{tousObjectifs.length}</b><span>objectifs du programme acquis</span></div>
        <div><b>{finies}/{TOUTES_LES_MISSIONS.length}</b><span>missions terminées</span></div>
        <div><b>{g.nom}</b><span>{m.xp} points d'expérience</span></div>
      </div>

      <div className="semaine">
        {jours7.map((j) => {
          const min = Math.round((m.jours[j]?.sec ?? 0) / 60)
          return <div key={j} title={`${min} min`}><i style={{ height: `${Math.min(100, min * 2)}%` }} /><span>{new Date(j).toLocaleDateString('fr-FR', { weekday: 'short' })}</span><em>{min}′</em></div>
        })}
      </div>

      <div className="panneau">
        <h3>Comment lire les niveaux</h3>
        <div className="legende">{NIVEAUX.map((n, i) => <span key={n.nom}><Pastille niveau={i} /> {n.nom}</span>)}</div>
        <p className="discret">« Acquis » : quatre bonnes réponses d'affilée, de difficulté croissante. « Maîtrisé » : réussi de nouveau après au moins une semaine. Un objectif acquis est redemandé à l'échauffement après 1, 3, 7, 21 puis 60 jours ; une erreur le fait revenir plus tôt.</p>
      </div>

      {Object.keys(CHAPITRES_OUVERTS).map((id) => {
        const { chapitre } = chapitrePar(id)!
        const diag = m.diagnostics[id]
        const commence = !!diag || chapitre.objectifs.some((o) => etatDe(m, o.id).essais > 0)
        if (!commence) return <div key={id} className="panneau replie"><h3>{chapitre.titre}</h3><p className="discret">Pas encore commencé · {chapitre.objectifs.length} objectifs officiels.</p></div>
        return (
          <div key={id} className="panneau">
            <h3>{chapitre.titre}</h3>
            <p className="discret">{diag ? `Test de départ le ${date(diag.t)} : ${diag.score}/${diag.total}.` : 'Test de départ non fait.'}</p>
            <table className="tableau">
              <thead><tr><th>Objectif officiel</th><th>Niveau</th><th>Réussite</th><th>Erreur la plus fréquente</th><th>Prochaine révision</th></tr></thead>
              <tbody>
                {chapitre.objectifs.map((o) => {
                  const e = etatDe(m, o.id)
                  const pire = Object.entries(e.erreurs).sort((a, b) => b[1] - a[1])[0]
                  return (
                    <tr key={o.id}>
                      <td>{o.titre}</td>
                      <td><Pastille niveau={e.niveau} /> {NIVEAUX[e.niveau].nom}</td>
                      <td>{e.essais ? `${e.reussites}/${e.essais}` : '—'}</td>
                      <td>{pire ? `${ERREURS[pire[0]]?.titre ?? pire[0]} (${pire[1]})` : '—'}</td>
                      <td>{e.niveau >= 2 ? date(e.prochaine) : '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )
      })}

      <div className="panneau">
        <h3>Textes rédigés ({m.ecrits.length})</h3>
        {m.ecrits.length === 0 && <p className="discret">Aucun pour l'instant.</p>}
        {[...m.ecrits].reverse().slice(0, 6).map((e) => (
          <div key={e.id} className="ligne-ecrit">
            <p className="surtitre">{dateHeure(e.t)} · {missionPar(e.mission)?.titre} · relecture {e.retour?.source === 'ia' ? 'par l\'IA' : 'simple'}</p>
            <p className="discret">{e.consigne}</p>
            <p className="texte-eleve">{e.texte}</p>
          </div>
        ))}
      </div>

      <div className="panneau">
        <h3>Présentations orales ({m.oraux.length})</h3>
        {m.oraux.length === 0 && <p className="discret">Aucune pour l'instant.</p>}
        {[...m.oraux].reverse().slice(0, 6).map((o) => (
          <div key={o.id} className="ligne-ecrit"><p className="surtitre">{dateHeure(o.t)} · {missionPar(o.mission)?.titre} · {o.duree} s</p><Ecoute o={o} /></div>
        ))}
      </div>

      <div className="panneau">
        <h3>Travaux sur papier déclarés faits</h3>
        {Object.keys(m.papier).length === 0 ? <p className="discret">Aucun pour l'instant.</p> : (
          <ul>{Object.entries(m.papier).map(([id, t]) => <li key={id}>{id.startsWith('cahier:') ? `Leçon recopiée (${id.slice(7)})` : `Fiche ${id}`} · {date(t)}</li>)}</ul>
        )}
        <p className="discret">Le logiciel croit l'élève sur parole : un coup d'œil au cahier reste utile.</p>
      </div>

      <div className="panneau">
        <h3>Dernières réponses</h3>
        <table className="tableau">
          <thead><tr><th>Quand</th><th>Question</th><th>Réponse</th><th>Attendu</th></tr></thead>
          <tbody>
            {[...m.tentatives].reverse().slice(0, 25).map((t, i) => (
              <tr key={i} className={t.ok ? '' : 'rate'}><td>{dateHeure(t.t)}</td><td>{t.enonce}</td><td>{t.rep}</td><td>{t.ok ? '✓' : t.attendu}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="panneau">
        <h3>La mémoire du logiciel</h3>
        {EN_LIGNE
          ? <p className="discret">Elle est enregistrée en ligne après chaque action de l'élève, avec une copie de secours par jour, et gardée aussi dans le navigateur de son ordinateur. Vous pouvez en plus en télécharger une copie. Les enregistrements de voix restent sur l'ordinateur de l'élève : ils ne s'écoutent que là.</p>
          : <p className="discret">Elle est gardée dans ce navigateur, sur cet ordinateur. Enregistrez-en une copie de temps en temps : ce fichier permet aussi de la transférer sur un autre ordinateur. Les enregistrements de voix n'en font pas partie.</p>}
        <div className="pied">
          <button className="bouton secondaire" onClick={telecharger}>Enregistrer une copie</button>
          {!suivi && <button className="bouton secondaire" onClick={() => fichier.current?.click()}>Restaurer une copie</button>}
          <input ref={fichier} type="file" accept="application/json" hidden onChange={async (e) => {
            const f = e.target.files?.[0]
            if (f) {
              if (EN_LIGNE && !window.confirm(`Cette copie va remplacer toute la progression de ${nom}, sur cet ordinateur et en ligne. Continuer ?`)) { e.target.value = ''; return }
              const ok = importer(await f.text())
              // Restauration voulue : le serveur doit accepter cette copie à la place de la sienne, même plus ancienne ou d'un autre profil.
              if (ok) restaurerEnLigne()
              setMessage(ok ? (EN_LIGNE ? 'Mémoire restaurée. Elle part maintenant en ligne.' : 'Mémoire restaurée.') : 'Ce fichier n\'est pas une copie de la mémoire.')
            }
            e.target.value = ''
          }} />
          {!suivi && <button className="lien danger" onClick={() => {
            if (!window.confirm('Effacer toute la progression ? Cette action est définitive.')) return
            // Profil d'essai : on le remet à zéro sans le supprimer, pour qu'il reste un profil d'essai.
            if (m.profil?.essai) { remettreAZero(); envoyerMaintenant() } else { toutEffacer(); effacerEnLigne() }
            aller('')
          }}>Tout effacer</button>}
          {EN_LIGNE && <button className="lien" onClick={() => { if (window.confirm('Oublier le code d\'accès sur cet ordinateur ? Il sera redemandé à la prochaine ouverture. La progression reste enregistrée en ligne.')) sortir() }}>Oublier le code sur cet ordinateur</button>}
        </div>
        {message && <p className="indice">{message}</p>}
      </div>
    </div>
  )
}
