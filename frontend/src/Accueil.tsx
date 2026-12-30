import { Vignette, type Film } from './Vignette'

export function Accueil({ films, surEntrer }: {
  films: Film[]
  surEntrer: (inscription: boolean) => void
}) {
  // Les films sont répétés 4 fois : le défilement semble infini.
  const mur = [...films, ...films, ...films, ...films]

  return (
    <section className="accueil">
      <div className="mur" aria-hidden="true">
        {mur.map((f, n) => <Vignette key={n} film={f} />)}
      </div>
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
