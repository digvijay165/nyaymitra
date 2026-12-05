# NyayMitra

Free legal-help website for India: certificates, affidavits, stamp duty, finding a notary and free legal aid, in 10 Indian languages.

Plain HTML, CSS and JavaScript. No build step: open `index.html`, or serve the folder (for example `npx serve .`).

Live: https://nyaymitra.resumeiq.workers.dev (Cloudflare Workers static assets). Deploy changes with `npx wrangler deploy`.

- `config.js` holds the Google sign-in Client ID and the admin Gmail list.
- Accounts are stored in the visitor's browser (demo backend, no server).
