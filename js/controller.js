// Fenster mit dem Controller bedienen, Tastatur auf dem Bildschirm und das Bild mit allen Knöpfen. Wird erst geladen, wenn ein Controller da ist (js/steuerung.js)
import { A, belegt, heisst } from './steuerung.js';
const $ = i => document.getElementById(i), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), el = (t, x, o, k) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (k) e.className = k; o?.append(e); return e; };
const CSS = `
.pad :is(button,input,summary,a,select):focus{outline:3px solid #f2a900;outline-offset:2px}
.pad #mK{position:relative}.pad #mK::after,.pad #plF::after{content:"";position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px;pointer-events:none;background:linear-gradient(#c8242b,#c8242b) 50% 0/3px 12px,linear-gradient(#c8242b,#c8242b) 50% 100%/3px 12px,linear-gradient(#c8242b,#c8242b) 0 50%/12px 3px,linear-gradient(#c8242b,#c8242b) 100% 50%/12px 3px;background-repeat:no-repeat;filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff)}
#padT,#padH{position:absolute;z-index:12;background:#fff;color:var(--ink);box-shadow:0 6px 40px rgba(10,18,32,.4)}
#padT{left:50%;transform:translateX(-50%);bottom:max(8px,var(--sb));width:min(760px,calc(100% - 16px));border-radius:16px;padding:8px;display:grid;gap:5px}
#padT p{margin:0;padding:2px 8px;min-height:26px;font-size:17px;font-weight:600;white-space:pre;overflow:hidden}#padT div{display:flex;gap:5px}#padT button{flex:1 1 0;min-width:0;min-height:clamp(32px,7cqh,46px);padding:2px;font-size:17px;border-radius:8px}#padT button.w{flex:3 1 0;font-size:15px}#padT button.an{background:var(--blau);color:#fff}
#padH{inset:0;margin:auto;width:min(880px,calc(100% - 20px));height:fit-content;max-height:calc(100% - 16px);overflow:auto;border-radius:20px;padding:18px 22px;box-sizing:border-box}
#padH h2{margin:0 0 10px}#padH .f{display:grid;grid-template-columns:1fr minmax(180px,300px) 1fr;gap:6px 18px;align-items:center}#padH svg{width:100%;height:auto;display:block}#padH ul{list-style:none;margin:0;padding:0;display:grid;gap:7px}#padH li{display:flex;align-items:center;gap:8px;font-size:15px;line-height:1.2}#padH .f ul:first-child li{flex-direction:row-reverse;text-align:right}
#padH b{flex:none;min-width:30px;padding:4px 8px;border-radius:14px;background:var(--blau2);text-align:center;font-size:13.5px;box-sizing:border-box}#padH b[data-c=P0]{background:#cfeed8}#padH b[data-c=P1]{background:#f9d3d3}#padH b[data-c=P2]{background:#d2e0fb}#padH b[data-c=P3]{background:#fbeebf}#padH .hinweis{margin:12px 0}
@container(max-height:480px){#padH{padding:9px 14px}#padH h2{font-size:20px;margin-bottom:4px}#padH li{font-size:13px}#padH ul{gap:3px}#padH b{padding:2px 7px;font-size:12px}#padH .hinweis{margin:5px 0;font-size:12.5px}#padH .f{grid-template-columns:1fr minmax(120px,170px) 1fr}}`;
let w = null, ort = null, ortF = null, T = null, H = null, zieht = null, war = false, maus = false, aendern = 0;
const da = e => e.checkVisibility ? e.checkVisibility({ visibilityProperty: true }) && e.offsetWidth > 0 : e.offsetWidth > 0;
const melde = (e, n) => e.dispatchEvent(new Event(n, { bubbles: true }));
/* ---------- Welches Fenster ist vorn? ---------- */
const VORN = ['#quer:not([hidden])', '.plPan:not([hidden])', '.panel:not([hidden])', '#uKarte', '#timeP:not([hidden])', '#intro', '#plD', '#pl:not([hidden])', '#streifen:not([hidden])'];
export function fenster() { if (T) { if (T.ziel.isConnected && da(T.ziel)) return T.box; tippZu(); } if (H) return H; for (const q of VORN) { const e = document.querySelector(q); if (e?.offsetWidth) return e; } return null; }
/* ---------- Wandern: das nächste Feld in der gedrückten Richtung ---------- */
const mitte = r => [r.left + r.width / 2, r.top + r.height / 2], FELD = 'button,a[href],input,select,textarea,summary', RICHT = { P12: [0, -1], 'A1-': [0, -1], P13: [0, 1], 'A1+': [0, 1], P14: [-1, 0], 'A0-': [-1, 0], P15: [1, 0], 'A0+': [1, 0] };
const text = e => e.tagName == 'TEXTAREA' || e.tagName == 'INPUT' && /^(text|search)$/.test(e.type);
function hin(e) { if (text(e)) e.inputMode = 'none'; /* sonst klappt am Handy die eigene Tastatur auf */ e.focus({ focusVisible: true }); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); ort = w.rect(e); }
function wandere(F, [x, y]) {
  const L = [...F.querySelectorAll(FELD)].filter(e => !e.disabled && da(e)); if (!L.length) return; const jetzt = L.includes(document.activeElement) ? document.activeElement : null; if (ortF != F) { ort = null; ortF = F; }
  const o = jetzt ? w.rect(jetzt) : ort; if (!o) { hin(F.querySelector('[aria-current=true]') || F.querySelector('.main,.haupt') || L[0]); return; }
  const [ox, oy] = mitte(o); let b = null, d = 1e9; for (const e of L) { if (e == jetzt) continue; const r = w.rect(e), [cx, cy] = mitte(r); if (x ? (cx - ox) * x < 3 : (cy - oy) * y < 3) continue;
    const vor = x > 0 ? r.left - o.left - o.width : x < 0 ? o.left - r.left - r.width : y > 0 ? r.top - o.top - o.height : o.top - r.top - r.height, quer = x ? Math.max(0, r.top - o.top - o.height, o.top - r.top - r.height) : Math.max(0, r.left - o.left - o.width, o.left - r.left - r.width);
    if (vor < -6) continue; const k = Math.max(0, vor) + quer * 4 + Math.abs(x ? cy - oy : cx - ox) * .25; if (k < d) { d = k; b = e; } }
  if (b) hin(b); else if (!jetzt) hin(naechstes(L, ox, oy));
}
const naechstes = (L, ox, oy) => L.reduce((a, e) => { const f = q => { const [u, v] = mitte(w.rect(q)); return Math.hypot(u - ox, v - oy); }; return f(e) < f(a) ? e : a; });
// Fenster neu offen oder Liste neu gezeichnet: gleich wieder ein Feld markieren, außer es wird gerade mit der Maus bedient
function halte(F) { if (maus || F.contains(document.activeElement)) return; if (ortF != F || !ort) { ort = null; wandere(F, [0, 1]); } else { const L = [...F.querySelectorAll(FELD)].filter(e => !e.disabled && da(e)); if (L.length) hin(naechstes(L, ...mitte(ort))); } }
// Regler, Uhrzeit und Auswahlliste stellt links und rechts. Bei Listen erst melden, wenn die Wahl steht
function stelle(e, v) {
  if (e.type == 'range' || e.type == 'time' || e.type == 'date') { const n = e.type == 'time' ? 15 : 1; v < 0 ? e.stepDown(n) : e.stepUp(n); melde(e, 'input'); melde(e, 'change'); return true; }
  if (e.tagName != 'SELECT') return false; const O = [...e.options].filter(o => !o.disabled), i = O.indexOf(e.selectedOptions[0]); e.value = O[(i + v + O.length) % O.length].value; clearTimeout(aendern); aendern = setTimeout(() => melde(e, 'change'), 600); return true;
}
/** Knopf c im Fenster F. neu: gerade gedrückt, sonst Wiederholung beim Halten */
export function druck(F, c, neu) {
  maus = false;  const r = RICHT[c]; if (T) { if (r) tippWeg(r); else if (neu) tippKnopf(c); return; } if (H) { if (neu) zeig(false); return; }
  const e = F.contains(document.activeElement) ? document.activeElement : null; if (r) { if (r[0] && e && stelle(e, r[0])) return; wandere(F, r); return; } if (!neu) return; const plan = w.plan(), imPlan = plan && F.closest('#pl');
  if (c == 'P8') zeig(true);
  else if (c == 'P0') { if (!e) wandere(F, [0, 1]); else if (text(e)) tippAuf(e); else if (!stelle(e, 1)) { ort = w.rect(e); e.click(); } }
  else if (c == 'P1' || c == 'P9' && !imPlan) { if (imPlan) document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true })); else if (w.los()) w.zu(); }
  else if (c == 'P2') { const Z = imPlan ? $('plF') : $('menueP').classList.contains('mitK') && $('big'); if (Z) zeiger(Z, 'pointerdown'); }
  else if (c == 'P4' || c == 'P5') { const v = c == 'P4' ? -1 : 1; if (imPlan) plan._drehe(v); else if (F.id == 'menueP') { const L = [...$('mL').children], i = L.findIndex(b => b.getAttribute('aria-current') == 'true'); const z = L[(i + v + L.length) % L.length]; z.click(); hin(z); } }
}
/** Knopf losgelassen */
export function los(c) { if (c == 'P2' && zieht) zeiger(zieht, 'pointerup'); }
// Ein Klick genau unter dem Kreuz in der Mitte von Karte oder Plan. Halten und schieben zieht, etwa ein Haus oder einen Weg
function zeiger(Z, art, dx = 0) { const r = Z.getBoundingClientRect(); Z.setPointerCapture = () => { }; Z.dispatchEvent(new PointerEvent(art, { pointerId: 77, pointerType: 'mouse', isPrimary: true, bubbles: true, cancelable: true, button: 0, clientX: r.left + r.width / 2 + dx, clientY: r.top + r.height / 2 })); delete Z.setPointerCapture; zieht = art == 'pointerup' ? null : zieht || (art == 'pointerdown' ? Z : null); }
/** Je Bild: rechter Stick schiebt Karte, Plan oder Liste, LT und RT zoomen. v(c) gibt den Wert eines Knopfs */
export function dauer(F, dt, v) {
  const x = v('A2+') - v('A2-'), y = v('A3+') - v('A3-'), z = v('P7') - v('P6'), plan = w.plan(); if (T || H) return; halte(F);
  if (plan && F.closest('#pl')) { if (x || y || war) plan.tasten = { d: x, a: 0, s: y, w: 0 }; if (x || y) zeiger($('plF'), 'pointermove', zieht ? 7 : 0); war = !!(x || y); if (z) plan._zoom(Math.exp(-z * dt * 1.6)); return; }
  if (F.id == 'menueP' && F.classList.contains('mitK')) { if (x || y || z) w.schieb(x * dt * 700, y * dt * 700, Math.exp(z * dt * 1.8)); return; }
  if (y) (F.id == 'menueP' ? $('mI') : F).scrollTop += y * dt * 900;
}
/* ---------- Tastatur auf dem Bildschirm ---------- */
const REIHEN = ['1234567890', 'qwertzuiopü', 'asdfghjklöä', 'yxcvbnmß.-'];
function tippAuf(ziel) {
  const box = el('div', null, $('app')); box.id = 'padT'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Tastatur'); const zeile = el('p', '', box), R = REIHEN.map(z => [...z].map(b => [b, () => tipp(b)])); R.push([['Leer (Y)', () => tipp(' ')], ['Löschen (X)', weg], ['Suchen', los_], ['Fertig (B)', tippZu]].map(([n, f]) => [n.replace(/\((.)\)/, (_, b) => `(${heisst({ Y: 'P3', X: 'P2', B: 'P1' }[b])})`), f]));
  T = { ziel, box, zeile, r: 1, c: 0, vorher: ziel.value, K: R.map(z => { const d = el('div', null, box); return z.map(([n, f]) => { const b = el('button', n == 'ß' || n.length > 1 ? n : n.toUpperCase(), d, n.length > 1 ? 'w' : ''); b.type = 'button'; b.tabIndex = -1; b.onpointerdown = e => e.preventDefault(); b.onclick = f; return b; }); }) }; ziel.focus(); tippWeg([0, 0]);
}
function stand() { T.zeile.textContent = T.ziel.value || T.ziel.placeholder || ''; T.zeile.style.opacity = T.ziel.value ? 1 : .55; }
function tippWeg([x, y]) { const K = T.K, alt = K[T.r].length; if (y) { T.r = (T.r + y + K.length) % K.length; T.c = Math.round((T.c + .5) / alt * K[T.r].length - .5); } T.c = (T.c + x + K[T.r].length) % K[T.r].length; T.box.querySelector('.an')?.classList.remove('an'); K[T.r][T.c].classList.add('an'); stand(); }
function tippKnopf(c) { if (c == 'P0') T.K[T.r][T.c].click(); else if (c == 'P1') tippZu(); else if (c == 'P2') weg(); else if (c == 'P3') tipp(' '); else if (c == 'P9') los_(); }
function tipp(b) { const z = T.ziel, a = z.selectionStart ?? z.value.length; if (z.maxLength > 0 && z.value.length >= z.maxLength && a == z.selectionEnd) return; if (!a || z.value[a - 1] == ' ') b = b == 'ß' ? b : b.toUpperCase(); z.setRangeText(b, a, z.selectionEnd ?? a, 'end'); melde(z, 'input'); if (T) stand(); }
function weg() { const z = T.ziel, b = z.selectionEnd, a = z.selectionStart == b ? Math.max(0, b - 1) : z.selectionStart; z.setRangeText('', a, b, 'end'); melde(z, 'input'); if (T) stand(); }
function los_() { const z = T.ziel; tippZu(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true })); }
function tippZu() { const t = T; T = null; t.box.remove(); if (t.ziel.isConnected && t.ziel.value != t.vorher) melde(t.ziel, 'change'); }
/* ---------- Bild mit allen Knöpfen ---------- */
const KURZ = { links: 'Lenken', rechts: 'Lenken', vor: 'Gehen', zurueck: 'Gehen', gehL: 'Gehen', gehR: 'Gehen', dVor: 'Fliegen', dZur: 'Fliegen', dSL: 'Fliegen', dSR: 'Fliegen', dL: 'Drehen', dR: 'Drehen', dHoch: 'Höhe', dRunter: 'Höhe', dKH: 'Kamera neigen', dKR: 'Kamera neigen' };
const BILD = `<svg viewBox="0 0 300 200" aria-hidden="true"><g stroke="#14202f" stroke-width="3" stroke-linejoin="round"><path d="M70 34q8-16 34-12M230 34q-8-16-34-12" fill="none" stroke-width="9" stroke-linecap="round"/><path d="M92 36h116c34 0 48 10 58 44 12 40 20 84 6 98-16 14-36-10-54-34H82c-18 24-38 48-54 34-14-14-6-58 6-98 10-34 24-44 58-44z" fill="#eef1f5"/><circle cx="82" cy="76" r="20" fill="#fff"/><circle cx="184" cy="114" r="20" fill="#fff"/><path d="M109 96h14v11h11v14h-11v11h-14v-11H98v-14h11z" fill="#fff"/><circle cx="132" cy="72" r="6" fill="#fff"/><circle cx="168" cy="72" r="6" fill="#fff"/><circle cx="220" cy="94" r="9" fill="#5fc27e"/><circle cx="238" cy="76" r="9" fill="#e36a6a"/><circle cx="202" cy="76" r="9" fill="#6d97ea"/><circle cx="220" cy="58" r="9" fill="#efc944"/></g></svg>`;
export function zeig(an) {
  if (!an) { const h = H; H = null; h?.remove(); return; } if (H) return; const plan = !!w.plan(), G = w.art().split(' '), was = {}; for (const g of [...G].reverse()) for (const a of Object.values(A)) if (a.g == g) for (const c of belegt(a.id)) was[c] = a;
  H = el('div', null, $('app')); H.id = 'padH'; H.setAttribute('role', 'dialog'); H.setAttribute('aria-label', 'Belegung des Controllers'); el('h2', 'Controller: ' + (plan ? 'Planen' : { fahr: 'Fahren', fuss: 'Zu Fuß', drohne: 'Drohne', ueb: 'Üben' }[G[0]]), H); const f = el('div', null, H, 'f');
  const st = n => [...new Set(['-', '+'].flatMap(v => [n, n + 1].map(i => was['A' + i + v])).filter(Boolean).map(a => KURZ[a.id] || (/Seh.$/.test(a.id) ? 'Umsehen' : a.name)))].join(', '), P = plan ? { P0: 'Knopf drücken', P1: 'Abbrechen', P2: 'Am Kreuz setzen oder wählen, halten zieht', P4: 'Links drehen', P5: 'Rechts drehen', P6: 'Weiter weg', P7: 'Näher', S0: 'Zu den Knöpfen wandern', S2: 'Plan verschieben', P12: 'Zu den Knöpfen wandern' } : { S0: st(0), S2: st(2) }, t = c => P[c] ?? (plan ? '' : was[c]?.name);
  const liste = L => { const u = el('ul', null, f); for (const [c, n] of L) { const x = c == 'P8' ? 'Diese Hilfe' : t(c); if (!x) continue; const l = el('li', null, u); el('b', n || heisst(c), l).dataset.c = c; el('span', x, l); } };
  liste([['P6'], ['P4'], ['S0', 'Stick links'], ['P8'], ['P12'], ['P13'], ['P14'], ['P15']]); f.insertAdjacentHTML('beforeend', BILD); liste([['P7'], ['P5'], ['P3'], ['P2'], ['P1'], ['P0'], ['S2', 'Stick rechts'], ['P11'], ['P9']]);
  el('p', `In Menüs und Fenstern: Kreuz oder linker Stick wandert, ${heisst('P0')} wählt, ${heisst('P1')} schließt, ${heisst('P4')} und ${heisst('P5')} blättern durch die Bereiche. Auf der Karte verschiebt der rechte Stick, ${heisst('P6')} und ${heisst('P7')} zoomen, ${heisst('P2')} wählt den Ort am Kreuz. In einem Suchfeld öffnet ${heisst('P0')} die Tastatur.`, H, 'hinweis');
  const b = el('button', `Los (${heisst('P0')})`, H, 'main'); b.onclick = () => zeig(false); b.focus({ preventScroll: true });
}
/** W wie in js/steuerung.js */
export function start(W) { w = W; el('style', CSS, document.head); addEventListener('pointerdown', e => { if (e.isTrusted) maus = true; }, true); }
