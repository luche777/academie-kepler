// Chapitre « Calcul littéral et algébrique » : les fiches à imprimer (format A4, noir sur blanc).

import type { ReactNode } from 'react'
import type { FicheAImprimer } from '../../types'

const trait = { stroke: '#111', strokeWidth: 2.4, strokeLinecap: 'round' as const }

/** Trois étapes d'un motif d'allumettes, dessinées côte à côte. « segments(n) » donne les allumettes de l'étape n, en unités. */
function Motif({ segments, hauteur = 1 }: { segments: (n: number) => [number, number, number, number][]; hauteur?: number }) {
  const u = 34
  let x0 = 20
  const dessins: ReactNode[] = []
  for (const n of [1, 2, 3]) {
    const segs = segments(n)
    const largeur = Math.max(...segs.flatMap((s) => [s[0], s[2]]))
    dessins.push(
      <g key={n}>
        {segs.map((s, i) => <line key={i} x1={x0 + s[0] * u} y1={14 + (hauteur - s[1]) * u} x2={x0 + s[2] * u} y2={14 + (hauteur - s[3]) * u} {...trait} />)}
        <text x={x0 + (largeur * u) / 2} y={hauteur * u + 38} textAnchor="middle" fontSize="13">Étape {n}</text>
      </g>,
    )
    x0 += largeur * u + 70
  }
  return <svg viewBox={`0 0 700 ${hauteur * u + 48}`} style={{ width: '100%', margin: '6px 0' }}>{dessins}</svg>
}

const carres = (n: number): [number, number, number, number][] => [[0, 0, 0, 1], ...Array.from({ length: n }, (_, i): [number, number, number, number][] => [[i, 0, i + 1, 0], [i, 1, i + 1, 1], [i + 1, 0, i + 1, 1]]).flat()]
const triangles = (n: number): [number, number, number, number][] => {
  const P = (j: number): [number, number] => [j / 2, j % 2 ? 0.87 : 0]
  return [...Array.from({ length: n + 1 }, (_, j): [number, number, number, number] => [...P(j), ...P(j + 1)]), ...Array.from({ length: n }, (_, j): [number, number, number, number] => [...P(j), ...P(j + 2)])]
}
const maisons = (n: number): [number, number, number, number][] => [[0, 0, 0, 1], ...Array.from({ length: n }, (_, i): [number, number, number, number][] => [[i, 0, i + 1, 0], [i + 1, 0, i + 1, 1], [i, 1, i + 0.5, 1.7], [i + 0.5, 1.7, i + 1, 1]]).flat()]

function TableauEtapes({ objet }: { objet: string }) {
  const etapes = ['1', '2', '3', '4', '5', '10', '100', 'n']
  return (
    <table className="fiche-tableau">
      <tbody>
        <tr><th>Étape</th>{etapes.map((e) => <th key={e} style={{ textAlign: 'center' }}>{e}</th>)}</tr>
        <tr><th>Nombre {objet}</th>{etapes.map((e) => <td key={e} />)}</tr>
      </tbody>
    </table>
  )
}

function FicheMotifs() {
  return (
    <>
      <h1>Atelier : les motifs d'allumettes</h1>
      <p className="fiche-meta">Calcul littéral · mission 1 · matériel : une quarantaine d'allumettes, de cure-dents ou de petits bâtons</p>
      <p>Pour chaque suite : construis les étapes 1 à 5 avec tes bâtons, compte, remplis le tableau. Pour l'étape 10, ne construis plus : cherche ce qui s'ajoute à chaque étape. La dernière case est la formule, qui marche pour toutes les étapes.</p>
      <h2>1. Les carrés accolés</h2>
      <Motif segments={carres} />
      <TableauEtapes objet="d'allumettes" />
      <p>Ce qui s'ajoute à chaque étape : ……… allumettes. Ce qui ne change pas : ………………………………………………</p>
      <h2>2. Les triangles accolés</h2>
      <Motif segments={triangles} />
      <TableauEtapes objet="d'allumettes" />
      <p>Ce qui s'ajoute à chaque étape : ……… allumettes. Ce qui ne change pas : ………………………………………………</p>
      <h2>3. Les maisons accolées</h2>
      <Motif segments={maisons} hauteur={1.7} />
      <TableauEtapes objet="d'allumettes" />
      <h2>4. Défi</h2>
      <p>Avec exactement 100 allumettes, jusqu'à quelle étape des carrés accolés peut-on aller ? Reste-t-il des allumettes ? Explique ton raisonnement.</p>
      <div className="fiche-lignes" />
      <h2>5. Ton motif</h2>
      <p>Au dos de la feuille, invente une suite de motifs, dessine ses trois premières étapes, puis écris sa formule. Fais-la deviner à quelqu'un de la maison.</p>
    </>
  )
}

