// Les types partagés par tout le logiciel (toutes matières).

export type Mode = 'diagnostic' | 'mission' | 'echauffement'

/** Une réponse de l'élève à une question. */
export interface Tentative {
  t: number
  obj: string
  gen: string
  ok: boolean
  err?: string
  ms: number
  mode: Mode
  enonce: string
  rep: string
  attendu: string
}

/** 0 = pas encore vu, 1 = en cours, 2 = acquis, 3 = maîtrisé (réussi de nouveau après plusieurs jours). */
export type Niveau = 0 | 1 | 2 | 3

export interface EtatObjectif {
  niveau: Niveau
  serie: number
  essais: number
  reussites: number
  /** Délai en jours avant la prochaine révision. */
  intervalle: number
  /** Date (ms) de la prochaine révision. */
  prochaine: number
  echecs: number
  erreurs: Record<string, number>
}

export interface Retour {
  source: 'ia' | 'local'
  /** Relecture par IA seulement : faux si le texte contient une erreur mathématique. */
  juste?: boolean
  points: string[]
  conseils: string[]
}

export interface Ecrit {
  id: string
  t: number
  mission: string
  consigne: string
  texte: string
  auto: string[]
  retour?: Retour
}

export interface Oral {
  id: string
  t: number
  mission: string
  consigne: string
  duree: number
  auto: string[]
}

export interface Profil {
  prenom: string
  base: string
  /** Sert aussi d'empreinte du profil : le serveur refuse qu'une mémoire d'un autre profil (autre date) écrase la sienne. */
  creeLe: number
  /** Profil d'essai du parent : sa progression ne compte pas. */
  essai?: boolean
}

export interface Memoire {
  version: 1
  profil: Profil | null
  objectifs: Record<string, EtatObjectif>
  tentatives: Tentative[]
  missions: Record<string, { etape: number; finie: boolean; finieLe?: number }>
  ecrits: Ecrit[]
  oraux: Oral[]
  cartes: string[]
  xp: number
  jours: Record<string, { sec: number; xp: number; echauffement?: boolean }>
  diagnostics: Record<string, { t: number; score: number; total: number }>
  /** Travaux sur papier et traces écrites déclarés faits : identifiant -> date. */
  papier: Record<string, number>
  /** Date de la dernière modification : sert à savoir quelle copie est la plus récente (appareil ou serveur). */
  majLe?: number
}

export interface Verdict {
  ok: boolean
  err?: string
}

export interface Droite {
  min: number
  max: number
  pas: number
  /** Graduations qui portent leur valeur. */
  etiquettes: number[]
  /** Point déjà placé (lecture). */
  point?: number
}

// ───────────── Figures : géométrie, repères, diagrammes, tableaux, programmes ─────────────

export type Couleur = 'cyan' | 'orange' | 'vert' | 'rose' | 'jaune' | 'blanc' | 'gris'
export type Pt = [number, number]
/** Où écrire le nom d'un point par rapport à lui : nord, sud, est, ouest et leurs combinaisons. */
export type Cote = 'n' | 's' | 'e' | 'o' | 'ne' | 'no' | 'se' | 'so'

/** Un élément d'une figure de géométrie. Les coordonnées sont mathématiques : l'axe des ordonnées monte. */
export type ElementGeo =
  | { t: 'point'; p: Pt; nom?: string; cote?: Cote; couleur?: Couleur; croix?: boolean }
  | { t: 'segment'; a: Pt; b: Pt; couleur?: Couleur; tirets?: boolean; etiquette?: string; codage?: 1 | 2 | 3; epais?: boolean }
  | { t: 'droite'; a: Pt; b: Pt; couleur?: Couleur; tirets?: boolean; nom?: string }
  | { t: 'demi-droite'; a: Pt; b: Pt; couleur?: Couleur; tirets?: boolean }
  | { t: 'fleche'; a: Pt; b: Pt; couleur?: Couleur; etiquette?: string }
  | { t: 'polygone'; pts: Pt[]; couleur?: Couleur; rempli?: boolean; tirets?: boolean }
  | { t: 'cercle'; c: Pt; r: number; couleur?: Couleur; rempli?: boolean; tirets?: boolean }
  /** Angle de sommet « s », du côté [s a) vers le côté [s b). « droit » dessine le petit carré. */
  | { t: 'angle'; s: Pt; a: Pt; b: Pt; etiquette?: string; droit?: boolean; couleur?: Couleur; rayon?: number; rempli?: boolean }
  | { t: 'texte'; p: Pt; txt: string; couleur?: Couleur; petit?: boolean }

export type Bloc =
  | { b: 'evenement' | 'instruction' | 'variable' | 'sortie' | 'entree'; txt: string }
  | { b: 'repeter'; fois: number | string; corps: Bloc[] }
  | { b: 'si'; condition: string; alors: Bloc[]; sinon?: Bloc[] }

