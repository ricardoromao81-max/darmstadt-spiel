// Ton: Fahrtwind, Reifen, Klingel und die Geräusche der Stadt nach Ort, Entfernung und Uhrzeit.
// Startet erst nach einer Berührung (an), lädt die Aufnahmen danach einzeln nach. Fehlt eine Datei, bleibt nur dieses Geräusch still.
const PFAD = 'data/ton/', RAND = .15; // Schleifen haben vorn und hinten 0,15 s Wiederholung, darum stört der Vorlauf der MP3 nicht
// Name: Länge der Schleife in Sekunden, 0 ist ein Einzelton. Werte aus werkzeug/aufbereiten.py
const DATEI = { platz: 14, brunnen: 10, verkehr: 16, vogel: 21, voegel: 20, bahn: 3.8, pflaster: 8.2, viertel: 0, stunde: 0, gelaeut: 15.5 };
const FOLGE = ['platz', 'brunnen', 'verkehr', 'bahn', 'pflaster', 'vogel', 'voegel', 'viertel', 'stunde']; // Geläut erst, wenn es gebraucht wird
// Brunnen und Kirchen aus OpenStreetMap: x, z, Stärke
const BRUNNEN = [[8, 39, 1.2], [-10, -42, 1.2], [306, 56, 1], [-32, 175, .7], [-52, -235, .8], [350, 191, .7], [411, 244, .6], [501, 164, .6], [519, 112, .5], [213, -348, .7], [55, 417, .8], [-462, 73, .7], [279, -675, .6], [960, 627, .6], [1135, -454, .6], [1193, -376, .7], [-1451, 105, .8], [1483, 435, .5], [188, 1651, .7], [-407, 6226, .6], [-415, 6487, .6], [-503, 6747, .6]];
const KIRCHEN = [[375, 158, 1], [79, 529, 1], [-319, -631, .9], [-579, 511, .7], [178, -818, .9], [721, -797, .8], [711, 1106, .9], [-42, 1616, .8], [288, 1660, .8], [-288, 2347, .6], [-1204, 2329, .6], [-1685, 2508, .6], [742, -3691, .7], [340, -4138, .6], [577, -4540, .8], [-530, 5322, .7], [-427, 6565, .8], [-980, 7589, .7], [3652, 5405, .8], [3353, 5097, .7]];
const klemm = (v, a, b) => Math.min(b, Math.max(a, v)), stufe = (v, a, b) => { const t = klemm((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export class Ton {
  // w: { P, cam, traffic, leben, flora } aus der Spielschleife
  constructor(w, an = true) { this.w = w; this.an = an; this.A = null; this.K = {}; this.B = {}; this.takt = 0; this.uhr = null; this.lauf = 0; this.bim = 0; this.klick = 0; }

  // Muss aus einer Berührung heraus aufgerufen werden, sonst sperrt der Browser den Ton
  start() {
    this.los = true; if (!this.an) return; if (this.A) { this.weck(); return; }
    try {
      const A = this.A = new (window.AudioContext || window.webkitAudioContext)(), n = A.sampleRate * 2, b = this.rausch = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const D = A.createDynamicsCompressor(); D.threshold.value = -14; D.ratio.value = 5; this.aus = A.createGain(); this.aus.gain.value = 2; this.aus.connect(D).connect(A.destination);
      const mk = (t, f, q) => { const s = A.createBufferSource(); s.buffer = b; s.loop = true; const F = A.createBiquadFilter(); F.type = t; F.frequency.value = f; F.Q.value = q; const g = A.createGain(); g.gain.value = 0; s.connect(F).connect(g).connect(this.aus); s.start(); return { F, g }; };
      this.wind = mk('lowpass', 420, .4); this.reifen = mk('bandpass', 900, .7); this.weck(); this.fertig = this.lade();
    } catch (e) { console.warn('Ton', e); this.A = null; }
  }
  weck() { if (this.A && this.an && this.los && !document.hidden && this.A.state != 'running') this.A.resume().catch(() => { }); }
  schlaf() { this.A?.suspend().catch(() => { }); }
  schalte(an) { this.an = an; if (!an) this.schlaf(); else if (this.los) this.start(); }

  async hol(n) {
    if (this.B[n]) return this.B[n]; if (this.B[n] === null) return null; this.B[n] = null;
    try { const r = await fetch(PFAD + n + '.mp3'); if (!r.ok) throw Error(r.status); const a = await r.arrayBuffer(); this.B[n] = await new Promise((ja, nein) => { let D = this.A; if (this.w.flora?.ctx?.spar) try { D = this.klein ||= new OfflineAudioContext(1, 1, 24000); } catch { /* sonst wie bisher */ } const p = D.decodeAudioData(a, ja, nein); p?.catch?.(() => { }); }); } catch (e) { console.warn('Ton', n, e); }
    return this.B[n];
  }
  async eigen(n, text, L) {
    if (this.B[n] !== undefined) return; this.B[n] = null; try { const t = atob(text), a = new Uint8Array(t.length); for (let i = 0; i < a.length; i++) a[i] = t.charCodeAt(i); this.B[n] = await this.A.decodeAudioData(a.buffer); if (L) { DATEI[n] = L; this.K[n] = this.kanal(n, this.B[n]); } } catch (e) { console.warn('Ton', n, e); }
  }
  async lade() { await new Promise(r => setTimeout(r, 1500)); for (const n of FOLGE) { const b = await this.hol(n); if (b && DATEI[n]) this.K[n] = this.kanal(n, b); } }
  seite(x = 0) { const p = this.A.createStereoPanner?.(); if (p) p.pan.value = x; return p; }
  kanal(n, b) {
    const A = this.A, s = A.createBufferSource(), F = A.createBiquadFilter(), g = A.createGain(), p = this.seite(); s.buffer = b; s.loop = true; s.loopStart = RAND; s.loopEnd = Math.min(b.duration, RAND + DATEI[n]); F.type = 'lowpass'; F.frequency.value = 12000; g.gain.value = 0;
    s.connect(F).connect(g); if (p) g.connect(p).connect(this.aus); else g.connect(this.aus); s.start(0, RAND + Math.random() * DATEI[n]); return { s, F, g, p, v: 0 };
  }
  // Lautstärke v, Seite und Dumpfheit weich nachführen
  stell(n, v, seite = 0, hz = 12000, tempo = 1) { const k = this.K[n]; if (!k) return; const t = this.A.currentTime; v *= 1 / (1 + ((this.w.P.luft || 0) / 28) ** 1.6); k.v = v; k.g.gain.setTargetAtTime(v, t, .18); k.p?.pan.setTargetAtTime(seite, t, .15); k.F.frequency.setTargetAtTime(Math.min(hz, 20000), t, .2); k.s.playbackRate.setTargetAtTime(tempo, t, .3); }
  // wo liegt der Punkt aus Blickrichtung: -1 links, 1 rechts, nah in der Mitte
  pan(x, z) { const { P, cam } = this.w, y = P.yaw + cam.yaw, dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); return klemm((dx * Math.cos(y) - dz * Math.sin(y)) / (d + 3), -1, 1) * .75; }

  /* ---------- Einzeltöne ---------- */
  ton(f, t, g, art = 'sine', ab = 0) { const A = this.A; if (!A || !this.an) return; const o = A.createOscillator(), G = A.createGain(); o.type = art; o.frequency.value = f; G.gain.setValueAtTime(g, A.currentTime + ab); G.gain.exponentialRampToValueAtTime(.0001, A.currentTime + ab + t); o.connect(G).connect(this.aus); o.start(A.currentTime + ab); o.stop(A.currentTime + ab + t + .02); }
  // Antrieb: E-Bike und E-Scooter surren, Motorroller und Auto haben einen Verbrenner. Alles berechnet, keine Aufnahmen
  antrieb(art) { this.art = art; }
  _motor(dt, an, v) {
    const m = { ebike: 1, sped: 1, scooter: 1, roller: 2, auto: 2, drohne: 3 }[this.art], A = this.A; if (!m && !this.mo) return; const t = A.currentTime;
    if (!this.mo) { const F = A.createBiquadFilter(), g = A.createGain(), o = A.createOscillator(), p = A.createOscillator(), G = A.createGain(); F.type = 'lowpass'; F.frequency.value = 400; g.gain.value = 0; G.gain.value = .5; o.connect(F); p.connect(G).connect(F); F.connect(g).connect(this.aus); o.start(); p.start(); this.mo = { F, g, o, p, u: 0, gas: 0 }; }
    const M = this.mo, gas = an ? this.w.P.gas || 0 : 0; M.gas += (gas - M.gas) * Math.min(1, dt * 7); if (!m || !an) { M.g.gain.setTargetAtTime(0, t, .08); return; }
    if (m == 3) { const f = 150 + 95 * M.gas; M.o.type = 'sawtooth'; M.p.type = 'triangle'; M.o.frequency.setTargetAtTime(f, t, .12); M.p.frequency.setTargetAtTime(f * 1.03 + 4, t, .12); M.F.frequency.setTargetAtTime(700 + 900 * M.gas, t, .1); M.g.gain.setTargetAtTime((.011 + .016 * M.gas) * (this.w.P.rotor ?? 1) * (this.w.P.view == 'third' ? 1 : .6), t, .1); return; }
    if (m == 1) { M.o.type = 'triangle'; M.p.type = 'sine'; const f = this.art == 'scooter' ? 240 + v * 130 : 300 + v * 62; M.o.frequency.setTargetAtTime(f, t, .05); M.p.frequency.setTargetAtTime(f * 2.01, t, .05); M.F.frequency.setTargetAtTime(2600, t, .1); M.g.gain.setTargetAtTime(Math.min(1, v / 2) * (.004 + .014 * M.gas) * (this.art == 'scooter' ? 1.4 : 1), t, .08); return; }
    const auto = this.art == 'auto', G = [0, 4.5, 9, 14.5, 21]; let u; if (auto) { let i = this.gang || 0; if (i < 4 && v > G[i + 1]) i++; else if (i && v < G[i] - 1.3) i--; this.gang = i; u = v < 1 ? .28 + M.gas * .16 : .4 + .55 * klemm((v - G[i] * .72) / ((G[i + 1] || 30) - G[i] * .72), 0, 1); } else u = v < .8 ? .24 + M.gas * .2 : .5 + .35 * M.gas + .15 * v / 22; M.u += (u - M.u) * Math.min(1, dt * 6);
    const f = auto ? 95 * M.u : 72 * M.u; M.o.type = 'sawtooth'; M.p.type = auto ? 'triangle' : 'square'; M.o.frequency.setTargetAtTime(f, t, .04); M.p.frequency.setTargetAtTime(f * (auto ? 2 : .5), t, .04); M.F.frequency.setTargetAtTime((auto ? 170 : 260) + 520 * M.gas * M.u + 260 * M.u, t, .06); M.g.gain.setTargetAtTime((auto ? .045 : .04) + .05 * M.gas * M.u, t, .07);
  }
  hupe() { const r = this.w.P.fz.id == 'roller'; for (const f of r ? [520] : [415, 523]) { this.ton(f, .42, .07, 'sawtooth'); this.ton(f * 2, .4, .02, 'square'); } }
  // Auftritt zu Fuß: kurzes Rauschen je Belag und ein dumpfer Anteil
  schritt(b, v) {
    const A = this.A; if (!A || !this.an) return; const [hz, q, g, d] = { paving: [1500, .8, .05, .05], asphalt: [1050, .7, .042, .055], gravel: [3000, .5, .085, .12], dirt: [700, .6, .05, .08], grass: [2100, .4, .032, .12], forest: [1700, .5, .06, .13], field: [900, .5, .05, .11], sand: [1300, .4, .045, .13], water: [900, .6, .11, .22] }[b] || [1100, .7, .045, .06];
    for (const [w, m] of v > .4 && v < 2.6 ? [[0, 1], [.13 - v * .02, .55]] : [[0, 1]]) { const t = A.currentTime + w, s = A.createBufferSource(), F = A.createBiquadFilter(), G = A.createGain(), k = g * m * (.55 + Math.min(1, v / 5) * .75) * (.8 + Math.random() * .4); s.buffer = this.rausch; F.type = 'bandpass'; F.frequency.value = hz * (w ? 1.25 : 1) * (.85 + Math.random() * .3); F.Q.value = q; G.gain.setValueAtTime(.0001, t); G.gain.linearRampToValueAtTime(k, t + .006); G.gain.exponentialRampToValueAtTime(.0001, t + d + .03); s.connect(F).connect(G).connect(this.aus); s.start(t, Math.random() * 1.7, d + .05); } // beim Gehen erst die Ferse, dann der Ballen
    this.ton(72 + Math.random() * 14, .07, Math.min(.16, .03 + v * .02), 'sine');
  }
  klingel() { if (this.w.P.fz?.flug) return; if (this.w.P.fz?.hupe) { this.hupe(); return; } for (const t of [0, .13]) { this.ton(2350, .9, .09, 'sine', t); this.ton(3760, .6, .05, 'sine', t); this.ton(5480, .3, .025, 'sine', t); } }
  stoss(v) { this.ton(85, .18, Math.min(.4, v * .05), 'triangle'); }
  bahnglocke(d) { const g = klemm(9 / (d + 6), .15, 1); for (const t of [0, .32]) { this.ton(1180, .7, .1 * g, 'sine', t); this.ton(1960, .5, .06 * g, 'sine', t); this.ton(3130, .3, .035 * g, 'sine', t); } }

  /* ---------- Kirchenuhr: Viertelstunden, Stunden, Läuten um 12 und 18 Uhr ---------- */
  naechste() { const { P } = this.w; let b = null, m = 0; for (const [x, z, s] of KIRCHEN) { const d = Math.hypot(x - P.x, z - P.z), v = s / (1 + (d / 110) ** 1.6); if (d < 900 && v > m) { m = v; b = { x, z, d, v }; } } return b; }
  schlag(n, k, ab) {
    const b = this.B[n]; if (!b) return; const A = this.A, s = A.createBufferSource(), F = A.createBiquadFilter(), g = A.createGain(), p = this.seite(this.pan(k.x, k.z)); s.buffer = b; F.type = 'lowpass'; F.frequency.value = 9000 / (1 + k.d / 200); g.gain.value = .5 * k.v; s.connect(F).connect(g); if (p) g.connect(p).connect(this.aus); else g.connect(this.aus); s.start(A.currentTime + k.d / 343 + ab);
  }
  async laeute(k) {
    const b = await this.hol('gelaeut'); if (!b || !this.an) return; const A = this.A, s = A.createBufferSource(), F = A.createBiquadFilter(), g = A.createGain(), t = A.currentTime + k.d / 343; s.buffer = b; s.loop = true; s.loopStart = RAND; s.loopEnd = RAND + DATEI.gelaeut; F.type = 'lowpass'; F.frequency.value = 8000 / (1 + k.d / 200);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.4 * k.v, t + 5); g.gain.setValueAtTime(.4 * k.v, t + 45); g.gain.linearRampToValueAtTime(.0001, t + 55); s.connect(F).connect(g).connect(this.aus); s.start(t); s.stop(t + 56);
  }
  // Die Uhr im Spiel kann stehen. Dann zählt die Fahrzeit weiter, damit die Glocken trotzdem schlagen
  zeit(h, dt) {
    if (h !== this.uhr) { const v = this.uhr; this.uhr = h; const sprung = v == null || Math.abs(h - v) > .06; if (sprung) { this.lauf = 0; this.q = Math.floor(h * 4 + 1e-6); return; } this.lauf = 0; } else this.lauf += dt / 3600;
    const u = h + this.lauf, q = Math.floor(u * 4 + 1e-6); if (q == this.q) return; const vor = this.q; this.q = q; if (vor == null || q - vor > 1) return; const k = this.naechste(); if (!k) return;
    if (this.A.currentTime < (this.frei || 0)) return; // Zeitraffer: Schläge nicht stapeln
    const n = (q % 4 + 4) % 4, st = Math.floor(q / 4) % 24; let t = 0; for (let i = 0; i < (n || 4); i++, t += 1.9) this.schlag('viertel', k, t); if (!n) { t += 1.6; for (let i = 0; i < ((st + 11) % 12) + 1; i++, t += 2) this.schlag('stunde', k, t); if (st == 12 || st == 18) setTimeout(() => this.laeute(k), t * 1000 + 1500); } this.frei = this.A.currentTime + t + 2;
  }

  /* ---------- je Bild ---------- */
  update(dt, an, stunde, nacht = 0) {
    const A = this.A; if (!A || !this.an) return; const { P } = this.w, t = A.currentTime, v = P.fz?.fuss ? 0 : Math.abs(P.v), off = an ? 1 : 0, pfl = P.surf == 'paving' && this.K.pflaster;
    this.wind.g.gain.setTargetAtTime(off * Math.min(.16, v * v * .0011 + .004), t, .1); this.wind.F.frequency.setTargetAtTime(260 + v * 45, t, .1);
    this.reifen.g.gain.setTargetAtTime(off * v * (pfl ? .0012 : { asphalt: .0016, paving: .004, luft: 0 }[P.surf] ?? .0085), t, .06); this.reifen.F.frequency.setTargetAtTime(P.surf == 'asphalt' ? 1300 : 700, t, .1);
    this._motor(dt, an, v); if (off && !P.pedal && v > 1 && P.fz?.tritt !== undefined) { this.klick -= dt * v * 2.6; if (this.klick < 0) { this.klick = 1; this.ton(3100, .012, .018, 'square'); } }
    this.bim -= dt; this.takt -= dt; if (this.takt > 0) return; const D = klemm(.12 - this.takt, .12, .5); this.takt = .12; if (!an) { for (const n in this.K) this.stell(n, 0); return; }
    this.stell('pflaster', pfl ? klemm(v * .05, 0, .34) : 0, 0, 3500 + v * 700, klemm(.75 + v * .05, .75, 1.3)); this.stadt(nacht); if (stunde != null) this.zeit(stunde, D);
  }
  stadt(nacht) {
    const { P, traffic, leben, flora } = this.w, T = traffic?.A || {}, tag = 1 - nacht;
    // Brunnen
    let b = null, m = 0; for (const [x, z, s] of BRUNNEN) { const d = Math.hypot(x - P.x, z - P.z), u = d < 75 ? s * .5 / (1 + (d / 8) ** 2) * stufe(75 - d, 0, 25) : 0; if (u > m) { m = u; b = [x, z, d]; } } this.stell('brunnen', m, b ? this.pan(b[0], b[1]) : 0, b ? 12000 / (1 + b[2] / 30) : 6000);
    // Stimmen: so laut, wie Menschen in der Nähe sind
    let n = 0; const zaehl = (L, k = 1) => { for (const a of L || []) { const d2 = (a.x - P.x) ** 2 + (a.z - P.z) ** 2; if (d2 < 2025) n += k / (1 + d2 / 260); } }; zaehl(T.walk); zaehl(leben?.A); zaehl(leben?.fest); this.stell('platz', .34 * (1 - Math.exp(-n / 7)) * (.45 + .55 * tag), 0, 2600 + 500 * Math.min(n, 8));
    // Autos und Busse
    let e = 0, sx = 0; for (const [L, k] of [[T.car, 1], [T.bus, 2.2]]) for (const a of L || []) { const d2 = (a.x - P.x) ** 2 + (a.z - P.z) ** 2; if (d2 > 14400) continue; const u = k * (.18 + Math.min(1, (a.v || 0) / 11)) / (1 + d2 / 90); e += u; sx += u * this.pan(a.x, a.z); } this.stell('verkehr', .42 * (1 - Math.exp(-e * 1.1)) + .012 + .018 * tag, e ? klemm(sx / e, -1, 1) * .8 : 0, 1400 + 7000 * (1 - Math.exp(-e * 2)));
    // Straßenbahn: nächster Punkt des Zuges, Glocke bei Fahrgast auf dem Gleis
    let z = null, zd = 1e9, zx = 0, zz = 0; for (const a of T.tram || []) { for (const j of a.J || []) { const d = Math.hypot(j[0] - P.x, j[2] - P.z); if (d < zd) { zd = d; z = a; zx = j[0]; zz = j[2]; } } if (this.bim <= 0 && a.v > 1.5) for (const f of a.fut || []) if (Math.hypot(f[0] - P.x, f[1] - P.z) < 2.6) { this.bahnglocke(Math.hypot(a.x - P.x, a.z - P.z)); this.bim = 3.5; break; } }
    const s = z ? Math.min(1, (z.v || 0) / 10) : 0; this.stell('bahn', z && zd < 110 ? (.05 + .6 * s) / (1 + (zd / 11) ** 2) : 0, z ? this.pan(zx, zz) : 0, 1200 + 9000 / (1 + zd / 25), .72 + .34 * s);
    // Vögel: einzelne in der Stadt, viele im Park und Wald, nachts still
    let g = 0; try { g = flora?.treesNear?.(P.x, P.z, 32)?.length || 0; } catch { } this.gruen = (this.gruen ?? g) * .93 + g * .07; const w = P.surf == 'forest' ? .9 : stufe(this.gruen, 7, 22), hell = P.fz?.flug ? 0 : stufe(tag, .35, .85); /* im Drohnenflug kein Gezwitscher */ this.stell('vogel', hell * .5 * stufe(this.gruen, .5, 6) * (1 - w * .7)); this.stell('voegel', hell * .3 * w);
  }
}
