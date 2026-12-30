import { useEffect, useRef, useState } from 'react'
import { titreLisible, type Film } from './Vignette'

export type Contexte = 'seul' | 'couple' | 'famille' | 'amis'
export type MaNote = {
  film_id: number; contexte: Contexte; vu_le: string; note: number
  titre: string; annee: number | null; genres: string
}

export const CONTEXTES: Record<Contexte, string> = {
  seul: 'Seul', couple: 'En couple', famille: 'En famille', amis: 'Entre amis',
}

function aujourdhui() {
  const d = new Date()
  const deuxChiffres = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${deuxChiffres(d.getMonth() + 1)}-${deuxChiffres(d.getDate())}`
}

export function Notation({ film, notesDuFilm, contexteAuDepart, surFermer, surChangement, surExpiration }: {
  film: Film
  notesDuFilm: MaNote[]
  contexteAuDepart: Contexte
  surFermer: () => void
  surChangement: () => void
  surExpiration: () => void
}) {
  const fenetre = useRef<HTMLDialogElement>(null)
  const depart = notesDuFilm.find((n) => n.contexte === contexteAuDepart)
  const [contexte, setContexte] = useState<Contexte>(contexteAuDepart)
  const [note, setNote] = useState(depart?.note ?? 0)
  const [vuLe, setVuLe] = useState(depart?.vu_le ?? aujourdhui())
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const existante = notesDuFilm.find((n) => n.contexte === contexte)

  useEffect(() => { fenetre.current?.showModal() }, [])

  // Une note par contexte : changer de contexte affiche l'autre case du tenseur.
  function choisirContexte(nouveau: Contexte) {
    const deja = notesDuFilm.find((n) => n.contexte === nouveau)
    setContexte(nouveau)
    setNote(deja?.note ?? 0)
    setVuLe(deja?.vu_le ?? aujourdhui())
    setErreur('')
  }

  async function envoyer(route: string, options: RequestInit) {
    setErreur('')
    setEnvoi(true)
    try {
      const reponse = await fetch(`/api/${route}`, options)
      if (reponse.status === 401) return surExpiration()
      if (!reponse.ok) return setErreur("La note n'a pas été enregistrée. Vérifie la date et réessaie.")
      surChangement()
    } catch {
      setErreur('Le serveur ne répond pas. Réessaie dans un instant.')
    } finally {
      setEnvoi(false)
    }
  }

  function enregistrer() {
    if (!note) return setErreur('Choisis une note de 1 à 5 étoiles.')
    envoyer('notes', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ film_id: film.id, contexte, vu_le: vuLe, note }),
    })
  }

  return (
    <dialog ref={fenetre} className="notation" aria-labelledby="titre-notation" onClose={surFermer}>
      <form onSubmit={(e) => { e.preventDefault(); enregistrer() }}>
        <div>
          <h2 id="titre-notation">{titreLisible(film.titre)}</h2>
          <p className="discret">{film.annee}</p>
        </div>

        <fieldset>
          <legend>Avec qui l'as-tu vu ?</legend>
          <div className="choix">
            {(Object.keys(CONTEXTES) as Contexte[]).map((c) => (
              <label key={c}>
                <input type="radio" name="contexte" checked={contexte === c} onChange={() => choisirContexte(c)} />
                <span>{CONTEXTES[c]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Ta note</legend>
          <div className="etoiles">
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className={n <= note ? 'pleine' : ''}>
                <input type="radio" name="note" checked={note === n} onChange={() => setNote(n)}
                  aria-label={`${n} sur 5`} />
                <span aria-hidden="true">★</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="date">Vu le
          <input type="date" value={vuLe} max={aujourdhui()} required onChange={(e) => setVuLe(e.target.value)} />
        </label>

        {erreur && <p role="alert">{erreur}</p>}
        <div className="actions">
          <button disabled={envoi}>{existante ? 'Modifier ma note' : 'Enregistrer ma note'}</button>
          <button type="button" className="secondaire" onClick={() => fenetre.current?.close()}>Annuler</button>
          {existante && (
            <button type="button" className="lien" disabled={envoi}
              onClick={() => envoyer(`notes/${film.id}/${contexte}`, { method: 'DELETE' })}>
              Retirer ma note
            </button>
          )}
        </div>
      </form>
    </dialog>
  )
}
