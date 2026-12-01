// Chapitre « Puissances » : les questions, fabriquées au hasard, et le diagnostic de chaque erreur.
// En 5e, on ne rencontre que le carré et le cube : exposants 2 et 3, rien d'autre.
// Chaque générateur est rattaché à un objectif officiel du programme (puissances.1 à .6) ou à un automatisme (.a1, .a2).

import type { ElementGeo, Figure, Generateur, Question, Verdict } from '../../../moteur/types'
import { alea, choix, egal, lire, melange, nb, pile } from '../../../moteur/nombres'
import { multi, numerique, qcm } from '../../../moteur/verif'
import { tirer } from '../../outils'

const O = (n: number | string) => `puissances.${n}`

/** Les erreurs que le logiciel sait reconnaître dans ce chapitre, et le conseil qui va avec. */
export const ERREURS: Record<string, { titre: string; conseil: string }> = {
  'puissances-fois-exposant': {
    titre: 'Tu as multiplié le nombre par son exposant',
    conseil: 'L\'exposant compte les facteurs : 5² = 5 × 5 et 2³ = 2 × 2 × 2. Écris le produit en entier avant de calculer.',
  },
  'puissances-carre-cube': {
    titre: 'Tu as confondu le carré et le cube',
    conseil: 'Regarde bien l\'exposant : avec ², le nombre est écrit deux fois dans le produit (carré) ; avec ³, trois fois (cube).',
  },
  'puissances-role': {
    titre: 'Tu as échangé le nombre et son exposant',
    conseil: 'Dans 4³, c\'est 4 que l\'on multiplie par lui-même ; le petit 3 dit seulement combien de fois on l\'écrit : 4 × 4 × 4.',
  },
  'puissances-zero-un': {
    titre: 'Le cas de 0 et de 1',
    conseil: 'Écris le produit, même quand il paraît trop simple : 0² = 0 × 0 = 0 et 1³ = 1 × 1 × 1 = 1.',
  },
  'puissances-notation': {
    titre: 'L\'écriture avec une puissance est à revoir',
    conseil: 'Une puissance s\'écrit avec le nombre, puis un petit 2 ou un petit 3 en haut à droite : 7 × 7 = 7² et 7 × 7 × 7 = 7³.',
  },
  'puissances-perimetre': {
    titre: 'Tu as compté le tour au lieu de l\'intérieur',
    conseil: 'Le tour d\'un carré, c\'est 4 × côté. Son aire, c\'est côté × côté : on compte tous les carreaux, pas seulement ceux du bord.',
  },
  'puissances-caches': {
    titre: 'Tu as oublié les petits cubes cachés',
    conseil: 'Compte étage par étage : chaque étage est un carré complet de petits cubes, même ceux que l\'on ne voit pas.',
  },
  'puissances-liste': {
    titre: 'La liste des carrés n\'est pas encore sûre',
    conseil: 'Récite-la dans l\'ordre : 0, 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144. Un carré, c\'est un nombre multiplié par lui-même.',
  },
  'puissances-division': {
    titre: 'Tu as divisé par l\'exposant',
    conseil: 'Chercher le nombre dont le carré est 36, ce n\'est pas diviser 36 par 2 : c\'est chercher le nombre qui, multiplié par lui-même, donne 36.',
  },
  'puissances-volume': {
    titre: 'Un volume se remplit dans trois directions',
    conseil: 'Dans 1 m, il y a 10 dm. Mais un cube de 1 m d\'arête contient 10 × 10 × 10 = 1 000 cubes de 1 dm d\'arête : pense au cube de 10.',
  },
  'puissances-priorite': {
    titre: 'La puissance n\'a pas été calculée en premier',
    conseil: 'L\'exposant ne porte que sur le nombre juste devant lui : dans 3 × 2², seul le 2 est au carré. On calcule toujours les puissances d\'abord.',
  },
  'puissances-priorite-produit': {
    titre: 'Une addition a été faite avant une multiplication',
    conseil: 'Après les puissances viennent les multiplications, et seulement ensuite les additions et les soustractions.',
  },
  'puissances-etape': {
    titre: 'Il manque une étape',
    conseil: 'Relis la question : après avoir trouvé le côté ou l\'arête, vérifie que c\'est bien ce qu\'on te demande.',
  },
  'puissances-unites': {
    titre: 'Longueur, aire ou volume : l\'unité n\'est pas la bonne',
    conseil: 'Une longueur se mesure en m ou en cm ; une aire en m² ou en cm² (on compte des carrés) ; un volume en m³ ou en cm³ (on compte des cubes).',
  },
}

// ───────────────────────── Outils du chapitre ─────────────────────────

type Exp = 2 | 3
const SUP: Record<Exp, string> = { 2: '²', 3: '³' }
const NOM: Record<Exp, string> = { 2: 'carré', 3: 'cube' }
const FOIS: Record<Exp, string> = { 2: 'deux', 3: 'trois' }
const LISTE_CARRES = '0, 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144'

/** « 7² », « 4³ ». */
const pw = (a: number | string, e: Exp) => `${a}${SUP[e]}`
/** « 4 × 4 × 4 » : le nombre a écrit n fois. */
const produit = (a: number, n: number) => Array(n).fill(a).join(' × ')
/** Le calcul d'une puissance, écrit en entier : « 4³ = 4 × 4 × 4 = 16 × 4 = 64 ». */
const detail = (a: number, e: Exp) =>
  e === 2 ? `${pw(a, 2)} = ${a} × ${a} = ${nb(a * a)}` : `${pw(a, 3)} = ${a} × ${a} × ${a} = ${nb(a * a)} × ${a} = ${nb(a ** 3)}`

/** Les deux erreurs les plus fréquentes sur a² ou a³ : multiplier par l'exposant, confondre carré et cube. */
const piegePuissance = (a: number, e: Exp) => (r: number) =>
  a <= 1 ? 'puissances-zero-un'
  : egal(r, a * e) ? 'puissances-fois-exposant'
  : egal(r, a ** (5 - e)) ? 'puissances-carre-cube'
  : undefined

/** Lit « 7² », « 7^3 », « 7 ³ », « 2,5² » : rend [nombre, exposant], ou null si ce n'est pas une puissance 2 ou 3. */
function lirePuissance(rep: string): [number, Exp] | null {
  const net = rep.replace(/\s/g, '').replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/,/g, '.')
  const m = /^\(?(\d+(?:\.\d+)?)\)?([²³])$/.exec(net)
  return m ? [parseFloat(m[1]), m[2] === '²' ? 2 : 3] : null
}

/**
 * La réponse doit être une puissance écrite « a² » ou « a³ » de valeur « valeur ».
 * « exposant » impose le carré ou le cube ; « base » impose le nombre (quand on recopie un produit donné).
 */
function ecritPuissance(valeur: number, o: { base?: number; exposant?: Exp } = {}) {
  return (rep: string): Verdict => {
    const p = lirePuissance(rep)
    if (!p) {
      const n = lire(rep)
      return { ok: false, err: n !== null && egal(n, valeur) ? 'consigne' : 'puissances-notation' }
    }
    const [b, e] = p
    if (egal(b ** e, valeur)) return (o.exposant && e !== o.exposant) || (o.base !== undefined && !egal(b, o.base)) ? { ok: false, err: 'consigne' } : { ok: true }
    if (egal(b ** (5 - e), valeur)) return { ok: false, err: 'puissances-carre-cube' }
    if (egal(b * e, valeur)) return { ok: false, err: 'puissances-fois-exposant' }
    return { ok: false, err: 'calcul' }
  }
}

const TOUCHES = ['²', '³']
const AIDE = 'un nombre, puis ² ou ³'

/** Un carré de n carreaux de côté, dessiné carreau par carreau. */
export function figureCarre(n: number): Figure {
  const marge = (12 - n) / 2
  const elements: ElementGeo[] = [{ t: 'polygone', pts: [[0, 0], [n, 0], [n, n], [0, n]], couleur: 'cyan', rempli: true }]
  for (let i = 1; i < n; i++) {
    elements.push({ t: 'segment', a: [i, 0], b: [i, n], couleur: 'cyan' })
    elements.push({ t: 'segment', a: [0, i], b: [n, i], couleur: 'cyan' })
  }
  return { type: 'geo', vue: [-marge, -0.4, n + marge, n + 0.4], elements }
}

/** Un carré codé, avec la longueur de son côté écrite dessous. */
function figureCote(etiquette: string): Figure {
  return {
    type: 'geo',
    vue: [-4.5, -1, 7.5, 3.6],
    elements: [
      { t: 'polygone', pts: [[0, 0], [3, 0], [3, 3], [0, 3]], couleur: 'cyan', rempli: true },
      { t: 'segment', a: [3, 0], b: [0, 0], couleur: 'cyan', etiquette, codage: 1 },
      { t: 'segment', a: [3, 0], b: [3, 3], couleur: 'cyan', codage: 1 },
      { t: 'segment', a: [3, 3], b: [0, 3], couleur: 'cyan', codage: 1 },
      { t: 'segment', a: [0, 3], b: [0, 0], couleur: 'cyan', codage: 1 },
      { t: 'angle', s: [0, 0], a: [3, 0], b: [0, 3], droit: true, couleur: 'cyan' },
    ],
  }
}

/** Un grand cube plein, fait de n × n × n petits cubes. */
const figureCube = (n: number): Figure => ({ type: 'cubes', hauteurs: Array.from({ length: n }, () => Array(n).fill(n)) })

// ───────────────────────── Objectif 1 : le sens et la notation du carré et du cube ─────────────────────────

