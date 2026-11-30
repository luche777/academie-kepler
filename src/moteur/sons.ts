// Petits sons fabriqués par le navigateur (aucun fichier audio à charger).

let ctx: AudioContext | null = null

function note(freq: number, debut: number, duree: number, type: OscillatorType = 'sine', volume = 0.12) {
  try {
    ctx ??= new AudioContext()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.value = freq
    const t = ctx.currentTime + debut
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(volume, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.001, t + duree)
    o.connect(g).connect(ctx.destination)
    o.start(t)
    o.stop(t + duree + 0.05)
  } catch {
    /* pas de son : sans importance */
  }
}

export const sons = {
  juste: () => { note(660, 0, 0.14); note(880, 0.1, 0.22) },
  faux: () => { note(220, 0, 0.25, 'triangle', 0.1) },
  clic: () => { note(520, 0, 0.06, 'sine', 0.05) },
  victoire: () => { [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.12, 0.3)) },
  annihilation: () => { note(900, 0, 0.08, 'square', 0.04); note(300, 0.05, 0.2, 'sine', 0.08) },
}
