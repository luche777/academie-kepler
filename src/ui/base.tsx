// Briques d'affichage communes : photo créditée, droite graduée, navigation.

import { useEffect, useState, type ReactNode } from 'react'
import type { Droite } from '../moteur/types'
import { egal, fmt, r2 } from '../moteur/nombres'

// ───────────── Navigation par l'adresse (#/carte, #/mission/relatifs-1…) ─────────────

export function useRoute(): string[] {
  const lire = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const [route, setRoute] = useState(lire)
  useEffect(() => {
    const f = () => { setRoute(lire()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return route
}

export const aller = (chemin: string) => { window.location.hash = `/${chemin}` }

// ───────────── Photos réelles, avec leur crédit ─────────────

/** Le dossier du site : « / » sur l'ordinateur, « /academie-kepler/ » en ligne. */
const BASE = import.meta.env.BASE_URL

interface Credit { fichier: string; titre: string; auteur: string; licence: string; source: string }
let credits: Record<string, Credit> | null = null
const attente: (() => void)[] = []

function chargerCredits() {
  if (credits) return
  credits = {}
  fetch(`${BASE}images/reel/credits.json`)
    .then((r) => (r.ok ? r.json() : []))
    .then((liste: Credit[]) => {
      for (const c of liste) credits![c.fichier.replace(/\.jpg$/, '')] = c
      attente.splice(0).forEach((f) => f())
    })
    .catch(() => {})
}

export function useCredit(nom: string): Credit | undefined {
  const [, relancer] = useState(0)
  useEffect(() => {
    chargerCredits()
    if (credits && !credits[nom]) attente.push(() => relancer((n) => n + 1))
  }, [nom])
  return credits?.[nom]
}

/** Les illustrations générées par IA portent un nom en « ia- » et sont rangées à part des photos réelles. */
export const estIA = (nom: string) => nom.startsWith('ia-')
export const urlPhoto = (nom: string) => (estIA(nom) ? `${BASE}images/ia/${nom.slice(3)}.jpg` : `${BASE}images/reel/${nom}.jpg`)

export function Photo({ nom, className = '', credit = true, children }: { nom: string; className?: string; credit?: boolean; children?: ReactNode }) {
  const c = useCredit(nom)
  const [absente, setAbsente] = useState(false)
  return (
    <figure className={`photo ${className} ${absente ? 'photo-absente' : ''}`}>
      {!absente && <img src={urlPhoto(nom)} alt={c?.titre ?? ''} onError={() => setAbsente(true)} />}
      {children}
      {credit && estIA(nom) && <figcaption>Illustration générée par IA</figcaption>}
      {credit && !estIA(nom) && c && <figcaption>Photo : {c.auteur} · {c.licence}</figcaption>}
    </figure>
  )
}

// ───────────── La droite graduée ─────────────

interface Repere { v: number; couleur: string; nom?: string }

export function DroiteGraduee({ d, placer, reperes = [], survol = true }: { d: Droite; placer?: (v: number) => void; reperes?: Repere[]; survol?: boolean }) {
  const L = 760, G = 44, H = 118, Y = 62
  const n = Math.round((d.max - d.min) / d.pas)
  const x = (v: number) => G + ((v - d.min) / (d.max - d.min)) * (L - 2 * G)
  const pasPx = (L - 2 * G) / n
  const graduations = Array.from({ length: n + 1 }, (_, i) => r2(d.min + i * d.pas))
  const estGrande = (v: number) => d.etiquettes.some((e) => egal(e, v)) || (d.pas < 1 ? Number.isInteger(v) : v % 5 === 0)
  const tous: Repere[] = [...(d.point !== undefined ? [{ v: d.point, couleur: 'var(--cyan)', nom: 'vaisseau' }] : []), ...reperes]
  return (
    <svg className="droite" viewBox={`0 0 ${L} ${H}`} role="img" aria-label="Droite graduée">
      <line x1={G - 26} y1={Y} x2={L - G + 22} y2={Y} className="droite-axe" />
      <path d={`M ${L - G + 30} ${Y} l -12 -7 v 14 z`} className="droite-fleche" />
      {graduations.map((v) => (
        <g key={v}>
          <line x1={x(v)} x2={x(v)} y1={Y - (estGrande(v) ? 13 : 7)} y2={Y + (estGrande(v) ? 13 : 7)} className={egal(v, 0) ? 'droite-zero' : 'droite-trait'} />
          {d.etiquettes.some((e) => egal(e, v)) && <text x={x(v)} y={Y + 36} className="droite-nombre">{fmt(v)}</text>}
        </g>
      ))}
      {tous.map((p, i) => (
        <g key={i} transform={`translate(${x(p.v)} ${Y})`} className="droite-repere">
          <circle r="16" fill={p.couleur} opacity="0.22" />
          <path d="M 0 -30 L 9 -12 L 0 -16 L -9 -12 Z" fill={p.couleur} />
          <circle r="6" fill={p.couleur} />
          {p.nom && <text y={-36} className="droite-nom" fill={p.couleur}>{p.nom}</text>}
        </g>
      ))}
      {placer && graduations.map((v) => (
        <rect key={`z${v}`} x={x(v) - pasPx / 2} y={8} width={pasPx} height={H - 16} className={survol ? 'droite-zone' : 'droite-zone-muette'} onClick={() => placer(v)}>
          <title>Poser ici</title>
        </rect>
      ))}
    </svg>
  )
}

// ───────────── Texte avec fractions ─────────────

/** Affiche un texte en dessinant les fractions écrites « ‹3/4› » (voir frac() dans moteur/nombres) avec un trait horizontal. */
export function Riche({ texte }: { texte: string }) {
  if (!texte.includes('‹')) return <>{texte}</>
  return (
    <>
      {texte.split(/(‹[^‹›]+›)/).map((m, i) => {
        const f = /^‹([^/]+)\/([^/]+)›$/.exec(m)
        return f ? <span key={i} className="frac"><span>{f[1]}</span><span>{f[2]}</span></span> : m
      })}
    </>
  )
}
/** Le même texte sans dessin : « ‹3/4› » devient « 3/4 » (pour les listes et les tableaux de suivi). */
export const plat = (t: string) => t.replace(/‹([^‹›]+)›/g, '$1')

// ───────────── Petits éléments ─────────────

export function Barre({ valeur, max, couleur = 'var(--cyan)' }: { valeur: number; max: number; couleur?: string }) {
  return (
    <div className="barre"><div style={{ width: `${Math.min(100, (100 * valeur) / Math.max(1, max))}%`, background: couleur }} /></div>
  )
}

export const NIVEAUX = [
  { nom: 'Pas encore travaillé', classe: 'n0' },
  { nom: 'En cours', classe: 'n1' },
  { nom: 'Acquis', classe: 'n2' },
  { nom: 'Maîtrisé', classe: 'n3' },
]

export function Pastille({ niveau }: { niveau: number }) {
  return <span className={`pastille ${NIVEAUX[niveau].classe}`} title={NIVEAUX[niveau].nom} />
}
