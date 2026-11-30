import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/fredoka/500.css'
import '@fontsource/fredoka/600.css'
import '@fontsource/nunito/400.css'
import '@fontsource/nunito/700.css'
import '@fontsource/nunito/800.css'
import './styles.css'
import App from './App'

/**
 * Typographie française : une espace insécable avant « : ; ? ! » et à l'intérieur des guillemets,
 * pour qu'un signe de ponctuation ne se retrouve jamais seul en début de ligne.
 */
function soignerLaTypographie(racine: HTMLElement) {
  const corriger = (n: Node) => {
    if (n.nodeType === Node.TEXT_NODE) {
      if (n.parentElement?.closest('textarea, input, script, style')) return
      const avant = n.nodeValue ?? ''
      const apres = avant.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
      if (apres !== avant) n.nodeValue = apres
    } else n.childNodes.forEach(corriger)
  }
  new MutationObserver((changements) => {
    for (const c of changements) {
      if (c.type === 'characterData') corriger(c.target)
      c.addedNodes.forEach(corriger)
    }
  }).observe(racine, { childList: true, subtree: true, characterData: true })
}

soignerLaTypographie(document.getElementById('root')!)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
