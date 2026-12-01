// Relecture des textes de l'élève.
// Si le serveur du logiciel sait joindre une IA (/api/relire), c'est elle qui relit.
// Sinon, une relecture simple est faite sur place : elle vérifie la forme, pas le fond.

import type { Retour } from './types'
import { EN_LIGNE, appeler } from './enligne'

const LIAISONS = ['donc', 'car', 'parce que', 'alors', 'or', 'mais', 'par exemple', 'ainsi', 'puisque', 'c\'est pourquoi', 'en effet']

export function compterMots(texte: string) {
  return texte.trim().split(/\s+/).filter(Boolean).length
}

function relectureLocale(texte: string, mots: string[]): Retour {
  const points: string[] = []
  const conseils: string[] = []
  const phrases = texte.split(/(?<=[.!?…])\s+/).map((p) => p.trim()).filter(Boolean)
  const bas = texte.toLowerCase()
  const liaisons = LIAISONS.filter((l) => new RegExp(`(^|[^a-zàâéèêîôûç])${l}([^a-zàâéèêîôûç]|$)`).test(bas))
  const utiles = mots.filter((m) => bas.includes(m.toLowerCase()))

  if (phrases.length >= 3) points.push(`Tu as écrit ${phrases.length} phrases : ton explication est développée.`)
  else conseils.push('Ajoute une phrase : une idée par phrase, c\'est plus clair pour celui qui te lit.')

  if (liaisons.length) points.push(`Tu relies tes idées avec « ${liaisons.slice(0, 2).join(' », « ')} ».`)
  else conseils.push('Relie tes idées avec un mot de liaison : « donc », « car », « par exemple »…')

  if (utiles.length >= 2) points.push(`Tu emploies le vocabulaire attendu : ${utiles.slice(0, 3).join(', ')}.`)
  else if (mots.length) conseils.push(`Emploie les mots précis du chapitre, par exemple : ${mots.slice(0, 3).join(', ')}.`)

  const sansMajuscule = phrases.filter((p) => /^[a-zàâéèêîôûç]/.test(p)).length
  if (sansMajuscule) conseils.push('Chaque phrase commence par une majuscule.')
  if (!/[.!?…]$/.test(texte.trim())) conseils.push('Termine ton texte par un point.')
  if (!/\d/.test(texte)) conseils.push('Donne un exemple avec un nombre : un exemple précis convainc mieux.')
  if (phrases.some((p) => compterMots(p) > 35)) conseils.push('Une de tes phrases est très longue : coupe-la en deux.')

  return { source: 'local', points, conseils: conseils.slice(0, 3) }
}

export async function relire(texte: string, consigne: string, attendus: string[], mots: string[]): Promise<Retour> {
  if (EN_LIGNE) {
    const r = await appeler('relire', { texte, consigne, attendus }, undefined, 40000)
    if (r?.statut === 200 && Array.isArray(r.json.points) && Array.isArray(r.json.conseils)) return { source: 'ia', juste: r.json.juste !== false, points: r.json.points.slice(0, 3), conseils: r.json.conseils.slice(0, 3) }
    return relectureLocale(texte, mots)
  }
  try {
    const controle = new AbortController()
    const minuteur = setTimeout(() => controle.abort(), 25000)
    const r = await fetch('/api/relire', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texte, consigne, attendus }),
      signal: controle.signal,
    })
    clearTimeout(minuteur)
    if (r.ok) {
      const j = await r.json()
      if (Array.isArray(j.points) && Array.isArray(j.conseils)) return { source: 'ia', juste: j.juste !== false, points: j.points.slice(0, 3), conseils: j.conseils.slice(0, 3) }
    }
  } catch {
    /* pas d'IA disponible : relecture simple */
  }
  return relectureLocale(texte, mots)
}
