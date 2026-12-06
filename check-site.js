/* "Check a website": reads only the address and explains the verdict in plain words. */
(() => {
  const f = document.getElementById('csForm'); if (!f || !window.SiteCheck) return;
  const L = window.NML, tr = (k, en) => (L ? L.t(k) : en), esc = NM.esc, icon = NM.icon;
  const inp = document.getElementById('csIn'), out = document.getElementById('csOut');
  const fill = (s, p) => String(s).replace(/\{(\w+)\}/g, (_, k) => (p && p[k] != null ? p[k] : ''));
  const EN = {
    f_ip: 'Uses a raw number (IP address) instead of a name. Real government sites never do this.',
    f_at: 'Has a hidden address trick (an @ sign). The page it opens is not what you see first.',
    f_puny: 'Uses foreign letters that look like English ones, to copy a real name.',
    f_prefix: 'Puts “{w}” at the start to look official, but the real address is {r}.',
    f_brand: 'Uses the name of {w}, but is not its official site.',
    f_lookalike: 'Looks almost like {w}, with letters changed.',
    f_gov_word: 'Has “{w}” in the name but does not end in .gov.in. Only real government offices get .gov.in.',
    f_short: 'A short link hides the real address. Do not open it.',
    f_tld: 'Ends in .{w}, a cheap ending that scammers use often.',
    f_http: 'Not secure (http). Anything you type can be read by others.',
    f_words: 'Has bait words: {w}.',
    f_new: 'This address was registered only {n} days ago. Fraud sites are usually brand new.',
    f_young: 'This address is new: registered {n} days ago.',
    f_age: 'Registered on {d}.'
  };
  const msg = f => fill(tr(f.k, EN[f.k]), f.p);
  let seq = 0;

  async function run(text) {
    const r = SiteCheck.check(text), my = ++seq;
    if (!r) { out.innerHTML = `<div class="status bad">${esc(tr('cs_none', 'No web address found. Paste a link like https://example.gov.in'))}</div>`; return }
    const head = r.verdict === 'official'
      ? (r.gov ? [tr('cs_gov', 'Official government website'), tr('cs_gov_d', 'It ends in .gov.in or .nic.in. Only government offices can get these addresses.')]
               : [fill(tr('cs_known', 'Official website of {n}'), { n: r.knownName }), tr('cs_known_d', 'This is on our list of official sites that do not end in .gov.in.')])
      : r.verdict === 'danger' ? [tr('cs_bad', 'Danger: this looks like a fake'), tr('cs_bad_d', 'Do not open it, and never type your OTP, PIN or card number there.')]
      : [tr('cs_warn', 'Not a government website'), tr('cs_warn_d', 'It may be a normal private site, but it is not run by the government. Be careful before you pay or share details.')];
    const cls = { official: 'ok', danger: 'bad', caution: 'warn' }[r.verdict];
    const flags = r.flags.map(x => `<li class="${x.level}">${esc(msg(x))}</li>`).join('');
    out.innerHTML = `<div class="verdict ${cls}">
        <div class="vh">${icon(r.verdict === 'official' ? 'shield' : 'info')}<b>${esc(head[0])}</b></div>
        <p>${esc(head[1])}</p>
        <p class="vaddr"><span>${esc(tr('cs_addr', 'Real address'))}</span> <code>${esc(r.reg)}</code>${r.host !== r.reg ? ` <span class="small">(${esc(r.host)})</span>` : ''}</p>
        <ul class="vflags">${flags}</ul>
      </div>`;
    if (r.verdict === 'official' || r.isIP) return;
    try {
      const a = await NM.api('GET', '/domain-age?d=' + encodeURIComponent(r.reg));
      if (my !== seq || !a || !a.registered) return;
      const k = a.ageDays < 30 ? 'f_new' : a.ageDays < 180 ? 'f_young' : 'f_age';
      const lvl = k === 'f_new' ? 'red' : k === 'f_young' ? 'amber' : 'info';
      out.querySelector('.vflags').insertAdjacentHTML('beforeend', `<li class="${lvl}">${esc(msg({ k, p: { n: a.ageDays, d: new Date(a.registered).toLocaleDateString(document.documentElement.lang || 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) } }))}</li>`);
      if (k === 'f_new' && r.verdict === 'caution') {
        const v = out.querySelector('.verdict'); v.className = 'verdict bad';
        v.querySelector('.vh b').textContent = tr('cs_bad', 'Danger: this looks like a fake');
        v.querySelector('.vh + p').textContent = tr('cs_bad_d', 'Do not open it, and never type your OTP, PIN or card number there.');
      }
    } catch (e) { /* age is extra; the address check above still stands */ }
  }

  f.onsubmit = e => { e.preventDefault(); run(inp.value); history.replaceState(null, '', '?u=' + encodeURIComponent(inp.value.trim().slice(0, 300))) };
  document.querySelectorAll('[data-try]').forEach(b => b.onclick = () => { inp.value = b.dataset.try; f.requestSubmit() });
  const q = new URLSearchParams(location.search).get('u') || new URLSearchParams(location.search).get('q');
  if (q) { inp.value = q; run(q) }
})();
