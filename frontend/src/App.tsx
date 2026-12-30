import { useCallback, useEffect, useState } from 'react'
import { Accueil } from './Accueil'
import { Catalogue } from './Catalogue'
import { Connexion } from './Connexion'
import type { Film } from './Vignette'

type Compte = { id: number; pseudo: string; est_admin: boolean }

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

  const demanderConnexion = useCallback(() => {
    setCompte(null)
    setEcran('connexion')
  }, [])

  useEffect(() => {
    chargerCompte()
    // Les 24 films du décor de l'accueil.
    fetch('/api/films?limite=24')
      .then((r) => (r.ok ? r.json() : []))
      .then(setFilms)
      .catch(() => setFilms([]))
  }, [])

  if (compte === undefined) return null

  if (compte)
    return <Catalogue decor={films} pseudo={compte.pseudo} estAdmin={compte.est_admin} surSortie={sortir} surExpiration={demanderConnexion} />

  if (ecran === 'accueil')
    return <Accueil films={films} surEntrer={(i) => setEcran(i ? 'inscription' : 'connexion')} />

  return <Connexion films={films} inscriptionAuDepart={ecran === 'inscription'}
    surConnexion={chargerCompte} surRetour={() => setEcran('accueil')} />
}
