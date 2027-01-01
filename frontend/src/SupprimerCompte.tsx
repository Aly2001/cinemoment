import { useEffect, useRef, useState } from 'react'

// La suppression est définitive : on redemande le mot de passe.
export function SupprimerCompte({ surFermer, surSuppression, surExpiration }: {
  surFermer: () => void
  surSuppression: () => void
  surExpiration: () => void
}) {
  const fenetre = useRef<HTMLDialogElement>(null)
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => { fenetre.current?.showModal() }, [])

  async function supprimer(formulaire: FormData) {
    setErreur('')
    setEnvoi(true)
    try {
      const reponse = await fetch('/api/compte/suppression', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mot_de_passe: formulaire.get('mot_de_passe') }),
      })
      if (reponse.ok) return surSuppression()
      if (reponse.status === 401) return surExpiration()
      if (reponse.status === 403) setErreur('Mot de passe incorrect.')
      else if (reponse.status === 429) setErreur("Trop d'essais. Attends une minute.")
      else setErreur("Le compte n'a pas été supprimé. Réessaie dans un instant.")
    } catch {
      setErreur('Le serveur ne répond pas. Réessaie dans un instant.')
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <dialog ref={fenetre} className="notation" aria-labelledby="titre-suppression" onClose={surFermer}>
      <form onSubmit={(e) => { e.preventDefault(); supprimer(new FormData(e.currentTarget)) }}>
        <div>
          <h2 id="titre-suppression">Supprimer ton compte ?</h2>
          <p className="discret">Ton e-mail, ton pseudo et toutes tes notes seront effacés du site. On ne peut pas revenir en arrière.</p>
        </div>
        <label>Ton mot de passe
          <input name="mot_de_passe" type="password" autoComplete="current-password" required maxLength={128} />
        </label>
        {erreur && <p role="alert">{erreur}</p>}
        <div className="actions">
          <button className="danger" disabled={envoi}>Supprimer définitivement</button>
          <button type="button" className="secondaire" onClick={() => fenetre.current?.close()}>Annuler</button>
        </div>
      </form>
    </dialog>
  )
}
