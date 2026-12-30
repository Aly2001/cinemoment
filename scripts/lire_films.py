films = []
with open("donnees/ml-1m/movies.dat", encoding="latin-1") as fichier:
    for ligne in fichier:
        numero, titre, genres = ligne.strip().split("::")
        annee = int(titre[-5:-1])
        films.append((int(numero), titre[:-7], annee, genres))

print(len(films))
print(films[0])
print(films[-1])