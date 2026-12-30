// Shrinks the Blender export into something a browser should download.
//   node scripts/optimize-model.mjs workstation.glb public/models/desk.glb
// Needs (dev only): @gltf-transform/core extensions functions, meshoptimizer, sharp
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { dedup, prune, weldPrimitive, simplifyPrimitive, textureCompress, quantize, reorder } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const [src, out] = process.argv.slice(2);
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(src);
const root = doc.getRoot();

// Triangle budget per object. The original spent 1.49M on the speaker alone.
const BUDGET = {
  jlb_speaker: 14000, mouse: 4000, chair: 24000,
  BlackBallPen_pencil: 8000, mesh_organizer: 12000, monitor: 9000, screen: 2,
  bookstack: 6000, desktop: 6300, keyboard: 6100,
};
const tris = (m) => m.listPrimitives().reduce((n, p) => n + (p.getIndices()?.getCount() ?? 0) / 3, 0);

// Hard-edged CAD-style parts: every edge is a normal seam, so a normal simplifier
// has nothing it may collapse. Keep positions only, simplify, then rebuild normals.
const REBUILD = new Set(['jlb_speaker', 'mouse', 'BlackBallPen_pencil']);
const CREASE = Math.cos((38 * Math.PI) / 180);

function rebuild(mesh, budget) {
  const total = tris(mesh);
  for (const p of mesh.listPrimitives()) {
    const share = Math.max(40, Math.round((budget * p.getIndices().getCount()) / 3 / total));
    for (const s of p.listSemantics()) if (s !== 'POSITION') p.setAttribute(s, null);
    weldPrimitive(p, {});
    const pos = Float32Array.from(p.getAttribute('POSITION').getArray());
    const idx = Uint32Array.from(p.getIndices().getArray());
    let [r] = MeshoptSimplifier.simplify(idx, pos, 3, Math.min(idx.length, share * 3), 0.03, ['Prune']);
    if (r.length > share * 6) [r] = MeshoptSimplifier.simplifySloppy(idx, pos, 3, null, share * 3, 0.05);
    const P = (i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    const face = [], area = [], at = new Map();
    for (let f = 0; f < r.length / 3; f++) {
      const [a, b, c] = [P(r[f * 3]), P(r[f * 3 + 1]), P(r[f * 3 + 2])];
      const u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]);
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(...n) || 1; face.push(n.map((x) => x / l)); area.push(l);
      for (let k = 0; k < 3; k++) { const i = r[f * 3 + k]; at.has(i) ? at.get(i).push(f) : at.set(i, [f]); }
    }
    const op = new Float32Array(r.length * 3), on = new Float32Array(r.length * 3);
    for (let c = 0; c < r.length; c++) {
      const f = Math.floor(c / 3), n = [0, 0, 0];
      for (const g of at.get(r[c])) {
        if (face[f][0] * face[g][0] + face[f][1] * face[g][1] + face[f][2] * face[g][2] < CREASE) continue;
        for (let k = 0; k < 3; k++) n[k] += face[g][k] * area[g];
      }
      const l = Math.hypot(...n) || 1;
      op.set(P(r[c]), c * 3); on.set(n.map((x) => x / l), c * 3);
    }
    const buffer = root.listBuffers()[0];
    p.setIndices(null);
    p.setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(op).setBuffer(buffer));
    p.setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(on).setBuffer(buffer));
    weldPrimitive(p, {});
  }
}

for (const node of root.listNodes()) {
  const mesh = node.getMesh();
  if (!mesh) continue;
  const before = tris(mesh);
  // 193k triangles of wire. Scene.tsx draws the same bin with ~300 and an alpha grid.
  if (node.getName() === 'mesh_trashbin') { node.dispose(); console.log('mesh_trashbin'.padEnd(22), String(before).padStart(9), '-> drawn in code'); continue; }
  for (const p of mesh.listPrimitives()) {
    for (const s of p.listSemantics()) if (/TEXCOORD_[2-9]/.test(s)) p.setAttribute(s, null);
    if (!p.getMaterial()?.getBaseColorTexture() && !p.getMaterial()?.getNormalTexture()) p.setAttribute('TEXCOORD_0', null);
  }
  const ratio = Math.min(1, (BUDGET[node.getName()] ?? before) / before);
  if (REBUILD.has(node.getName())) rebuild(mesh, BUDGET[node.getName()]);
  else if (ratio < 1) for (const p of mesh.listPrimitives()) {
    weldPrimitive(p, {});
    simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio, error: 0.02 });
  }
  console.log(node.getName().padEnd(22), String(before).padStart(9), '->', tris(mesh));
}

const FLAT = { Shaft: [0.9, 0.36, 0.03, 1], Wood: [0.75, 0.5, 0.28, 1], Eraser: [0.8, 0.25, 0.22, 1], Metal: [0.6, 0.6, 0.6, 1] };
// The pen cup shipped 36 separate 2048px maps, most of them a flat colour.
for (const m of root.listMaterials()) {
  const small = /Pen|Shaft|Metal|Wood$|Lead|Eraser|Black(Cap|Cover|Ink)/.test(m.getName());
  if (small) m.setBaseColorTexture(null).setBaseColorFactor(FLAT[m.getName()] ?? [0.02, 0.02, 0.02, 1]).setAlphaMode('OPAQUE').setNormalTexture(null).setMetallicRoughnessTexture(null).setMetallicFactor(0.1).setRoughnessFactor(0.55);
  m.setOcclusionTexture(null);
}
// The stock whiteboard came with someone else's doodles. paint.ts draws ours on top.
root.listMaterials().find((m) => m.getName() === 'lambert1')
  ?.setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null)
  .setBaseColorFactor([0.62, 0.62, 0.64, 1]).setMetallicFactor(0).setRoughnessFactor(0.5);
await doc.transform(dedup(), prune());
await doc.transform(
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 78 }),
  reorder({ encoder: MeshoptEncoder }), quantize(),
);
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
await io.write(out, doc);
console.log('total', root.listMeshes().reduce((n, m) => n + tris(m), 0), 'triangles');
