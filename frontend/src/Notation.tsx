import { useEffect, useRef, useState } from 'react'
import { titreLisible, type Film } from './Vignette'

export type Contexte = 'seul' | 'couple' | 'famille' | 'amis'
// 'inconnu' : note donnée à l'inscription, sans contexte ni date.
export type ContexteNote = Contexte | 'inconnu'
export type MaNote = {
  film_id: number; contexte: ContexteNote; vu_le: string | null; note: number
  titre: string; annee: number | null; genres: string
}

export const CONTEXTES: Record<Contexte, string> = {
  seul: 'Seul', couple: 'En couple', famille: 'En famille', amis: 'Entre amis',
}

export const nomContexte = (c: ContexteNote) => (c === 'inconnu' ? 'Contexte non précisé' : CONTEXTES[c])

function dateIlYA(jours: number) {
  const d = new Date()
  d.setDate(d.getDate() - jours)
  const deuxChiffres = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${deuxChiffres(d.getMonth() + 1)}-${deuxChiffres(d.getDate())}`
}

export function Notation({ film, notesDuFilm, contexteAuDepart, surFermer, surChangement, surExpiration }: {
  film: Film
  notesDuFilm: MaNote[]
  contexteAuDepart?: ContexteNote
  surFermer: () => void
  // note vaut null quand elle vient d'être retirée.
  surChangement: (contexte: ContexteNote, note: number | null) => void
  surExpiration: () => void
}) {
  const fenetre = useRef<HTMLDialogElement>(null)
  const depart = notesDuFilm.find((n) => n.contexte === contexteAuDepart)
  const [contexte, setContexte] = useState<ContexteNote | null>(contexteAuDepart ?? null)
  const [note, setNote] = useState(depart?.note ?? 0)
  const [vuLe, setVuLe] = useState(depart?.vu_le ?? '')
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const existante = notesDuFilm.find((n) => n.contexte === contexte)

  useEffect(() => { fenetre.current?.showModal() }, [])

  // Rien n'est rempli d'avance : une valeur par défaut créerait un faux contexte.
  // Une note par contexte : changer de contexte affiche l'autre case du tenseur.
  function choisirContexte(nouveau: Contexte) {
    const deja = notesDuFilm.find((n) => n.contexte === nouveau)
    setContexte(nouveau)
    // Les étoiles données à l'inscription restent quand on précise le contexte.
    if (deja || (existante && existante.contexte !== 'inconnu')) {
      setNote(deja?.note ?? 0)
      setVuLe(deja?.vu_le ?? '')
    }
    setErreur('')
  }

  async function envoyer(route: string, options: RequestInit, avec: ContexteNote, nouvelle: number | null) {
    setErreur('')
    setEnvoi(true)
    try {
      const reponse = await fetch(`/api/${route}`, options)
      if (reponse.status === 401) return surExpiration()
      if (!reponse.ok) return setErreur("La note n'a pas été enregistrée. Vérifie la date et réessaie.")
      surChangement(avec, nouvelle)
    } catch {
      setErreur('Le serveur ne répond pas. Réessaie dans un instant.')
    } finally {
      setEnvoi(false)
    }
  }

  function enregistrer() {
    if (!contexte || contexte === 'inconnu') return setErreur("Dis avec qui tu l'as vu.")
    if (!note) return setErreur('Choisis une note de 1 à 5 étoiles.')
    if (!vuLe) return setErreur('Choisis le jour où tu as vu le film.')
    envoyer('notes', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ film_id: film.id, contexte, vu_le: vuLe, note }),
    }, contexte, note)
  }

  return (
    <dialog ref={fenetre} className="notation" aria-labelledby="titre-notation" onClose={surFermer}>
      <form onChange={() => setErreur('')} onSubmit={(e) => { e.preventDefault(); enregistrer() }}>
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

        <fieldset>
          <legend>Quel jour l'as-tu vu ?</legend>
          <div className="choix">
            {[["Aujourd'hui", 0], ['Hier', 1]].map(([nom, jours]) => (
              <label key={nom}>
                <input type="radio" name="raccourci" checked={vuLe === dateIlYA(Number(jours))}
                  onChange={() => setVuLe(dateIlYA(Number(jours)))} />
                <span>{nom}</span>
              </label>
            ))}
            <input type="date" aria-label="Autre date" value={vuLe} max={dateIlYA(0)}
              onChange={(e) => setVuLe(e.target.value)} />
          </div>
        </fieldset>

        {erreur && <p role="alert">{erreur}</p>}
        <div className="actions">
          <button disabled={envoi}>{existante ? 'Modifier ma note' : 'Enregistrer ma note'}</button>
          <button type="button" className="secondaire" onClick={() => fenetre.current?.close()}>Annuler</button>
          {existante && (
            <button type="button" className="lien" disabled={envoi}
              onClick={() => envoyer(`notes/${film.id}/${existante.contexte}`, { method: 'DELETE' }, existante.contexte, null)}>
              Retirer ma note
            </button>
          )}
        </div>
      </form>
    </dialog>
  )
}
