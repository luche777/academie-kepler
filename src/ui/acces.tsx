// Version en ligne : l'écran du code d'accès, le choix du profil, l'attente du serveur,
// les bandeaux (suivi des parents, sauvegarde en panne) et le témoin de sauvegarde.

import { useEffect, useState } from 'react'
import { ESSAI, actualiser, changerDeProfil, choisirProfil, entrer, listerProfils, nouvelIdentifiant, reessayer, sortir, useEnLigne, type ProfilServeur, type Role } from '../moteur/enligne'
import { profilsLocaux, useMemoire } from '../moteur/memoire'
import { urlPhoto } from './base'
import { Accueil } from './pages'

/** Date lisible : « jeudi 3 décembre à 14:05 ». */
export const dateLongue = (t: number | string) =>
  new Date(t).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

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

/** Un profil dans la liste : avatar, prénom, dernière séance. */
function LigneProfil({ p, onChoisir }: { p: { prenom: string; base: string | null; quand: string | number | null }; onChoisir: () => void }) {
  return (
    <button type="button" className="ligne-profil" onClick={onChoisir}>
      <img src={urlPhoto(p.base || 'mars-globe')} alt="" />
      <b>{p.prenom}</b>
      {p.quand ? <span>Dernière séance : {dateLongue(p.quand)}</span> : null}
    </button>
  )
}

/**
 * Après le code : l'élève dit qui il est (ou crée son profil, ou ouvre le profil d'essai),
 * le parent choisit le profil à suivre. Sans serveur, on ne propose que les profils déjà gardés sur cet ordinateur.
 */
export function ChoixProfil() {
  const { acces } = useEnLigne()
  const eleve = acces?.role === 'eleve'
  const [liste, setListe] = useState<ProfilServeur[] | 'chargement' | 'echec'>('chargement')
  const [creation, setCreation] = useState(false)
  const lister = () => listerProfils().then((l) => setListe(l ?? 'echec'))
  const charger = () => { setListe('chargement'); void lister() }
  useEffect(() => { void lister() }, [])

  if (creation && Array.isArray(liste)) {
    const pris = liste.filter((p) => !p.essai).map((p) => p.prenom.trim().toLowerCase())
    return (
      <Accueil
        creer={(profil) => choisirProfil(nouvelIdentifiant(profil.prenom), profil)}
        retour={() => setCreation(false)}
        avertir={(prenom) => pris.includes(prenom.trim().toLowerCase()) ? `Un profil « ${prenom.trim()} » existe déjà. Si c'est toi, reviens en arrière et choisis-le : ta progression y est enregistrée.` : null}
      />
    )
  }

  const vrais = Array.isArray(liste) ? liste.filter((p) => !p.essai) : []
  const essai = Array.isArray(liste) ? liste.find((p) => p.essai) : undefined
  const locaux = liste === 'echec' ? profilsLocaux() : []
  return (
    <div className="accueil" style={fond}>
      <div className="accueil-carte">
        <p className="surtitre">{eleve ? 'Académie Kepler' : 'Suivi des parents'}</p>
        <h1>{eleve ? 'Qui es-tu ?' : 'Quel profil suivre ?'}</h1>
        {liste === 'chargement' && <p>Recherche des profils…</p>}

        {liste === 'echec' && (
          <>
            <p className="indice">{eleve ? 'Le serveur ne répond pas. Vérifie la connexion à Internet, puis réessaie.' : 'Le serveur ne répond pas. Vérifiez la connexion à Internet, puis réessayez.'}</p>
            {locaux.length > 0 && (
              <>
                <p className="champ-titre">{eleve ? 'Gardés sur cet ordinateur' : 'Copies gardées sur cet ordinateur (peut-être pas à jour)'}</p>
                <div className="liste-profils">
                  {locaux.map((p) => <LigneProfil key={p.eleve} p={{ prenom: p.essai ? 'Profil d\'essai' : p.prenom, base: p.base, quand: p.majLe || null }} onChoisir={() => choisirProfil(p.eleve)} />)}
                </div>
              </>
            )}
            <button className="bouton grand" onClick={charger}>Réessayer</button>
          </>
        )}

        {Array.isArray(liste) && (
          <>
            {vrais.length > 0 ? (
              <div className="liste-profils">
                {vrais.map((p) => <LigneProfil key={p.eleve} p={{ prenom: p.prenom, base: p.base, quand: p.maj }} onChoisir={() => choisirProfil(p.eleve)} />)}
              </div>
            ) : (
              <p>{eleve ? 'Personne n\'est encore inscrit. Crée ton profil pour commencer.' : 'Aucun profil pour l\'instant. L\'élève doit d\'abord ouvrir l\'Académie sur son ordinateur.'}</p>
            )}
            {eleve && <button className={`bouton ${vrais.length ? 'secondaire' : ''} grand`} onClick={() => setCreation(true)}>Créer un nouveau profil</button>}
            {eleve && (
              <p className="discret essai-lien">Parent qui veut essayer sans toucher à la progression de l'élève ? <button className="lien" onClick={() => choisirProfil(ESSAI)}>Ouvrir le profil d'essai</button></p>
            )}
            {!eleve && essai && (
              <>
                <p className="champ-titre">Profil d'essai</p>
                <div className="liste-profils">
                  <LigneProfil p={{ prenom: 'Profil d\'essai', base: essai.base, quand: essai.maj }} onChoisir={() => choisirProfil(essai.eleve)} />
                </div>
              </>
            )}
          </>
        )}
        <div className="pied"><button className="lien" onClick={sortir}>Changer de code ou de rôle</button></div>
      </div>
    </div>
  )
}

