// Chapitre « Calcul littéral et algébrique » : les questions, fabriquées au hasard, et le diagnostic de chaque erreur.
// Chaque générateur est rattaché à un objectif officiel du programme (calcul-litteral-et-algebrique.1 à .12).
// Limites du programme de 5e respectées ici : réduction de la forme ax + b, distributivité simple k(a ± b),
// équations ax = c et x + b = c résolues par l'opération inverse. Pas de produit de deux nombres négatifs.

import type { Couleur, ElementGeo, Figure, Generateur, Pt, Question, Verdict } from '../../../moteur/types'
import { alea, arrondi, choix, egal, fmt, frac, lire, melange, nb, pgcd, pile } from '../../../moteur/nombres'
import { expression, fraction, multi, numerique, qcm } from '../../../moteur/verif'
import { analyser } from '../../../moteur/algebre'
import { tirer } from '../../outils'

const O = (n: number | string) => `calcul-litteral-et-algebrique.${n}`

/** Les erreurs que le logiciel sait reconnaître dans ce chapitre, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  'litteral-coller': {
    titre: 'Tu as collé le nombre à la place de la lettre',
    conseil: 'Entre un nombre et une lettre, il y a un signe × caché : pour x = 4, 3x vaut 3 × 4 = 12, pas 34.',
  },
  'litteral-fois-plus': {
    titre: 'Tu as confondu « fois » et « plus »',
    conseil: '3n veut dire 3 × n (le triple de n) ; n + 3 veut dire « 3 de plus que n ». Essaie avec n = 10 pour voir la différence.',
  },
  'litteral-carre-double': {
    titre: 'Le carré est confondu avec le double',
    conseil: 'x² = x × x, alors que 2x = x + x. Pour x = 5 : x² = 25 et 2x = 10.',
  },
  'litteral-priorite': {
    titre: 'Des parenthèses ou une priorité ont été oubliées',
    conseil: 'La multiplication passe avant l\'addition. Pour multiplier toute une somme, il faut l\'entourer de parenthèses : 2(x + 3).',
  },
  'litteral-aire-perimetre': {
    titre: 'L\'aire et le périmètre sont échangés',
    conseil: 'Le périmètre est la longueur du tour (on additionne les côtés) ; l\'aire mesure la surface (on multiplie longueur et largeur).',
  },
  'litteral-perimetre': {
    titre: 'Le tour de la figure n\'est pas complet',
    conseil: 'Pose le doigt sur un sommet et fais tout le tour : chaque côté doit être compté une fois.',
  },
  'litteral-motif': {
    titre: 'La règle du motif n\'est pas la bonne',
    conseil: 'Cherche ce qui s\'ajoute d\'une étape à la suivante et ce qui ne change pas, puis vérifie ta règle sur les étapes 1, 2 et 3.',
  },
  'litteral-tester': {
    titre: 'L\'égalité n\'a pas été testée jusqu\'au bout',
    conseil: 'Remplace la lettre par le nombre dans chaque membre, calcule les deux résultats, puis compare-les.',
  },
  'litteral-somme-produit': {
    titre: 'Somme et produit sont confondus',
    conseil: 'Demande-toi quelle opération on effectue en dernier : une addition donne une somme, une multiplication donne un produit.',
  },
  'litteral-distribuer-un': {
    titre: 'Tu n\'as multiplié qu\'un seul des deux termes',
    conseil: 'Le facteur placé devant la parenthèse multiplie chaque terme : 2(x + 3) = 2 × x + 2 × 3 = 2x + 6.',
  },
  'litteral-signe': {
    titre: 'Le signe de la parenthèse a changé en route',
    conseil: 'En développant, on garde le signe placé entre les deux termes : 3(x − 2) = 3x − 6.',
  },
  'litteral-factoriser-un': {
    titre: 'Le facteur commun n\'a pas été retiré des deux termes',
    conseil: 'Écris chaque terme comme un produit : 5x − 15 = 5 × x − 5 × 3 = 5(x − 3). Puis vérifie en développant.',
  },
  'litteral-multiple': {
    titre: 'Le produit ne montre pas le bon multiple',
    conseil: 'Pour montrer qu\'un nombre est un multiple de 6, on l\'écrit sous la forme 6 × (un nombre entier).',
  },
  'litteral-termes': {
    titre: 'Tu as ajouté des termes qui ne sont pas semblables',
    conseil: 'On regroupe les termes en x entre eux et les nombres entre eux : 3x + 2 ne vaut pas 5x (essaie avec x = 2).',
  },
  'litteral-x-seul': {
    titre: 'Le x tout seul a été oublié',
    conseil: 'x tout seul, c\'est 1x : x + 2x = 1x + 2x = 3x.',
  },
  'litteral-exemples': {
    titre: 'Des exemples ne sont pas une preuve',
    conseil: 'Même mille exemples ne prouvent pas qu\'une propriété est toujours vraie. Il faut un calcul avec une lettre, qui vaut pour tous les nombres à la fois.',
  },
  'litteral-contre-hypothese': {
    titre: 'Ton nombre ne remplit pas la condition de départ',
    conseil: 'Un contre-exemple doit d\'abord vérifier la condition de l\'affirmation (« multiple de 3 », par exemple), puis faire échouer sa conclusion.',
  },
  'litteral-contre-conclusion': {
    titre: 'Ce nombre confirme l\'affirmation au lieu de la contredire',
    conseil: 'Avec un contre-exemple, la conclusion de l\'affirmation doit être fausse. Calcule pour vérifier avant de répondre.',
  },
  'litteral-conjecture': {
    titre: 'La conjecture ne colle pas à tous les essais',
    conseil: 'Une conjecture doit marcher pour toutes les lignes du tableau : vérifie-la ligne par ligne avant de la proposer.',
  },
  'litteral-tableur': {
    titre: 'Ce n\'est pas l\'écriture d\'un tableur',
    conseil: 'Dans un tableur, la formule commence par =, la cellule (A2) joue le rôle de la lettre et le signe × s\'écrit toujours : =3*A2.',
  },
  'litteral-inconnue': {
    titre: 'Le rôle de la lettre est à revoir',
    conseil: 'Dans une équation, la lettre est une inconnue : elle désigne le nombre que l\'on cherche. Relis la question posée.',
  },
  'litteral-equation-forme': {
    titre: 'Ce n\'est pas encore une équation',
    conseil: 'Une équation est une égalité : elle s\'écrit avec la lettre x, des nombres et un seul signe =. Par exemple : 4x = 10.',
  },
  'litteral-equation-type': {
    titre: 'L\'opération de l\'équation ne correspond pas à l\'énoncé',
    conseil: '« 4 objets identiques » se traduit par 4x (une multiplication) ; « 4 de plus » se traduit par x + 4 (une addition).',
  },
  'litteral-equation-resolue': {
    titre: 'Tu as déjà résolu, mais on demande l\'équation',
    conseil: 'Écris d\'abord l\'égalité qui traduit l\'énoncé, avec x dedans (4x = 10). La résolution vient après.',
  },
  'litteral-operation-inverse': {
    titre: 'Ce n\'est pas l\'opération inverse',
    conseil: 'Pour défaire « ajouter 5 », on soustrait 5 ; pour défaire « multiplier par 4 », on divise par 4. Vérifie en remplaçant x par ta réponse.',
  },
  'litteral-quotient': {
    titre: 'Le quotient est à l\'envers',
    conseil: '3x = 7 donne x = 7 ÷ 3 : le nombre que l\'on veut obtenir va au numérateur, celui qui multiplie x au dénominateur.',
  },
}

// ───────────────────────── Outils du chapitre ─────────────────────────

type F = (x: number) => number
const POINTS = [2, 3, -1.5, 0.5, 7, 10]
/** Deux expressions sont « les mêmes » si elles ont la même valeur pour plusieurs nombres. */
const memes = (f: F, g: F) => POINTS.every((x) => Math.abs(f(x) - g(x)) < 1e-6)
/** Fabrique le « piege » d'expression() : la première fausse piste reconnue donne son étiquette d'erreur. */
const pieges = (...pistes: [F, string][]) => (g: F) => pistes.find(([f]) => memes(f, g))?.[1]
const touches = (v = 'x') => [v, '²', '+', '−', '×', '(', ')']

interface Terme { c: number; x?: boolean }
/** Écrit une somme de termes : [{c: 2, x}, {c: 3}, {c: −1}] -> « 2x + 3 − 1 ». */
function somme(ts: Terme[], v = 'x'): string {
  return ts.map((t, i) => {
    const corps = t.x ? `${Math.abs(t.c) === 1 ? '' : fmt(Math.abs(t.c))}${v}` : fmt(Math.abs(t.c))
    return i === 0 ? `${t.c < 0 ? '−' : ''}${corps}` : `${t.c < 0 ? '−' : '+'} ${corps}`
  }).join(' ')
}
/** Écrit ax + b : « 3x + 2 », « x − 4 », « 2,5x », « 7 ». */
const axb = (a: number, b: number, v = 'x') => somme([...(a !== 0 ? [{ c: a, x: true }] : []), ...(b !== 0 || a === 0 ? [{ c: b }] : [])], v)
/** « d'allumettes », « de jetons ». */
const de = (nom: string) => (/^[aeiouyhéè]/.test(nom) ? `d'${nom}` : `de ${nom}`)
const fois = (k: number) => (k === 2 ? 'le double' : k === 3 ? 'le triple' : `${k} fois`)
/** « le double du nombre choisi », « 4 fois le nombre choisi ». */
const foisLe = (k: number, quoi: string) => (k <= 3 ? `${fois(k)} du ${quoi}` : `${k} fois le ${quoi}`)

/** Le nombre placé en facteur devant (ou derrière) une parenthèse : « 5(x − 3) » -> 5. null si l'écriture est autre. */
function facteurExterieur(rep: string): number | null {
  const s = rep.replace(/\s+/g, '').replace(/[×*·]/g, '').replace(/,/g, '.')
  const m = /^(\d+(?:\.\d+)?)\(.*\)$/.exec(s) ?? /^\(.*\)(\d+(?:\.\d+)?)$/.exec(s)
  return m ? Number(m[1]) : null
}

// ───────────────────────── Objectif 1 : produire des formules ─────────────────────────

const formuleMots: Generateur = (niv) => {
  const k = alea(2, 9), j = alea(2, 6)
  type Item = { c: string; v: string; f: F; att: string; e: string; p?: [F, string][] }
  let it: Item
  if (niv <= 1) {
    const dire = (quoi: string) => `n désigne un nombre entier. Écris avec la lettre n : ${quoi}.`
    it = choix<Item>([
      { c: dire('le double de n'), v: 'n', f: (n) => 2 * n, att: '2n', e: 'Le double de n, c\'est 2 × n. Devant une lettre, on n\'écrit pas le signe × : 2n.', p: [[(n) => n * n, 'litteral-carre-double'], [(n) => n + 2, 'litteral-fois-plus']] },
      { c: dire('le triple de n'), v: 'n', f: (n) => 3 * n, att: '3n', e: 'Le triple de n, c\'est 3 × n. Devant une lettre, on n\'écrit pas le signe × : 3n.', p: [[(n) => n + 3, 'litteral-fois-plus']] },
      { c: dire('le carré de n'), v: 'n', f: (n) => n * n, att: 'n²', e: 'Le carré de n, c\'est n × n, que l\'on écrit n². Ne confonds pas avec le double, 2n = n + n.', p: [[(n) => 2 * n, 'litteral-carre-double']] },
      { c: dire('le successeur de n (l\'entier qui suit n)'), v: 'n', f: (n) => n + 1, att: 'n + 1', e: 'L\'entier qui suit n s\'obtient en ajoutant 1 : n + 1. Par exemple, le successeur de 7 est 7 + 1 = 8.' },
      { c: dire('le prédécesseur de n (l\'entier qui précède n)'), v: 'n', f: (n) => n - 1, att: 'n − 1', e: 'L\'entier qui précède n s\'obtient en retirant 1 : n − 1. Par exemple, le prédécesseur de 7 est 7 − 1 = 6.' },
      { c: dire(`la somme de n et de ${k}`), v: 'n', f: (n) => n + k, att: `n + ${k}`, e: `Une somme est le résultat d'une addition : n + ${k}.`, p: [[(n) => k * n, 'litteral-fois-plus']] },
      { c: dire(`le produit de ${k} par n`), v: 'n', f: (n) => k * n, att: `${k}n`, e: `Un produit est le résultat d'une multiplication : ${k} × n, que l'on écrit ${k}n.`, p: [[(n) => n + k, 'litteral-fois-plus']] },
      { c: dire(`le nombre n diminué de ${k}`), v: 'n', f: (n) => n - k, att: `n − ${k}`, e: `« Diminué de ${k} » veut dire que l'on retire ${k} : n − ${k}.` },
    ])
  } else if (niv === 2) {
    const dire = (quoi: string) => `n désigne un nombre entier. Écris avec la lettre n : ${quoi}.`
    it = choix<Item>([
      { c: dire(`le triple de n, augmenté de ${k}`), v: 'n', f: (n) => 3 * n + k, att: `3n + ${k}`, e: `Le triple de n est 3n ; « augmenté de ${k} » veut dire que l'on ajoute ${k} : 3n + ${k}.`, p: [[(n) => 3 * (n + k), 'litteral-priorite'], [(n) => n + 3 + k, 'litteral-fois-plus']] },
      { c: dire(`le double de n, diminué de ${k}`), v: 'n', f: (n) => 2 * n - k, att: `2n − ${k}`, e: `Le double de n est 2n ; « diminué de ${k} » veut dire que l'on retire ${k} : 2n − ${k}.`, p: [[(n) => 2 * (n - k), 'litteral-priorite'], [(n) => n * n - k, 'litteral-carre-double']] },
      { c: dire('le successeur du double de n'), v: 'n', f: (n) => 2 * n + 1, att: '2n + 1', e: 'Le double de n est 2n ; son successeur est 2n + 1.', p: [[(n) => 2 * (n + 1), 'litteral-priorite']] },
      { c: dire('le double du successeur de n'), v: 'n', f: (n) => 2 * (n + 1), att: '2(n + 1)', e: 'Le successeur de n est n + 1. On le multiplie tout entier par 2 : il faut des parenthèses, 2(n + 1). On peut aussi écrire 2n + 2.', p: [[(n) => 2 * n + 1, 'litteral-priorite']] },
      { c: dire(`le carré de n, augmenté de ${k}`), v: 'n', f: (n) => n * n + k, att: `n² + ${k}`, e: `Le carré de n est n² ; on lui ajoute ${k} : n² + ${k}.`, p: [[(n) => 2 * n + k, 'litteral-carre-double']] },
      { c: `Au foot, une victoire rapporte 3 points et un match nul 1 point. Une équipe a gagné n matchs et fait ${k} matchs nuls. Écris son nombre de points en fonction de n.`, v: 'n', f: (n) => 3 * n + k, att: `3n + ${k}`, e: `Les n victoires rapportent 3 × n points, les ${k} matchs nuls rapportent ${k} points : 3n + ${k}.`, p: [[(n) => n + k, 'litteral-fois-plus'], [(n) => 3 * (n + k), 'litteral-priorite']] },
      { c: `Dans un jeu vidéo, tu commences avec ${k * 10} pièces. Chaque niveau terminé t'en rapporte ${j}. Écris ton nombre de pièces après n niveaux.`, v: 'n', f: (n) => j * n + k * 10, att: `${j}n + ${k * 10}`, e: `Les n niveaux rapportent ${j} × n pièces, qui s'ajoutent aux ${k * 10} pièces de départ : ${j}n + ${k * 10}.`, p: [[(n) => (j + k * 10) * n, 'litteral-termes'], [(n) => j * (n + k * 10), 'litteral-priorite']] },
      { c: 'Un drakkar viking compte n rameurs de chaque côté, plus un barreur. Écris le nombre de marins à bord en fonction de n.', v: 'n', f: (n) => 2 * n + 1, att: '2n + 1', e: 'Il y a deux côtés de n rameurs, soit 2 × n, et on ajoute le barreur : 2n + 1.', p: [[(n) => n + 1, 'litteral-fois-plus'], [(n) => 2 * (n + 1), 'litteral-priorite']] },
      { c: `Une navette emporte n passagers. Chacun a ${j} sacs, et il y a aussi ${k} caisses de matériel. Écris le nombre total de bagages (sacs et caisses) en fonction de n.`, v: 'n', f: (n) => j * n + k, att: `${j}n + ${k}`, e: `Les n passagers ont ${j} × n sacs, et on ajoute les ${k} caisses : ${j}n + ${k}.`, p: [[(n) => (j + k) * n, 'litteral-termes'], [(n) => j * (n + k), 'litteral-priorite']] },
      { c: `Pour une fête, on prépare n gâteaux. Chaque gâteau demande ${j} œufs, et on garde ${k} œufs de plus pour une omelette. Écris le nombre d'œufs nécessaires en fonction de n.`, v: 'n', f: (n) => j * n + k, att: `${j}n + ${k}`, e: `Les n gâteaux demandent ${j} × n œufs, et on ajoute les ${k} œufs de l'omelette : ${j}n + ${k}.`, p: [[(n) => (j + k) * n, 'litteral-termes'], [(n) => j * (n + k), 'litteral-priorite']] },
    ])
  } else {
    const a = alea(2, 9), b = alea(1, 9), m = alea(2, 6)
    const prog = (etapes: string) => `Programme de calcul : choisir un nombre ; ${etapes}. On choisit le nombre x. Écris le résultat en fonction de x.`
    it = choix<Item>([
      { c: prog(`lui ajouter ${a} ; multiplier le résultat par ${m}`), v: 'x', f: (x) => m * (x + a), att: `${m}(x + ${a})`, e: `« Ajouter ${a} » donne x + ${a}. « Multiplier le résultat par ${m} » porte sur toute cette somme : il faut des parenthèses, ${m}(x + ${a}). On peut aussi écrire ${m}x + ${m * a}.`, p: [[(x) => m * x + a, 'litteral-priorite'], [(x) => x + a * m, 'litteral-priorite']] },
      { c: prog(`le multiplier par ${m} ; ajouter ${a} au résultat`), v: 'x', f: (x) => m * x + a, att: `${m}x + ${a}`, e: `« Multiplier par ${m} » donne ${m}x. « Ajouter ${a} » donne ${m}x + ${a}. Ici, pas de parenthèses : la multiplication est faite en premier.`, p: [[(x) => m * (x + a), 'litteral-priorite']] },
      { c: prog(`lui soustraire ${a} ; multiplier le résultat par ${m}`), v: 'x', f: (x) => m * (x - a), att: `${m}(x − ${a})`, e: `« Soustraire ${a} » donne x − ${a}. « Multiplier le résultat par ${m} » porte sur toute cette différence : ${m}(x − ${a}). On peut aussi écrire ${m}x − ${m * a}.`, p: [[(x) => m * x - a, 'litteral-priorite'], [(x) => x - a * m, 'litteral-priorite']] },
      { c: prog(`calculer son carré ; ajouter ${a} au résultat`), v: 'x', f: (x) => x * x + a, att: `x² + ${a}`, e: `Le carré de x est x². On lui ajoute ${a} : x² + ${a}.`, p: [[(x) => 2 * x + a, 'litteral-carre-double'], [(x) => (x + a) ** 2, 'litteral-priorite']] },
      { c: prog(`lui ajouter ${a} ; multiplier le résultat par ${m} ; soustraire ${b} au résultat`), v: 'x', f: (x) => m * (x + a) - b, att: `${m}(x + ${a}) − ${b}`, e: `Étape par étape : x + ${a}, puis ${m}(x + ${a}) avec des parenthèses, puis ${m}(x + ${a}) − ${b}.`, p: [[(x) => m * x + a - b, 'litteral-priorite'], [(x) => x + a * m - b, 'litteral-priorite']] },
      { c: prog(`le multiplier par ${m} ; ajouter ${a} au résultat ; multiplier le tout par 2`), v: 'x', f: (x) => 2 * (m * x + a), att: `2(${m}x + ${a})`, e: `Étape par étape : ${m}x, puis ${m}x + ${a}, puis on multiplie toute cette somme par 2 : 2(${m}x + ${a}). On peut aussi écrire ${2 * m}x + ${2 * a}.`, p: [[(x) => 2 * m * x + a, 'litteral-priorite'], [(x) => m * x + 2 * a, 'litteral-priorite']] },
    ])
  }
  return {
    gen: 'formule-mots', obj: O(1), kind: 'texte',
    consigne: it.c,
    touches: touches(it.v), aide: `une expression avec ${it.v}`,
    attendu: it.att,
    verifier: expression(it.f, { variable: it.v, piege: it.p && pieges(...it.p) }),
    explication: it.e,
    indice: niv <= 1 ? 'Essaie avec un nombre : le double de 7 est 2 × 7, son successeur est 7 + 1. Puis remplace 7 par n.' : niv === 2 ? 'Fais d\'abord le calcul avec n = 10, sans effectuer les opérations. Puis remplace 10 par n.' : 'Fais le programme avec 10, en écrivant chaque étape sans calculer. Faut-il des parenthèses ? Puis remplace 10 par x.',
  }
}

