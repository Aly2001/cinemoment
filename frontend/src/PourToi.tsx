import { useEffect, useState } from 'react'
import { CONTEXTES, nomContexte, type Contexte, type ContexteNote, type MaNote } from './Notation'
import { titreLisible, Vignette, type Film } from './Vignette'

type Conseils = {
  mu: number; b_personne: number; b_jour: number
  films: (Film & { b_film: number; gouts: number; situation: number; prevue: number })[]
}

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
  const jour = (new Date().getDay() + 6) % 7
  // null : la personne n'a pas dit avec qui elle regarde.
  const [avec, setAvec] = useState<Contexte | null>(null)
  const [conseils, setConseils] = useState<Conseils | null>(null)
  const [erreur, setErreur] = useState('')

  // On recalcule quand la situation change ou quand une note est ajoutée, modifiée ou retirée.
  useEffect(() => {
    let actuel = true
    fetch(`/api/recommandations?jour=${jour}${avec ? `&avec=${avec}` : ''}`)
      .then(async (r) => {
        if (!actuel) return
        if (r.status === 401) return surExpiration()
        if (r.status === 503) return setErreur("Le modèle n'est pas encore calculé. Lance modeles/ncf.py.")
        if (!r.ok) return setErreur('Les conseils sont indisponibles. Réessaie dans un instant.')
        const resultat = await r.json()
        if (!actuel) return
        setConseils(resultat)
        setErreur('')
      })
      .catch(() => { if (actuel) setErreur('Le serveur ne répond pas. Réessaie dans un instant.') })
    return () => { actuel = false }
  }, [jour, avec, notes, surExpiration])

  const premier = conseils?.films[0]
  const notesIci = notes.filter((n) => n.contexte === avec).length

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

      {notes.length > 0 && <section className="soir" aria-labelledby="titre-soir">
        <h2 id="titre-soir">Ce soir, je regarde</h2>
        <div className="jours" role="group" aria-labelledby="titre-soir">
          <button aria-pressed={avec === null} onClick={() => setAvec(null)}>Peu importe</button>
          {(Object.keys(CONTEXTES) as Contexte[]).map((c) => (
            <button key={c} aria-pressed={avec === c} onClick={() => setAvec(c)}>{CONTEXTES[c]}</button>
          ))}
        </div>
        {avec && <p className="discret" role="status">
          {notesIci === 0
            ? `Tu n'as encore noté aucun film vu « ${CONTEXTES[avec].toLowerCase()} » : cette liste ne peut pas encore s'adapter. Note des films en choisissant cette situation.`
            : `Ta liste tient compte de ${notesIci === 1 ? 'ta note' : `tes ${notesIci} notes`} « ${CONTEXTES[avec].toLowerCase()} ». Plus tu en ajoutes, plus elle s'adapte.`}
        </p>}
      </section>}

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
                <tr><td>Accord avec tes goûts</td><td className="droite">{signe(premier.gouts)}</td></tr>
                {avec && <tr><td>Effet « {CONTEXTES[avec].toLowerCase()} »</td><td className="droite">{signe(premier.situation)}</td></tr>}
                <tr><th scope="row">Note prévue, entre 1 et 5</th><td className="droite"><strong>{decimales(premier.prevue)}</strong></td></tr>
              </tbody>
            </table>
          </div>
          <p className="discret">
            Tes goûts sont déduits de tes notes, en te comparant à 6 040 personnes : 65 % du calcul vient de la
            factorisation de matrices et des genres, 35 % du réseau de neurones. L'effet « avec qui » vient
            seulement de tes propres notes.
          </p>
        </section>
      </>}
    </main>
  )
}
