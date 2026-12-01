// Contrôle automatique d'un chapitre : chaque générateur de questions est essayé des centaines de fois,
// les missions sont relues, et des exemples de questions sont écrits dans outils/echantillons/ pour relecture.
//
// Usage :  node outils/verifier.mjs <dossier du chapitre> [autre dossier…]      (ex. : node outils/verifier.mjs relatifs)
//          node outils/verifier.mjs --tous
// Le programme se termine en erreur (code 1) s'il reste au moins une erreur.

import { createServer } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const MATHS = path.join(RACINE, 'src/contenu/maths')
const TIRAGES = 150

const args = process.argv.slice(2)
const dossiers = args.includes('--tous')
  ? fs.readdirSync(MATHS).filter((d) => fs.existsSync(path.join(MATHS, d, 'index.ts')))
  : args.filter((a) => !a.startsWith('--'))
if (dossiers.length === 0) { console.error('Usage : node outils/verifier.mjs <dossier> | --tous'); process.exit(2) }

const serveur = await createServer({ root: RACINE, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', cacheDir: 'node_modules/.vite-controle', optimizeDeps: { noDiscovery: true, include: [] } })
const charger = (chemin) => serveur.ssrLoadModule(chemin)
const { tirer, ERREURS_COMMUNES } = await charger('/src/contenu/outils.ts')
const { lire } = await charger('/src/moteur/nombres.ts')
const React = await import('react')
const { renderToString } = await import('react-dom/server')
const { FigureVue } = await charger('/src/ui/figures.tsx')
/** Essaie de dessiner un composant (sans navigateur) : attrape les plantages à l'affichage. */
const dessiner = (composant, proprietes) => { renderToString(React.createElement(composant, proprietes)) }
const programme = JSON.parse(fs.readFileSync(path.join(MATHS, 'programme.json'), 'utf8'))
const chapitresOfficiels = Object.fromEntries(programme.flatMap((p) => p.chapitres.map((c) => [c.id, c])))

const imageExiste = (nom) => fs.existsSync(path.join(RACINE, 'public/images', nom.startsWith('ia-') ? `ia/${nom.slice(3)}.jpg` : `reel/${nom}.jpg`))
const plat = (t) => String(t).replace(/‹([^‹›]+)›/g, '$1')

let totalErreurs = 0

for (const dossier of dossiers) {
  const erreurs = new Map(), alertes = new Map()
  // Les messages qui ne diffèrent que par l'exemple cité sont regroupés : on garde le premier exemple et on compte.
  const noter = (carte, msg) => {
    const cle = msg.replace(/«[^»]*»/g, '«…»').replace(/\(bonne réponse[^)]*\)/, '')
    const deja = carte.get(cle)
    carte.set(cle, deja ? { msg: deja.msg, n: deja.n + 1 } : { msg, n: 1 })
  }
  const E = (msg) => noter(erreurs, msg), A = (msg) => noter(alertes, msg)
  console.log(`\n══════ ${dossier} ══════`)

  let C
  try {
    C = (await charger(`/src/contenu/maths/${dossier}/index.ts`)).CHAPITRE
  } catch (e) {
    console.log(`  ERREUR  le chapitre ne se charge pas : ${e.message.split('\n')[0]}`)
    totalErreurs++
    continue
  }
  if (!C) { console.log('  ERREUR  index.ts n\'exporte pas CHAPITRE'); totalErreurs++; continue }
  const officiel = chapitresOfficiels[C.id]
  if (!officiel) { E(`identifiant de chapitre inconnu du programme : ${C.id}`) }
  const objectifs = officiel ? officiel.objectifs.map((o) => o.id) : []
  const etiquettes = new Set([...Object.keys(ERREURS_COMMUNES), ...Object.keys(C.erreurs)])
  const demandes = (() => { try { return JSON.parse(fs.readFileSync(path.join(MATHS, dossier, 'images.json'), 'utf8')).map((i) => i.nom) } catch { return [] } })()
  const creditsNouveaux = (() => { try { return JSON.parse(fs.readFileSync(path.join(MATHS, dossier, 'credits.json'), 'utf8')).map((i) => i.fichier.replace(/\.jpg$/, '')) } catch { return [] } })()
  const imageOk = (nom) => imageExiste(nom) || demandes.includes(nom) || creditsNouveaux.includes(nom)

  // ── Objectifs, automatismes, noms courts
  for (const o of objectifs) if (!C.parObjectif[o]?.length) E(`objectif officiel sans générateur : ${o}`)
  if (C.automatismes.length < 1 || C.automatismes.length > 3) A(`${C.automatismes.length} automatisme(s) : on en attend 1 à 3`)
  for (const a of C.automatismes) if (!C.parObjectif[a]?.length) E(`automatisme sans générateur : ${a}`)
  for (const o of Object.keys(C.parObjectif)) {
    if (!o.startsWith(`${C.id}.`)) E(`objectif mal nommé (doit commencer par « ${C.id}. ») : ${o}`)
    if (!objectifs.includes(o) && !C.automatismes.includes(o)) E(`objectif inconnu du programme et absent des automatismes : ${o}`)
    if (!C.nomsCourts[o]) E(`nom court manquant : ${o}`)
    else if (C.nomsCourts[o].length > 46) A(`nom court trop long (${C.nomsCourts[o].length} caractères) : ${C.nomsCourts[o]}`)
    for (const g of C.parObjectif[o]) if (!C.generateurs[g]) E(`générateur inconnu « ${g} » pour ${o}`)
  }
  for (const g of Object.keys(C.generateurs)) if (!Object.values(C.parObjectif).some((l) => l.includes(g))) A(`générateur jamais utilisé : ${g}`)

  // ── Questions
  const textes = (q) => [q.consigne, q.calcul, q.attendu, q.explication, q.indice, ...(q.choix ?? [])].filter((t) => t !== undefined)
  const sorties = []
  function controler(q, ou) {
    for (const champ of ['consigne', 'attendu', 'explication']) if (typeof q[champ] !== 'string' || !q[champ].trim()) return E(`${ou} : champ « ${champ} » vide`)
    for (const t of textes(q)) {
      if (typeof t !== 'string') { E(`${ou} : un texte n'est pas une chaîne`); continue }
      if (/undefined|NaN|\[object|Infinity|null/.test(t)) E(`${ou} : texte cassé « ${t.slice(0, 70)} »`)
      if (/\d\.\d/.test(t)) E(`${ou} : nombre écrit avec un point au lieu d'une virgule « ${t.slice(0, 70)} »`)
      if (/(^|[\s(=×+])-\d/.test(t)) A(`${ou} : signe moins écrit avec un tiret « ${t.slice(0, 60)} » (utiliser fmt/nb)`)
      if (/ {2,}/.test(t)) A(`${ou} : double espace « ${t.slice(0, 60)} »`)
      if ((t.match(/‹/g) ?? []).length !== (t.match(/›/g) ?? []).length) E(`${ou} : fraction mal écrite « ${t.slice(0, 60)} »`)
    }
    const sol = q.solution ?? (q.kind === 'nombre' || q.kind === 'droite-lire' ? (q.unite && q.attendu.endsWith(q.unite) ? q.attendu.slice(0, -q.unite.length).trim() : q.attendu) : q.attendu)
    let v
    try { v = q.verifier(sol) } catch (e) { return E(`${ou} : verifier() plante (${e.message})`) }
    if (!v?.ok) return E(`${ou} : la bonne réponse « ${sol} » est refusée (ajouter « solution » ?)`)
    const refuse = (rep) => {
      let w
      try { w = q.verifier(rep) } catch (e) { return E(`${ou} : verifier() plante sur « ${rep} » (${e.message})`) }
      if (w.ok) return E(`${ou} : la mauvaise réponse « ${rep} » est acceptée (bonne réponse : ${sol})`)
      if (!w.err) E(`${ou} : mauvaise réponse sans étiquette d'erreur`)
      else if (!etiquettes.has(w.err)) E(`${ou} : étiquette d'erreur inconnue « ${w.err} »`)
    }
    switch (q.kind) {
      case 'nombre': case 'droite-lire': {
        const n = lire(sol)
        if (n === null) return E(`${ou} : la solution « ${sol} » n'est pas un nombre`)
        refuse(String(n + 1)); refuse(String(n === 0 ? 7 : n * 10)); refuse('abc')
        if (q.kind === 'droite-lire' && !q.droite) E(`${ou} : droite absente`)
        break
      }
      case 'droite-placer': if (!q.droite) E(`${ou} : droite absente`); else refuse(String(lire(sol) + q.droite.pas)); break
      case 'qcm':
        if (!q.choix || q.choix.length < 2) return E(`${ou} : moins de deux choix`)
        if (new Set(q.choix).size !== q.choix.length) E(`${ou} : choix en double (${q.choix.join(' | ')})`)
        if (!q.choix.includes(sol)) E(`${ou} : la solution « ${sol} » n'est pas dans les choix`)
        for (const c of q.choix) if (c !== sol) refuse(c)
        break
      case 'multi': {
        if (!q.choix || q.choix.length < 3) return E(`${ou} : moins de trois choix`)
        if (new Set(q.choix).size !== q.choix.length) E(`${ou} : choix en double`)
        const bons = sol.split('|')
        for (const b of bons) if (!q.choix.includes(b)) E(`${ou} : « ${b} » n'est pas dans les choix`)
        if (bons.length === q.choix.length) A(`${ou} : toutes les réponses sont bonnes`)
        refuse(q.choix.find((c) => !bons.includes(c)) ?? ''); if (bons.length > 1) refuse(bons[0])
        break
      }
      case 'ordre':
        if (!q.nombres || q.nombres.length < 3) return E(`${ou} : moins de trois nombres à ranger`)
        if (new Set(q.nombres).size !== q.nombres.length) E(`${ou} : nombres en double`)
        refuse(sol.split(';').reverse().join(';'))
        break
      case 'fraction': refuse('1/999'); refuse('abc'); break
      case 'texte': refuse('zzz'); refuse('0,123456'); break
      case 'point': {
        if (!q.figure || !(q.figure.type === 'repere' || (q.figure.type === 'geo' && q.figure.grille))) return E(`${ou} : une question « point » demande une figure « repere » ou « geo » avec grille`)
        const [x, y] = sol.split(';').map(Number)
        if (!Number.isFinite(x) || !Number.isFinite(y)) return E(`${ou} : solution « ${sol} » illisible (attendu « x;y »)`)
        refuse(`${x + 1};${y}`); refuse(`${x};${y - 1}`)
        break
      }
      default: E(`${ou} : façon de répondre inconnue « ${q.kind} »`)
    }
    if (q.figure) {
      const nombres = JSON.stringify(q.figure)
      if (/null|NaN/.test(nombres)) E(`${ou} : figure avec une coordonnée invalide`)
      if (q.figure.type === 'photo' && !imageOk(q.figure.nom)) E(`${ou} : photo inconnue « ${q.figure.nom} »`)
      try { dessiner(FigureVue, { figure: q.figure }) } catch (e) { E(`${ou} : la figure ne se dessine pas (${e.message.split('\n')[0]})`) }
    }
  }

  let nbQuestions = 0
  for (const [obj, gens] of Object.entries(C.parObjectif)) {
    for (const g of gens) {
      if (!C.generateurs[g]) continue
      for (const niveau of [1, 2, 3]) {
        const vues = new Set(), exemples = []
        for (let i = 0; i < TIRAGES; i++) {
          let q
          try { q = tirer(C.generateurs, C.parObjectif, obj, niveau, g) } catch (e) { E(`${g} (niveau ${niveau}, ${obj}) : le générateur plante (${e.message})`); break }
          nbQuestions++
          controler(q, `${g} niv.${niveau}`)
          const cle = JSON.stringify([q.consigne, q.calcul, q.figure, q.droite, q.nombres, q.choix])
          if (!vues.has(cle) && exemples.length < 3) exemples.push(q)
          vues.add(cle)
        }
        if (vues.size < 4) A(`${g} niv.${niveau} (${obj}) : seulement ${vues.size} question(s) différente(s) sur ${TIRAGES} tirages`)
        for (const q of exemples) {
          sorties.push(`[${obj} · ${g} · niveau ${niveau} · ${q.kind}${q.figure ? ` · figure ${q.figure.type}` : ''}]`)
          sorties.push(`  Q : ${plat(q.consigne)}${q.calcul ? `   ⟶   ${plat(q.calcul)}` : ''}${q.unite ? `   (unité : ${q.unite})` : ''}`)
          if (q.choix) sorties.push(`  choix : ${q.choix.map(plat).join('  |  ')}`)
          if (q.nombres) sorties.push(`  à ranger : ${q.nombres.join(' ; ')}`)
          if (q.figure && q.figure.type !== 'geo') sorties.push(`  figure : ${JSON.stringify(q.figure).slice(0, 300)}`)
          sorties.push(`  R : ${plat(q.attendu)}${q.solution ? `   [solution : ${q.solution}]` : ''}`)
          sorties.push(`  E : ${plat(q.explication)}${q.indice ? `\n  indice : ${plat(q.indice)}` : ''}`, '')
        }
      }
    }
  }

  // ── Test de départ
  try {
    const t = C.test()
    if (t.length < 6 || t.length > 12) A(`test de départ : ${t.length} questions (on en attend 8 à 10)`)
    t.forEach((q, i) => controler(q, `test de départ, question ${i + 1}`))
  } catch (e) { E(`le test de départ plante : ${e.message}`) }

  // ── Missions
  const ids = new Set()
  const travailles = new Set()
  const prefixe = C.missions[0]?.id.replace(/-\d+$/, '')
  C.missions.forEach((m, i) => {
    const ou = `mission ${m.id}`
    if (ids.has(m.id)) E(`${ou} : identifiant en double`); ids.add(m.id)
    if (m.id !== `${prefixe}-${i + 1}` || m.numero !== i + 1) E(`${ou} : les missions doivent s'appeler ${prefixe}-1, ${prefixe}-2… et être numérotées dans l'ordre`)
    if (!imageOk(m.image)) E(`${ou} : image inconnue « ${m.image} »`)
    for (const o of m.objectifs) if (!C.parObjectif[o]) E(`${ou} : objectif inconnu ${o}`)
    const types = m.etapes.map((e) => e.type)
    for (const t of ['recit', 'retenir', 'entrainement']) if (!types.includes(t)) E(`${ou} : étape « ${t} » absente`)
    if (types[0] !== 'recit') A(`${ou} : une mission commence d'habitude par un récit`)
    if (!types.some((t) => ['ecrit', 'oral', 'conjecture', 'papier'].includes(t))) A(`${ou} : aucun défi d'expression (écrit, oral, conjecture ou papier)`)
    for (const e of m.etapes) {
      if (e.type === 'recit' && !imageOk(e.image)) E(`${ou} : image de récit inconnue « ${e.image} »`)
      if (e.type === 'decouverte' && !C.manipulations[e.widget]) E(`${ou} : manipulation inconnue « ${e.widget} »`)
      if (e.type === 'entrainement') for (const o of e.objectifs) { if (!C.parObjectif[o]) E(`${ou} : entraînement sur un objectif inconnu ${o}`); travailles.add(o) }
      if (e.type === 'papier' && !C.fiches[e.fiche]) E(`${ou} : fiche inconnue « ${e.fiche} »`)
      if (e.type === 'carte' && !C.cartes[e.id]) E(`${ou} : carte inconnue « ${e.id} »`)
      if (e.type === 'conjecture' && !e.vraie && !e.contre) E(`${ou} : conjecture fausse sans fonction « contre »`)
      if (['retenir', 'ecrit', 'oral', 'papier'].includes(e.type)) { if (ids.has(`${e.type}:${e.id}`)) E(`${ou} : identifiant d'étape en double « ${e.id} »`); ids.add(`${e.type}:${e.id}`) }
      for (const t of [e.titre, e.consigne, e.enonce, ...(e.texte ?? []), ...(e.points ?? []), ...(e.exemples ?? []), ...(e.attendus ?? []), ...(e.grille ?? [])].filter(Boolean)) {
        if (/undefined|NaN|\[object/.test(t)) E(`${ou} : texte cassé « ${t.slice(0, 60)} »`)
        if (/\d\.\d/.test(t)) E(`${ou} : nombre écrit avec un point « ${t.slice(0, 60)} »`)
      }
    }
  })
  // ── Manipulations, fiches, figures des leçons : on vérifie qu'elles s'affichent sans planter
  for (const [nom, W] of Object.entries(C.manipulations)) try { dessiner(W, { onFait() {} }) } catch (e) { E(`manipulation « ${nom} » : plante à l'affichage (${e.message.split('\n')[0]})`) }
  for (const [nom, f] of Object.entries(C.fiches)) try { dessiner(f.vue, {}) } catch (e) { E(`fiche « ${nom} » : plante à l'affichage (${e.message.split('\n')[0]})`) }
  for (const m of C.missions) for (const e of m.etapes) if (e.type === 'retenir' && e.figure) try { dessiner(FigureVue, { figure: e.figure }) } catch (err) { E(`mission ${m.id} : la figure de la leçon ne se dessine pas (${err.message.split('\n')[0]})`) }
  if (Object.keys(C.manipulations).length < Math.min(2, C.missions.length)) A(`${Object.keys(C.manipulations).length} manipulation(s) pour ${C.missions.length} missions`)
  for (const o of objectifs) if (!travailles.has(o)) E(`objectif officiel jamais entraîné dans une mission : ${o}`)
  for (const c of Object.values(C.cartes)) if (!imageOk(c.image)) E(`carte ${c.id} : image inconnue « ${c.image} »`)
  if (!imageOk(C.image)) E(`image d'en-tête du chapitre inconnue « ${C.image} »`)
  for (const k of [...Object.keys(C.manipulations), ...Object.keys(C.fiches), ...Object.keys(C.cartes)]) if (!k.startsWith(`${prefixe}-`) && dossier !== 'relatifs') A(`« ${k} » devrait commencer par « ${prefixe}- » pour ne pas entrer en collision avec un autre chapitre`)
  for (const k of Object.keys(C.erreurs)) if (!k.startsWith(`${prefixe}-`) && !(k in ERREURS_COMMUNES) && dossier !== 'relatifs') A(`étiquette d'erreur « ${k} » sans le préfixe « ${prefixe}- »`)

  fs.mkdirSync(path.join(RACINE, 'outils/echantillons'), { recursive: true })
  fs.writeFileSync(path.join(RACINE, 'outils/echantillons', `${dossier}.txt`), sorties.join('\n'))

  const lister = (titre, carte) => [...carte.values()].slice(0, 80).forEach(({ msg, n }) => console.log(`  ${titre}  ${msg}${n > 1 ? `   (×${n})` : ''}`))
  lister('ERREUR', erreurs); lister('alerte', alertes)
  console.log(`  ${C.missions.length} missions · ${Object.keys(C.generateurs).length} générateurs · ${objectifs.length} objectifs officiels · ${nbQuestions} questions essayées · ${erreurs.size} erreur(s), ${alertes.size} alerte(s)`)
  console.log(`  Exemples de questions : outils/echantillons/${dossier}.txt`)
  totalErreurs += erreurs.size
}

await serveur.close()
process.exit(totalErreurs ? 1 : 0)
