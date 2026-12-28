// Aufzug, Steg und Treppe am Südbahnhof. Paket werkstatt/aufzug_sued, dort steht, was gemessen und was geschätzt ist.
// Steg und Treppe zeichnet die Kachel (Wege mit eigener Höhe), hier stehen der Schacht und das Geländer am Ende des Stegs.
import { T, rect } from './landmarks_kit.js';
import { flaeche, laengs, ort } from './bahnsteige.js';
const D = {"a":[-1041.9,1978.7],"b":[-1017.35,1970.05],"m":[-1042.56,1976.81],"x0":-1.4,"x1":1.2,"z0":-5.3,"z1":-1.7,"unten":127.5,"oben":135.08,"dach":137.8,"w":1.72,"west":-2.3};
const STAHL = 0x5b6266, RAHMEN = 0xaab0b2, GELAENDER = 0x6d7a80;
// Achsen: x längs des Stegs nach Osten, z nach Süden zur Treppe, y absolut
function schacht(k) {
  const { x0, x1, z0, z1, unten: u, oben: o, dach: h } = D, W = [[[x0, z0], [x1, z0], [0, 0, -1]], [[x0, z1], [x1, z1], [0, 0, 1]], [[x0, z0], [x0, z1], [-1, 0, 0]], [[x1, z0], [x1, z1], [1, 0, 0]]];
  k.set(0x8fa3a8, T.CURTAIN, 4, 8); for (const [a, b, n] of W) flaeche(k, [[a[0], u, a[1]], [b[0], u, b[1]], [b[0], h, b[1]], [a[0], h, a[1]]], n);
  k.set(STAHL, T.PLAIN); for (const x of [x0, x1]) for (const z of [z0, z1]) k.box(x - .08, u - .3, z - .08, x + .08, h, z + .08);
  for (const y of [u, o - .2, h - .18]) { for (const z of [z0, z1]) k.box(x0 - .09, y, z - .09, x1 + .09, y + .18, z + .09); for (const x of [x0, x1]) k.box(x - .09, y, z0, x + .09, y + .18, z1); }
  k.set(0xc9cccb, T.PLAIN); k.box(x0 - .15, h, z0 - .15, x1 + .15, h + .14, z1 + .15);
  // Türen: unten zum Bahnsteig nach Norden, oben zum Steg nach Süden
  const m = (x0 + x1) / 2; for (const [z, n, y] of [[z0 - .1, -1, u + .06], [z1 + .1, 1, o]]) { k.set(RAHMEN, T.PLAIN); flaeche(k, [[m - .55, y, z], [m + .55, y, z], [m + .55, y + 2.15, z], [m - .55, y + 2.15, z]], [0, 0, n]); k.set(0x4a4f52, T.PLAIN); flaeche(k, [[m - .012, y, z + n * .01], [m + .012, y, z + n * .01], [m + .012, y + 2.15, z + n * .01], [m - .012, y + 2.15, z + n * .01]], [0, 0, n]); }
}
const ende = k => { const { w, x, oben: y } = { ...D, x: D.west }; k.set(GELAENDER, T.PLAIN); for (const h of [.4, .72, 1.05]) k.box(x - .03, y + h, -w, x + .03, y + h + .06, w); for (const z of [-w, 0, w]) k.box(x - .03, y, z - .03, x + .03, y + 1.1, z + .03); };
export const E_ = { aufzug_suedbahnhof: ort(D.m, [-6, -6, 6, 6], k => laengs(k, D.a, D.b, () => { schacht(k); ende(k); })) };
export const TXT_A = { aufzug_suedbahnhof: ['Aufzug am Südbahnhof', 'Der Aufzug und die Treppe führen vom Steg am Haardtring hinunter zum Bahnsteig.'] };
