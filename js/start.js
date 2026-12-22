// Lädt eigene Dateien sicher: bleibt eine Übertragung stehen, wird sie abgebrochen und neu angefordert. Gilt für alles, was fetch benutzt, auch im Worker
const echt = self.fetch.bind(self), LAHM = 4000, RUHE = 12000, LANG = 40000, PAUSE = [500, 1500, 4000];
let zuletzt = performance.now(); // letzte Daten irgendeiner Datei
const melde = (art, datei, n) => { if (self.document) dispatchEvent(new CustomEvent('laden', { detail: { art, datei, n } })); };
let zweite = 0; // höchstens zwei Ersatzübertragungen zugleich, damit langsamer Mobilfunk nicht doppelt belastet wird
function einmal(url, init, n) {
  return new Promise((gut, schlecht) => {
    const S = []; let fertig = false, uhr = 0, fehler = null;
    const start = (frisch, b) => {
      const s = { ab: new AbortController(), t: performance.now(), n: 0, voll: 0, zu: false, b }; S.push(s); if (b) zweite++;
      strom(url, init, frisch, s).then(r => { if (fertig) return; fertig = true; clearInterval(uhr); for (const o of S) if (o !== s) o.ab.abort(); gut(r); }, e => { fehler ||= e; if (!fertig && S.every(o => o === s || o.zu)) { fertig = true; clearInterval(uhr); schlecht(fehler); } }).finally(() => { s.zu = true; if (b) zweite--; });
    };
    const tempo = s => s.n / (performance.now() - s.t); // Byte je ms, also KB/s
    uhr = setInterval(() => {
      const [a, b] = S, t = performance.now(); if (!b) { if (!a.zu && t - a.t > LAHM && tempo(a) < 60 && zweite < 2 && !(a.voll && a.n > a.voll * .8)) { console.warn('Langsam, zweiter Versuch', url.split('/').pop(), tempo(a) | 0, 'KB/s'); start(true, true); } }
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
    return new Response(new Blob(teile, { type: r.headers.get('content-type') || '' }), { status: r.status, headers: { 'content-type': r.headers.get('content-type') || '' } });
  } finally { clearInterval(uhr); }
}
// Kleine Bilder der sparsamen Stufe liegen gesammelt in tex/s.json und data/s.json (pipeline/packen.py)
const pakete = {};
async function ausPaket(o, name, url) {
  const d = await (pakete[o] ??= self.fetch(new URL('../s.json', url)).then(r => r.json()).catch(e => { delete pakete[o]; throw e; })), b = d[name]; if (!b) return new Response(null, { status: 404 });
  if (o === 'tex/s') delete d[name]; const q = atob(b), u = new Uint8Array(q.length); for (let i = 0; i < u.length; i++) u[i] = q.charCodeAt(i); return new Response(new Blob([u], { type: 'image/webp' }), { headers: { 'content-type': 'image/webp' } });
}
self.fetch = async (ein, init) => {
  const url = new URL(ein?.url || ein, self.location.href); { const m = /\/(tex|data)\/s\/([^/]+\.webp)$/.exec(url.pathname); if (m && url.origin === self.location.origin && m[2] !== 'ortho.webp') return ausPaket(m[1] + '/s', m[2], url); } if (url.origin !== self.location.origin || ein instanceof Request || init?.signal || init?.method && init.method !== 'GET') return echt(ein, init);
  for (let n = 0; ; n++) try { return await einmal(url.href, init, n); } catch (e) { const datei = url.pathname.split('/').pop(); if (n >= PAUSE.length) { melde('fehler', datei, n); throw Error(datei + ' nicht geladen: ' + e.message); } console.warn('Laden wiederholt', datei, e.message); melde('erneut', datei, n + 1); await new Promise(r => setTimeout(r, PAUSE[n])); }
};
// Dasselbe für einzelne Bilder
export async function bild(src) { for (let n = 0; ; n++) try { return await new Promise((ok, nein) => { const i = new Image(), u = setTimeout(() => { i.onload = i.onerror = null; i.src = ''; nein(Error('Zeitlimit')); }, 20000 + n * 10000); i.onload = () => { clearTimeout(u); ok(i); }; i.onerror = () => { clearTimeout(u); nein(Error('Fehler')); }; i.src = src + (n ? '?neu=' + n : ''); }); } catch (e) { if (n >= 2) throw Error(src + ' nicht geladen: ' + e.message); melde('erneut', src.split('/').pop(), n + 1); await new Promise(r => setTimeout(r, PAUSE[n])); } }
