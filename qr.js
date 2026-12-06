/* Scan the QR code printed on an e-stamp certificate.
   The QR on SHCIL e-stamps (from 2019) links to the official record on shcilestamp.com.
   We only read the code and check where it points; the record itself is shown by SHCIL. */
(() => {
  const box = document.getElementById('qrBox'); if (!box) return;
  const L = window.NML, tr = (k, en) => L ? L.t(k) : en, esc = NM.esc, icon = NM.icon;
  const OFFICIAL = ['shcilestamp.com'];
  const out = box.querySelector('#qrOut'), vid = box.querySelector('video'), cam = box.querySelector('.qcam');
  let stream = null, timer = 0;

  /* decoder: the browser's own BarcodeDetector where it exists (most Android phones), else jsQR */
  let detector = null, jsqr = null;
  async function decoder() {
    if (detector || jsqr) return;
    try { if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) { detector = new BarcodeDetector({ formats: ['qr_code'] }); return } } catch (e) {}
    await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js'; s.onload = ok; s.onerror = no; document.head.append(s) });
    jsqr = window.jsQR;
  }
  const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
  async function read(src, w, h) {
    if (detector) { const r = await detector.detect(src); return r[0] ? r[0].rawValue : null }
    const s = Math.min(1, 1000 / Math.max(w, h)); cv.width = Math.round(w * s); cv.height = Math.round(h * s);
    cx.drawImage(src, 0, 0, cv.width, cv.height);
    const r = jsqr(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: 'attemptBoth' });
    return r ? r.data : null;
  }

  function show(text) {
    const t = String(text).trim();
    const num = (t.toUpperCase().match(/IN-[A-Z]{2}\d{10,16}[A-Z]?/) || [])[0];
    let url = null; try { url = new URL(t) } catch (e) {}
    const official = url && /^https?:$/.test(url.protocol) && OFFICIAL.some(d => url.hostname === d || url.hostname.endsWith('.' + d));
    /* copy the certificate number into the box below, but never from a link to some other site */
    if (num && (official || !url)) { const v = document.getElementById('vNum'); if (v) { v.value = num; v.dispatchEvent(new Event('input')) } }
    if (official) {
      out.innerHTML = `<div class="status ok">${icon('shield')} ${esc(tr('q_ok', "This QR code links to SHCIL's official website."))}</div>
        <a class="btn" href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(tr('q_open', 'Open the official record'))} ${icon('arrow')}</a>
        <p class="small" style="margin-top:12px">${esc(tr('q_match', "On that page, check these match your paper exactly: the names of both parties, the stamp duty amount, the issue date and the certificate number. A copied QR code can open someone else's real record."))}</p>`;
    } else if (url) {
      out.innerHTML = `<div class="status bad">${esc(tr('q_bad', 'Warning: this QR code does not link to SHCIL\'s official website. Do not trust this paper until you check it at shcilestamp.com.'))}<br><span class="small">${esc(url.hostname)}</span></div>`;
    } else {
      out.innerHTML = `<div class="status bad">${esc(tr('q_text', 'This QR code has text, not a link to SHCIL. Check the number on shcilestamp.com.'))}<br><span class="small">${esc(t.slice(0, 120))}</span></div>`;
    }
    out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  const say = (m, bad) => { out.innerHTML = `<div class="status ${bad ? 'bad' : ''}">${esc(m)}</div>` };

  function stop() {
    clearTimeout(timer); timer = 0;
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null }
    cam.hidden = true; vid.srcObject = null;
  }
  async function startCam() {
    stop(); out.innerHTML = '';
    try {
      await decoder();
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false });
    } catch (e) { stop(); say(tr('q_nocam', 'The camera could not open. Allow camera access, or use a photo instead.'), true); return }
    vid.srcObject = stream; cam.hidden = false; await vid.play().catch(() => {});
    const tick = async () => {
      if (!stream) return;
      if (vid.readyState >= 2) {
        try { const v = await read(vid, vid.videoWidth, vid.videoHeight); if (v) { stop(); show(v); return } } catch (e) {}
      }
      timer = setTimeout(tick, 250);
    };
    tick();
  }
  async function fromPhoto(file) {
    stop(); if (!file) return;
    say(tr('q_reading', 'Reading the photo…'));
    try {
      await decoder();
      const img = await createImageBitmap(file);
      const v = await read(img, img.width, img.height);
      v ? show(v) : say(tr('q_none', 'No QR code found. Try a sharper, closer photo in good light.'), true);
    } catch (e) { say(tr('q_none', 'No QR code found. Try a sharper, closer photo in good light.'), true) }
  }

  box.querySelector('[data-q=cam]').onclick = startCam;
  box.querySelector('[data-q=stop]').onclick = stop;
  const file = box.querySelector('input[type=file]');
  file.onchange = () => { fromPhoto(file.files[0]); file.value = '' };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) box.querySelector('[data-q=cam]').hidden = true;
  addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() });
})();
