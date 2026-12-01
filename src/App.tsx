import { useEffect } from 'react'
import { ajouterTemps, grade, remettreAZero, serieDeJours, useMemoire } from './moteur/memoire'
import { aujourdhui } from './moteur/nombres'
import { Barre, aller, urlPhoto, useRoute } from './ui/base'
import { MissionVue } from './ui/mission'
import { Accueil, Carte, ChapitreVue, Echauffement, Revision, TestDeDepart } from './ui/pages'
import { Carnet, Parent } from './ui/suivi'
import { Fiche, ListeFiches } from './ui/fiches'
import { EN_LIGNE, changerDeProfil, envoyerMaintenant, useEnLigne } from './moteur/enligne'
import { Acces, Attente, BandeauHorsLigne, BandeauSuivi, ChoixProfil, ConnexionNecessaire, SuiviVide, Temoin } from './ui/acces'
import { Demo, DemoChapitre } from './ui/demo'

/** Compte le temps de travail : seulement quand la page est visible. */
function useChrono(actif: boolean) {
  useEffect(() => {
    if (!actif) return
    const PAS = 15
    const i = setInterval(() => { if (document.visibilityState === 'visible') ajouterTemps(PAS) }, PAS * 1000)
    return () => clearInterval(i)
  }, [actif])
}

function Entete({ page, suivi }: { page: string; suivi: boolean }) {
  const m = useMemoire()
  const g = grade(m.xp)
  const serie = serieDeJours(m)
  const echauffe = m.jours[aujourdhui()]?.echauffement
  const lien = (chemin: string, nom: string, point = false) => (
    <button className={`nav ${page === chemin ? 'actif' : ''}`} onClick={() => aller(chemin)}>{nom}{point && <i className="point" />}</button>
  )
  return (
    <header className="entete">
      <button className="logo" onClick={() => aller('carte')}>Académie Kepler</button>
      <nav>
        {lien('carte', 'Carte')}
        {lien('echauffement', 'Échauffement', !echauffe)}
        {lien('carnet', 'Carnet')}
        {lien('fiches', 'Fiches')}
        {lien('parent', 'Parent')}
      </nav>
      <div className="profil">
        {m.profil?.essai && (
          <span className="badge-essai" title="La progression de ce profil ne compte pas.">
            Profil d'essai
            {!suivi && <button className="lien" onClick={() => {
              if (!window.confirm('Remettre le profil d\'essai à zéro ? Toute sa progression sera effacée. Les autres profils ne changent pas.')) return
              remettreAZero()
              envoyerMaintenant()
              aller('carte')
            }}>Remettre à zéro</button>}
          </span>
        )}
        {EN_LIGNE && !suivi && <Temoin />}
        {serie > 0 && <span className="serie" title="Jours de travail d'affilée">{serie} jour{serie > 1 ? 's' : ''} d'affilée</span>}
        <div className="grade">
          <span>{g.nom} {m.profil?.prenom}</span>
          <Barre valeur={g.dans} max={g.palier} couleur="var(--orange)" />
        </div>
        {m.profil && <img className="avatar" src={urlPhoto(m.profil.base)} alt="" />}
      </div>
    </header>
  )
}

export default function App() {
  const m = useMemoire()
  const route = useRoute()
  const ligne = useEnLigne()
  const suivi = ligne.acces?.role === 'parent'
  const page = route[0] ?? (suivi ? 'parent' : 'carte')
  const arg = route[1] ?? ''
  useChrono(!suivi && ligne.pret)

  if (EN_LIGNE && !ligne.acces) return <Acces />
  if (EN_LIGNE && !ligne.acces?.eleve) return <ChoixProfil />
  if (EN_LIGNE && !ligne.pret) return <Attente />
  if (page === 'fiche') return <Fiche id={arg} />
  // Élève sans serveur ni copie sur l'ordinateur : jamais l'écran de création, qui ferait un profil vide.
  if (EN_LIGNE && ligne.bloque) return <ConnexionNecessaire />
  if (!m.profil) return suivi ? <SuiviVide /> : <Accueil retour={EN_LIGNE ? changerDeProfil : undefined} />

  const fondGalaxie = { backgroundImage: `linear-gradient(rgba(7,11,26,.86), rgba(7,11,26,.97)), url(${urlPhoto('galaxie')})` }
  return (
    <div className="appli" style={fondGalaxie}>
      <Entete page={page} suivi={suivi} />
      {suivi && <BandeauSuivi />}
      {EN_LIGNE && !suivi && ligne.panne && <BandeauHorsLigne />}
      <main>
        {page === 'carte' && <Carte />}
        {page === 'chapitre' && <ChapitreVue id={arg} />}
        {page === 'mission' && <MissionVue key={arg} id={arg} />}
        {page === 'test' && <TestDeDepart id={arg} />}
        {page === 'echauffement' && <Echauffement />}
        {page === 'revision' && <Revision key={arg} obj={arg} />}
        {page === 'carnet' && <Carnet />}
        {page === 'fiches' && <ListeFiches />}
        {page === 'parent' && <Parent />}
        {page === 'demo' && import.meta.env.DEV && (arg ? <DemoChapitre dossier={arg} /> : <Demo />)}
      </main>
      <footer className="pied-page">Photos : NASA et autres sources libres, créditées sous chaque image · Illustrations de l'Académie : générées par IA (Gemini) · Programme : Bulletin officiel du 5 mars 2026</footer>
    </div>
  )
}
