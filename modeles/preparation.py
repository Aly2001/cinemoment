import numpy as np
import pandas as pd

def charger():
    colonnes = ["utilisateur", "film", "note", "temps"]
    return pd.read_csv("donnees/ml-1m/ratings.dat", sep="::",
                       engine="python", names=colonnes)

def decouper(notes, graine=42):
    ordre = np.random.default_rng(graine).permutation(len(notes))
    a, b = int(0.8 * len(notes)), int(0.9 * len(notes))
    return notes.iloc[ordre[:a]], notes.iloc[ordre[a:b]], notes.iloc[ordre[b:]]
def jour(notes):
    return (notes["temps"] // 86400 + 3) % 7