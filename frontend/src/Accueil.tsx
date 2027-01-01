import { Essai } from './Essai'
import { Mur } from './Mur'
import { PiedDePage } from './Projet'
import type { Film } from './Vignette'

export function Accueil({ films, surEntrer }: {
  films: Film[]
  surEntrer: (inscription: boolean) => void
}) {
  return (
    <>
      <section className="accueil heros">
        <Mur films={films} />
        <header>
          <span className="marque">CinéMoment</span>
          <button onClick={() => surEntrer(false)}>S'identifier</button>
        </header>
        <div className="message">
          <h1>Le bon film,<br />au bon moment</h1>
          <p>Note quelques films que tu as vus. CinéMoment apprend tes goûts et te propose les dix suivants.</p>
          <div className="entrees">
            <button className="grand" onClick={() => surEntrer(true)}>Créer un compte</button>
            <a className="grand secondaire" href="#essai">Essayer sans compte</a>
          </div>
        </div>
      </section>

      <main className="presentation">
        <Essai surInscription={() => surEntrer(true)} />

        <section aria-labelledby="titre-etapes">
          <h2 id="titre-etapes">Comment ça marche</h2>
          <ol className="etapes">
            <li>
              <h3>Tu notes des films</h3>
              <p>De 1 à 5 étoiles, pour ceux que tu as vus. Les mauvaises notes comptent autant que les bonnes.</p>
            </li>
            <li>
              <h3>Le modèle cherche tes goûts</h3>
              <p>Il compare tes notes à celles de 6 040 personnes, et repère les genres que tu préfères.</p>
            </li>
            <li>
              <h3>Tu reçois dix films</h3>
              <p>Dis avec qui tu regardes ce soir : seul, en couple, en famille ou entre amis. La liste s'adapte à tes notes dans cette situation.</p>
            </li>
          </ol>
        </section>

        <section className="projet" aria-labelledby="titre-projet">
          <h2 id="titre-projet">Le projet</h2>
          <div>
            <p>
              J'ai réalisé CinéMoment pour répondre à une question : chacun n'a vu qu'une petite partie des
              films, alors comment deviner les notes qui manquent ?
            </p>
            <p>
              Les recommandations mélangent une factorisation de matrices et un réseau de neurones, entraînés
              sur MovieLens 1M : un million de notes, et des films qui vont jusqu'à l'an 2000.
            </p>
            <p>
              Ton e-mail sert à te connecter, et tes notes à calculer ta liste. Tu peux tout effacer quand tu
              veux, en bas de la page « Mes notes ».
            </p>
            <p className="signature">Aly Keita</p>
          </div>
        </section>
      </main>
      <PiedDePage />
    </>
  )
}
