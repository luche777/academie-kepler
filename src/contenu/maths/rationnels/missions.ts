// Chapitre « Nombres rationnels » : les trois missions, étape par étape, et la carte de savant.
// Monde : Mars. Les récits se passent sur la base martienne (imaginaire) Arès ; les faits historiques de la carte sont réels.

import type { CarteSavant, Couleur, ElementGeo, Mission } from '../../../moteur/types'
import { frac } from '../../../moteur/nombres'

const O = (n: number | string) => `nombres-rationnels.${n}`

export const CARTES: Record<string, CarteSavant> = {
  'rationnels-fibonacci': {
    id: 'rationnels-fibonacci',
    nom: 'Léonard de Pise, dit Fibonacci',
    epoque: 'Italie, vers 1170 – vers 1250',
    image: 'rationnels-liber-abaci',
    legende: 'Une page du Liber abaci de Fibonacci (copie manuscrite, Bibliothèque nationale centrale de Florence). Dans la marge, à droite : 1, 2, 3, 5, 8, 13…',
    texte: [
      'Adolescent, Léonard de Pise rejoint son père à Béjaïa, en Algérie, où celui-ci travaille pour les marchands de Pise. Il y apprend à calculer avec les chiffres venus d\'Inde, bien plus pratiques que les chiffres romains.',
      'En 1202, il écrit le Liber abaci, le « livre du calcul ». Il y note les fractions avec un trait horizontal entre le numérateur et le dénominateur, comme les mathématiciens arabes : c\'est l\'écriture que tu utilises aujourd\'hui.',
      'C\'est dans ce même livre qu\'il pose un célèbre problème de lapins, d\'où vient la suite 1, 1, 2, 3, 5, 8, 13… que l\'on appelle aujourd\'hui la suite de Fibonacci.',
    ],
  },
}

// ───────────── Figures des leçons : des bandes partagées ─────────────

/** Une bande de 12 unités de long, partagée en « parts » parts ; un trait blanc toutes les « gros » parts, gris sinon. */
function bande(y: number, parts: number, gros: number, couleurs: [number, number, Couleur][]): ElementGeo[] {
  const x0 = 0.5, w = 12 / parts
  return [
    // Le socle remplit les polygones d'une couleur très transparente : on en superpose quatre pour que la couleur se voie bien.
    ...[0, 1, 2, 3].flatMap(() => couleurs.map(([de, a, couleur]): ElementGeo => ({ t: 'polygone', pts: [[x0 + de * w, y], [x0 + a * w, y], [x0 + a * w, y + 1], [x0 + de * w, y + 1]], couleur, rempli: true }))),
    ...Array.from({ length: parts + 1 }, (_, k): ElementGeo => ({ t: 'segment', a: [x0 + k * w, y], b: [x0 + k * w, y + 1], couleur: k % gros === 0 ? 'blanc' : 'gris' })),
    { t: 'polygone', pts: [[x0, y], [x0 + 12, y], [x0 + 12, y + 1], [x0, y + 1]], couleur: 'blanc' },
  ]
}

