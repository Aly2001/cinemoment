"""Calcule le modèle n° 1 (biais) et l'enregistre pour l'application."""
import json
from pathlib import Path

from preparation import charger, decouper, jour

LAM = 5


def biais(reste, groupe):
    paquets = reste.groupby(groupe)
    return paquets.sum() / (paquets.count() + LAM)


entrainement, _, _ = decouper(charger())
mu = entrainement["note"].mean()

reste = entrainement["note"] - mu
b_film = biais(reste, entrainement["film"])

reste = reste - entrainement["film"].map(b_film)
b_personne = biais(reste, entrainement["utilisateur"])

reste = reste - entrainement["utilisateur"].map(b_personne)
b_jour = biais(reste, jour(entrainement))

# Les personnes de MovieLens restent ici : l'application recalcule b_i
# pour ses propres utilisateurs, à partir de leurs notes.
sortie = Path("modeles/sortie/biais.json")
sortie.parent.mkdir(exist_ok=True)
sortie.write_text(json.dumps({
    "mu": mu,
    "lam": LAM,
    "films": {int(film): round(b, 5) for film, b in b_film.items()},
    "jours": [round(b_jour[k], 5) for k in range(7)],
}), encoding="utf-8")
print("Modèle enregistré :", len(b_film), "films, mu =", round(mu, 3))
