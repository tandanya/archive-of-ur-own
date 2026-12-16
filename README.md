# Archive of Ur Own

**Your life's work on your own server, accessible from any secure connection.**

A self-hosted, open-source personal archive for someone who wants to own their data rather than rent it from a cloud company that might breach it, mine it, or shut down tomorrow.


---

## Demo

![Archive of Ur Own Demo](demo.gif)

---

## Why This Exists

Archiving your own work using other services can be fishy these days. Cloud companies have data breaches, shady terms of service, and overall you can never really know what happens with your data in their hands.

Archive of Ur Own is a solution for anyone who wants to archive their life's work in a digital format. For a student, this might look like saving coursework, favorite assignments, lecture notes, or art projects. For a professional, it could be a living portfolio that grows with your career.

The platform is a **self-hosted archive** that runs on your own hardware -- a home server, a Raspberry Pi, a VPS, or even an old laptop. Your files never touch a third-party cloud. You control the storage, the access, and the backups.

---

## What It Does

**Two modes:**

- **Vault** -- Your private archive. Everything you upload starts here. Only you can see it, behind JWT auth and bcrypt-hashed passwords.
- **Portfolio** -- The public face. Choose which items to share. Visitors see a clean, browsable portfolio at /p/yourname. Everything else stays locked.

**Key features:**

- Upload files with drag-and-drop or file picker
- Organize into folders
- Toggle any file between private (vault) and public (portfolio)
- Preview images, PDFs, videos, and Markdown files directly in the browser
- Obsidian-flavored Markdown support (wiki-links, embeds, frontmatter stripping)
- Search across your archive
- Multi-select files for batch move and batch delete
- Folder browsing on the portfolio page
- Basic User interface customization 
- Mobile-friendly -- access your archive from your phone over HTTPS
- Single SQLite database file -- easy to back up, migrate, or inspect
- Local filesystem storage -- no object storage services, no S3, no dependencies

---

## The Bigger Picture

Your archive is not just storage. It is a structured dataset of everything you have created.

The data is stored in a way that makes it possible to:

- **Sync across devices** -- the API serves files over HTTPS, accessible from anywhere
- **Pull from external tools** -- the REST API can be consumed by scripts, apps, or automation
- **Future AI integration** -- the SQLite database can be converted into a vector database, enabling an AI agent to search, summarize, transform, or build on top of your life's work

The idea: archive everything now, in a format you control, so that future tools can work for you with your data.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, Next.js 14 (App Router) |
| Styling | Tailwind CSS, @tailwindcss/typography |
| Backend | Next.js API Routes (Node.js) |
| Database | SQLite via better-sqlite3 (WAL mode) |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Storage | Local filesystem |
| Markdown | react-markdown + remark-gfm |
| Reverse Proxy | Caddy (HTTPS with automatic certs) |
| Containerization | Docker + Docker Compose |

---

## Architecture

    Browser
      |
      v
    Caddy (reverse proxy, HTTPS)
      |
      v
    Next.js (React frontend + API routes)
      |
      +--> SQLite database (./data/archive.db)
      +--> Local filesystem (./data/uploads/{userId}/vault/ and /portfolio/)

Single-user by design. Multi-user support is architecturally ready (user IDs on every table) but not yet exposed in the UI.

---

## Getting Started

### Prerequisites

- Node.js 18+ (tested on v24.13.1)
- npm 9+ (tested on 11.8.0)
- Git

### Install

    git clone https://github.com/tandanya/archive-of-ur-own.git
    cd archive-of-ur-own
    npm install

### Configure

Create a .env.local file:

    JWT_SECRET=your-random-secret-string-here
    DATA_DIR=./data

Generate a random secret:

    node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

### Run

    npm run dev

Open http://localhost:3000. You will be redirected to /setup to create your account. This only happens once.

### Production

    npm run build
    npm start

For HTTPS, put Caddy or nginx in front as a reverse proxy.

---

## Project Structure

    archive-of-ur-own/
    |-- app/
    |   |-- page.js                    Landing page
    |   |-- layout.js                  Root layout + dark mode
    |   |-- login/page.js              Login
    |   |-- setup/page.js              First-time setup
    |   |-- vault/
    |   |   |-- layout.js              Auth guard + navigation
    |   |   |-- page.js                Main vault UI
    |   |-- p/[username]/page.js       Public portfolio
    |   |-- api/
    |       |-- auth/setup/route.js    Account creation
    |       |-- auth/login/route.js    JWT login
    |       |-- auth/logout/route.js   Clear session
    |       |-- auth/me/route.js       Current user
    |       |-- upload/route.js        File upload
    |       |-- archives/route.js      List/search archives
    |       |-- archives/[id]/route.js Single archive CRUD
    |       |-- archives/batch/route.js Batch move/delete
    |       |-- folders/route.js       Folder CRUD
    |       |-- portfolio/route.js     Public portfolio API
    |       |-- file/[...path]/route.js File serving
    |-- components/
    |   |-- ui/
    |       |-- FilePreview.js         Thumbnail previews
    |       |-- FileModal.js           Full-screen file viewer
    |-- lib/
    |   |-- db/index.js                Database connection
    |   |-- db/migrate.js              Schema migrations
    |   |-- db/schema.sql              Table definitions
    |   |-- auth/password.js           bcrypt hash/verify
    |   |-- auth/jwt.js                JWT sign/verify
    |   |-- auth/middleware.js         Auth helpers
    |   |-- storage/index.js           File operations
    |   |-- utils/constants.js         Config and helpers
    |-- data/                          SQLite DB + uploads (gitignored)

---

## Known Issues and Current Limitations

- **File system is in a showcase stage** -- directory management works but is still being refined
- **Limited file type support** -- best support for PNG, JPEG, PDF, Markdown (.md), and video files. Other file types can be uploaded and downloaded but may not preview
- **No portfolio customization** -- you can organize into folders and toggle public/private, but there is no custom theming, bio editing, or layout options yet
- **Single user only** -- the database schema supports multiple users but the UI is single-user for now
- **No file versioning** -- uploading a new version of a file creates a separate entry
- **No automated backups** -- the ./data/ directory should be backed up manually or via cron

---

## Roadmap

- Portfolio customization (bio, theme, layout)
- File versioning and history
- Multi-user support
- API keys for external access
- Device sync (WebDAV or custom sync agent)
- Vector database integration for AI-powered search
- Broader file previews (code syntax highlighting, audio player)
- Automated backup to external drive or remote server
- Docker image on Docker Hub

---

## Philosophy

Your data should outlive any company. It should be in a format you can read, on hardware you control, behind security you manage. Archive of Ur Own is a small step toward that -- a place to put your life's work where it belongs: with you.

---

## License

MIT

---

Built for [CalgaryHacks 2026](https://calgaryhacks.ca)
