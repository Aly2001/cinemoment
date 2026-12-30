"""Modèle n° 1 : note prévue = mu + b_i (personne) + b_j (film) + b_k (jour)."""
import json
from pathlib import Path

FICHIER = Path(__file__).parent.parent / "modeles" / "sortie" / "biais.json"


def charger_modele():
    modele = json.loads(FICHIER.read_text(encoding="utf-8"))
    modele["films"] = {int(film): b for film, b in modele["films"].items()}
    return modele


def biais_personne(modele, notes):
    """b_i : moyenne prudente de ce que mu, le film et le jour n'expliquent pas."""
    restes = [n["note"] - modele["mu"]
              - modele["films"].get(n["film_id"], 0)
              - modele["jours"][n["vu_le"].weekday()] for n in notes]
    return sum(restes) / (len(restes) + modele["lam"])


def recommander(modele, notes, jour, nombre=10):
    b_i = biais_personne(modele, notes)
    b_k = modele["jours"][jour]
    deja_vus = {n["film_id"] for n in notes}
    # On classe avec la valeur non coupée, sinon plusieurs films seraient à égalité à 5.
    choix = sorted(((modele["mu"] + b_i + b_j + b_k, film)
                    for film, b_j in modele["films"].items()
                    if film not in deja_vus), reverse=True)[:nombre]
    return {
        "mu": modele["mu"], "b_personne": b_i, "b_jour": b_k,
        "films": [{"id": film, "b_film": modele["films"][film],
                   "prevue": min(5, max(1, valeur))} for valeur, film in choix],
    }
