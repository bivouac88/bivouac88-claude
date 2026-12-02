import { NodeIO } from '@gltf-transform/core';
import { resample, prune } from '@gltf-transform/functions';
import fs from 'fs';
const [dir, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const io = new NodeIO();
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.glb'))) {
  const doc = await io.read(dir + '/' + f);
  await doc.transform(resample({ tolerance: 1e-4 }), prune({ keepLeaves: true }));
  let travel = '';
  for (const c of doc.getRoot().listAnimations()[0].listChannels()) {
    if (c.getTargetPath() === 'translation' && /Hips/.test(c.getTargetNode().getName())) {
      const v = c.getSampler().getOutput().getArray(); const n = v.length / 3;
      travel = `hips dx=${(v[(n-1)*3]-v[0]).toFixed(1)} dy=${(v[(n-1)*3+1]-v[1]).toFixed(1)} dz=${(v[(n-1)*3+2]-v[2]).toFixed(1)} (hauteur ${v[1].toFixed(1)})`;
    }
  }
  await io.write(out + '/' + f, doc);
  console.log(f.padEnd(30), Math.round(fs.statSync(dir + '/' + f).size / 1024) + '→' + Math.round(fs.statSync(out + '/' + f).size / 1024) + 'Ko', travel);
}