export const MISSIONS: Mission[] = [
  {
    id: 'rationnels-1',
    numero: 1,
    titre: 'Deux tiers ou trois quarts ?',
    accroche: 'Deux réservoirs, deux jauges, une seule question : lequel est le plus rempli ?',
    image: 'ia-rationnels-1',
    objectifs: [O(1)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-rationnels-1',
        titre: 'Les deux réservoirs',
        texte: [
          'Cadet {prenom}, bienvenue sur la base martienne Arès. Sur Mars, pas de rivière ni de robinet : l\'eau se trouve surtout sous forme de glace. Chaque litre que l\'on en tire est stocké dans des réservoirs, et surveillé de près.',
          `Ce matin, deux réservoirs identiques peuvent alimenter la serre. La jauge du premier indique qu'il est rempli aux ${frac(2, 3)}. Celle du second : aux ${frac(3, 4)}.`,
          'Il faut brancher la serre sur le plus rempli des deux. Mais lequel ? Deux tiers, trois quarts… Rien n\'est pareil, ni en haut ni en bas. À toi de trouver comment les comparer.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'rationnels-mur',
        titre: 'Le mur de fractions',
        consigne: 'Chaque rangée du mur est la même bande, partagée en parts égales. Clique sur une brique pour colorier la rangée jusqu\'à elle.',
      },
      {
        type: 'decouverte',
        widget: 'rationnels-duel',
        titre: 'Le duel des bandes',
        consigne: 'Pour chaque duel, fais d\'abord ta prédiction. Puis recoupe les parts des bandes pour vérifier.',
      },
      {
        type: 'conjecture',
        enonce: `Si on ajoute 1 au numérateur a et au dénominateur b d'une fraction, on obtient une fraction égale : ${frac('a', 'b')} = ${frac('a + 1', 'b + 1')}.`,
        vraie: false,
        contre: (a, b) => Number.isInteger(a) && Number.isInteger(b) && b !== 0 && b !== -1 && a !== b,
        essai: (a, b) =>
          !Number.isInteger(a) || !Number.isInteger(b) ? 'Choisis deux nombres entiers : a est le numérateur, b le dénominateur.'
          : b === 0 || b === -1 ? 'Un dénominateur ne peut pas être égal à 0 : il faut que b et b + 1 soient différents de 0. Choisis un autre nombre pour b.'
          : `${a}/${b} = 1, et ${a + 1}/${b + 1} = 1 aussi : avec cet exemple, les deux fractions sont égales. Mais c'est un cas très particulier. Essaie avec un numérateur et un dénominateur différents.`,
        aideContre: 'Ici, a est le numérateur et b le dénominateur. Cherche une fraction a/b qui change de valeur quand on ajoute 1 en haut et en bas.',
        conclusion: 'C\'est faux. Par exemple, 1/2 n\'est pas égal à 2/3 : la moitié d\'une bande est plus courte que ses deux tiers. Ajouter le même nombre en haut et en bas change la fraction (sauf quand elle vaut 1). Pour obtenir une fraction égale, il faut multiplier ou diviser le numérateur et le dénominateur par un même nombre.',
      },
      {
        type: 'retenir',
        id: 'rationnels-1',
        titre: 'Comparer des fractions',
        points: [
          `On obtient une fraction égale en multipliant (ou en divisant) le numérateur et le dénominateur par un même nombre différent de 0 : ${frac(2, 3)} = ${frac('2 × 4', '3 × 4')} = ${frac(8, 12)}.`,
          'Si deux fractions ont le même dénominateur, la plus grande est celle qui a le plus grand numérateur.',
          'Si les dénominateurs sont différents, on écrit d\'abord les deux fractions avec le même dénominateur, puis on compare les numérateurs.',
          'Attention : plus le dénominateur est grand, plus les parts sont petites. Avec le même numérateur, la plus grande fraction est celle qui a le plus petit dénominateur.',
        ],
        exemples: [
          `${frac(2, 7)} < ${frac(5, 7)}`,
          `${frac(2, 3)} = ${frac(8, 12)} et ${frac(3, 4)} = ${frac(9, 12)}, donc ${frac(2, 3)} < ${frac(3, 4)}`,
          `${frac(3, 5)} > ${frac(3, 8)}`,
          `${frac(8, 3)} > 1 et ${frac(6, 7)} < 1, donc ${frac(8, 3)} > ${frac(6, 7)}`,
        ],
        figure: {
          type: 'geo',
          vue: [0, 0.2, 13, 5.1],
          elements: [
            { t: 'texte', p: [6.5, 4.6], txt: '2/3 = 8/12', couleur: 'cyan' },
            ...bande(3.1, 12, 4, [[0, 8, 'cyan']]),
            { t: 'texte', p: [6.5, 2.2], txt: '3/4 = 9/12', couleur: 'orange' },
            ...bande(0.7, 12, 3, [[0, 9, 'orange']]),
          ],
        },
      },
      { type: 'entrainement', titre: 'Le contrôle des jauges', objectifs: [O('a2'), O(1)] },
      {
        type: 'papier',
        id: 'rationnels-1-papier',
        fiche: 'rationnels-bandes',
        titre: 'À découper : tes bandes de fractions',
        consigne: 'Imprime la fiche, colorie et découpe tes bandes de fractions, puis fais les activités avec elles : comparer, trouver des fractions égales, additionner. Garde les bandes dans une enveloppe, elles resserviront. Reviens cocher quand tu as terminé.',
      },
    ],
  },
  {
    id: 'rationnels-2',
    numero: 2,
    titre: 'Soirée pizza',
    accroche: 'Une demi-pizza plus un tiers de pizza, ça fait combien ? Sûrement pas deux cinquièmes.',
    image: 'ia-rationnels-2',
    objectifs: [O(2)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'ia-rationnels-2',
        titre: 'Les restes du festin',
        texte: [
          'Ce soir, c\'est fête à la base Arès : le four de la cuisine a sorti des pizzas géantes, toutes de la même taille.',
          `Après le repas, il reste ${frac(1, 2)} pizza aux champignons et ${frac(1, 3)} de pizza au fromage. Le cuisinier veut ranger les restes dans une seule boîte, prévue pour une pizza entière. Quelle part de la boîte sera remplie ?`,
          `Un cadet lance : « Facile ! ${frac(1, 2)} + ${frac(1, 3)}, ça fait ${frac(2, 5)}. » Mais ${frac(2, 5)}, c'est moins que la moitié… alors qu'on ajoute un morceau à une moitié ! Il y a une erreur. À toi de trouver la bonne méthode.`,
        ],
      },
      {
        type: 'decouverte',
        widget: 'rationnels-addition',
        titre: 'Bout à bout',
        consigne: 'Les deux morceaux sont posés bout à bout sur la bande du bas. Fais glisser le curseur pour découper cette bande en parts égales, jusqu\'à ce que chaque morceau s\'arrête pile sur un trait.',
      },
      {
        type: 'retenir',
        id: 'rationnels-2',
        titre: 'Additionner et soustraire des fractions',
        points: [
          'Pour additionner ou soustraire deux fractions de même dénominateur, on additionne ou on soustrait les numérateurs et on garde le dénominateur.',
          'Si les dénominateurs sont différents, on écrit d\'abord les fractions avec le même dénominateur : un multiple commun aux deux dénominateurs.',
          'On n\'additionne jamais les dénominateurs : le dénominateur indique la taille des parts, pas leur nombre.',
          `Un nombre entier s'écrit aussi comme une fraction : 1 = ${frac(3, 3)} et 3 = ${frac(15, 5)}.`,
        ],
        exemples: [
          `${frac(3, 5)} + ${frac(4, 5)} = ${frac(7, 5)}`,
          `${frac(2, 3)} + ${frac(1, 4)} = ${frac(8, 12)} + ${frac(3, 12)} = ${frac(11, 12)}`,
          `${frac(4, 7)} − ${frac(2, 21)} = ${frac(12, 21)} − ${frac(2, 21)} = ${frac(10, 21)}`,
          `1 − ${frac(2, 3)} = ${frac(3, 3)} − ${frac(2, 3)} = ${frac(1, 3)}`,
        ],
        figure: {
          type: 'geo',
          vue: [0, 0.5, 13, 3],
          elements: [
            { t: 'texte', p: [6.5, 2.5], txt: '1/2 + 1/3 = 3/6 + 2/6 = 5/6' },
            ...bande(0.9, 6, 1, [[0, 3, 'cyan'], [3, 5, 'orange']]),
          ],
        },
      },
      { type: 'entrainement', titre: 'En cuisine !', objectifs: [O('a1'), O(2)] },
      {
        type: 'ecrit',
        id: 'rationnels-2-ecrit',
        consigne: 'Le cadet de l\'histoire affirme que 1/2 + 1/3 = 2/5. Explique-lui, en trois phrases au moins, pourquoi son résultat est impossible. Puis écris le bon calcul.',
        attendus: [
          'Tu expliques pourquoi 2/5 ne peut pas être le bon résultat.',
          'Tu dis ce qu\'il faut faire avant d\'additionner deux fractions.',
          'Tu écris le bon calcul, étape par étape.',
          'Tu utilises un mot de liaison : car, donc, alors…',
        ],
        amorces: ['Ton résultat est impossible, car…', 'Avant d\'additionner deux fractions, il faut…', 'Le bon calcul est…'],
        mots: ['numérateur', 'dénominateur', 'parts de même taille', 'dénominateur commun', 'donc'],
      },
    ],
  },
  {
    id: 'rationnels-3',
    numero: 3,
    titre: 'Ravitaillement avant le départ',
    accroche: 'Eau, oxygène, vivres : avant une expédition, il faut savoir exactement ce qu\'il reste.',
    image: 'mars-sol',
    objectifs: [O(3)],
    duree: 30,
    etapes: [
      {
        type: 'recit',
        image: 'mars-sol',
        titre: 'Les comptes de la base',
        texte: [
          'Demain, une équipe quitte la base Arès pour une longue expédition en rover. Sur Mars, impossible de faire demi-tour pour un oubli : tout se calcule avant de partir.',
          `Premier contrôle : la réserve d'eau. La serre en a déjà utilisé ${frac(1, 4)} et l'équipage ${frac(1, 3)}. Que reste-t-il pour l'expédition ?`,
          'Dans un problème, les fractions n\'arrivent jamais toutes seules : il faut d\'abord comprendre la situation et choisir le bon calcul. Un schéma va t\'y aider.',
        ],
      },
      {
        type: 'decouverte',
        widget: 'rationnels-reservoir',
        titre: 'Le schéma du réservoir',
        consigne: 'Découpe le réservoir en parts égales, puis colorie ce que la serre et l\'équipage ont utilisé. Tu pourras alors lire ce qu\'il reste.',
      },
      {
        type: 'retenir',
        id: 'rationnels-3',
        titre: 'Résoudre un problème avec des fractions',
        points: [
          '1. Je lis l\'énoncé et je repère le tout : c\'est lui qui vaut 1 (le réservoir entier, la pizza entière, le match entier).',
          '2. Je fais un schéma en bande, puis j\'écris le calcul : une addition pour réunir des parts, une soustraction pour trouver un reste ou un écart.',
          '3. J\'écris les fractions avec le même dénominateur et je calcule.',
          '4. Je vérifie que le résultat est plausible (une part d\'un tout ne dépasse pas 1), puis je réponds par une phrase.',
        ],
        exemples: [
          `On mange ${frac(1, 4)} d'un gâteau à midi et ${frac(1, 3)} le soir : on en a mangé ${frac(1, 4)} + ${frac(1, 3)} = ${frac(3, 12)} + ${frac(4, 12)} = ${frac(7, 12)}.`,
          `Il reste alors 1 − ${frac(7, 12)} = ${frac(12, 12)} − ${frac(7, 12)} = ${frac(5, 12)} du gâteau.`,
        ],
        figure: {
          type: 'geo',
          vue: [0, 0, 13, 3],
          elements: [
            { t: 'texte', p: [2, 2.5], txt: 'midi : 3/12', couleur: 'vert' },
            { t: 'texte', p: [5.5, 2.5], txt: 'soir : 4/12', couleur: 'orange' },
            { t: 'texte', p: [10, 2.5], txt: 'reste : 5/12' },
            ...bande(0.9, 12, 1, [[0, 3, 'vert'], [3, 7, 'orange']]),
            { t: 'texte', p: [6.5, 0.4], txt: 'Le gâteau entier : 1 = 12/12', petit: true },
          ],
        },
      },
      { type: 'entrainement', titre: 'Les comptes du ravitaillement', objectifs: [O(3)] },
      {
        type: 'oral',
        id: 'rationnels-3-oral',
        consigne: 'Choisis un des problèmes du ravitaillement. Présente ta solution en 60 secondes, comme au briefing du matin : le tout, le schéma, le calcul, la réponse.',
        duree: 60,
        grille: [
          'J\'ai présenté la situation et dit ce qui représente le tout.',
          'J\'ai expliqué pourquoi j\'additionne ou je soustrais.',
          'J\'ai dit comment j\'ai mis les fractions au même dénominateur.',
          'J\'ai donné la réponse par une phrase, et j\'ai vérifié qu\'elle est plausible.',
        ],
      },
      { type: 'carte', id: 'rationnels-fibonacci' },
    ],
  },
]