const sens: Generateur = (niv) => {
  const e: Exp = pile() ? 2 : 3
  const autre = (5 - e) as Exp
  if (niv <= 1) {
    if (pile()) {
      // 4² est exclu : 2 × 2 × 2 × 2 aurait la même valeur que 4 × 4.
      const a = choix(e === 2 ? [3, 5, 6] : [2, 4, 5, 6])
      const bonne = produit(a, e), fois = `${a} × ${e}`, inverse = produit(e, a), somme = Array(e).fill(a).join(' + ')
      return {
        gen: 'sens', obj: O(1), kind: 'qcm',
        consigne: `À quel calcul correspond l'écriture ${pw(a, e)} ?`,
        choix: melange([bonne, fois, inverse, somme]),
        attendu: bonne,
        verifier: qcm(bonne, 'puissances-fois-exposant', { [inverse]: 'puissances-role' }),
        explication: `${pw(a, e)} se lit « ${a} au ${NOM[e]} » : c'est le produit de ${FOIS[e]} facteurs égaux à ${a}, donc ${bonne}. L'exposant ${e} compte les facteurs ; on ne multiplie pas ${a} par ${e}.`,
        indice: 'Le petit nombre en haut dit combien de fois le grand nombre est écrit dans le produit.',
      }
    }
    const a = alea(3, 12)
    const phrase = pile() ? `le ${NOM[e]} de ${a}` : `${a} au ${NOM[e]}`
    const bonne = pw(a, e), confusion = pw(a, autre), fois = `${a} × ${e}`
    return {
      gen: 'sens', obj: O(1), kind: 'qcm',
      consigne: `Comment s'écrit « ${phrase} » ?`,
      choix: melange([bonne, confusion, fois]),
      attendu: bonne,
      verifier: qcm(bonne, 'puissances-fois-exposant', { [confusion]: 'puissances-carre-cube' }),
      explication: `Le carré s'écrit avec l'exposant 2, le cube avec l'exposant 3 : « ${phrase} » s'écrit ${bonne}, c'est-à-dire ${produit(a, e)}.`,
    }
  }
  if (niv === 2) {
    const a = e === 2 ? alea(2, 12) : alea(2, 10)
    return {
      gen: 'sens', obj: O(1), kind: 'texte', touches: TOUCHES, aide: AIDE,
      consigne: 'Écris ce produit sous la forme d\'une puissance.',
      calcul: produit(a, e),
      attendu: pw(a, e),
      verifier: ecritPuissance(a ** e, { base: a, exposant: e }),
      explication: `Le nombre ${a} est écrit ${FOIS[e]} fois dans le produit : on écrit ${pw(a, e)}, qui se lit « ${a} au ${NOM[e]} ».`,
      indice: 'Compte combien de fois le même nombre est écrit dans le produit.',
    }
  }
  const a = alea(3, 20)
  const s = choix(
    e === 2
      ? [
          { c: `Écris avec une puissance l'aire, en m², d'un carré de ${a} m de côté. Ne calcule pas.`, x: `L'aire d'un carré est côté × côté : ${a} × ${a}, ce qui s'écrit ${a}².` },
          { c: `Un damier carré a ${a} cases de côté. Écris son nombre de cases avec une puissance, sans calculer.`, x: `Il y a ${a} rangées de ${a} cases : ${a} × ${a}, ce qui s'écrit ${a}².` },
          { c: `Écris avec une puissance, sans calculer : le carré de ${a}.`, x: `Le carré de ${a} est ${a} × ${a}, ce qui s'écrit ${a}².` },
        ]
      : [
          { c: `Écris avec une puissance le volume, en cm³, d'un cube de ${a} cm d'arête. Ne calcule pas.`, x: `Le volume d'un cube est arête × arête × arête : ${a} × ${a} × ${a}, ce qui s'écrit ${a}³.` },
          { c: `Une caisse cubique est remplie de petits cubes : ${a} sur chaque arête. Écris le nombre de petits cubes avec une puissance, sans calculer.`, x: `Chaque étage contient ${a} × ${a} petits cubes et il y a ${a} étages : ${a} × ${a} × ${a}, ce qui s'écrit ${a}³.` },
          { c: `Écris avec une puissance, sans calculer : le cube de ${a}.`, x: `Le cube de ${a} est ${a} × ${a} × ${a}, ce qui s'écrit ${a}³.` },
        ],
  )
  return {
    gen: 'sens', obj: O(1), kind: 'texte', touches: TOUCHES, aide: AIDE,
    consigne: s.c,
    attendu: pw(a, e),
    verifier: ecritPuissance(a ** e, { base: a, exposant: e }),
    explication: s.x,
    indice: 'Un carré : deux facteurs égaux. Un cube : trois facteurs égaux.',
  }
}

/** Deux puissances à comparer : [a, b] pour a² et b³. */
const DUELS: [number, number][] = [[3, 2], [5, 3], [8, 4], [4, 2], [6, 3], [10, 5], [11, 5], [12, 5], [1, 1], [2, 2], [4, 3], [6, 4], [9, 6]]

const calculPuissance: Generateur = (niv) => {
  if (niv >= 3 && alea(1, 3) === 1) {
    const [a, b] = choix(DUELS)
    const carre = pw(a, 2), cube = pw(b, 3), egaux = 'Ils sont égaux'
    const bonne = a * a > b ** 3 ? carre : a * a < b ** 3 ? cube : egaux
    const paire = pile() ? [carre, cube] : [cube, carre]
    return {
      gen: 'calcul-puissance', obj: O(1), kind: 'qcm',
      consigne: 'Lequel de ces deux nombres est le plus grand ?',
      calcul: `${paire[0]} et ${paire[1]}`,
      choix: [...paire, egaux],
      attendu: bonne,
      verifier: qcm(bonne, 'calcul', a * 2 === b * 3 ? { [egaux]: 'puissances-fois-exposant' } : undefined),
      explication: `${detail(a, 2)} et ${detail(b, 3)}. ${bonne === egaux ? `Les deux nombres sont égaux : ${carre} = ${cube}.` : `Le plus grand est donc ${bonne}.`}`,
      indice: 'Calcule chaque puissance en écrivant le produit en entier, puis compare.',
    }
  }
  let a: number, e: Exp
  if (niv <= 1) { e = alea(1, 3) === 1 ? 3 : 2; a = e === 2 ? alea(2, 5) : alea(2, 3) }
  else if (niv === 2) { e = pile() ? 2 : 3; a = e === 2 ? alea(6, 10) : alea(2, 5) }
  else [a, e] = choix<[number, Exp]>([[0, 2], [0, 3], [1, 2], [1, 3], [4, 3], [5, 3], [6, 3], [11, 2], [12, 2]])
  const forme = alea(1, 3)
  return {
    gen: 'calcul-puissance', obj: O(1), kind: 'nombre',
    consigne: forme === 1 ? 'Calcule.' : forme === 2 ? `Calcule le ${NOM[e]} de ${a}.` : `Combien vaut « ${a} au ${NOM[e]} » ?`,
    calcul: forme === 1 ? pw(a, e) : undefined,
    attendu: nb(a ** e),
    verifier: numerique(a ** e, piegePuissance(a, e)),
    explication: `${detail(a, e)}.${a <= 1 ? ` Avec ${a}, le produit ne change rien : le résultat est encore ${a}.` : a === 2 && e === 2 ? ' Ici le carré et le double donnent le même résultat, mais c\'est un hasard : 3² = 9, alors que 3 × 2 = 6.' : ` On multiplie ${a} par lui-même, on ne le multiplie pas par ${e}.`}`,
    indice: `Écris d'abord le produit : ${a} est écrit ${FOIS[e]} fois.`,
  }
}

