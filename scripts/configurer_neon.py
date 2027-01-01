"""Attend que tu copies l'adresse (ou le mot de passe) Neon, puis remplit .env.neon."""
import re
import subprocess
from pathlib import Path
from urllib.parse import unquote, urlsplit
from dotenv import dotenv_values

def lire(texte, anciens):
    trouve = re.search(r"postgres(?:ql)?://[^\s'\"]+", texte)
    if trouve:
        a = urlsplit(trouve.group())
        return {"POSTGRES_HOST": (a.hostname or "").replace("-pooler", ""),
                "POSTGRES_DB": a.path.lstrip("/"),
                "POSTGRES_USER": unquote(a.username or ""),
                "POSTGRES_PASSWORD": unquote(a.password or "")}
    if re.fullmatch(r"npg_\w+", texte.strip()):
        return {**anciens, "POSTGRES_PASSWORD": texte.strip()}
    return None

def presse_papiers():
    return subprocess.run(["powershell", "-NoProfile", "-Command", "Get-Clipboard -Raw"],
                          capture_output=True, text=True).stdout

if __name__ == "__main__":
    while True:
        input("Copie l'adresse sur Neon, reviens ici, puis appuie sur Entree : ")
        valeurs = lire(presse_papiers(), dotenv_values(".env.neon"))
        if valeurs is None:
            print("-> Ce n'est pas l'adresse Neon. Recommence.")
        elif not valeurs["POSTGRES_PASSWORD"] or "*" in valeurs["POSTGRES_PASSWORD"]:
            print("-> Mot de passe cache : clique sur Show password, puis recopie.")
        else:
            break
    Path(".env.neon").write_text(
        "".join(f"{cle}='{valeur}'\n" for cle, valeur in valeurs.items()), encoding="utf-8")
    print("Fichier .env.neon rempli pour", valeurs["POSTGRES_HOST"])
