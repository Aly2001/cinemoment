import { useEffect, useState } from 'react'
import { titreLisible, Vignette, type Film } from './Vignette'

type Conseil = Film & { prevue: number }
type Reponse = { choix: Film[]; films: Conseil[] }

// L'essai sans compte : rien n'est enregistré, les avis restent dans la page.
export function Essai({ surInscription }: { surInscription: () => void }) {
  const [avis, setAvis] = useState<Record<number, 1 | 5>>({})
  const [reponse, setReponse] = useState<Reponse | null>(null)
  const [erreur, setErreur] = useState('')
  const nombre = Object.keys(avis).length

  useEffect(() => {
    let actuel = true
    fetch('/api/essai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ avis: Object.entries(avis).map(([id, note]) => ({ film_id: Number(id), note })) }),
    })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() })
      .then((recue: Reponse) => { if (actuel) { setReponse(recue); setErreur('') } })
      .catch((e: Error) => {
        if (actuel) setErreur(e.message === '429' ? "Beaucoup de monde essaie en ce moment. Attends une minute, puis réponds à nouveau." : "L'essai ne répond pas. Recharge la page dans un instant.")
      })
    return () => { actuel = false }
  }, [avis])

  function repondre(id: number, note: 1 | 5) {
    setAvis((avant) => {
      const suite = { ...avant }
      // Un deuxième clic sur la même réponse l'annule.
      if (suite[id] === note) delete suite[id]
      else suite[id] = note
      return suite
    })
  }

  return (
    <section className="essai" id="essai" aria-labelledby="titre-essai">
      <h2 id="titre-essai">Essaie sans compte</h2>
      <p className="chapeau">As-tu aimé ces films ? Réponds pour ceux que tu as vus, et regarde ta liste changer.</p>
      {erreur && <p role="alert">{erreur}</p>}
      {reponse && <>
        <div className="rangee">
          {reponse.choix.map((f) => (
            <div key={f.id}>
              <Vignette film={f} />
              <div className="ouinon" role="group" aria-label={`As-tu aimé ${titreLisible(f.titre)} ?`}>
                <button aria-pressed={avis[f.id] === 5} onClick={() => repondre(f.id, 5)}>Oui</button>
                <button aria-pressed={avis[f.id] === 1} onClick={() => repondre(f.id, 1)}>Non</button>
              </div>
            </div>
          ))}
        </div>
        <div className="resultat">
          <h3 role="status">
            {nombre === 0 ? 'Sans ton avis, tout le monde reçoit la même liste'
              : `Ta liste, calculée avec ${nombre === 1 ? 'un avis' : `${nombre} avis`}`}
          </h3>
          <div className="rangee">
            {reponse.films.map((f) => <Vignette key={f.id} film={f} prevue={f.prevue} />)}
          </div>
          <div className="apres">
            <button onClick={surInscription}>Créer un compte</button>
            <p className="discret">Cet essai n'est pas enregistré. Avec un compte, tu notes tous les films de 1 à 5 étoiles, et ta liste devient plus précise.</p>
          </div>
        </div>
      </>}
    </section>
  )
}
