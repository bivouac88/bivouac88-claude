// Découpe Nouvelle_IA.glb (Niamh + toutes ses animations, ~10 Mo ; retiré du
// dépôt, à récupérer dans l'historique : git show d84a090:assistant-bivouac88/Assets/Nouvelle_IA.glb) en :
//   Assets/Niamh.glb                      Niamh seule, sans animation
//   Assets/animations/<nom>.glb           une animation par fichier
//   Assets/animations/animations.json     la liste (nom, fichier, durée)
//
// À relancer seulement si Nouvelle_IA.glb change. Depuis le dossier
// assistant-bivouac88 :
//   npm i @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 draco3dgltf
//   node outils/decouper-glb.mjs Assets/Nouvelle_IA.glb Assets
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, resample } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
import fs from 'fs';
const [src, outDir] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
});
fs.mkdirSync(outDir + '/animations', { recursive: true });
const kill = a => { for (const c of a.listChannels()) c.dispose(); for (const s of a.listSamplers()) s.dispose(); a.dispose(); };
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
// 1. Niamh seule
{
  const doc = await io.read(src);
  for (const a of doc.getRoot().listAnimations()) kill(a);
  await doc.transform(prune());
  await io.write(outDir + '/Niamh.glb', doc);
}
// 2. Une animation par fichier : squelette seul (sans maillage ni textures)
const names = (await io.read(src)).getRoot().listAnimations().map(a => a.getName());
const manifest = [];
for (const name of names) {
  const doc = await io.read(src);
  const root = doc.getRoot();
  for (const a of root.listAnimations()) if (a.getName() !== name) kill(a);
  for (const n of root.listNodes()) { n.setMesh(null); n.setSkin(null); }
  for (const m of root.listMeshes()) m.dispose();
  for (const s of root.listSkins()) s.dispose();
  await doc.transform(resample(), prune({ keepLeaves: true }));
  for (const e of doc.getRoot().listExtensionsUsed()) e.dispose();
  const anim = root.listAnimations()[0];
  let duree = 0;
  for (const s of anim.listSamplers()) duree = Math.max(duree, s.getInput().getMax([])[0]);
  const fichier = slug(name) + '.glb';
  await io.write(outDir + '/animations/' + fichier, doc);
  manifest.push({ nom: name, fichier, duree: Math.round(duree * 1000) / 1000 });
}
fs.writeFileSync(outDir + '/animations/animations.json', JSON.stringify(manifest, null, 2) + '\n');
console.log(names.length, 'animations');
