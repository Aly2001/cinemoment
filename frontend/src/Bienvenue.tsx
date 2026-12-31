import { useEffect, useState } from 'react'
import type { MaNote } from './Notation'
import { titreLisible, Vignette, type Film } from './Vignette'

const OBJECTIF = 10

export function Bienvenue({ pseudo, notes, surChangement, surFin, surExpiration }: {
  pseudo: string
  notes: MaNote[]
  surChangement: () => Promise<void>
  surFin: () => void
  surExpiration: () => void
}) {
  const [films, setFilms] = useState<Film[]>([])
  const [erreur, setErreur] = useState('')
  const [enCours, setEnCours] = useState<number | null>(null)

  useEffect(() => {
    fetch('/api/films-depart')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setFilms)
      .catch(() => setErreur('Les films sont indisponibles. Tu peux passer cette étape.'))
  }, [])

  // Ni contexte ni date ici : on ne les invente pas, on enregistre « inconnu ».
  async function noter(film: Film, note: number, dejaDonnee: boolean) {
    setErreur('')
    setEnCours(film.id)
    try {
      const reponse = dejaDonnee
        ? await fetch(`/api/notes/${film.id}/inconnu`, { method: 'DELETE' })
        : await fetch('/api/notes', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ film_id: film.id, contexte: 'inconnu', note }),
        })
      if (reponse.status === 401) return surExpiration()
      if (!reponse.ok) return setErreur("La note n'a pas été enregistrée. Réessaie dans un instant.")
      await surChangement()
    } catch {
      setErreur('Le serveur ne répond pas. Réessaie dans un instant.')
    } finally {
      setEnCours(null)
    }
  }

  const nombre = notes.length
  const pret = nombre >= OBJECTIF

  return (
    <div className="application bienvenue">
      <header className="barre"><span className="marque">CinéMoment</span></header>
      <main>
        <section className="bandeau">
          <h1>Bienvenue {pseudo}, quels films as-tu vus ?</h1>
          <p>Donne des étoiles aux films que tu connais, même à ceux que tu n'as pas aimés. Laisse les autres vides.</p>
        </section>
        <div className="grille">
          {films.map((f) => {
            const donnee = notes.find((n) => n.film_id === f.id)?.note ?? 0
            return (
              <div key={f.id}>
                <Vignette film={f} />
                <div className="etoiles" role="group" aria-label={`Ta note pour ${titreLisible(f.titre)}`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} className={n <= donnee ? 'pleine' : ''} disabled={enCours === f.id}
                      aria-label={`${n} sur 5`} aria-pressed={n === donnee}
                      onClick={() => noter(f, n, n === donnee)}>★</button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </main>

      <div className="progression">
        <div>
          <span role="status">{pret ? `${nombre} films notés, c'est parfait.` : `${nombre} film${nombre > 1 ? 's' : ''} sur ${OBJECTIF}`}</span>
          <progress value={Math.min(nombre, OBJECTIF)} max={OBJECTIF} aria-label="Progression" />
          {erreur && <p role="alert">{erreur}</p>}
          <button className={pret ? '' : 'secondaire'} onClick={surFin}>
            {pret ? 'Voir mes conseils' : nombre ? 'Continuer sans finir' : 'Passer cette étape'}
          </button>
        </div>
      </div>
    </div>
  )
}
