// Chapitre « Parallélogrammes » : les fiches à imprimer (format A4, noir sur blanc).

import type { ReactNode } from 'react'
import type { FicheAImprimer } from '../../types'
import './styles.css'

const trait = { stroke: '#111', strokeWidth: 1.4, fill: 'none' } as const
const pointille = { ...trait, strokeDasharray: '5 4', strokeWidth: 1.1 } as const
const texte = { fontSize: 11, fill: '#111' } as const

/** Une construction : le croquis à main levée, les étapes, puis un cadre vide pour tracer. */
function Construction({ titre, donnees, croquis, etapes, hauteur, verification }: { titre: string; donnees: string; croquis: ReactNode; etapes: string[]; hauteur: number; verification: string }) {
  return (
    <>
      <h2>{titre}</h2>
      <p><b>{donnees}</b></p>
      <div className="parallelogrammes-etapes">
        <svg viewBox="0 0 170 110" role="img" aria-label="Croquis à main levée">{croquis}<text x="4" y="106" fontSize="8.5" fill="#555">croquis à main levée</text></svg>
        <ol>{etapes.map((e) => <li key={e}>{e}</li>)}</ol>
      </div>
      <div className="parallelogrammes-cadre" style={{ height: hauteur }}><span>Trace ici, au crayon bien taillé. Laisse tes traits de construction.</span></div>
      <p>{verification}</p>
    </>
  )
}

function FicheConstructions() {
  return (
    <>
      <h1>Quatre constructions à la règle et au compas</h1>
      <p className="fiche-meta">Parallélogrammes · mission 2 · matériel : règle graduée, compas, rapporteur, équerre, crayon bien taillé</p>
      <p>Avant chaque tracé, regarde le croquis : il n'est pas en vraie grandeur, mais il montre ce que l'on connaît.</p>

      <Construction
        titre="1. Un parallélogramme, connaissant deux côtés et un angle"
        donnees="Construis le parallélogramme ABCD tel que AB = 6 cm, AD = 4 cm et l'angle BAD mesure 60°."
        croquis={<>
          <path d="M 20 88 L 110 88 L 150 28 L 60 28 Z" {...trait} />
          <path d="M 42 88 A 22 22 0 0 0 32 70" {...trait} strokeWidth={1} />
          <text x="46" y="76" {...texte}>60°</text>
          <text x="58" y="101" {...texte}>6 cm</text>
          <text x="14" y="56" {...texte}>4 cm</text>
          <text x="9" y="96" {...texte}>A</text><text x="113" y="96" {...texte}>B</text><text x="153" y="27" {...texte}>C</text><text x="52" y="24" {...texte}>D</text>
        </>}
        etapes={[
          'Trace le segment [AB] de 6 cm.',
          'Avec le rapporteur, trace une demi-droite d\'origine A qui fait un angle de 60° avec [AB). Place D sur cette demi-droite, à 4 cm de A.',
          'Compas : trace un arc de centre D et de rayon 6 cm (la longueur AB), puis un arc de centre B et de rayon 4 cm (la longueur AD).',
          'Les deux arcs se coupent en C. Trace [DC] et [BC].',
        ]}
        hauteur={205}
        verification="Vérifie : mesure la diagonale [AC], marque son milieu, puis mesure [BD]. Son milieu est-il le même point ? ………………"
      />

      <Construction
        titre="2. Un parallélogramme, connaissant ses diagonales"
        donnees="Construis le parallélogramme EFGH de centre O tel que EG = 8 cm, FH = 5 cm et l'angle EOF mesure 50°."
        croquis={<>
          <path d="M 15 70 L 155 50" {...pointille} /><path d="M 60 96 L 110 24" {...pointille} />
          <path d="M 15 70 L 60 96 L 155 50 L 110 24 Z" {...trait} />
          <text x="83" y="52" {...texte}>O</text>
          <text x="4" y="74" {...texte}>E</text><text x="52" y="106" {...texte}>F</text><text x="158" y="52" {...texte}>G</text><text x="112" y="20" {...texte}>H</text>
          <text x="118" y="68" {...texte}>EG = 8 cm</text><text x="20" y="30" {...texte}>FH = 5 cm</text>
        </>}
        etapes={[
          'Trace le segment [EG] de 8 cm et place son milieu O, à 4 cm de E.',
          'Avec le rapporteur, trace une droite qui passe par O et fait un angle de 50° avec [OE).',
          'Sur cette droite, place F et H de chaque côté de O, chacun à 2,5 cm de O (au compas : un cercle de centre O).',
          'Trace les quatre côtés [EF], [FG], [GH] et [HE].',
        ]}
        hauteur={205}
        verification="Pourquoi es-tu sûr que EFGH est un parallélogramme ? Je sais que ……………………………………… Or ……………………………………… Donc ………………………………"
      />

      <div className="parallelogrammes-saut" />
      <Construction
        titre="3. Un losange, au compas seulement"
        donnees="Construis le losange IJKL tel que la diagonale [IK] mesure 8 cm et les côtés mesurent 5 cm."
        croquis={<>
          <path d="M 15 55 L 155 55" {...pointille} />
          <path d="M 15 55 L 85 15 L 155 55 L 85 95 Z" {...trait} />
          <text x="4" y="59" {...texte}>I</text><text x="81" y="11" {...texte}>J</text><text x="158" y="59" {...texte}>K</text><text x="82" y="106" {...texte}>L</text>
          <text x="96" y="51" {...texte}>8 cm</text><text x="30" y="30" {...texte}>5 cm</text>
        </>}
        etapes={[
          'Trace le segment [IK] de 8 cm, au milieu du cadre.',
          'Prends un écartement de 5 cm. Trace un arc de centre I au-dessus et au-dessous de [IK].',
          'Sans changer l\'écartement, trace un arc de centre K au-dessus et au-dessous de [IK].',
          'Les arcs se coupent en J (au-dessus) et en L (au-dessous). Trace les quatre côtés.',
        ]}
        hauteur={265}
        verification="Vérifie : trace la diagonale [JL]. Combien mesure-t-elle ? ……… cm. Avec l'équerre : les diagonales sont-elles perpendiculaires ? ………"
      />

      <Construction
        titre="4. Un rectangle, grâce à ses diagonales"
        donnees="Construis un rectangle MNPQ dont les diagonales mesurent 6 cm et font entre elles un angle de 40°."
        croquis={<>
          <path d="M 25 78 L 145 32" {...pointille} /><path d="M 25 32 L 145 78" {...pointille} />
          <rect x="25" y="32" width="120" height="46" {...trait} />
          <text x="80" y="48" {...texte}>O</text>
          <text x="13" y="88" {...texte}>M</text><text x="148" y="88" {...texte}>N</text><text x="148" y="30" {...texte}>P</text><text x="13" y="30" {...texte}>Q</text>
          <text x="52" y="100" {...texte}>MP = NQ = 6 cm</text>
        </>}
        etapes={[
          'Trace le segment [MP] de 6 cm, au milieu du cadre, et place son milieu O.',
          'Trace le cercle de centre O qui passe par M : il passe aussi par P.',
          'Avec le rapporteur, trace une droite qui passe par O et fait un angle de 40° avec (MP). Elle coupe le cercle en N et en Q.',
          'Trace les quatre côtés [MN], [NP], [PQ] et [QM].',
        ]}
        hauteur={250}
        verification="Vérifie avec l'équerre : les quatre angles sont-ils droits ? ……… Explique pourquoi les diagonales ont la même longueur : ………………………………………………"
      />
    </>
  )
}

