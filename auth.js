/* NyayMitra accounts (demo).
   Everything is stored in this browser's localStorage, passwords as salted SHA-256 hashes.
   For a real launch, replace these functions with a free backend such as Supabase or Firebase Auth. */
window.NM = (() => {
  const K = { users: 'nm_users', session: 'nm_session', apps: 'nm_apps' };
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch (e) { return d } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch (e) { return false } };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const ROLES = {
    citizen:  { n: 'Citizen', hi: 'नागरिक', d: 'Track your certificate applications and saved drafts' },
    partner:  { n: 'Notary / Stamp vendor', hi: 'नोटरी / स्टांप विक्रेता', d: 'List your shop so people nearby can find you' },
    csc:      { n: 'CSC operator', hi: 'CSC संचालक', d: 'Record applications you file for citizens' },
    official: { n: 'Official (admin)', hi: 'अधिकारी', d: 'NyayMitra team: approve partners, manage users' }
  };
  const STATUS = ['Submitted', 'Under verification', 'Approved', 'Rejected', 'Delivered'];

  const rand = () => { const a = new Uint8Array(8); (crypto.getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => a[i] = Math.random() * 256)); return [...a].map(x => x.toString(16).padStart(2, '0')).join('') };
  async function hash(pw, salt) {
    const data = new TextEncoder().encode(salt + ':' + pw);
    if (crypto.subtle) { const b = await crypto.subtle.digest('SHA-256', data); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('') }
    let h = 5381; for (const c of data) h = ((h * 33) ^ c) >>> 0; return 'w' + h.toString(16);
  }
  /* mobile → last 10 digits; email → lowercase */
  const normId = s => { s = String(s || '').trim(); return s.includes('@') ? s.toLowerCase() : s.replace(/\D/g, '').slice(-10) };

  const users = () => get(K.users, []);
  const saveUsers = l => set(K.users, l);
  const find = id => { const n = normId(id); return n ? users().find(u => u.mobile === n || (u.email && u.email === n)) : null };
  const strip = u => { if (!u) return u; const { hash, salt, ...r } = u; return r };

  async function register(d, { keepSession = false } = {}) {
    const list = users();
    const mobile = normId(d.mobile), email = (d.email || '').trim().toLowerCase();
    if (!d.name || d.name.trim().length < 2) throw Error('Please enter your full name.');
    if (!/^[6-9]\d{9}$/.test(mobile)) throw Error('Enter a valid 10-digit Indian mobile number.');
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw Error('That email address does not look right.');
    if (list.some(u => u.mobile === mobile)) throw Error('An account with this mobile number already exists. Please log in.');
    if (email && list.some(u => u.email === email)) throw Error('An account with this email already exists.');
    if ((d.password || '').length < 8) throw Error('Password must be at least 8 characters.');
    if (d.role === 'official' && !keepSession)
      throw Error('Official accounts cannot be created here. Sign in with an approved Google account, or ask an existing official to add you.');
    const salt = rand();
    const { password, confirm, ...rest } = d;
    const u = { ...rest, id: 'u' + Date.now().toString(36) + rand().slice(0, 4), name: d.name.trim(), mobile, email, salt, hash: await hash(d.password, salt), created: Date.now() };
    if (u.role === 'partner') u.status = 'pending';
    list.push(u); saveUsers(list);
    if (!keepSession) set(K.session, { id: u.id, at: Date.now() });
    return strip(u);
  }
  async function login(id, pw, role) {
    const u = find(id);
    if (!u || u.hash !== await hash(pw, u.salt)) throw Error('Wrong mobile/email or password.');
    if (role && u.role !== role) throw Error(`This is a ${ROLES[u.role].n} account. Choose the “${ROLES[u.role].n}” option and try again.`);
    set(K.session, { id: u.id, at: Date.now() });
    return strip(u);
  }
  /* ---------- Google (Gmail) verification ----------
     Google Identity Services gives the page a signed ID token. A static site has no server to check the
     signature, so this demo checks the token's audience, issuer, expiry and email_verified claims only.
     A real launch should send the token to a backend (or Firebase Auth / Supabase) to verify it. */
  const CFG = window.NM_CONFIG || {};
  const googleOn = () => !!CFG.googleClientId;
  function readGoogle(credential) {
    let p;
    try { const b = credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); p = JSON.parse(decodeURIComponent([...atob(b)].map(c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join(''))) }
    catch (e) { throw Error('Google sign-in failed. Please try again.') }
    if (p.aud !== CFG.googleClientId || !/accounts\.google\.com$/.test(p.iss) || p.exp * 1000 < Date.now()) throw Error('Google sign-in could not be checked. Please try again.');
    if (!p.email_verified) throw Error('Google says this email is not verified yet. Verify it with Google first.');
    return { email: String(p.email).toLowerCase(), name: p.name || '', sub: p.sub };
  }
  const isAdminEmail = e => (CFG.adminEmails || []).map(x => String(x).trim().toLowerCase()).includes(e);
  /* returns the signed-in user, or null when this Gmail has no account yet (sign up next) */
  function googleLogin(g, role) {
    const list = users();
    let u = list.find(x => x.email === g.email);
    if (role === 'official') {
      if (u && u.role !== 'official') throw Error(`This Gmail belongs to a ${ROLES[u.role].n} account, not an official.`);
      if (!u) {
        if (!isAdminEmail(g.email)) throw Error('This Gmail is not on the NyayMitra admin list. Ask the project team to add it.');
        u = { id: 'u' + Date.now().toString(36) + rand().slice(0, 4), role: 'official', name: g.name || g.email, email: g.email, mobile: '', emailVerified: true, googleSub: g.sub, created: Date.now() };
        list.push(u); saveUsers(list);
      }
    } else if (!u) return null;
    else if (role && u.role !== role) throw Error(`This Gmail is linked to a ${ROLES[u.role].n} account. Choose the “${ROLES[u.role].n}” option and try again.`);
    if (!u.emailVerified) { u.emailVerified = true; u.googleSub = g.sub; saveUsers(list) }
    set(K.session, { id: u.id, at: Date.now() });
    return strip(u);
  }

  const current = () => { const s = get(K.session, null); return s ? strip(users().find(u => u.id === s.id)) || null : null };
  const logout = () => { try { localStorage.removeItem(K.session) } catch (e) {} };
  const update = (id, patch) => { const l = users(); const u = l.find(x => x.id === id); if (!u) return null; delete patch.hash; delete patch.salt; Object.assign(u, patch); saveUsers(l); return strip(u) };
  const remove = id => saveUsers(users().filter(u => u.id !== id));
  const all = () => users().map(strip);
  const partners = () => all().filter(u => u.role === 'partner' && u.status === 'approved');

  const apps = () => get(K.apps, []);
  const saveApps = a => set(K.apps, a);
  const newId = () => 'a' + Date.now().toString(36) + rand().slice(0, 4);

  /* ---------- icons (one sprite, used as <svg class="ic"><use href="#i-name"/></svg>) ---------- */
  const P = {
    chat: '<path d="M4 5.5A1.5 1.5 0 015.5 4h13A1.5 1.5 0 0120 5.5v9a1.5 1.5 0 01-1.5 1.5H10l-4.5 4v-4h0A1.5 1.5 0 014 14.5z"/><path d="M8.5 9.5h7M8.5 12.5h4"/>',
    cert: '<path d="M6 3h9l4 4v8"/><path d="M6 3v18h7"/><path d="M15 3v4h4M9 9h5M9 13h4"/><circle cx="17.5" cy="17.5" r="2.5"/><path d="M16 19.6V23l1.5-1 1.5 1v-3.4"/>',
    doc: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 12h6M9 16h4"/>',
    pen: '<path d="M4 20h4L19 9a2.1 2.1 0 00-3-3L5 17z"/><path d="M14 8l2 2"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h3.5"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/>',
    pin: '<path d="M12 21s-6.5-5.7-6.5-11.2a6.5 6.5 0 0113 0C18.5 15.3 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.4"/>',
    help: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.8"/><path d="M5.6 5.6l3.7 3.7M14.7 14.7l3.7 3.7M18.4 5.6l-3.7 3.7M9.3 14.7l-3.7 3.7"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.4-4 4.4-6 8-6s6.6 2 8 6"/>',
    store: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.7 2.7 0 005.3 0 2.7 2.7 0 005.4 0A2.7 2.7 0 0020 9"/><path d="M5.5 11.5V20h13v-8.5M10 20v-5h4v5"/>',
    desk: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>',
    badge: '<path d="M12 3l2.4 1.6 2.9-.1.9 2.7 2.3 1.8-.9 2.7.9 2.7-2.3 1.8-.9 2.7-2.9-.1L12 21l-2.4-1.6-2.9.1-.9-2.7-2.3-1.8.9-2.7-.9-2.7 2.3-1.8.9-2.7 2.9.1z"/><path d="M9 12l2 2 4-4"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/>',
    send: '<path d="M5 12h13M13 6l6 6-6 6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 010 6M18 6.5a7.8 7.8 0 010 11"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    arrow: '<path d="M9 6l6 6-6 6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0014.5 4h-9A1.5 1.5 0 004 5.5v9A1.5 1.5 0 005.5 16H8"/>',
    print: '<path d="M7 9V3h10v6"/><rect x="3.5" y="9" width="17" height="8" rx="1.5"/><path d="M7 14h10v7H7z"/>',
    phone: '<path d="M5 4h3.5l1.8 4.4-2.3 1.4a11 11 0 006.2 6.2l1.4-2.3L20 15.5V19a1.5 1.5 0 01-1.6 1.5A16 16 0 013.5 5.6 1.5 1.5 0 015 4z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5h.01"/>',
    home: '<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5M10 20v-5.5h4V20"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>'
  };
  const L = window.NML;
  const tr = (k, en) => L ? L.t(k) : en;
  const icon = (n, cls = 'ic') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const seal = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="6" stroke-dasharray="1.6 2" stroke-width="1.4"/><path d="M8.6 12.2l2.3 2.3 4.6-4.8" stroke-width="2.4"/></svg>';

  /* ---------- shared header + footer ---------- */
  function chrome() {
    const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const PAGES = [['index.html', tr('nav_home', 'Home')], ['certificates.html', tr('nav_certs', 'Certificates')], ['documents.html', tr('nav_docs', 'Documents')], ['stamp-duty.html', tr('nav_duty', 'Stamp duty')], ['verify.html', tr('nav_verify', 'Verify e-stamp')], ['find-notary.html', tr('nav_notary', 'Find a notary')], ['legal-aid.html', tr('nav_aid', 'Legal aid')]];
    const nav = PAGES.map(([f, l]) => `<a href="${f}"${f === here ? ' aria-current="page"' : ''}>${l}</a>`).join('');
    document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(P).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</svg>`);
    const hd = document.getElementById('siteHeader');
    if (hd) {
      hd.className = 'site-hd';
      hd.innerHTML = `<div class="hd">
        <a class="brand" href="index.html"><span class="mark">${seal}</span><span><b>NyayMitra</b><small>न्यायमित्र</small></span></a>
        <nav id="mainNav" aria-label="Main">
          ${L ? L.picker('lang-m') : ''}${nav}
        </nav>
        <div class="hd-r">
          ${L ? L.picker('lang-d') : ''}
          <a class="ask-btn" href="#ask" data-ask>${icon('chat')}<span>${tr('ask_ai', 'Ask AI')}</span></a>
          <div class="auth" id="authSlot"></div>
          <button type="button" class="menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="mainNav">${icon('menu')}</button>
        </div></div>`;
      const mb = hd.querySelector('.menu-btn');
      mb.onclick = () => { const o = hd.classList.toggle('open'); mb.setAttribute('aria-expanded', o); mb.innerHTML = icon(o ? 'x' : 'menu') };
      /* collapse the menu whenever the labels don't fit on one row */
      const fit = () => { hd.classList.remove('tight'); const r = hd.querySelector('.hd'), n = hd.querySelector('#mainNav'); if (r.scrollWidth > r.clientWidth + 1 || n.scrollWidth > n.clientWidth + 1) hd.classList.add('tight') };
      fit(); addEventListener('resize', fit); if (document.fonts) document.fonts.ready.then(fit);
      hd.querySelector('#mainNav').addEventListener('click', e => { if (e.target.closest('a')) { hd.classList.remove('open'); mb.setAttribute('aria-expanded', false); mb.innerHTML = icon('menu') } });
    }
    const ft = document.getElementById('siteFooter');
    if (ft) {
      ft.className = 'site-ft band rings';
      ft.innerHTML = `<div class="ft">
        <div><a class="brand" href="index.html"><span class="mark">${seal}</span><span><b>NyayMitra</b><small>न्यायमित्र</small></span></a>
          <p style="margin-top:14px">${tr('ft_tag', 'Free help with legal paperwork for every Indian, in plain language.')}</p></div>
        <div><h4>${tr('ft_services', 'Services')}</h4><a href="index.html">${tr('nav_home', 'Home')}</a><a href="certificates.html">${tr('svc_cert_t', 'Government certificates')}</a><a href="documents.html">${tr('svc_doc_t', 'Draft a document')}</a><a href="stamp-duty.html">${tr('svc_duty_t', 'Stamp duty calculator')}</a><a href="verify.html">${tr('svc_ver_t', 'Verify an e-stamp')}</a><a href="find-notary.html">${tr('nav_notary', 'Find a notary')}</a></div>
        <div><h4>${tr('ft_partners', 'For partners')}</h4><a href="login.html#partner">${tr('cta_b2', 'Register your shop')}</a><a href="login.html#csc">${tr('ft_csc', 'CSC operator login')}</a><a href="login.html#official">${tr('ft_off', 'Official login')}</a><a href="login.html#citizen">${tr('ft_cit', 'Citizen login')}</a></div>
        <div><h4>${tr('ft_urgent', 'Urgent help')}</h4><a href="tel:112"><b>112</b> ${tr('call_112', 'Police, fire, ambulance')}</a><a href="tel:15100"><b>15100</b> ${tr('svc_aid_t', 'Free legal aid')}</a><a href="tel:1930"><b>1930</b> ${tr('call_1930', 'Online money fraud')}</a><a href="legal-aid.html">${tr('ft_allhelp', 'All helplines')}</a></div>
      </div>
      <div class="ft-bot">${tr('ft_disc', 'NyayMitra is a student project. It is not a government website and does not give legal advice, notarize documents or certify stamp paper.')}</div>`;
    }
    /* phone bottom bar: the four things people reach for most */
    if (!document.querySelector('.tabbar')) {
      const tb = [['index.html', 'home', tr('nav_home', 'Home'), ''], ['index.html#services', 'grid', tr('tb_services', 'Services'), ''], ['#ask', 'mic', tr('tb_speak', 'Speak'), ' data-ask="mic"'], ['tel:15100', 'phone', tr('tb_call', 'Call help'), '']];
      document.body.insertAdjacentHTML('beforeend', `<nav class="tabbar" aria-label="Quick">${tb.map(([h, i, l, x], n) => `<a href="${h}"${x}${n === 0 && here === 'index.html' ? ' aria-current="page"' : ''}${n === 2 ? ' class="mid"' : ''}><span>${icon(i)}</span>${l}</a>`).join('')}</nav>`);
    }
  }

  /* header: "Log in" button, or avatar + log out */
  function slot() {
    const el = document.getElementById('authSlot'); if (!el) return;
    const u = current();
    el.innerHTML = u
      ? `<a class="who" href="dashboard.html" title="My dashboard (${esc(ROLES[u.role].n)})"><i>${esc(u.name.trim()[0].toUpperCase())}</i><span>${esc(u.name.split(' ')[0])}</span></a><button type="button" class="out" id="nmOut">${tr('logout', 'Log out')}</button>`
      : `<a class="loginBtn" href="login.html">${tr('login', 'Log in')}</a>`;
    const b = document.getElementById('nmOut');
    if (b) b.onclick = () => { logout(); location.href = 'index.html' };
    dispatchEvent(new Event('resize'));
  }
  chrome();
  /* label table cells for the stacked phone layout */
  new MutationObserver(() => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, p = c; while (p = p.previousElementSibling) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || '' } }).observe(document, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', slot); else slot();
  window.addEventListener('storage', slot);

  return { ROLES, STATUS, esc, icon, register, login, googleOn, readGoogle, googleLogin, current, logout, update, remove, all, partners, apps, saveApps, newId, slot, get, set };
})();
