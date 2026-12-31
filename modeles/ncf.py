import torch
from torch import nn
from matrices import P, Q, r, base, films, personnes, validation
import numpy as np
torch.manual_seed(0)

class NCF(nn.Module):
    def __init__(self, K=32):
        super().__init__()
        self.p, self.q = nn.Embedding(6041, K), nn.Embedding(3953, K)
        nn.init.normal_(self.p.weight, std=0.1)
        nn.init.normal_(self.q.weight, std=0.1)
        self.reseau = nn.Sequential(nn.Linear(2 * K, 64), nn.ReLU(), nn.Dropout(0.2),
                                    nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 1))

    def forward(self, i, j):
        return self.reseau(torch.cat([self.p(i), self.q(j)], dim=1)).squeeze(1)

modele = NCF()
i, j = torch.tensor(personnes), torch.tensor(films)
y = torch.tensor(r, dtype=torch.float32)
v_i = torch.tensor(validation["utilisateur"].to_numpy())
v_j = torch.tensor(validation["film"].to_numpy())
v_y = torch.tensor(validation["note"].to_numpy() - base, dtype=torch.float32)

pas = torch.optim.Adam(modele.parameters(), lr=0.002, weight_decay=1e-5)
for tour in range(12):
    modele.train()
    for lot in torch.randperm(len(y)).split(4096):
        perte = ((modele(i[lot], j[lot]) - y[lot]) ** 2).mean()
        pas.zero_grad()
        perte.backward()
        pas.step()
    modele.eval()
    with torch.no_grad():
        e_app = ((modele(i, j) - y) ** 2).mean().sqrt().item()
        e_val = ((modele(v_i, v_j) - v_y) ** 2).mean().sqrt().item()
    print(tour + 1, round(e_app, 3), round(e_val, 4))

with torch.no_grad():
    reseau = modele(v_i, v_j).numpy()
mf = (P[validation["utilisateur"]] * Q[validation["film"]]).sum(axis=1)
vrai = v_y.numpy()
print("Correlation", np.corrcoef(mf - vrai, reseau - vrai)[0, 1].round(3))
for a in np.arange(0, 1.01, 0.1):
    e = a * mf + (1 - a) * reseau - vrai
    print(round(a, 1), round((e ** 2).mean() ** 0.5, 4))
d = mf - reseau
print("Meilleur a :", (d * (vrai - reseau)).sum() / (d ** 2).sum())

poids = {nom: t.numpy() for nom, t in modele.state_dict().items() if nom != "p.weight"}
np.savez("modeles/sortie/ncf.npz", **poids)
print("NCF enregistre")
