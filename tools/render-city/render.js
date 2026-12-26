// Съёмка сцены: камера под 50°, мягкие тени от множества положений солнца и неба, общий тон.
// view — другой ракурс (hero.js): { pitch, yaw, at: точка мира в середине кадра, k: px на единицу, sun: [x, h, z], ext: радиус теней },
// catcher: true — вместо моделей остаётся только их тень на земле.
// shoot({ W, H, SC, N, tex, lit }) снимает всё, что собрано в models.js. tex — рисунок земли; без неё фон прозрачный (спрайты).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as M from './models.js';

let ren, env;
// небо и земля для отражений в стёклах и на кузове
function skyEnv() {
  if (env) return env;
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 q;void main(){q=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 q;void main(){float h=q.y;vec3 c=h>0.?mix(vec3(1.5,1.45,1.35),vec3(.35,.6,1.),smoothstep(0.,.6,h)):mix(vec3(.55,.5,.44),vec3(.2,.19,.18),smoothstep(0.,-.3,h));gl_FragColor=vec4(c,1.);}' })));
  return env = new THREE.PMREMGenerator(ren).fromScene(s).texture;
}
export function shoot({ W, H, SC = 3, N = 32, tex = null, lit = false, view = null, sun: from = null, catcher = false }) {
  const S = M.S, w = Math.round(W * SC), h = Math.round(H * SC);
  if (!ren) { ren = new THREE.WebGLRenderer({ preserveDrawingBuffer: true, alpha: true, premultipliedAlpha: false }); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFShadowMap; }
  ren.setPixelRatio(1); ren.setSize(w, h);
  const sc = new THREE.Scene(); let gm = null;
  if (tex) { sc.background = new THREE.Color('#93a56e'); gm = new THREE.Mesh(new THREE.PlaneGeometry(W + 80, (H + 80) * S), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 })); gm.rotation.x = -Math.PI / 2; gm.position.set(W / 2, 0, H / 2 * S); gm.receiveShadow = true; sc.add(gm); }
  const mat = o => new THREE.MeshStandardMaterial({ vertexColors: true, ...o }), glass = { roughness: 0.22, metalness: 0.1 };
  if (view) sc.environment = skyEnv(), sc.environmentIntensity = 0.35;
  const mats = { m: mat({ roughness: 0.78 }), g: mat(glass), w: mat(glass), e: mat({ emissive: '#ffdf9a', emissiveIntensity: 0.5 }) }, mesh = {};
  for (const k in M.parts) { if (!M.parts[k].length) continue; for (const g of M.parts[k]) for (const a in g.attributes) if (!['position', 'normal', 'color'].includes(a)) g.deleteAttribute(a); mesh[k] = new THREE.Mesh(mergeGeometries(M.parts[k]), mats[k]); mesh[k].castShadow = mesh[k].receiveShadow = true; sc.add(mesh[k]); }
  const cam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 1, 3000), tgt = new THREE.Vector3(W / 2, 0, H / 2 * S); cam.position.set(W / 2, Math.sin(M.PITCH) * 1200, H / 2 * S + Math.cos(M.PITCH) * 1200); cam.lookAt(tgt);
  if (view) { const { pitch: a, yaw: q, at, k } = view; Object.assign(cam, { left: -W / 2 / k, right: W / 2 / k, top: H / 2 / k, bottom: -H / 2 / k }); cam.updateProjectionMatrix(); tgt.set(...at); cam.position.set(at[0] + Math.sin(q) * Math.cos(a) * 1200, at[1] + Math.sin(a) * 1200, at[2] + Math.cos(q) * Math.cos(a) * 1200); cam.lookAt(tgt); }
  const E = view?.ext, sunAt = from || view?.sun || [-640, 600, 250];
  const light = (col, i) => { const l = new THREE.DirectionalLight(col, i); l.castShadow = true; l.shadow.mapSize.set(4096, 4096); Object.assign(l.shadow.camera, { left: -(E || 500), right: E || 500, top: E || 330, bottom: -(E || 330), near: 100, far: 2600 }); l.shadow.bias = -0.0006; l.shadow.normalBias = E ? 0.06 : 0.35; l.target.position.copy(tgt); sc.add(l, l.target); return l; };
  const sun = light('#ffd9a6', 4.1 * (view?.dim || 1)), sky = light('#c6d5e8', 2.5); sc.add(new THREE.HemisphereLight('#cfdcec', '#b79f7c', 0.55));
  if (catcher) {
    for (const k in mesh) mesh[k].material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    const g = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.ShadowMaterial({ opacity: 1 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; sc.add(g);
  }
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }), ac = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType }), fs = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = (uniforms, frag, o = {}) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 v;' + frag, depthTest: false, ...o }))); return s; };
  const add = quad({ t: { value: rt.texture }, k: { value: 1 / N } }, 'uniform float k;void main(){gl_FragColor=texture2D(t,v)*k;}', { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  // тон и цвет: мягкие света, чуть теплее; серый асфальт остаётся серым (по нему тесты находят дорогу)
  const out = quad({ t: { value: ac.texture } }, `void main(){vec4 q=texture2D(t,v);float a=clamp(q.a,0.,1.);vec3 c=q.rgb/max(a,.001)*1.12;c=c*(1.+c*.12)/(1.+c*.62);c=pow(clamp(c,0.,1.),vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.18);c=mix(c,c*c*(3.-2.*c),.42);gl_FragColor=vec4(c,a);}`, { blending: THREE.NoBlending });
  const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const pass = (final, count) => {
    ren.setRenderTarget(ac); ren.setClearColor(0, 0); ren.autoClear = true; ren.clear();
    for (let i = 0; i < count; i++) {
      const a = hal(i + 1, 2), b = hal(i + 1, 3), u = hal(i + 1, 5), v = hal(i + 1, 7), ph = b * 6.283, ct = Math.sqrt(1 - a * 0.93), st = Math.sqrt(1 - ct * ct);
      cam.setViewOffset(w, h, a - 0.5, b - 0.5, w, h);
      sun.position.set(tgt.x + sunAt[0] + (u - 0.5) * 80, sunAt[1] + (v - 0.5) * 60, tgt.z + sunAt[2] + (a - 0.5) * 80); sky.position.set(tgt.x + Math.cos(ph) * st * 900, ct * 900, tgt.z + Math.sin(ph) * st * 900);
      ren.autoClear = true; ren.setRenderTarget(rt); ren.render(sc, cam); ren.autoClear = false; ren.setRenderTarget(ac); ren.render(add, fs);
    }
    ren.setRenderTarget(null); ren.render(final, fs);
  };
  pass(out, N); const map = ren.domElement.toDataURL('image/png');
  if (!lit) { rt.dispose(); ac.dispose(); return { map }; }
  // ночь: те же окна, но светится только их половина, всё остальное чёрное и заслоняет
  const black = new THREE.MeshBasicMaterial({ color: 0 }); gm.material = black; for (const k in mesh) mesh[k].material = k === 'w' ? new THREE.MeshBasicMaterial({ color: '#ffffff' }) : black; sc.background = new THREE.Color(0); sun.castShadow = sky.castShadow = false;
  add.children[0].material.uniforms.k.value = 1 / 4; pass(quad({ t: { value: ac.texture } }, 'void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);}', { blending: THREE.NoBlending }), 4);
  const night = ren.domElement.toDataURL('image/png');
  rt.dispose(); ac.dispose(); tex.dispose();
  return { map, lit: night };
}
