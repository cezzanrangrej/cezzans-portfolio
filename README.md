# Cezzan Rangrej — Portfolio

Personal portfolio website for **Cezzan Rangrej**, Computer Science and Data Science Engineering student at R.N. Shetty Institute of Technology (RNSIT), Bengaluru — focused on backend systems, APIs, and AI multi-agent pipelines.

Built as a zero-build static site using **HTML5**, **CSS3**, and **vanilla JavaScript** in a high-contrast neo-brutalist color-band layout.

## Features

- **Interactive System Pipelines & Trace Flow**: Click any architecture node (or step through sequentially with **Trace Flow** / Left-Right arrow keys) on each project card to inspect its role and design trade-offs.
- **System Architecture Modal (`Architecture ↗`)**: Opens a branching flowchart diagram and stage-by-stage breakdown for:
  - **T0tly — URL Shortener with Analytics**: Dual-path architecture (`Nginx` → `9 FastAPI/Uvicorn workers` → `L1 TTLCache` / `Redis 7.4 L2` / `PostgreSQL 16` + async `50k` bounded queue with streaming binary `COPY`).
  - **ReconPilot — An AI Finance Controller**: 5-stage deterministic-first reconciliation (`Decimal` normalizer → 6 deterministic rules → pre-batch proof pass → parallel Maker/Verifier agents → ACID SQLite + FastAPI SSE & React 18 live console).
  - **LENS — Linguistic Evaluation and Neutrality Studio**: 6-stage reproducible local LLM evaluation workflow (`Next.js` 11-page studio → `FastAPI` + `Pydantic` → `Ollama` `Q4_K_M` checkpoints & `SQLAlchemy` / `SQLite WAL` ledger).
- **Case Study Modals (`Case Study ↗`)**: Concise project summaries, architectural flow, and measured results, with direct GitHub repository icon buttons on the main project cards.
- **Toolkit & Stack**: Categorized skills (**Languages**, **AI / LLM**, **Backend & APIs**, **Databases & Infra**, **AI Coding & Developer Tools**, **Core Concepts**) with inline SVG tech icons.
- **Experience & Client Work**: SDE Internship at **Enmaz Engineering (Cognitest)** and freelance web projects (**Prezzie Bazaar** and **chefonic**).
- **Print-Ready Resume Modal**: Built-in resume sheet matching Cezzan's LaTeX resume with **Print / Save PDF** (`window.print()`) support.
- **Contact Icon Dock & Email Form**: Icon buttons for GitHub, LinkedIn, Email, Copy Email, and Resume, paired with a contact form supporting direct browser delivery via **Web3Forms** or **Formspree** (with `mailto:` and **Copy Draft** fallbacks).

## Project Structure

```text
.
├── index.html   # Semantic layout, project bands, skills, experience, and modals
├── styles.css   # Neo-brutalist color bands, responsive grids, diagram & print styles
├── script.js    # Interactive pipelines, architecture diagrams, modals, icons & form logic
└── README.md    # Project overview, configuration, and setup instructions
```

## Local Preview

Open `index.html` directly in your browser, or run a local static server from the project directory:

```bash
python -m http.server 8765
```

Then visit `http://localhost:8765`.

## Configuration (`script.js`)

All links and form settings live in `SITE_CONFIG` at the top of `script.js`:

- `email`, `github`, `linkedin`: Contact and social icon links.
- `resumeUrl`: Optional external PDF URL (when empty, opens the built-in print-ready resume modal).
- `web3formsKey` / `formEndpoint`: Add a free [Web3Forms](https://web3forms.com/) access key or [Formspree](https://formspree.io/) endpoint URL to send emails directly from the browser without opening a local mail app.
- `freelance`: URLs for `prezzieBazaar` and `chefonic`.
- `repos`: GitHub repository URLs for `url-shortener`, `reconpilot`, and `lens`.

## Deployment

Since there is no build step, deploy the folder directly to **GitHub Pages**, **Netlify**, **Vercel**, or **Cloudflare Pages**.
