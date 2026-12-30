from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

hacheur = PasswordHasher()
h1 = hacheur.hash("soleil123")
h2 = hacheur.hash("soleil123")
print(h1)
print(h2)
print("Identiques ?", h1 == h2)
print("Bon mot de passe :", hacheur.verify(h1, "soleil123"))
try:
    hacheur.verify(h1, "pluie456")
except VerifyMismatchError:
    print("Mauvais mot de passe : refusé")