const figGeo = (elements: ElementGeo[], vue: [number, number, number, number]): Figure => ({ type: 'geo', vue, elements, hauteur: 240 })
const codes = (pts: Pt[], sauf: number[] = []): ElementGeo[] => pts.map((p, i) => ({ t: 'segment', a: p, b: pts[(i + 1) % pts.length], couleur: 'cyan', ...(sauf.includes(i) ? {} : { codage: 1 }) }) as ElementGeo)

function figRectangle(eL: string, el: string, L = 5, l = 3): Figure {
  const pts: Pt[] = [[0, 0], [L, 0], [L, l], [0, l]]
  return figGeo([
    { t: 'polygone', pts, couleur: 'cyan', rempli: true },
    ...(L === l ? codes(pts) : []),
    ...(eL ? [{ t: 'texte', p: [L / 2, l + 0.45], txt: eL } as ElementGeo] : []),
    ...(el ? [{ t: 'texte', p: [L + 0.5 + 0.07 * el.length, l / 2], txt: el } as ElementGeo] : []),
  ], [-1.5, -0.6, L + 2, l + 1])
}
function figRegulier(m: number): Figure {
  const R = 2
  const pts: Pt[] = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + Math.PI / m + (i * 2 * Math.PI) / m
    return [arrondi(R * Math.cos(t), 2), arrondi(R * Math.sin(t), 2)]
  })
  return figGeo([{ t: 'polygone', pts, couleur: 'cyan', rempli: true }, ...codes(pts), { t: 'texte', p: [0, pts[0][1] - 0.5], txt: 'x' }], [-4.5, -3, 4.5, 2.6])
}
function figIsocele(base: string): Figure {
  const pts: Pt[] = [[0, 0], [3, 0], [1.5, 4]]
  return figGeo([{ t: 'polygone', pts, couleur: 'cyan', rempli: true }, ...codes(pts, [0]), { t: 'texte', p: [1.5, -0.45], txt: base }, { t: 'texte', p: [2.85, 2.1], txt: 'x' }, { t: 'texte', p: [0.15, 2.1], txt: 'x' }], [-3, -1, 6, 4.6])
}

const formuleGeo: Generateur = (niv) => {
  const k = alea(2, 9)
  type Item = { c: string; fig: Figure; f: F; att: string; e: string; p?: [F, string][] }
  const cm = 'Les longueurs sont en centimètres.'
  let it: Item
  if (niv <= 1) {
    const m = choix([5, 6, 8]), nom = m === 5 ? 'pentagone régulier' : m === 6 ? 'hexagone régulier' : 'octogone régulier'
    it = choix<Item>([
      { c: `${cm} Écris le périmètre de ce carré en fonction de x.`, fig: figRectangle('x', '', 3, 3), f: (x) => 4 * x, att: '4x', e: 'Le périmètre est la longueur du tour. Le carré a 4 côtés de longueur x : x + x + x + x = 4x.', p: [[(x) => x * x, 'litteral-aire-perimetre'], [(x) => 2 * x, 'litteral-perimetre']] },
      { c: `${cm} Les trois côtés de ce triangle ont la même longueur x. Écris son périmètre en fonction de x.`, fig: figGeo([{ t: 'polygone', pts: [[0, 0], [4, 0], [2, 3.46]], couleur: 'cyan', rempli: true }, ...codes([[0, 0], [4, 0], [2, 3.46]]), { t: 'texte', p: [2, -0.45], txt: 'x' }], [-3, -1, 7, 4]), f: (x) => 3 * x, att: '3x', e: 'Le triangle a 3 côtés de longueur x : son périmètre est x + x + x = 3x.', p: [[(x) => x ** 3, 'litteral-carre-double'], [(x) => x + 3, 'litteral-fois-plus']] },
      { c: `${cm} ${m === 5 ? 'Ce' : 'Cet'} ${nom} a ${m} côtés de même longueur x. Écris son périmètre en fonction de x.`, fig: figRegulier(m), f: (x) => m * x, att: `${m}x`, e: `Le périmètre est la longueur du tour : ${m} côtés de longueur x, soit ${m} × x = ${m}x.`, p: [[(x) => x + m, 'litteral-fois-plus']] },
      { c: `${cm} Écris l'aire de ce rectangle en fonction de x.`, fig: figRectangle('x', String(k)), f: (x) => k * x, att: `${k}x`, e: `L'aire d'un rectangle est longueur × largeur : x × ${k}, que l'on écrit ${k}x (le nombre devant la lettre).`, p: [[(x) => 2 * x + 2 * k, 'litteral-aire-perimetre'], [(x) => x + k, 'litteral-fois-plus']] },
    ])
  } else if (niv === 2) {
    it = choix<Item>([
      { c: `${cm} Écris le périmètre de ce rectangle en fonction de x.`, fig: figRectangle('x', String(k)), f: (x) => 2 * x + 2 * k, att: `2x + ${2 * k}`, e: `On fait le tour du rectangle : x + ${k} + x + ${k} = 2x + ${2 * k}. On peut aussi écrire 2(x + ${k}).`, p: [[(x) => k * x, 'litteral-aire-perimetre'], [(x) => x + k, 'litteral-perimetre'], [(x) => 2 * x + k, 'litteral-perimetre']] },
      { c: `${cm} Écris l'aire de ce carré en fonction de x.`, fig: figRectangle('x', '', 3, 3), f: (x) => x * x, att: 'x²', e: 'L\'aire d\'un carré est côté × côté : x × x, que l\'on écrit x².', p: [[(x) => 4 * x, 'litteral-aire-perimetre'], [(x) => 2 * x, 'litteral-carre-double']] },
      { c: `${cm} Ce triangle a deux côtés de longueur x et un côté de longueur ${k}. Écris son périmètre en fonction de x.`, fig: figIsocele(String(k)), f: (x) => 2 * x + k, att: `2x + ${k}`, e: `On fait le tour du triangle : x + x + ${k} = 2x + ${k}.`, p: [[(x) => x + k, 'litteral-perimetre'], [(x) => x * x + k, 'litteral-carre-double']] },
    ])
  } else {
    const double = `${cm} Ce rectangle a pour largeur x. Sa longueur est le double de sa largeur.`
    it = choix<Item>([
      { c: `${double} Écris son périmètre en fonction de x, sous forme réduite.`, fig: figRectangle('', 'x', 6, 3), f: (x) => 6 * x, att: '6x', e: 'La longueur vaut 2x. On fait le tour : x + 2x + x + 2x = 6x.', p: [[(x) => 3 * x, 'litteral-perimetre'], [(x) => 2 * x * x, 'litteral-aire-perimetre']] },
      { c: `${double} Écris son aire en fonction de x.`, fig: figRectangle('', 'x', 6, 3), f: (x) => 2 * x * x, att: '2x²', e: 'La longueur vaut 2x. Aire = longueur × largeur = 2x × x = 2 × x × x = 2x².', p: [[(x) => 6 * x, 'litteral-aire-perimetre'], [(x) => 3 * x, 'litteral-fois-plus'], [(x) => 2 * x, 'litteral-carre-double']] },
      { c: `${cm} Écris le périmètre de ce rectangle en fonction de x, sous forme réduite.`, fig: figRectangle(`x + ${k}`, 'x'), f: (x) => 4 * x + 2 * k, att: `4x + ${2 * k}`, e: `On fait le tour : x + (x + ${k}) + x + (x + ${k}). Il y a quatre fois x et deux fois ${k} : 4x + ${2 * k}.`, p: [[(x) => 2 * x + k, 'litteral-perimetre'], [(x) => x * (x + k), 'litteral-aire-perimetre']] },
      { c: `${cm} Écris l'aire de ce rectangle en fonction de x.`, fig: figRectangle(`x + ${k}`, 'x'), f: (x) => x * (x + k), att: `x(x + ${k})`, e: `Aire = largeur × longueur = x × (x + ${k}). Les parenthèses sont indispensables : c'est toute la longueur x + ${k} qui est multipliée par x.`, p: [[(x) => x * x + k, 'litteral-priorite'], [(x) => 4 * x + 2 * k, 'litteral-aire-perimetre']] },
    ])
  }
  const reduite = it.c.includes('forme réduite')
  return {
    gen: 'formule-geo', obj: O(1), kind: 'texte',
    consigne: it.c, figure: it.fig,
    touches: touches(), aide: 'une expression avec x',
    attendu: it.att,
    verifier: expression(it.f, { piege: it.p && pieges(...it.p), ...(reduite ? { forme: 'reduite' as const, errForme: 'consigne' } : {}) }),
    explication: it.e,
    indice: 'Périmètre : on additionne les longueurs de tous les côtés. Aire d\'un rectangle : longueur × largeur.',
  }
}

// ───── Suites de motifs (objectif 1 et automatisme a1)

interface Dessin { els: ElementGeo[]; w: number; h: number }
/** « pourquoi » explique le compte à l'étape donnée : la lettre n pour la formule, un nombre pour une étape précise. */
interface Motif { objet: string; f: F; formule: string; calc: (n: number) => string; dessin: (n: number) => Dessin; pourquoi: (n: number | 'n') => string }
const allumette = (a: Pt, b: Pt): ElementGeo => ({ t: 'segment', a, b, couleur: 'jaune', epais: true })
const jeton = (x: number, y: number, couleur: Couleur = 'cyan'): ElementGeo => ({ t: 'cercle', c: [x, y], r: 0.3, couleur, rempli: true })
const grille = (colonnes: number, rangees: number): Dessin => ({ els: Array.from({ length: colonnes * rangees }, (_, i) => jeton(i % colonnes, Math.floor(i / colonnes))), w: colonnes - 1, h: rangees - 1 })
const carreAllumettes = (x: number): ElementGeo[] => [allumette([x, 0], [x + 1, 0]), allumette([x + 1, 0], [x + 1, 1]), allumette([x + 1, 1], [x, 1]), allumette([x, 1], [x, 0])]
const triangleAllumettes = (x: number): ElementGeo[] => [allumette([x, 0], [x + 1, 0]), allumette([x + 1, 0], [x + 0.5, 0.87]), allumette([x + 0.5, 0.87], [x, 0])]

const MOTIFS: Record<string, Motif> = {
  carresSepares: { objet: 'allumettes', f: (n) => 4 * n, formule: '4n', calc: (n) => `4 × ${n}`, pourquoi: (n) => `Chaque carré demande 4 allumettes, et l'étape ${n} compte ${n} carrés`, dessin: (n) => ({ els: Array.from({ length: n }, (_, i) => carreAllumettes(i * 1.5)).flat(), w: 1.5 * n - 0.5, h: 1 }) },
  trianglesSepares: { objet: 'allumettes', f: (n) => 3 * n, formule: '3n', calc: (n) => `3 × ${n}`, pourquoi: (n) => `Chaque triangle demande 3 allumettes, et l'étape ${n} compte ${n} triangles`, dessin: (n) => ({ els: Array.from({ length: n }, (_, i) => triangleAllumettes(i * 1.5)).flat(), w: 1.5 * n - 0.5, h: 0.87 }) },
  deuxRangees: { objet: 'jetons', f: (n) => 2 * n, formule: '2n', calc: (n) => `2 × ${n}`, pourquoi: (n) => `À l'étape ${n}, il y a 2 rangées de ${n} jetons`, dessin: (n) => grille(n, 2) },
  troisRangees: { objet: 'jetons', f: (n) => 3 * n, formule: '3n', calc: (n) => `3 × ${n}`, pourquoi: (n) => `À l'étape ${n}, il y a 3 rangées de ${n} jetons`, dessin: (n) => grille(n, 3) },
  carresAccoles: {
    objet: 'allumettes', f: (n) => 3 * n + 1, formule: '3n + 1', calc: (n) => `3 × ${n} + 1`, pourquoi: (n) => `Il y a 1 allumette de départ (à gauche), puis chacun des ${n} carrés en ajoute 3`,
    dessin: (n) => ({ els: [allumette([0, 0], [0, 1]), ...Array.from({ length: n }, (_, i) => [allumette([i, 0], [i + 1, 0]), allumette([i, 1], [i + 1, 1]), allumette([i + 1, 0], [i + 1, 1])]).flat()], w: n, h: 1 }),
  },
  trianglesAccoles: {
    objet: 'allumettes', f: (n) => 2 * n + 1, formule: '2n + 1', calc: (n) => `2 × ${n} + 1`, pourquoi: (n) => `Il y a 1 allumette de départ (à gauche), puis chacun des ${n} triangles en ajoute 2`,
    dessin: (n) => {
      const P = (j: number): Pt => [j / 2, j % 2 ? 0.87 : 0]
      return { els: [...Array.from({ length: n + 1 }, (_, j) => allumette(P(j), P(j + 1))), ...Array.from({ length: n }, (_, j) => allumette(P(j), P(j + 2)))], w: (n + 1) / 2, h: 0.87 }
    },
  },
  croix: {
    objet: 'jetons', f: (n) => 4 * n + 1, formule: '4n + 1', calc: (n) => `4 × ${n} + 1`, pourquoi: (n) => `Il y a 1 jeton au centre et 4 branches de ${n} jetons`,
    dessin: (n) => ({ els: [jeton(n, n, 'orange'), ...Array.from({ length: n }, (_, i) => [jeton(n + i + 1, n), jeton(n - i - 1, n), jeton(n, n + i + 1), jeton(n, n - i - 1)]).flat()], w: 2 * n, h: 2 * n }),
  },
  tables: {
    objet: 'chaises', f: (n) => 2 * n + 2, formule: '2n + 2', calc: (n) => `2 × ${n} + 2`, pourquoi: (n) => `Chacune des ${n} tables a 2 chaises (une de chaque côté), et il y a 1 chaise à chaque bout de la rangée`,
    dessin: (n) => ({
      els: [
        ...Array.from({ length: n }, (_, i) => [{ t: 'polygone', pts: [[i, 0.4], [i + 1, 0.4], [i + 1, 1.4], [i, 1.4]], couleur: 'gris', rempli: true } as ElementGeo, jeton(i + 0.5, 1.85, 'orange'), jeton(i + 0.5, -0.05, 'orange')]).flat(),
        jeton(-0.45, 0.9, 'orange'), jeton(n + 0.45, 0.9, 'orange'),
      ], w: n, h: 1.9,
    }),
  },
  cadre: {
    objet: 'jetons', f: (n) => 4 * n + 4, formule: '4n + 4', calc: (n) => `4 × ${n} + 4`, pourquoi: (n) => `Chaque côté du cadre compte ${n} jetons entre deux coins, soit 4 × ${n}, et on ajoute les 4 coins`,
    dessin: (n) => {
      const els: ElementGeo[] = []
      for (let x = 0; x <= n + 1; x++) for (let y = 0; y <= n + 1; y++) if (x === 0 || y === 0 || x === n + 1 || y === n + 1) els.push(jeton(x, y, (x === 0 || x === n + 1) && (y === 0 || y === n + 1) ? 'orange' : 'cyan'))
      return { els, w: n + 1, h: n + 1 }
    },
  },
  carre: { objet: 'jetons', f: (n) => n * n, formule: 'n²', calc: (n) => `${n} × ${n}`, pourquoi: (n) => `À l'étape ${n}, il y a ${n} rangées de ${n} jetons`, dessin: (n) => grille(n, n) },
  rectangle: { objet: 'jetons', f: (n) => n * (n + 1), formule: 'n(n + 1)', calc: (n) => `${n} × ${n + 1}`, pourquoi: (n) => `À l'étape ${n}, il y a ${n} rangées de ${n === 'n' ? 'n + 1' : n + 1} jetons`, dessin: (n) => grille(n + 1, n) },
}

