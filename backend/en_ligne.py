"""Version en ligne : le même serveur donne les pages et l'API."""
import time
from collections import deque
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from backend.main import app as api

ESSAIS_PAR_MINUTE = 30
ROUTES_LIMITEES = ("/api/connexion", "/api/inscription", "/api/compte/suppression",
                   "/api/mot-de-passe/oubli", "/api/mot-de-passe/nouveau")
essais = deque()

site = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)

@site.middleware("http")
async def limiter_les_essais(requete: Request, suite):
    # Le hachage Argon2 coûte cher : on limite les connexions et inscriptions.
    if requete.method == "POST" and requete.url.path in ROUTES_LIMITEES:
        maintenant = time.monotonic()
        while essais and maintenant - essais[0] > 60:
            essais.popleft()
        if len(essais) >= ESSAIS_PAR_MINUTE:
            return JSONResponse({"detail": "Trop d'essais, attends une minute"}, 429)
        essais.append(maintenant)
    return await suite(requete)

site.mount("/api", api)
site.mount("/", StaticFiles(directory="frontend/dist", html=True))
