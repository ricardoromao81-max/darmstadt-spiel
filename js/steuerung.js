// Steuerung: eine Tabelle sagt, welche Taste, Maustaste oder welcher Controllerknopf was tut. Alles umbelegbar (Optionen, Steuerung), Controller nach der Gamepad API
const $ = i => document.getElementById(i), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), el = (t, x, o, k) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (k) e.className = k; o?.append(e); return e; };
/* [Kennung, Name, Belegung, k]. k ist der feste Name in keys und stick, den drive(), ZuFuss und Flug lesen. Ohne k löst der Druck einmal aus.
   Belegung: e.code der Tastatur, Maus0 links, Maus1 Rad, Maus2 rechts, RadH und RadR drehen, P0 bis P16 Knöpfe, A0- bis A3+ Sticks */
const UMSEHEN = a => [[a + 'SehL', 'Umsehen links', ['A2-'], 'sehL'], [a + 'SehR', 'Umsehen rechts', ['A2+'], 'sehR'], [a + 'SehH', 'Umsehen hoch', ['A3-'], 'sehH'], [a + 'SehT', 'Umsehen runter', ['A3+'], 'sehT']];
export const GRUPPEN = {
  fahr: ['Fahren', [['gas', 'Treten, Gas geben', ['KeyW', 'ArrowUp', 'Maus0', 'P7'], 'KeyW'], ['bremse', 'Bremsen, zurück', ['KeyS', 'ArrowDown', 'Maus2', 'P6'], 'KeyS'], ['links', 'Nach links lenken', ['KeyA', 'ArrowLeft', 'A0-'], 'KeyA'], ['rechts', 'Nach rechts lenken', ['KeyD', 'ArrowRight', 'A0+'], 'KeyD'], ['kraft', 'Kräftiger treten', ['ShiftLeft', 'ShiftRight', 'P0'], 'ShiftLeft'], ['klingel', 'Klingeln', ['Space', 'KeyB', 'P1']], ...UMSEHEN('f')]],
  fuss: ['Zu Fuß', [['vor', 'Vorwärts', ['KeyW', 'ArrowUp', 'Maus0', 'A1-'], 'KeyW'], ['zurueck', 'Rückwärts', ['KeyS', 'ArrowDown', 'A1+'], 'KeyS'], ['gehL', 'Nach links', ['KeyA', 'ArrowLeft', 'A0-'], 'KeyA'], ['gehR', 'Nach rechts', ['KeyD', 'ArrowRight', 'A0+'], 'KeyD'], ['rennen', 'Rennen', ['ShiftLeft', 'ShiftRight', 'P7'], 'ShiftLeft'], ['springen', 'Springen', ['Space', 'Maus2', 'P0'], 'Space'], ...UMSEHEN('g')]],
  drohne: ['Drohne', [['dVor', 'Vorwärts', ['KeyW', 'A1-'], 'KeyW'], ['dZur', 'Rückwärts', ['KeyS', 'A1+'], 'KeyS'], ['dL', 'Nach links drehen', ['KeyA', 'A2-'], 'KeyA'], ['dR', 'Nach rechts drehen', ['KeyD', 'A2+'], 'KeyD'], ['dSL', 'Seitlich nach links', ['ArrowLeft', 'A0-'], 'ArrowLeft'], ['dSR', 'Seitlich nach rechts', ['ArrowRight', 'A0+'], 'ArrowRight'], ['dHoch', 'Steigen', ['ArrowUp', 'KeyE', 'Space', 'Maus0', 'A3-'], 'ArrowUp'], ['dRunter', 'Sinken', ['ArrowDown', 'KeyQ', 'Maus2', 'A3+'], 'ArrowDown'], ['dSchnell', 'Schneller', ['ShiftLeft', 'ShiftRight', 'P5'], 'ShiftLeft'], ['dKH', 'Kamera nach oben', ['PageUp', 'P7'], 'PageUp'], ['dKR', 'Kamera nach unten', ['PageDown', 'P6'], 'PageDown'], ['dKG', 'Kamera gerade', ['Home', 'P11'], 'Home'], ['foto', 'Foto aus der Luft', ['KeyP', 'P0']], ['namen', 'Namen zeigen oder ausblenden', ['KeyL']]]],
  ueb: ['Beim Üben', [['uL', 'Links schauen', ['Digit1', 'P14']], ['uR', 'Rechts schauen', ['Digit2', 'P15']], ['uS', 'Schulterblick', ['KeyG', 'P13']], ['uHL', 'Arm links', ['KeyQ', 'P4']], ['uHR', 'Arm rechts', ['KeyE', 'P5']]]],
  alle: ['Überall', [['ansicht', 'Ansicht wechseln', ['KeyC', 'Maus1', 'P3']], ['wechsel', 'Drohne oder Fahrzeug', ['KeyX', 'P2']], ['frei', 'Zurück auf den nächsten Weg', ['KeyR', 'P13']], ['selbst', 'Zum Ziel fahren lassen', ['KeyF', 'P4']], ['menue', 'Menü', ['P9']], ['karte', 'Karte', ['KeyM', 'P12']], ['navi', 'Navi', ['KeyG', 'P14']], ['oepnv', 'Bus und Bahn', ['KeyO']], ['fahrzeug', 'Fahrzeug', ['KeyV', 'P15']], ['zeit', 'Uhrzeit und Sonne', ['KeyT']], ['ton', 'Ton an oder aus', ['KeyN']], ['vollbild', 'Vollbild an oder aus', ['KeyH']], ['maus', 'Maussteuerung an oder aus', ['KeyK']], ['hilfe', 'Bild vom Controller zeigen', ['P8']]]],
};
export const A = {}; for (const [g, [, L]] of Object.entries(GRUPPEN)) for (const [id, name, std, k] of L) A[id] = { id, g, name, std, k };
// Welche Gruppen gelten zusammen? Dieselbe Taste darf darin nur einmal vorkommen. Beim Üben geht die Übung vor dem Menü
const stoesst = (a, b) => a == b || (a == 'ueb' ? /^f/.test(b) : b == 'ueb' ? /^f/.test(a) : a == 'alle' || b == 'alle');
// Werte vom Controller, 0 bis 1, unter denselben Namen wie keys
export const stick = {}; for (const a of Object.values(A)) if (a.k) stick[a.k] = 0;
export const wert = k => w?.keys[k] ? 1 : stick[k];
let w = null, S = { v: 3, b: {}, n: {}, maus: false, emp: 1 }, karte = {}, art = '', lenk = 0, warte = null, playst = false, box = null, status = '';
export const belegt = id => S.b[id] || A[id].std;
const gehalten = new Set(), pad = {}, sichern = () => { w.store.set('steuer', S); neu(); };
/* ---------- Namen ---------- */
const TN = { Space: 'Leertaste', ShiftLeft: 'Umschalt', ShiftRight: 'Umschalt rechts', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', PageUp: 'Bild ↑', PageDown: 'Bild ↓', Home: 'Pos1', End: 'Ende', Insert: 'Einfg', Delete: 'Entf', Backspace: 'Löschen', Tab: 'Tab', CapsLock: 'Feststell', Enter: 'Eingabe', Maus0: 'Maus links', Maus1: 'Mausrad drücken', Maus2: 'Maus rechts', Maus3: 'Maus zurück', Maus4: 'Maus vor', RadH: 'Mausrad hoch', RadR: 'Mausrad runter', 'A0-': 'Stick links ←', 'A0+': 'Stick links →', 'A1-': 'Stick links ↑', 'A1+': 'Stick links ↓', 'A2-': 'Stick rechts ←', 'A2+': 'Stick rechts →', 'A3-': 'Stick rechts ↑', 'A3+': 'Stick rechts ↓' };
const PX = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Ansicht ⧉', 'Menü ☰', 'Stick links drücken', 'Stick rechts drücken', 'Kreuz ↑', 'Kreuz ↓', 'Kreuz ←', 'Kreuz →', 'Logo'], PS = ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3'];
const amPad = c => /^(P\d|A\d[+-])/.test(c);
export const heisst = c => /^P\d/.test(c) ? (playst && PS[c.slice(1)]) || PX[c.slice(1)] || 'Knopf ' + (+c.slice(1) + 1) : S.n[c] || TN[c] || c.replace(/^(Key|Digit)/, '').replace('Numpad', 'Ziffernblock ');
/** Name der ersten Taste einer Aktion, für Hinweise und Knöpfe */
export const taste = id => { const c = belegt(id).find(c => !amPad(c) && !/^(Maus|Rad)/.test(c)); return c ? heisst(c) : ''; };
/* ---------- Eingaben verteilen ---------- */
function ordne() {
  const alt = karte; karte = {}; art = w.art(); for (const g of art.split(' ')) for (const [id] of GRUPPEN[g][1]) for (const c of belegt(id)) karte[c] ||= A[id];
  for (const c of gehalten) if (alt[c]?.k) w.keys[alt[c].k] = false; for (const c of gehalten) if (karte[c]?.k) w.keys[karte[c].k] = true;
}
function drueck(c) { const a = karte[c]; if (gehalten.has(c)) return a; gehalten.add(c); if (a?.k) w.keys[a.k] = true; else if (a) w.tu(a.id); return a; }
function lass(c) { const k = karte[c]?.k; if (gehalten.delete(c) && k) w.keys[k] = [...gehalten].some(o => karte[o]?.k == k); }
export function leer() { gehalten.clear(); for (const k in w.keys) w.keys[k] = false; }
/** Tastatur, kommt aus main.js nach dessen Ausnahmen für Textfelder */
export function runter(e) { const zu = w.pause(); if (zu && /^(Enter|Tab|Space|Arrow|Page|Home|End)/.test(e.code)) return; const a = karte[e.code]; if (a && !(zu && a.k)) e.preventDefault(); if (!e.repeat) { gehalten.delete(e.code); drueck(e.code); } }
export const hoch = e => lass(e.code);
/* ---------- Maussteuerung: Klick ins Bild fängt den Zeiger, Esc gibt ihn frei ---------- */
const gefangen = () => document.pointerLockElement == w.cv;
export const fange = e => { if (!S.maus || e.pointerType != 'mouse' || !w.frei()) return false; if (!gefangen()) fang(); return true; };
function fang() { try { w.cv.requestPointerLock()?.catch?.(() => { }); } catch { } }
function mausAn(an) { S.maus = an; lenk = 0; sichern(); if (!an && gefangen()) document.exitPointerLock(); }
export const hilfe = () => H?.zeig(true);
export function umMaus() { mausAn(!S.maus); if (S.maus && w.frei()) fang(); w.toast(S.maus ? 'Maussteuerung an. Ein Klick ins Bild fängt die Maus, Esc gibt sie frei.' : 'Maussteuerung aus. Umsehen mit gedrückter Maustaste.'); }
/* ---------- Controller ---------- */
const TOT = .14, CODES = [...Array.from({ length: 17 }, (_, i) => ['P' + i, i, 0]), ...[0, 1, 2, 3].flatMap(i => [['A' + i + '-', i, -1], ['A' + i + '+', i, 1]])];
const lies = (g, i, r) => { const v = r ? (g.axes[i] || 0) * r : g.buttons[i]?.value || 0; return r ? v < TOT ? 0 : Math.min(1, (v - TOT) / (1 - TOT)) : v < .06 ? 0 : v; };
// Der Browser kann mehrere Geräte melden, auch solche, die gar keine Controller sind. Vorrang hat eins mit bekannter Anordnung, dann das, an dem gerade ein Knopf gedrückt ist
let nr = -1; const alle = () => { try { return [...navigator.getGamepads?.() || []].filter(g => g?.connected); } catch { return []; } }; // in fremden Rahmen kann der Zugriff verboten sein
function finde() { const L = alle(); let g = L.find(o => o.index == nr); for (const o of L) { if (o == g) continue; const a = o.mapping == 'standard', b = g?.mapping == 'standard'; if (!g || a && !b || a == b && o.buttons.some(k => k.pressed) && !g.buttons.some(k => k.pressed)) g = o; } nr = g ? g.index : -1; return g && g.mapping != 'standard' && g.buttons.length > 14 && g.axes.length > 5 && /xbox|045e/i.test(g.id) ? roh(g) : g; }
// Xbox Controller per Bluetooth, den der Browser unsortiert meldet. Anordnung wie in Chromium, gamepad_standard_mappings_mac.mm, MapperXboxBluetooth. Achsen zählen erst, wenn ihre Ruhelage einmal da war
const ruhe = {}, KNOPF = [0, 1, 3, 4, 6, 7, , , 10, 11, 13, 14, , , , , 12];
function roh(g) { const X = g.axes, zug = i => { if (X[i] < -.9) ruhe[i] = 1; return { value: ruhe[i] ? (X[i] + 1) / 2 : 0 }; }, h = X[9] ?? 9; if (Math.abs(h) > 1.05) ruhe.h = 1; const k = ruhe.h && Math.abs(h) <= 1.05 ? Math.round((h + 1) * 3.5) : -1, an = L => ({ value: L.includes(k) ? 1 : 0 }); const B = KNOPF.map(i => g.buttons[i]); B[6] = zug(3); B[7] = zug(4); B[12] = an([7, 0, 1]); B[13] = an([3, 4, 5]); B[14] = an([5, 6, 7]); B[15] = an([1, 2, 3]); return { id: g.id, mapping: g.mapping, buttons: B, axes: [X[0], X[1], X[2], X[5]] }; }
let zeigen = false, da = false, std = false, wieder = 0, H = null; // H: js/controller.js, bedient Fenster
const werte = {}, wertVon = c => werte[c] || 0;
/** Einmal je Bild: Controller lesen, umsehen */
export function bild(dt) {
  if (zeigen) { zeigen = false; H.zeig(true); } /* erst wenn die Schleife läuft, vorher reagiert es auf keinen Knopf */ if (art != w.art()) ordne(); if (warte && !box.offsetWidth) { warte = null; neu(); }
  if (warte && da && (warte.t += dt) > 10) { warte = null; neu(); } // sonst säße man ohne Tastatur in der Abfrage fest
  for (const k in stick) stick[k] = 0; const g = da && finde(), F = g && H?.fenster(), halb = F?.id == 'streifen';
  if (g) for (const [c, i, r] of CODES) {
    const v = werte[c] = lies(g, i, r), an = v > .5, neuDran = an && !pad[c]; if (!an && pad[c]) H?.los(c); if (warte) { if (neuDran) { pad[c] = 1; setz(c); return; } pad[c] = an ? 1 : 0; continue; }
    pad[c] = an ? 1 : 0; if (F && (!halb || /^P(0|1[2-5])$/.test(c))) { if (neuDran) { wieder = performance.now() + 420; H.druck(F, c, true); } else if (an && performance.now() > wieder && /^(P1[2-5]|A[01])/.test(c)) { wieder = performance.now() + 130; H.druck(F, c, false); } continue; }
    const a = karte[c]; if (!a) continue; if (a.k) { if (v > stick[a.k]) stick[a.k] = v; } else if (neuDran) w.tu(a.id);
  }
  if (F && !halb) H.dauer(F, dt, wertVon);
  if (gefangen() && !w.frei()) document.exitPointerLock();
  const x = wert('sehR') - wert('sehL'), y = wert('sehT') - wert('sehH'); if (x || y) w.sieh(x * dt * 420 * S.emp, y * dt * 330 * S.emp);
  lenk = gefangen() ? lenk * Math.exp(-dt * 1.4) : 0;
}
/** Lenkung aus der Maus, -1 bis 1 */
export const mausLenkung = () => Math.abs(lenk) < .03 ? 0 : lenk;
/* ---------- Einstellungen ---------- */
function setz(c) {
  const { id, alt } = warte, B = belegt(id).filter(o => o != alt && o != c), i = alt ? belegt(id).indexOf(alt) : B.length; B.splice(i, 0, c); status = `${A[id].name}: ${heisst(c)}`;
  for (const a of Object.values(A)) if (a.id != id && stoesst(a.g, A[id].g) && belegt(a.id).includes(c)) { S.b[a.id] = belegt(a.id).filter(o => o != c); status += `. Bei „${a.name}“ (${GRUPPEN[a.g][0]}) entfernt`; }
  if (/^Maus|^Rad/.test(c) && !S.maus) status += '. Gilt, sobald die Maussteuerung an ist'; status += '.'; S.b[id] = B; ende(id);
}
function ende(id) { warte = null; sichern(); box.querySelector(`[data-id="${id}"] button`)?.focus({ preventScroll: true }); }
function neu() {
  ordne(); for (const [b, id] of w.knoepfe) $(b).title = $(b).title.replace(/ \([^)]*\)$/, '') + (taste(id) ? ` (${taste(id)})` : ''); if (!box) return;
  $('stMaus').checked = S.maus; $('stEmp').value = S.emp; $('stSag').textContent = warte ? 'Taste, Maustaste oder Knopf am Controller drücken. Für die linke Maustaste auf das blaue Feld klicken.' : status;
  for (const z of box.querySelectorAll('[data-id]')) { const id = z.dataset.id, a = A[id], r = z.lastChild; r.replaceChildren();
    const knopf = (t, f, k, s) => { const b = el('button', t, r, k); b.type = 'button'; b.setAttribute('aria-label', s); b.onclick = f; return b; }, dran = warte?.id == id;
    const hier = () => knopf('Drücken …', () => { if (document.body.classList.contains('touch')) { warte = null; neu(); } else setz('Maus0'); }, 'dran', 'Neue Belegung drücken').focus({ preventScroll: true });
    for (const c of belegt(id)) dran && warte.alt == c ? hier() : knopf(heisst(c), () => { warte = { id, alt: c, t: 0 }; neu(); }, amPad(c) ? 'pad' : '', `${a.name}: ${heisst(c)}, ändern`);
    if (!dran) { knopf('+', () => { warte = { id, t: 0 }; neu(); }, 'mehr', `${a.name}: weitere Belegung`); continue; } if (!warte.alt) hier();
    else knopf('Entfernen', () => { status = `${a.name}: ${heisst(warte.alt)} entfernt.`; S.b[id] = belegt(id).filter(c => c != warte.alt); ende(id); }, 'mehr', 'Belegung entfernen'); knopf('Abbrechen', () => { warte = null; neu(); }, 'mehr', 'Abbrechen'); }
}
/** W: keys, store, toast, cv, art() geltende Gruppen mit Leerzeichen, wichtigste zuerst, los() läuft, pause(), frei() Maus darf steuern, tu(Kennung), zu() Fenster schließen, sieh(dx, dy), zieh(dx, dy) Maus sieht um oder false, wenn sie lenken soll, knoepfe, rect(el), plan() offener Plan, schieb(x, y, f) große Karte */
export function start(W) {
  w = W; const o = w.store.get('steuer', null), alt = id => !(o.v >= 2) || o.v == 2 && A[id].g == 'drohne'; if (o) { S = { ...S, ...o, b: {}, n: o.n || {} }; for (const id in o.b) if (A[id] && Array.isArray(o.b[id])) S.b[id] = o.b[id].filter(c => typeof c == 'string' && !(alt(id) && amPad(c))); for (const id in S.b) if (alt(id)) S.b[id].push(...A[id].std.filter(amPad)); S.v = 3; } // Fassung 2: neue Werksbelegung für den Controller, Fassung 3: neue für die Drohne. Die alte weicht jeweils
  box = $('stL'); for (const [g, [name, L]] of Object.entries(GRUPPEN)) { const d = el('details', null, box); el('summary', name, d); for (const [id, n] of L) { const z = el('div', null, d, 'stZ'); z.dataset.id = id; el('span', n, z); el('div', null, z); } }
  $('stMaus').onchange = () => mausAn($('stMaus').checked); $('stEmp').oninput = () => { S.emp = +$('stEmp').value; w.store.set('steuer', S); }; $('stNeu').onclick = () => { S.b = {}; S.n = {}; warte = null; status = 'Alles ist wieder wie ab Werk.'; sichern(); };
  const halt = e => { e.preventDefault(); e.stopImmediatePropagation(); };
  addEventListener('keydown', e => { if (!warte) return; halt(e); if (e.code == 'Escape') { warte = null; neu(); } else if (!e.repeat && !/^(Control|Alt|Meta|OS)/.test(e.code) && e.code) { if (e.key.length == 1 && e.key != ' ') S.n[e.code] = e.key.toUpperCase(); setz(e.code); } }, true);
  addEventListener('mousedown', e => { if (warte && e.button) { halt(e); setz('Maus' + e.button); } else if (!warte && gefangen()) { e.preventDefault(); drueck('Maus' + e.button); } }, true); addEventListener('mouseup', e => lass('Maus' + e.button), true);
  addEventListener('wheel', e => { if (!e.deltaY || !warte && !gefangen()) return; halt(e); const c = e.deltaY < 0 ? 'RadH' : 'RadR'; if (warte) setz(c); else { drueck(c); clearTimeout(pad[c]); pad[c] = setTimeout(() => lass(c), 150); } }, { capture: true, passive: false });
  addEventListener('contextmenu', e => { if (S.maus && e.target == w.cv || box.contains(e.target)) e.preventDefault(); });
  addEventListener('mousemove', e => { if (!gefangen()) return; const x = e.movementX * S.emp, y = e.movementY * S.emp; if (!w.zieh(x, y)) { lenk = clamp(lenk + x * .0045, -1, 1); w.sieh(0, y); } });
  document.addEventListener('pointerlockchange', () => { if (!gefangen()) for (const c of [...gehalten]) if (/^Maus/.test(c)) lass(c); });
  // Ab Werk ist alles belegt. Beim ersten Mal zeigt ein Bild, was welcher Knopf tut
  const an = async g => { const neuDa = !da || !std && g.mapping == 'standard'; da = true; std ||= g.mapping == 'standard'; playst = /054c|playstation|dualshock|dualsense/i.test(g.id); document.body.classList.add('pad'); neu(); if (!neuDa) return; try { if (!H) { const M = await import('./controller.js'); if (!H) { M.start(w); H = M; } } } catch (e) { console.error('Controller', e); da = false; w.toast('Der Controller ließ sich nicht einrichten. Bitte neu laden.'); return; }
    if (g.mapping != 'standard' && !/xbox|045e/i.test(g.id)) w.toast('Controller verbunden. Passt ein Knopf nicht, in den Optionen unter Steuerung neu belegen.'); else if (!S.bild) { S.bild = 1; w.store.set('steuer', S); zeigen = true; } else w.toast(`Controller verbunden. ${heisst('P9')} öffnet das Menü, ${heisst('P8')} zeigt alle Knöpfe.`); };
  addEventListener('gamepadconnected', e => an(e.gamepad)); const schon = finde(); $('stBild').onclick = () => H?.zeig(true);
  addEventListener('gamepaddisconnected', () => { da = !!finde(); if (da) return; std = false; H?.zeig(false); document.body.classList.remove('pad'); w.toast('Controller getrennt.'); });
  neu(); if (schon) an(schon);
}