const aireVolume: Generateur = (niv) => {
  if (niv <= 1) {
    if (pile()) {
      const n = alea(2, 5)
      const [c, u] = choix([
        ['Ce panneau solaire carré est fait de dalles carrées identiques. Combien de dalles compte-t-il ?', 'dalles'],
        ['Voici un damier carré. Combien de cases a-t-il ?', 'cases'],
        ['Cet écran carré est fait de pixels carrés. Combien de pixels a-t-il ?', 'pixels'],
      ])
      return {
        gen: 'aire-volume', obj: O(1), kind: 'nombre', unite: u,
        consigne: c,
        figure: figureCarre(n),
        attendu: `${n * n} ${u}`,
        verifier: numerique(n * n, (r) => (egal(r, 4 * n) || egal(r, 4 * n - 4) ? 'puissances-perimetre' : egal(r, 2 * n) ? 'puissances-fois-exposant' : undefined)),
        explication: `Il y a ${n} rangées de ${n} ${u} : ${n} × ${n} = ${n * n} ${u}. Ce produit s'écrit ${n}², « ${n} au carré ».`,
        indice: `Compte les ${u} d'une rangée, puis le nombre de rangées.`,
      }
    }
    const n = alea(2, 4)
    return {
      gen: 'aire-volume', obj: O(1), kind: 'nombre', unite: 'petits cubes',
      consigne: 'Cette caisse cubique est entièrement remplie de petits cubes identiques. Combien de petits cubes contient-elle ?',
      figure: figureCube(n),
      attendu: `${n ** 3} petits cubes`,
      verifier: numerique(n ** 3, (r) => (egal(r, n ** 3 - (n - 1) ** 3) ? 'puissances-caches' : egal(r, n * n) ? 'puissances-carre-cube' : egal(r, 3 * n) ? 'puissances-fois-exposant' : undefined)),
      explication: `Chaque étage contient ${n} × ${n} = ${n * n} petits cubes, et il y a ${n} étages : ${n} × ${n} × ${n} = ${n ** 3} petits cubes. Ce produit s'écrit ${n}³, « ${n} au cube ».`,
      indice: 'Compte les petits cubes d\'un étage, puis le nombre d\'étages. Certains sont cachés !',
    }
  }
  if (niv === 2) {
    if (pile()) {
      const n = alea(3, 9)
      const [c, u] = choix([
        [`Un panneau solaire carré mesure ${n} m de côté. Quelle est son aire ?`, 'm'],
        [`Un tatami de judo carré mesure ${n} m de côté. Quelle est son aire ?`, 'm'],
        [`La serre de la base est un carré de ${n} m de côté. Quelle est l'aire de son sol ?`, 'm'],
        [`Un carreau de mosaïque carré mesure ${n} cm de côté. Quelle est son aire ?`, 'cm'],
      ])
      return {
        gen: 'aire-volume', obj: O(1), kind: 'nombre', unite: `${u}²`,
        consigne: c,
        figure: figureCote(`${n} ${u}`),
        attendu: `${n * n} ${u}²`,
        verifier: numerique(n * n, (r) => (egal(r, 4 * n) ? 'puissances-perimetre' : egal(r, 2 * n) ? 'puissances-fois-exposant' : egal(r, n ** 3) ? 'puissances-carre-cube' : undefined)),
        explication: `L'aire d'un carré est côté × côté : ${n} × ${n} = ${n}² = ${n * n} ${u}². C'est pour cela que l'unité d'aire s'écrit avec un petit 2.`,
        indice: 'Aire d\'un carré : côté × côté.',
      }
    }
    const n = alea(2, 5)
    const [c, u] = choix([
      [`Une caisse cubique de ravitaillement mesure ${n} dm d'arête. Quel est son volume ?`, 'dm'],
      [`Un cristal de pyrite a la forme d'un cube de ${n} cm d'arête. Quel est son volume ?`, 'cm'],
      [`Un réservoir cubique de la base mesure ${n} m d'arête. Quel est son volume ?`, 'm'],
    ])
    return {
      gen: 'aire-volume', obj: O(1), kind: 'nombre', unite: `${u}³`,
      consigne: c,
      figure: { type: 'solide', forme: 'cube', dims: { L: `${n} ${u}` } },
      attendu: `${n ** 3} ${u}³`,
      verifier: numerique(n ** 3, (r) => (egal(r, 3 * n) ? 'puissances-fois-exposant' : egal(r, n * n) ? 'puissances-carre-cube' : undefined)),
      explication: `Le volume d'un cube est arête × arête × arête : ${n} × ${n} × ${n} = ${n}³ = ${n ** 3} ${u}³. C'est pour cela que l'unité de volume s'écrit avec un petit 3.`,
      indice: 'Volume d\'un cube : arête × arête × arête.',
    }
  }
  const s = choix([
    () => ({ c: 'Un échiquier est un carré de 8 cases de côté. Combien de cases a-t-il ?', n: 8, e: 2 as Exp, u: 'cases' }),
    () => ({ c: 'Une grille de sudoku est un carré de 9 cases de côté. Combien de cases a-t-elle ?', n: 9, e: 2 as Exp, u: 'cases' }),
    () => ({ c: 'Un Rubik\'s Cube compte 3 petits cubes sur chaque arête. S\'il était entièrement plein, combien de petits cubes contiendrait-il ?', n: 3, e: 3 as Exp, u: 'petits cubes' }),
    () => { const n = alea(6, 12); return { c: `Pour la parade, des légionnaires romains se rangent en carré : ${n} rangs de ${n} soldats. Combien sont-ils ?`, n, e: 2 as Exp, u: 'soldats' } },
    () => { const n = choix([11, 12, 20, 30]); return { c: `Un terrain d'entraînement carré mesure ${n} m de côté. Quelle est son aire ?`, n, e: 2 as Exp, u: 'm²' } },
    () => { const n = alea(4, 6); return { c: `Dans ton jeu de construction, tu bâtis un cube plein de ${n} blocs d'arête. Combien de blocs utilises-tu ?`, n, e: 3 as Exp, u: 'blocs' } },
    () => { const n = alea(4, 6); return { c: `Un conteneur cubique mesure ${n} m d'arête. Quel est son volume ?`, n, e: 3 as Exp, u: 'm³' } },
  ])()
  const v = s.n ** s.e
  return {
    gen: 'aire-volume', obj: O(1), kind: 'nombre', unite: s.u,
    consigne: s.c,
    attendu: `${nb(v)} ${s.u}`,
    verifier: numerique(v, (r) => (s.e === 2 && egal(r, 4 * s.n) ? 'puissances-perimetre' : piegePuissance(s.n, s.e)(r))),
    explication: `On reconnaît ${s.e === 2 ? 'un carré' : 'un cube'} : on calcule ${detail(s.n, s.e)} ${s.u}.`,
    indice: s.e === 2 ? 'Un carré : côté × côté.' : 'Un cube : arête × arête × arête.',
  }
}

// ───────────────────────── Objectif 2 : les carrés des entiers de 0 à 12 ─────────────────────────

/** Une astuce pour retrouver 11² et 12². */
const astuce = (n: number) => (n === 11 ? ' Astuce : 11 × 11 = 11 × 10 + 11 = 110 + 11.' : n === 12 ? ' Astuce : 12 × 12 = 12 × 10 + 12 × 2 = 120 + 24.' : '')

const carres: Generateur = (niv) => {
  if (niv >= 3) {
    const forme = alea(1, 3)
    if (forme === 1) {
      const apres = pile()
      const n = apres ? alea(4, 11) : alea(5, 12)
      const voisin = apres ? n + 1 : n - 1
      return {
        gen: 'carres', obj: O(2), kind: 'nombre',
        consigne: `Dans la liste des carrés des nombres entiers (0, 1, 4, 9, 16…), quel nombre vient juste ${apres ? 'après' : 'avant'} ${n * n} ?`,
        attendu: nb(voisin * voisin),
        verifier: numerique(voisin * voisin, () => 'puissances-liste'),
        explication: `${n * n} est le carré de ${n}. Le carré ${apres ? 'suivant' : 'précédent'} est celui de ${voisin} : ${voisin}² = ${voisin} × ${voisin} = ${voisin * voisin}.${astuce(voisin)}`,
        indice: `De quel nombre ${n * n} est-il le carré ?`,
      }
    }
    if (forme === 2) {
      // Une égalité fausse parmi quatre : l'erreur ressemble à un résultat de table voisin.
      const ns = melange([4, 5, 6, 7, 8, 9, 11, 12]).slice(0, 4)
      const f = ns[0]
      const faux = choix([f * (f + 1), f * (f - 1), f * f + 10, f * f - 10])
      const fausse = `${f}² = ${faux}`
      return {
        gen: 'carres', obj: O(2), kind: 'qcm',
        consigne: 'Une seule de ces égalités est fausse. Laquelle ?',
        choix: [...ns].sort((x, y) => x - y).map((n) => (n === f ? fausse : `${n}² = ${n * n}`)),
        attendu: fausse,
        verifier: qcm(fausse, 'puissances-liste'),
        explication: `${f}² = ${f} × ${f} = ${f * f}, et non ${faux}.${astuce(f)} Les trois autres égalités sont justes.`,
        indice: 'Vérifie chaque égalité avec la liste des carrés : 0, 1, 4, 9, 16, 25…',
      }
    }
    const n = alea(5, 12)
    return {
      gen: 'carres', obj: O(2), kind: 'nombre',
      consigne: `De combien le carré de ${n} dépasse-t-il le carré de ${n - 1} ?`,
      attendu: String(2 * n - 1),
      verifier: numerique(2 * n - 1, (r) => (egal(r, 2) ? 'puissances-fois-exposant' : egal(r, 1) ? 'puissances-priorite' : 'puissances-liste')),
      explication: `${n}² = ${n * n} et ${n - 1}² = ${(n - 1) ** 2}. L'écart est ${n * n} − ${(n - 1) ** 2} = ${2 * n - 1}. Attention : il ne vaut ni 1 ni 2, même si ${n} et ${n - 1} se suivent.`,
      indice: 'Calcule les deux carrés, puis soustrais.',
    }
  }
  const n = niv <= 1 ? alea(0, 10) : alea(6, 12)
  const forme = niv <= 1 ? alea(1, 2) : alea(1, 4)
  const [c, u] =
    forme === 1 ? ['Calcule.', '']
    : forme === 2 ? [`Quel est le carré de ${n} ?`, '']
    : forme === 3 ? [`Un écran carré a ${n} pixels de côté. Combien de pixels compte-t-il ?`, 'pixels']
    : [`Un jardin zen carré mesure ${n} m de côté. Quelle est son aire ?`, 'm²']
  return {
    gen: 'carres', obj: O(2), kind: 'nombre', unite: u || undefined,
    consigne: c,
    calcul: forme === 1 ? pw(n, 2) : undefined,
    attendu: `${n * n}${u ? ` ${u}` : ''}`,
    verifier: numerique(n * n, (r) => (forme === 4 && egal(r, 4 * n) ? 'puissances-perimetre' : piegePuissance(n, 2)(r))),
    explication: `${n}² = ${n} × ${n} = ${n * n}${u ? ` ${u}` : ''}.${astuce(n)}${n <= 1 ? ` Le carré de ${n} est ${n} lui-même.` : ''}`,
    indice: `Le carré de ${n}, c'est ${n} multiplié par lui-même.`,
  }
}

/** Des nombres qui ressemblent à des carrés sans en être : résultats de tables, cubes, voisins. */
const FAUX_CARRES = [8, 12, 18, 20, 24, 27, 32, 40, 42, 45, 48, 50, 54, 56, 63, 72, 80, 90, 96, 99, 108, 110, 120, 125, 132, 140]

