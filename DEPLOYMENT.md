# HeyTable.io - Deployment Guide

Ovaj dokument opisuje kako je aplikacija deploy-ovana na Hetzner server sa Coolify-jem.

---

## Infrastruktura

| Komponenta | Vrednost |
|------------|----------|
| **Server** | Hetzner CX22 (2 vCPU, 4GB RAM, 40GB SSD) |
| **IP Adresa** | 46.224.108.82 |
| **OS** | Ubuntu 24.04 |
| **Orchestration** | Coolify (self-hosted) |
| **Cena** | ~€4.50/mesec |

---

## URL-ovi

| Servis | URL |
|--------|-----|
| **Coolify Dashboard** | http://46.224.108.82:8000 |
| **Frontend** | http://okwg8ckswo048wkk8g4scww4.46.224.108.82.sslip.io |
| **Backend API** | http://b4kwgcs0gs40k4g84g8o0so8.46.224.108.82.sslip.io |
| **Backend Health** | http://b4kwgcs0gs40k4g84g8o0so8.46.224.108.82.sslip.io/api/health |

---

## GitHub Repozitorijumi

| Repo | URL | Pristup |
|------|-----|---------|
| Backend | https://github.com/Beeutifull/heytable.io-be.git | Private |
| Frontend | https://github.com/Beeutifull/heytable.io-fe.git | Private |

**Git Config (lokalno za ove projekte):**
```bash
git config user.name "Beeutifull"
git config user.email "nemanjacvetojevic@gmail.com"
```

---

## Coolify Setup

### 1. Instalacija Coolify-a

```bash
ssh root@46.224.108.82
curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash
```

Posle instalacije, Coolify je dostupan na `http://46.224.108.82:8000`

### 2. GitHub App

- Ime: `coolify-heytable`
- Povezan sa repozitorijumima: `heytable.io-be`, `heytable.io-fe`
- Webhook endpoint: `http://46.224.108.82:8000`

---

## PostgreSQL Baza

| Parametar | Vrednost |
|-----------|----------|
| **Tip** | PostgreSQL 17 (alpine) |
| **Database** | heytable |
| **Username** | postgres |
| **Internal URL** | `postgresql://postgres:PASSWORD@mck84k0ccscwk0kwskssso84:5432/heytable` |

**Napomena:** Baza je dostupna samo interno (iz Docker mreže), nije eksponirana na internet.

### Prisma Migracije

Migracije se pokreću ručno nakon deploy-a:

```bash
ssh root@46.224.108.82
docker exec <backend-container-name> npx prisma migrate deploy
```

Za pronalaženje imena kontejnera:
```bash
docker ps --format '{{.Names}}' | grep -i b4kwgcs
```

---

## Backend Konfiguracija

### Environment Variables

```env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://postgres:PASSWORD@mck84k0ccscwk0kwskssso84:5432/heytable
JWT_SECRET=<secure-random-string>
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=<your-openai-api-key>
FRONTEND_URL=http://okwg8ckswo048wkk8g4scww4.46.224.108.82.sslip.io
APP_URL=http://b4kwgcs0gs40k4g84g8o0so8.46.224.108.82.sslip.io
```

**Generisanje JWT_SECRET:**
```bash
openssl rand -base64 48
```

### Coolify Podešavanja

- **Build Pack:** Nixpacks
- **Branch:** main
- **Port:** 3000
- **Is static site:** NE

---

## Frontend Konfiguracija

### Environment Variables

```env
VITE_API_URL=http://b4kwgcs0gs40k4g84g8o0so8.46.224.108.82.sslip.io/api
```

**VAŽNO:** `VITE_` varijable su build-time, mora se uraditi **Redeploy** (ne samo Restart) kada se promene.

### Coolify Podešavanja

- **Build Pack:** Nixpacks
- **Branch:** main
- **Is static site:** DA
- **Is SPA:** DA
- **Publish Directory:** `dist`
- **Install Command:** `npm ci`
- **Build Command:** `npm run build`

---

## Česti Problemi i Rešenja

### 1. `npm ci` fails - package-lock.json out of sync

**Simptom:** Build pada sa greškom o package-lock.json

**Rešenje:**
```bash
cd backend  # ili frontend
rm package-lock.json
npm install
git add package-lock.json
git commit -m "Fix: Sync package-lock.json"
git push
```

### 2. Vite verzija nekompatibilna sa Node.js

**Simptom:** `Vite requires Node.js version 20.19+ or 22.12+`

**Rešenje:** Downgrade Vite na 5.x verziju:
```bash
cd frontend
npm uninstall vite @vitejs/plugin-react
npm install vite@5.4.11 @vitejs/plugin-react@4.3.3 --save-dev
git add -A
git commit -m "Fix: Downgrade Vite for Node.js compatibility"
git push
```

### 3. CORS greška

**Simptom:** `Access-Control-Allow-Origin` error u browser konzoli

**Rešenje:** Proveri `FRONTEND_URL` environment varijablu na backend-u. Mora da sadrži tačan URL frontend-a (bez trailing slash).

### 4. API ruta nije pronađena (404)

**Simptom:** `Route POST /auth/register not found`

**Rešenje:** Proveri `VITE_API_URL` na frontend-u. Mora da se završava sa `/api`:
```
VITE_API_URL=http://backend-domain/api
```

### 5. Frontend prikazuje blank page

**Simptom:** HTML se učita ali stranica je prazna

**Rešenje:**
1. Proveri da li je `Publish Directory` postavljen na `dist`
2. Proveri da li je `Is static site` čekirano
3. Proveri browser konzolu za JavaScript greške
4. Forsiraj rebuild sa malom promenom u kodu

### 6. Build preskočen (No configuration changed)

**Simptom:** Coolify kaže "Build step skipped"

**Rešenje:** Napravi malu promenu u kodu (npr. dodaj komentar) i commituj:
```bash
echo "<!-- rebuild -->" >> index.html
git add -A && git commit -m "Trigger rebuild" && git push
```

---

## SSH Pristup Serveru

```bash
ssh root@46.224.108.82
```

SSH ključ je `~/.ssh/id_ed25519` (lokalno na računaru).

### Korisne Komande

```bash
# Lista svih kontejnera
docker ps

# Logovi kontejnera
docker logs <container-name>

# Uđi u kontejner
docker exec -it <container-name> bash

# Restart kontejnera
docker restart <container-name>

# Proveri disk space
df -h

# Proveri memoriju
free -h
```

---

## Backup

### Baza Podataka

```bash
# Backup
docker exec <postgres-container> pg_dump -U postgres heytable > backup.sql

# Restore
docker exec -i <postgres-container> psql -U postgres heytable < backup.sql
```

### Environment Variables

Sačuvaj `.env` fajlove i Coolify environment varijable u password manager.

**Lokacija Coolify env fajla:**
```
/data/coolify/source/.env
```

---

## Budući Koraci

1. **Domen** - Kupi domen (npr. heytable.io) i podesi DNS:
   - `api.heytable.io` → backend
   - `app.heytable.io` → frontend

2. **SSL/HTTPS** - Coolify automatski generiše Let's Encrypt certifikate kada se podesi domen

3. **Backups** - Uključi Hetzner backup (+20% cene) ili podesi automatski pg_dump

4. **Monitoring** - Podesi alerting u Coolify-u za downtime

5. **OpenAI API** - Dodaj pravi API ključ za Whisper/GPT funkcionalnost

---

## Kontakt

- **GitHub:** Beeutifull
- **Email:** nemanjacvetojevic@gmail.com

---

*Poslednje ažuriranje: December 2024*
