// Écrit en JSON le maillage de Niamh (positions, UV, triangles), pour
// outils/masque-jupe.py. Depuis assistant-bivouac88 :
//   npm i @gltf-transform/core@4 @gltf-transform/extensions@4 draco3dgltf
//   node outils/lire-maillage.mjs Assets/Niamh.glb > maillage.json
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() });
const doc = await io.read(process.argv[2]);
const p = doc.getRoot().listMeshes()[0].listPrimitives()[0];
process.stdout.write(JSON.stringify({
  POSITION: Array.from(p.getAttribute('POSITION').getArray()),
  TEXCOORD_0: Array.from(p.getAttribute('TEXCOORD_0').getArray()),
  indices: Array.from(p.getIndices().getArray()),
}));
