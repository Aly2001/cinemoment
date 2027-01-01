"""Version en ligne : le même serveur donne les pages et l'API."""
import time
from collections import deque
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from backend.main import app as api

ESSAIS_PAR_MINUTE = 30
CALCULS_PAR_MINUTE = 120
ROUTES_LIMITEES = ("/api/connexion", "/api/inscription", "/api/compte/suppression",
                   "/api/mot-de-passe/oubli", "/api/mot-de-passe/nouveau")
essais, calculs = deque(), deque()

site = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)

def compter(passages, limite):
    """Retient ce passage, et dit si la limite par minute est atteinte."""
    maintenant = time.monotonic()
    while passages and maintenant - passages[0] > 60:
        passages.popleft()
    if len(passages) >= limite:
        return True
    passages.append(maintenant)
    return False

@site.middleware("http")
async def limiter_les_essais(requete: Request, suite):
    # Le hachage Argon2 coûte cher : on limite les connexions et inscriptions.
    if requete.method == "POST" and requete.url.path in ROUTES_LIMITEES:
        refus = compter(essais, ESSAIS_PAR_MINUTE)
    elif requete.url.path == "/api/essai":
        # Compteur à part : l'essai de l'accueil ne bloque jamais les connexions.
        refus = compter(calculs, CALCULS_PAR_MINUTE)
    else:
        refus = False
    if refus:
        return JSONResponse({"detail": "Trop d'essais, attends une minute"}, 429)
    return await suite(requete)

site.mount("/api", api)
site.mount("/", StaticFiles(directory="frontend/dist", html=True))
