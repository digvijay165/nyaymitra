<div align="center">

<img src="docs/home.png" alt="NyayMitra home page" width="860">

# NyayMitra (न्यायमित्र)

**Legal paperwork, made simple. कानूनी काम, आसान भाषा में।**

A free website that walks ordinary people in India through everyday legal paperwork:
government certificates, affidavits, stamp duty, finding a real notary and free legal aid,
in 10 Indian languages.

[**Open the live site**](https://nyaymitra.resumeiq.workers.dev) &nbsp;|&nbsp;
[Hindi](https://nyaymitra.resumeiq.workers.dev/?lang=hi) &nbsp;|&nbsp;
[Tamil](https://nyaymitra.resumeiq.workers.dev/?lang=ta) &nbsp;|&nbsp;
[Bengali](https://nyaymitra.resumeiq.workers.dev/?lang=bn)

![HTML](https://img.shields.io/badge/HTML-plain-1e2f4d)
![JavaScript](https://img.shields.io/badge/JavaScript-no%20build%20step-1e2f4d)
![Languages](https://img.shields.io/badge/languages-10-b0281f)
![Hosted on Cloudflare](https://img.shields.io/badge/hosted%20on-Cloudflare-d9c79e)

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
| **Stamp duty calculator** | Estimate the stamp paper value for a rent agreement, with state presets. |
| **Verify an e-stamp** | Check an e-stamp number's format and run through a checklist of warning signs before you sign. |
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

The look is borrowed from a government case file: a buff file-cover band for page titles,
ink blue for text, and red tape only where order or urgency matters. The home page has a
3D stamp pressing onto stamp paper (three.js and GSAP). Everything else stays still unless
you touch it, and all motion is switched off for people who ask their device for reduced
motion.

## Run it on your computer

No install or build step. From this folder, start any static server:

```bash
npx serve -l 5500 .
```

Then open http://localhost:5500.

## Settings

`config.js` holds:

- `googleClientId`: a Google OAuth "Web application" Client ID. Every address the site runs
  from must be listed under *Authorized JavaScript origins* in Google Cloud.
- `adminEmails`: the Gmail addresses allowed to sign in as an Official. Officials cannot
  create accounts from the login page; they only sign in.

## Deploy

The site is served by Cloudflare as static assets (`wrangler.jsonc`). To publish changes:

```bash
npx wrangler deploy
```

## Built with

Plain HTML, CSS and JavaScript,
[three.js](https://threejs.org),
[GSAP](https://gsap.com),
[Motion](https://motion.dev),
[Google Identity Services](https://developers.google.com/identity/gsi/web),
[Anek](https://fonts.google.com/?query=Anek), Hind and Noto fonts

## Good to know

- This is a college science-exhibition project. Accounts and saved data live in your own
  browser (localStorage); there is no server or database.
- Fees, stamp duty rates and timings are examples for learning. Always confirm on your
  state's official website before you pay.
- NyayMitra gives general information, not legal advice.
