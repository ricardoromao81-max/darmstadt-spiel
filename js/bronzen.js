import { T } from './landmarks_kit.js';

// Nur für die drei GLBs aus heiner.town: ein Netz in Metern, +Z nach vorn,
// je Ecke Position und Normale (je 3 Float32), danach die Farbe (4 Byte).
// Wie die übrigen Teile direkt ins Netz des Wahrzeichens übernehmen.
export async function ladeBronze(name) {
  const antwort = await fetch(new URL(`../modelle/${name}.glb`, import.meta.url), { signal: AbortSignal.timeout(4000) });
  if (!antwort.ok) throw Error(`${name}: HTTP ${antwort.status}`);
  const daten = await antwort.arrayBuffer(), kopf = new DataView(daten);
  const laenge = kopf.getUint32(12, true), start = 28 + laenge;
  const glb = JSON.parse(new TextDecoder().decode(new Uint8Array(daten, 20, laenge)));
  const { attributes: a, indices } = glb.meshes[0].primitives[0];
  const [p, n, c, i] = [a.POSITION, a.NORMAL, a.COLOR_0, indices].map(j => glb.accessors[j]);
  const v = glb.bufferViews[p.bufferView], f = glb.bufferViews[i.bufferView];
  if (kopf.getUint32(0, true) !== 0x46546c67 || kopf.getUint32(8, true) !== daten.byteLength ||
      v.byteStride !== 28 || p.componentType !== 5126 || n.componentType !== 5126 || c.componentType !== 5121 ||
      n.bufferView !== p.bufferView || c.bufferView !== p.bufferView || (p.byteOffset || 0) !== 0 ||
      n.byteOffset !== 12 || c.byteOffset !== 24 || i.componentType !== 5123) throw Error(`Unerwartetes GLB: ${name}`);
  const ab = start + (v.byteOffset || 0), punkte = new Float32Array(daten, ab, p.count * 7);
  const farben = new Uint8Array(daten, ab, p.count * 28);
  const dreiecke = new Uint16Array(daten, start + (f.byteOffset || 0) + (i.byteOffset || 0), i.count);
  // Der Shader rechnet aCol mit der Potenz 2,2 zurück in lineare Farben.
  const ton = Uint8Array.from({ length: 256 }, (_, j) => Math.round(255 * (j / 255) ** (1 / 2.2)));
  return k => {
    const basis = k.nv;
    k.set(0xffffff, T.BRONZE, 1);
    for (let j = 0; j < punkte.length; j += 7) {
      const b = j * 4 + 24;
      k.col = [ton[farben[b]], ton[farben[b + 1]], ton[farben[b + 2]]];
      k.vtx(k.tp(punkte.subarray(j, j + 3)), k.tn(punkte.subarray(j + 3, j + 6)), 0, 0);
    }
    for (const index of dreiecke) k.ix.push(basis + index);
  };
}