const carresReconnaitre: Generateur = (niv) => {
  if (niv <= 1) {
    const n = alea(2, 10), s = n * n
    const proches = melange([s - 1, s + 1, s - 2, s + 2, 2 * n, s + n].filter((x) => x > 1 && !Number.isInteger(Math.sqrt(x))))
    const faux = [...new Set(proches)].slice(0, 3)
    return {
      gen: 'carres-reconnaitre', obj: O(2), kind: 'qcm',
      consigne: 'Lequel de ces nombres est le carré d\'un nombre entier ?',
      choix: [s, ...faux].sort((x, y) => x - y).map(String),
      attendu: String(s),
      verifier: qcm(String(s), 'puissances-liste'),
      explication: `${s} = ${n} × ${n} = ${n}². Les autres nombres ne sont pas dans la liste des carrés : ${LISTE_CARRES}.`,
      indice: 'Récite la liste des carrés : 0, 1, 4, 9, 16, 25…',
    }
  }
  if (niv === 2) {
    const bons = melange([4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, alea(2, 3))
    const faux = melange(FAUX_CARRES).slice(0, 5 - bons.length)
    const tous = [...bons.map((n) => n * n), ...faux].sort((x, y) => x - y).map(String)
    const justes = tous.filter((t) => bons.some((n) => String(n * n) === t))
    return {
      gen: 'carres-reconnaitre', obj: O(2), kind: 'multi',
      consigne: 'Parmi ces nombres, lesquels sont le carré d\'un nombre entier ?',
      choix: tous,
      attendu: justes.join('|'),
      verifier: multi(justes, 'puissances-liste'),
      explication: `${[...bons].sort((x, y) => x - y).map((n) => `${n * n} = ${n}²`).join(' ; ')}. Les autres ne sont pas dans la liste des carrés : ${LISTE_CARRES}.`,
      indice: 'Récite la liste des carrés et coche ceux que tu y trouves.',
    }
  }
  if (pile()) {
    const n = alea(4, 11), s = n * n
    const a = s - alea(2, Math.min(8, 2 * n - 2)), b = s + alea(2, Math.min(8, 2 * n))
    return {
      gen: 'carres-reconnaitre', obj: O(2), kind: 'nombre',
      consigne: `Un seul nombre compris entre ${a} et ${b} est le carré d'un nombre entier. Lequel ?`,
      attendu: String(s),
      verifier: numerique(s, () => 'puissances-liste'),
      explication: `${n}² = ${s} est bien entre ${a} et ${b}. Le carré d'avant, ${n - 1}² = ${(n - 1) ** 2}, est trop petit ; celui d'après, ${n + 1}² = ${(n + 1) ** 2}, est trop grand.`,
      indice: 'Récite la liste des carrés jusqu\'à dépasser le plus grand des deux nombres.',
    }
  }
  let m = alea(10, 143)
  while (Number.isInteger(Math.sqrt(m))) m = alea(10, 143)
  const n = Math.floor(Math.sqrt(m))
  return {
    gen: 'carres-reconnaitre', obj: O(2), kind: 'nombre',
    consigne: `Quel est le plus grand carré d'un nombre entier qui ne dépasse pas ${m} ?`,
    attendu: String(n * n),
    verifier: numerique(n * n, () => 'puissances-liste'),
    explication: `${n}² = ${n * n} ne dépasse pas ${m}, alors que le carré suivant, ${n + 1}² = ${(n + 1) ** 2}, le dépasse. La réponse est ${n * n}.`,
    indice: 'Récite la liste des carrés et arrête-toi juste avant de dépasser le nombre donné.',
  }
}

// ───────────────────────── Objectif 3 : le cube de 10 ─────────────────────────

const MILLE = nb(1000)

const cubeDix: Generateur = (niv) => {
  const piege = (r: number) => (egal(r, 30) ? 'puissances-fois-exposant' : egal(r, 100) ? 'puissances-carre-cube' : undefined)
  const calcul = `10³ = 10 × 10 × 10 = 100 × 10 = ${MILLE}`
  const q = (reste: Partial<Question> & Pick<Question, 'consigne' | 'explication'>): Question => ({
    gen: 'cube-dix', obj: O(3), kind: 'nombre', attendu: MILLE, verifier: numerique(1000, piege), ...reste,
  })
  if (niv <= 1) {
    const forme = alea(1, 5)
    if (forme === 1) return q({ consigne: 'Calcule.', calcul: '10³', explication: `${calcul}. Le cube de 10 est à connaître par cœur.`, indice: '10 est écrit trois fois dans le produit.' })
    if (forme === 2) return q({ consigne: 'Quel est le cube de 10 ?', explication: `Le cube de 10 est ${calcul}.`, indice: 'Le cube d\'un nombre : ce nombre écrit trois fois dans un produit.' })
    if (forme === 3) return q({ consigne: 'Calcule.', calcul: '10 × 10 × 10', explication: `10 × 10 = 100, puis 100 × 10 = ${MILLE}. Ce produit s'écrit 10³ : c'est le cube de 10.` })
    if (forme === 4)
      return q({
        kind: 'qcm',
        consigne: 'À quel nombre 10³ est-il égal ?',
        choix: ['30', '100', MILLE, nb(10000)],
        verifier: qcm(MILLE, 'calcul', { 30: 'puissances-fois-exposant', 100: 'puissances-carre-cube' }),
        explication: `${calcul}. Attention : 30, c'est 10 × 3, et 100, c'est 10².`,
      })
    return q({
      kind: 'texte', touches: TOUCHES, aide: AIDE,
      consigne: 'Écris ce produit sous la forme d\'une puissance.',
      calcul: '10 × 10 × 10',
      attendu: '10³',
      verifier: ecritPuissance(1000, { base: 10, exposant: 3 }),
      explication: `Le nombre 10 est écrit trois fois dans le produit : on écrit 10³, « 10 au cube ». Et 10³ = ${MILLE}.`,
    })
  }
  if (niv === 2) {
    const forme = alea(1, 4)
    if (forme === 1) {
      const [c, u] = choix([
        ['Un aquarium cubique mesure 10 dm d\'arête. Quel est son volume ?', 'dm'],
        ['Une caisse cubique de ravitaillement mesure 10 dm d\'arête. Quel est son volume ?', 'dm'],
        ['Un dé géant en mousse est un cube de 10 cm d\'arête. Quel est son volume ?', 'cm'],
        ['Une cuve cubique de la base mesure 10 m d\'arête. Quel est son volume ?', 'm'],
      ])
      return q({
        consigne: c, unite: `${u}³`, attendu: `${MILLE} ${u}³`,
        figure: { type: 'solide', forme: 'cube', dims: { L: `10 ${u}` } },
        explication: `Le volume d'un cube est arête × arête × arête : ${calcul} ${u}³.`,
        indice: 'Volume d\'un cube : arête × arête × arête.',
      })
    }
    if (forme === 2)
      return q({
        consigne: 'Un grand cube est entièrement fait de petits cubes : 10 sur chaque arête. Combien de petits cubes contient-il ?',
        unite: 'petits cubes', attendu: `${MILLE} petits cubes`,
        explication: `Chaque étage contient 10 × 10 = 100 petits cubes, et il y a 10 étages : ${calcul} petits cubes.`,
        indice: 'Combien de petits cubes dans un étage ? Combien d\'étages ?',
      })
    if (forme === 3)
      return q({
        kind: 'texte', touches: TOUCHES, aide: AIDE,
        consigne: `Écris ${MILLE} sous la forme d'un cube.`,
        attendu: '10³',
        verifier: ecritPuissance(1000, { exposant: 3 }),
        explication: `${MILLE} = 10 × 10 × 10 : c'est le cube de 10, qui s'écrit 10³.`,
        indice: 'Quel nombre, écrit trois fois dans un produit, donne 1 000 ?',
      })
    return q({
      consigne: '10² = 100. Par quel nombre faut-il multiplier 100 pour obtenir 10³ ?',
      attendu: '10',
      verifier: numerique(10, (r) => (egal(r, 3) ? 'puissances-fois-exposant' : undefined)),
      explication: `10³ = 10 × 10 × 10 = 10² × 10 : on multiplie 100 par 10, ce qui donne ${MILLE}.`,
    })
  }
  const forme = alea(1, 4)
  if (forme === 1) {
    const k = alea(2, 9)
    return q({
      consigne: 'Calcule.', calcul: `${k} × 10³`,
      attendu: nb(k * 1000),
      verifier: numerique(k * 1000, (r) => (egal(r, k * 30) ? 'puissances-fois-exposant' : egal(r, k * 100) ? 'puissances-carre-cube' : egal(r, (10 * k) ** 3) ? 'puissances-priorite' : undefined)),
      explication: `On calcule d'abord la puissance : 10³ = ${MILLE}. Puis ${k} × ${MILLE} = ${nb(k * 1000)}.`,
      indice: 'Commence par le cube de 10.',
    })
  }
  if (forme === 2) {
    const plus = pile()
    const v = plus ? 1100 : 900
    return q({
      consigne: 'Calcule.', calcul: `10³ ${plus ? '+' : '−'} 10²`,
      attendu: nb(v),
      verifier: numerique(v, (r) => (egal(r, plus ? 50 : 10) ? 'puissances-fois-exposant' : undefined)),
      explication: `10³ = ${MILLE} et 10² = 100, donc 10³ ${plus ? '+' : '−'} 10² = ${MILLE} ${plus ? '+' : '−'} 100 = ${nb(v)}.`,
      indice: 'Calcule chaque puissance avant d\'additionner ou de soustraire.',
    })
  }
  const piegeVolume = (r: number) => (egal(r, 10) || egal(r, 100) ? 'puissances-volume' : egal(r, 30) ? 'puissances-fois-exposant' : undefined)
  if (forme === 3) {
    const [g, p] = choix([['m', 'dm'], ['dm', 'cm'], ['cm', 'mm']])
    return q({
      consigne: `1 ${g} = 10 ${p}. Combien de ${p}³ y a-t-il dans 1 ${g}³ ?`,
      unite: `${p}³`, attendu: `${MILLE} ${p}³`,
      verifier: numerique(1000, piegeVolume),
      explication: `Un cube de 1 ${g} d'arête, c'est un cube de 10 ${p} d'arête : il contient 10 × 10 × 10 = 10³ = ${MILLE} cubes de 1 ${p} d'arête. Donc 1 ${g}³ = ${MILLE} ${p}³.`,
      indice: `Imagine un cube de 10 ${p} d'arête rempli de petits cubes de 1 ${p} d'arête.`,
    })
  }
  return q({
    consigne: 'Combien de petits cubes de 1 cm d\'arête faut-il pour remplir une boîte cubique de 1 dm d\'arête ?',
    unite: 'petits cubes', attendu: `${MILLE} petits cubes`,
    verifier: numerique(1000, piegeVolume),
    explication: `1 dm = 10 cm : on range 10 petits cubes le long de chaque arête. Il en faut 10 × 10 × 10 = 10³ = ${MILLE}.`,
    indice: 'Combien de petits cubes de 1 cm tiennent le long d\'une arête de 1 dm ?',
  })
}

// ───────────────────────── Objectif 4 : écrire un nombre sous la forme d'une puissance 2 ou 3 ─────────────────────────

/** Les cubes que l'élève peut reconnaître : [nombre, valeur du cube]. */
const CUBES: [number, number][] = [[2, 8], [3, 27], [4, 64], [5, 125], [10, 1000]]

const ecrirePuissance: Generateur = (niv) => {
  const base = { gen: 'ecrire-puissance', obj: O(4), kind: 'texte' as const, touches: TOUCHES, aide: AIDE }
  const carre = (n: number): Question => ({
    ...base,
    consigne: `Écris ${n * n} sous la forme d'un carré.`,
    attendu: pw(n, 2),
    verifier: ecritPuissance(n * n, { exposant: 2 }),
    explication: `On cherche le nombre qui, multiplié par lui-même, donne ${n * n} : ${n} × ${n} = ${n * n}, donc ${n * n} = ${n}².`,
    indice: 'Pense à la liste des carrés : 0, 1, 4, 9, 16, 25…',
  })
  if (niv <= 1) return carre(alea(2, 10))
  if (niv === 2) {
    if (pile()) return carre(alea(6, 12))
    const [n, v] = choix(CUBES)
    return {
      ...base,
      consigne: `Écris ${nb(v)} sous la forme d'un cube.`,
      attendu: pw(n, 3),
      verifier: ecritPuissance(v, { exposant: 3 }),
      explication: `On cherche le nombre qui, écrit trois fois dans un produit, donne ${nb(v)} : ${n} × ${n} × ${n} = ${nb(v)}, donc ${nb(v)} = ${n}³.`,
      indice: 'Essaie 2 × 2 × 2, puis 3 × 3 × 3, et ainsi de suite.',
    }
  }
  // Niveau 3 : à l'élève de décider si le nombre est un carré ou un cube.
  const cube = pile() ? choix(CUBES) : null
  const v = cube ? cube[1] : choix([4, 9, 16, 25, 36, 49, 81, 100, 121, 144])
  const racine = Math.round(Math.sqrt(v)), estCarre = racine * racine === v
  const attendu = cube && estCarre ? `${pw(racine, 2)} ou ${pw(cube[0], 3)}` : cube ? pw(cube[0], 3) : pw(racine, 2)
  return {
    ...base,
    consigne: `Écris ${nb(v)} sous la forme d'une puissance : un carré ou un cube, à toi de voir.`,
    attendu,
    solution: cube ? pw(cube[0], 3) : pw(racine, 2),
    verifier: ecritPuissance(v),
    explication:
      cube && estCarre ? `${v} est à la fois un carré et un cube : ${v} = ${racine} × ${racine} = ${racine}² et ${v} = ${produit(cube[0], 3)} = ${cube[0]}³.`
      : cube ? `${nb(v)} n'est pas dans la liste des carrés, mais ${produit(cube[0], 3)} = ${nb(v)} : donc ${nb(v)} = ${cube[0]}³.`
      : `${v} est dans la liste des carrés : ${v} = ${racine} × ${racine} = ${racine}².`,
    indice: 'Cherche d\'abord dans la liste des carrés. Sinon, essaie les cubes : 2 × 2 × 2, 3 × 3 × 3…',
  }
}

const coteArete: Generateur = (niv) => {
  const base = { gen: 'cote-arete', obj: O(4), kind: 'nombre' as const }
  const piegeCarre = (v: number, aire = false) => (r: number) =>
    egal(r, v / 2) ? 'puissances-division' : aire && egal(r, v / 4) ? 'puissances-perimetre' : undefined
  if (niv <= 1) {
    const n = alea(2, 10), v = n * n
    const trou = pile()
    return {
      ...base,
      consigne: trou ? 'Quel nombre entier complète l\'égalité ?' : `Quel nombre entier a pour carré ${v} ?`,
      calcul: trou ? `…² = ${v}` : undefined,
      attendu: String(n),
      verifier: numerique(n, piegeCarre(v)),
      explication: `On cherche le nombre qui, multiplié par lui-même, donne ${v} : ${n} × ${n} = ${v}. C'est ${n}, car ${n}² = ${v}.`,
      indice: 'Quel nombre, multiplié par lui-même, donne ce résultat ?',
    }
  }
  if (niv === 2) {
    if (pile()) {
      const n = alea(6, 12), v = n * n
      const [c, u] = choix([
        [`Un damier carré compte ${v} cases. Combien de cases a-t-il sur chaque côté ?`, 'cases'],
        [`Un écran carré affiche ${v} pixels. Combien de pixels a-t-il sur chaque côté ?`, 'pixels'],
        [`Un panneau solaire carré a une aire de ${v} m². Combien mesure son côté ?`, 'm'],
      ])
      return {
        ...base, unite: u,
        consigne: c,
        attendu: `${n} ${u}`,
        verifier: numerique(n, piegeCarre(v, u === 'm')),
        explication: `On cherche le nombre dont le carré est ${v} : ${n} × ${n} = ${v}, donc ${v} = ${n}². La réponse est ${n} ${u}.`,
        indice: 'Cherche dans la liste des carrés : de quel nombre est-ce le carré ?',
      }
    }
    const [n, v] = choix(CUBES)
    const trou = pile()
    return {
      ...base,
      consigne: trou ? 'Quel nombre entier complète l\'égalité ?' : `Quel nombre entier a pour cube ${nb(v)} ?`,
      calcul: trou ? `…³ = ${nb(v)}` : undefined,
      attendu: String(n),
      verifier: numerique(n, (r) => (egal(r, v / 3) ? 'puissances-division' : egal(r * r, v) ? 'puissances-carre-cube' : undefined)),
      explication: `On cherche le nombre qui, écrit trois fois dans un produit, donne ${nb(v)} : ${n} × ${n} × ${n} = ${nb(v)}. C'est ${n}, car ${n}³ = ${nb(v)}.`,
      indice: 'Essaie 2 × 2 × 2, puis 3 × 3 × 3, et ainsi de suite.',
    }
  }
  const forme = alea(1, 3)
  if (forme === 1) {
    const [n, v] = choix(CUBES)
    return {
      ...base, unite: 'dm',
      consigne: `Une caisse cubique contient exactement ${nb(v)} petits cubes de 1 dm d'arête, sans aucun vide. Combien mesure l'arête de la caisse ?`,
      attendu: `${n} dm`,
      verifier: numerique(n, (r) => (egal(r, v / 3) ? 'puissances-division' : egal(r * r, v) ? 'puissances-carre-cube' : undefined)),
      explication: `On cherche le nombre dont le cube est ${nb(v)} : ${n} × ${n} × ${n} = ${nb(v)}, donc ${nb(v)} = ${n}³. L'arête mesure ${n} dm.`,
      indice: 'Combien de petits cubes le long d\'une arête ? Essaie 2, puis 3…',
    }
  }
  if (forme === 2) {
    let m = alea(10, 143)
    while (Number.isInteger(Math.sqrt(m))) m = alea(10, 143)
    const n = Math.floor(Math.sqrt(m)), reste = m - n * n
    return {
      ...base, unite: 'dalles',
      consigne: `Tu as ${m} dalles carrées identiques. Combien de dalles de côté mesure le plus grand panneau carré plein que tu peux construire ?`,
      attendu: `${n} dalles`,
      verifier: numerique(n, (r) => (egal(r, n + 1) ? 'puissances-liste' : egal(r, Math.floor(m / 2)) ? 'puissances-division' : undefined)),
      explication: `${n}² = ${n * n} : c'est possible. Mais ${n + 1}² = ${(n + 1) ** 2} : il faudrait plus de ${m} dalles. Le plus grand carré a donc ${n} dalles de côté, et il reste ${reste} dalle${reste > 1 ? 's' : ''}.`,
      indice: 'Récite la liste des carrés et arrête-toi juste avant de dépasser ton nombre de dalles.',
    }
  }
  const n = alea(5, 12), v = n * n
  return {
    ...base, unite: 'm',
    consigne: `Un enclos carré a une aire de ${v} m². Quelle longueur de clôture faut-il pour en faire le tour complet ?`,
    attendu: `${4 * n} m`,
    verifier: numerique(4 * n, (r) => (egal(r, n) ? 'puissances-etape' : egal(r, v / 2) ? 'puissances-division' : undefined)),
    explication: `Le côté est le nombre dont le carré est ${v} : ${n} × ${n} = ${v}, donc le côté mesure ${n} m. Le tour du carré mesure 4 × ${n} = ${4 * n} m.`,
    indice: 'Trouve d\'abord le côté du carré, puis fais-en le tour.',
  }
}

// ───────────────────────── Objectif 5 : calculer une expression numérique avec des puissances ─────────────────────────

/** Une expression est une suite de termes ajoutés ou soustraits ; chaque terme est un produit de nombres et de puissances. */
type Facteur = { v: number; e?: Exp }
type Terme = { s: 1 | -1; f: Facteur[] }
const N = (v: number): Facteur => ({ v })
const P = (v: number, e: Exp): Facteur => ({ v, e })
const T = (s: 1 | -1, ...f: Facteur[]): Terme => ({ s, f })

const ecrire = (t: Terme[]) =>
  t.map((x, i) => `${i === 0 ? '' : x.s === 1 ? ' + ' : ' − '}${x.f.map((f) => (f.e ? pw(nb(f.v), f.e) : nb(f.v))).join(' × ')}`).join('')
const valFacteur = (f: Facteur) => (f.e ? f.v ** f.e : f.v)
const valTerme = (x: Terme) => x.f.reduce((p, f) => p * valFacteur(f), 1)
const valeur = (t: Terme[]) => t.reduce((s, x) => s + x.s * valTerme(x), 0)

/** Les lignes du calcul : les puissances, puis les produits, puis les sommes. */
function etapes(t: Terme[]): string[] {
  const lignes = [ecrire(t)]
  const sansPuissance = t.map((x) => T(x.s, ...x.f.map((f) => N(valFacteur(f)))))
  if (t.some((x) => x.f.some((f) => f.e))) lignes.push(ecrire(sansPuissance))
  if (sansPuissance.some((x) => x.f.length > 1)) lignes.push(ecrire(sansPuissance.map((x) => T(x.s, N(valTerme(x))))))
  if (t.length > 1) lignes.push(nb(valeur(t)))
  return lignes
}

function expliquer(t: Terme[]): string {
  const puissances = [...new Set(t.flatMap((x) => x.f.filter((f) => f.e).map((f) => `${pw(nb(f.v), f.e!)} = ${nb(valFacteur(f))}`)))]
  const produits = t.reduce((s, x) => s + x.f.length - 1, 0)
  const plus = t.slice(1).filter((x) => x.s === 1).length, moins = t.length - 1 - plus
  const suite: string[] = []
  if (produits) suite.push(produits > 1 ? 'les multiplications' : 'la multiplication')
  if (plus + moins) suite.push(plus && moins ? 'les additions et les soustractions' : plus > 1 ? 'les additions' : plus ? 'l\'addition' : moins > 1 ? 'les soustractions' : 'la soustraction')
  return `On calcule d'abord ${puissances.length > 1 ? 'les puissances' : 'la puissance'} (${puissances.join(' ; ')})${suite.map((s) => `, puis ${s}`).join('')} : ${etapes(t).join(' = ')}.`
}

/** Erreur : chaque puissance remplacée par « nombre × exposant ». */
const fauxFoisExposant = (t: Terme[]) => t.reduce((s, x) => s + x.s * x.f.reduce((p, f) => p * (f.e ? f.v * f.e : f.v), 1), 0)
/** Erreur : tout calculer de gauche à droite. Si « justes » est faux, l'exposant est même appliqué à tout ce qui précède. */
function fauxGaucheDroite(t: Terme[], justes: boolean): number {
  let acc = 0, premier = true
  for (const x of t)
    x.f.forEach((f, i) => {
      const v = justes ? valFacteur(f) : f.v
      if (premier) { acc = v; premier = false } else if (i === 0) acc += x.s * v
      else acc *= v
      if (!justes && f.e) acc = acc ** f.e
    })
  return acc
}

const piegeExpression = (t: Terme[], autre?: (r: number) => string | undefined) => (r: number) =>
  egal(r, fauxFoisExposant(t)) ? 'puissances-fois-exposant'
  : egal(r, fauxGaucheDroite(t, false)) ? 'puissances-priorite'
  : egal(r, fauxGaucheDroite(t, true)) ? 'puissances-priorite-produit'
  : autre?.(r)

const INDICE_PRIORITES = 'Dans l\'ordre : les puissances, puis les multiplications, puis les additions et les soustractions.'

function expressionAuHasard(niv: number): Terme[] {
  if (niv <= 1) {
    const a = alea(2, 6), b = alea(1, 9), c = alea(2, 3)
    return choix<() => Terme[]>([
      () => [T(1, P(a, 2)), T(1, N(b))],
      () => [T(1, N(b)), T(1, P(a, 2))],
      () => [T(1, P(a, 2)), T(-1, N(alea(1, Math.min(9, a * a - 1))))],
      () => [T(1, N(a * a + alea(1, 12))), T(-1, P(a, 2))],
      () => [T(1, N(alea(2, 5)), P(alea(2, 5), 2))],
      () => [T(1, P(c, 3)), T(1, N(b))],
      () => [T(1, N(b)), T(1, P(c, 3))],
    ])()
  }
  if (niv === 2) {
    const k = alea(2, 6), a = alea(2, 6), b = alea(1, 15)
    return choix<() => Terme[]>([
      () => [T(1, N(k), P(a, 2)), T(1, N(b))],
      () => [T(1, N(b)), T(1, N(k), P(a, 2))],
      () => [T(1, N(k), P(a, 2)), T(-1, N(Math.min(b, k * a * a - 1)))],
      () => { const x = alea(3, 10), y = alea(2, x - 1); return pile() ? [T(1, P(x, 2)), T(1, P(y, 2))] : [T(1, P(y, 2)), T(1, P(x, 2))] },
      () => { const x = alea(4, 12), y = alea(2, x - 1); return [T(1, P(x, 2)), T(-1, P(y, 2))] },
      () => [T(1, N(alea(2, 5)), P(alea(2, 3), 3))],
      () => [T(1, N(k * a * a + alea(1, 20))), T(-1, N(k), P(a, 2))],
      () => [T(1, P(alea(2, 9), 2), N(alea(2, 5)))],
    ])()
  }
  const k = alea(2, 5), m = alea(2, 5)
  return choix<() => Terme[]>([
    () => { const a = alea(2, 6); let c = alea(2, 6); if (c === a) c = a === 6 ? 2 : a + 1; return [T(1, N(k), P(a, 2)), T(1, N(m), P(c, 2))] },
    () => { const a = alea(3, 6), c = alea(2, Math.min(9, Math.floor((k * a * a - 1) / m))); return [T(1, N(k), P(a, 2)), T(-1, N(m), N(c))] },
    () => { const a = alea(3, 5), c = alea(2, Math.min(10, Math.floor(Math.sqrt(a ** 3 - 1)))); return pile() ? [T(1, P(a, 3)), T(-1, P(c, 2))] : [T(1, P(a, 3)), T(1, P(c, 2))] },
    () => [T(1, N(alea(2, 9)), P(10, 3)), T(1, N(alea(2, 9)), P(10, 2))],
    () => [T(1, N(alea(1, 20))), T(1, N(k), P(alea(2, 6), 2)), T(-1, N(alea(1, 9)))],
    () => { const a = alea(7, 10), c = alea(4, 6), d = alea(2, 3); return [T(1, P(a, 2)), T(1, P(c, 2)), T(-1, P(d, 2))] },
  ])()
}

const expressionNum: Generateur = (niv) => {
  const t = expressionAuHasard(niv)
  // Autre erreur classique : ajouter (ou soustraire) les nombres avant de mettre au carré.
  const memeExposant = t.length === 2 && t.every((x) => x.f.length === 1 && x.f[0].e === t[0].f[0].e) ? t[0].f[0].e : undefined
  const regroupe = memeExposant ? (t[0].f[0].v + t[1].s * t[1].f[0].v) ** memeExposant : NaN
  return {
    gen: 'expression-num', obj: O(5), kind: 'nombre',
    consigne: 'Calcule.',
    calcul: ecrire(t),
    attendu: nb(valeur(t)),
    verifier: numerique(valeur(t), piegeExpression(t, (r) => (egal(r, regroupe) ? 'puissances-priorite' : undefined))),
    explication: expliquer(t),
    indice: INDICE_PRIORITES,
  }
}

const expressionContexte: Generateur = (niv) => {
  const s = choix<() => { c: string; t: Terme[]; u: string; quoi: string }>(
    niv <= 1
      ? [
          () => { const a = alea(3, 9), b = alea(2, 9); return { c: `La base a un panneau solaire carré de ${a} m de côté et un panneau de secours de ${b} m². Quelle est l'aire totale des panneaux ?`, t: [T(1, P(a, 2)), T(1, N(b))], u: 'm²', quoi: 'L\'aire totale' } },
          () => { const a = alea(5, 10), b = alea(3, 20); return { c: `Un plateau de jeu carré a ${a} cases de côté. ${b} cases sont déjà occupées. Combien de cases sont encore libres ?`, t: [T(1, P(a, 2)), T(-1, N(b))], u: 'cases', quoi: 'Le nombre de cases libres' } },
          () => { const a = alea(2, 4), b = alea(2, 9); return { c: `Une caisse cubique est remplie de petits cubes de vivres : ${a} sur chaque arête. ${b} autres petits cubes sont posés à côté. Combien de petits cubes y a-t-il en tout ?`, t: [T(1, P(a, 3)), T(1, N(b))], u: 'petits cubes', quoi: 'Le nombre de petits cubes' } },
          () => { const a = alea(3, 8), sol = a * a + alea(5, 30); return { c: `Un tatami carré de ${a} m de côté est posé dans une salle de ${sol} m². Quelle aire du sol n'est pas recouverte ?`, t: [T(1, N(sol)), T(-1, P(a, 2))], u: 'm²', quoi: 'L\'aire non recouverte' } },
        ]
      : niv === 2
        ? [
            () => { const k = alea(2, 6), a = alea(2, 6), b = alea(3, 15); return { c: `La base installe ${k} panneaux solaires carrés de ${a} m de côté, plus un panneau de secours de ${b} m². Quelle est l'aire totale des panneaux ?`, t: [T(1, N(k), P(a, 2)), T(1, N(b))], u: 'm²', quoi: 'L\'aire totale' } },
            () => { const k = alea(2, 6), a = alea(2, 3); return { c: `Un entrepôt de la base contient ${k} caisses cubiques de ${a} m d'arête. Quel volume occupent-elles en tout ?`, t: [T(1, N(k), P(a, 3))], u: 'm³', quoi: 'Le volume total' } },
            () => { const k = alea(2, 5), a = alea(3, 6), stock = k * a * a + alea(3, 25); return { c: `Dans ton jeu de construction, tu as ${stock} blocs. Tu construis ${k} plates-formes carrées de ${a} blocs de côté. Combien de blocs te reste-t-il ?`, t: [T(1, N(stock)), T(-1, N(k), P(a, 2))], u: 'blocs', quoi: 'Le nombre de blocs restants' } },
            () => { const a = alea(5, 9), c = alea(3, a - 1); return { c: `Un dojo possède deux tatamis carrés : l'un de ${a} m de côté, l'autre de ${c} m de côté. Quelle est leur aire totale ?`, t: [T(1, P(a, 2)), T(1, P(c, 2))], u: 'm²', quoi: 'L\'aire totale' } },
            () => { const a = alea(6, 12), c = alea(2, 5); return { c: `Un jardin carré de ${a} m de côté contient un bassin carré de ${c} m de côté. Quelle est l'aire du jardin sans le bassin ?`, t: [T(1, P(a, 2)), T(-1, P(c, 2))], u: 'm²', quoi: 'L\'aire sans le bassin' } },
          ]
        : [
            () => { const k = alea(2, 5), m = alea(2, 6), a = alea(4, 6), c = alea(2, 3); return { c: `Le champ solaire compte ${k} grands panneaux carrés de ${a} m de côté et ${m} petits panneaux carrés de ${c} m de côté. Quelle est l'aire totale ?`, t: [T(1, N(k), P(a, 2)), T(1, N(m), P(c, 2))], u: 'm²', quoi: 'L\'aire totale' } },
            () => { const k = alea(2, 5), a = alea(2, 4), m = alea(2, 6), b = choix([5, 10, 20]); return { c: `Un cargo livre ${k} caisses cubiques de ${a} dm d'arête et ${m} bidons de ${b} dm³ chacun. Quel volume total livre-t-il ?`, t: [T(1, N(k), P(a, 3)), T(1, N(m), N(b))], u: 'dm³', quoi: 'Le volume total' } },
            () => { const k = alea(2, 4), a = alea(2, 5); return { c: `Pour repeindre une caisse cubique, on peint ses 6 faces carrées. Quelle aire faut-il peindre pour ${k} caisses de ${a} m d'arête ?`, t: [T(1, N(k), N(6), P(a, 2))], u: 'm²', quoi: `Chaque face a une aire de ${a}² et chaque caisse a 6 faces. L'aire à peindre` } },
            () => { const a = alea(10, 12), c = alea(4, 6), d = alea(2, 3); return { c: `Un écran carré de ${a} pixels de côté affiche un carré rouge de ${c} pixels de côté et un carré bleu de ${d} pixels de côté, qui ne se touchent pas. Tous les autres pixels sont noirs. Combien de pixels sont noirs ?`, t: [T(1, P(a, 2)), T(-1, P(c, 2)), T(-1, P(d, 2))], u: 'pixels', quoi: 'Le nombre de pixels noirs' } },
          ],
  )()
  return {
    gen: 'expression-contexte', obj: O(5), kind: 'nombre', unite: s.u,
    consigne: s.c,
    attendu: `${nb(valeur(s.t))} ${s.u}`,
    verifier: numerique(valeur(s.t), piegeExpression(s.t)),
    explication: `${s.quoi} s'écrit ${ecrire(s.t)}. ${expliquer(s.t)}`,
    indice: 'Écris d\'abord le calcul en une seule ligne, avec des puissances. Puis calcule : les puissances d\'abord.',
  }
}

// ───────────────────────── Objectif 6 : la valeur d'une expression littérale ─────────────────────────

/** Comme une expression numérique, mais un facteur peut être la lettre. */
type FacteurL = { v: number | 'x'; e?: Exp }
type TermeL = { s: 1 | -1; f: FacteurL[] }
const X = (e?: Exp): FacteurL => ({ v: 'x', e })
const TL = (s: 1 | -1, ...f: FacteurL[]): TermeL => ({ s, f })

/** « court » : écriture simplifiée, sans le signe × entre le nombre et la lettre (3x²). */
const ecrireL = (t: TermeL[], lettre: string, court = false) =>
  t.map((x, i) => `${i === 0 ? '' : x.s === 1 ? ' + ' : ' − '}${x.f.map((f) => (f.v === 'x' ? `${lettre}${f.e ? SUP[f.e] : ''}` : nb(f.v))).join(court ? '' : ' × ')}`).join('')
const remplacer = (t: TermeL[], x: number): Terme[] => t.map((u) => ({ s: u.s, f: u.f.map((f) => ({ v: f.v === 'x' ? x : f.v, e: f.e })) }))

const valeurLitterale: Generateur = (niv) => {
  const lettre = choix(['x', 'a', 'n', 'y'])
  let x: number, t: TermeL[]
  if (niv <= 1) {
    x = alea(2, 6)
    const b = alea(1, 9)
    t = choix<() => TermeL[]>([
      () => [TL(1, X(2)), TL(1, N(b))],
      () => [TL(1, N(b)), TL(1, X(2))],
      () => [TL(1, X(2)), TL(-1, N(Math.min(b, x * x - 1)))],
      () => { x = alea(2, 3); return [TL(1, X(3)), TL(1, N(b))] },
    ])()
  } else if (niv === 2) {
    x = alea(2, 10)
    const k = alea(2, 6), b = alea(1, 12)
    t = choix<() => TermeL[]>([
      () => { x = choix([2, 3, 4, 5, 6, 10]); return [TL(1, N(k), X(2))] },
      () => { x = choix([2, 3, 4, 5, 6, 10]); return [TL(1, N(k), X(2)), TL(1, N(b))] },
      () => [TL(1, X(2)), TL(1, X())],
      () => [TL(1, X(2)), TL(-1, X())],
      () => [TL(1, N(x * x + b)), TL(-1, X(2))],
      () => { x = choix([2, 3, 4, 5, 10]); return [TL(1, X(3)), TL(-1, N(Math.min(b, 7)))] },
      () => { x = choix([2, 3, 4, 5, 10]); return [TL(1, X(3)), TL(1, X())] },
      () => { x = choix([2, 3, 10]); return [TL(1, N(k), X(3))] },
    ])()
  } else {
    x = alea(1, 4) === 1 ? choix([0, 1, 10]) : alea(2, 6)
    const k = alea(2, 6), m = alea(2, 6)
    t = choix<() => TermeL[]>([
      () => [TL(1, N(k), X(2)), TL(1, N(m), X())],
      () => [TL(1, N(k), X(2)), TL(-1, N(Math.min(m, k)), X())],
      () => [TL(1, N(k), X(2)), TL(1, N(m), X()), TL(1, N(alea(1, 9)))],
      () => { if (x > 5) x = alea(2, 5); return [TL(1, X(3)), TL(-1, X(2))] },
      () => { if (x > 5) x = alea(2, 5); return [TL(1, X(3)), TL(1, X(2)), TL(1, X())] },
      () => [TL(1, N(k * x * x + alea(1, 20))), TL(-1, N(k), X(2))],
    ])()
  }
  const court = niv >= 3
  const num = remplacer(t, x)
  // En écriture simplifiée, on rappelle ce que veut dire chaque produit « nombre-lettre ».
  const rappel = court ? t.filter((u) => u.f.length > 1).map((u) => `${ecrireL([TL(1, ...u.f)], lettre, true)} veut dire ${ecrireL([TL(1, ...u.f)], lettre)}`).join(' et ') : ''
  return {
    gen: 'valeur-litterale', obj: O(6), kind: 'nombre',
    consigne: `Calcule la valeur de cette expression pour ${lettre} = ${x}.${rappel ? ` (Rappel : ${rappel}.)` : ''}`,
    calcul: ecrireL(t, lettre, court),
    attendu: nb(valeur(num)),
    verifier: numerique(valeur(num), piegeExpression(num, () => (x <= 1 ? 'puissances-zero-un' : undefined))),
    explication: `On remplace ${lettre} par ${x} : ${ecrireL(t, lettre, court)} devient ${ecrire(num)}. ${expliquer(num)}`,
    indice: `Remplace chaque ${lettre} par ${x}, puis calcule en commençant par les puissances.`,
  }
}

const formule: Generateur = (niv) => {
  const s = choix<() => { c: string; t: Terme[]; u: string; x: string }>(
    niv <= 1
      ? [
          () => { const c = alea(2, 9); return { c: `L'aire d'un carré de côté c est donnée par la formule A = c². Calcule A pour c = ${c} cm.`, t: [T(1, P(c, 2))], u: 'cm²', x: `Pour c = ${c} : A = ${detail(c, 2)} cm².` } },
          () => { const a = alea(2, 3); return { c: `Le volume d'un cube d'arête a est donné par la formule V = a³. Calcule V pour a = ${a} cm.`, t: [T(1, P(a, 3))], u: 'cm³', x: `Pour a = ${a} : V = ${detail(a, 3)} cm³.` } },
          () => { const n = alea(2, 6), b = choix([5, 10, 20]), t = [T(1, P(n, 2)), T(1, N(b))]; return { c: `Dans un jeu, terminer le niveau n rapporte n² + ${b} points. Combien de points rapporte le niveau ${n} ?`, t, u: 'points', x: `On remplace n par ${n} : ${etapes(t).join(' = ')} points.` } },
          () => { const n = alea(3, 7), b = alea(1, 8), t = [T(1, P(n, 2)), T(-1, N(b))]; return { c: `Un programme calcule N = x² − ${b}. Quel nombre affiche-t-il pour x = ${n} ?`, t, u: '', x: `On remplace x par ${n} : N = ${etapes(t).join(' = ')}.` } },
        ]
      : niv === 2
        ? [
            () => { const a = alea(2, 5), t = [T(1, N(6), P(a, 2))]; return { c: `L'aire totale des six faces d'un cube d'arête a est A = 6 × a². Calcule A pour a = ${a} cm.`, t, u: 'cm²', x: `On remplace a par ${a}, et on calcule la puissance avant la multiplication : A = ${etapes(t).join(' = ')} cm².` } },
            () => { const d = alea(2, 4), t = [T(1, N(5), P(d, 2))]; return { c: `Sur Terre, un objet qu'on lâche tombe d'environ 5 × t² mètres en t secondes (sans compter le frottement de l'air). De quelle hauteur environ tombe-t-il en ${d} secondes ?`, t, u: 'm', x: `On remplace t par ${d}, et on calcule la puissance avant la multiplication : ${etapes(t).join(' = ')} m.` } },
            () => { const a = choix([4, 5, 10]); return { c: `Le volume d'un cube d'arête a est donné par la formule V = a³. Calcule V pour a = ${a} dm.`, t: [T(1, P(a, 3))], u: 'dm³', x: `Pour a = ${a} : V = ${detail(a, 3)} dm³.` } },
            () => { const n = alea(4, 10), t = [T(1, P(n, 2)), T(1, N(n))]; return { c: `Dans un jeu, améliorer ton épée au niveau n coûte n² + n pièces d'or. Combien coûte le niveau ${n} ?`, t, u: 'pièces', x: `On remplace chaque n par ${n} : ${etapes(t).join(' = ')} pièces d'or.` } },
          ]
        : [
            () => { const n = choix([6, 8, 10, 12, 20]), t = [T(1, P(n, 2)), T(-1, N(n))]; return { c: `Dans un championnat de football où chaque équipe reçoit une fois chacune des autres, n équipes jouent n² − n matchs. Combien de matchs se jouent avec n = ${n} équipes ?`, t, u: 'matchs', x: `On remplace chaque n par ${n} : ${etapes(t).join(' = ')} matchs.` } },
            () => { const d = alea(3, 6), t = [T(1, N(2), P(d, 2))]; return { c: `Sur Mars, où la pesanteur est plus faible que sur Terre, un objet qu'on lâche tombe d'environ 2 × t² mètres en t secondes. De quelle hauteur environ tombe-t-il en ${d} secondes ?`, t, u: 'm', x: `On remplace t par ${d}, et on calcule la puissance avant la multiplication : ${etapes(t).join(' = ')} m.` } },
            () => { const h = alea(2, 5), c = alea(2, 6), t = [T(1, N(h), P(c, 2))]; return { c: `Une cuve a une base carrée de côté c (en m) et une hauteur de ${h} m. Son volume, en m³, est V = ${h} × c². Calcule V pour c = ${c}.`, t, u: 'm³', x: `On remplace c par ${c}, et on calcule la puissance avant la multiplication : V = ${etapes(t).join(' = ')} m³.` } },
            () => { const a = choix([6, 7, 10, 20]), t = [T(1, N(6), P(a, 2))]; return { c: `L'aire totale des six faces d'un cube d'arête a est A = 6a² (ce qui veut dire 6 × a²). Calcule A pour a = ${a} cm.`, t, u: 'cm²', x: `On remplace a par ${a}, et on calcule la puissance avant la multiplication : A = ${etapes(t).join(' = ')} cm².` } },
          ],
  )()
  const simple = s.t.length === 1 && s.t[0].f.length === 1
  return {
    gen: 'formule', obj: O(6), kind: 'nombre', unite: s.u || undefined,
    consigne: s.c,
    attendu: `${nb(valeur(s.t))}${s.u ? ` ${s.u}` : ''}`,
    verifier: numerique(valeur(s.t), simple ? piegePuissance(s.t[0].f[0].v, s.t[0].f[0].e!) : piegeExpression(s.t)),
    explication: s.x,
    indice: 'Remplace la lettre par le nombre donné, puis calcule : la puissance d\'abord.',
  }
}

// ───────────────────────── Automatismes du chapitre ─────────────────────────

const autoTables: Generateur = () => {
  const a = alea(3, 9), b = alea(3, 9)
  const forme = alea(1, 3)
  if (forme === 1)
    return { gen: 'auto-tables', obj: O('a1'), kind: 'nombre', consigne: 'Calcule de tête.', calcul: `${a} × ${b}`, attendu: String(a * b), verifier: numerique(a * b), explication: `${a} × ${b} = ${a * b}.${a === b ? ` C'est aussi le carré de ${a}.` : ''}` }
  if (forme === 2)
    return { gen: 'auto-tables', obj: O('a1'), kind: 'nombre', consigne: 'Quel nombre complète l\'égalité ?', calcul: `${a} × … = ${a * b}`, attendu: String(b), verifier: numerique(b), explication: `Dans la table de ${a} : ${a} × ${b} = ${a * b}. Le nombre cherché est ${b}.` }
  return { gen: 'auto-tables', obj: O('a1'), kind: 'nombre', consigne: 'Calcule de tête.', calcul: `${a * b} ÷ ${a}`, attendu: String(b), verifier: numerique(b), explication: `${a} × ${b} = ${a * b}, donc ${a * b} ÷ ${a} = ${b}.` }
}

/** Des grandeurs de tous les jours : [la grandeur, la bonne unité, les trois unités proposées]. */
const M = ['m', 'm²', 'm³'], CM = ['cm', 'cm²', 'cm³']
const GRANDEURS: [string, string, string[]][] = [
  ['l\'aire d\'un terrain de football', 'm²', M],
  ['le volume d\'eau d\'une piscine', 'm³', M],
  ['la longueur d\'un couloir de la station', 'm', M],
  ['l\'aire du sol de ta chambre', 'm²', M],
  ['le volume d\'un conteneur de cargo', 'm³', M],
  ['la longueur de clôture qui fait le tour d\'un champ', 'm', M],
  ['l\'aire d\'un panneau solaire', 'm²', M],
  ['le volume d\'air d\'une salle de classe', 'm³', M],
  ['l\'aire d\'une feuille de cahier', 'cm²', CM],
  ['le volume d\'un dé à jouer', 'cm³', CM],
  ['la longueur d\'un crayon', 'cm', CM],
  ['l\'aire d\'un écran de téléphone', 'cm²', CM],
  ['le volume d\'un morceau de sucre', 'cm³', CM],
  ['le tour (le périmètre) d\'une carte à jouer', 'cm', CM],
  ['l\'aire d\'un timbre', 'cm²', CM],
  ['le volume d\'une boîte d\'allumettes', 'cm³', CM],
]

const autoUnites: Generateur = () => {
  const [quoi, bonne, unites] = choix(GRANDEURS)
  const nature = bonne.endsWith('²') ? 'une aire : on compte des carrés, donc l\'unité porte un petit 2'
    : bonne.endsWith('³') ? 'un volume : on compte des cubes, donc l\'unité porte un petit 3'
    : 'une longueur : l\'unité s\'écrit sans exposant'
  return {
    gen: 'auto-unites', obj: O('a2'), kind: 'qcm',
    consigne: `Quelle unité convient pour mesurer ${quoi} ?`,
    choix: unites,
    attendu: bonne,
    verifier: qcm(bonne, 'puissances-unites'),
    explication: `C'est ${nature}. La bonne unité est le ${bonne}.`,
  }
}

// ───────────────────────── Tables de correspondance ─────────────────────────

export const GENERATEURS: Record<string, Generateur> = {
  sens, 'calcul-puissance': calculPuissance, 'aire-volume': aireVolume,
  carres, 'carres-reconnaitre': carresReconnaitre,
  'cube-dix': cubeDix,
  'ecrire-puissance': ecrirePuissance, 'cote-arete': coteArete,
  'expression-num': expressionNum, 'expression-contexte': expressionContexte,
  'valeur-litterale': valeurLitterale, formule,
  'auto-tables': autoTables, 'auto-unites': autoUnites,
}

/** Pour chaque objectif, les générateurs qui le font travailler. */
export const PAR_OBJECTIF: Record<string, string[]> = {
  [O(1)]: ['sens', 'calcul-puissance', 'aire-volume'],
  [O(2)]: ['carres', 'carres-reconnaitre'],
  [O(3)]: ['cube-dix'],
  [O(4)]: ['ecrire-puissance', 'cote-arete'],
  [O(5)]: ['expression-num', 'expression-contexte'],
  [O(6)]: ['valeur-litterale', 'formule'],
  [O('a1')]: ['auto-tables'],
  [O('a2')]: ['auto-unites'],
}

export const AUTOMATISMES = [O('a1'), O('a2')]

const questionPour = (obj: string, niveau: number, gen?: string): Question => tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen)

/** Les dix questions du test de départ : une ou deux par grande idée du chapitre. */
export function testDeDepart(): Question[] {
  return [
    questionPour(O(1), 1, 'calcul-puissance'), questionPour(O(1), 1, 'sens'), questionPour(O(1), 2, 'aire-volume'),
    questionPour(O(2), 1, 'carres'), questionPour(O(2), 2, 'carres'), questionPour(O(3), 1),
    questionPour(O(4), 1, 'ecrire-puissance'), questionPour(O(5), 1, 'expression-num'), questionPour(O(5), 2, 'expression-num'),
    questionPour(O(6), 1, 'valeur-litterale'),
  ]
}

/** Des noms courts, à hauteur d'élève. Le titre officiel reste affiché côté parent. */
export const NOMS_COURTS: Record<string, string> = {
  [O(1)]: 'Carré et cube : le sens et l\'écriture',
  [O(2)]: 'Les carrés de 0 à 12 par cœur',
  [O(3)]: 'Le cube de 10',
  [O(4)]: 'Écrire un nombre comme un carré ou un cube',
  [O(5)]: 'Calculer avec des puissances',
  [O(6)]: 'Remplacer la lettre, puis calculer',
  [O('a1')]: 'Calcul mental : les tables de multiplication',
  [O('a2')]: 'Unités de longueur, d\'aire et de volume',
}
