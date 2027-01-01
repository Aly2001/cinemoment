import { useState } from 'react'
import { MotDePasseOublie } from './MotDePasseOublie'
import { Mur } from './Mur'
import type { Film } from './Vignette'

function envoyerJson(route: string, donnees: object) {
  return fetch(`/api/${route}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(donnees),
  })
}

export function Connexion({ films, inscriptionAuDepart, surConnexion, surRetour }: {
  films: Film[]
  inscriptionAuDepart: boolean
  surConnexion: () => void
  surRetour: () => void
}) {
  const [inscription, setInscription] = useState(inscriptionAuDepart)
  const [oubli, setOubli] = useState(false)
  const [erreur, setErreur] = useState('')
  const [creation, setCreation] = useState(false)
  const [envoi, setEnvoi] = useState(false)
  const titre = inscription ? 'Créer un compte' : 'Se connecter'

  async function envoyer(formulaire: FormData) {
    const { email, pseudo, mot_de_passe, confirmation } = Object.fromEntries(formulaire)
    if (inscription && mot_de_passe !== confirmation) return setErreur('Les deux mots de passe sont différents.')
    setErreur('')
    setEnvoi(true)
    try {
      if (inscription) {
        const reponse = await envoyerJson('inscription', { email, pseudo, mot_de_passe })
        if (reponse.status === 409) return setErreur('Cet e-mail est déjà utilisé. Connecte-toi plutôt.')
        if (reponse.status === 422) return setErreur("Vérifie l'e-mail, le pseudo et le mot de passe.")
        if (!reponse.ok) return setErreur('Le serveur ne répond pas. Réessaie dans un instant.')
        // Le compte existe : on passe à la page de connexion. L'e-mail reste rempli.
        setInscription(false)
        setCreation(true)
        return
      }
      const reponse = await envoyerJson('connexion', { email, mot_de_passe })
      if (reponse.ok) surConnexion()
      else if (reponse.status === 401 || reponse.status === 422) setErreur('E-mail ou mot de passe incorrect')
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
      <header>
        <button className="lien marque" onClick={surRetour}>CinéMoment</button>
      </header>
      {oubli ? <MotDePasseOublie surRetour={() => setOubli(false)} /> : <form className="connexion" onSubmit={(e) => {
        e.preventDefault()
        envoyer(new FormData(e.currentTarget))
      }}>
        <h1>{titre}</h1>
        {creation && !inscription && <p className="reussite" role="status">Ton compte est créé. Connecte-toi avec ton mot de passe.</p>}
        <label>E-mail
          <input name="email" type="email" autoComplete="email" required />
        </label>
        {inscription && (
          <label>Pseudo
            <input name="pseudo" autoComplete="nickname" minLength={2} maxLength={30} required />
          </label>
        )}
        <label>Mot de passe
          <input key={inscription ? 'nouveau' : 'actuel'} name="mot_de_passe" type="password" required maxLength={128}
            minLength={inscription ? 8 : undefined}
            autoComplete={inscription ? 'new-password' : 'current-password'} />
        </label>
        {inscription && <small>8 caractères minimum</small>}
        {inscription && (
          <label>Écris-le une deuxième fois
            <input name="confirmation" type="password" autoComplete="new-password" required maxLength={128} />
          </label>
        )}
        {erreur && <p role="alert">{erreur}</p>}
        <button disabled={envoi}>{envoi ? 'Un instant…' : titre}</button>
        {!inscription && <button type="button" className="lien" onClick={() => setOubli(true)}>Mot de passe oublié ?</button>}
        <button type="button" className="lien" onClick={() => {
          setInscription(!inscription)
          setErreur('')
          setCreation(false)
        }}>
          {inscription ? 'Déjà un compte ? Se connecter' : 'Pas de compte ? En créer un'}
        </button>
      </form>}
    </section>
  )
}
