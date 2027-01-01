import { useEffect, useState } from 'react'
import { nomContexte, type ContexteNote, type MaNote } from './Notation'
import { titreLisible, Vignette, type Film } from './Vignette'

type Conseils = {
  mu: number; b_personne: number; b_jour: number
  // `gouts` n'existe qu'à partir du modèle n° 2.
  films: (Film & { b_film: number; gouts?: number; prevue: number })[]
}

const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']
const decimales = (n: number, chiffres = 2) => n.toFixed(chiffres).replace('.', ',')
const signe = (n: number, chiffres = 2) => `${n < 0 ? '−' : '+'} ${decimales(Math.abs(n), chiffres)}`

export function PourToi({ pseudo, notes, dernieres, surFilm, surNote, surToutesLesNotes, surCatalogue, surExpiration }: {
  pseudo: string
  notes: MaNote[]
  dernieres: MaNote[]
  surFilm: (film: Film) => void
  surNote: (film: Film, contexte: ContexteNote) => void
  surToutesLesNotes: () => void
  surCatalogue: () => void
  surExpiration: () => void
}) {
  // En JavaScript, dimanche vaut 0 ; dans le tenseur, lundi vaut 0.
  const [jour, setJour] = useState((new Date().getDay() + 6) % 7)
  const [conseils, setConseils] = useState<Conseils | null>(null)
  const [erreur, setErreur] = useState('')

  // On recalcule quand le jour change ou quand une note est ajoutée, modifiée ou retirée.
  useEffect(() => {
    let actuel = true
    fetch(`/api/recommandations?jour=${jour}`)
      .then(async (r) => {
        if (!actuel) return
        if (r.status === 401) return surExpiration()
        if (r.status === 503) return setErreur("Le modèle n'est pas encore calculé. Lance modeles/exporter_biais.py.")
        if (!r.ok) return setErreur('Les conseils sont indisponibles. Réessaie dans un instant.')
        const resultat = await r.json()
        if (!actuel) return
        setConseils(resultat)
        setErreur('')
      })
      .catch(() => { if (actuel) setErreur('Le serveur ne répond pas. Réessaie dans un instant.') })
    return () => { actuel = false }
  }, [jour, notes, surExpiration])

  const premier = conseils?.films[0]
  const personnel = premier?.gouts !== undefined

  return (
    <main>
      <section className="bandeau">
        <h1>Pour toi, {pseudo}</h1>
        <p>
          {notes.length === 0
            ? <>Note quelques films que tu as vus : le modèle apprendra à connaître tes goûts. <button className="lien" onClick={surCatalogue}>Choisir un film à noter</button></>
            : `Calculé avec ${notes.length === 1 ? 'ta note' : `tes ${notes.length} notes`}. Un film noté quitte cette liste et rejoint tes notes, plus bas.`}
        </p>
      </section>

      {conseils && !personnel && <div className="jours" role="group" aria-label="Quel jour regardes-tu ?">
        {JOURS.map((nom, k) => (
          <button key={nom} aria-pressed={jour === k} onClick={() => setJour(k)}>{nom}</button>
        ))}
      </div>}

      {erreur && <p role="alert">{erreur}</p>}
      {!conseils && !erreur && <p className="discret">Calcul de tes conseils…</p>}

      {conseils && premier && <>
        <div className="grille">
          {conseils.films.map((f) => (
            <Vignette key={f.id} film={f} prevue={f.prevue} surClic={() => surFilm(f)} />
          ))}
        </div>

        {dernieres.length > 0 && (
          <section className="dernieres">
            <div className="entete">
              <h2>Tes dernières notes</h2>
              <button className="lien" onClick={surToutesLesNotes}>Voir toutes mes notes</button>
            </div>
            <div className="grille">
              {dernieres.map((n) => {
                const film = { id: n.film_id, titre: n.titre, annee: n.annee, genres: n.genres }
                return (
                  <div key={`${n.film_id}-${n.contexte}`}>
                    <Vignette film={film} note={n.note} surClic={() => surNote(film, n.contexte)} />
                    <p className="legende">{nomContexte(n.contexte)}</p>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        <section className="panneau calcul">
          <h2>Le calcul pour {titreLisible(premier.titre)}</h2>
          <div className="defilant">
            <table>
              <tbody>
                <tr><td>Moyenne de toutes les notes (μ)</td><td className="droite">{decimales(conseils.mu)}</td></tr>
                <tr><td>Effet du film</td><td className="droite">{signe(premier.b_film)}</td></tr>
                <tr><td>Effet de {pseudo}</td><td className="droite">{signe(conseils.b_personne)}</td></tr>
                {premier.gouts !== undefined
                  ? <tr><td>Accord avec tes goûts</td><td className="droite">{signe(premier.gouts)}</td></tr>
                  : <tr><td>Effet du {JOURS[jour].toLowerCase()}</td><td className="droite">{signe(conseils.b_jour, 3)}</td></tr>}
                <tr><th scope="row">Note prévue, entre 1 et 5</th><td className="droite"><strong>{decimales(premier.prevue)}</strong></td></tr>
              </tbody>
            </table>
          </div>
          <p className="discret">
            {personnel
              ? 'Tes goûts sont déduits de tes notes, en te comparant à 6 040 personnes : 65 % du calcul vient de la factorisation de matrices et des genres, 35 % du réseau de neurones. Il ne tient pas encore compte du jour.'
              : 'Modèle n° 1 : il additionne ces effets. Il classe donc les films dans le même ordre pour tout le monde.'}
          </p>
        </section>
      </>}
    </main>
  )
}