const decaler = (e: ElementGeo, dx: number): ElementGeo => {
  const d = (p: Pt): Pt => [arrondi(p[0] + dx, 2), p[1]]
  return e.t === 'segment' ? { ...e, a: d(e.a), b: d(e.b) } : e.t === 'cercle' ? { ...e, c: d(e.c) } : e.t === 'polygone' ? { ...e, pts: e.pts.map(d) } : e
}
function figureMotif(m: Motif): Figure {
  const els: ElementGeo[] = []
  let x = 0, H = 0
  for (const n of [1, 2, 3]) {
    const d = m.dessin(n)
    els.push(...d.els.map((e) => decaler(e, x)), { t: 'texte', p: [arrondi(x + d.w / 2, 2), -1.2], txt: `Étape ${n}`, petit: true })
    x += d.w + 2
    H = Math.max(H, d.h)
  }
  return { type: 'geo', vue: [-1, -1.7, arrondi(x - 1, 2), H + 0.7], elements: els, hauteur: 260 }
}

const formuleMotif: Generateur = (niv) => {
  if (niv >= 3 && pile()) {
    const a = alea(2, 6), b = alea(1, 9)
    const f: F = (n) => a * n + b
    return {
      gen: 'formule-motif', obj: O(1), kind: 'texte',
      consigne: 'Ce tableau donne le nombre de jetons d\'une suite de motifs aux quatre premières étapes. La suite continue de la même façon. Écris le nombre de jetons de l\'étape n.',
      figure: { type: 'tableau', lignes: [['Étape', '1', '2', '3', '4'], ['Nombre de jetons', ...[1, 2, 3, 4].map((n) => String(f(n)))]], premiereColonneEnTete: true },
      touches: touches('n'), aide: 'une formule avec n',
      attendu: axb(a, b, 'n'),
      verifier: expression(f, { variable: 'n', err: 'litteral-motif' }),
      explication: `D'une étape à la suivante, on ajoute toujours ${a} jetons : la formule contient ${a}n. À l'étape 1, ${a} × 1 = ${a}, or il y a ${a + b} jetons : il faut ajouter ${b}. Formule : ${a}n + ${b}. Vérification à l'étape 4 : ${a} × 4 + ${b} = ${f(4)}.`,
      indice: 'De combien le nombre de jetons augmente-t-il à chaque étape ? Ce nombre multiplie n. Ajuste ensuite pour retrouver l\'étape 1.',
    }
  }
  const m = MOTIFS[choix(niv <= 1 ? ['carresSepares', 'trianglesSepares', 'deuxRangees', 'troisRangees'] : niv === 2 ? ['carresAccoles', 'trianglesAccoles', 'croix', 'tables', 'cadre'] : ['carre', 'rectangle', 'cadre'])]
  return {
    gen: 'formule-motif', obj: O(1), kind: 'texte',
    consigne: `Voici les trois premières étapes d'une suite de motifs. La suite continue de la même façon. Combien ${de(m.objet)} compte le motif de l'étape n ? Écris une formule avec la lettre n.`,
    figure: figureMotif(m),
    touches: touches('n'), aide: 'une formule avec n',
    attendu: m.formule,
    verifier: expression(m.f, { variable: 'n', err: 'litteral-motif' }),
    explication: `${m.pourquoi('n')} : on compte donc ${m.formule} ${m.objet}. Vérification à l'étape 3 : la formule donne ${m.f(3)}, comme sur le dessin.`,
    indice: 'Compte les éléments aux étapes 1, 2 et 3. Qu\'est-ce qui se répète n fois ? Qu\'est-ce qui ne change pas ?',
  }
}

const autoMotif: Generateur = (niv) => {
  const m = MOTIFS[choix(niv <= 1 ? ['carresSepares', 'trianglesSepares', 'deuxRangees', 'troisRangees', 'carresAccoles', 'trianglesAccoles'] : ['carresAccoles', 'trianglesAccoles', 'croix', 'tables', 'cadre', 'carre', 'deuxRangees'])]
  const n = niv <= 1 ? choix([4, 5]) : niv === 2 ? choix([8, 10, 12]) : choix([20, 30, 50, 100])
  return {
    gen: 'auto-motif', obj: O('a1'), kind: 'nombre',
    consigne: `Voici les trois premières étapes d'une suite de motifs. La suite continue de la même façon. Combien ${de(m.objet)} compte le motif de l'étape ${n} ?`,
    figure: figureMotif(m),
    unite: m.objet,
    attendu: `${nb(m.f(n))} ${m.objet}`,
    verifier: numerique(m.f(n), (r) => (egal(r, m.f(1) * n) || egal(r, m.f(3) + (n - 3)) ? 'litteral-motif' : undefined)),
    explication: `${m.pourquoi(n)}. Cela fait ${m.calc(n)} = ${nb(m.f(n))} ${m.objet}.`,
    indice: 'Cherche ce qui s\'ajoute d\'une étape à la suivante, et ce qui ne change pas.',
  }
}

// ───────────────────────── Objectif 2 : calculer la valeur d'une expression ─────────────────────────

const substituer: Generateur = (niv) => {
  type Item = { expr: string; v: string; x: number; val: number; e: string; p?: (r: number) => string | undefined; c?: string; u?: string }
  let it: Item
  if (niv <= 1) {
    const a = alea(2, 9), x = alea(2, 9), b = alea(1, 9), moins = pile() && a * x > b
    const val = moins ? a * x - b : a * x + b, s = moins ? '−' : '+'
    it = {
      expr: `${a}x ${s} ${b}`, v: 'x', x, val,
      e: `On remplace x par ${x} : ${a}x ${s} ${b} = ${a} × ${x} ${s} ${b} = ${a * x} ${s} ${b} = ${val}. Souviens-toi : ${a}x veut dire ${a} × x.`,
      p: (r) => (egal(r, 10 * a + x + (moins ? -b : b)) ? 'litteral-coller' : egal(r, a + x + (moins ? -b : b)) ? 'litteral-fois-plus' : undefined),
    }
  } else if (niv === 2) {
    const a = alea(2, 9), b = alea(1, 9), x = alea(2, 10)
    it = choix<() => Item>([
      () => ({ expr: `${a}(x + ${b})`, v: 'x', x, val: a * (x + b), e: `On remplace x par ${x} : ${a}(x + ${b}) = ${a} × (${x} + ${b}) = ${a} × ${x + b} = ${a * (x + b)}. On calcule d'abord la parenthèse.`, p: (r) => (egal(r, a * x + b) ? 'litteral-priorite' : egal(r, 10 * a + x + b) ? 'litteral-coller' : undefined) }),
      () => { const y = x + b; return { expr: `${a}(x − ${b})`, v: 'x', x: y, val: a * x, e: `On remplace x par ${y} : ${a}(x − ${b}) = ${a} × (${y} − ${b}) = ${a} × ${x} = ${a * x}. On calcule d'abord la parenthèse.`, p: (r) => (egal(r, a * y - b) ? 'litteral-priorite' : undefined) } },
      () => ({ expr: `x² + ${b}`, v: 'x', x, val: x * x + b, e: `On remplace x par ${x} : x² + ${b} = ${x}² + ${b} = ${x} × ${x} + ${b} = ${x * x} + ${b} = ${x * x + b}.`, p: (r) => (egal(r, 2 * x + b) ? 'litteral-carre-double' : undefined) }),
      () => ({ expr: `x² + ${a}x`, v: 'x', x, val: x * x + a * x, e: `On remplace x par ${x} : x² + ${a}x = ${x} × ${x} + ${a} × ${x} = ${x * x} + ${a * x} = ${x * x + a * x}.`, p: (r) => (egal(r, 2 * x + a * x) ? 'litteral-carre-double' : egal(r, x * x + 10 * a + x) ? 'litteral-coller' : undefined) }),
    ])()
  } else {
    const a = alea(2, 8), b = alea(1, 9)
    it = choix<() => Item>([
      () => { const x = choix([0.5, 1.5, 2.5, 3.5, 1.2, 0.1]), val = arrondi(a * x + b); return { expr: `${a}x + ${b}`, v: 'x', x, val, e: `On remplace x par ${fmt(x)} : ${a}x + ${b} = ${a} × ${fmt(x)} + ${b} = ${fmt(a * x)} + ${b} = ${fmt(val)}.`, p: (r) => (egal(r, arrondi(a + x + b)) ? 'litteral-fois-plus' : undefined) } },
      () => { const x = alea(2, 5), val = a * x * x; return { expr: `${a}x²`, v: 'x', x, val, e: `${a}x² veut dire ${a} × x² : le carré ne porte que sur x. Pour x = ${x} : ${a} × ${x}² = ${a} × ${x * x} = ${val}.`, p: (r) => (egal(r, (a * x) ** 2) ? 'litteral-priorite' : egal(r, a * 2 * x) ? 'litteral-carre-double' : undefined) } },
      () => { const x = choix([0.5, 1.5, 2.5]), val = arrondi(x * x + b); return { expr: `x² + ${b}`, v: 'x', x, val, e: `On remplace x par ${fmt(x)} : x² + ${b} = ${fmt(x)} × ${fmt(x)} + ${b} = ${fmt(x * x)} + ${b} = ${fmt(val)}.`, p: (r) => (egal(r, 2 * x + b) ? 'litteral-carre-double' : undefined) } },
      () => { const n = alea(4, 12), val = arrondi(1.5 * n + b); return { expr: `1,5n + ${b}`, v: 'n', x: n, val, u: 'cm', c: `Dans la serre de la base, la hauteur d'un plant de tomate, en centimètres, est donnée par la formule 1,5n + ${b}, où n est le nombre de jours écoulés. Quelle est sa hauteur au bout de ${n} jours ?`, e: `On remplace n par ${n} : 1,5 × ${n} + ${b} = ${fmt(1.5 * n)} + ${b} = ${fmt(val)}. Le plant mesure ${fmt(val)} cm.`, p: (r) => (egal(r, arrondi(1.5 + n + b)) ? 'litteral-fois-plus' : undefined) } },
      () => { const t = alea(3, 9), k = choix([2.5, 3.5, 4.5]), val = arrondi(k * t + 20); return { expr: `${fmt(k)}t + 20`, v: 't', x: t, val, u: 'L', c: `Une citerne contient déjà 20 L d'eau. On la remplit : au bout de t minutes, elle contient ${fmt(k)}t + 20 litres. Combien de litres contient-elle au bout de ${t} minutes ?`, e: `On remplace t par ${t} : ${fmt(k)} × ${t} + 20 = ${fmt(k * t)} + 20 = ${fmt(val)}. La citerne contient ${fmt(val)} L.`, p: (r) => (egal(r, arrondi(k + t + 20)) ? 'litteral-fois-plus' : undefined) } },
    ])()
  }
  return {
    gen: 'substituer', obj: O(2), kind: 'nombre',
    consigne: it.c ?? `Calcule la valeur de cette expression pour ${it.v} = ${fmt(it.x)}.`,
    ...(it.c ? {} : { calcul: it.expr }),
    ...(it.u ? { unite: it.u } : {}),
    attendu: `${fmt(it.val)}${it.u ? ` ${it.u}` : ''}`,
    verifier: numerique(it.val, it.p),
    explication: it.e,
    indice: 'Remplace la lettre par le nombre, en remettant le signe × là où il était sous-entendu. Puis respecte les priorités.',
  }
}

// ───────────────────────── Objectif 3 : tester une égalité ─────────────────────────