/** Élève, serveur injoignable, et rien sur cet ordinateur : surtout ne pas proposer de recréer un profil vide. */
export function ConnexionNecessaire() {
  const [essai, setEssai] = useState(false)
  return (
    <div className="accueil" style={fond}>
      <div className="accueil-carte">
        <p className="surtitre">Académie Kepler</p>
        <h2>Connexion nécessaire pour retrouver ta progression</h2>
        <p>Ta progression est enregistrée en ligne, et cet ordinateur n'en a pas de copie. Vérifie la connexion à Internet, puis réessaie.</p>
        <button className="bouton grand" disabled={essai} onClick={async () => { setEssai(true); await actualiser(); setEssai(false) }}>{essai ? 'Connexion…' : 'Réessayer'}</button>
        <div className="pied"><button className="lien" onClick={changerDeProfil}>Changer de profil</button></div>
      </div>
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
        <p>{erreur ?? 'Ce profil n\'a pas encore de progression. Revenez après la première séance.'}</p>
        <div className="pied">
          <button className="bouton" onClick={() => void actualiser()}>Actualiser</button>
          <button className="lien" onClick={changerDeProfil}>Changer de profil</button>
          <button className="lien" onClick={sortir}>Changer de code ou de rôle</button>
        </div>
      </div>
    </div>
  )
}

export function BandeauSuivi() {
  const m = useMemoire()
  const { erreur, majServeur } = useEnLigne()
  const quand = majServeur ? dateLongue(majServeur) : null
  const nom = m.profil?.essai ? 'du profil d\'essai' : `de ${m.profil?.prenom}`
  return (
    <div className="bandeau-suivi">
      <span><b>Suivi des parents.</b> {erreur ?? <>Vous voyez la progression {nom}{quand ? <>, enregistrée en ligne {quand}</> : null}. Rien de ce que vous faites ici ne la modifie.</>}</span>
      <button className="bouton secondaire" onClick={() => void actualiser()}>Actualiser</button>
      <button className="lien" onClick={changerDeProfil}>Changer de profil</button>
    </div>
  )
}

/** Élève : le dernier envoi a échoué. Bien visible, parce que tant que ça dure, rien de nouveau ne peut commencer. */
export function BandeauHorsLigne() {
  const { sauvegarde } = useEnLigne()
  return (
    <div className="bandeau-hors-ligne" role="alert">
      <span><b>Ta progression n'est plus enregistrée en ligne.</b> Elle est gardée sur cet ordinateur et partira dès le retour de la connexion. Tu peux finir ce que tu as commencé, mais pas commencer autre chose.</span>
      <button className="bouton secondaire" disabled={sauvegarde === 'envoi'} onClick={reessayer}>{sauvegarde === 'envoi' ? 'Envoi…' : 'Réessayer'}</button>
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
