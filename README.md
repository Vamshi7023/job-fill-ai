# JobFill AI — Resume Autofill Chrome Extension

A Chrome Extension (Manifest V3) that scans a job application page, matches
fields to your resume, and uses Gemini AI to fill in anything the resume
doesn't literally state (e.g. short "why this company" answers).
**It only fills fields — it never submits a form for you.**

---

## Quick Start

### Install (Developer / Unpacked Mode)

1. Keep this folder somewhere permanent — Chrome loads the extension from disk.
2. Open `chrome://extensions` in Chrome (or any Chromium-based browser).
3. Enable **Developer mode** (toggle, top-right corner).
4. Click **Load unpacked** → select this `job-fill-ai-output` folder.
5. Pin the extension from the puzzle-piece icon so it's easy to reach.

> Works in Chrome, Edge, and Brave the same way.

### First-Time Setup

1. Click the extension icon in the toolbar.
2. Paste your **resume as plain text** into the resume box.
3. Optionally attach your actual **resume file** — used only for file-upload
   fields on job portals; the file is never sent to the AI.
4. Add a **Gemini API key** (get one at https://aistudio.google.com/apikey) in
   **API Keys & Models**. AI-generated answers need a working provider key.
   Optionally add an OpenRouter key as a fallback; its free model can be
   rate-limited or temporarily unavailable. Keys are stored in browser-local
   storage and sent directly to the selected provider.

### Local Environment Keys

For local development, put provider key arrays in `.env.local`:

```env
GEMINI_API_KEYS=["your-gemini-key"]
OPENROUTER_API_KEYS=["your-openrouter-key"]
```

Comma-separated single-quoted arrays (for example `['key1','key2']`) are also
accepted.

`.env.local` is ignored by Git. Run `npm run build` after changing it, then
reload the extension. Non-empty environment arrays take priority; if an array
is missing or empty, JobFill falls back to the corresponding keys saved in
**API Keys & Models**. The build writes `env-keys.generated.js`, which contains
the configured keys and is also ignored by Git. Browser extension bundles are
inspectable, so do not distribute a build containing personal API keys.

### Usage

1. Open any job application page.
2. Click the extension icon → **Fill this page**.
3. The extension scans inputs, textareas, selects, checkboxes, radio groups,
   and file inputs; sends the field list + your resume to Gemini; and fills values.
4. Fields the AI wasn't confident about get a yellow outline and appear under
   **"needs review"** in the popup — check those before submitting.

---

## Build & Development

```bash
# Install dependencies (one-time)
pnpm install

# Bundle CommonJS source files for the Chrome extension
node scripts/build.js

# Run the test suite
npm test
```

Application source uses Node.js CommonJS (`require` and `module.exports`).
Chrome cannot execute CommonJS directly, so run the build after changing source
files; it generates browser-compatible bundles referenced by the extension.
Do not edit the generated root-level JavaScript bundles directly.

---

## Notes & Limitations

- Fields inside **cross-origin iframes** (Workday, Greenhouse embeds) cannot
  be scanned due to browser sandboxing.
- The AI is instructed **not to invent facts** — employers, dates, degrees,
  identifiers are left blank rather than guessed; you'll still fill a few fields.
- File-upload auto-attach uses a browser API that not every upload widget
  accepts — attach the file manually if it doesn't work.
- Nothing is auto-submitted. **Always proofread before clicking Submit.**

---

## Folder Structure

```
job-fill-ai-output/
│
├── manifest.json                  # Chrome Extension config (Manifest V3)
├── background.js                  # Service worker entry point — loads all background modules
├── content.js                     # Content script entry point — orchestrates form scanning & filling
│
├── popup.html                     # Extension toolbar popup (React app mount point)
├── popup.css                      # Popup styles
├── popup.js                       # Compiled from src/popup/Popup.jsx (auto-generated, do not edit)
│
├── options.html                   # Full-page options / profile dashboard (React app mount point)
├── options.css                    # Options page styles
├── options.js                     # Compiled from src/options/Options.jsx (auto-generated, do not edit)
│
├── output.html                    # Alias of options page (opened via "Edit Profile" button)
├── output.css                     # Copy of options.css (auto-synced by build)
├── output.js                      # Copy of options.js (auto-synced by build)
│
├── pdf.min.js                     # PDF.js library — parses PDF resume files in the browser
├── pdf.worker.min.js              # PDF.js web worker — runs PDF parsing off the main thread
│
│── icons/
│   ├── icon16.png                 # Extension icon — 16×16 (tab bar / favicon size)
│   ├── icon48.png                 # Extension icon — 48×48 (extensions page)
│   └── icon128.png                # Extension icon — 128×128 (Chrome Web Store)
│
├── src/
│   │
│   ├── background/                # ── Service Worker Modules ──────────────────────────────
│   │   │
│   │   ├── llm/
│   │   │   └── llm-client.js      # Gemini & OpenRouter API client — handles model calls,
│   │   │                          # API key rotation, and fallback between multiple models
│   │   │
│   │   ├── parser/
│   │   │   └── resume-parser.js   # AI-powered resume parser — extracts structured profile
│   │   │                          # (name, contact, work experience, education, skills) from
│   │   │                          # plain resume text using Gemini
│   │   │
│   │   └── form-engine/
│   │       └── form-evaluator.js  # AI form field evaluator — batches form fields, sends them
│   │                              # with resume text to Gemini, sanitizes & returns fill values
│   │
│   ├── content/                   # ── Content Script Modules (injected into every page) ───
│   │   │
│   │   ├── detection/
│   │   │   ├── label-detector.js  # Label detection engine — reads visible text near each
│   │   │   │                      # input to determine what the field is asking for
│   │   │   └── field-scanner.js   # Page field scanner — finds all fillable inputs, selects,
│   │   │                          # textareas, checkboxes, radio groups, and file inputs
│   │   │
│   │   ├── filler/
│   │   │   ├── direct-filler.js   # Rule-based direct fill — maps common field labels
│   │   │   │                      # (name, email, phone, etc.) instantly without AI
│   │   │   ├── dom-filler.js      # DOM value injector — applies fill values into the page DOM,
│   │   │   │                      # handles React/Vue controlled inputs via synthetic events
│   │   │   └── inline-filler.js   # Inline quick-fill buttons — injects small "⚡ Fill" buttons
│   │   │                          # next to each detected field for per-field manual trigger
│   │   │
│   │   └── widgets/
│   │       └── floating-widget.js # Floating action button widget — the persistent "Fill Page"
│   │                              # pill that appears on job pages, shows fill status & progress
│   │
│   ├── popup/                     # ── Extension Popup (React) ─────────────────────────────
│   │   ├── Popup.jsx              # Main popup React component — resume upload, API key input,
│   │   │                          # fill trigger, status display, and "Edit Profile" navigation
│   │   └── Popup.css              # Co-located popup component styles (synced from root popup.css)
│   │
│   ├── options/                   # ── Options / Profile Dashboard (React) ─────────────────
│   │   ├── Options.jsx            # Full-page React app — edit personal details, work experience,
│   │   │                          # education, skills; parse resume; save profile to storage
│   │   └── Options.css            # Co-located options component styles (synced from root options.css)
│   │
│   └── shared/                    # ── Shared Modules (used by both background & content) ───
│       │
│       ├── constants/
│       │   └── rules.js           # Shared rule tables — DIRECT_FILL_RULES (field → profile key
│       │                          # mapping), PF_IDS (known field ID patterns), fill patterns
│       │
│       ├── utils/
│       │   └── utils.js           # Shared utility helpers — isVisible, cleanLabel, isGpaText,
│       │                          # cleanMajorText, formatBytes, and other pure helper functions
│       │
│       └── vendor/
│           └── react/
│               ├── react.min.js       # React 18 UMD build (loaded via <script> tag)
│               └── react-dom.min.js   # ReactDOM 18 UMD build (loaded via <script> tag)
│
├── scripts/
│   └── build.js                   # Build script — uses esbuild to compile Popup.jsx and
│                                  # Options.jsx into browser-ready JS; syncs CSS files
│
├── tests/
│   └── test_education_fixes.js    # Unit test suite (8 tests) — covers education field guards,
│                                  # GPA detection, degree/major parsing, duration year fill,
│                                  # form evaluator sanitization, and language field disambiguation
│
├── package.json                   # Node.js project config — build & test scripts, dependencies
└── pnpm-lock.yaml                 # Locked dependency versions (pnpm)
```

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                   Chrome Extension                          │
│                                                             │
│  ┌───────────────┐     ┌──────────────────────────────────┐ │
│  │  popup.html   │     │          options.html            │ │
│  │  (Popup.jsx)  │     │          (Options.jsx)           │ │
│  │               │     │  Edit profile, parse resume,     │ │
│  │  Fill page    │     │  manage work experience &        │ │
│  │  Resume upload│     │  education, save to storage      │ │
│  │  API key mgmt │     └──────────────────────────────────┘ │
│  └──────┬────────┘                                          │
│         │ chrome.runtime.sendMessage                        │
│  ┌──────▼────────────────────────────────────────────────┐  │
│  │              background.js (Service Worker)           │  │
│  │  llm/llm-client.js       → Gemini / OpenRouter API   │  │
│  │  parser/resume-parser.js → Parses resume text        │  │
│  │  form-engine/form-evaluator.js → Fills field values  │  │
│  └──────┬────────────────────────────────────────────────┘  │
│         │ chrome.tabs / scripting                           │
│  ┌──────▼────────────────────────────────────────────────┐  │
│  │              content.js (Injected into every page)    │  │
│  │  detection/label-detector.js  → Read field labels    │  │
│  │  detection/field-scanner.js   → Find all form fields │  │
│  │  filler/direct-filler.js      → Rule-based fill      │  │
│  │  filler/dom-filler.js         → Inject values to DOM │  │
│  │  filler/inline-filler.js      → Per-field ⚡ buttons │  │
│  │  widgets/floating-widget.js   → Floating fill button │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

1. **User uploads resume** → stored in `chrome.storage.local` as plain text + file
2. **Content script** scans the page → finds all form fields with labels
3. **Direct Filler** fills known fields instantly (name, email, phone, etc.)
4. Remaining fields sent to **Background worker** → **Form Evaluator** → **LLM Client** → Gemini API
5. AI returns values → **DOM Filler** injects them into the page
6. Fields needing review are highlighted in yellow

---

## Tech Stack

| Layer | Technology |
|---|---|
| Extension API | Chrome Manifest V3 |
| UI Framework | React 18 (UMD, loaded via `<script>`) |
| JSX Compilation | esbuild (`transformSync`) |
| PDF Parsing | PDF.js (client-side, no server) |
| AI / LLM | Google Gemini API + OpenRouter fallback |
| Storage | `chrome.storage.local` (no external database) |
| CSS | Plain CSS (no framework) |
| Package Manager | pnpm |
