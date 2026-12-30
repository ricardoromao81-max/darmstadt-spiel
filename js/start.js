// Lädt eigene Dateien sicher: bleibt eine Übertragung stehen, wird sie abgebrochen und neu angefordert. Gilt für alles, was fetch benutzt, auch im Worker
const echt = self.fetch.bind(self), LAHM = 2500, RUHE = 12000, LANG = 40000, PAUSE = [500, 1500, 4000];
let zuletzt = performance.now(); // letzte Daten irgendeiner Datei
const melde = (art, datei, n) => { if (self.document) dispatchEvent(new CustomEvent('laden', { detail: { art, datei, n } })); };
let zweite = 0; // höchstens drei Ersatzübertragungen zugleich, damit langsamer Mobilfunk nicht doppelt belastet wird
function einmal(url, init, n) {
  return new Promise((gut, schlecht) => {
    const S = []; let fertig = false, uhr = 0, fehler = null;
    const start = (frisch, b) => {
      const s = { ab: new AbortController(), t: performance.now(), n: 0, voll: 0, zu: false, zu_: 0, b }; S.push(s); if (b) zweite++;
      strom(url, init, frisch, s).then(r => { if (fertig) return; fertig = true; clearInterval(uhr); for (const o of S) if (o !== s) o.ab.abort(); gut(r); }, e => { fehler ||= e; if (!fertig && S.every(o => o === s || o.zu)) { fertig = true; clearInterval(uhr); schlecht(fehler); } }).finally(() => { s.zu = true; if (b) zweite--; });
    };
    let vor = performance.now(); const tempo = s => s.n / Math.max(1, performance.now() - s.t - s.zu_); // Byte je ms, also KB/s. zu_: Zeit, in der der Hauptfaden beschäftigt war
    uhr = setInterval(() => {
      const [a, b] = S, t = performance.now(), fest = t - vor - 500; vor = t; if (fest > 60) { for (const s of S) s.zu_ += Math.min(fest, t - s.t); return; } if (!b) { if (!a.zu && t - a.t - a.zu_ > LAHM && tempo(a) < 60 && zweite < 3 && !(a.voll && a.n > a.voll * .8)) { console.warn('Langsam, zweiter Versuch', url.split('/').pop(), tempo(a) | 0, 'KB/s'); start(true, true); } }
      else if (!b.zu && !a.zu && t - b.t > 5000 && tempo(b) < tempo(a) * 1.5) b.ab.abort(); // auch nicht schneller: die Leitung ist langsam
    }, 500); start(n > 0, false);
  });
}
async function strom(url, init, frisch, s) {
  const ab = s.ab; let eigen = performance.now(); zuletzt = Math.max(zuletzt, eigen);
  // Langsam ist erlaubt: solange andere Dateien Daten bekommen, darf eine länger warten
  const uhr = setInterval(() => { const t = performance.now(); if (t - eigen > RUHE && t - zuletzt > RUHE * .6 || t - eigen > LANG) ab.abort(); }, 500);
  try {
    const r = await echt(url, { ...init, signal: ab.signal, ...(frisch ? { cache: 'reload' } : {}) }); if (!r.headers.get('content-encoding')) s.voll = +r.headers.get('content-length') || 0; eigen = zuletzt = performance.now(); if (r.status >= 500 || r.status === 429 || r.status === 408) throw Error('Status ' + r.status); if (!r.ok || !r.body) return r;
    const teile = [], L = r.body.getReader(); for (;;) { const { done, value } = await L.read(); if (done) break; teile.push(value); s.n += value.length; eigen = zuletzt = performance.now(); melde('daten'); }
    const alles = new Blob(teile, { type: r.headers.get('content-type') || '' }); for (const t of teile) t.buffer.transfer?.(0); /* der Blob hat eine Kopie */ return new Response(alles, { status: r.status, headers: { 'content-type': r.headers.get('content-type') || '' } });
  } finally { clearInterval(uhr); }
}
// Kleine Bilder der sparsamen Stufe liegen gesammelt in tex/s.json und data/s.json (pipeline/packen.py)
const pakete = {};
async function ausPaket(o, name, url) {
  const d = await (pakete[o] ??= self.fetch(new URL('../s.json', url)).then(r => r.json()).then(d => { if (o !== 'tex/s') for (const n in d) d[n] = new Blob([d[n]]); return d; }).catch(e => { delete pakete[o]; throw e; })), b = d[name]; if (!b) return new Response(null, { status: 404 });
  if (o === 'tex/s') delete d[name]; const q = atob(b.text ? await b.text() : b), u = new Uint8Array(q.length); for (let i = 0; i < u.length; i++) u[i] = q.charCodeAt(i); return new Response(new Blob([u], { type: 'image/webp' }), { headers: { 'content-type': 'image/webp' } });
}
const vorrat = new Map();
self.fetch = async (ein, init) => {
  const url = new URL(ein?.url || ein, self.location.href); if (!init) { const v = vorrat.get(url.href); if (v) { vorrat.delete(url.href); const r = await v().catch(() => null); if (r?.ok) return r; } } { const m = /\/(tex|data)\/s\/([^/]+\.webp)$/.exec(url.pathname); if (m && url.origin === self.location.origin && m[2] !== 'ortho.webp') return ausPaket(m[1] + '/s', m[2], url); } if (url.origin !== self.location.origin || ein instanceof Request || init?.signal || init?.method && init.method !== 'GET') return echt(ein, init);
  for (let n = 0; ; n++) try { return await einmal(url.href, init, n); } catch (e) { const datei = url.pathname.split('/').pop(); if (n >= PAUSE.length) { melde('fehler', datei, n); throw Error(datei + ' nicht geladen: ' + e.message); } console.warn('Laden wiederholt', datei, e.message); melde('erneut', datei, n + 1); await new Promise(r => setTimeout(r, PAUSE[n])); }
};
// Wie in main.js: Ort aus Adresse oder letztem Besuch, sparsame Stufe an Gerät, Adresse oder gemerkter Stufe erkennen
if (self.document) {
  const Q = new URLSearchParams(location.search), lies = k => { try { return JSON.parse(localStorage.getItem('da3d_' + k)); } catch { return null; } }, p = Q.get('p')?.split(',').map(Number) || lies('pos') || [10, -60];
  const sp = Q.has('spar') ? +Q.get('spar') > 0 : /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1;
  const re = !Q.has('spar') && !sp && !matchMedia('(pointer:coarse)').matches && (navigator.deviceMemory || 8) >= 4 && Q.get('vorrat') !== '0'; /* Rechner mit Vorrat, wie in main.js */ const nah = self.startKachel = (!!sp || re) && Math.abs(p[0]) < 220 && Math.abs(p[1]) < 220; // dann reicht data/start.json mit den vier Kacheln am Luisenplatz
  const D = [...(nah ? ['data/start.json'] : []), 'data/tram.json', 'data/terrain.json', 'data/terrain.png', ...(sp ? ['tex/s.json'] : []), 'data/fein.json']; for (const a of [-140, 140]) for (const b of [-140, 140]) { const d = `data/r_${Math.floor((p[0] + a) / 1500)}_${Math.floor((p[1] + b) / 1500)}.json`; if (!D.includes(d)) D.push(d); }
  if (nah) for (let i = D.length; i--;) if (D[i].startsWith('data/r_')) D.splice(i, 1);
  D.push('data/tunnel.json', 'data/foto.json', 'data/verkehr.json', 'data/strasse.json');
  // höchstens fünf zugleich, sonst wird auf langsamer Leitung jede einzelne zu langsam. Wer eine Datei braucht, startet sie sofort
  const L = D.map(d => { const u = new URL(d, location.href).href; let v; const los = () => v ??= self.fetch(u, {}); vorrat.set(u, los); return los; }); let i = 0;
  const weiter = () => { if (i < L.length) L[i++]().catch(() => {}).then(weiter); }; for (let k = 0; k < 5; k++) weiter();
}
// Dasselbe für einzelne Bilder
export async function bild(src) { for (let n = 0; ; n++) try { return await new Promise((ok, nein) => { const i = new Image(), u = setTimeout(() => { i.onload = i.onerror = null; i.src = ''; nein(Error('Zeitlimit')); }, 20000 + n * 10000); i.onload = () => { clearTimeout(u); ok(i); }; i.onerror = () => { clearTimeout(u); nein(Error('Fehler')); }; i.src = src + (n ? '?neu=' + n : ''); }); } catch (e) { if (n >= 2) throw Error(src + ' nicht geladen: ' + e.message); melde('erneut', src.split('/').pop(), n + 1); await new Promise(r => setTimeout(r, PAUSE[n])); } }
