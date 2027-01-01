import os
import psycopg
from argon2 import PasswordHasher
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from psycopg.rows import dict_row
from backend.courriel import envoi_possible, envoyer_lien
from backend.depart import FILMS_DEPART, FILMS_ESSAI
from backend.recommandation import charger_modele, recommander
from pydantic import BaseModel, EmailStr, Field
import secrets
from argon2.exceptions import InvalidHashError, VerifyMismatchError
import hashlib
from datetime import date, timedelta
from typing import Literal
from fastapi import BackgroundTasks, Cookie, Depends, Response
load_dotenv()
app = FastAPI(title="CinéMoment")
hacheur = PasswordHasher()

def connecter():
    return psycopg.connect(host=os.getenv("POSTGRES_HOST", "127.0.0.1"),
                           user=os.environ["POSTGRES_USER"],
                           password=os.environ["POSTGRES_PASSWORD"],
                           dbname=os.environ["POSTGRES_DB"],
                           row_factory=dict_row)

@app.get("/films")
def lister_films(limite: int = Query(20, ge=1, le=100),
                 decalage: int = Query(0, ge=0),
                 recherche: str = Query("", max_length=100),
                 genre: str = Query("", max_length=30)):
    with connecter() as connexion:
        return connexion.execute(
            "SELECT * FROM films "
            "WHERE position(lower(%(recherche)s) IN lower(titre)) > 0 "
            "AND (%(genre)s = '' OR %(genre)s = ANY(string_to_array(genres, '|'))) "
            "ORDER BY id LIMIT %(limite)s OFFSET %(decalage)s",
            {"recherche": recherche.strip(), "genre": genre,
             "limite": limite, "decalage": decalage}).fetchall()

@app.get("/films-depart")
def lister_films_depart():
    with connecter() as connexion:
        return connexion.execute(
            "SELECT * FROM films WHERE id = ANY(%s) "
            "ORDER BY array_position(%s, id)",
            (FILMS_DEPART, FILMS_DEPART)).fetchall()

class Inscription(BaseModel):
    email: EmailStr
    pseudo: str = Field(min_length=2, max_length=30)
    mot_de_passe: str = Field(min_length=8, max_length=128)

@app.post("/inscription", status_code=201)
def inscrire(demande: Inscription):
    hache = hacheur.hash(demande.mot_de_passe)
    try:
        with connecter() as connexion:
            return connexion.execute(
                "INSERT INTO utilisateurs (email, pseudo, mot_de_passe_hache) "
                "VALUES (%s, %s, %s) RETURNING id, pseudo",
                (demande.email.lower(), demande.pseudo, hache)).fetchone()
    except psycopg.errors.UniqueViolation:
        raise HTTPException(409, "Cet e-mail est déjà utilisé")
FAUX_HACHE = hacheur.hash(secrets.token_hex())

class Connexion(BaseModel):
    email: EmailStr
    mot_de_passe: str = Field(max_length=128)
def empreinte(jeton):
    return hashlib.sha256(jeton.encode()).hexdigest()
@app.post("/connexion")
def se_connecter(demande: Connexion, reponse: Response):
    with connecter() as connexion:
        compte = connexion.execute(
            "SELECT id, pseudo, mot_de_passe_hache FROM utilisateurs "
            "WHERE email = %s", (demande.email.lower(),)).fetchone()
    hache = compte["mot_de_passe_hache"] if compte else FAUX_HACHE
    try:
        hacheur.verify(hache, demande.mot_de_passe)
    except (VerifyMismatchError, InvalidHashError):
        raise HTTPException(401, "E-mail ou mot de passe incorrect")

    jeton = secrets.token_urlsafe(32)
    with connecter() as connexion:
        connexion.execute(
            "INSERT INTO sessions VALUES (%s, %s, now() + interval '7 days')",
            (empreinte(jeton), compte["id"]))
    reponse.set_cookie("session", jeton, max_age=7 * 24 * 3600,
                       httponly=True, secure=True, samesite="lax")
    return {"pseudo": compte["pseudo"]}
@app.get("/moi")
def qui_suis_je(session: str | None = Cookie(None)):
    with connecter() as connexion:
        compte = connexion.execute(
            "SELECT u.id, u.pseudo, u.est_admin FROM sessions s "
            "JOIN utilisateurs u ON u.id = s.utilisateur_id "
            "WHERE s.jeton_hache = %s AND s.expire_le > now()",
            (empreinte(session or ""),)).fetchone()
    if compte is None:
        raise HTTPException(401, "Connecte-toi d'abord")
    return compte
@app.post("/deconnexion", status_code=204)
def se_deconnecter(reponse: Response, session: str | None = Cookie(None)):
    with connecter() as connexion:
        connexion.execute("DELETE FROM sessions WHERE jeton_hache = %s",
                          (empreinte(session or ""),))
    reponse.delete_cookie("session", httponly=True, secure=True, samesite="lax")

class Oubli(BaseModel):
    email: EmailStr

