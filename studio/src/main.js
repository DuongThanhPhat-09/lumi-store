import { shoot } from './engine.js';
import { put } from './kit.js';
import audio from './models/audio.js';
import phones from './models/phones.js';
import computing from './models/computing.js';
import wearables from './models/wearables.js';
import accessories from './models/accessories.js';
import home from './models/home.js';
import { scenes } from './scenes.js';

export const models = { ...audio, ...phones, ...computing, ...wearables, ...accessories, ...home };

/** Everything that can be rendered: one job per product, colour and view, plus composed scenes. */
window.listJobs = () => ({
  products: Object.entries(models).flatMap(([slug, m]) =>
    Object.keys(m.colors).flatMap((color) => m.views.map((_, i) => ({ kind: 'product', slug, color, view: i })))),
  scenes: Object.keys(scenes).map((name) => ({ kind: 'scene', name })),
});

window.renderJob = async (job, { scale = 1, samples } = {}) => {
  await Promise.all(['500', '600', '700'].map((w) => document.fonts.load(`${w} 40px Manrope`)));
  let group, opt;
  if (job.kind === 'scene') {
    const s = scenes[job.name];
    group = s.build(models);
    opt = { samples: 320, backdrop: true, ...s.opt };
  } else {
    const m = models[job.slug], view = m.views[job.view];
    const lights = view.flip ? { key: [0.55, 1.15, -0.85] } : undefined; // light rear views from behind the set
    group = put(m.build(m.colors[job.color], view.pose ?? 0, job.color));
    opt = { width: 1400, height: 1400, samples: 220, exposure: 1.06, lights, ...m.opt, ...view.opt, view: { fov: 20, fill: 0.78, ...view } };
  }
  opt.width = Math.round(opt.width * scale); opt.height = Math.round(opt.height * scale);
  if (samples) opt.samples = samples;
  const px = shoot(group, opt);
  await fetch(`/save?w=${opt.width}&h=${opt.height}&job=${encodeURIComponent(JSON.stringify(job))}`, { method: 'POST', body: px });
};
window.ready = true;
