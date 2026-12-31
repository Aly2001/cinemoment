import numpy as np

noms, G = [], np.zeros((3953, 18))
with open("donnees/ml-1m/movies.dat", encoding="latin-1") as fichier:
    for ligne in fichier:
        numero, titre, genres = ligne.strip().split("::")
        for genre in genres.split("|"):
            if genre not in noms:
                noms.append(genre)
            G[int(numero), noms.index(genre)] = 1

G = G / np.sqrt(np.maximum(1, G.sum(axis=1, keepdims=True)))
np.savez("modeles/sortie/genres.npz", G=G)
print(len(noms), "genres :", noms)
print("Toy Story :", G[1][G[1] > 0].round(2))