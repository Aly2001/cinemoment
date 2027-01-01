import { useState } from 'react'
import { Mur } from './Mur'
import type { Film } from './Vignette'

// Page ouverte depuis le lien reçu par e-mail.
export function NouveauMotDePasse({ films, jeton, surFin }: {
  films: Film[]
  jeton: string
  surFin: () => void
}) {
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [fini, setFini] = useState(false)

  async function envoyer(formulaire: FormData) {
    if (formulaire.get('mot_de_passe') !== formulaire.get('confirmation'))
      return setErreur('Les deux mots de passe sont différents.')
    setErreur('')
    setEnvoi(true)
    try {
      const reponse = await fetch('/api/mot-de-passe/nouveau', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jeton, mot_de_passe: formulaire.get('mot_de_passe') }),
      })
      if (reponse.ok) setFini(true)
      else if (reponse.status === 400) setErreur('Ce lien a expiré ou a déjà servi. Demandes-en un nouveau.')
      else if (reponse.status === 422) setErreur('Choisis un mot de passe de 12 caractères minimum.')
      else if (reponse.status === 429) setErreur("Trop d'essais. Attends une minute.")
      else setErreur('Le serveur ne répond pas. Réessaie dans un instant.')
    } catch {
      setErreur('Le serveur ne répond pas. Réessaie dans un instant.')
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <section className="accueil">
      <Mur films={films} />
      <header><button className="lien marque" onClick={surFin}>CinéMoment</button></header>
      <form className="connexion" onSubmit={(e) => { e.preventDefault(); envoyer(new FormData(e.currentTarget)) }}>
        <h1>{fini ? 'Mot de passe changé' : 'Nouveau mot de passe'}</h1>
        {fini ? (
          <>
            <p role="status">Tu peux te connecter avec ton nouveau mot de passe.</p>
            <button type="button" onClick={surFin}>Se connecter</button>
          </>
        ) : (
          <>
            <label>Nouveau mot de passe
              <input name="mot_de_passe" type="password" autoComplete="new-password" required minLength={12} maxLength={128} />
            </label>
            <small>12 caractères minimum</small>
            <label>Écris-le une deuxième fois
              <input name="confirmation" type="password" autoComplete="new-password" required maxLength={128} />
            </label>
            {erreur && <p role="alert">{erreur}</p>}
            <button disabled={envoi}>{envoi ? 'Un instant…' : 'Changer mon mot de passe'}</button>
            <button type="button" className="lien" onClick={surFin}>Retour à la connexion</button>
          </>
        )}
      </form>
    </section>
  )
}
