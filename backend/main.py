import os
import psycopg
from argon2 import PasswordHasher
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from psycopg.rows import dict_row
from pydantic import BaseModel, EmailStr, Field
import secrets
from argon2.exceptions import InvalidHashError, VerifyMismatchError
import hashlib
from fastapi import Cookie, Response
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
def lister_films(limite: int = Query(20, ge=1, le=100)):
    with connecter() as connexion:
        return connexion.execute(
            "SELECT * FROM films ORDER BY id LIMIT %s", (limite,)).fetchall()

class Inscription(BaseModel):
    email: EmailStr
    pseudo: str = Field(min_length=2, max_length=30)
    mot_de_passe: str = Field(min_length=12, max_length=128)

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
            "SELECT u.id, u.pseudo FROM sessions s "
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