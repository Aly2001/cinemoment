const LIENS = (
  <>
    <a href="https://alykeita.com">Portfolio d'Aly Keita</a>
    <a href="https://github.com/Aly2001/cinemoment">Code du projet sur GitHub</a>
  </>
)

// En bas de toutes les pages.
export function PiedDePage() {
  return (
    <footer className="pied">
      <p>CinéMoment, un projet réalisé par Aly Keita.</p>
      <nav aria-label="Liens du projet">{LIENS}</nav>
    </footer>
  )
}
