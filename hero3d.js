/* 3D hero: a rubber stamp presses a "check before you sign" seal onto stamp paper.
   three.js draws it, GSAP times it. If WebGL or the CDN is unavailable, the SVG picture stays. */
/* Phones show a light SVG picture instead, so the 3D libraries are only downloaded on bigger screens. */
let THREE, gsap;
const fig = document.querySelector('.hero .fig');
const wide = matchMedia('(min-width:601px)');
const boot = async () => {
  if (fig.querySelector('canvas')) return;
  try { [THREE, { gsap }] = await Promise.all([import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'), import('https://cdn.jsdelivr.net/npm/gsap@3.13.0/+esm')]) } catch (e) { return }
  start();
};
if (fig) { if (wide.matches) boot(); else wide.addEventListener('change', e => { if (e.matches) boot() }) }

function tex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function paperTex(title, lines) {
  return tex(512, 680, (g, w, h) => {
    g.fillStyle = '#f7f2e3'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#dfe7ef'; g.fillRect(0, 0, w, 150);
    g.strokeStyle = '#3c5a86'; g.lineWidth = 1.2;
    for (let x = 18; x < w; x += 26) for (let i = 0; i < 8; i++) {
      g.beginPath(); g.ellipse(x, 74, 11, 4, i * Math.PI / 8, 0, Math.PI * 2); g.stroke();
    }
    g.lineWidth = 4; g.strokeRect(12, 12, w - 24, 126);
    g.fillStyle = '#1e2f4d'; g.font = '700 30px system-ui,sans-serif'; g.textAlign = 'center';
    g.fillText('STAMP PAPER · ₹100', w / 2, 122);
    g.fillStyle = '#26332e'; g.font = '800 34px Georgia,serif'; g.fillText(title, w / 2, 214);
    g.fillStyle = '#c9c2ae';
    for (let i = 0; i < lines; i++) { const lw = i % 4 === 3 ? 0.55 : 0.86; g.fillRect(48, 252 + i * 30, (w - 96) * lw, 9) }
    g.fillStyle = '#9b927b'; g.fillRect(w - 190, h - 70, 140, 3);
  });
}

function sealTex() {
  return tex(512, 512, (g, w) => {
    const c = w / 2, red = '#a8362a';
    g.strokeStyle = red; g.fillStyle = red; g.lineWidth = 14;
    g.beginPath(); g.arc(c, c, 236, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 5; g.beginPath(); g.arc(c, c, 150, 0, Math.PI * 2); g.stroke();
    g.font = '800 44px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const txt = 'CHECK · BEFORE · YOU · SIGN · ', step = (Math.PI * 2) / txt.length;
    for (let i = 0; i < txt.length; i++) {
      g.save(); g.translate(c, c); g.rotate(i * step - Math.PI / 2); g.translate(0, -192); g.fillText(txt[i], 0, 0); g.restore();
    }
    g.lineWidth = 26; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(c - 66, c + 4); g.lineTo(c - 18, c + 52); g.lineTo(c + 72, c - 52); g.stroke();
  });
}

function shadowTex() {
  return tex(128, 128, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
}

function start() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }) } catch (e) { return }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const cv = renderer.domElement; cv.setAttribute('aria-hidden', 'true'); cv.className = 'hero3d';
  fig.append(cv);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 4.9, 5.3); camera.lookAt(0, 0.2, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8c7a52, 1.3));
  const sun = new THREE.DirectionalLight(0xfff4e0, 2.2); sun.position.set(3, 7, 4); scene.add(sun);

  const world = new THREE.Group(); scene.add(world);
  const edge = new THREE.MeshStandardMaterial({ color: 0xeeeae0, roughness: 0.9 });
  const sheet = (map) => new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.03, 3.05),
    [edge, edge, new THREE.MeshStandardMaterial({ map, roughness: 0.85 }), edge, edge, edge]);

  /* soft contact shadows so the sheets sit on the buff file */
  const sheetShadow = (x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.9), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, opacity: 0.45, depthWrite: false })); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, -0.04, z); world.add(m); return m };
  const sh1 = sheetShadow(-0.7, -0.15, 0.38), sh2 = sheetShadow(0.42, 0.32, -0.16);
  const back = sheet(paperTex('RENT AGREEMENT', 13));
  back.position.set(-0.75, -0.02, -0.25); back.rotation.y = 0.38; world.add(back);
  const front = sheet(paperTex('AFFIDAVIT', 12));
  front.position.set(0.35, 0.03, 0.2); front.rotation.y = -0.16; world.add(front);

  const seal = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshBasicMaterial({ map: sealTex(), transparent: true, opacity: 0, depthWrite: false }));
  seal.rotation.x = -Math.PI / 2; seal.position.set(0.42, 0.017, 0.78); front.add(seal);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6),
    new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, opacity: 0.25, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  world.updateMatrixWorld(true);
  const at = seal.getWorldPosition(new THREE.Vector3());
  shadow.position.set(at.x, 0.05, at.z); world.add(shadow);

  /* the stamp: rubber pad, brass plate, wooden handle */
  const rig = new THREE.Group(); rig.position.set(at.x, 0, at.z); rig.rotation.y = -0.16; world.add(rig);
  const stamp = new THREE.Group(); rig.add(stamp);
  const wood = new THREE.MeshStandardMaterial({ color: 0x5a2a1f, roughness: 0.55 });
  const part = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; stamp.add(m); return m };
  part(new THREE.CylinderGeometry(0.47, 0.47, 0.08, 48), new THREE.MeshStandardMaterial({ color: 0x8f2c22, roughness: 0.8 }), 0.04);
  part(new THREE.CylinderGeometry(0.52, 0.52, 0.12, 48), new THREE.MeshStandardMaterial({ color: 0xc9a25a, metalness: 0.7, roughness: 0.35 }), 0.14);
  part(new THREE.CylinderGeometry(0.15, 0.22, 0.62, 32), wood, 0.51);
  part(new THREE.SphereGeometry(0.3, 32, 24), wood, 0.95).scale.y = 0.85;

  const UP = 1.35;
  let w = 0, h = 0;
  const size = () => {
    const r = fig.getBoundingClientRect(); if (!r.width || !r.height) return;
    if (r.width === w && r.height === h) return; w = r.width; h = r.height;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.position.z = w / h < 1.1 ? 6.6 : 5.3; camera.lookAt(0, 0.2, 0);
    camera.updateProjectionMatrix(); draw();
  };
  const draw = () => renderer.render(scene, camera);
  new ResizeObserver(size).observe(fig);
  size();
  fig.classList.add('has3d');

  if (reduce) {
    stamp.position.y = UP; seal.material.opacity = 0.9; shadow.material.opacity = 0.12; draw();
    return;
  }

  /* entrance, then a stamping loop */
  gsap.from([sh1.material, sh2.material], { opacity: 0, duration: 0.9, delay: 0.25, ease: 'power2.in' });
  gsap.from([back.position, front.position], { y: 2.2, duration: 1, ease: 'power3.out', stagger: 0.12 });
  gsap.from([back.rotation, front.rotation], { x: -0.5, duration: 1, ease: 'power3.out', stagger: 0.12 });
  stamp.position.y = 4; shadow.material.opacity = 0;
  gsap.to(stamp.position, { y: UP, duration: 0.8, delay: 0.6, ease: 'power2.out' });
  gsap.to(shadow.material, { opacity: 0.12, duration: 0.8, delay: 0.6 });
  const tl = gsap.timeline({ delay: 1.8, repeat: -1, repeatDelay: 1.4 });
  tl.to(stamp.position, { y: 0.06, duration: 0.32, ease: 'power3.in' })
    .to(shadow.material, { opacity: 0.45, duration: 0.32 }, '<')
    .to(stamp.scale, { y: 0.94, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.inOut' })
    .to(front.position, { y: 0.015, duration: 0.08, yoyo: true, repeat: 1 }, '<')
    .fromTo(seal.material, { opacity: 0 }, { opacity: 0.9, duration: 0.18 }, '<')
    .fromTo(seal.scale, { x: 1.12, y: 1.12 }, { x: 1, y: 1, duration: 0.35, ease: 'back.out(2)' }, '<')
    .to(stamp.position, { y: UP, duration: 0.6, ease: 'power2.out' }, '+=0.12')
    .to(shadow.material, { opacity: 0.12, duration: 0.6 }, '<')
    .to(seal.material, { opacity: 0, duration: 0.6 }, '+=2.2');

  /* tilt toward the pointer */
  const aim = { x: 0, y: 0 };
  addEventListener('pointermove', e => { aim.x = (e.clientX / innerWidth - 0.5) * 2; aim.y = (e.clientY / innerHeight - 0.5) * 2 }, { passive: true });
  let t0 = 0;
  const tick = (time) => {
    t0 = time;
    world.rotation.y += (aim.x * 0.18 - world.rotation.y) * 0.06;
    world.rotation.x += (aim.y * 0.07 - world.rotation.x) * 0.06;
    rig.position.y = Math.sin(t0 * 1.6) * 0.03;
    draw();
  };

  /* only run while the hero is on screen */
  let on = false;
  new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !on) { on = true; gsap.ticker.add(tick); tl.resume() }
    else if (!en.isIntersecting && on) { on = false; gsap.ticker.remove(tick); tl.pause() }
  }).observe(fig);
}
