// Chapitre « La pensée informatique » : les fiches à imprimer (format A4), pour programmer sans ordinateur.

import type { FicheAImprimer } from '../../types'

/** Un quadrillage vierge. « depart » place le point D (colonne, rangée comptées depuis le coin en bas à gauche) et sa flèche vers la droite. */
function Quadrillage({ colonnes, rangees, depart, pas = 22 }: { colonnes: number; rangees: number; depart?: [number, number]; pas?: number }) {
  const L = colonnes * pas, H = rangees * pas
  const x = depart ? depart[0] * pas : 0, y = depart ? (rangees - depart[1]) * pas : 0
  return (
    <svg viewBox={`-3 -3 ${L + 6} ${H + 6}`} className="informatique-fiche-grille" style={{ maxWidth: L + 6 }}>
      {Array.from({ length: colonnes + 1 }, (_, i) => <line key={`v${i}`} x1={i * pas} x2={i * pas} y1="0" y2={H} stroke="#999" strokeWidth="0.7" />)}
      {Array.from({ length: rangees + 1 }, (_, i) => <line key={`h${i}`} y1={i * pas} y2={i * pas} x1="0" x2={L} stroke="#999" strokeWidth="0.7" />)}
      {depart && (
        <>
          <line x1={x} y1={y} x2={x + pas * 0.75} y2={y} stroke="#111" strokeWidth="2" />
          <path d={`M ${x + pas * 0.85} ${y} l -7 -4 v 8 z`} fill="#111" />
          <circle cx={x} cy={y} r="3.5" fill="#111" />
          <text x={x - 5} y={y + 15} fontSize="12" textAnchor="end" fontWeight="700">D</text>
        </>
      )}
    </svg>
  )
}

function LignesDeProgramme({ n }: { n: number }) {
  return (
    <table className="informatique-fiche-cases">
      <tbody>{Array.from({ length: n }, (_, i) => <tr key={i}><td>{i + 1}</td><td /></tr>)}</tbody>
    </table>
  )
}

function FicheRobot() {
  return (
    <>
      <h1>Le robot de la maison</h1>
      <p className="fiche-meta">La pensée informatique · mission 1 · à deux : toi, le programmeur, et une personne de ta famille, le robot · sans ordinateur</p>
      <h2>1. Les règles</h2>
      <p>Le robot ne comprend que quatre instructions : <b>AVANCER DE … PAS</b>, <b>TOURNER À GAUCHE</b> (un quart de tour sur place), <b>TOURNER À DROITE</b> (un quart de tour sur place) et <b>RÉPÉTER … FOIS [ … ]</b>.</p>
      <p>Le robot exécute le programme à la lettre, une instruction après l'autre, sans réfléchir et sans rien deviner. S'il arrive devant un obstacle, il s'arrête et dit « bip ». Pendant l'exécution, le programmeur n'a pas le droit de parler : tout doit être écrit.</p>
      <h2>2. La mission</h2>
      <p>Choisis un point de départ et un point d'arrivée dans une pièce, avec au moins un meuble à contourner. Dessine le plan vu de dessus : le départ D, l'arrivée A, les obstacles.</p>
      <Quadrillage colonnes={26} rangees={7} pas={24} />
      <div className="informatique-fiche-deux">
        <div>
          <h2>3. Mon programme, version 1</h2>
          <LignesDeProgramme n={8} />
        </div>
        <div>
          <h2>5. Mon programme, version 2 (corrigée)</h2>
          <LignesDeProgramme n={8} />
        </div>
      </div>
      <h2>4. Le test : mon compte rendu de bogue</h2>
      <p>Le robot lit la version 1 et l'exécute. Un bogue, c'est une erreur dans le programme : presque tous les programmes en ont au premier essai.</p>
      <p>Ce que j'attendais : ……………………………………………………………………………………………………………………</p>
      <p>Ce qui s'est passé : ……………………………………………………………………………………………………………………</p>
      <p>Ce que j'ai corrigé : …………………………………………………………………………………………………………………</p>
      <h2>6. On échange les rôles</h2>
      <p>Le robot devient programmeur et choisit une nouvelle mission. Qui écrit le programme le plus court ? Pense à l'instruction RÉPÉTER.</p>
    </>
  )
}

function FicheTraces() {
  return (
    <>
      <h1>Trace le programme</h1>
      <p className="fiche-meta">La pensée informatique · mission 3 · matériel : crayon bien taillé, règle</p>
      <p>Tu es le lutin. Pars du point D, dans le sens de la flèche. Ton stylo est posé : tu traces un trait à la règle chaque fois que tu avances. <b>1 pas = 1 carreau.</b> « Tourner » se fait sur place, d'un quart de tour (90°).</p>
      <div className="informatique-fiche-deux">
        <div>
          <h2>Programme A</h2>
          <p className="informatique-fiche-programme">répéter 4 fois [<br />&nbsp;&nbsp;avancer de 3 pas<br />&nbsp;&nbsp;tourner à gauche de 90°<br />]</p>
          <Quadrillage colonnes={12} rangees={6} depart={[4, 1]} />
          <p>Figure obtenue : ……………………………………</p>
        </div>
        <div>
          <h2>Programme B</h2>
          <p className="informatique-fiche-programme">répéter 3 fois [<br />&nbsp;&nbsp;avancer de 2 pas<br />&nbsp;&nbsp;tourner à gauche de 90°<br />&nbsp;&nbsp;avancer de 1 pas<br />&nbsp;&nbsp;tourner à droite de 90°<br />]</p>
          <Quadrillage colonnes={12} rangees={5} depart={[2, 1]} />
          <p>Cela ressemble à : ……………………………………</p>
        </div>
      </div>
      <div className="informatique-fiche-deux">
        <div>
          <h2>Programme C (sans boucle)</h2>
          <p className="informatique-fiche-programme">avancer de 1 pas, tourner à gauche de 90°<br />avancer de 2 pas, tourner à gauche de 90°<br />avancer de 3 pas, tourner à gauche de 90°<br />avancer de 4 pas, tourner à gauche de 90°<br />avancer de 5 pas</p>
          <Quadrillage colonnes={12} rangees={7} depart={[5, 3]} />
        </div>
        <div>
          <h2>À toi d'écrire</h2>
          <p>Écris un programme, avec « répéter », qui trace un rectangle de 5 carreaux sur 2. Puis exécute-le toi-même sur le quadrillage pour le tester.</p>
          <LignesDeProgramme n={5} />
          <Quadrillage colonnes={12} rangees={5} depart={[3, 1]} />
        </div>
      </div>
      <h2>Pour vérifier</h2>
      <p>Après le programme A, es-tu revenu exactement au point D ? Combien de pas as-tu parcourus en tout : …… × …… = …… pas.</p>
      <h2>Défi facultatif, si tu as Scratch (gratuit : scratch.mit.edu)</h2>
      <p>Ajoute l'extension « Stylo », puis assemble : « quand le drapeau vert est cliqué », « stylo en position d'écriture », « répéter 4 fois », « avancer de 100 pas », « tourner ↺ de 90 degrés ». Tu obtiens le carré du programme A. Transforme-le ensuite en triangle équilatéral.</p>
    </>
  )
}

export const FICHES: Record<string, FicheAImprimer> = {
  'informatique-robot': { titre: 'Jeu : le robot de la maison', mission: 'Mission 1', vue: FicheRobot },
  'informatique-traces': { titre: 'Trace le programme sur quadrillage', mission: 'Mission 3', vue: FicheTraces },
}
