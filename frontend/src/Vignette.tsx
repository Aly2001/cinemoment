import { Affiche } from './Affiche'

export type Film = { id: number; titre: string; annee: number | null; genres: string }

// Pour chaque genre de MovieLens : son nom français.
export const GENRES: Record<string, string> = {
  Action: 'Action',
  Adventure: 'Aventure',
  Animation: 'Animation',
  "Children's": 'Jeunesse',
  Comedy: 'Comédie',
  Crime: 'Crime',
  Documentary: 'Documentaire',
  Drama: 'Drame',
  Fantasy: 'Fantastique',
  'Film-Noir': 'Film noir',
  Horror: 'Horreur',
  Musical: 'Comédie musicale',
  Mystery: 'Mystère',
  Romance: 'Romance',
  'Sci-Fi': 'Science-fiction',
  Thriller: 'Thriller',
  War: 'Guerre',
  Western: 'Western',
}

export function titreLisible(titre: string) {
  return titre.replace(/^(.*), (The|A|An)$/, '$2 $1')
}

export function Vignette({ film, note, surClic }: {
  film: Film
  note?: number
  surClic?: () => void
}) {
  const genres = film.genres.split('|')
  const titre = titreLisible(film.titre)
  const contenu = (
    <>
      <Affiche id={film.id} genres={genres} />
      <span className="haut">
        <span>{film.annee}</span>
        {note !== undefined && <span className="badge" aria-label={`Ta note : ${note} sur 5`}>★ {note}</span>}
      </span>
      <strong>{titre}</strong>
      <span className="genres">{genres.map((g) => GENRES[g] ?? g).join(' · ')}</span>
    </>
  )

  if (!surClic) return <div className="vignette">{contenu}</div>
  return <button className="vignette" onClick={surClic}>{contenu}</button>
}
