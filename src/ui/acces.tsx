// Version en ligne : l'écran du code d'accès, l'attente du serveur, et le bandeau de l'appareil de suivi.

import { useState } from 'react'
import { actualiser, entrer, sortir, useEnLigne, type Role } from '../moteur/enligne'
import { useMemoire } from '../moteur/memoire'
import { urlPhoto } from './base'

const fond = { backgroundImage: `linear-gradient(rgba(7,11,26,.15), rgba(7,11,26,.6)), url(${urlPhoto('ia-academie')})` }

export function Acces() {
  const [code, setCode] = useState('')
  const [role, setRole] = useState<Role>('eleve')
  const [etat, setEtat] = useState<'saisie' | 'verification' | 'code' | 'reseau'>('saisie')
  const pret = code.trim().length >= 8 && etat !== 'verification'
  return (
    <div className="accueil" style={fond}>
      <div className="accueil-carte">
        <p className="surtitre">Accès réservé à la famille</p>
        <h1>Académie Kepler</h1>
        <p>Entre le code d'accès de la famille. Il n'est demandé qu'une seule fois sur cet ordinateur.</p>
        <form onSubmit={async (e) => {
          e.preventDefault()
          if (!pret) return
          setEtat('verification')
          const r = await entrer(code, role)
          if (r !== 'ok') setEtat(r)
        }}>
          <label className="champ">Code d'accès
            <input value={code} onChange={(e) => { setCode(e.target.value); if (etat !== 'verification') setEtat('saisie') }} autoFocus autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} placeholder="mot-mot-mot-mot-mot-123" />
          </label>
          <p className="champ-titre">Cet ordinateur est celui…</p>
          <div className="roles">
            <button type="button" className={`role ${role === 'eleve' ? 'choisie' : ''}`} onClick={() => setRole('eleve')}>
              <b>de l'élève</b><span>Pour apprendre. La progression est enregistrée.</span>
            </button>
            <button type="button" className={`role ${role === 'parent' ? 'choisie' : ''}`} onClick={() => setRole('parent')}>
              <b>d'un parent</b><span>Pour suivre la progression, sans rien modifier.</span>
            </button>
          </div>
          {etat === 'code' && <p className="indice">Ce code n'est pas le bon. Vérifie chaque mot et les tirets.</p>}
          {etat === 'reseau' && <p className="indice">Impossible de joindre le serveur. Vérifie la connexion à Internet, puis réessaie.</p>}
          <button className="bouton grand" disabled={!pret}>{etat === 'verification' ? 'Vérification…' : 'Entrer'}</button>
        </form>
      </div>
    </div>
  )
}

export function Attente() {
  return (
    <div className="accueil" style={fond}>
      <div className="accueil-carte"><p className="surtitre">Académie Kepler</p><h2>Récupération de la progression…</h2></div>
    </div>
  )
}

/** Appareil de suivi, alors que l'élève n'a pas encore commencé (ou que le serveur ne répond pas). */
export function SuiviVide() {
  const { erreur } = useEnLigne()
  return (
    <div className="accueil" style={fond}>
      <div className="accueil-carte">
        <p className="surtitre">Suivi des parents</p>
        <h2>{erreur ? 'Serveur injoignable' : 'Rien à suivre pour l\'instant'}</h2>
        <p>{erreur ?? 'L\'élève n\'a pas encore ouvert l\'Académie sur son ordinateur. Revenez après sa première séance.'}</p>
        <div className="pied">
          <button className="bouton" onClick={() => void actualiser()}>Actualiser</button>
          <button className="lien" onClick={sortir}>Changer de code ou de rôle</button>
        </div>
      </div>
    </div>
  )
}

export function BandeauSuivi() {
  const m = useMemoire()
  const { erreur } = useEnLigne()
  const quand = m.majLe ? new Date(m.majLe).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : null
  return (
    <div className="bandeau-suivi">
      <span><b>Suivi des parents.</b> {erreur ?? <>Vous voyez la progression de {m.profil?.prenom}{quand ? <>, enregistrée {quand}</> : null}. Rien de ce que vous faites ici ne la modifie.</>}</span>
      <button className="bouton secondaire" onClick={() => void actualiser()}>Actualiser</button>
    </div>
  )
}

const TEMOINS = {
  'a-jour': ['Sauvegardé', 'Ta progression est enregistrée en ligne.'],
  attente: ['Sauvegarde…', 'Ta progression va être enregistrée en ligne dans quelques secondes.'],
  envoi: ['Sauvegarde…', 'Envoi de ta progression.'],
  'hors-ligne': ['Hors ligne', 'Pas de connexion : ta progression est gardée sur cet ordinateur et sera envoyée dès que possible.'],
} as const

export function Temoin() {
  const { sauvegarde } = useEnLigne()
  const [nom, detail] = TEMOINS[sauvegarde]
  return <span className={`temoin ${sauvegarde}`} title={detail}><i />{nom}</span>
}
