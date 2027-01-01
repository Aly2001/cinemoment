import { useCallback, useEffect, useRef, useState } from 'react'
import { Bienvenue } from './Bienvenue'
import { Admin } from './Admin'
import { Mur } from './Mur'
import { nomContexte, Notation, type ContexteNote, type MaNote } from './Notation'
import { PourToi } from './PourToi'
import { PiedDePage } from './Projet'
import { SupprimerCompte } from './SupprimerCompte'
import { GENRES, titreLisible, Vignette, type Film } from './Vignette'

const PAR_PAGE = 36

async function demanderFilms(recherche: string, genre: string, decalage: number): Promise<Film[]> {
  const parametres = new URLSearchParams({
    recherche, genre, decalage: String(decalage), limite: String(PAR_PAGE),
  })
  const reponse = await fetch(`/api/films?${parametres}`)
  if (!reponse.ok) throw new Error('films indisponibles')
  return reponse.json()
}

export function Catalogue({ decor, pseudo, estAdmin, surSortie, surExpiration }: {
  decor: Film[]
  pseudo: string
  estAdmin: boolean
  surSortie: () => void
  surExpiration: () => void
}) {
  const [onglet, setOnglet] = useState<'pourtoi' | 'films' | 'notes' | 'admin'>('pourtoi')
  const [recherche, setRecherche] = useState('')
  const [genre, setGenre] = useState('')
  const [films, setFilms] = useState<Film[]>([])
  const [etat, setEtat] = useState<'chargement' | 'pret' | 'erreur'>('chargement')
  const [resteDesFilms, setResteDesFilms] = useState(false)
  const [notes, setNotes] = useState<MaNote[]>([])
  // null : on ne sait pas encore si la personne a déjà des notes.
  const [bienvenue, setBienvenue] = useState<boolean | null>(null)
  const [choisi, setChoisi] = useState<{ film: Film; contexte?: ContexteNote } | null>(null)
  const [confirmation, setConfirmation] = useState<{ film: Film; contexte: ContexteNote; note: number | null } | null>(null)
  // Les notes données pendant cette visite, de la plus récente à la plus ancienne.
  const [recentes, setRecentes] = useState<string[]>([])
  const [suppression, setSuppression] = useState(false)
  const filtre = useRef('')

  const chargerNotes = useCallback(async () => {
    try {
      const reponse = await fetch('/api/mes-notes')
      if (reponse.status === 401) surExpiration()
      else if (reponse.ok) {
        const recues: MaNote[] = await reponse.json()
        setNotes(recues)
        // Décidé une seule fois : la page reste ouverte pendant qu'on y note des films.
        setBienvenue((avant) => avant ?? recues.length === 0)
      } else setBienvenue((avant) => avant ?? false)
    } catch {
      setBienvenue((avant) => avant ?? false)
    }
  }, [surExpiration])

  useEffect(() => { chargerNotes() }, [chargerNotes])

  // On attend 250 ms après la dernière lettre tapée avant d'interroger l'API.
  useEffect(() => {
    const demande = `${genre}|${recherche}`
    filtre.current = demande
    const attente = setTimeout(async () => {
      try {
        const resultat = await demanderFilms(recherche, genre, 0)
        if (filtre.current !== demande) return
        setFilms(resultat)
        setResteDesFilms(resultat.length === PAR_PAGE)
        setEtat('pret')
      } catch {
        if (filtre.current === demande) setEtat('erreur')
      }
    }, 250)
    return () => clearTimeout(attente)
  }, [recherche, genre])

  async function voirPlus() {
    const demande = filtre.current
    try {
      const suite = await demanderFilms(recherche, genre, films.length)
      if (filtre.current !== demande) return
      setFilms((avant) => {
        const connus = new Set(avant.map((f) => f.id))
        return [...avant, ...suite.filter((f) => !connus.has(f.id))]
      })
      setResteDesFilms(suite.length === PAR_PAGE)
    } catch {
      setEtat('erreur')
    }
  }

  function ouvrir(film: Film) {
    const derniere = notes.find((n) => n.film_id === film.id)
    setChoisi({ film, contexte: derniere?.contexte })
  }

  function noteChangee(film: Film, contexte: ContexteNote, note: number | null) {
    const cle = `${film.id}-${contexte}`
    setChoisi(null)
    setConfirmation({ film, contexte, note })
    setRecentes((avant) => [cle, ...avant.filter((c) => c !== cle)])
    chargerNotes()
  }

  const rang = (n: MaNote) => {
    const position = recentes.indexOf(`${n.film_id}-${n.contexte}`)
    return position < 0 ? recentes.length : position
  }
  const dernieres = [...notes].sort((a, b) => rang(a) - rang(b)).slice(0, 6)

  const filmsNotes = new Set(notes.map((n) => n.film_id)).size

  if (bienvenue === null) return null
  if (bienvenue)
    return <Bienvenue pseudo={pseudo} notes={notes} surChangement={chargerNotes}
      surFin={() => { setBienvenue(false); setOnglet('pourtoi') }} surExpiration={surExpiration} />

  return (
    <div className="application">
      <header className="barre">
        <span className="marque">CinéMoment</span>
        <nav aria-label="Pages">
          <button aria-current={onglet === 'pourtoi' ? 'page' : undefined} onClick={() => setOnglet('pourtoi')}>Pour toi</button>
          <button aria-current={onglet === 'films' ? 'page' : undefined} onClick={() => setOnglet('films')}>Films</button>
          <button aria-current={onglet === 'notes' ? 'page' : undefined} onClick={() => setOnglet('notes')}>Mes notes</button>
          {estAdmin && <button aria-current={onglet === 'admin' ? 'page' : undefined} onClick={() => setOnglet('admin')}>Admin</button>}
        </nav>
        <button className="secondaire" onClick={surSortie}>Se déconnecter</button>
      </header>

      {onglet === 'pourtoi' ? (
        <PourToi pseudo={pseudo} notes={notes} dernieres={dernieres} surFilm={ouvrir}
          surNote={(film, contexte) => setChoisi({ film, contexte })} surToutesLesNotes={() => setOnglet('notes')}
          surCatalogue={() => setOnglet('films')} surExpiration={surExpiration} />
      ) : onglet === 'admin' ? <Admin surExpiration={surExpiration} /> : onglet === 'films' ? (
        <main>
          <section className="bandeau decor">
            <Mur films={decor} />
            <h1>Bonjour {pseudo},<br />qu'as‑tu vu récemment&nbsp;?</h1>
            <p>
              Clique sur un film pour le noter et dire avec qui tu l'as vu.{' '}
              {filmsNotes === 0 ? "Tu n'as encore rien noté." : `Tu as noté ${filmsNotes} film${filmsNotes > 1 ? 's' : ''}.`}
            </p>
          </section>

          <div className="filtres">
            <input type="search" placeholder="Chercher un titre" aria-label="Chercher un titre"
              value={recherche} maxLength={100} onChange={(e) => setRecherche(e.target.value)} />
            <select aria-label="Genre" value={genre} onChange={(e) => setGenre(e.target.value)}>
              <option value="">Tous les genres</option>
              {Object.entries(GENRES).map(([cle, nom]) => <option key={cle} value={cle}>{nom}</option>)}
            </select>
          </div>

          {etat === 'chargement' && <p className="discret">Chargement des films…</p>}
          {etat === 'erreur' && <p role="alert">Le serveur ne répond pas. Vérifie qu'il est allumé, puis recharge la page.</p>}
          {etat === 'pret' && films.length === 0 && (
            <p className="discret">Aucun film trouvé. Les titres sont en anglais et vont jusqu'à l'an 2000.</p>
          )}
          <div className="grille">
            {films.map((f) => (
              <Vignette key={f.id} film={f} surClic={() => ouvrir(f)}
                note={notes.find((n) => n.film_id === f.id)?.note} />
            ))}
          </div>
          {etat === 'pret' && resteDesFilms && <button className="suite secondaire" onClick={voirPlus}>Voir plus de films</button>}
        </main>
      ) : (
        <main>
          <section className="bandeau">
            <h1>Mes notes</h1>
            <p>Un même film peut avoir une note différente selon les personnes avec qui tu l'as vu.</p>
          </section>
          {notes.length === 0 ? (
            <p className="discret">Rien ici pour l'instant. <button className="lien" onClick={() => setOnglet('films')}>Choisir un film à noter</button></p>
          ) : (
            <div className="grille">
              {notes.map((n) => {
                const film = { id: n.film_id, titre: n.titre, annee: n.annee, genres: n.genres }
                return (
                  <div key={`${n.film_id}-${n.contexte}`}>
                    <Vignette film={film} note={n.note} surClic={() => setChoisi({ film, contexte: n.contexte })} />
                    <p className="legende">{nomContexte(n.contexte)}{n.vu_le && `, le ${new Date(`${n.vu_le}T12:00`).toLocaleDateString('fr-FR')}`}</p>
                  </div>
                )
              })}
            </div>
          )}
          <p className="compte"><button className="lien" onClick={() => setSuppression(true)}>Supprimer mon compte</button></p>
        </main>
      )}

      <PiedDePage />

      {suppression && <SupprimerCompte surFermer={() => setSuppression(false)}
        surSuppression={surSortie} surExpiration={surExpiration} />}

      <div role="status">
        {confirmation && (
          <div className="confirmation">
            <span>
              <strong>{titreLisible(confirmation.film.titre)}</strong>{' '}
              {confirmation.note === null
                ? `(${nomContexte(confirmation.contexte).toLowerCase()}) : note retirée.`
                : `(${nomContexte(confirmation.contexte).toLowerCase()}) : ${confirmation.note} étoile${confirmation.note > 1 ? 's' : ''}, c'est enregistré.`}
            </span>
            {confirmation.note !== null && (
              <button className="lien" onClick={() => setChoisi({ film: confirmation.film, contexte: confirmation.contexte })}>Modifier</button>
            )}
            <button className="lien" aria-label="Fermer le message" onClick={() => setConfirmation(null)}>✕</button>
          </div>
        )}
      </div>

      {choisi && (
        <Notation key={choisi.film.id} film={choisi.film} contexteAuDepart={choisi.contexte}
          notesDuFilm={notes.filter((n) => n.film_id === choisi.film.id)}
          surFermer={() => setChoisi(null)}
          surChangement={(contexte, note) => noteChangee(choisi.film, contexte, note)}
          surExpiration={surExpiration} />
      )}
    </div>
  )
}
