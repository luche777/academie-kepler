// La version en ligne du logiciel : code d'accès de la famille, profils d'élève, et sauvegarde de la mémoire sur le serveur.
// Sans adresse de serveur (logiciel lancé sur l'ordinateur, en développement), rien de tout cela ne s'active :
// la mémoire reste dans le navigateur, avec un seul profil, comme avant.
//
// Deux sortes d'appareils :
//   - « eleve »  : l'ordinateur de l'élève. Sa mémoire est envoyée au serveur après chaque action.
//   - « parent » : un ordinateur de suivi. Il lit la mémoire du serveur et n'envoie jamais rien.
//
// Plusieurs profils peuvent vivre sur le serveur (un par élève, plus un profil d'essai pour le parent).
// L'appareil retient le profil choisi ; chaque profil a sa propre mémoire sur l'appareil.

import { useRef, useSyncExternalStore } from 'react'
import type { Memoire, Profil } from './types'
import { lireMemoire, memoireLocale, mettreDeCote, modifier, ouvrirMemoire, remplacer, surModification } from './memoire'

export const API: string | undefined = import.meta.env.VITE_API_URL || undefined
export const EN_LIGNE = !!API

export type Role = 'eleve' | 'parent'
/** « eleve » : l'identifiant du profil choisi sur cet appareil (absent tant qu'on n'a pas choisi). */
export interface Acces { code: string; role: Role; eleve?: string }
/** Un profil tel que le serveur le décrit dans sa liste. */
export interface ProfilServeur { eleve: string; prenom: string; base: string | null; essai: boolean; maj: string | null }

/** Identifiant fixe du profil d'essai du parent. */
export const ESSAI = 'essai'
const FORME = /^[a-z0-9-]{1,40}$/

/** Où en est la sauvegarde : c'est ce que montre le petit témoin de l'en-tête. */
export type Sauvegarde = 'attente' | 'envoi' | 'a-jour' | 'hors-ligne'
interface Etat {
  acces: Acces | null
  pret: boolean
  sauvegarde: Sauvegarde
  erreur: string | null
  /** Élève, serveur injoignable et aucune mémoire de ce profil sur l'appareil : on ne peut rien montrer sans risque. */
  bloque: boolean
  /** Date de la dernière écriture réussie sur le serveur pour ce profil (texte ISO), si on la connaît. */
  majServeur: string | null
  /** Élève : le dernier envoi a échoué, et aucun n'a réussi depuis. Reste vrai pendant les nouveaux essais. */
  panne: boolean
}

const CLE_ACCES = 'academie-kepler-acces'

function chargerAcces(): Acces | null {
  try {
    const a = JSON.parse(localStorage.getItem(CLE_ACCES) ?? 'null')
    if (a && typeof a.code === 'string' && (a.role === 'eleve' || a.role === 'parent')) {
      let eleve: string | undefined = typeof a.eleve === 'string' && FORME.test(a.eleve) ? a.eleve : undefined
      // Ordinateur de l'élève d'avant les profils : sa mémoire est celle du profil « principal ». On la garde sans rien demander.
      if (!eleve && a.role === 'eleve' && memoireLocale('principal')?.profil) eleve = 'principal'
      return { code: a.code, role: a.role, eleve }
    }
  } catch { /* accès illisible : on redemandera le code */ }
  return null
}

function retenirAcces(a: Acces) {
  try { localStorage.setItem(CLE_ACCES, JSON.stringify(a)) } catch { /* stockage interdit : il faudra retaper le code */ }
}

let etat: Etat = { acces: EN_LIGNE ? chargerAcces() : null, pret: !EN_LIGNE, sauvegarde: 'a-jour', erreur: null, bloque: false, majServeur: null, panne: false }
if (EN_LIGNE && etat.acces?.eleve) ouvrirMemoire(etat.acces.eleve)

const abonnes = new Set<() => void>()
function changer(morceau: Partial<Etat>) {
  etat = { ...etat, ...morceau }
  abonnes.forEach((f) => f())
}

export function useEnLigne(): Etat {
  return useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f) }, () => etat)
}

export const normaliserCode = (code: string) => code.trim().toLowerCase().replace(/\s+/g, '-')

