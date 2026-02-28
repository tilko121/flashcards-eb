# Kartice — Setup Guide

Kartice is a flashcard app with spaced repetition (SM-2). The server and client run as a single Node.js process: Express serves the built React app as static files, so only one port is needed.

---

## Requirements

| Tool | Minimum version |
|------|----------------|
| Node.js | **22** or newer (required for the built-in `node:sqlite` module) |
| npm | 9 or newer (comes with Node 22) |

Check your version:

```bash
node -v
npm -v
```

If you need to install or upgrade Node.js, use [nvm](https://github.com/nvm-sh/nvm) or your OS package manager.

---

## Project layout (relevant paths)

```
kartice/                  ← project root, run all commands from here
├── server/
│   ├── .env              ← YOU MUST CREATE THIS (see step 3)
│   ├── .env.example      ← template to copy from
│   └── data/
│       └── kartice.db    ← database, created on first migrate
├── client/
│   └── dist/             ← built frontend, created by npm run build
└── uploads/              ← card images, created automatically
```

---

## 1. Get the code

```bash
git clone <your-repo-url> kartice
cd kartice
```

---

## 2. Install dependencies

```bash
npm install
```

---

## 3. Create `server/.env`

This is the most important step. The server will not start without it.

Copy the example file from the project root:

```bash
cp server/.env.example server/.env
```

Open it:

```bash
nano server/.env
```

### What the file must contain

```dotenv
# ── Server ────────────────────────────────────────────────────────────────
PORT=4000
NODE_ENV=production

# ── JWT ───────────────────────────────────────────────────────────────────
# Generate with:
#   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=replace_with_64_char_random_hex
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRY_DAYS=30

# ── Security ──────────────────────────────────────────────────────────────
BCRYPT_ROUNDS=12

# ── Admin account ─────────────────────────────────────────────────────────
# Only used on the very first run when no admin account exists yet.
# Change this before running migrate for the first time.
ADMIN_SEED_PASSWORD=YourStrongPasswordHere

# ── CORS ──────────────────────────────────────────────────────────────────
# Leave this line out (or commented) in production.
# The frontend is served from the same origin as the API, so CORS is not needed.
# Only uncomment if you are running the frontend on a separate server/port.
# CORS_ORIGIN=http://localhost:5173
```

### Generate a JWT secret

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the 64-character output and paste it as the value of `JWT_SECRET`.

> **Important:** `CORS_ORIGIN` must be absent (or commented out) in production. If it is set, the server will reject requests from the browser because the origin header will not match.

---

## 4. Build the client

```bash
npm run build
```

This compiles the React frontend into `client/dist/`. The server serves these files automatically when `NODE_ENV=production`.

---

## 5. Run database migrations

```bash
npm run migrate
```

This creates `server/data/kartice.db`, applies the schema, and creates the admin account with the password you set as `ADMIN_SEED_PASSWORD`. It is safe to run multiple times — it will not overwrite existing data.

---

## 6. Start the server

```bash
npm start
```

The app is now running at `http://localhost:4000`.

Log in with:

- **Email:** `admin@kartice.local`
- **Password:** the value you set as `ADMIN_SEED_PASSWORD`

**Change the admin password immediately** after your first login via the Admin panel (Admin → user row → Reset PW).

---

## 7. (Recommended) Keep the server running with PM2

Without a process manager the server stops when you close the terminal. [PM2](https://pm2.keymetrics.io/) keeps it running and restarts it after crashes or reboots.

```bash
npm install -g pm2
pm2 start "npm start" --name kartice --cwd /path/to/kartice
pm2 save
pm2 startup    # follow the printed instructions to enable autostart
```

Useful commands:

```bash
pm2 status          # see running processes
pm2 logs kartice    # tail the logs
pm2 restart kartice # restart after an update
pm2 stop kartice    # stop
```

---

## 8. (Recommended) Put Nginx in front

Running Node directly on port 80/443 requires root and has no HTTPS support. Nginx handles both.

### Install

```bash
# Debian / Ubuntu
sudo apt install nginx

# RHEL / Fedora
sudo dnf install nginx
```

### Site config

Replace `your-domain.com` with your domain or server IP.

```bash
sudo nano /etc/nginx/sites-available/kartice
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Match the server's 10 MB upload limit
    client_max_body_size 10m;

    location / {
        proxy_pass         http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header   Host              $host;
        proxy_set_header   X-Real-IP         $remote_addr;
        proxy_set_header   X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/kartice /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### HTTPS with Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## 9. Updating Kartice

```bash
git pull
npm install
npm run build
npm run migrate
pm2 restart kartice
```

---

## Development mode

Development runs the Express server and the Vite dev server in parallel (hot reload on both):

```bash
# Uses server/.env automatically — keep CORS_ORIGIN=http://localhost:5173 uncommented for dev
npm run dev
```

The Vite server runs on `http://localhost:5173` and proxies `/api` and `/uploads` to Express on port 4000.

For dev, your `server/.env` should have:

```dotenv
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

---

## Persistent data

These paths must **not** be deleted between deployments:

| Path | Contents |
|------|----------|
| `server/data/kartice.db` | SQLite database — all users, decks, cards, progress |
| `uploads/` | Uploaded card images |

On cloud platforms (Railway, Render, Fly.io, etc.) make sure both paths are on a **persistent volume**. Ephemeral filesystems wipe data on every redeploy.

---

## User roles

| Role | Can do |
|------|--------|
| `admin` | Everything — create/delete users, reset any password, manage all decks |
| `moderator` | Create, edit, delete decks and cards; import/export; upload images |
| `user` | View decks and study cards only |

The first admin is seeded automatically on first run. Additional users are created by an admin in the Admin panel. There is no public registration.

---

## Environment variables — reference

| Variable | Default | Required | Description |
|----------|---------|----------|-------------|
| `PORT` | `4000` | No | Port the server listens on |
| `NODE_ENV` | `development` | **Yes** | Set to `production` for `npm start` |
| `JWT_SECRET` | — | **Yes** | 64-char random hex string |
| `JWT_EXPIRES_IN` | `15m` | No | Access token lifetime |
| `REFRESH_TOKEN_EXPIRY_DAYS` | `30` | No | Refresh token lifetime in days |
| `BCRYPT_ROUNDS` | `12` | No | Password hashing cost (10–14 reasonable) |
| `ADMIN_SEED_PASSWORD` | `ChangeMe123!` | No* | Admin password on first run |
| `CORS_ORIGIN` | *(unset)* | No | Set only for a separate frontend origin |
| `UPLOADS_DIR` | `uploads` | No | Path for uploaded images (relative to project root) |

\* Defaults to `ChangeMe123!` if not set — always override this before the first run.
