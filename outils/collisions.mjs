import { createServer } from 'vite'
const s = await createServer({ root: process.cwd(), server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', cacheDir: 'node_modules/.vite-controle', optimizeDeps: { noDiscovery: true, include: [] } })
const { CHAPITRES_MATHS } = await s.ssrLoadModule('/src/contenu/maths/registre.ts')
const { ERREURS_COMMUNES } = await s.ssrLoadModule('/src/contenu/outils.ts')
const vus = {}
const noter = (genre, cle, chap) => { const k = `${genre}:${cle}`; (vus[k] ??= []).push(chap) }
for (const c of CHAPITRES_MATHS) {
  for (const k of Object.keys(c.erreurs)) if (!(k in ERREURS_COMMUNES)) noter('erreur', k, c.id)
  for (const k of Object.keys(c.manipulations)) noter('manipulation', k, c.id)
  for (const k of Object.keys(c.fiches)) noter('fiche', k, c.id)
  for (const k of Object.keys(c.cartes)) noter('carte', k, c.id)
  for (const m of c.missions) noter('mission', m.id, c.id)
  for (const k of Object.keys(c.parObjectif)) noter('objectif', k, c.id)
}
const doubles = Object.entries(vus).filter(([, l]) => l.length > 1)
console.log(doubles.length ? doubles.map(([k, l]) => `${k} : ${l.join(', ')}`).join('\n') : 'aucune collision')
const redef = CHAPITRES_MATHS.flatMap((c) => Object.keys(c.erreurs).filter((k) => k in ERREURS_COMMUNES).map((k) => `${c.id}:${k}`))
console.log('étiquettes communes redéfinies :', redef.join(' ') || 'aucune')
console.log(CHAPITRES_MATHS.map((c) => `${c.id}: ${c.missions.length} missions, ${Object.keys(c.manipulations).length} manip., ${Object.keys(c.fiches).length} fiches, image ${c.image}`).join('\n'))
await s.close()
