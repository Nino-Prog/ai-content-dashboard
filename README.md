# AI Content Dashboard

A SaaS-style AI content generation app where users sign up, choose a content type, generate AI-powered content via the Claude API, edit it, and save it to their personal dashboard. Accounts include a monthly usage limit (10 generations on the free tier) to simulate real SaaS tier logic.

---

## What the App Does

- **Register / Login** — JWT-authenticated accounts with bcrypt-hashed passwords
- **Generate Content** — Choose from three content types using Claude claude-sonnet-4-6:
  - **Blog Post** — 400-word post with intro, 3 sections, and conclusion
  - **Instagram Caption** — 3 caption options under 150 characters with hashtags
  - **Professional Email** — Subject line, body, and sign-off
- **Edit in Place** — Generated content loads into an editable textarea before saving
- **Save to Dashboard** — Saved content persists per user with title + type badge
- **Usage Meter** — Live progress bar tracks monthly generation usage (green → yellow → red)
- **Delete Content** — Remove saved items from your dashboard

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TailwindCSS, React Router v6 |
| Backend | Node.js, Express (ESM), JWT, bcrypt |
| Database | PostgreSQL (via `pg` connection pool) |
| AI | Anthropic Claude API (`@anthropic-ai/sdk`, streaming) |
| Auth | JSON Web Tokens (7-day expiry) |
| Notifications | react-hot-toast |

---

## Screenshots

### Dashboard
> Saved content cards with color-coded type badges and delete controls.

![Dashboard](docs/dashboard.png)

### Generate Page
> Content type selector, topic input, AI output editor, and usage meter.

![Generate](docs/generate.png)

---

## How to Run Locally

### Prerequisites
- Node.js 18+
- PostgreSQL running locally
- Anthropic API key (from [console.anthropic.com](https://console.anthropic.com))

### 1. Clone and install

```bash
git clone https://github.com/Nino-Prog/ai-content-dashboard.git
cd ai-content-dashboard

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Configure environment

```bash
cd ..  # back to project root
cp .env.example .env
```

Edit `.env` with your values:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/ai_content_dashboard
JWT_SECRET=your_super_secret_jwt_key_here
ANTHROPIC_API_KEY=sk-ant-...
PORT=3001
```

### 3. Set up the database

```bash
psql $DATABASE_URL -f server/db/schema.sql
```

### 4. Start the servers

In one terminal (backend):
```bash
cd server && npm run dev
```

In another terminal (frontend):
```bash
cd client && npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## SaaS Usage Tier Logic

Every user account starts on the **free tier** with a limit of **10 generations per month**. The server enforces this limit before calling the Claude API — once reached, the API returns `403` with an upgrade prompt. The usage counter increments atomically in the database after each successful generation.

The generate page displays a live usage meter:
- **Green** — under 70% used
- **Yellow** — 70–90% used  
- **Red** — over 90% used (limit approaching)

This simulates the kind of metered billing gate you'd find in production SaaS products (with a real billing integration swapped in for the tier upgrade flow).

---

## Project Structure

```
ai-content-dashboard/
├── .env.example
├── server/
│   ├── index.js          # Express app entry point
│   ├── package.json
│   ├── db/
│   │   ├── pool.js       # PostgreSQL connection pool
│   │   └── schema.sql    # Users + content tables
│   ├── middleware/
│   │   └── auth.js       # JWT verification middleware
│   └── routes/
│       ├── auth.js       # /api/auth (register, login)
│       ├── content.js    # /api/content (list, save, delete)
│       └── generate.js   # /api/generate (Claude API call)
└── client/
    ├── vite.config.js    # Proxy /api → localhost:3001
    ├── package.json
    └── src/
        ├── App.jsx        # Routes + auth provider
        ├── context/
        │   └── AuthContext.jsx
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── Dashboard.jsx
            └── Generate.jsx
```
