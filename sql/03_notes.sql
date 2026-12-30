CREATE TABLE notes (
    utilisateur_id INTEGER NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
    film_id INTEGER NOT NULL REFERENCES films(id),
    contexte TEXT NOT NULL CHECK (contexte IN ('seul', 'couple', 'famille', 'amis')),
    vu_le DATE NOT NULL,
    note SMALLINT NOT NULL CHECK (note BETWEEN 1 AND 5),
    UNIQUE (utilisateur_id, film_id, contexte)
);