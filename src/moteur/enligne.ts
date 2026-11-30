// La version en ligne du logiciel : code d'accès de la famille et sauvegarde de la mémoire sur le serveur.
// Sans adresse de serveur (logiciel lancé sur l'ordinateur, en développement), rien de tout cela ne s'active :
// la mémoire reste dans le navigateur, comme avant.
//
// Deux sortes d'appareils :
//   - « eleve »  : l'ordinateur de l'élève. Sa mémoire est envoyée au serveur après chaque action.
//   - « parent » : un ordinateur de suivi. Il lit la mémoire du serveur et n'envoie jamais rien.

import { useSyncExternalStore } from 'react'
import type { Memoire } from './types'
import { lireMemoire, modifier, remplacer, surModification } from './memoire'

export const API: string | undefined = import.meta.env.VITE_API_URL || undefined
export const EN_LIGNE = !!API

export type Role = 'eleve' | 'parent'
interface Acces { code: string; role: Role }

/** Où en est la sauvegarde : c'est ce que montre le petit témoin de l'en-tête. */
export type Sauvegarde = 'attente' | 'envoi' | 'a-jour' | 'hors-ligne'
interface Etat { acces: Acces | null; pret: boolean; sauvegarde: Sauvegarde; erreur: string | null }

const CLE_ACCES = 'academie-kepler-acces'

function chargerAcces(): Acces | null {
  try {
    const a = JSON.parse(localStorage.getItem(CLE_ACCES) ?? 'null')
    if (a && typeof a.code === 'string' && (a.role === 'eleve' || a.role === 'parent')) return a
  } catch { /* accès illisible : on redemandera le code */ }
  return null
}

let etat: Etat = { acces: EN_LIGNE ? chargerAcces() : null, pret: !EN_LIGNE, sauvegarde: 'a-jour', erreur: null }
const abonnes = new Set<() => void>()
function changer(morceau: Partial<Etat>) {
  etat = { ...etat, ...morceau }
  abonnes.forEach((f) => f())
}

export function useEnLigne(): Etat {
  return useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f) }, () => etat)
}

export const normaliserCode = (code: string) => code.trim().toLowerCase().replace(/\s+/g, '-')

/** Un appel au serveur. Rend null si le serveur est injoignable. */
export async function appeler(action: string, corps: Record<string, unknown> = {}, code = etat.acces?.code, delai = 30000): Promise<{ statut: number; json: any } | null> {
  if (!API || !code) return null
  try {
    const r = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, code, ...corps }),
      signal: AbortSignal.timeout(delai),
    })
    return { statut: r.status, json: await r.json().catch(() => ({})) }
  } catch {
    return null
  }
}

/** Vérifie le code auprès du serveur, puis le retient sur cet appareil. */
export async function entrer(code: string, role: Role): Promise<'ok' | 'code' | 'reseau'> {
  const propre = normaliserCode(code)
  const r = await appeler('verifier', {}, propre, 15000)
  if (!r) return 'reseau'
  if (r.statut !== 200) return 'code'
  const acces = { code: propre, role }
  localStorage.setItem(CLE_ACCES, JSON.stringify(acces))
  changer({ acces, pret: false })
  void demarrer()
  return 'ok'
}

/** Oublie le code sur cet appareil (la mémoire de l'élève reste sur le serveur). */
export function sortir() {
  localStorage.removeItem(CLE_ACCES)
  changer({ acces: null, pret: false })
}

// ───────────── Recevoir ─────────────

async function tirer(): Promise<Memoire | null | 'echec'> {
  const r = await appeler('lire')
  if (!r) return 'echec'
  if (r.statut === 401) { sortir(); return 'echec' }
  if (r.statut !== 200) return 'echec'
  return (r.json.donnees as Memoire | null) ?? null
}