export type Figure =
  /** Figure de géométrie. « vue » = [xmin, ymin, xmax, ymax]. « grille » : quadrillage de pas 1 (ou du pas donné). */
  | { type: 'geo'; vue: [number, number, number, number]; grille?: boolean | number; elements: ElementGeo[]; hauteur?: number }
  /** Repère du plan avec axes gradués. « x » et « y » = [min, max, pas des graduations]. */
  | {
      type: 'repere'
      x: [number, number, number]
      y: [number, number, number]
      nomX?: string
      nomY?: string
      points?: { p: Pt; nom?: string; couleur?: Couleur }[]
      /** Lignes brisées ou droites passant par les points donnés. */
      lignes?: { pts: Pt[]; couleur?: Couleur; tirets?: boolean }[]
      hauteur?: number
    }
  | { type: 'barres'; titre?: string; categories: string[]; valeurs: number[]; unite?: string; max?: number; pas?: number }
  | { type: 'circulaire'; titre?: string; parts: { nom: string; valeur: number }[]; pourcentages?: boolean }
  | { type: 'tableau'; entetes?: string[]; lignes: string[][]; premiereColonneEnTete?: boolean }
  /** Solide en perspective cavalière, avec ses dimensions écrites sur les arêtes. */
  | { type: 'solide'; forme: 'pave' | 'cube' | 'prisme' | 'cylindre'; dims: { L?: string; l?: string; h?: string; r?: string }; cache?: boolean }
  /** Empilement de cubes : hauteurs[y][x] = nombre de cubes empilés sur la case (x, y), la rangée 0 étant au fond. */
  | { type: 'cubes'; hauteurs: number[][] }
  /** Programme en blocs, à la manière de Scratch. */
  | { type: 'blocs'; blocs: Bloc[] }
  | { type: 'photo'; nom: string }

/** Une question, quel que soit le chapitre. */
export interface Question {
  gen: string
  obj: string
  consigne: string
  calcul?: string
  /**
   * La façon de répondre :
   * - nombre : un nombre (décimal ou relatif) ; la réponse reçue par « verifier » est le texte tapé.
   * - texte : un texte libre court (expression littérale, mot, couple…) ; « touches » ajoute des boutons de symboles.
   * - fraction : deux cases, numérateur et dénominateur ; la réponse reçue est « n/d ».
   * - qcm : un seul choix parmi « choix » ; la réponse reçue est le texte du choix.
   * - multi : plusieurs choix parmi « choix » ; la réponse reçue est les choix cochés, dans l'ordre de « choix », joints par « | ».
   * - ordre : ranger « nombres » ; la réponse reçue est les nombres joints par « ; ».
   * - droite-lire / droite-placer : avec « droite ».
   * - point : cliquer un point de la figure (type « geo » avec grille, ou « repere ») ; la réponse reçue est « x;y ».
   */
  kind: 'nombre' | 'qcm' | 'droite-lire' | 'droite-placer' | 'ordre' | 'texte' | 'fraction' | 'multi' | 'point'
  choix?: string[]
  droite?: Droite
  nombres?: number[]
  unite?: string
  /** Affichée entre la consigne et la zone de réponse. */
  figure?: Figure
  /** Pour « texte » : boutons qui insèrent un symbole (x, ², ×, π…). */
  touches?: string[]
  /** Pour « texte » : exemple de forme attendue, affiché en gris dans la case. */
  aide?: string
  /** La bonne réponse, telle qu'on l'affiche à l'élève. */
  attendu: string
  /** Une réponse que « verifier » accepte, quand « attendu » n'en est pas une (unité, phrase…). Sert aux contrôles automatiques. */
  solution?: string
  verifier: (rep: string) => Verdict
  explication: string
  indice?: string
}

/** « obj » est l'objectif demandé : utile aux générateurs qui servent plusieurs objectifs. */
export type Generateur = (niveau: number, obj?: string) => Question

// ───────────── Missions ─────────────

export type Etape =
  | { type: 'recit'; image: string; titre: string; texte: string[] }
  | { type: 'decouverte'; widget: string; titre: string; consigne: string }
  | { type: 'retenir'; id: string; titre: string; points: string[]; exemples: string[]; figure?: Figure }
  | { type: 'entrainement'; titre: string; objectifs: string[] }
  | {
      type: 'conjecture'
      enonce: string
      vraie: boolean
      /** Vrai si (a, b) est un contre-exemple. */
      contre?: (a: number, b: number) => boolean
      /** Ce que le logiciel répond à un essai (a, b) qui n'est pas un contre-exemple. */
      essai: (a: number, b: number) => string
      aideContre: string
      conclusion: string
    }
  | { type: 'ecrit'; id: string; consigne: string; attendus: string[]; amorces: string[]; mots: string[] }
  | { type: 'oral'; id: string; consigne: string; duree: number; grille: string[] }
  | { type: 'papier'; id: string; fiche: string; titre: string; consigne: string }
  | { type: 'carte'; id: string }

export interface Mission {
  id: string
  numero: number
  titre: string
  accroche: string
  image: string
  objectifs: string[]
  duree: number
  etapes: Etape[]
}

export interface CarteSavant {
  id: string
  nom: string
  epoque: string
  image: string
  legende: string
  texte: string[]
}
