// Chapitre « Repérage sur une droite et dans le plan » : les fiches à imprimer (format A4).

import type { FicheAImprimer } from '../../types'
import type { Pt } from '../../../moteur/types'
import { fmt } from '../../../moteur/nombres'
import './styles.css'

/** Un repère vierge, quadrillé, gradué de 1 en 1 (traits noirs, pour l'impression). */
function RepereVierge({ xmin, xmax, ymin, ymax, u }: { xmin: number; xmax: number; ymin: number; ymax: number; u: number }) {
  const M = 20
  const L = (xmax - xmin) * u + 2 * M, H = (ymax - ymin) * u + 2 * M
  const X = (x: number) => M + (x - xmin) * u, Y = (y: number) => M + (ymax - y) * u
  const xs = Array.from({ length: xmax - xmin + 1 }, (_, i) => xmin + i)
  const ys = Array.from({ length: ymax - ymin + 1 }, (_, i) => ymin + i)
  const halo = { stroke: '#fff', strokeWidth: 2.5, paintOrder: 'stroke' as const, fontSize: 9, fill: '#111' }
  return (
    <svg viewBox={`0 0 ${L} ${H}`} width={L} height={H} className="reperage-fiche-repere">
      {xs.map((x) => <line key={`v${x}`} x1={X(x)} x2={X(x)} y1={Y(ymin)} y2={Y(ymax)} stroke="#999" strokeWidth="0.6" />)}
      {ys.map((y) => <line key={`h${y}`} x1={X(xmin)} x2={X(xmax)} y1={Y(y)} y2={Y(y)} stroke="#999" strokeWidth="0.6" />)}
      <line x1={X(xmin) - 6} x2={X(xmax) + 10} y1={Y(0)} y2={Y(0)} stroke="#111" strokeWidth="1.5" />
      <line x1={X(0)} x2={X(0)} y1={Y(ymin) + 6} y2={Y(ymax) - 10} stroke="#111" strokeWidth="1.5" />
      <path d={`M ${X(xmax) + 16} ${Y(0)} l -8 -4 v 8 z M ${X(0)} ${Y(ymax) - 16} l -4 8 h 8 z`} fill="#111" />
      {xs.filter((x) => x !== 0).map((x) => <text key={`x${x}`} x={X(x)} y={Y(0) + 11} textAnchor="middle" {...halo}>{fmt(x)}</text>)}
      {ys.filter((y) => y !== 0).map((y) => <text key={`y${y}`} x={X(0) - 4} y={Y(y) + 3} textAnchor="end" {...halo}>{fmt(y)}</text>)}
      <text x={X(0) - 4} y={Y(0) + 11} textAnchor="end" {...halo}>0</text>
    </svg>
  )
}

const EPEE: Pt[] = [[0, 6], [1, 5], [1, -2], [3, -2], [3, -3], [1, -3], [1, -5], [0, -6], [-1, -5], [-1, -3], [-3, -3], [-3, -2], [-1, -2], [-1, 5]]

