"""Envoie le lien « mot de passe oublié » avec l'API de Resend."""
import json
import logging
import os
from urllib.error import URLError
from urllib.request import Request, urlopen

journal = logging.getLogger("uvicorn.error")

def adresse_du_site():
    # Render donne RENDER_EXTERNAL_URL ; on ne se fie jamais à l'adresse envoyée par le visiteur.
    return (os.getenv("SITE_URL") or os.getenv("RENDER_EXTERNAL_URL")
            or "http://localhost:5173").rstrip("/")

def envoi_possible():
    # Sur ton PC, le lien s'affiche dans le terminal : pas besoin d'e-mail.
    return bool(os.getenv("RESEND_API_KEY") and os.getenv("EXPEDITEUR")) or not os.getenv("RENDER")

def envoyer_lien(email, jeton):
    # Après le #, le jeton n'est pas envoyé au serveur : il n'apparaît pas dans ses journaux.
    lien = f"{adresse_du_site()}/#jeton={jeton}"
    if not os.getenv("RESEND_API_KEY"):
        print("\nLien de test (sur ton PC seulement) :", lien, "\n", flush=True)
        return
    texte = ("Bonjour,\n\nQuelqu'un a demandé un nouveau mot de passe pour ton compte CinéMoment.\n"
             f"Pour le choisir, ouvre ce lien. Il marche une seule fois, pendant une heure :\n\n{lien}\n\n"
             "Si ce n'est pas toi, ignore ce message : ton mot de passe ne change pas.\n\nCinéMoment")
    requete = Request("https://api.resend.com/emails", method="POST",
                      data=json.dumps({"from": os.environ["EXPEDITEUR"], "to": [email],
                                       "subject": "Ton nouveau mot de passe CinéMoment",
                                       "text": texte}).encode(),
                      headers={"Authorization": f"Bearer {os.environ['RESEND_API_KEY']}",
                               "Content-Type": "application/json",
                               "User-Agent": "cinemoment/1.0"})
    try:
        urlopen(requete, timeout=10).close()
    except URLError as erreur:
        journal.error("E-mail non envoyé : %s", erreur)
