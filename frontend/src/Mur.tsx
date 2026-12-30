import { Vignette, type Film } from './Vignette'

// Le décor animé, partagé par l'accueil et la page de connexion.
export function Mur({ films }: { films: Film[] }) {
  // Les films sont répétés 4 fois : le défilement semble infini.
  const mur = [...films, ...films, ...films, ...films]
  return (
    <div className="mur" aria-hidden="true">
      {mur.map((f, n) => <Vignette key={n} film={f} />)}
    </div>
  )
}
