// Les enregistrements de voix sont gardés dans le navigateur (IndexedDB), à part de la mémoire principale.

function ouvrir(): Promise<IDBDatabase> {
  return new Promise((ok, ko) => {
    const r = indexedDB.open('academie-kepler-voix', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('oraux')
    r.onsuccess = () => ok(r.result)
    r.onerror = () => ko(r.error)
  })
}

export async function sauverAudio(id: string, son: Blob): Promise<void> {
  const db = await ouvrir()
  await new Promise<void>((ok, ko) => {
    const t = db.transaction('oraux', 'readwrite')
    t.objectStore('oraux').put(son, id)
    t.oncomplete = () => ok()
    t.onerror = () => ko(t.error)
  })
}

export async function lireAudio(id: string): Promise<Blob | null> {
  const db = await ouvrir()
  return new Promise((ok) => {
    const r = db.transaction('oraux').objectStore('oraux').get(id)
    r.onsuccess = () => ok((r.result as Blob) ?? null)
    r.onerror = () => ok(null)
  })
}