/** Un appel au serveur, pour le profil choisi. Rend null si le serveur est injoignable. */
export async function appeler(action: string, corps: Record<string, unknown> = {}, code = etat.acces?.code, delai = 30000): Promise<{ statut: number; json: any } | null> {
  if (!API || !code) return null
  try {
    const r = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, code, eleve: etat.acces?.eleve, ...corps }),
      signal: AbortSignal.timeout(delai),
    })
    return { statut: r.status, json: await r.json().catch(() => ({})) }
  } catch {
    return null
  }
}

/** Vérifie le code auprès du serveur, puis le retient sur cet appareil. Le choix du profil vient ensuite. */
export async function entrer(code: string, role: Role): Promise<'ok' | 'code' | 'reseau'> {
  const propre = normaliserCode(code)
  const r = await appeler('verifier', {}, propre, 15000)
  if (!r) return 'reseau'
  if (r.statut !== 200) return 'code'
  const acces: Acces = { code: propre, role }
  retenirAcces(acces)
  changer({ acces, pret: false, bloque: false, erreur: null })
  return 'ok'
}

/** Oublie le code sur cet appareil (la mémoire de l'élève reste sur le serveur). */
export function sortir() {
  arreterEnvois()
  try { localStorage.removeItem(CLE_ACCES) } catch { /* rien à oublier */ }
  changer({ acces: null, pret: false, bloque: false, majServeur: null, panne: false })
}

// ───────────── Profils ─────────────

/** La liste des profils du serveur, ou null s'il ne répond pas. */
export async function listerProfils(): Promise<ProfilServeur[] | null> {
  const r = await appeler('profils', {}, undefined, 15000)
  if (r?.statut === 401) { sortir(); return null }
  if (!r || r.statut !== 200 || !Array.isArray(r.json.profils)) return null
  return r.json.profils as ProfilServeur[]
}

/** Identifiant d'un nouveau profil : lisible pour qui regarde la base, et unique grâce aux 4 caractères au hasard. */
export function nouvelIdentifiant(prenom: string): string {
  const nom = prenom.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'eleve'
  const hasard = Array.from(crypto.getRandomValues(new Uint8Array(4)), (o) => 'abcdefghijklmnopqrstuvwxyz0123456789'[o % 36]).join('')
  return `p-${nom}-${hasard}`
}

/** Ouvre un profil sur cet appareil. « nouveau » : le profil qu'on vient de créer (écran de création). */
export function choisirProfil(eleve: string, nouveau?: Profil) {
  if (!etat.acces || !FORME.test(eleve)) return
  arreterEnvois()
  const acces: Acces = { ...etat.acces, eleve }
  retenirAcces(acces)
  ouvrirMemoire(eleve)
  // Le nouveau profil est d'abord écrit sur l'appareil : « demarrer » l'enverra au serveur.
  if (nouveau) modifier((m) => { m.profil = nouveau }, { sansEnvoi: true })
  changer({ acces, pret: false, bloque: false, erreur: null, sauvegarde: 'a-jour', majServeur: null, panne: false })
  void demarrer()
}

/** Revient à l'écran du choix du profil, sans retaper le code. */
export function changerDeProfil() {
  if (!etat.acces) return
  // Dernier essai d'envoi pour le profil qu'on quitte ; s'il échoue, sa mémoire reste sur l'appareil et partira à sa prochaine ouverture.
  if (etat.acces.role === 'eleve' && etat.pret && !etat.bloque && lireMemoire().profil && lireMemoire().majLe !== envoyeLe) void pousser()
  arreterEnvois()
  const acces: Acces = { code: etat.acces.code, role: etat.acces.role }
  retenirAcces(acces)
  changer({ acces, pret: false, bloque: false, erreur: null, sauvegarde: 'a-jour', majServeur: null, panne: false })
}

// ───────────── Recevoir ─────────────

async function tirer(): Promise<{ donnees: Memoire | null; maj: string | null } | 'echec'> {
  const r = await appeler('lire')
  if (!r) return 'echec'
  if (r.statut === 401) { sortir(); return 'echec' }
  if (r.statut !== 200) return 'echec'
  return { donnees: (r.json.donnees as Memoire | null) ?? null, maj: r.json.maj ?? null }
}

const memeProfil = (a: Memoire, b: Memoire) => Number(a.profil?.creeLe) === Number(b.profil?.creeLe)

