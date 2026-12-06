<div align="center">

<img src="docs/home.png" alt="NyayMitra home page" width="860">

# NyayMitra (न्यायमित्र)

**Legal paperwork, made simple. कानूनी काम, आसान भाषा में।**

A free website that walks ordinary people in India through everyday legal paperwork:
government certificates, affidavits, stamp duty, finding a real notary, spotting fake websites
and free legal aid,
in 10 Indian languages.

[**Open the live site**](https://nyaymitra.resumeiq.workers.dev) &nbsp;|&nbsp;
[Hindi](https://nyaymitra.resumeiq.workers.dev/?lang=hi) &nbsp;|&nbsp;
[Tamil](https://nyaymitra.resumeiq.workers.dev/?lang=ta) &nbsp;|&nbsp;
[Bengali](https://nyaymitra.resumeiq.workers.dev/?lang=bn)

![HTML](https://img.shields.io/badge/HTML-plain-1e2f4d)
![JavaScript](https://img.shields.io/badge/JavaScript-no%20build%20step-1e2f4d)
![Languages](https://img.shields.io/badge/languages-10-b0281f)
![FastAPI](https://img.shields.io/badge/API-FastAPI-1e2f4d)
![Supabase](https://img.shields.io/badge/database-Supabase%20Postgres-1e2f4d)
![Hosted on Cloudflare](https://img.shields.io/badge/site-Cloudflare-d9c79e)
![API on Vercel](https://img.shields.io/badge/API-Vercel-d9c79e)

</div>

---

## Why

Getting an income certificate or a rent agreement in India usually means asking around,
paying an agent, or guessing which stamp paper to buy. NyayMitra puts the steps, the
documents you need and the costs in one place, in the language you speak, and is honest
about what a website cannot do (an AI cannot notarize anything; a real notary must).

## What you can do

| Page | What it does |
| --- | --- |
| **Government certificates** | Income, caste, domicile, birth and more: documents needed, time taken, fees, and both online and at-the-office steps. |
| **Draft a document** | Fill in a form and watch an affidavit or rent agreement write itself, ready to print on stamp paper. |
| **Stamp duty calculator** | Stamp duty for a rent agreement using each state's rule (Delhi, Maharashtra, Karnataka, Tamil Nadu, Uttar Pradesh), with its source and the date it was checked. Officials update the rules from their dashboard. |
| **Verify an e-stamp** | Scan the QR code on an e-stamp (camera or photo) to open its official record on SHCIL, with a warning if the code points anywhere else. Also checks the number format and walks through warning signs. |
| **Check a website** | Paste a link or a whole SMS and see if it is a real government site (.gov.in, .nic.in, or a short list of official sites like RBI, NPCI, IRCTC, SBI) or a likely fraud: borrowed names like uidai or pmkisan, one-letter look-alikes, gov.in placed in the middle, short links, cheap endings, bait words and brand-new addresses (registration date from public RDAP records). |
| **Find a notary** | Notaries and stamp vendors near you, listed by the people who run them. |
| **Free legal aid and helplines** | Who qualifies for a free government lawyer, how to ask for one, and helpline numbers. |
| **Ask NyayMitra** | A chat assistant that answers by text or voice in your language. Works offline from built-in answers; can use a free Gemini key for anything else. |
| **Accounts and dashboards** | Separate dashboards for citizens, notaries and stamp vendors, CSC operators, and officials. Sign in with Google or a mobile number. |

## Screenshots

<p align="center">
  <img src="docs/mobile.png" alt="NyayMitra on phones in English, Hindi and Tamil" width="860">
  <br><sub>On a phone, in English, Hindi and Tamil</sub>
</p>

<table>
  <tr>
    <td><img src="docs/stamp-duty.png" alt="Stamp duty calculator"></td>
    <td><img src="docs/login.png" alt="Log in page with four roles"></td>
  </tr>
  <tr>
    <td align="center"><sub>Stamp duty calculator</sub></td>
    <td align="center"><sub>Log in: one place for citizens and the people who help them</sub></td>
  </tr>
</table>

## Languages

English, हिन्दी, বাংলা, मराठी, தமிழ், తెలుగు, ગુજરાતી, ಕನ್ನಡ, മലയാളം, ਪੰਜਾਬੀ

Each language loads its own typeface so every script reads properly, and the voice
assistant speaks and listens in the chosen language. Add `?lang=hi` (or `bn`, `mr`, `ta`,
`te`, `gu`, `kn`, `ml`, `pa`) to any link to open the site in that language.

## Design

Built for people who may not read much, may use a basic phone, and may never have used a legal website:

- **Speak first.** The biggest button on the home page is "Tap and speak": ask a question out loud, in any language.
- **Pictures, not jargon.** Every service has its own hand-drawn illustration, so you can find it without reading.
- **One tap to call.** Free legal aid (15100), emergency (112), cyber fraud (1930) and the women helpline (181) are buttons that dial directly.
- **Big and readable.** Body text is 18px, nothing is smaller than 14px, and every button is easy to tap. On phones a bottom bar keeps Home, Services, Speak and Call help under your thumb.
- **Light on data.** Phones get small SVG pictures; the 3D stamp and its libraries only load on bigger screens.

The look is borrowed from a government case file: a buff file-cover band for page titles,
ink blue for text, and red tape only where order or urgency matters. Motion is limited to
the home page entrance on larger screens and feedback when you tap; all of it switches off
for people who ask their device for reduced motion.

## How it fits together

```
Browser ──► Cloudflare (the website: HTML, CSS, JS)
   │
   └──────► Vercel (NyayMitra API, FastAPI, backend/) ──► Supabase (Postgres, Mumbai)
```

- **Website**: plain static files, served by Cloudflare.
- **API** (`backend/main.py`): handles sign-up and log-in, stores passwords as scrypt
  hashes, checks Google sign-ins with Google, and decides who may see what. Sessions
  are signed tokens that last 7 days.
- **Database** (`backend/schema.sql`, `backend/duty_rules.sql`): `users`, `apps` and `duty_rules`. Row Level Security is
  on with no policies, so only the API's secret key can read or write them.

| Who | What they can do |
| --- | --- |
| Citizen | Track their own applications, and see any a CSC filed with their mobile number |
| Notary / stamp vendor | Edit their listing; it goes public only after an official approves it |
| CSC operator | File and update applications for citizens |
| Official | Approve or reject partners, remove accounts, add other officials, update stamp duty rules |

Officials cannot sign up. They sign in with a Gmail on the `ADMIN_EMAILS` list, or with
details an existing official gives them. Unfinished document drafts stay on the phone.

## Run it on your computer

1. Start the API (needs Python 3.11+ and a `backend/.env` file; copy `backend/.env.example`):

   ```bash
   cd backend
   pip install -r requirements.txt uvicorn python-dotenv
   uvicorn main:app --port 8787 --env-file .env
   ```

2. In another terminal, from this folder, serve the website:

   ```bash
   npx serve -l 5500 .
   ```

3. Open http://localhost:5500. On localhost the site talks to the API on port 8787.

`python backend/test_api.py` runs 41 checks of every flow against the database
(add a URL, such as `https://nyaymitra-api.vercel.app`, to check a deployed API). It makes
throwaway accounts and deletes them at the end.

## Settings

`config.js` (website):

- `googleClientId`: a Google OAuth "Web application" Client ID. Every address the site runs
  from must be listed under *Authorized JavaScript origins* in Google Cloud.
- `apiBase`: where the API runs.

`backend/.env` (API, never committed):

| Name | What it is |
| --- | --- |
| `SUPABASE_URL` | The Supabase project URL |
| `SUPABASE_SERVICE_KEY` | The project's secret key (server only) |
| `JWT_SECRET` | A long random string that signs sessions |
| `GOOGLE_CLIENT_ID` | Same Client ID as in `config.js` |
| `ADMIN_EMAILS` | Gmails allowed to sign in as an Official, comma separated |
| `ALLOWED_ORIGINS` | Website addresses allowed to call the API, comma separated |

To set up a new database, run `backend/schema.sql` and `backend/duty_rules.sql` in the Supabase SQL editor, then `python backend/seed_duty.py` to load the starting stamp duty rules from `duty-rules.json`.

## Deploy

Website, to Cloudflare (`wrangler.jsonc`; the `backend` folder is never uploaded):

```bash
npx wrangler deploy
```

API, to Vercel (the six settings above are added once with `vercel env add`):

```bash
cd backend
npx vercel deploy --prod
```

## Built with

Plain HTML, CSS and JavaScript,
[FastAPI](https://fastapi.tiangolo.com),
[Supabase](https://supabase.com),
[three.js](https://threejs.org),
[GSAP](https://gsap.com),
[Motion](https://motion.dev),
[Google Identity Services](https://developers.google.com/identity/gsi/web),
[Anek](https://fonts.google.com/?query=Anek) and [Mukta](https://fonts.google.com/specimen/Mukta) (both by Ek Type, an Indian type foundry), and Noto fonts for the other scripts

## Good to know

- This is a college science-exhibition project, not a government service. Accounts and
  applications are stored in a Supabase database in Mumbai.
- There is no live government feed of stamp duty rates. The rules were checked against
  public sources on the date shown with each one; always confirm the amount on the state's
  official site or with the sub-registrar before you pay. Certificate fees and timings are examples.
- The website check reads the address only; it never opens the site. A clean result means no warning signs were found, not that a private site is safe.
- NyayMitra gives general information, not legal advice.
