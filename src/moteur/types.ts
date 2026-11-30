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
  creeLe: number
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

/** Une question, quel que soit le chapitre. */
export interface Question {
  gen: string
  obj: string
  consigne: string
  calcul?: string
  kind: 'nombre' | 'qcm' | 'droite-lire' | 'droite-placer' | 'ordre'
  choix?: string[]
  droite?: Droite
  nombres?: number[]
  unite?: string
  attendu: string
  verifier: (rep: string) => Verdict
  explication: string
  indice?: string
}

export type Generateur = (niveau: number) => Question