function FicheDessin() {
  return (
    <>
      <h1>Dessins par coordonnées</h1>
      <p className="fiche-meta">Repérage dans le plan · mission 2 · matériel : crayon bien taillé, règle, gomme</p>
      <h2>1. Le dessin caché</h2>
      <div className="reperage-fiche-duo">
        <RepereVierge xmin={-6} xmax={6} ymin={-7} ymax={7} u={19} />
        <div>
          <p>Place les points dans l'ordre, par une petite croix, et relie chaque point au précédent <b>à la règle</b>. Pour finir, relie le dernier point au premier. Rappel : dans (3 ; −2), l'abscisse 3 se lit sur l'axe horizontal et l'ordonnée −2 sur l'axe vertical.</p>
          <ol className="reperage-fiche-points">{EPEE.map((p, i) => <li key={i}>({fmt(p[0])} ; {fmt(p[1])})</li>)}</ol>
          <p>Qu'as-tu dessiné ? ……………………………………………</p>
        </div>
      </div>
      <p>Quels points du dessin sont sur l'axe des ordonnées ? ………………………… Quel numéro porte le point d'abscisse −3 et d'ordonnée −2 ? ……… Cite deux points qui ont la même abscisse : ……………… et ………………</p>
      <h2>2. À toi d'inventer</h2>
      <div className="reperage-fiche-duo">
        <RepereVierge xmin={-6} xmax={6} ymin={-7} ymax={7} u={19} />
        <div>
          <p>Dessine à la règle une figure dont tous les sommets sont sur des points du quadrillage : au moins 8 sommets, placés des deux côtés de chaque axe. Numérote-les, puis écris ici leur liste de coordonnées, dans l'ordre.</p>
          <div className="reperage-fiche-lignes" />
          <p>Recopie seulement la liste sur une feuille et donne-la à quelqu'un de la maison : retrouve-t-il ton dessin ?</p>
        </div>
      </div>
      <p className="reperage-fiche-petit">Pour vérifier la partie 1 : on obtient une épée, pointe en haut. Sur l'axe des ordonnées : les points n° 1 et n° 8. Le point (−3 ; −2) est le n° 12.</p>
    </>
  )
}

function FicheBataille() {
  return (
    <>
      <h1>Bataille spatiale à deux</h1>
      <p className="fiche-meta">Repérage dans le plan · jeu pour 2 joueurs · une fiche par joueur, un crayon chacun, et de quoi cacher sa fiche</p>
      <div className="reperage-fiche-grilles">
        <figure><figcaption>Ma flotte</figcaption><RepereVierge xmin={-5} xmax={5} ymin={-5} ymax={5} u={28} /></figure>
        <figure><figcaption>Mes tirs</figcaption><RepereVierge xmin={-5} xmax={5} ymin={-5} ymax={5} u={28} /></figure>
      </div>
      <div className="reperage-fiche-regles">
        <h2>Préparation</h2>
        <p>Chaque joueur cache sa fiche. Sur le repère « Ma flotte », il dessine en secret ses vaisseaux. Un vaisseau est une rangée de points du quadrillage qui se suivent, tous sur une même ligne horizontale ou verticale :</p>
        <p>1 croiseur (4 points) · 2 frégates (3 points chacune) · 2 chasseurs (2 points chacun).</p>
        <p>Deux vaisseaux ne passent jamais par le même point. Un vaisseau peut couper un axe.</p>
        <h2>Déroulement</h2>
        <p>Chacun son tour, un joueur annonce un tir par ses coordonnées : « Tir en (−3 ; 2) ! ». L'abscisse d'abord, l'ordonnée ensuite.</p>
        <p>L'autre joueur regarde ce point sur le repère « Ma flotte » et répond « Manqué », « Touché » ou « Touché, coulé » quand tous les points du vaisseau ont été touchés.</p>
        <p>Le tireur note son tir sur le repère « Mes tirs » : une croix pour un tir manqué, un rond pour un tir qui touche.</p>
        <p><b>Règle d'or :</b> un tir annoncé part là où il a été annoncé. Si tu dis (2 ; −3) en pensant (−3 ; 2), tant pis pour toi !</p>
        <p>Le premier qui coule toute la flotte adverse a gagné.</p>
        <h2>Pour aller plus loin</h2>
        <p>Rejouez en changeant les graduations des deux repères avant de commencer : barrez les nombres et écrivez 10, 20, 30… à la place de 1, 2, 3… (ou 0,5 ; 1 ; 1,5…). Les tirs s'annoncent alors avec ces nouveaux nombres.</p>
      </div>
    </>
  )
}

export const FICHES: Record<string, FicheAImprimer> = {
  'reperage-dessin': { titre: 'Dessins par coordonnées', mission: 'Mission 2', vue: FicheDessin },
  'reperage-bataille': { titre: 'Jeu : la bataille spatiale à deux', mission: 'Fin du chapitre', vue: FicheBataille },
}
