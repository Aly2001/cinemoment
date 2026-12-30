export type Film = { id: number; titre: string; annee: number | null; genres: string }

// Pour chaque genre de MovieLens : son nom français et sa couleur.
export const GENRES: Record<string, { nom: string; couleur: string }> = {
  Action: { nom: 'Action', couleur: '#a8372b' },
  Adventure: { nom: 'Aventure', couleur: '#a04f0e' },
  Animation: { nom: 'Animation', couleur: '#7347ab' },
  "Children's": { nom: 'Jeunesse', couleur: '#1f6b90' },
  Comedy: { nom: 'Comédie', couleur: '#7d5c07' },
  Crime: { nom: 'Crime', couleur: '#4b5563' },
  Documentary: { nom: 'Documentaire', couleur: '#476236' },
  Drama: { nom: 'Drame', couleur: '#345894' },
  Fantasy: { nom: 'Fantastique', couleur: '#8a3a7c' },
  'Film-Noir': { nom: 'Film noir', couleur: '#33363f' },
  Horror: { nom: 'Horreur', couleur: '#741f2e' },
  Musical: { nom: 'Comédie musicale', couleur: '#a3336a' },
  Mystery: { nom: 'Mystère', couleur: '#3f3f85' },
  Romance: { nom: 'Romance', couleur: '#a93865' },
  'Sci-Fi': { nom: 'Science-fiction', couleur: '#0f6a63' },
  Thriller: { nom: 'Thriller', couleur: '#3e4b5e' },
  War: { nom: 'Guerre', couleur: '#5b5a32' },
  Western: { nom: 'Western', couleur: '#85481f' },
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
      <span className="lettre" aria-hidden="true">{titre.replace(/^(The|A|An) /, '')[0]}</span>
      <span className="haut">
        <span>{film.annee}</span>
        {note !== undefined && <span className="badge" aria-label={`Ta note : ${note} sur 5`}>★ {note}</span>}
      </span>
      <strong>{titre}</strong>
      <span className="genres">{genres.map((g) => GENRES[g]?.nom ?? g).join(' · ')}</span>
    </>
  )
  const style = { backgroundColor: GENRES[genres[0]]?.couleur ?? '#0f6a63' }

  if (!surClic) return <div className="vignette" style={style}>{contenu}</div>
  return <button className="vignette" style={style} onClick={surClic}>{contenu}</button>
}
