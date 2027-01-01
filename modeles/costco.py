import numpy as np
import torch
from torch import nn
from effets import travail, base
from cp_situation import retirer_biais, codes, part, note

class CoSTCo(nn.Module):
    def __init__(self, K=20, canaux=64):
        super().__init__()
        self.tables = nn.ModuleList([nn.Embedding(n, K) for n in (97, 79, 4)])
        for table in self.tables:
            nn.init.normal_(table.weight, std=0.1)
        self.reseau = nn.Sequential(
            nn.Conv2d(1, canaux, (1, 3)), nn.ReLU(),
            nn.Conv2d(canaux, canaux, (K, 1)), nn.ReLU(), nn.Flatten(),
            nn.Dropout(0.2), nn.Linear(canaux, canaux), nn.ReLU(), nn.Linear(canaux, 1))

    def forward(self, i, j, k):
        image = torch.stack([t(x) for t, x in zip(self.tables, (i, j, k))], dim=2)
        return self.reseau(image.unsqueeze(1)).squeeze(1)

def erreur_costco(situation, tours=22):
    carres = []
    for p in range(1, 10):
        a, v = part != p, part == p
        r, prevu = retirer_biais(travail[a], travail[v], base)
        cases = [codes["personne"], codes["film"], codes["avec"] * situation]
        app = [torch.tensor(c[a]) for c in cases]
        val = [torch.tensor(c[v]) for c in cases]
        y = torch.tensor(r, dtype=torch.float32)
        torch.manual_seed(0)
        modele = CoSTCo()
        pas = torch.optim.Adam(modele.parameters(), lr=0.003, weight_decay=1e-4)
        for tour in range(tours):
            for lot in torch.randperm(len(y)).split(128):
                perte = ((modele(*[c[lot] for c in app]) - y[lot]) ** 2).mean()
                pas.zero_grad()
                perte.backward()
                pas.step()
        modele.eval()
        with torch.no_grad():
            carres.append((note[v] - prevu - modele(*val).numpy()) ** 2)
        print("part", p, "sur 9")
    return round(np.mean(np.concatenate(carres)) ** 0.5, 4)

print("CoSTCo sans situation", erreur_costco(0))
print("CoSTCo avec situation", erreur_costco(1))
