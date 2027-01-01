import { useId, useState } from 'react'

// Une case de mot de passe avec un œil pour afficher ou masquer ce qu'on tape.
export function ChampMotDePasse({ nom, titre, nouveau = false, minimum, aide }: {
  nom: string
  titre: string
  nouveau?: boolean
  minimum?: number
  aide?: string
}) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const action = visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'

  return (
    <div className="champ">
      <label htmlFor={id}>{titre}</label>
      <div className="secret">
        <input id={id} name={nom} type={visible ? 'text' : 'password'} required minLength={minimum} maxLength={128}
          autoComplete={nouveau ? 'new-password' : 'current-password'}
          autoCapitalize="none" autoCorrect="off" spellCheck={false}
          aria-describedby={aide ? `${id}-aide` : undefined} />
        <button type="button" className="oeil" aria-label={action} title={action} onClick={() => setVisible(!visible)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 12c2.6-4.4 6-6.6 10-6.6s7.4 2.2 10 6.6c-2.6 4.4-6 6.6-10 6.6S4.6 16.4 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="M4 20 20 4" />}
          </svg>
        </button>
      </div>
      {aide && <small id={`${id}-aide`}>{aide}</small>}
    </div>
  )
}
