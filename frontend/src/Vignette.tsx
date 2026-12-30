export type Film = { id: number; titre: string; annee: number | null; genres: string }

const COULEURS: Record<string, string> = {
  Action: '#b23a2e', Adventure: '#a85510', Animation: '#7a4fb5',
  "Children's": '#1f6f96', Comedy: '#8a6508', Crime: '#4b5563',
  Drama: '#355c9a', Horror: '#6b1f2a', Romance: '#b03a6b', Thriller: '#3f4a5a',
}

function titreLisible(titre: string) {
  return titre.replace(/^(.*), (The|A|An)$/, '$2 $1')
}

export function Vignette({ film }: { film: Film }) {
  const genres = film.genres.split('|')
  return (
    <article className="vignette" style={{ background: COULEURS[genres[0]] ?? '#0f766e' }}>
      <span>{film.annee}</span>
      <h2>{titreLisible(film.titre)}</h2>
      <p>{genres.join(' · ')}</p>
    </article>
  )
}