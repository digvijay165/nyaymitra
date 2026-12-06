/* NyayMitra settings. Fill these in before the exhibition.

   googleClientId: a free OAuth "Web application" client ID from Google Cloud Console
     (console.cloud.google.com → APIs & Services → Credentials → Create credentials → OAuth client ID).
     Under "Authorized JavaScript origins" add every address the site runs from, for example
     http://localhost:5500 and your hosting address such as https://yourname.github.io
     While this is empty, Google sign-in is switched off and the login page says so.

   apiBase: where the NyayMitra API (backend/ folder, FastAPI) runs. On this computer it is
     http://localhost:8787 (start it with: uvicorn main:app --port 8787 inside backend/).
     Officials are set by ADMIN_EMAILS on the server, not here. */
window.NM_CONFIG = {
  googleClientId: '151631847661-v09o6nitn2ja57d5hkpfviut66hmo8t7.apps.googleusercontent.com',
  apiBase: /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:8787' : 'https://nyaymitra-api.vercel.app'
};
