import { useEffect, useState } from 'react'
import { Accueil } from './Accueil'
import { Connexion } from './Connexion'
import { Vignette, type Film } from './Vignette'

type Compte = { id: number; pseudo: string }

export default function App() {
  // undefined : on ne sait pas encore ; null : personne n'est connecté.
  const [compte, setCompte] = useState<Compte | null | undefined>(undefined)
  const [films, setFilms] = useState<Film[]>([])
  const [ecran, setEcran] = useState<'accueil' | 'connexion' | 'inscription'>('accueil')

  function chargerCompte() {
    fetch('/api/moi')
      .then((r) => (r.ok ? r.json() : null))
      .then(setCompte)
      .catch(() => setCompte(null))
  }

  async function sortir() {
    const reponse = await fetch('/api/deconnexion', { method: 'POST' })
    if (!reponse.ok) return
    setCompte(null)
    setEcran('accueil')
  }

  useEffect(() => {
    chargerCompte()
    fetch('/api/films?limite=24')
      .then((r) => (r.ok ? r.json() : []))
      .then(setFilms)
      .catch(() => setFilms([]))
  }, [])

  if (compte === undefined) return null

  if (!compte && ecran === 'accueil')
    return <Accueil films={films} surEntrer={(i) => setEcran(i ? 'inscription' : 'connexion')} />

  if (!compte)
    return <Connexion inscriptionAuDepart={ecran === 'inscription'}
      surConnexion={chargerCompte} surRetour={() => setEcran('accueil')} />

  return (
    <main>
      <header className="barre">
        <h1 className="marque">CinéMoment</h1>
        <span>Bonjour {compte.pseudo}</span>
        <button onClick={sortir}>Se déconnecter</button>
      </header>
      <div className="grille">
        {films.map((f) => <Vignette key={f.id} film={f} />)}
      </div>
    </main>
  )
}
