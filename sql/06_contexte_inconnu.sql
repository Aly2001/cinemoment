BEGIN;
ALTER TABLE notes ALTER COLUMN vu_le DROP NOT NULL;
ALTER TABLE notes DROP CONSTRAINT IF EXISTS notes_contexte_check;
ALTER TABLE notes DROP CONSTRAINT IF EXISTS notes_date_check;
ALTER TABLE notes ADD CONSTRAINT notes_contexte_check
    CHECK (contexte IN ('seul', 'couple', 'famille', 'amis', 'inconnu'));
ALTER TABLE notes ADD CONSTRAINT notes_date_check
    CHECK (contexte = 'inconnu' OR vu_le IS NOT NULL);
COMMIT;