@app.post("/mot-de-passe/oubli", status_code=204)
def oublier(demande: Oubli, taches: BackgroundTasks):
    if not envoi_possible():
        raise HTTPException(503, "L'envoi d'e-mails n'est pas configuré")
    jeton = secrets.token_urlsafe(32)
    with connecter() as connexion:
        connexion.execute("DELETE FROM reinitialisations WHERE expire_le < now()")
        # Au plus 3 liens par heure et par compte.
        compte = connexion.execute(
            "SELECT id, email FROM utilisateurs u WHERE email = %s AND "
            "(SELECT count(*) FROM reinitialisations WHERE utilisateur_id = u.id) < 3",
            (demande.email.lower(),)).fetchone()
        if compte:
            connexion.execute(
                "INSERT INTO reinitialisations VALUES (%s, %s, now() + interval '1 hour')",
                (empreinte(jeton), compte["id"]))
    # Envoyé après la réponse : même réponse et même délai si le compte n'existe pas.
    if compte:
        taches.add_task(envoyer_lien, compte["email"], jeton)

class NouveauMotDePasse(BaseModel):
    jeton: str = Field(max_length=100)
    mot_de_passe: str = Field(min_length=8, max_length=128)

@app.post("/mot-de-passe/nouveau", status_code=204)
def changer_mot_de_passe(demande: NouveauMotDePasse):
    with connecter() as connexion:
        # Le lien est effacé en même temps qu'il est lu : il ne sert qu'une fois.
        lien = connexion.execute(
            "DELETE FROM reinitialisations WHERE jeton_hache = %s AND expire_le > now() "
            "RETURNING utilisateur_id", (empreinte(demande.jeton),)).fetchone()
        if lien is None:
            raise HTTPException(400, "Ce lien a expiré ou a déjà servi")
        numero = lien["utilisateur_id"]
        connexion.execute("UPDATE utilisateurs SET mot_de_passe_hache = %s WHERE id = %s",
                          (hacheur.hash(demande.mot_de_passe), numero))
        # On déconnecte tous les appareils et on annule les autres liens.
        connexion.execute("DELETE FROM sessions WHERE utilisateur_id = %s", (numero,))
        connexion.execute("DELETE FROM reinitialisations WHERE utilisateur_id = %s", (numero,))

class Suppression(BaseModel):
    mot_de_passe: str = Field(max_length=128)

@app.post("/compte/suppression", status_code=204)
def supprimer_compte(demande: Suppression, reponse: Response,
                     compte: dict = Depends(qui_suis_je)):
    with connecter() as connexion:
        hache = connexion.execute(
            "SELECT mot_de_passe_hache FROM utilisateurs WHERE id = %s",
            (compte["id"],)).fetchone()["mot_de_passe_hache"]
    try:
        hacheur.verify(hache, demande.mot_de_passe)
    except (VerifyMismatchError, InvalidHashError):
        raise HTTPException(403, "Mot de passe incorrect")
    # Les notes et les sessions partent avec le compte (ON DELETE CASCADE).
    with connecter() as connexion:
        connexion.execute("DELETE FROM utilisateurs WHERE id = %s", (compte["id"],))
    reponse.delete_cookie("session", httponly=True, secure=True, samesite="lax")

# "inconnu" : note donnée à l'inscription, sans contexte ni date.
Contexte = Literal["seul", "couple", "famille", "amis", "inconnu"]

class Note(BaseModel):
    film_id: int
    contexte: Contexte
    vu_le: date | None = None
    note: int = Field(ge=1, le=5)

@app.put("/notes", status_code=204)
def noter(demande: Note, compte: dict = Depends(qui_suis_je)):
    if (demande.contexte == "inconnu") != (demande.vu_le is None):
        raise HTTPException(422, "La date est obligatoire, sauf si le contexte est inconnu")
    # Un jour de marge : le serveur et l'utilisateur peuvent avoir un fuseau different.
    if demande.vu_le and demande.vu_le > date.today() + timedelta(days=1):
        raise HTTPException(422, "La date est dans le futur")
    try:
        with connecter() as connexion:
            connexion.execute(
                "INSERT INTO notes (utilisateur_id, film_id, contexte, vu_le, note) "
                "VALUES (%s, %s, %s, %s, %s) "
                "ON CONFLICT (utilisateur_id, film_id, contexte) "
                "DO UPDATE SET note = EXCLUDED.note, vu_le = EXCLUDED.vu_le",
                (compte["id"], demande.film_id, demande.contexte,
                 demande.vu_le, demande.note))
            # Une note avec un vrai contexte remplace celle de l'inscription.
            if demande.contexte != "inconnu":
                connexion.execute(
                    "DELETE FROM notes WHERE utilisateur_id = %s "
                    "AND film_id = %s AND contexte = 'inconnu'",
                    (compte["id"], demande.film_id))
    except psycopg.errors.ForeignKeyViolation:
        raise HTTPException(404, "Ce film n'existe pas")

@app.get("/mes-notes")
def lister_mes_notes(compte: dict = Depends(qui_suis_je)):
    with connecter() as connexion:
        return connexion.execute(
            "SELECT n.film_id, n.contexte, n.vu_le, n.note, "
            "f.titre, f.annee, f.genres "
            "FROM notes n JOIN films f ON f.id = n.film_id "
            "WHERE n.utilisateur_id = %s ORDER BY n.vu_le DESC NULLS LAST, f.titre",
            (compte["id"],)).fetchall()