/** Au lancement : on met d'accord cet appareil et le serveur. La mémoire la plus récente gagne, à profil égal. */
export async function demarrer() {
  if (!EN_LIGNE || !etat.acces?.eleve) return
  const tourDepart = tour
  const { role, eleve } = etat.acces
  changer({ erreur: null })
  const lu = await tirer()
  if (tourDepart !== tour || !etat.acces) return

  if (role === 'parent') {
    if (lu === 'echec') return changer({ pret: true, erreur: 'Le serveur ne répond pas. Vérifiez la connexion, puis actualisez.' })
    if (lu.donnees) remplacer(lu.donnees)
    return changer({ pret: true, sauvegarde: 'a-jour', majServeur: lu.maj })
  }

  surModification(planifier)
  if (lu === 'echec') {
    // Sans serveur ni mémoire sur l'appareil, l'élève verrait l'écran de création : un profil vide qui écraserait
    // ensuite sa vraie progression. On s'arrête là et on demande la connexion.
    if (!lireMemoire().profil) return changer({ pret: true, bloque: true })
    echecs = 1
    changer({ pret: true, sauvegarde: 'hors-ligne', panne: true })
    return relancer()
  }

  // Le profil d'essai se crée tout seul la première fois.
  if (eleve === ESSAI && !lu.donnees?.profil && !lireMemoire().profil)
    modifier((m) => { m.profil = { prenom: 'Essai', base: 'mars-globe', creeLe: Date.now(), essai: true } }, { sansEnvoi: true })

  const locale = lireMemoire()
  const distante = lu.donnees
  changer({ majServeur: lu.maj })
  if (distante?.profil && locale.profil && !memeProfil(distante, locale)) {
    // Deux profils différents sous le même identifiant : la progression du serveur fait foi.
    // La copie de l'appareil est mise de côté, jamais envoyée par-dessus.
    mettreDeCote(eleve, locale)
    remplacer(distante)
    envoyeLe = distante.majLe ?? null
    return changer({ pret: true, sauvegarde: 'a-jour' })
  }
  if (distante?.profil && (!locale.profil || (distante.majLe ?? 0) > (locale.majLe ?? 0))) {
    remplacer(distante)
    envoyeLe = distante.majLe ?? null
    return changer({ pret: true, sauvegarde: 'a-jour' })
  }
  changer({ pret: true, sauvegarde: 'a-jour' })
  if (locale.profil && (locale.majLe ?? 0) !== (distante?.majLe ?? -1)) void pousser()
  else envoyeLe = locale.majLe ?? null
}

/** Relit le serveur (bouton « Actualiser » de l'appareil de suivi, « Réessayer » de l'élève sans connexion). */
export async function actualiser() {
  changer({ pret: false, bloque: false })
  await demarrer()
}

// ───────────── Envoyer ─────────────

let minuteur: ReturnType<typeof setTimeout> | null = null
let dernierEnvoi = 0
let enCours = false
let aRefaire = false
/** Un envoi immédiat a été demandé pendant un autre envoi : on le fait dès que celui-ci est fini. */
let urgent = false
/** Nombre d'envois ratés d'affilée : règle l'attente avant le prochain essai (15 s, 30 s, puis 60 s). */
let echecs = 0
/** Date de la mémoire que le serveur possède, pour savoir s'il reste quelque chose à envoyer. */
let envoyeLe: number | null = null
/** Demandes exceptionnelles, gardées jusqu'au premier envoi réussi : effacement voulu, restauration d'une copie. */
let demande: { effacement?: boolean; remplacement?: boolean } = {}
/** Change à chaque changement de profil : une réponse qui arrive pour l'ancien profil est ignorée. */
let tour = 0

function arreterEnvois() {
  tour++
  if (minuteur) { clearTimeout(minuteur); minuteur = null }
  enCours = false
  aRefaire = false
  urgent = false
  echecs = 0
  envoyeLe = null
  demande = {}
}

/** Après une action de l'élève : envoi groupé, au plus toutes les 20 secondes. */
function planifier() {
  if (etat.acces?.role !== 'eleve' || !etat.acces.eleve) return
  if (etat.sauvegarde === 'a-jour') changer({ sauvegarde: 'attente' })
  if (minuteur) return
  const attente = Math.max(4000, 20000 - (Date.now() - dernierEnvoi))
  minuteur = setTimeout(() => { minuteur = null; void pousser() }, attente)
}

/** Après un envoi raté : nouvel essai rapproché d'abord, puis toutes les minutes. */
function relancer() {
  if (minuteur) clearTimeout(minuteur)
  const attente = echecs <= 1 ? 15000 : echecs === 2 ? 30000 : 60000
  minuteur = setTimeout(() => { minuteur = null; void pousser() }, attente)
}

