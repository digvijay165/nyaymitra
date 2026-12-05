/* Motion (motion.dev). One orchestrated moment: the home cover arrives with the 3D stamp.
   Everything else only answers what the visitor does: presses, new chat messages.
   Reduced motion: nothing moves. If this file fails to load, app.js reveals the hero after a moment. */
import { animate, press, stagger } from 'https://cdn.jsdelivr.net/npm/motion@12.23.12/+esm';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const intro = document.querySelectorAll('.hero .wrap > div:first-child > *');
if (intro.length && root.classList.contains('pre')) {
  for (const el of intro) el.style.opacity = '0';
  root.classList.remove('pre');
  animate(intro, { opacity: [0, 1], y: [18, 0] }, { duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: stagger(0.07, { startDelay: 0.1 }) });
}

if (!reduce) {
  const spring = { type: 'spring', bounce: 0.25, visualDuration: 0.22 };
  const PRESSABLE = '.svc, .btn, .ask-btn, .loginBtn, .fab, .mic, .send, .mic2';
  const bind = el => {
    if (el.dataset.fx) return; el.dataset.fx = 1;
    press(el, () => { animate(el, { scale: 0.97 }, { duration: 0.08 }); return () => animate(el, { scale: 1 }, spring) });
  };
  document.querySelectorAll(PRESSABLE).forEach(bind);

  new MutationObserver(list => {
    for (const m of list) for (const n of m.addedNodes) {
      if (n.nodeType !== 1) continue;
      if (n.matches('.m')) animate(n, { opacity: [0, 1], y: [10, 0] }, { duration: 0.22, ease: 'easeOut' });
      if (n.matches(PRESSABLE)) bind(n);
      n.querySelectorAll?.(PRESSABLE).forEach(bind);
    }
  }).observe(document.body, { childList: true, subtree: true });
}