@app.delete("/notes/{film_id}/{contexte}", status_code=204)
def retirer_note(film_id: int, contexte: Contexte,
                 compte: dict = Depends(qui_suis_je)):
    with connecter() as connexion:
        connexion.execute(
            "DELETE FROM notes WHERE utilisateur_id = %s "
            "AND film_id = %s AND contexte = %s",
            (compte["id"], film_id, contexte))

def exiger_admin(compte: dict = Depends(qui_suis_je)):
    if not compte["est_admin"]:
        raise HTTPException(403, "Page réservée à l'administrateur")
    return compte

@app.get("/admin/statistiques")
def statistiques(admin: dict = Depends(exiger_admin)):
    with connecter() as connexion:
        totaux = connexion.execute(
            "SELECT (SELECT count(*) FROM utilisateurs) AS inscrits, "
            "(SELECT count(*) FROM utilisateurs "
            " WHERE cree_le > now() - interval '7 days') AS nouveaux, "
            "(SELECT count(*) FROM films) AS films, "
            "count(*) AS notes, count(DISTINCT film_id) AS films_notes, "
            "round(avg(note), 2)::float AS moyenne FROM notes").fetchone()
        par_note = connexion.execute(
            "SELECT note AS cle, count(*) AS nombre FROM notes GROUP BY note").fetchall()
        par_contexte = connexion.execute(
            "SELECT contexte AS cle, count(*) AS nombre "
            "FROM notes GROUP BY contexte").fetchall()
        # Jour k du tenseur : 0 = lundi, ..., 6 = dimanche.
        par_jour = connexion.execute(
            "SELECT extract(isodow FROM vu_le)::int - 1 AS cle, count(*) AS nombre "
            "FROM notes WHERE vu_le IS NOT NULL GROUP BY 1").fetchall()
        films = connexion.execute(
            "SELECT f.id, f.titre, f.annee, count(*) AS nombre, "
            "round(avg(n.note), 1)::float AS moyenne "
            "FROM notes n JOIN films f ON f.id = n.film_id "
            "GROUP BY f.id ORDER BY nombre DESC, moyenne DESC, f.titre LIMIT 10").fetchall()
        # Jamais le hachage du mot de passe, même pour l'administrateur.
        utilisateurs = connexion.execute(
            "SELECT u.id, u.pseudo, u.email, u.cree_le, u.est_admin, "
            "count(n.note) AS notes FROM utilisateurs u "
            "LEFT JOIN notes n ON n.utilisateur_id = u.id "
            "GROUP BY u.id ORDER BY u.cree_le DESC LIMIT 200").fetchall()
    return {"totaux": totaux, "par_note": par_note, "par_contexte": par_contexte,
            "par_jour": par_jour, "films": films, "utilisateurs": utilisateurs}

class Avis(BaseModel):
    film_id: int
    note: int = Field(ge=1, le=5)

class Essai(BaseModel):
    avis: list[Avis] = Field(max_length=len(FILMS_ESSAI))

@app.post("/essai")
def essayer(demande: Essai):
    """L'essai de la page d'accueil : sans compte, et rien n'est enregistré."""
    notes = {a.film_id: a.note for a in demande.avis if a.film_id in FILMS_ESSAI}
    try:
        modele = charger_modele()
    except FileNotFoundError:
        raise HTTPException(503, "Lance d'abord modeles/ncf.py et modeles/genres.py")
    conseils = recommander(modele, [{"film_id": f, "note": n} for f, n in notes.items()], 0, 6)["films"]
    with connecter() as connexion:
        fiches = {f["id"]: f for f in connexion.execute(
            "SELECT * FROM films WHERE id = ANY(%s)",
            (FILMS_ESSAI + [c["id"] for c in conseils],)).fetchall()}
    return {"choix": [fiches[f] for f in FILMS_ESSAI if f in fiches],
            "films": [fiches[c["id"]] | {"prevue": c["prevue"]} for c in conseils if c["id"] in fiches]}

@app.get("/recommandations")
def lister_recommandations(jour: int = Query(ge=0, le=6),
                           avec: Literal["seul", "couple", "famille", "amis"] | None = None,
                           compte: dict = Depends(qui_suis_je)):
    try:
        modele = charger_modele()
    except FileNotFoundError:
        raise HTTPException(503, "Lance d'abord modeles/ncf.py et modeles/genres.py")
    with connecter() as connexion:
        notes = connexion.execute(
            "SELECT film_id, contexte, note FROM notes WHERE utilisateur_id = %s",
            (compte["id"],)).fetchall()
        resultat = recommander(modele, notes, jour, avec=avec)
        fiches = {f["id"]: f for f in connexion.execute(
            "SELECT * FROM films WHERE id = ANY(%s)",
            ([f["id"] for f in resultat["films"]],)).fetchall()}
    resultat["films"] = [fiches[f["id"]] | f for f in resultat["films"]
                         if f["id"] in fiches]
    return resultat