/** Au lancement : on met d'accord cet appareil et le serveur. La mémoire la plus récente gagne. */
export async function demarrer() {
  if (!EN_LIGNE || !etat.acces) return
  changer({ erreur: null })
  const distante = await tirer()
  if (!etat.acces) return
  const locale = lireMemoire()

  if (etat.acces.role === 'parent') {
    if (distante === 'echec') return changer({ pret: true, erreur: 'Le serveur ne répond pas. Vérifiez la connexion, puis actualisez.' })
    if (distante) remplacer(distante)
    return changer({ pret: true, sauvegarde: 'a-jour' })
  }

  surModification(planifier)
  if (distante === 'echec') return changer({ pret: true, sauvegarde: 'hors-ligne' })
  if (distante?.profil && (!locale.profil || (distante.majLe ?? 0) > (locale.majLe ?? 0))) {
    remplacer(distante)
    envoyeLe = distante.majLe ?? null
    return changer({ pret: true, sauvegarde: 'a-jour' })
  }
  changer({ pret: true })
  if (locale.profil && (locale.majLe ?? 0) !== (distante?.majLe ?? -1)) void pousser()
  else envoyeLe = locale.majLe ?? null
}

/** Relit le serveur (bouton « Actualiser » de l'appareil de suivi). */
export async function actualiser() {
  changer({ pret: false })
  await demarrer()
}

// ───────────── Envoyer ─────────────

let minuteur: ReturnType<typeof setTimeout> | null = null
let dernierEnvoi = 0
let enCours = false
let aRefaire = false
/** Date de la mémoire que le serveur possède, pour savoir s'il reste quelque chose à envoyer. */
let envoyeLe: number | null = null

/** Après une action de l'élève : envoi groupé, au plus toutes les 20 secondes. */
function planifier() {
  if (etat.acces?.role !== 'eleve') return
  if (etat.sauvegarde === 'a-jour') changer({ sauvegarde: 'attente' })
  if (minuteur) return
  const attente = Math.max(4000, 20000 - (Date.now() - dernierEnvoi))
  minuteur = setTimeout(() => { minuteur = null; void pousser() }, attente)
}

export async function pousser(effacement = false) {
  if (etat.acces?.role !== 'eleve') return
  if (enCours) { aRefaire = true; return }
  let m = lireMemoire()
  if (!m.profil && !effacement) return
  if (typeof m.majLe !== 'number') { modifier(() => {}, { sansEnvoi: true }); m = lireMemoire() }
  enCours = true
  changer({ sauvegarde: 'envoi' })
  const r = await appeler('ecrire', { donnees: m, effacement })
  enCours = false
  dernierEnvoi = Date.now()
  if (r?.statut === 401) return sortir()
  if (!r || r.statut !== 200) {
    changer({ sauvegarde: 'hors-ligne' })
    if (!minuteur) minuteur = setTimeout(() => { minuteur = null; void pousser() }, 60000)
    return
  }
  // Le serveur avait plus récent (l'élève a travaillé sur un autre appareil) : on prend sa version.
  if (r.json.conflit && r.json.donnees) remplacer(r.json.donnees)
  envoyeLe = r.json.conflit ? (lireMemoire().majLe ?? null) : (m.majLe ?? null)
  changer({ sauvegarde: lireMemoire().majLe === m.majLe || r.json.conflit ? 'a-jour' : 'attente' })
  if (aRefaire || lireMemoire().majLe !== m.majLe && !r.json.conflit) { aRefaire = false; planifier() }
}

/** Effacement voulu de toute la progression : le serveur doit l'accepter explicitement. */
export function effacerEnLigne() {
  if (EN_LIGNE && etat.acces?.role === 'eleve') void pousser(true)
}

if (EN_LIGNE && typeof document !== 'undefined') {
  // Quand l'élève quitte l'onglet ou ferme l'ordinateur, on envoie ce qui attend.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && etat.pret && lireMemoire().majLe !== envoyeLe) {
      if (minuteur) { clearTimeout(minuteur); minuteur = null }
      void pousser()
    }
  })
  window.addEventListener('online', () => { if (etat.sauvegarde === 'hors-ligne') void pousser() })
  void demarrer()
}