export async function pousser() {
  if (etat.acces?.role !== 'eleve' || !etat.acces.eleve) return
  if (enCours) { aRefaire = true; return }
  let m = lireMemoire()
  const { effacement = false, remplacement = false } = demande
  if (!m.profil && !effacement) return
  if (typeof m.majLe !== 'number') { modifier(() => {}, { sansEnvoi: true }); m = lireMemoire() }
  const tourEnvoi = tour
  const eleve = etat.acces.eleve
  enCours = true
  changer({ sauvegarde: 'envoi' })
  const r = await appeler('ecrire', { donnees: m, effacement, remplacement, eleve })
  if (tourEnvoi !== tour) return // l'appareil a changé de profil entre-temps
  enCours = false
  dernierEnvoi = Date.now()
  if (r?.statut === 401) return sortir()
  if (!r || r.statut !== 200) {
    echecs++
    changer({ sauvegarde: 'hors-ligne', panne: true })
    return relancer()
  }
  echecs = 0
  if (effacement) delete demande.effacement
  if (remplacement) delete demande.remplacement
  if (r.json.conflit && r.json.donnees) {
    // Le serveur avait plus récent (l'élève a travaillé sur un autre appareil), ou un autre profil sous ce nom : on prend sa version.
    if (!memeProfil(r.json.donnees, lireMemoire())) mettreDeCote(eleve, lireMemoire())
    remplacer(r.json.donnees)
  }
  envoyeLe = r.json.conflit ? (lireMemoire().majLe ?? null) : (m.majLe ?? null)
  changer({
    sauvegarde: lireMemoire().majLe === envoyeLe ? 'a-jour' : 'attente',
    majServeur: r.json.maj ?? etat.majServeur,
    panne: false,
  })
  if (urgent) { urgent = false; aRefaire = false; if (lireMemoire().majLe !== envoyeLe) void pousser(); return }
  if (aRefaire || lireMemoire().majLe !== envoyeLe) { aRefaire = false; planifier() }
}

/** Envoi tout de suite, sans attendre le regroupement : fin de mission, d'échauffement, de test de départ. */
export function envoyerMaintenant() {
  if (!EN_LIGNE || etat.acces?.role !== 'eleve' || !etat.pret || etat.bloque) return
  if (minuteur) { clearTimeout(minuteur); minuteur = null }
  if (enCours) { aRefaire = true; urgent = true; return }
  void pousser()
}

/** Bouton « Réessayer » de l'élève. */
export function reessayer() {
  if (etat.bloque) return void actualiser()
  envoyerMaintenant()
}

/** Effacement voulu de toute la progression : le serveur doit l'accepter explicitement. */
export function effacerEnLigne() {
  if (!EN_LIGNE || etat.acces?.role !== 'eleve') return
  demande.effacement = true
  envoyerMaintenant()
}

/** Restauration voulue d'une copie depuis l'espace parent : elle remplace la mémoire du serveur, même d'un autre profil. */
export function restaurerEnLigne() {
  if (!EN_LIGNE || etat.acces?.role !== 'eleve') return
  demande.remplacement = true
  envoyerMaintenant()
}

// ───────────── Ce que l'élève peut commencer ─────────────

/** Vrai quand l'élève ne doit rien commencer de nouveau : le dernier envoi a échoué (même si un nouvel essai est en cours). */
export function useSansSauvegarde(): boolean {
  const { acces, panne } = useEnLigne()
  return EN_LIGNE && acces?.role === 'eleve' && panne
}

/**
 * Pour un écran d'activité (mission, échauffement) : faux si l'activité ouvre alors que la sauvegarde est en panne.
 * Une fois l'activité commencée, elle peut se terminer même si la connexion tombe : tout reste gardé sur l'ordinateur.
 */
export function useDepartPermis(): boolean {
  const bloque = useSansSauvegarde()
  const parti = useRef(!bloque)
  if (!bloque) parti.current = true
  return parti.current
}

if (EN_LIGNE && typeof document !== 'undefined') {
  // Quand l'élève quitte l'onglet ou ferme l'ordinateur, on envoie ce qui attend.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && etat.pret && !etat.bloque && lireMemoire().majLe !== envoyeLe) {
      if (minuteur) { clearTimeout(minuteur); minuteur = null }
      void pousser()
    }
  })
  window.addEventListener('online', () => {
    if (etat.bloque) void actualiser()
    else if (etat.panne) envoyerMaintenant()
  })
  void demarrer()
}
