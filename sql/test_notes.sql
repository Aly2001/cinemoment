INSERT INTO utilisateurs (email, pseudo, mot_de_passe_hache)
VALUES ('awa@example.com', 'Awa', 'test');
INSERT INTO notes VALUES (1, 1, 'famille', '2026-12-26', 5);
INSERT INTO notes VALUES (1, 1, 'seul', '2026-12-28', 3);
INSERT INTO notes VALUES (1, 1, 'famille', '2026-12-30', 4);
SELECT * FROM notes;