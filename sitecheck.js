/* "Is this a real government website?"
   Looks only at the web address (it never opens the site). Rules:
   - Addresses ending in .gov.in or .nic.in can only be registered by government offices.
   - A short list of official sites that use other endings (RBI, NPCI, SHCIL, IRCTC ...).
   - Warning signs scammers use: government or brand names on other addresses, look-alike
     spellings, foreign look-alike letters, raw IP numbers, hidden addresses, short links,
     cheap endings, bait words, and (from the NyayMitra API) how new the address is. */
window.SiteCheck = (() => {
  const GOV = ['gov.in', 'nic.in'];
  /* official sites that do not end in .gov.in */
  const KNOWN = {
    'rbi.org.in': 'Reserve Bank of India', 'npci.org.in': 'NPCI (UPI)', 'bhimupi.org.in': 'BHIM UPI (NPCI)',
    'shcilestamp.com': 'SHCIL e-stamping', 'irctc.co.in': 'IRCTC (Indian Railways)', 'licindia.in': 'LIC of India',
    'onlinesbi.sbi': 'State Bank of India', 'sbi.co.in': 'State Bank of India', 'ippbonline.com': 'India Post Payments Bank',
    'mygov.in': 'MyGov (Government of India)', 'csccloud.in': 'CSC (Common Service Centres)', 'bsnl.co.in': 'BSNL',
    'protean-tinpan.com': 'Protean (PAN and TAN, for Income Tax Dept.)', 'utiitsl.com': 'UTIITSL (PAN services)',
    'iocl.com': 'Indian Oil', 'indianrailways.gov.in': 'Indian Railways'
  };
  /* names scammers borrow; the real site for each */
  const BRANDS = {
    uidai: 'uidai.gov.in', aadhaar: 'uidai.gov.in', aadhar: 'uidai.gov.in', incometax: 'incometax.gov.in',
    epfo: 'epfindia.gov.in', epfindia: 'epfindia.gov.in', pmkisan: 'pmkisan.gov.in', irctc: 'irctc.co.in',
    digilocker: 'digilocker.gov.in', passport: 'passportindia.gov.in', passportindia: 'passportindia.gov.in',
    parivahan: 'parivahan.gov.in', echallan: 'echallan.parivahan.gov.in', challan: 'echallan.parivahan.gov.in',
    onlinesbi: 'onlinesbi.sbi', sbi: 'onlinesbi.sbi', npci: 'npci.org.in', rbi: 'rbi.org.in', sebi: 'sebi.gov.in',
    licindia: 'licindia.in', lic: 'licindia.in', gst: 'gst.gov.in', nsdl: 'protean-tinpan.com', shcil: 'shcilestamp.com',
    shcilestamp: 'shcilestamp.com', estamp: 'shcilestamp.com', ayushman: 'pmjay.gov.in', pmjay: 'pmjay.gov.in',
    umang: 'umang.gov.in', indiapost: 'indiapost.gov.in', cybercrime: 'cybercrime.gov.in', sancharsaathi: 'sancharsaathi.gov.in',
    cowin: 'cowin.gov.in', mygov: 'mygov.in', ecourts: 'ecourts.gov.in', nalsa: 'nalsa.gov.in'
  };
  const GOVWORDS = ['gov', 'govt', 'government', 'sarkari', 'sarkar', 'yojana', 'nic'];
  const SHORT = ['bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'rb.gy', 'is.gd', 'shorturl.at', 'rebrand.ly', 'tiny.cc', 's.id', 'goo.gl', 't.ly', 'ow.ly', 'bit.do', 'v.gd', 'shorturl.asia'];
  const CHEAP = ['xyz', 'top', 'click', 'live', 'online', 'site', 'shop', 'icu', 'buzz', 'cyou', 'rest', 'monster', 'cfd', 'sbs', 'lol', 'vip', 'work', 'support', 'fun', 'store', 'win', 'bond', 'pw', 'tk', 'ml', 'ga', 'cf', 'gq', 'ru', 'cn'];
  const BAIT = ['kyc', 'refund', 'reward', 'lottery', 'prize', 'winner', 'gift', 'claim', 'free', 'bonus', 'cashback', 'otp', 'blocked', 'suspend', 'expire', 'penalty', 'electricity', 'bijli', 'subsidy', 'update', 'verify', 'redeem', 'loan'];
  const SLD = ['gov.in', 'nic.in', 'co.in', 'org.in', 'net.in', 'ac.in', 'edu.in', 'res.in', 'firm.in', 'gen.in', 'ind.in', 'mil.in', 'co.uk', 'org.uk', 'com.au', 'co.za', 'com.br'];

  const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length] };
  const ends = (h, d) => h === d || h.endsWith('.' + d);

  /* the part of a host someone actually registered: uidai.gov.in, example.co.in, example.com */
  function registrable(host) {
    const p = host.split('.');
    const two = p.slice(-2).join('.');
    return SLD.includes(two) && p.length >= 3 ? p.slice(-3).join('.') : two;
  }

  /* find the first web address in a link or a whole pasted message */
  function extract(text) {
    const m = String(text || '').match(/\bhttps?:\/\/[^\s<>"'()]+/i) || String(text || '').match(/\b(?:[a-z0-9¡-￿-]+\.)+[a-z¡-￿]{2,}(?::\d+)?(?:\/[^\s<>"'()]*)?/i);
    if (!m) return null;
    let s = m[0].replace(/[.,;:!?)\]]+$/, '');
    const scheme = /^https?:\/\//i.test(s);
    try { const u = new URL(scheme ? s : 'https://' + s); return { url: u, typedScheme: scheme } } catch (e) { return null }
  }

  function check(text) {
    const x = extract(text); if (!x) return null;
    const u = x.url, host = u.hostname.toLowerCase().replace(/\.$/, '');
    const flags = []; const red = (k, p) => flags.push({ level: 'red', k, p }), amber = (k, p) => flags.push({ level: 'amber', k, p });
    const isIP = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[');
    const reg = isIP ? host : registrable(host);
    const gov = !isIP && GOV.some(g => ends(host, g));
    const knownKey = Object.keys(KNOWN).find(k => ends(host, k));
    const official = gov || !!knownKey;
    const label = reg.split('.')[0];

    if (isIP) red('f_ip');
    if (u.username || u.password) red('f_at');
    if (host.split('.').some(l => l.startsWith('xn--'))) red('f_puny');
    if (!official && !isIP) {
      /* a real government address placed at the start of a different one */
      const inner = host.slice(0, -reg.length - 1);
      const fake = GOV.find(g => inner === g || inner.endsWith('.' + g) || inner.includes(g + '.') || inner.includes(g.replace('.', '-'))) || Object.keys(KNOWN).find(k => inner.includes(k));
      if (fake) red('f_prefix', { w: inner, r: reg });
      const tokens = host.replace(/\.[^.]+$/, '').split(/[^a-z]+/).filter(Boolean);
      const joined = tokens.join('');
      const brand = Object.keys(BRANDS).find(b => b.length >= 5 ? joined.includes(b) : tokens.includes(b));
      if (brand) red('f_brand', { w: BRANDS[brand] });
      else {
        const near = Object.values(BRANDS).concat(Object.keys(KNOWN)).find(d => { const l = d.split('.')[0]; return l.length >= 5 && label !== l && lev(label, l) <= (l.length >= 8 ? 2 : 1) });
        if (near) red('f_lookalike', { w: near });
      }
      const gw = tokens.find(t => GOVWORDS.includes(t) || /^(govt|sarkari)/.test(t));
      if (gw && !fake) red('f_gov_word', { w: gw });
      if (SHORT.includes(host)) amber('f_short');
      const tld = host.split('.').pop();
      if (CHEAP.includes(tld)) amber('f_tld', { w: tld });
    }
    if (u.protocol === 'http:' && x.typedScheme) amber('f_http');
    const words = BAIT.filter(w => (host + u.pathname + u.search).toLowerCase().includes(w));
    if (words.length && !official) amber('f_words', { w: words.slice(0, 4).join(', ') });
    /* one red sign, or three warning signs together, is enough to call it dangerous */
    const bad = flags.some(f => f.level === 'red') || flags.filter(f => f.level === 'amber').length >= 3;
    const verdict = bad ? 'danger' : official ? 'official' : 'caution';
    return { host, reg, url: u.href, gov, knownName: knownKey ? KNOWN[knownKey] : null, verdict, flags, isIP };
  }
  return { check, registrable, extract };
})();
