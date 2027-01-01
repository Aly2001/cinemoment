import pandas as pd

notes = pd.read_csv("donnees/Movie_DePaulMovie/ratings.txt", keep_default_na=False)
notes.columns = ["personne", "film", "note", "jour", "lieu", "avec"]
print(len(notes), "notes,", notes["personne"].nunique(), "personnes,",
      notes["film"].nunique(), "films")
print(notes.groupby("avec")["note"].agg(["count", "mean"]).round(2))

film = notes[notes["film"] == "tt0147800"]
print(film.groupby("avec")["note"].agg(["count", "mean"]).round(2))

situees = notes[notes["avec"] != "NA"]
ecart = situees.groupby(["personne", "film"])["note"].agg(["count", "min", "max"])
ecart = ecart[ecart["count"] > 1]
print(len(ecart), "couples personne-film,", round((ecart["max"] > ecart["min"]).mean(), 2), "changent")