function Tour({ numero, titre, script, colonnes, secret }: { numero: number; titre: string; script: string[]; colonnes: string[]; secret: string }) {
  return (
    <>
      <h2>Tour {numero} · {titre}</h2>
      <p><b>Ce que tu dis au spectateur :</b> {script.map((s, i) => <span key={i}>« {s} » </span>)}</p>
      <p><b>Trois essais, avant le spectacle :</b></p>
      <table className="fiche-tableau">
        <tbody>
          <tr>{colonnes.map((c) => <th key={c} style={{ textAlign: 'center', width: 'auto' }}>{c}</th>)}</tr>
          {[1, 2, 3].map((l) => <tr key={l}>{colonnes.map((c) => <td key={c} />)}</tr>)}
        </tbody>
      </table>
      <p><b>Ma conjecture :</b> ……………………………………………………………………………………………………………</p>
      <p><b>La preuve, avec la lettre n :</b> {secret}</p>
      <div className="fiche-lignes" style={{ height: 64 }} />
    </>
  )
}

function FicheMagie() {
  return (
    <>
      <h1>Spectacle : trois tours de magie</h1>
      <p className="fiche-meta">Calcul littéral · mission 5 · un magicien (toi), un spectateur, une feuille de brouillon pour le spectateur</p>
      <p>Un vrai magicien ne révèle jamais son secret… sauf s'il est mathématicien. Pour chaque tour : fais trois essais, écris ta conjecture, puis prouve-la avec une lettre. Ensuite seulement, en scène !</p>
      <Tour numero={1} titre="Le double caché"
        script={['Pense à un nombre.', 'Ajoute 5.', 'Multiplie le résultat par 2.', 'Retire 10.', 'Dis-moi ton résultat : je devine ton nombre.']}
        colonnes={['Nombre pensé', 'J\'ajoute 5', 'Je multiplie par 2', 'Je retire 10']}
        secret="écris le résultat en fonction de n, développe et réduis. Comment retrouves-tu le nombre pensé ?" />
      <Tour numero={2} titre="Les trois voisins"
        script={['Choisis trois nombres entiers qui se suivent, sans me les dire.', 'Additionne-les.', 'Dis-moi la somme : je te donne tes trois nombres.']}
        colonnes={['Premier nombre', 'Deuxième', 'Troisième', 'Somme']}
        secret="appelle n le premier nombre, écris la somme, réduis-la, puis factorise-la. Que vaut la somme divisée par 3 ?" />
      <Tour numero={3} titre="Toujours 6"
        script={['Pense à un nombre.', 'Ajoute 3.', 'Multiplie le résultat par 2.', 'Retire le double du nombre que tu avais pensé.', 'Tu as trouvé 6 !']}
        colonnes={['Nombre pensé', 'J\'ajoute 3', 'Je multiplie par 2', 'Je retire le double du nombre']}
        secret="écris le résultat en fonction de n, développe et réduis. Pourquoi le nombre pensé n'a-t-il aucune importance ?" />
      <h2>À toi : invente un tour</h2>
      <p>Au dos de la feuille, invente un tour dont le résultat est toujours le triple du nombre pensé, ou toujours le même nombre. Écris ce que tu dis au spectateur, puis la preuve.</p>
    </>
  )
}

export const FICHES: Record<string, FicheAImprimer> = {
  'litteral-motifs': { titre: 'Atelier : les motifs d\'allumettes', mission: 'Mission 1', vue: FicheMotifs },
  'litteral-magie': { titre: 'Spectacle : trois tours de magie', mission: 'Mission 5', vue: FicheMagie },
}
