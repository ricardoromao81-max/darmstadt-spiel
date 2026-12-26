// Handy: Querformat (auch bei eingeschalteter Drehsperre), Vollbild, Lenkfeld, Pedal und Bremse, Bildschirm wach halten
const $ = i => document.getElementById(i), get = k => { try { return localStorage.getItem('da3d_' + k); } catch { return null; } }, set = (k, v) => { try { localStorage.setItem('da3d_' + k, v); } catch { } };
export const touch = matchMedia('(pointer:coarse)').matches;
// th treten, br bremsen, fest = Dauertreten
export const pad = { th: 0, br: 0, sprint: false, fest: false };
export const wort = { fest: 'Dauertreten ist an. Noch einmal tippen oder bremsen beendet es.' };
let rot = false, hoch = false;
const app = () => $('app'), schreibt = e => !!e?.matches?.('input:not([type=range]):not([type=checkbox])'), tippt = () => schreibt(document.activeElement); // Tastatur ist offen
// Größe der Spielfläche und Zeigerposition darin, auch wenn das Bild per CSS um 90 Grad gedreht ist
export const size = () => [app().clientWidth, app().clientHeight];
export const xy = e => rot ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
export const rect = el => { const r = el.getBoundingClientRect(); return rot ? { left: r.top, top: innerWidth - r.right, width: r.height, height: r.width } : r; };
// Muss vor dem ersten Messen der Bildgröße laufen, damit die Zeichenfläche gleich stimmt
export function layout() {
  const steht = touch && innerHeight > innerWidth && !tippt(), a = app(), s = a.style;
  if (!tippt()) rot = steht && get('dreh') == '1';
  document.body.classList.toggle('touch', touch); a.classList.toggle('dreh', rot);
  if (rot) { s.width = innerHeight + 'px'; s.height = innerWidth + 'px'; s.left = innerWidth + 'px'; } else s.width = s.height = s.left = '';
  $('quer').hidden = !steht || rot || hoch;
}
export function fest(an) { pad.fest = an; $('bGo').setAttribute('aria-pressed', an); }
/* Namen unter den Knöpfen: ms lang zeigen, oder immer, wenn der Schalter in den Optionen an ist */
let nT = 0; export function namen(ms) { const b = document.body.classList, immer = get('knopfn') == '1'; clearTimeout(nT); b.toggle('namen', immer || ms > 0); if (!immer && ms > 0) nT = setTimeout(() => b.remove('namen'), ms); }
// Anzeigen zurücknehmen, solange gefahren wird. Zwei Schwellen, damit nichts flackert
export function fahrt(P) { const h = $('hud').classList, v = Math.abs(P.fz.flug ? P.tempo || 0 : P.v); h.toggle('luft', !!P.fz.flug); h.toggle('zuegig', v > (h.contains('zuegig') ? 1 : 2.5)); }
let lock = null; async function wach(an) { try { if (an && !lock && !document.hidden) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } else if (!an && lock) await lock.release(); } catch { } }
const voll = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
export async function vollbild(an = !voll()) {
  const d = document, e = d.documentElement; try {
    if (an) { await (e.requestFullscreen ? e.requestFullscreen({ navigationUI: 'hide' }) : e.webkitRequestFullscreen?.()); await screen.orientation?.lock?.('landscape'); } else await (d.exitFullscreen ? d.exitFullscreen() : d.webkitExitFullscreen?.());
  } catch { } // nicht jeder Browser erlaubt Vollbild oder das Festhalten im Querformat
}
// neu: Spielfläche neu vermessen, hinweis: kurze Meldung zeigen, karte: Karte öffnen
export function start({ neu, hinweis, karte }) {
  addEventListener('orientationchange', () => setTimeout(neu, 250)); addEventListener('focusout', e => schreibt(e.target) && setTimeout(neu, 250)); $('mini').addEventListener('click', karte);
  $('qDreh').onclick = () => { set('dreh', '1'); neu(); }; $('qHoch').onclick = () => { hoch = true; set('dreh', '0'); neu(); };
  $('bDreh').onclick = () => { hoch = rot; set('dreh', rot ? '0' : '1'); neu(); };
  $('knN').checked = get('knopfn') == '1'; $('knN').onchange = () => { set('knopfn', $('knN').checked ? '1' : '0'); namen(0); };
  const kann = document.fullscreenEnabled || document.webkitFullscreenEnabled, F = [$('bFull'), $('bVoll')]; for (const b of F) { b.hidden = !kann; b.onclick = () => { b.blur(); vollbild(); }; }
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { for (const b of F) b.setAttribute('aria-pressed', voll()); setTimeout(neu, 120); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && document.body.classList.contains('ride')) wach(true); });
  if (!touch) return;
  addEventListener('contextmenu', e => { if (!schreibt(e.target)) e.preventDefault(); });
  // Pedal: halten zum Treten, nach oben schieben für kräftiges Treten, kurz tippen für Dauertreten
  const go = $('bGo'), br = $('bBr'); let t0 = 0, y0 = 0, war = false;
  const halt = (b, an, aus, zieh) => { let id = null; b.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { b.setPointerCapture(id); } catch { } b.classList.add('an'); an(e); }); if (zieh) b.addEventListener('pointermove', e => { if (e.pointerId == id) zieh(e); }); const weg = e => { if (e.pointerId != id) return; id = null; b.classList.remove('an'); aus(e.type == 'pointerup'); }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, weg); };
  halt(go, e => { t0 = performance.now(); y0 = xy(e)[1]; war = pad.fest; fest(false); pad.th = 1; }, ok => { pad.th = 0; pad.sprint = false; go.classList.remove('voll'); if (ok && !pad.flug && performance.now() - t0 < 240 && !war) { fest(true); if (get('festT') != '1') { set('festT', '1'); hinweis(wort.fest); } } }, e => { pad.sprint = y0 - xy(e)[1] > 34; go.classList.toggle('voll', pad.sprint); });
  halt(br, () => { fest(false); pad.br = 1; }, () => { pad.br = 0; });
}
export function los() { wach(true); namen(15000); if (touch && innerWidth > 0 && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) vollbild(true); }
/* ---------- Menü: ein Fenster mit Bereichen. Navi und ÖPNV melden sich mit bereich() an, siehe menue/BAUSTEINE.md ---------- */
const BILD = { karte: '<path d="M9 4L3.500 6.500v13L9 17l6 3 5.500-2.500v-13L15 7zM9 4v13M15 7v13"/>', navi: '<path d="M20 4L4 11l7 2 2 7z"/>', oepnv: '<rect x="5" y="3.500" width="14" height="14" rx="3"/><path d="M5 11h14M8.500 14.500h.01M15.500 14.500h.01M8 17.500L6 21M16 17.500l2 3.500"/>', fahrzeug: '<circle cx="5.500" cy="16.500" r="3.500"/><circle cx="18.500" cy="16.500" r="3.500"/><path d="M5.500 16.500l3-8h6.500l3.500 8M8.500 8.500l3.500 8 3-8M7 6h3"/>', stadt: '<path d="M4 20V9l6-3v14M10 20V4l10 4v12M2.500 20h19M14 11h2M14 15h2"/>', modi: '<path d="M3 17l9 4 9-4M3 12.500l9 4 9-4M12 3l9 4.500-9 4.500-9-4.500z"/>', optionen: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>' };
const BEREICH = [['karte', 'Karte'], ['navi', 'Navi'], ['oepnv', 'Bus und Bahn'], ['fahrzeug', 'Fahrzeug'], ['stadt', 'Stadt'], ['modi', 'Modi'], ['optionen', 'Optionen']];
export class Menue {
  // w: V Ausschnitt der Karte, panel(id) zeigt oder schließt Fenster, karteAn() lädt die Karte, mal, rahmen, suche, melde, ctx
  constructor(w) {
    this.w = w; this.V = w.V; this.B = {}; this.offen = null; this.reiter = ''; this.zuletzt = 'karte'; this.Q = []; this.mal = w.mal; this.rahmen = w.rahmen; this.melde = w.melde; this.suche = w.suche;
    $('mL').replaceChildren(...BEREICH.map(([id, name]) => { const b = document.createElement('button'); b.dataset.id = id; b.innerHTML = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${BILD[id]}</svg>${name}`; b.onclick = () => this.auf(id); return b; }));
    for (const [k, id] of [['bNavi', 'navi'], ['bOe', 'oepnv'], ['bFz', 'fahrzeug']]) $(k).onclick = () => { $(k).blur(); this.um(id); }; $('bSet').onclick = () => { $('bSet').blur(); this.auf(this.zuletzt); };
  }
  bereich(id, b) { if (this.offen == id) this._weg(); this.B[id] = b; if (this.offen == id) this._fuell(this.reiter, this.daten); }
  quelle(fn) { this.Q.push(fn); }
  um(id) { this.offen == id ? this.zu() : this.auf(id); }
  zu() { this.w.panel(null); }
  auf(id = this.zuletzt, reiter = '', daten = null) { if (!this.B[id]) return; const neu = !this.offen; this._weg(); this.offen = id; if (!['navi', 'oepnv', 'fahrzeug'].includes(id)) this.zuletzt = id; if (neu) { this.kt = false; this.w.panel('menueP'); } $('mH').textContent = BEREICH.find(b => b[0] == id)[1]; for (const b of $('mL').children) { b.setAttribute('aria-current', b.dataset.id == id); if (b.dataset.id == id) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } this._fuell(reiter, daten); }
  geschlossen() { if (!this.offen) return; this._weg(); this.offen = null; } // ruft panel() in main.js
  _weg() { const b = this.B[this.offen]; if (!b) return; try { b.zu?.(); } catch (e) { console.error('Menü', e); } }
  _fuell(reiter, daten) {
    const id = this.offen, b = this.B[id], R = b.reiter || [], eigen = document.querySelector(`#mI>[data-b="${id}"]`), E = $('mE'); this.reiter = reiter = R.some(r => r[0] == reiter) ? reiter : R.some(r => r[0] == b.war) ? b.war : R[0]?.[0] || ''; b.war = reiter; this.daten = daten;
    $('mR').hidden = !R.length; $('mR').replaceChildren(...R.map(([k, t]) => { const q = document.createElement('button'); q.textContent = t; q.setAttribute('aria-pressed', k == reiter); q.onclick = () => { this._weg(); this._fuell(k, null); }; return q; }));
    for (const e of document.querySelectorAll('#mI>[data-b]')) e.hidden = e != eigen; E.replaceChildren(); E.hidden = !!eigen; $('mI').scrollTop = 0;
    const k = typeof b.karte == 'function' ? b.karte(reiter) : !!b.karte; $('menueP').classList.toggle('mitK', k); if (k) { if (!this.kt) { this.kt = true; this.w.karteAn(); } else this.mal(); }
    Promise.resolve().then(() => b.auf?.(eigen || E, reiter, daten)).catch(e => { console.error('Menü ' + id, e); if (this.offen == id && !eigen) E.textContent = 'Das ließ sich nicht laden. Bitte noch einmal öffnen.'; });
  }
  get jetzt() { return this.offen ? this.B[this.offen] : null; }
  get allein() { const a = this.jetzt?.allein; return !!(typeof a == 'function' ? a(this.reiter) : a); }
  // Mitfahrt in Bus oder Bahn: Streifen unten, alles zum Fahren ist weg
  streifen(el) { const s = $('streifen'), an = !!el; s.replaceChildren(...(an ? [el] : [])); s.hidden = !an; this.w.ctx.mitfahrt = an; document.body.classList.toggle('mitfahrt', an); }
}
