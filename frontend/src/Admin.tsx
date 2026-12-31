import { useEffect, useState } from 'react'
import { CONTEXTES, type Contexte, type ContexteNote } from './Notation'
import { titreLisible } from './Vignette'

type Comptage<T> = { cle: T; nombre: number }
type Statistiques = {
  totaux: { inscrits: number; nouveaux: number; films: number; notes: number; films_notes: number; moyenne: number | null }
  par_note: Comptage<number>[]
  par_contexte: Comptage<ContexteNote>[]
  par_jour: Comptage<number>[]
  films: { id: number; titre: string; annee: number | null; nombre: number; moyenne: number }[]
  utilisateurs: { id: number; pseudo: string; email: string; cree_le: string; est_admin: boolean; notes: number }[]
}

const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']
const nombre = (n: number) => n.toLocaleString('fr-FR')

function Barres({ titre, lignes }: { titre: string; lignes: { nom: string; valeur: number }[] }) {
  const maximum = Math.max(1, ...lignes.map((l) => l.valeur))
  return (
    <section className="panneau">
      <h2>{titre}</h2>
      <ul className="barres">
        {lignes.map((l) => (
          <li key={l.nom}>
            <span>{l.nom}</span>
            <span className="piste" aria-hidden="true">
              {l.valeur > 0 && <span style={{ width: `${(100 * l.valeur) / maximum}%` }} />}
            </span>
            <span className="valeur">{nombre(l.valeur)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Admin({ surExpiration }: { surExpiration: () => void }) {
  const [stats, setStats] = useState<Statistiques | null>(null)
  const [erreur, setErreur] = useState('')
  const [emailsVisibles, setEmailsVisibles] = useState(false)

  useEffect(() => {
    fetch('/api/admin/statistiques')
      .then(async (r) => {
        if (r.status === 401) surExpiration()
        else if (r.status === 403) setErreur("Cette page est réservée à l'administrateur.")
        else if (r.ok) setStats(await r.json())
        else setErreur('Les statistiques sont indisponibles. Recharge la page dans un instant.')
      })
      .catch(() => setErreur('Le serveur ne répond pas. Réessaie dans un instant.'))
  }, [surExpiration])

  if (erreur) return <main className="admin"><p role="alert">{erreur}</p></main>
  if (!stats) return <main className="admin"><p className="discret">Chargement des statistiques…</p></main>

  const { totaux } = stats
  const compter = <T,>(liste: Comptage<T>[], cle: T) => liste.find((l) => l.cle === cle)?.nombre ?? 0
  const cases = totaux.inscrits * totaux.films * Object.keys(CONTEXTES).length
  // Une note sans contexte n'a pas de place dans le tenseur : elle ne compte pas ici.
  const sansContexte = compter(stats.par_contexte, 'inconnu')
  const densite = cases ? (100 * (totaux.notes - sansContexte)) / cases : 0

  return (
    <main className="admin">
      <h1>Administration</h1>

      <dl className="chiffres">
        <div><dt>Inscrits</dt><dd>{nombre(totaux.inscrits)}</dd><dd className="discret">dont {nombre(totaux.nouveaux)} depuis 7 jours</dd></div>
        <div><dt>Notes</dt><dd>{nombre(totaux.notes)}</dd><dd className="discret">{totaux.moyenne === null ? 'aucune pour le moment' : `moyenne ${nombre(totaux.moyenne)} sur 5`}</dd></div>
        <div><dt>Films notés</dt><dd>{nombre(totaux.films_notes)}</dd><dd className="discret">sur {nombre(totaux.films)}</dd></div>
        <div><dt>Densité du tenseur</dt><dd>{densite.toLocaleString('fr-FR', { maximumSignificantDigits: 2 })} %</dd><dd className="discret">{nombre(cases)} cases</dd></div>
      </dl>

      <div className="panneaux">
        <Barres titre="Notes données" lignes={[5, 4, 3, 2, 1].map((n) => ({ nom: `${n} ★`, valeur: compter(stats.par_note, n) }))} />
        <Barres titre="Avec qui" lignes={[
          ...(Object.keys(CONTEXTES) as Contexte[]).map((c) => ({ nom: CONTEXTES[c], valeur: compter<ContexteNote>(stats.par_contexte, c) })),
          { nom: 'Non précisé', valeur: sansContexte },
        ]} />
        <Barres titre="Jour où le film a été vu" lignes={JOURS.map((j, k) => ({ nom: j, valeur: compter(stats.par_jour, k) }))} />
      </div>

      <section className="panneau">
        <h2>Films les plus notés</h2>
        {stats.films.length === 0 ? <p className="discret">Aucun film noté pour le moment.</p> : (
          <div className="defilant">
            <table>
              <thead><tr><th>Film</th><th>Année</th><th className="droite">Notes</th><th className="droite">Moyenne</th></tr></thead>
              <tbody>
                {stats.films.map((f) => (
                  <tr key={f.id}><td>{titreLisible(f.titre)}</td><td>{f.annee}</td><td className="droite">{nombre(f.nombre)}</td><td className="droite">{nombre(f.moyenne)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panneau">
        <div className="entete">
          <h2>Utilisateurs</h2>
          <button className="secondaire" onClick={() => setEmailsVisibles(!emailsVisibles)}>
            {emailsVisibles ? 'Masquer les e-mails' : 'Afficher les e-mails'}
          </button>
        </div>
        <div className="defilant">
          <table>
            <thead><tr><th>Pseudo</th>{emailsVisibles && <th>E-mail</th>}<th>Inscription</th><th className="droite">Notes</th></tr></thead>
            <tbody>
              {stats.utilisateurs.map((u) => (
                <tr key={u.id}>
                  <td>{u.pseudo}{u.est_admin && <span className="discret"> (admin)</span>}</td>
                  {emailsVisibles && <td>{u.email}</td>}
                  <td>{new Date(u.cree_le).toLocaleDateString('fr-FR')}</td>
                  <td className="droite">{nombre(u.notes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totaux.inscrits > stats.utilisateurs.length && <p className="discret">Les {stats.utilisateurs.length} inscrits les plus récents.</p>}
      </section>
    </main>
  )
}