const tester: Generateur = (niv) => {
  if (niv >= 3) {
    // Égalités vraies pour deux valeurs : x² = kx (0 et k), ou x² + pq = (p + q)x (p et q).
    const [p, q] = choix<[number, number]>([[0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [1, 5]])
    const gauche = p === 0 ? 'x²' : `x² + ${p * q}`, droite = `${p + q}x`
    const autres = melange([0, 1, 2, 3, 4, 5, 6].filter((v) => v !== p && v !== q)).slice(0, 2)
    const valeurs = [p, q, ...autres].sort((u, v) => u - v)
    const detail = valeurs.map((v) => `pour x = ${v}, on trouve ${v * v + p * q} et ${(p + q) * v} : ${v === p || v === q ? 'vraie' : 'fausse'}`).join(' ; ')
    return {
      gen: 'tester', obj: O(3), kind: 'multi',
      consigne: 'Coche tous les nombres pour lesquels cette égalité est vraie.',
      calcul: `${gauche} = ${droite}`,
      choix: valeurs.map(String),
      attendu: [p, q].map(String).join('|'),
      verifier: multi([p, q].map(String), 'litteral-tester'),
      explication: `On calcule chaque membre (${gauche}, puis ${droite}) : ${detail}.`,
      indice: 'Teste les nombres un par un : calcule le membre de gauche, puis celui de droite, et compare.',
    }
  }
  if (niv <= 1) {
    const a = alea(2, 6), s = alea(2, 8), b = alea(1, 9), c = a * s + b
    const vraie = pile(), x = vraie ? s : s + choix([-1, 1, 2])
    const val = a * x + b, bonne = vraie ? 'Vraie' : 'Fausse'
    return {
      gen: 'tester', obj: O(3), kind: 'qcm',
      consigne: `L'égalité est-elle vraie ou fausse pour x = ${x} ?`,
      calcul: `${a}x + ${b} = ${c}`,
      choix: ['Vraie', 'Fausse'],
      attendu: bonne,
      verifier: qcm(bonne, 'litteral-tester'),
      explication: `Pour x = ${x}, le membre de gauche vaut ${a} × ${x} + ${b} = ${val}. ${vraie ? `On trouve bien ${c} : l'égalité est vraie pour x = ${x}.` : `Or ${val} ≠ ${c} : l'égalité est fausse pour x = ${x}.`}`,
      indice: 'Remplace x par le nombre dans le membre de gauche, calcule, puis compare avec le membre de droite.',
    }
  }
  // Niveau 2 : la lettre est dans les deux membres.
  const c = alea(1, 4), d = alea(1, 3), a = c + d, s = alea(1, 6), b = alea(0, 6), e = b + d * s
  const gauche = axb(a, b), droite = axb(c, e)
  if (pile()) {
    const vraie = pile(), x = vraie ? s : s + choix(s > 1 ? [-1, 1, 2] : [1, 2])
    const vg = a * x + b, vd = c * x + e, bonne = vraie ? 'Vraie' : 'Fausse'
    return {
      gen: 'tester', obj: O(3), kind: 'qcm',
      consigne: `L'égalité est-elle vraie ou fausse pour x = ${x} ?`,
      calcul: `${gauche} = ${droite}`,
      choix: ['Vraie', 'Fausse'],
      attendu: bonne,
      verifier: qcm(bonne, 'litteral-tester'),
      explication: `Pour x = ${x}, le membre de gauche vaut ${a} × ${x}${b ? ` + ${b}` : ''} = ${vg} et le membre de droite vaut ${c === 1 ? x : `${c} × ${x}`} + ${e} = ${vd}. ${vraie ? 'Les deux membres sont égaux : l\'égalité est vraie.' : `Or ${vg} ≠ ${vd} : l'égalité est fausse.`}`,
      indice: 'Calcule séparément chaque membre en remplaçant x, puis compare les deux résultats.',
    }
  }
  return {
    gen: 'tester', obj: O(3), kind: 'nombre',
    consigne: 'Teste les nombres entiers de 1 à 6. Pour lequel cette égalité est-elle vraie ?',
    calcul: `${gauche} = ${droite}`,
    attendu: `x = ${s}`, solution: String(s),
    verifier: numerique(s, () => 'litteral-tester'),
    explication: `Pour x = ${s}, le membre de gauche vaut ${a} × ${s}${b ? ` + ${b}` : ''} = ${a * s + b} et le membre de droite vaut ${c === 1 ? s : `${c} × ${s}`} + ${e} = ${c * s + e} : les deux membres sont égaux. Pour les autres nombres, ils sont différents.`,
    indice: 'Fais un petit tableau : pour x = 1, 2, 3… calcule le membre de gauche et le membre de droite.',
  }
}

// ───────────────────────── Objectif 4 : somme ou produit ─────────────────────────

const nature: Generateur = (niv) => {
  const a = alea(2, 9), b = alea(2, 9), c = alea(2, 9)
  type Item = { expr: string; n: 'S' | 'P'; parts: string }
  const it = choix<Item>(niv <= 1 ? [
    { expr: `${a}x + ${b}`, n: 'S', parts: `${a}x et ${b}` },
    { expr: `${a}(x + ${b})`, n: 'P', parts: `${a} et (x + ${b})` },
    { expr: `x + ${b}`, n: 'S', parts: `x et ${b}` },
    { expr: `${a}x`, n: 'P', parts: `${a} et x` },
    { expr: `${b} + ${a}x`, n: 'S', parts: `${b} et ${a}x` },
    { expr: `(x + ${b}) × ${a}`, n: 'P', parts: `(x + ${b}) et ${a}` },
  ] : niv === 2 ? [
    { expr: `${a}(x + ${b}) + ${c}`, n: 'S', parts: `${a}(x + ${b}) et ${c}` },
    { expr: `${a} + ${b}(x + ${c})`, n: 'S', parts: `${a} et ${b}(x + ${c})` },
    { expr: `${a}x + ${b}x`, n: 'S', parts: `${a}x et ${b}x` },
    { expr: `x(x + ${b})`, n: 'P', parts: `x et (x + ${b})` },
    { expr: `${a}(${b}x + ${c})`, n: 'P', parts: `${a} et (${b}x + ${c})` },
    { expr: `x² + ${b}`, n: 'S', parts: `x² et ${b}` },
  ] : [
    { expr: `${a}(x + ${b}) + ${c}x`, n: 'S', parts: `${a}(x + ${b}) et ${c}x` },
    { expr: `(x + ${a})(x + ${b})`, n: 'P', parts: `(x + ${a}) et (x + ${b})` },
    { expr: `${a} + ${b} × x`, n: 'S', parts: `${a} et ${b} × x (sans parenthèses, la multiplication se fait d'abord)` },
    { expr: `(${a} + ${b}) × x`, n: 'P', parts: `(${a} + ${b}) et x` },
    { expr: `${a}(x + ${b}) + ${c}(x + ${a})`, n: 'S', parts: `${a}(x + ${b}) et ${c}(x + ${a})` },
    { expr: `${a}x(x + ${b})`, n: 'P', parts: `${a}x et (x + ${b})` },
  ])
  const bonne = it.n === 'S' ? 'Une somme' : 'Un produit'
  return {
    gen: 'nature', obj: O(4), kind: 'qcm',
    consigne: 'Cette expression est-elle une somme ou un produit ?',
    calcul: it.expr,
    choix: ['Une somme', 'Un produit'],
    attendu: bonne,
    verifier: qcm(bonne, 'litteral-somme-produit'),
    explication: it.n === 'S'
      ? `Si on calcule cette expression pour une valeur de x, la dernière opération effectuée est une addition : c'est une somme. Ses termes sont ${it.parts}.`
      : `Si on calcule cette expression pour une valeur de x, la dernière opération effectuée est une multiplication : c'est un produit. Ses facteurs sont ${it.parts}.`,
    indice: 'Imagine que x vaut 10 et fais le calcul dans ta tête : quelle opération fais-tu en dernier ?',
  }
}

const structure: Generateur = (niv) => {
  const k = alea(2, 9), j = alea(2, 9)
  type Item = { ph: string; f: F; n: 'somme' | 'difference' | 'produit'; att: string; e: string; p?: [F, string][] }
  const it = choix<Item>(niv <= 1 ? [
    { ph: `la somme de x et de ${k}`, f: (x) => x + k, n: 'somme', att: `x + ${k}`, e: `Une somme est une addition : ses deux termes sont x et ${k}.`, p: [[(x) => k * x, 'litteral-somme-produit']] },
    { ph: `le produit de ${k} par x`, f: (x) => k * x, n: 'produit', att: `${k}x`, e: `Un produit est une multiplication : ses deux facteurs sont ${k} et x. On écrit ${k}x.`, p: [[(x) => x + k, 'litteral-somme-produit']] },
    { ph: `le produit de ${k} par la somme de x et de ${j}`, f: (x) => k * (x + j), n: 'produit', att: `${k}(x + ${j})`, e: `Le premier mot est « produit » : la dernière opération est la multiplication. Les deux facteurs sont ${k} et la somme (x + ${j}), d'où ${k}(x + ${j}).`, p: [[(x) => k * x + j, 'litteral-priorite']] },
    { ph: `la somme de ${j} et du produit de ${k} par x`, f: (x) => j + k * x, n: 'somme', att: `${j} + ${k}x`, e: `Le premier mot est « somme » : la dernière opération est l'addition. Les deux termes sont ${j} et le produit ${k}x, d'où ${j} + ${k}x.`, p: [[(x) => k * (x + j), 'litteral-priorite'], [(x) => (j + k) * x, 'litteral-priorite']] },
  ] : niv === 2 ? [
    { ph: `le produit de ${k} par la différence entre x et ${j}`, f: (x) => k * (x - j), n: 'produit', att: `${k}(x − ${j})`, e: `Le premier mot est « produit » : les deux facteurs sont ${k} et la différence (x − ${j}), d'où ${k}(x − ${j}).`, p: [[(x) => k * x - j, 'litteral-priorite']] },
    { ph: `la différence entre ${k}x et ${j}`, f: (x) => k * x - j, n: 'difference', att: `${k}x − ${j}`, e: `Une différence est une soustraction : on retire ${j} à ${k}x, d'où ${k}x − ${j}.`, p: [[(x) => k * (x - j), 'litteral-priorite']] },
    { ph: `le double de la somme de x et de ${j}`, f: (x) => 2 * (x + j), n: 'produit', att: `2(x + ${j})`, e: `Le double, c'est 2 fois : on multiplie par 2 toute la somme (x + ${j}), d'où 2(x + ${j}).`, p: [[(x) => 2 * x + j, 'litteral-priorite']] },
    { ph: `la somme du double de x et de ${j}`, f: (x) => 2 * x + j, n: 'somme', att: `2x + ${j}`, e: `Le premier mot est « somme » : les deux termes sont le double de x, soit 2x, et ${j}. D'où 2x + ${j}.`, p: [[(x) => 2 * (x + j), 'litteral-priorite']] },
    { ph: `le triple de la différence entre x et ${j}`, f: (x) => 3 * (x - j), n: 'produit', att: `3(x − ${j})`, e: `Le triple, c'est 3 fois : on multiplie par 3 toute la différence (x − ${j}), d'où 3(x − ${j}).`, p: [[(x) => 3 * x - j, 'litteral-priorite']] },
  ] : [
    { ph: `le produit de x par la somme de x et de ${j}`, f: (x) => x * (x + j), n: 'produit', att: `x(x + ${j})`, e: `Le premier mot est « produit » : les deux facteurs sont x et la somme (x + ${j}), d'où x(x + ${j}).`, p: [[(x) => x * x + j, 'litteral-priorite']] },
    { ph: `la somme du carré de x et du produit de ${k} par x`, f: (x) => x * x + k * x, n: 'somme', att: `x² + ${k}x`, e: `Le premier mot est « somme » : les deux termes sont le carré de x, soit x², et le produit ${k}x. D'où x² + ${k}x.`, p: [[(x) => 2 * x + k * x, 'litteral-carre-double']] },
    { ph: `le produit de la somme de x et de ${j} par la différence entre x et ${k}`, f: (x) => (x + j) * (x - k), n: 'produit', att: `(x + ${j})(x − ${k})`, e: `Le premier mot est « produit » : les deux facteurs sont la somme (x + ${j}) et la différence (x − ${k}). Chacun garde ses parenthèses : (x + ${j})(x − ${k}).`, p: [[(x) => x + j * (x - k), 'litteral-priorite'], [(x) => x + j * x - k, 'litteral-priorite']] },
    { ph: `la somme de ${k} et du produit de ${j} par la somme de x et de 1`, f: (x) => k + j * (x + 1), n: 'somme', att: `${k} + ${j}(x + 1)`, e: `Le premier mot est « somme » : les deux termes sont ${k} et le produit ${j}(x + 1). D'où ${k} + ${j}(x + 1).`, p: [[(x) => (k + j) * (x + 1), 'litteral-priorite'], [(x) => k + j * x + 1, 'litteral-priorite']] },
  ])
  const piege = it.p && pieges(...it.p)
  return {
    gen: 'structure', obj: O(4), kind: 'texte',
    consigne: `Traduis par une expression littérale, sans la transformer : ${it.ph}.`,
    touches: touches(), aide: 'une expression avec x',
    attendu: it.att,
    verifier: (rep): Verdict => {
      const a = analyser(rep)
      if (!a) return { ok: false, err: 'calcul' }
      if (!memes(a.f, it.f)) return { ok: false, err: piege?.(a.f) ?? 'calcul' }
      return a.nature === it.n ? { ok: true } : { ok: false, err: 'litteral-somme-produit' }
    },
    explication: it.e,
    indice: 'Le premier mot de la phrase (somme, produit, différence, double…) annonce la dernière opération. Ce qui suit donne ses deux morceaux.',
  }
}

// ───────────────────────── Objectif 5 : développer, factoriser ─────────────────────────

const developper: Generateur = (niv) => {
  // L'expression est k × (t1 + t2), où t1 et t2 sont un terme en x et un nombre.
  let k = alea(2, 9), dedans: Terme[], apres = false
  const b = alea(1, 9), a = alea(2, 5)
  if (niv <= 1) dedans = [{ c: 1, x: true }, { c: b }]
  else if (niv === 2) {
    const v = alea(0, 3)
    dedans = v === 0 ? [{ c: 1, x: true }, { c: -b }] : v === 1 ? [{ c: a, x: true }, { c: b }] : v === 2 ? [{ c: 1, x: true }, { c: b }] : [{ c: b }, { c: 1, x: true }]
    apres = v === 2
  } else {
    const v = alea(0, 2)
    if (v === 0) { k = choix([0.5, 1.5, 2.5]); dedans = [{ c: 2 * alea(1, 4), x: true }, { c: (pile() ? 1 : -1) * 2 * alea(1, 6) }] }
    else if (v === 1) { k = alea(6, 12); dedans = [{ c: a, x: true }, { c: -alea(2, 9) }] }
    else dedans = [{ c: b + 1 }, { c: -1, x: true }]
  }
  const dev = dedans.map((t) => ({ ...t, c: arrondi(k * t.c) }))
  const val = (ts: Terme[]): F => (x) => ts.reduce((s, t) => s + t.c * (t.x ? x : 1), 0)
  const f = val(dev)
  const ecrit = apres ? `(${somme(dedans)}) × ${fmt(k)}` : `${fmt(k)}(${somme(dedans)})`
  const abs = (t: Terme) => somme([{ ...t, c: Math.abs(t.c) }])
  const moins = dedans[1].c < 0
  const piege = pieges(
    [val([dev[0], dedans[1]]), 'litteral-distribuer-un'],
    [val([dedans[0], dev[1]]), 'litteral-distribuer-un'],
    ...(moins ? [[val([dev[0], { ...dev[1], c: -dev[1].c }]), 'litteral-signe'] as [F, string]] : []),
  )
  return {
    gen: 'developper', obj: O(5), kind: 'texte',
    consigne: 'Développe cette expression, puis écris le résultat le plus simplement possible.',
    calcul: ecrit,
    touches: touches(), aide: 'une expression sans parenthèses',
    attendu: somme(dev),
    verifier: (rep): Verdict => {
      const v = expression(f, { forme: 'reduite', errForme: 'consigne', piege })(rep)
      return v.ok && /\d\s*[×*·]\s*\d/.test(rep) ? { ok: false, err: 'consigne' } : v
    },
    explication: `Le facteur ${fmt(k)} multiplie chaque terme de la parenthèse : ${ecrit} = ${fmt(k)} × ${abs(dedans[0])} ${moins ? '−' : '+'} ${fmt(k)} × ${abs(dedans[1])} = ${somme(dev)}.`,
    indice: 'k(a + b) = ka + kb : le nombre placé devant la parenthèse multiplie le premier terme, puis le second.',
  }
}

const factoriser: Generateur = (niv) => {
  if (niv <= 1) {
    const k = alea(2, 9), b = alea(2, 9), s = pile() ? '+' : '−', trouK = pile()
    return {
      gen: 'factoriser', obj: O(5), kind: 'nombre',
      consigne: 'Quel nombre faut-il écrire à la place des pointillés pour que l\'égalité soit vraie pour tous les nombres x ?',
      calcul: trouK ? `${k}x ${s} ${k * b} = …(x ${s} ${b})` : `${k}x ${s} ${k * b} = ${k}(x ${s} …)`,
      attendu: String(trouK ? k : b),
      verifier: numerique(trouK ? k : b, (r) => (!trouK && egal(r, k * b) ? 'litteral-factoriser-un' : undefined)),
      explication: `${k * b} = ${k} × ${b}, donc ${k}x ${s} ${k * b} = ${k} × x ${s} ${k} × ${b}. Le facteur commun est ${k} : ${k}x ${s} ${k * b} = ${k}(x ${s} ${b}).`,
      indice: 'Développe le membre de droite dans ta tête : il doit redonner le membre de gauche.',
    }
  }
  // Le facteur commun p est un nombre premier, et les deux nombres de la parenthèse n'ont pas d'autre diviseur commun : une seule factorisation possible.
  const p = choix([2, 3, 5, 7])
  let a = 1, b = alea(2, 9)
  if (niv >= 3) {
    if (pile()) b = 1
    else do { a = alea(2, 7); b = alea(1, 9) } while (pgcd(a, b) !== 1)
  }
  const signe = pile() ? 1 : -1
  const f: F = (x) => p * a * x + signe * p * b
  const s = signe > 0 ? '+' : '−'
  const dedans = axb(a, signe * b)
  return {
    gen: 'factoriser', obj: O(5), kind: 'texte',
    consigne: 'Factorise cette expression : écris-la sous la forme d\'un produit.',
    calcul: axb(p * a, signe * p * b),
    touches: touches(), aide: 'un produit avec des parenthèses',
    attendu: `${p}(${dedans})`,
    verifier: (rep): Verdict => {
      const v = expression(f, { forme: 'factorisee', errForme: 'consigne', piege: pieges([(x) => p * (a * x + signe * p * b), 'litteral-factoriser-un'], [(x) => p * a * x, 'litteral-factoriser-un']) })(rep)
      return v.ok && facteurExterieur(rep) === 1 ? { ok: false, err: 'consigne' } : v
    },
    explication: `On écrit chaque terme comme un produit : ${p * a}x = ${p} × ${a === 1 ? 'x' : `${a}x`} et ${p * b} = ${p} × ${b}. Le facteur commun est ${p} : ${axb(p * a, signe * p * b)} = ${p} × ${a === 1 ? 'x' : `${a}x`} ${s} ${p} × ${b} = ${p}(${dedans}).${b === 1 ? ` Attention au 1 : quand on met ${p} en facteur dans ${p}, il reste 1.` : ''}`,
    indice: 'Cherche un nombre qui divise à la fois le nombre placé devant x et l\'autre nombre. Puis vérifie en développant.',
  }
}

// ───────────────────────── Objectif 6 : réduire ─────────────────────────

const reduire: Generateur = (niv) => {
  const a = alea(2, 9), c = alea(2, 9), b = alea(1, 9), d = alea(1, 9)
  const X = (v: number): Terme => ({ c: v, x: true }), N = (v: number): Terme => ({ c: v })
  let ts: Terme[]
  if (niv <= 1) ts = choix([[X(a), X(c)], [X(a), N(b), X(c)], [X(a), N(b), N(d)], [X(1), X(a)], [N(b), X(a), X(c)]])
  else if (niv === 2) {
    const grand = Math.max(a, c) + 2, petit = Math.min(a, c)
    ts = choix([
      [X(a), N(b), X(c), N(d)],
      [X(a), N(b + d), X(c), N(-d)],
      [X(grand), X(-petit), N(b)],
      [X(1), N(b), X(c)],
      [N(b), X(a), N(d), X(c)],
      [X(grand), N(b), X(-petit), N(d)],
    ])
  } else {
    const da = alea(1, 9) + 0.5, dc = choix([0.5, 1.5, 2.5]), db = alea(11, 49) / 10
    ts = choix([
      [X(a), N(b), X(dc), N(-b - d)],
      [X(da), N(b + d), X(c), N(-d)],
      [N(db), X(dc), N(d), X(1)],
      [X(1), N(db), X(dc)],
      [X(da + 2), N(-d), X(-1.5), N(b + d)],
      [X(a), N(-b - d), X(da), N(d)],
    ])
  }
  const A = arrondi(ts.filter((t) => t.x).reduce((s, t) => s + t.c, 0)), B = arrondi(ts.filter((t) => !t.x).reduce((s, t) => s + t.c, 0))
  const tout = arrondi(ts.reduce((s, t) => s + t.c, 0))
  const xSeul = ts.some((t) => t.x && t.c === 1)
  const xs = ts.filter((t) => t.x), ns = ts.filter((t) => !t.x)
  const regroupeX = xs.length > 1 ? `Les termes en x : ${somme(xs)} = ${axb(A, 0)}.` : `Un seul terme en x : ${somme(xs)}.`
  const regroupeN = ns.length > 1 ? ` Les nombres : ${somme(ns)} = ${fmt(B)}.` : ns.length === 1 ? ` Un seul nombre : ${somme(ns)}.` : ''
  return {
    gen: 'reduire', obj: O(6), kind: 'texte',
    consigne: 'Réduis cette expression : écris-la le plus simplement possible.',
    calcul: somme(ts),
    touches: touches(), aide: 'par exemple 5x + 3',
    attendu: axb(A, B),
    verifier: expression((x) => A * x + B, {
      forme: 'reduite', errForme: 'consigne',
      piege: pieges(
        ...(B !== 0 ? [[(x: number) => tout * x, 'litteral-termes'] as [F, string], [() => tout, 'litteral-termes'] as [F, string]] : []),
        ...(xSeul ? [[(x: number) => (A - 1) * x + B, 'litteral-x-seul'] as [F, string]] : []),
        [(x) => A * x * x + B, 'litteral-carre-double'],
      ),
    }),
    explication: `${regroupeX}${regroupeN} On obtient ${axb(A, B)}.${xSeul ? ' N\'oublie pas : x tout seul, c\'est 1x.' : ''}${B !== 0 ? ` On s'arrête là : ${axb(A, 0)} et ${B < 0 ? '−' : ''}${fmt(Math.abs(B))} ne sont pas des termes semblables.` : ''}`,
    indice: 'Regroupe d\'un côté les termes en x, de l\'autre les nombres seuls. Chaque terme garde le signe placé devant lui.',
  }
}

const reduireQcm: Generateur = (niv) => {
  const a = alea(2, 9), b = alea(1, 9), c = alea(2, 9)
  type Item = { expr: string; bonne: string; fausses: [string, string][]; e: string }
  let it: Item
  if (niv <= 1) {
    it = choix<Item>([
      { expr: 'x + x', bonne: '2x', fausses: [['x²', 'litteral-carre-double'], ['2 + x', 'litteral-fois-plus'], ['2x²', 'litteral-carre-double']], e: 'x + x, c\'est deux fois x : 2x. Avec x = 5 : 5 + 5 = 10 = 2 × 5. (x², lui, vaut x × x = 25.)' },
      { expr: 'x × x', bonne: 'x²', fausses: [['2x', 'litteral-carre-double'], ['x + 2', 'litteral-fois-plus'], ['2x²', 'litteral-carre-double']], e: 'x × x, c\'est le carré de x : x². Avec x = 5 : 5 × 5 = 25. (2x, lui, vaut x + x = 10.)' },
      { expr: `${a}x + ${b}`, bonne: `${a}x + ${b} : on ne peut pas la réduire`, fausses: [[`${a + b}x`, 'litteral-termes'], [`${a + b}`, 'litteral-termes'], [`${a * b}x`, 'litteral-termes']], e: `${a}x et ${b} ne sont pas des termes semblables : on ne peut pas les regrouper. Avec x = 2 : ${a}x + ${b} = ${2 * a + b}, alors que ${a + b}x = ${2 * (a + b)}.` },
      { expr: `x + x + x + ${b}`, bonne: `3x + ${b}`, fausses: [[`x³ + ${b}`, 'litteral-carre-double'], [`${3 + b}x`, 'litteral-termes'], [`3 + x + ${b}`, 'litteral-fois-plus']], e: `x + x + x, c'est trois fois x : 3x. Le nombre ${b} reste à part : 3x + ${b}.` },
    ])
  } else if (niv === 2) {
    it = choix<Item>([
      { expr: `${a}x + ${b} + ${c}x`, bonne: `${a + c}x + ${b}`, fausses: [[`${a + b + c}x`, 'litteral-termes'], [`${a + c}x² + ${b}`, 'litteral-carre-double'], [`${a + b + c}`, 'litteral-termes']], e: `On regroupe les termes en x : ${a}x + ${c}x = ${a + c}x. Le nombre ${b} reste à part : ${a + c}x + ${b}. (Additionner des x ne donne pas des x².)` },
      { expr: `${a}x + ${c}x`, bonne: `${a + c}x`, fausses: [[`${a + c}x²`, 'litteral-carre-double'], [`${a * c}x`, 'calcul'], [`${a + c}`, 'litteral-termes']], e: `${a} fois x plus ${c} fois x, cela fait ${a + c} fois x : ${a + c}x. On peut le voir en factorisant : ${a}x + ${c}x = (${a} + ${c})x.` },
      { expr: `${a} + ${b} + ${c}x`, bonne: `${c}x + ${a + b}`, fausses: [[`${a + b + c}x`, 'litteral-termes'], [`${a + b}x + ${c}`, 'litteral-termes'], [`${a + b + c}`, 'litteral-termes']], e: `On regroupe les nombres : ${a} + ${b} = ${a + b}. Le terme ${c}x reste à part : ${c}x + ${a + b}.` },
    ])
  } else {
    const g = Math.max(a, c) + 2, p = Math.min(a, c)
    it = choix<Item>([
      { expr: `${a}x + ${b} + x`, bonne: `${a + 1}x + ${b}`, fausses: [[`${a}x + ${b}`, 'litteral-x-seul'], [`${a + 1 + b}x`, 'litteral-termes'], [`${a}x² + ${b}`, 'litteral-carre-double']], e: `x tout seul, c'est 1x : ${a}x + x = ${a + 1}x. Le nombre ${b} reste à part : ${a + 1}x + ${b}.` },
      { expr: `${g}x + ${b} − ${p}x`, bonne: `${g - p}x + ${b}`, fausses: [[`${g + p}x + ${b}`, 'calcul'], [`${g - p + b}x`, 'litteral-termes'], [`${g + b - p}`, 'litteral-termes']], e: `Chaque terme garde le signe placé devant lui : ${g}x − ${p}x = ${g - p}x. Le nombre ${b} reste à part : ${g - p}x + ${b}.` },
      { expr: `${fmt(a + 0.5)}x + ${b} + ${fmt(c + 0.5)}x`, bonne: `${a + c + 1}x + ${b}`, fausses: [[`${a + c}x + ${b + 1}`, 'litteral-termes'], [`${a + c + 1 + b}x`, 'litteral-termes'], [`${a + c + 1}x² + ${b}`, 'litteral-carre-double']], e: `On regroupe les termes en x : ${fmt(a + 0.5)}x + ${fmt(c + 0.5)}x = ${a + c + 1}x. Le nombre ${b} reste à part : ${a + c + 1}x + ${b}.` },
    ])
  }
  const fausses = it.fausses.filter(([t], i) => t !== it.bonne && it.fausses.findIndex(([u]) => u === t) === i).slice(0, 3)
  return {
    gen: 'reduire-qcm', obj: O(6), kind: 'qcm',
    consigne: 'Quelle est l\'écriture la plus simple de cette expression ?',
    calcul: it.expr,
    choix: melange([it.bonne, ...fausses.map(([t]) => t)]),
    attendu: it.bonne,
    verifier: qcm(it.bonne, 'litteral-termes', Object.fromEntries(fausses)),
    explication: it.e,
    indice: 'Teste chaque proposition avec x = 2 : elle doit donner le même résultat que l\'expression de départ.',
  }
}

// ───────────────────────── Objectif 7 : démontrer par le calcul littéral ─────────────────────────

const PRENOMS = ['Inès', 'Malo', 'Jade', 'Sacha', 'Noé', 'Lina']

const prouver: Generateur = (niv) => {
  type Item = Pick<Question, 'kind' | 'consigne' | 'calcul' | 'choix' | 'attendu' | 'verifier' | 'explication' | 'indice'>
  const reduit = (f: F, piege?: (g: F) => string | undefined) => expression(f, { variable: 'n', forme: 'reduite', errForme: 'consigne', piege })
  /** La réponse doit être un produit dont le facteur placé devant la parenthèse est m. */
  const multipleDe = (f: F, m: number) => (rep: string): Verdict => {
    const v = expression(f, { variable: 'n', forme: 'factorisee', errForme: 'consigne' })(rep)
    const k = facteurExterieur(rep)
    return v.ok && k !== null && k !== m ? { ok: false, err: 'litteral-multiple' } : v
  }
  const suite = (k: number) => Array.from({ length: k }, (_, i) => (i === 0 ? 'n' : `(n + ${i})`)).join(' + ')
  const texte = (base: Omit<Item, 'kind'>): Item => ({ kind: 'texte', ...base })
  const mots = ['', '', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept']

  const programme = (): Item => {
    const a = alea(2, 5), b = alea(2, 5)
    return texte({
      consigne: `Programme de calcul : choisir un nombre ; le multiplier par ${a} ; ajouter au résultat ${b} fois le nombre de départ. On note n le nombre choisi. Écris le résultat sous forme réduite.`,
      attendu: `${a + b}n`,
      verifier: reduit((n) => (a + b) * n, pieges([(n) => a * n + b, 'litteral-fois-plus'], [(n) => a * b * n, 'calcul'])),
      explication: `Le résultat est ${a}n + ${b}n = ${a + b}n. Ce calcul avec une lettre prouve que, pour n'importe quel nombre de départ, le programme donne ${a + b} fois ce nombre.`,
      indice: `« ${b} fois le nombre de départ » s'écrit ${b}n.`,
    })
  }
  const consecutifs = (k: number): Item => {
    const t = (k * (k - 1)) / 2
    return texte({
      consigne: `n désigne un nombre entier. Voici la somme de ${mots[k]} entiers qui se suivent, en partant de n. Écris-la sous forme réduite.`,
      calcul: suite(k),
      attendu: axb(k, t, 'n'),
      verifier: reduit((n) => k * n + t, pieges([(n) => (k + t) * n, 'litteral-termes'])),
      explication: `Il y a ${k} fois la lettre n, soit ${k}n. ${k === 2 ? 'Le seul nombre est 1.' : `Les nombres : ${Array.from({ length: k - 1 }, (_, i) => i + 1).join(' + ')} = ${t}.`} La somme vaut ${k}n + ${t}, quel que soit l'entier n.${k === 2 ? ' Comme 2n est pair, 2n + 1 est toujours impair.' : ''}`,
      indice: 'Compte combien de fois la lettre n apparaît, puis additionne les nombres seuls.',
    })
  }
  const exemples = (): Item => {
    const qui = choix(PRENOMS), nbEx = choix([20, 50, 100])
    const prop = choix(['la somme de trois entiers qui se suivent est un multiple de 3', 'la somme de deux entiers qui se suivent est un nombre impair', 'la somme d\'un entier et de son double est un multiple de 3'])
    const bonne = 'Non : il faut un calcul avec une lettre'
    return {
      kind: 'qcm',
      consigne: `${qui} a vérifié sur ${nbEx} exemples que ${prop}. A-t-on ainsi démontré que c'est toujours vrai ?`,
      choix: melange([bonne, `Oui : ${nbEx} exemples, c'est assez`, 'Oui, à condition d\'en tester 1 000 de plus au tableur']),
      attendu: bonne,
      verifier: qcm(bonne, 'litteral-exemples'),
      explication: 'Il existe une infinité de nombres entiers : on ne pourra jamais les tester tous. Des exemples permettent de faire une conjecture ; seul un calcul avec une lettre, valable pour tous les nombres à la fois, est une démonstration.',
    }
  }
  const magie = (plus: boolean): Item => {
    const a = alea(2, 9), k = alea(2, 5)
    return texte({
      consigne: `Tour de magie : pense à un nombre ; ${plus ? `ajoute ${a}` : `retire ${a}`} ; multiplie le résultat par ${k} ; ${plus ? `retire ${k * a}` : `ajoute ${k * a}`}. On note n le nombre pensé. Développe et réduis l'expression du résultat final.`,
      calcul: plus ? `${k}(n + ${a}) − ${k * a}` : `${k}(n − ${a}) + ${k * a}`,
      attendu: `${k}n`,
      verifier: reduit((n) => k * n, pieges([(n) => (plus ? k * n + a - k * a : k * n - a + k * a), 'litteral-distribuer-un'], [(n) => (plus ? k * n - 2 * k * a : k * n + 2 * k * a), 'litteral-signe'])),
      explication: plus
        ? `${k}(n + ${a}) − ${k * a} = ${k}n + ${k * a} − ${k * a} = ${k}n. Le tour donne donc toujours ${foisLe(k, 'nombre pensé')} : c'est prouvé pour tous les nombres.`
        : `${k}(n − ${a}) + ${k * a} = ${k}n − ${k * a} + ${k * a} = ${k}n. Le tour donne donc toujours ${foisLe(k, 'nombre pensé')} : c'est prouvé pour tous les nombres.`,
      indice: 'Développe d\'abord la parenthèse, puis regroupe les nombres seuls.',
    })
  }
  const conclure = (): Item => {
    const k = choix([3, 5, 7]), t = (k * (k - 1)) / 2
    return texte({
      consigne: `On a montré que la somme de ${mots[k]} entiers qui se suivent, en partant de n, vaut ${k}n + ${t}. Factorise cette expression pour prouver que cette somme est toujours un multiple de ${k}.`,
      attendu: `${k}(n + ${t / k})`,
      verifier: multipleDe((n) => k * n + t, k),
      explication: `${k}n + ${t} = ${k} × n + ${k} × ${t / k} = ${k}(n + ${t / k}). Comme n + ${t / k} est un nombre entier, la somme est ${k} fois un entier : c'est un multiple de ${k}, quel que soit n.`,
      indice: `${t} = ${k} × ${t / k} : le facteur commun est ${k}.`,
    })
  }
  const programmeMultiple = (): Item => {
    const k = choix([2, 3, 5, 7]), b = alea(2, 9)
    return texte({
      consigne: `Programme de calcul : choisir un nombre entier n ; le multiplier par ${k} ; ajouter ${k * b}. Écris le résultat sous la forme d'un produit qui prouve que c'est toujours un multiple de ${k}.`,
      attendu: `${k}(n + ${b})`,
      verifier: multipleDe((n) => k * n + k * b, k),
      explication: `Le résultat est ${k}n + ${k * b} = ${k} × n + ${k} × ${b} = ${k}(n + ${b}). Comme n + ${b} est un entier, le résultat est toujours un multiple de ${k}.`,
      indice: `Écris d'abord le résultat : ${k}n + ${k * b}. Puis cherche le facteur commun.`,
    })
  }
  const quatre = (): Item => texte({
    consigne: 'On a montré que la somme de quatre entiers qui se suivent, en partant de n, vaut 4n + 6. Factorise cette expression pour prouver que cette somme est toujours un nombre pair (un multiple de 2).',
    attendu: '2(2n + 3)',
    verifier: multipleDe((n) => 4 * n + 6, 2),
    explication: '4n + 6 = 2 × 2n + 2 × 3 = 2(2n + 3). Comme 2n + 3 est un entier, la somme est toujours un multiple de 2, donc un nombre pair. (Ce n\'est pas toujours un multiple de 4 : 1 + 2 + 3 + 4 = 10.)',
    indice: 'Un nombre pair s\'écrit 2 × (un entier). Mets 2 en facteur.',
  })
  const direct = (): Item => {
    const k = choix([3, 5]), t = (k * (k - 1)) / 2
    return texte({
      consigne: `n désigne un nombre entier. Écris cette somme sous la forme d'un produit qui prouve que c'est toujours un multiple de ${k}.`,
      calcul: suite(k),
      attendu: `${k}(n + ${t / k})`,
      verifier: multipleDe((n) => k * n + t, k),
      explication: `On réduit : ${suite(k)} = ${k}n + ${t}. Puis on factorise : ${k}n + ${t} = ${k}(n + ${t / k}). La somme est ${k} fois un entier : c'est toujours un multiple de ${k}.`,
      indice: 'Deux étapes : réduis d\'abord la somme, puis factorise le résultat.',
    })
  }
  const constant = (): Item => {
    const a = alea(2, 9), k = alea(2, 4)
    return texte({
      consigne: `Tour de magie : pense à un nombre ; ajoute ${a} ; multiplie le résultat par ${k} ; retire ${foisLe(k, 'nombre de départ')}. On note n le nombre pensé. Développe et réduis l'expression du résultat final.`,
      calcul: `${k}(n + ${a}) − ${k}n`,
      attendu: String(k * a),
      verifier: reduit(() => k * a, pieges([(n) => k * n + a - k * n, 'litteral-distribuer-un'], [(n) => 2 * k * n + k * a, 'litteral-signe'])),
      explication: `${k}(n + ${a}) − ${k}n = ${k}n + ${k * a} − ${k}n = ${k * a}. Les termes en n disparaissent : le tour donne toujours ${k * a}, quel que soit le nombre pensé. C'est ce qui permet au magicien de « deviner ».`,
      indice: 'Développe la parenthèse, puis regroupe les termes en n : que reste-t-il ?',
    })
  }
  const it = niv <= 1 ? choix([programme, () => consecutifs(choix([2, 3])), exemples])()
    : niv === 2 ? choix([() => consecutifs(choix([3, 4, 5])), () => magie(true), conclure, programmeMultiple])()
    : choix([quatre, direct, () => magie(false), constant])()
  return { gen: 'prouver', obj: O(7), ...(it.kind === 'texte' ? { touches: touches('n'), aide: 'une expression avec n' } : {}), ...it }
}

// ───────────────────────── Objectif 8 : le contre-exemple ─────────────────────────

type Avis = 'ok' | 'hyp' | 'concl'
/** Réponse libre : n'importe quel nombre qui remplit la condition de l'affirmation mais pas sa conclusion. */
const contreExempleLibre = (test: (r: number) => Avis) => (rep: string): Verdict => {
  const r = lire(rep)
  if (r === null) return { ok: false, err: 'calcul' }
  const t = test(r)
  return t === 'ok' ? { ok: true } : { ok: false, err: t === 'hyp' ? 'litteral-contre-hypothese' : 'litteral-contre-conclusion' }
}
const entierPositif = (r: number) => Number.isInteger(r) && r > 0

interface Assertion { texte: string; condition: string; conclusion: string; test: (r: number) => Avis; contre: () => number; marche: () => number; hors: () => number; pourquoi: (s: number) => string }
function assertionMultiples(): Assertion {
  const forme = alea(0, 5)
  if (forme <= 3) {
    const k = choix([2, 3, 4, 5, 6, 7])
    return {
      texte: k === 2 ? 'Tout nombre pair est un multiple de 4.' : `Tout multiple de ${k} est un multiple de ${2 * k}.`,
      condition: k === 2 ? 'être pair' : `être un multiple de ${k}`, conclusion: `être un multiple de ${2 * k}`,
      test: (r) => (!entierPositif(r) || r % k !== 0 ? 'hyp' : r % (2 * k) === 0 ? 'concl' : 'ok'),
      contre: () => k * choix([1, 3, 5, 7]), marche: () => 2 * k * alea(1, 4), hors: () => 2 * k * alea(1, 3) + 1,
      pourquoi: (s) => `${s} = ${k} × ${s / k} est ${k === 2 ? 'pair' : `un multiple de ${k}`}, mais ${s} n'est pas dans la table de ${2 * k}`,
    }
  }
  if (forme === 4)
    return {
      texte: 'Tout multiple de 5 se termine par 0.', condition: 'être un multiple de 5', conclusion: 'se terminer par 0',
      test: (r) => (!entierPositif(r) || r % 5 !== 0 ? 'hyp' : r % 10 === 0 ? 'concl' : 'ok'),
      contre: () => 5 * choix([1, 3, 5, 7, 9]), marche: () => 10 * alea(1, 9), hors: () => 10 * alea(1, 6) + choix([2, 3, 4]),
      pourquoi: (s) => `${s} = 5 × ${s / 5} est un multiple de 5, et il se termine par 5, pas par 0`,
    }
  return {
    texte: 'Tout nombre entier qui se termine par 3 est un multiple de 3.', condition: 'se terminer par 3', conclusion: 'être un multiple de 3',
    test: (r) => (!entierPositif(r) || r % 10 !== 3 ? 'hyp' : r % 3 === 0 ? 'concl' : 'ok'),
    contre: () => choix([13, 23, 43, 53, 73, 83]), marche: () => choix([3, 33, 63, 93]), hors: () => choix([12, 15, 21, 36]),
    pourquoi: (s) => `${s} se termine par 3, mais ${s} = 3 × ${Math.floor(s / 3)} + ${s % 3} n'est pas un multiple de 3`,
  }
}

const contreExemple: Generateur = (niv) => {
  if (niv <= 2) {
    const A = assertionMultiples(), s = A.contre()
    if (niv <= 1) {
      const m = A.marche(), h = A.hors()
      return {
        gen: 'contre-exemple', obj: O(8), kind: 'qcm',
        consigne: `« ${A.texte} » Cette affirmation est fausse. Lequel de ces nombres est un contre-exemple ?`,
        choix: melange([s, m, h]).map(String),
        attendu: String(s),
        verifier: qcm(String(s), 'litteral-contre-conclusion', { [String(h)]: 'litteral-contre-hypothese' }),
        explication: `Un contre-exemple doit ${A.condition} sans ${A.conclusion}. C'est le cas de ${s} : ${A.pourquoi(s)}. Le nombre ${m} vérifie les deux propriétés : il va dans le sens de l'affirmation. Le nombre ${h} ne remplit pas la condition de départ : il ne dit rien sur l'affirmation.`,
        indice: `Cherche un nombre qui remplit la condition (${A.condition}) mais pas la conclusion (${A.conclusion}).`,
      }
    }
    return {
      gen: 'contre-exemple', obj: O(8), kind: 'nombre',
      consigne: `« ${A.texte} » Cette affirmation est fausse. Prouve-le en donnant un contre-exemple.`,
      attendu: `par exemple ${s}`, solution: String(s),
      verifier: contreExempleLibre(A.test),
      explication: `Un contre-exemple doit ${A.condition} sans ${A.conclusion}. Par exemple ${s} : ${A.pourquoi(s)}. Un seul contre-exemple suffit à prouver qu'une affirmation générale est fausse.`,
      indice: `Passe en revue les premiers nombres qui remplissent la condition (${A.condition}) : l'un d'eux fait échouer la conclusion.`,
    }
  }
  const libre = (texteA: string, test: (r: number) => Avis, sol: string, e: string, indice: string): Question => ({
    gen: 'contre-exemple', obj: O(8), kind: 'nombre',
    consigne: `« ${texteA} » Cette affirmation est fausse. Prouve-le en donnant un contre-exemple.`,
    attendu: `par exemple ${sol}`, solution: sol,
    verifier: contreExempleLibre(test),
    explication: `${e} Un seul contre-exemple suffit à prouver qu'une affirmation générale est fausse.`,
    indice,
  })
  const m = alea(4, 12), a = alea(2, 6), b = alea(1, 7), k = alea(2, 9)
  return choix<() => Question>([
    () => libre('Le carré d\'un nombre est toujours plus grand que ce nombre.', (r) => (r * r > r + 1e-9 ? 'concl' : 'ok'), '0,5', 'Par exemple 0,5 : son carré est 0,5 × 0,5 = 0,25, qui est plus petit que 0,5. Les nombres 0 et 1 conviennent aussi, car ils sont égaux à leur carré.', 'Pense aux nombres compris entre 0 et 1, ou aux nombres 0 et 1 eux-mêmes.'),
    () => libre('Le double d\'un nombre est toujours plus grand que ce nombre.', (r) => (2 * r > r + 1e-9 ? 'concl' : 'ok'), '0', 'Par exemple 0 : son double est 2 × 0 = 0, qui n\'est pas plus grand que 0. Les nombres négatifs conviennent aussi : le double de −3 est −3 + (−3) = −6, plus petit que −3.', 'Les nombres positifs que tu utilises tous les jours marchent tous. Et zéro ? Et les nombres négatifs ?'),
    () => libre(`Quand on multiplie ${m} par un nombre, le résultat est toujours plus grand que ${m}.`, (r) => (m * r > m + 1e-9 ? 'concl' : 'ok'), '0,5', `Par exemple 0,5 : ${m} × 0,5 = ${fmt(m * 0.5)}, qui est plus petit que ${m}. Multiplier par un nombre plus petit que 1 fait diminuer ; multiplier par 1 ne change rien.`, 'Multiplier n\'agrandit pas toujours. Essaie avec 1, avec 0, avec un nombre plus petit que 1.'),
    () => libre('La moitié d\'un nombre est toujours plus petite que ce nombre.', (r) => (r / 2 < r - 1e-9 ? 'concl' : 'ok'), '0', 'Par exemple 0 : sa moitié est 0, qui n\'est pas plus petite que 0. Les nombres négatifs conviennent aussi : la moitié de −6 est −3, qui est plus grand que −6.', 'Les nombres positifs marchent tous. Et zéro ? Et les nombres négatifs ?'),
    () => {
      const bonne = String(k), tous = 'Aucun : l\'égalité est toujours vraie'
      return {
        gen: 'contre-exemple', obj: O(8), kind: 'qcm',
        consigne: `« Pour tout nombre x, ${a}x + ${b} = ${a + b}x. » Lequel de ces choix est un contre-exemple ?`,
        choix: ['x = 1', `x = ${bonne}`, tous],
        attendu: `x = ${bonne}`,
        verifier: qcm(`x = ${bonne}`, 'litteral-contre-conclusion', { [tous]: 'litteral-termes' }),
        explication: `Pour x = 1 : ${a} × 1 + ${b} = ${a + b} et ${a + b} × 1 = ${a + b}. L'égalité est vraie, ce n'est pas un contre-exemple. Pour x = ${bonne} : ${a} × ${bonne} + ${b} = ${a * Number(bonne) + b}, mais ${a + b} × ${bonne} = ${(a + b) * Number(bonne)}. L'égalité est fausse : ${a}x + ${b} et ${a + b}x ne sont pas égales pour tous les nombres.`,
        indice: 'Teste chaque valeur : calcule le membre de gauche, puis le membre de droite.',
      }
    },
  ])()
}

// ───────────────────────── Objectif 9 : conjecturer avec un tableur ou un programme ─────────────────────────

const tableur = (colonnes: string[], lignes: (number | string)[][]): Figure => ({
  type: 'tableau',
  entetes: ['', ...colonnes.map((_, i) => 'ABCDEF'[i])],
  lignes: [colonnes, ...lignes.map((l) => l.map((c) => (typeof c === 'number' ? nb(c) : c)))].map((l, i) => [String(i + 1), ...l]),
  premiereColonneEnTete: true,
})
const cinqNombres = () => [...melange([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), 10].sort((u, v) => u - v)

interface Regle { f: F; dit: string; calcul: (n: number) => string }
const regleFois = (k: number): Regle => ({ f: (n) => k * n, dit: `Le résultat est toujours ${foisLe(k, 'nombre choisi')}.`, calcul: (n) => `${k} × ${n}` })
const reglePlus = (c: number): Regle => ({ f: (n) => n + c, dit: `Le résultat est toujours le nombre choisi plus ${c}.`, calcul: (n) => `${n} + ${c}` })
const regleCarre: Regle = { f: (n) => n * n, dit: 'Le résultat est toujours le carré du nombre choisi.', calcul: (n) => `${n} × ${n}` }

const conjecturer: Generateur = (niv) => {
  const base = { gen: 'conjecturer', obj: O(9) }
  const quelleConjecture = (): Question => {
    const ns = cinqNombres()
    const k = alea(2, 5), c = alea(2, 9)
    const [vraie, fausses] = choix<[Regle, Regle[]]>([
      [regleFois(k), [reglePlus((k - 1) * ns[1]), regleCarre, regleFois(k === 2 ? 3 : k - 1)]],
      [reglePlus(c), [regleFois(2), regleCarre, reglePlus(c + 1)]],
      [regleCarre, [regleFois(2), reglePlus(ns[1] * ns[1] - ns[1]), regleFois(ns[2])]],
    ])
    const contredit = fausses.map((r) => {
      const n = ns.find((v) => r.f(v) !== vraie.f(v))!
      return `pour ${n}, « ${r.dit.replace('Le résultat est toujours ', '').replace(/\.$/, '')} » donnerait ${r.calcul(n)} = ${r.f(n)}, pas ${vraie.f(n)}`
    })
    return {
      ...base, kind: 'qcm',
      consigne: 'Un programme de calcul a été essayé cinq fois dans un tableur. Quelle conjecture ces essais permettent-ils de formuler ?',
      figure: tableur(['Nombre choisi', 'Résultat'], ns.map((n) => [n, vraie.f(n)])),
      choix: melange([vraie, ...fausses]).map((r) => r.dit),
      attendu: vraie.dit,
      verifier: qcm(vraie.dit, 'litteral-conjecture'),
      explication: `Cette règle marche pour toutes les lignes : ${ns.slice(0, 3).map((n) => `${vraie.calcul(n)} = ${vraie.f(n)}`).join(', ')}… Les autres propositions sont contredites par au moins une ligne. Par exemple, ${contredit[0]}. Ce n'est encore qu'une conjecture : pour la prouver, il faudra un calcul avec une lettre.`,
      indice: 'Vérifie chaque proposition sur toutes les lignes du tableau, pas seulement sur la première.',
    }
  }
  const prevoir = (): Question => {
    const a = alea(2, 5), b = alea(1, 9), N = choix([20, 50, 100])
    const r = choix<{ f: F; dit: string; calc: string }>([
      { f: (n) => a * n, dit: `le résultat vaut toujours ${a} fois le nombre choisi`, calc: `${a} × ${N}` },
      { f: (n) => a * n + b, dit: `le résultat vaut toujours ${a} fois le nombre choisi, plus ${b}`, calc: `${a} × ${N} + ${b}` },
      { f: (n) => n + b + 10, dit: `le résultat vaut toujours le nombre choisi plus ${b + 10}`, calc: `${N} + ${b + 10}` },
      { f: () => a * b, dit: `le résultat vaut toujours ${a * b}, quel que soit le nombre choisi`, calc: '' },
      ...(niv >= 3 ? [{ f: (n: number) => n * n, dit: 'le résultat vaut toujours le carré du nombre choisi', calc: `${N} × ${N}` }, { f: (n: number) => n * n + 1, dit: 'le résultat vaut toujours le carré du nombre choisi, plus 1', calc: `${N} × ${N} + 1` }] : []),
    ])
    return {
      ...base, kind: 'nombre',
      consigne: `Un programme de calcul a été essayé cinq fois dans un tableur. En observant ces essais, quel résultat peut-on conjecturer pour le nombre ${N} ?`,
      figure: tableur(['Nombre choisi', 'Résultat'], [1, 2, 3, 4, 5].map((n) => [n, r.f(n)])),
      attendu: nb(r.f(N)),
      verifier: numerique(r.f(N), (v) => (egal(v, r.f(5) * (N / 5)) || egal(v, r.f(5) + (N - 5)) ? 'litteral-conjecture' : undefined)),
      explication: `Dans chaque ligne, ${r.dit}. Pour ${N}, on conjecture donc ${r.calc ? `${r.calc} = ${nb(r.f(N))}` : `le même résultat : ${nb(r.f(N))}`}.`,
      indice: 'Cherche une règle qui fait passer de la colonne A à la colonne B, et vérifie-la sur chaque ligne.',
    }
  }
  const blocs = (): Question => {
    const a = alea(2, 9), k = alea(2, 4), N = choix([50, 100, 250]), constant = niv >= 3 && pile()
    const f: F = constant ? () => k * a : (n) => k * n
    const essais = melange([1, 2, 3, 4, 5, 6, 10]).slice(0, 3).sort((u, v) => u - v)
    return {
      ...base, kind: 'nombre',
      consigne: `Ce programme a été lancé trois fois : ${essais.map((n) => `avec ${n}, il a dit ${f(n)}`).join(' ; ')}. Fais d'autres essais de tête si tu veux, puis formule une conjecture : que dira-t-il si on choisit ${N} ?`,
      figure: {
        type: 'blocs', blocs: [
          { b: 'evenement', txt: 'quand le drapeau vert est cliqué' },
          { b: 'entree', txt: 'demander « Choisis un nombre » et le ranger dans n' },
          { b: 'variable', txt: `mettre r à n + ${a}` },
          { b: 'variable', txt: `mettre r à r × ${k}` },
          { b: 'variable', txt: constant ? `mettre r à r − ${k} × n` : `mettre r à r − ${k * a}` },
          { b: 'sortie', txt: 'dire r' },
        ],
      },
      attendu: nb(f(N)),
      verifier: numerique(f(N), () => 'litteral-conjecture'),
      explication: constant
        ? `Les trois essais donnent le même résultat, ${k * a}. On conjecture que le programme dit toujours ${k * a}, donc aussi pour ${N}. La preuve : ${k}(n + ${a}) − ${k}n = ${k}n + ${k * a} − ${k}n = ${k * a}.`
        : `Dans les trois essais, le résultat est ${foisLe(k, 'nombre choisi')}. Pour ${N}, on conjecture ${k} × ${N} = ${nb(f(N))}. La preuve : ${k}(n + ${a}) − ${k * a} = ${k}n + ${k * a} − ${k * a} = ${k}n.`,
      indice: 'Compare chaque nombre choisi avec ce que dit le programme : quel lien vois-tu ?',
    }
  }
  const sommes = (): Question => {
    const cas = choix<{ titre: string; f: F; bonne: string; fausses: string[]; tue: string }>([
      { titre: 'Somme de n et de l\'entier suivant', f: (n) => 2 * n + 1, bonne: 'Cette somme est toujours un nombre impair.', fausses: ['Cette somme est toujours un multiple de 3.', 'Cette somme est toujours un nombre pair.', 'Cette somme est toujours un multiple de 5.'], tue: '1 + 2 = 3 est impair et n\'est pas un multiple de 5 ; 2 + 3 = 5 n\'est pas un multiple de 3' },
      { titre: 'Somme de n et des 2 entiers suivants', f: (n) => 3 * n + 3, bonne: 'Cette somme est toujours un multiple de 3.', fausses: ['Cette somme est toujours un nombre pair.', 'Cette somme est toujours un multiple de 6.', 'Cette somme est toujours un nombre impair.'], tue: '1 + 2 + 3 = 6 est pair ; 2 + 3 + 4 = 9 est impair et n\'est pas un multiple de 6' },
      { titre: 'Somme de n et des 3 entiers suivants', f: (n) => 4 * n + 6, bonne: 'Cette somme est toujours un nombre pair.', fausses: ['Cette somme est toujours un multiple de 4.', 'Cette somme est toujours un multiple de 3.', 'Cette somme est toujours un multiple de 5.'], tue: '1 + 2 + 3 + 4 = 10 n\'est un multiple ni de 4 ni de 3 ; 2 + 3 + 4 + 5 = 14 n\'est pas un multiple de 5' },
      { titre: 'Somme de n et des 4 entiers suivants', f: (n) => 5 * n + 10, bonne: 'Cette somme est toujours un multiple de 5.', fausses: ['Cette somme est toujours un nombre impair.', 'Cette somme est toujours un multiple de 10.', 'Cette somme est toujours un multiple de 3.'], tue: '1 + 2 + 3 + 4 + 5 = 15 n\'est pas un multiple de 10 ; 2 + 3 + 4 + 5 + 6 = 20 est pair et n\'est pas un multiple de 3' },
      { titre: 'Produit de n par l\'entier suivant', f: (n) => n * (n + 1), bonne: 'Ce produit est toujours un nombre pair.', fausses: ['Ce produit est toujours un multiple de 3.', 'Ce produit est toujours un multiple de 4.', 'Ce produit est toujours un multiple de 6.'], tue: '1 × 2 = 2 n\'est un multiple ni de 3, ni de 4, ni de 6' },
    ])
    const ns = [1, 2, 3, 4, alea(5, 9), alea(10, 30)]
    return {
      ...base, kind: 'qcm',
      consigne: 'Un tableur a calculé ces résultats pour plusieurs entiers n. Quelle conjecture ces essais permettent-ils de formuler ?',
      figure: tableur(['n', cas.titre], ns.map((n) => [n, cas.f(n)])),
      choix: melange([cas.bonne, ...cas.fausses]),
      attendu: cas.bonne,
      verifier: qcm(cas.bonne, 'litteral-conjecture'),
      explication: `Tous les résultats du tableau vont dans ce sens (${ns.map((n) => nb(cas.f(n))).join(', ')}). Les autres propositions sont contredites dès les premières lignes : ${cas.tue}. Le tableur aide à trouver la conjecture ; pour la démontrer, il faudra le calcul littéral.`,
      indice: 'Une seule ligne qui contredit une proposition suffit à l\'éliminer.',
    }
  }
  const formuleTableur = (): Question => {
    const k = alea(2, 3), c = alea(2, 9)
    const bonne = `=${k}*A2+${c}`
    return {
      ...base, kind: 'qcm',
      consigne: `Pour tester un programme de calcul sur beaucoup de nombres, on utilise un tableur. La cellule A2 contient le nombre choisi. Quelle formule faut-il écrire dans la cellule B2 pour calculer ${fois(k)} de ce nombre, augmenté de ${c} ?`,
      choix: melange([bonne, `=${k}*(A2+${c})`, `=${k}A2+${c}`, `=A2+${k}+${c}`]),
      attendu: bonne,
      verifier: qcm(bonne, 'litteral-tableur', { [`=${k}*(A2+${c})`]: 'litteral-priorite', [`=A2+${k}+${c}`]: 'litteral-fois-plus' }),
      explication: `Dans un tableur, une formule commence par le signe =, la cellule A2 joue le rôle de la lettre, et la multiplication s'écrit toujours avec * (elle n'est jamais sous-entendue). ${fois(k).replace(/^l/, 'L')} de A2, augmenté de ${c} : ${bonne}. En recopiant la formule vers le bas, on teste des dizaines de nombres d'un coup.`,
      indice: 'Écris d\'abord l\'expression avec la lettre n, puis remplace n par A2 et × par *.',
    }
  }
  return (niv <= 1 ? quelleConjecture : niv === 2 ? choix([prevoir, blocs, quelleConjecture]) : choix([sommes, formuleTableur, blocs, prevoir]))()
}

// ───────────────────────── Objectifs 10, 11 et 12 : inconnue, équation, résolution ─────────────────────────

interface Situation {
  /** « mul » : kx = c ; « add » : x + k = c. */
  type: 'mul' | 'add'
  k: number; c: number; x: number
  enonce: string; question: string
  /** Ce que désigne x, et deux autres grandeurs de l'énoncé (pour « que désigne x ? »). */
  inconnue: string; autres: [string, string]
  unite: string
  phrase: (x: string) => string
  figure?: Figure
}

function figureBalance(boites: number, masse: number | null, droite: number): Figure {
  const els: ElementGeo[] = [
    { t: 'polygone', pts: [[5.4, 0], [6.6, 0], [6, 1]], couleur: 'gris', rempli: true },
    { t: 'segment', a: [0.4, 1], b: [11.6, 1], epais: true },
  ]
  let x = 0.7
  for (let i = 0; i < boites; i++) {
    els.push({ t: 'polygone', pts: [[x, 1], [x + 0.9, 1], [x + 0.9, 1.9], [x, 1.9]], couleur: 'cyan', rempli: true }, { t: 'texte', p: [x + 0.45, 1.42], txt: 'x' })
    x = arrondi(x + 1.05, 2)
  }
  const poids = (x0: number, m: number) => els.push({ t: 'polygone', pts: [[x0, 1], [x0 + 1.9, 1], [x0 + 1.7, 1.9], [x0 + 0.2, 1.9]], couleur: 'orange', rempli: true }, { t: 'texte', p: [x0 + 0.95, 1.42], txt: `${fmt(m)} kg` })
  if (masse !== null) poids(x + 0.1, masse)
  poids(8, droite)
  return { type: 'geo', vue: [0, -0.3, 12, 2.5], elements: els, hauteur: 200 }
}

function situation(niv: number, type: 'mul' | 'add' = pile() ? 'mul' : 'add'): Situation {
  const demi = () => alea(1, 9) + 0.5, quart = () => alea(1, 6) + choix([0.25, 0.75])
  const pair = () => choix([2, 4, 6, 8])
  if (type === 'mul') {
    return choix<() => Situation>([
      () => {
        const k = niv <= 1 ? alea(2, 9) : niv === 2 ? pair() : choix([4, 8]), x = niv <= 1 ? alea(2, 9) : niv === 2 ? alea(1, 6) + 0.5 : alea(1, 5) + choix([0.25, 0.75])
        return { type, k, x, c: k * x, enonce: `${k} cahiers identiques coûtent ${fmt(k * x)} €.`, question: 'Quel est le prix d\'un cahier ?', inconnue: 'le prix d\'un cahier, en euros', autres: ['le nombre de cahiers', 'le prix de tous les cahiers, en euros'], unite: '€', phrase: (v) => `Un cahier coûte ${v} €.` }
      },
      () => {
        const x = niv <= 1 ? alea(2, 15) : niv === 2 ? alea(2, 15) + 0.5 : quart() + 2
        return { type, k: 4, x, c: 4 * x, enonce: `Un carré a pour périmètre ${fmt(4 * x)} cm.`, question: 'Quelle est la longueur de son côté ?', inconnue: 'la longueur du côté du carré, en centimètres', autres: ['le périmètre du carré, en centimètres', 'le nombre de côtés du carré'], unite: 'cm', phrase: (v) => `Le côté du carré mesure ${v} cm.` }
      },
      () => {
        const k = niv <= 1 ? alea(2, 9) : alea(3, 9), x = niv <= 1 ? alea(2, 12) * 10 : niv === 2 ? alea(3, 19) * 50 : alea(105, 195)
        return { type, k, x, c: k * x, enonce: `Dans un jeu vidéo, chaque niveau terminé rapporte le même nombre de points. Après ${k} niveaux, tu as ${nb(k * x)} points.`, question: 'Combien de points rapporte un niveau ?', inconnue: 'le nombre de points rapportés par un niveau', autres: ['le nombre de niveaux terminés', 'le nombre total de points'], unite: 'points', phrase: (v) => `Un niveau rapporte ${v} points.` }
      },
      () => {
        const k = niv <= 1 ? alea(2, 6) : niv === 2 ? choix([2, 4, 6]) : choix([3, 5, 6]), x = niv <= 1 ? alea(3, 6) : niv === 2 ? choix([3.5, 4.5, 5.5]) : choix([3.6, 4.2, 4.6, 4.8, 5.4])
        return { type, k, x, c: arrondi(k * x), enonce: `Une randonneuse marche à allure régulière. En ${k} heures, elle parcourt ${fmt(k * x)} km.`, question: 'Quelle distance parcourt-elle en une heure ?', inconnue: 'la distance parcourue en une heure, en kilomètres', autres: ['le nombre d\'heures de marche', 'la distance totale, en kilomètres'], unite: 'km', phrase: (v) => `Elle parcourt ${v} km en une heure.` }
      },
      () => {
        const k = niv <= 1 ? alea(2, 9) : alea(6, 12), x = niv <= 1 ? alea(3, 12) : alea(12, 30)
        return { type, k, x, c: k * x, enonce: `Un forgeron japonais fabrique le même nombre de sabres chaque mois. En ${k} mois, il en a fabriqué ${k * x}.`, question: 'Combien de sabres fabrique-t-il par mois ?', inconnue: 'le nombre de sabres fabriqués en un mois', autres: ['le nombre de mois de travail', 'le nombre total de sabres'], unite: 'sabres', phrase: (v) => `Il fabrique ${v} sabres par mois.` }
      },
      () => {
        const k = alea(2, 4), x = niv <= 1 ? alea(2, 9) : niv === 2 ? (k % 2 === 0 ? demi() : alea(11, 25)) : (k === 4 ? quart() : demi())
        return { type, k, x, c: arrondi(k * x), enonce: 'La balance est en équilibre. Toutes les boîtes ont la même masse.', question: 'Combien pèse une boîte ?', inconnue: 'la masse d\'une boîte, en kilogrammes', autres: ['le nombre de boîtes', 'la masse posée sur le plateau de droite, en kilogrammes'], unite: 'kg', phrase: (v) => `Une boîte pèse ${v} kg.`, figure: figureBalance(k, null, arrondi(k * x)) }
      },
    ])()
  }
  return choix<() => Situation>([
    () => {
      const k = niv <= 1 ? alea(3, 20) : alea(25, 90), x = niv <= 1 ? alea(5, 40) : alea(110, 480)
      return { type, k, x, c: k + x, enonce: `Tom collectionne les cartes. Léa lui en donne ${k}. Il en a maintenant ${k + x}.`, question: 'Combien de cartes Tom avait-il au départ ?', inconnue: 'le nombre de cartes de Tom au départ', autres: ['le nombre de cartes données par Léa', 'le nombre de cartes de Tom à la fin'], unite: 'cartes', phrase: (v) => `Tom avait ${v} cartes au départ.` }
    },
    () => {
      const k = niv <= 1 ? alea(20, 30) : alea(200, 300) / 10, x = niv <= 1 ? alea(60, 85) : niv === 2 ? alea(600, 850) / 10 : alea(6000, 8500) / 100
      return { type, k, x, c: arrondi(k + x), enonce: `Avec son armure de ${fmt(k)} kg, un chevalier pèse ${fmt(k + x)} kg sur la balance.`, question: 'Combien pèse le chevalier sans son armure ?', inconnue: 'la masse du chevalier sans son armure, en kilogrammes', autres: ['la masse de l\'armure, en kilogrammes', 'la masse du chevalier avec son armure, en kilogrammes'], unite: 'kg', phrase: (v) => `Sans son armure, le chevalier pèse ${v} kg.` }
    },
    () => {
      const k = niv <= 1 ? alea(3, 12) : niv === 2 ? alea(15, 95) / 10 : alea(4, 14), x = niv <= 1 ? alea(2, 15) : niv === 2 ? alea(20, 150) / 10 : -alea(2, 12)
      return { type, k, x, c: arrondi(k + x), enonce: `Depuis ce matin, la température a monté de ${fmt(k)} degrés. Il fait maintenant ${fmt(k + x)} °C.`, question: 'Quelle température faisait-il ce matin ?', inconnue: 'la température de ce matin, en degrés Celsius', autres: ['la hausse de température, en degrés', 'la température de maintenant, en degrés Celsius'], unite: '°C', phrase: (v) => `Ce matin, il faisait ${v} °C.` }
    },
    () => {
      const k = niv <= 1 ? alea(5, 40) : alea(50, 400) / 10, x = niv <= 1 ? alea(10, 60) : niv === 2 ? alea(100, 600) / 10 : alea(1000, 6000) / 100
      return { type, k, x, c: arrondi(k + x), enonce: `On ajoute ${fmt(k)} L de carburant dans le réservoir d'une navette. Il contient alors ${fmt(k + x)} L.`, question: 'Combien de litres contenait-il avant ?', inconnue: 'le volume de carburant avant le plein, en litres', autres: ['le volume de carburant ajouté, en litres', 'le volume de carburant après le plein, en litres'], unite: 'L', phrase: (v) => `Le réservoir contenait ${v} L.` }
    },
    () => {
      const k = niv <= 1 ? alea(5, 20) : alea(50, 200) / 10, x = niv <= 1 ? alea(5, 25) : alea(50, 250) / 10
      return { type, k, x, c: arrondi(k + x), enonce: `Des Vikings ont ramé le matin, puis encore ${fmt(k)} km l'après-midi. En tout, ils ont parcouru ${fmt(k + x)} km dans la journée.`, question: 'Quelle distance ont-ils parcourue le matin ?', inconnue: 'la distance parcourue le matin, en kilomètres', autres: ['la distance parcourue l\'après-midi, en kilomètres', 'la distance parcourue dans la journée, en kilomètres'], unite: 'km', phrase: (v) => `Le matin, ils ont parcouru ${v} km.` }
    },
    () => {
      const k = niv <= 1 ? alea(2, 9) : alea(15, 95) / 10, x = niv <= 1 ? alea(2, 9) : niv === 2 ? demi() : alea(11, 95) / 10
      return { type, k, x, c: arrondi(k + x), enonce: 'La balance est en équilibre.', question: 'Combien pèse la boîte ?', inconnue: 'la masse de la boîte, en kilogrammes', autres: ['la masse posée à côté de la boîte, en kilogrammes', 'la masse posée sur le plateau de droite, en kilogrammes'], unite: 'kg', phrase: (v) => `La boîte pèse ${v} kg.`, figure: figureBalance(1, k, arrondi(k + x)) }
    },
  ])()
}
/** Comme fmt, avec une espace entre les milliers (les scores des jeux dépassent 1 000). */
const ecr = (v: number) => (Math.abs(v) >= 1000 ? nb(v) : fmt(v))
const ecrireEquation = (s: Situation) => (s.type === 'mul' ? `${ecr(s.k)}x = ${ecr(s.c)}` : `x + ${ecr(s.k)} = ${ecr(s.c)}`)
const resolution = (s: Situation) => (s.type === 'mul' ? `x = ${ecr(s.c)} ÷ ${ecr(s.k)} = ${ecr(s.x)}` : `x = ${ecr(s.c)} − ${ecr(s.k)} = ${ecr(s.x)}`)

const inconnue: Generateur = (niv) => {
  const base = { gen: 'inconnue', obj: O(10) }
  const devinette = (): Question => {
    const mul = pile(), k = alea(2, 9), x = alea(2, 12), c = mul ? k * x : k + x
    return {
      ...base, kind: 'nombre',
      consigne: mul ? `Je pense à un nombre. Je le multiplie par ${k} et j'obtiens ${c}. Quel est ce nombre ?` : `Je pense à un nombre. Je lui ajoute ${k} et j'obtiens ${c}. Quel est ce nombre ?`,
      attendu: String(x),
      verifier: numerique(x, (r) => (egal(r, mul ? c * k : c + k) ? 'litteral-operation-inverse' : undefined)),
      explication: mul
        ? `Appelons x le nombre cherché : x est une inconnue. La phrase se traduit par ${k}x = ${c}. Le nombre qui, multiplié par ${k}, donne ${c} est ${c} ÷ ${k} = ${x}.`
        : `Appelons x le nombre cherché : x est une inconnue. La phrase se traduit par x + ${k} = ${c}. Le nombre qui, augmenté de ${k}, donne ${c} est ${c} − ${k} = ${x}.`,
      indice: mul ? `Quelle opération à trou peux-tu écrire ? … × ${k} = ${c}.` : `Quelle opération à trou peux-tu écrire ? … + ${k} = ${c}.`,
    }
  }
  const queDesigne = (): Question => {
    const s = situation(1)
    const maj = (t: string) => t[0].toUpperCase() + t.slice(1)
    return {
      ...base, kind: 'qcm',
      consigne: `« ${s.enonce} ${s.question} » Pour résoudre ce problème, on écrit l'équation ${ecrireEquation(s)}. Que désigne la lettre x ?`,
      ...(s.figure ? { figure: s.figure } : {}),
      choix: melange([s.inconnue, ...s.autres]).map(maj),
      attendu: maj(s.inconnue),
      verifier: qcm(maj(s.inconnue), 'litteral-inconnue'),
      explication: `La lettre x désigne le nombre que l'on cherche : c'est l'inconnue. Ici, la question est « ${s.question} », donc x désigne ${s.inconnue}. Les autres grandeurs sont connues : elles sont données dans l'énoncé.`,
      indice: 'Relis la question posée : l\'inconnue, c\'est ce que l\'on cherche.',
    }
  }
  const variableOuInconnue = (): Question => {
    const a = alea(2, 9), b = alea(2, 9), c = alea(12, 40), k = alea(2, 6)
    const bonne = pile() ? `Dans ${a}x = ${c}, on cherche le nombre x.` : `Dans x + ${b} = ${c}, on cherche le nombre x.`
    const variables = melange(['Le périmètre d\'un carré de côté x est 4x.', 'Le double d\'un nombre x s\'écrit 2x.', `Pour tout nombre x, ${k}(x + 1) = ${k}x + ${k}.`, 'L\'aire d\'un carré de côté x est x².', 'Le successeur d\'un entier x est x + 1.']).slice(0, 2)
    return {
      ...base, kind: 'qcm',
      consigne: 'Dans quelle phrase la lettre x est-elle une inconnue, c\'est-à-dire un nombre précis que l\'on cherche ?',
      choix: melange([bonne, ...variables]),
      attendu: bonne,
      verifier: qcm(bonne, 'litteral-inconnue'),
      explication: 'Dans une équation, x désigne un nombre précis qu\'il faut trouver : c\'est une inconnue. Dans les deux autres phrases, x peut prendre n\'importe quelle valeur et la phrase reste vraie : c\'est une variable.',
      indice: 'Dans une formule, la lettre peut valoir n\'importe quel nombre. Dans une équation, on cherche sa valeur.',
    }
  }
  const combien = (): Question => {
    const a = alea(2, 9), b = alea(2, 9), x = alea(2, 9)
    const cas = choix<{ eq: string; bonne: string; e: string }>([
      { eq: `x + ${b} = ${x + b}`, bonne: 'Pour un seul nombre', e: `Seul x = ${x + b} − ${b} = ${x} convient. C'est une équation, et x est son inconnue : un nombre précis que l'on cherche.` },
      { eq: `${a}x = ${a * x}`, bonne: 'Pour un seul nombre', e: `Seul x = ${a * x} ÷ ${a} = ${x} convient. C'est une équation, et x est son inconnue : un nombre précis que l'on cherche.` },
      { eq: `${a}(x + ${b}) = ${a}x + ${a * b}`, bonne: 'Pour tous les nombres', e: `En développant, ${a}(x + ${b}) = ${a}x + ${a * b} : les deux membres sont toujours égaux. Ici x n'est pas une inconnue mais une variable : il peut prendre n'importe quelle valeur.` },
      { eq: `${a}x + ${b}x = ${a + b}x`, bonne: 'Pour tous les nombres', e: `En réduisant, ${a}x + ${b}x = ${a + b}x : les deux membres sont toujours égaux. Ici x n'est pas une inconnue mais une variable : il peut prendre n'importe quelle valeur.` },
      { eq: `x + ${b} = x`, bonne: 'Pour aucun nombre', e: `Ajouter ${b} à un nombre le change toujours : x + ${b} n'est jamais égal à x. Cette égalité n'est vraie pour aucun nombre.` },
    ])
    return {
      ...base, kind: 'qcm',
      consigne: 'Pour combien de nombres x cette égalité est-elle vraie ?',
      calcul: cas.eq,
      choix: ['Pour un seul nombre', 'Pour tous les nombres', 'Pour aucun nombre'],
      attendu: cas.bonne,
      verifier: qcm(cas.bonne, 'litteral-inconnue'),
      explication: cas.e,
      indice: 'Teste deux ou trois valeurs de x, puis demande-toi si tu peux transformer un membre pour obtenir l\'autre.',
    }
  }
  return (niv <= 1 ? choix([devinette, queDesigne]) : niv === 2 ? choix([queDesigne, variableOuInconnue]) : choix([variableOuInconnue, combien]))()
}

/** Vérifie une équation tapée par l'élève : elle doit traduire l'énoncé (kx = c ou x + k = c), dans un sens ou dans l'autre. */
function equation(s: { type: 'mul' | 'add'; k: number; c: number }) {
  const cible: F = s.type === 'mul' ? (x) => s.k * x - s.c : (x) => x + s.k - s.c
  const autre: F = s.type === 'mul' ? (x) => x + s.k - s.c : (x) => s.k * x - s.c
  const pareil = (f: F, t: F) => memes(f, t) || memes(f, (x) => -t(x))
  return (rep: string): Verdict => {
    const cotes = rep.split('=')
    if (cotes.length !== 2) return { ok: false, err: 'litteral-equation-forme' }
    const g = analyser(cotes[0]), d = analyser(cotes[1])
    if (!g || !d) return { ok: false, err: 'litteral-equation-forme' }
    const diff: F = (x) => g.f(x) - d.f(x)
    const seul = g.nature === 'variable' || d.nature === 'variable'
    if (pareil(diff, cible)) return seul ? { ok: false, err: 'litteral-equation-resolue' } : { ok: true }
    if (seul && pareil(diff, (x) => x - (s.type === 'mul' ? s.c / s.k : s.c - s.k))) return { ok: false, err: 'litteral-equation-resolue' }
    if (pareil(diff, autre)) return { ok: false, err: 'litteral-equation-type' }
    return { ok: false, err: 'modele' }
  }
}

const equationEcrire: Generateur = (niv) => {
  const s = situation(niv)
  const bonne = ecrireEquation(s)
  const pourquoi = s.type === 'mul'
    ? `${s.figure ? `Il y a ${s.k} boîtes de x kg à gauche` : `On a ${s.k} fois la même quantité x`}, soit ${s.k} × x, et cela fait ${ecr(s.c)} : ${bonne}.`
    : `À la quantité cherchée x, on ajoute ${ecr(s.k)}, et on obtient ${ecr(s.c)} : ${bonne}.`
  const commun = {
    gen: 'equation-ecrire', obj: O(11),
    ...(s.figure ? { figure: s.figure } : {}),
    attendu: bonne,
    explication: `On note x ${s.inconnue}. ${pourquoi} C'est une équation du type ${s.type === 'mul' ? 'ax = c' : 'x + b = c'}.`,
  }
  if (niv <= 1) {
    const fausses: [string, string][] = s.type === 'mul'
      ? [[`x + ${s.k} = ${s.c}`, 'litteral-equation-type'], [`${s.c}x = ${s.k}`, 'modele'], [`x = ${s.k} × ${s.c}`, 'modele']]
      : [[`${s.k}x = ${s.c}`, 'litteral-equation-type'], [`x + ${s.c} = ${s.k}`, 'modele'], [`x = ${s.k} + ${s.c}`, 'modele']]
    return {
      ...commun, kind: 'qcm',
      consigne: `${s.enonce} ${s.question} On note x ${s.inconnue}. Quelle équation traduit cette situation ?`,
      choix: melange([bonne, ...fausses.map(([t]) => t)]),
      verifier: qcm(bonne, 'modele', Object.fromEntries(fausses)),
      indice: 'Raconte la situation avec x : « x, répété plusieurs fois », ou « x, plus quelque chose » ?',
    }
  }
  return {
    ...commun, kind: 'texte',
    consigne: `${s.enonce} ${s.question} On note x ${s.inconnue}. Écris l'équation qui traduit cette situation (on ne demande pas de la résoudre).`,
    touches: ['x', '=', '+', '−', '×', '÷'], aide: 'une égalité avec x',
    verifier: equation(s),
    indice: 'Une équation a deux membres séparés par le signe =. D\'un côté, ce que l\'on calcule avec x ; de l\'autre, le résultat connu.',
  }
}

const resoudre: Generateur = (niv) => {
  type Item = { eq: string; x: number; e: string; p: (r: number) => string | undefined }
  const add = (b: number, x: number, inverse = false): Item => {
    const c = arrondi(x + b)
    return {
      eq: inverse ? `${fmt(b)} + x = ${fmt(c)}` : `x + ${fmt(b)} = ${fmt(c)}`, x,
      e: `${inverse ? `${fmt(b)} + x, c'est aussi x + ${fmt(b)}. ` : ''}Pour retrouver x, on fait l'opération inverse de « ajouter ${fmt(b)} » : x = ${fmt(c)} − ${fmt(b)} = ${fmt(x)}. Vérification : ${x < 0 ? `(${fmt(x)})` : fmt(x)} + ${fmt(b)} = ${fmt(c)}.`,
      p: (r) => (egal(r, arrondi(c + b)) ? 'litteral-operation-inverse' : undefined),
    }
  }
  const mul = (a: number, x: number, inverse = false): Item => {
    const c = arrondi(a * x)
    return {
      eq: inverse ? `x × ${fmt(a)} = ${fmt(c)}` : `${fmt(a)}x = ${fmt(c)}`, x,
      e: `${inverse ? '' : `${fmt(a)}x veut dire ${fmt(a)} × x. `}Pour retrouver x, on fait l'opération inverse de « multiplier par ${fmt(a)} » : x = ${fmt(c)} ÷ ${fmt(a)} = ${fmt(x)}. Vérification : ${fmt(a)} × ${fmt(x)} = ${fmt(c)}.`,
      p: (r) => (egal(r, arrondi(c * a)) || egal(r, arrondi(c - a)) ? 'litteral-operation-inverse' : undefined),
    }
  }
  if (niv >= 3 && alea(1, 3) === 1) {
    // Le quotient n'est pas un nombre décimal : la solution est une fraction.
    let a: number, c: number
    do { a = choix([3, 6, 7, 9, 11]); c = alea(2, 20) } while (pgcd(a, c) !== 1)
    return {
      gen: 'resoudre', obj: O(12), kind: 'fraction',
      consigne: 'Résous cette équation. Donne la valeur exacte de x sous la forme d\'une fraction.',
      calcul: `${a}x = ${c}`,
      attendu: `x = ${frac(c, a)}`, solution: `${c}/${a}`,
      verifier: fraction(c, a, { err: 'litteral-operation-inverse', piege: ([n, d]) => (n * c === d * a ? 'litteral-quotient' : undefined) }),
      explication: `x est le nombre qui, multiplié par ${a}, donne ${c} : c'est le quotient de ${c} par ${a}, soit x = ${frac(c, a)}. La division ${c} ÷ ${a} ne tombe pas juste : on garde la fraction, qui est la valeur exacte.`,
      indice: `Le nombre qui, multiplié par ${a}, donne ${c} s'écrit comme un quotient.`,
    }
  }
  let it: Item
  if (niv <= 1) it = pile() ? add(alea(2, 15), alea(2, 20), pile()) : mul(alea(2, 9), alea(2, 12))
  else if (niv === 2) {
    it = choix<() => Item>([
      () => add(alea(11, 95) / 10, alea(11, 95) / 10, pile()),
      () => mul(choix([2, 4, 6, 8]), alea(1, 12) + 0.5, pile()),
      () => mul(5, alea(1, 9) + choix([0.2, 0.4, 0.6, 0.8])),
      () => mul(alea(6, 12), alea(11, 25)),
    ])()
  } else {
    it = choix<() => Item>([
      () => { const b = alea(5, 20); return add(b, -alea(1, 15)) },
      () => add(alea(101, 995) / 100, alea(101, 995) / 100),
      () => mul(choix([0.5, 1.5, 2.5]), alea(2, 10)),
      () => mul(choix([4, 8]), alea(1, 9) + choix([0.25, 0.75])),
    ])()
  }
  return {
    gen: 'resoudre', obj: O(12), kind: 'nombre',
    consigne: 'Résous cette équation : quelle est la valeur de x ?',
    calcul: it.eq,
    attendu: `x = ${fmt(it.x)}`, solution: String(it.x),
    verifier: numerique(it.x, it.p),
    explication: it.e,
    indice: 'Quelle opération a-t-on faite sur x ? Fais l\'opération inverse sur le nombre de droite, puis vérifie.',
  }
}

const problemeEquation: Generateur = (niv) => {
  const s = situation(niv)
  const x = ecr(s.x)
  return {
    gen: 'probleme-equation', obj: O(12), kind: 'nombre',
    consigne: `${s.enonce} ${s.question}`,
    ...(s.figure ? { figure: s.figure } : {}),
    unite: s.unite,
    attendu: `${x} ${s.unite}`,
    verifier: numerique(s.x, (r) => (egal(r, arrondi(s.type === 'mul' ? s.c * s.k : s.c + s.k)) || (s.type === 'mul' && egal(r, arrondi(s.c - s.k))) ? 'litteral-operation-inverse' : undefined)),
    explication: `On note x ${s.inconnue}. L'énoncé se traduit par l'équation ${ecrireEquation(s)}. Donc ${resolution(s)}. ${s.phrase(x)}`,
    indice: 'Choisis l\'inconnue x, écris l\'équation, puis retrouve x avec l\'opération inverse.',
  }
}

// ───────────────────────── Automatisme a2 : le nombre quotient ─────────────────────────

const autoQuotient: Generateur = () => {
  let a: number, c: number
  do { a = alea(2, 9); c = alea(1, 20) } while (c % a === 0)
  const def = `Le quotient de ${c} par ${a}, noté ${frac(c, a)}, est le nombre qui, multiplié par ${a}, donne ${c}.`
  const base = { gen: 'auto-quotient', obj: O('a2') }
  const versFraction = (consigne: string, calcul?: string): Question => ({
    ...base, kind: 'fraction', consigne, ...(calcul ? { calcul } : {}),
    attendu: frac(c, a), solution: `${c}/${a}`,
    verifier: fraction(c, a, { err: 'litteral-quotient', piege: ([n, d]) => (n * c === d * a ? 'litteral-quotient' : undefined) }),
    explication: `${def} On a donc ${a} × ${frac(c, a)} = ${c}.`,
  })
  return choix<() => Question>([
    () => versFraction(`Par quel nombre faut-il multiplier ${a} pour obtenir ${c} ? Réponds par une fraction.`),
    () => versFraction('Complète cette égalité avec une fraction.', `${a} × … = ${c}`),
    () => ({ ...base, kind: 'nombre', consigne: 'Calcule de tête.', calcul: `${frac(c, a)} × ${a}`, attendu: String(c), verifier: numerique(c), explication: `${def} Donc ${frac(c, a)} × ${a} = ${c}, sans aucun calcul.` }),
    () => ({ ...base, kind: 'nombre', consigne: 'Quel nombre faut-il écrire à la place des pointillés ?', calcul: `${frac(c, a)} × … = ${c}`, attendu: String(a), verifier: numerique(a), explication: `${def} Le nombre cherché est donc ${a}.` }),
  ])()
}

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  'formule-mots': formuleMots, 'formule-geo': formuleGeo, 'formule-motif': formuleMotif,
  substituer, tester, nature, structure, developper, factoriser, reduire, 'reduire-qcm': reduireQcm,
  prouver, 'contre-exemple': contreExemple, conjecturer, inconnue, 'equation-ecrire': equationEcrire,
  resoudre, 'probleme-equation': problemeEquation, 'auto-motif': autoMotif, 'auto-quotient': autoQuotient,
}

/** Pour chaque objectif, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['formule-mots', 'formule-geo', 'formule-motif'],
  [O(2)]: ['substituer'],
  [O(3)]: ['tester'],
  [O(4)]: ['nature', 'structure'],
  [O(5)]: ['developper', 'factoriser'],
  [O(6)]: ['reduire', 'reduire-qcm'],
  [O(7)]: ['prouver'],
  [O(8)]: ['contre-exemple'],
  [O(9)]: ['conjecturer'],
  [O(10)]: ['inconnue'],
  [O(11)]: ['equation-ecrire'],
  [O(12)]: ['resoudre', 'probleme-equation'],
  [O('a1')]: ['auto-motif'],
  [O('a2')]: ['auto-quotient'],
}

export const AUTOMATISMES = [O('a1'), O('a2')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les dix questions du test de départ : une par grande idée du chapitre. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O(1), 1, 'formule-mots'), questionPour(O(1), 2, 'formule-motif'), questionPour(O(2), 1), questionPour(O(3), 1),
    questionPour(O(4), 1, 'nature'), questionPour(O(5), 1, 'developper'), questionPour(O(6), 1, 'reduire'), questionPour(O(8), 1),
    questionPour(O(11), 1), questionPour(O(12), 1, 'resoudre'),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'Écrire une formule avec une lettre',
  [O(2)]: 'Remplacer la lettre par un nombre',
  [O(3)]: 'Tester si une égalité est vraie',
  [O(4)]: 'Somme ou produit ?',
  [O(5)]: 'Développer et factoriser',
  [O(6)]: 'Réduire une expression',
  [O(7)]: 'Prouver avec une lettre',
  [O(8)]: 'Trouver un contre-exemple',
  [O(9)]: 'Conjecturer avec un tableur',
  [O(10)]: 'La lettre, nombre que l\'on cherche',
  [O(11)]: 'Traduire un problème par une équation',
  [O(12)]: 'Résoudre une équation',
  [O('a1')]: 'Suites de motifs',
  [O('a2')]: 'Le nombre quotient',
}
