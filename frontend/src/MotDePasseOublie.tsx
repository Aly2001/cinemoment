import { useState } from 'react'

export function MotDePasseOublie({ surRetour }: { surRetour: () => void }) {
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)

  async function demander(formulaire: FormData) {
    setErreur('')
    setEnvoi(true)
    try {
      const reponse = await fetch('/api/mot-de-passe/oubli', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formulaire.get('email') }),
      })
      // La même phrase, que le compte existe ou non : on ne révèle pas qui est inscrit.
      if (reponse.ok) setMessage("Si un compte existe avec cet e-mail, un lien vient de partir. Il marche pendant une heure. Regarde aussi dans tes spams.")
      else if (reponse.status === 422) setErreur("Vérifie l'e-mail.")
      else if (reponse.status === 429) setErreur("Trop d'essais. Attends une minute.")
      else setErreur("L'envoi d'e-mails ne marche pas pour l'instant. Réessaie plus tard.")
    } catch {
      setErreur('Le serveur ne répond pas. Réessaie dans un instant.')
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <form className="connexion" onSubmit={(e) => { e.preventDefault(); demander(new FormData(e.currentTarget)) }}>
      <h1>Mot de passe oublié</h1>
      {message ? <p role="status">{message}</p> : (
        <>
          <p>Écris l'e-mail de ton compte. Tu recevras un lien pour choisir un nouveau mot de passe.</p>
          <label>E-mail
            <input name="email" type="email" autoComplete="email" required />
          </label>
          {erreur && <p role="alert">{erreur}</p>}
          <button disabled={envoi}>{envoi ? 'Un instant…' : 'Recevoir le lien'}</button>
        </>
      )}
      <button type="button" className="lien" onClick={surRetour}>Retour à la connexion</button>
    </form>
  )
}
