# 1. Construire les pages
FROM node:24-slim AS pages
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 2. Le serveur Python, avec les pages et les modèles
FROM python:3.14-slim
WORKDIR /app
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ backend/
COPY modeles/sortie/ modeles/sortie/
COPY --from=pages /app/dist frontend/dist
ENV PGSSLMODE=require
CMD ["sh", "-c", "uvicorn backend.en_ligne:site --host 0.0.0.0 --port ${PORT:-10000}"]
