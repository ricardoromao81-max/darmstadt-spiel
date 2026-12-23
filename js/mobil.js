// Handy: Querformat (auch bei eingeschalteter Drehsperre), Vollbild, Lenkfeld, Pedal und Bremse, Bildschirm wach halten
const $ = i => document.getElementById(i), get = k => { try { return localStorage.getItem('da3d_' + k); } catch { return null; } }, set = (k, v) => { try { localStorage.setItem('da3d_' + k, v); } catch { } };
export const touch = matchMedia('(pointer:coarse)').matches;
// th treten, br bremsen, fest = Dauertreten
export const pad = { th: 0, br: 0, sprint: false, fest: false };
export const wort = { fest: 'Dauertreten ist an. Noch einmal tippen oder bremsen beendet es.' };
let rot = false, hoch = false;
const app = () => $('app');
// Größe der Spielfläche und Zeigerposition darin, auch wenn das Bild per CSS um 90 Grad gedreht ist
export const size = () => [app().clientWidth, app().clientHeight];
export const xy = e => rot ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
export const rect = el => { const r = el.getBoundingClientRect(); return rot ? { left: r.top, top: innerWidth - r.right, width: r.height, height: r.width } : r; };
// Muss vor dem ersten Messen der Bildgröße laufen, damit die Zeichenfläche gleich stimmt
export function layout() {
  const steht = touch && innerHeight > innerWidth && document.activeElement?.id != 'q', a = app(), s = a.style;
  if (document.activeElement?.id != 'q') rot = steht && get('dreh') == '1';
  document.body.classList.toggle('touch', touch); a.classList.toggle('dreh', rot);
  if (rot) { s.width = innerHeight + 'px'; s.height = innerWidth + 'px'; s.left = innerWidth + 'px'; } else s.width = s.height = s.left = '';
  $('quer').hidden = !steht || rot || hoch;
}
export function fest(an) { pad.fest = an; $('bGo').setAttribute('aria-pressed', an); }
let lock = null; async function wach(an) { try { if (an && !lock && !document.hidden) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } else if (!an && lock) await lock.release(); } catch { } }
export async function vollbild(an) {
  const d = document, e = d.documentElement; try {
    if (an) { await (e.requestFullscreen ? e.requestFullscreen({ navigationUI: 'hide' }) : e.webkitRequestFullscreen?.()); await screen.orientation?.lock?.('landscape'); } else await (d.exitFullscreen ? d.exitFullscreen() : d.webkitExitFullscreen?.());
  } catch { } // nicht jeder Browser erlaubt Vollbild oder das Festhalten im Querformat
}
// neu: Spielfläche neu vermessen, hinweis: kurze Meldung zeigen, karte: Karte öffnen
export function start({ neu, hinweis, karte }) {
  addEventListener('orientationchange', () => setTimeout(neu, 250)); $('q').addEventListener('blur', () => setTimeout(neu, 250));
  $('qDreh').onclick = () => { set('dreh', '1'); neu(); }; $('qHoch').onclick = () => { hoch = true; set('dreh', '0'); neu(); };
  $('bDreh').onclick = () => { hoch = rot; set('dreh', rot ? '0' : '1'); neu(); };
  const kann = document.fullscreenEnabled || document.webkitFullscreenEnabled, voll = () => !!(document.fullscreenElement || document.webkitFullscreenElement); $('bFull').hidden = !kann;
  $('bFull').onclick = () => vollbild(!voll()); for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { $('bFull').setAttribute('aria-pressed', voll()); setTimeout(neu, 120); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && document.body.classList.contains('ride')) wach(true); });
  if (!touch) return;
  addEventListener('contextmenu', e => { if (e.target.id != 'q') e.preventDefault(); }); $('mini').addEventListener('click', karte);
  // Pedal: halten zum Treten, nach oben schieben für kräftiges Treten, kurz tippen für Dauertreten
  const go = $('bGo'), br = $('bBr'); let t0 = 0, y0 = 0, war = false;
  const halt = (b, an, aus, zieh) => { let id = null; b.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { b.setPointerCapture(id); } catch { } b.classList.add('an'); an(e); }); if (zieh) b.addEventListener('pointermove', e => { if (e.pointerId == id) zieh(e); }); const weg = e => { if (e.pointerId != id) return; id = null; b.classList.remove('an'); aus(e.type == 'pointerup'); }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, weg); };
  halt(go, e => { t0 = performance.now(); y0 = xy(e)[1]; war = pad.fest; fest(false); pad.th = 1; }, ok => { pad.th = 0; pad.sprint = false; go.classList.remove('voll'); if (ok && !pad.flug && performance.now() - t0 < 240 && !war) { fest(true); if (get('festT') != '1') { set('festT', '1'); hinweis(wort.fest); } } }, e => { pad.sprint = y0 - xy(e)[1] > 34; go.classList.toggle('voll', pad.sprint); });
  halt(br, () => { fest(false); pad.br = 1; }, () => { pad.br = 0; });
}
export function los() { wach(true); if (touch && innerWidth > 0 && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) vollbild(true); }