const LIGNES_SYNTHESE = ['Parallélogramme', 'Rectangle', 'Losange', 'Carré']

function FicheSynthese() {
  return (
    <>
      <h1>Parallélogrammes : ma fiche de synthèse</h1>
      <p className="fiche-meta">À compléter de mémoire, sans regarder le cahier, puis à corriger avec les leçons du carnet</p>
      <h2>Le tableau des quadrilatères</h2>
      <p>Dans la première colonne, dessine le quadrilatère à main levée avec son codage. Dans les autres, écris ce que tu sais.</p>
      <table className="fiche-tableau parallelogrammes-synthese">
        <thead><tr><th></th><th>Dessin codé</th><th>Ses côtés</th><th>Ses angles</th><th>Ses diagonales</th></tr></thead>
        <tbody>
          {LIGNES_SYNTHESE.map((l) => <tr key={l}><th>{l}</th><td /><td /><td /><td /></tr>)}
        </tbody>
      </table>
      <h2>Pour reconnaître</h2>
      <p>Si les diagonales d'un quadrilatère se coupent en leur ………………, alors c'est un ………………………………</p>
      <p>Si un parallélogramme a ses diagonales de même longueur, alors c'est un ………………………</p>
      <p>Si un parallélogramme a ses diagonales perpendiculaires, alors c'est un ………………………</p>
      <p>Vrai ou faux ? « Un quadrilatère qui a deux côtés opposés de même longueur est toujours un parallélogramme. » ……… Dessine un contre-exemple dans la marge.</p>
      <h2>Aires</h2>
      <p>Aire d'un parallélogramme = ……………… × ………………. La hauteur est ……………………………… à la base.</p>
      <svg viewBox="0 0 680 120" style={{ width: '100%' }} role="img" aria-label="Parallélogramme à compléter">
        {/* À l'échelle : base 8, hauteur 6, côté penché 6,5 (14 unités par centimètre). */}
        <path d="M 40 100 L 152 100 L 187 16 L 75 16 Z" {...trait} />
        <path d="M 75 16 L 75 100" {...pointille} /><path d="M 75 91 h 9 v 9" {...trait} strokeWidth={1} />
        <text x="96" y="116" fontSize="13">8 cm</text><text x="81" y="62" fontSize="13">6 cm</text><text x="176" y="62" fontSize="13">6,5 cm</text>
        <text x="400" y="50" fontSize="14">Aire = ……………………… = ……… cm²</text>
        <text x="400" y="86" fontSize="14">Périmètre = ……………………… = ……… cm</text>
      </svg>
      <h2>Unités</h2>
      <p>1 m = ……… cm, donc 1 m² = ……… × ……… = ……………… cm². 1 ha = ……………… m².</p>
      <p>3,5 m² = ……………… cm² ; 48 000 cm² = ……… m² ; 2,4 ha = ……………… m² ; 7 500 m² = ……… ha</p>
      <h2>Un problème de mon invention</h2>
      <p>Invente un problème où il faut calculer l'aire d'un parallélogramme et faire une conversion d'unités. Écris-le, puis résous-le.</p>
      <div className="fiche-lignes" /><div className="fiche-lignes" />
    </>
  )
}

export const FICHES: Record<string, FicheAImprimer> = {
  'parallelogrammes-constructions': { titre: 'Quatre constructions à la règle et au compas', mission: 'Mission 2', vue: FicheConstructions },
  'parallelogrammes-synthese': { titre: 'Ma fiche de synthèse', mission: 'Fin du chapitre', vue: FicheSynthese },
}
