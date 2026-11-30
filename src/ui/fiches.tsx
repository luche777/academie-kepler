// Les fiches à imprimer (format A4) : affichage d'une fiche et liste de toutes les fiches, chapitre par chapitre.

import { FICHES, FICHES_PAR_CHAPITRE } from '../contenu'

export function Fiche({ id }: { id: string }) {
  const f = FICHES[id]
  if (!f) return <div className="page"><div className="panneau">Fiche introuvable.</div></div>
  const Vue = f.vue
  return (
    <div className="fiche-page">
      <div className="fiche-barre">
        <a href="#/fiches">← Toutes les fiches</a>
        <button className="bouton" onClick={() => window.print()}>Imprimer</button>
      </div>
      <article className="fiche">
        <div className="fiche-entete"><span>Académie Kepler · Mathématiques 5e</span><span>Prénom : ………………… Date : …………</span></div>
        <Vue />
      </article>
    </div>
  )
}

export function ListeFiches() {
  return (
    <div className="page">
      <h1>Fiches à imprimer</h1>
      <p className="discret">Du travail sur papier, à la règle et au crayon : indispensable pour apprendre à tracer, à rédiger et à mener une expérience.</p>
      {FICHES_PAR_CHAPITRE.map(({ chapitre, fiches }) => (
        <section key={chapitre}>
          <h2 className="titre-section">{chapitre}</h2>
          <div className="liste-fiches">
            {fiches.map(([id, f]) => (
              <a key={id} className="panneau" href={`#/fiche/${id}`}><span className="surtitre">{f.mission}</span><h3>{f.titre}</h3></a>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
