import { Mur } from './Mur'
import type { Film } from './Vignette'

export function Accueil({ films, surEntrer }: {
  films: Film[]
  surEntrer: (inscription: boolean) => void
}) {
  return (
    <section className="accueil">
      <Mur films={films} />
      <header>
        <span className="marque">CinéMoment</span>
        <button onClick={() => surEntrer(false)}>S'identifier</button>
      </header>
      <div className="message">
        <h1>Le bon film,<br />au bon moment</h1>
        <p>Seul, en couple, en famille ou entre amis : dis avec qui tu regardes, et trouve quoi regarder.</p>
        <button className="grand" onClick={() => surEntrer(true)}>Créer un compte</button>
      </div>
    </section>
  )
}
