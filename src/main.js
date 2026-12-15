import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { SECTIONS, OBJETS } from './content.js';
import { makeClouds, makeWaterfall, makeBirds, makeButterflies, makeNightLife, makePool } from './nature.js';
import { initAudio, setMuted, isMuted, blip, pop, boing, whoosh, beatPhase } from './audio.js';
import { codeScreen, tvScreen } from './screens.js';
import { createRobot } from './robot.js';

const $ = (s) => document.querySelector(s);
const canvas = $('#scene');
const isTouch = matchMedia('(pointer: coarse)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- rendu ---------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.75 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.6, 90);
const HOME_TARGET = new THREE.Vector3(-0.1, 0.25, 0.2);
const HOME_POS = new THREE.Vector3(7.9, 4.6, 7.4);
camera.position.copy(HOME_POS).multiplyScalar(1.6);

const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: true, dampingFactor: 0.07, enablePan: false, minDistance: 3.2, maxDistance: 17,
  minPolarAngle: 0.45, maxPolarAngle: 1.75, minAzimuthAngle: 0.05, maxAzimuthAngle: 1.5, rotateSpeed: 0.6, enabled: false });
controls.target.copy(HOME_TARGET);

function fit() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = innerWidth < innerHeight ? 54 : 32;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
}
fit(); addEventListener('resize', fit);

/* ---------- uniformes partagés ---------- */
const U = { night: { value: 0 }, time: { value: 0 }, empty: { value: 0 } };

function dayNight(dayTex, nightTex, wind = false, emptyTex = null) {
  const m = new THREE.MeshBasicMaterial({ map: dayTex });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = U.night; sh.uniforms.nightMap = { value: nightTex || dayTex }; sh.uniforms.uTime = U.time;
    // emptyMap : la pièce vide (sans les ombres des meubles), utilisée pendant l'apparition des objets
    sh.uniforms.uEmpty = U.empty; sh.uniforms.emptyMap = { value: emptyTex || dayTex };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D nightMap; uniform float uNight; uniform sampler2D emptyMap; uniform float uEmpty;')
      .replace('#include <map_fragment>', '#ifdef USE_MAP\n vec4 dC = texture2D(map, vMapUv); vec4 nC = texture2D(nightMap, vMapUv);\n' + (emptyTex ? ' vec4 eC = texture2D(emptyMap, vMapUv); dC = mix(dC, eC, uEmpty); nC = mix(nC, eC * vec4(0.32, 0.36, 0.55, 1.0), uEmpty);\n' : '') + ' diffuseColor *= mix(dC, nC, uNight);\n#endif');
    if (wind) {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 wp = modelMatrix * vec4(position, 1.0);\n float hh = clamp(wp.y + 0.22, 0.0, 0.5);\n float sw = sin(uTime * 1.7 + wp.x * 2.3 + wp.z * 1.7) + 0.4 * sin(uTime * 3.1 + wp.x * 5.0);\n float sx = length(modelMatrix[0].xyz), sz = length(modelMatrix[2].xyz);\n transformed.x += sw * 0.36 * hh * hh / sx;\n transformed.z += cos(uTime * 1.3 + wp.z * 2.0) * 0.2 * hh * hh / sz;');
    }
  };
  m.customProgramCacheKey = () => (wind ? 'dn-wind' : 'dn') + (emptyTex ? '-vide' : '');
  return m;
}

/* ---------- chargement ---------- */
const progress = { model: 0, night: 0 };
function showProgress() {
  const p = progress.model * 0.75 + progress.night * 0.25;
  $('#bar').style.width = Math.round(p * 100) + '%';
  $('#pct').textContent = `Chargement… ${Math.round(p * 100)} %`;
}

async function fetchWithProgress(url, key, fallbackSize) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url + ' HTTP ' + res.status);
  const total = +res.headers.get('Content-Length') || fallbackSize;
  const reader = res.body.getReader(); const parts = []; let got = 0;
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    parts.push(value); got += value.length; progress[key] = Math.min(got / total, 1); showProgress();
  }
  return new Blob(parts);
}

async function loadModel() {
  const blob = await fetchWithProgress('./chambre.json', 'model', 6000000);
  const json = JSON.parse(await blob.text());
  const b64 = json.buffers[0].uri.split(',')[1]; delete json.buffers[0].uri;
  const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const enc = new TextEncoder().encode(JSON.stringify(json));
  const jl = Math.ceil(enc.length / 4) * 4, bl = Math.ceil(bin.length / 4) * 4;
  const glb = new ArrayBuffer(28 + jl + bl), dv = new DataView(glb), u8 = new Uint8Array(glb);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, glb.byteLength, true);
  dv.setUint32(12, jl, true); dv.setUint32(16, 0x4e4f534a, true); u8.fill(0x20, 20, 20 + jl); u8.set(enc, 20);
  dv.setUint32(20 + jl, bl, true); dv.setUint32(24 + jl, 0x004e4942, true); u8.set(bin, 28 + jl);
  return new Promise((ok, ko) => new GLTFLoader().parse(glb, './', ok, ko));
}

async function loadNight() {
  const sets = ['premier', 'deuxieme', 'troisieme'], out = {};
  const sizes = { premier: 1, deuxieme: 1, troisieme: 1 }; let done = 0;
  await Promise.all(sets.map(async (k) => {
    const blob = await fetch(`./nuit_${k}.webp`).then((r) => { if (!r.ok) throw new Error('nuit'); return r.blob(); });
    const bmp = await createImageBitmap(blob, { imageOrientation: 'none' });
    const t = new THREE.Texture(bmp); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
    out[k] = t; done++; progress.night = done / sets.length; showProgress();
  }));
  return out;
}
async function loadEmpty() {
  const blob = await fetch('./vide_premier.webp').then((r) => { if (!r.ok) throw new Error('vide'); return r.blob(); });
  const t = new THREE.Texture(await createImageBitmap(blob, { imageOrientation: 'none' }));
  t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

/* ---------- construction de la scène ---------- */
const roots = {}, inner = {}, pickables = [], idle = [], mats = {}, glowMats = {};
let skyMat = null, screens = [], robotArm = null, island = null;
const W = (x, y, z) => new THREE.Vector3(x, z, -y); // coordonnées Blender -> Three

Promise.all([loadModel(), loadNight().catch(() => null), loadEmpty().catch(() => null)]).then(([gltf, night, emptyTex]) => {
  const model = gltf.scene;
  island = new THREE.Group(); scene.add(island); island.add(model);
  const byGroup = {};
  model.traverse((o) => {
    if (!o.isMesh) return;
    let node = o; while (node.parent && node.parent !== model) node = node.parent;
    const g = (node.userData && node.userData.groupe) || node.name.replace(/_lumiere$/, '');
    (byGroup[g] ||= new Set()).add(node);
    const srcMats = Array.isArray(o.material) ? o.material : [o.material];
    if (node.userData && node.userData.cuit) {
      const set = node.userData.set || 'troisieme';
      const day = srcMats[0].map; day.colorSpace = THREE.SRGBColorSpace; day.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      const wind = g === 'Herbe', key = set + (wind ? '-vent' : '');
      mats[key] ||= dayNight(day, night && night[set], wind, set === 'premier' ? emptyTex : null);
      o.material = mats[key];
    } else {
      o.material = srcMats.map((m) => {
        if (/^EcranCode/.test(node.name) || /^EcranTV/.test(node.name)) {
          const s = /^EcranTV/.test(node.name) ? tvScreen() : codeScreen(); s.kind = /^EcranTV/.test(node.name) ? 'tv' : 'pc'; screens.push(s);
          const src = m.emissiveMap || m.map;
          if (src) { s.tex.offset.copy(src.offset); s.tex.repeat.copy(src.repeat); s.tex.rotation = src.rotation; s.tex.center.copy(src.center); }
          s.tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
          return new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
        }
        const glow = m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.01;
        if (m.emissiveMap || (glow && m.map)) { const t = m.emissiveMap || m.map; t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); }
        const key = m.name || m.uuid;
        if (!glowMats[key]) {
          const bm = new THREE.MeshBasicMaterial({ color: glow ? m.emissive.clone() : m.color.clone(), toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
          bm.userData.base = bm.color.clone(); bm.name = m.name; glowMats[key] = bm;
          if (/^Ciel/.test(m.name)) skyMat = bm;
        }
        return glowMats[key];
      });
      if (o.material.length === 1) o.material = o.material[0];
    }
  });

  // un pivot (survol / clic) + un nœud interne (animation permanente) par objet
  for (const [g, set] of Object.entries(byGroup)) {
    const objs = [...set];
    const pivot = new THREE.Group(); pivot.name = 'pivot_' + g; pivot.position.copy(objs[0].position); model.add(pivot);
    const inn = new THREE.Group(); inn.name = 'idle_' + g; pivot.add(inn);
    objs.forEach((o) => inn.attach(o));
    roots[g] = pivot; inner[g] = inn;
  }
  model.updateMatrixWorld(true);

  // déplace le pivot d'un objet vers un point précis (centre, épaule, haut…)
  function repivot(g, at) {
    const p = roots[g]; if (!p) return;
    const box = new THREE.Box3().setFromObject(p), c = box.getCenter(new THREE.Vector3());
    if (typeof at === 'number') c.y = box.min.y + (box.max.y - box.min.y) * at; else if (at) c.copy(at).applyMatrix4(model.matrixWorld);
    const local = p.parent.worldToLocal(c.clone()), delta = local.clone().sub(p.position);
    p.position.copy(local); inner[g].position.sub(delta);
    // le nœud interne garde l'objet en place ; on recrée un nœud pour tourner autour du nouveau point
    const spin = new THREE.Group(); p.add(spin); spin.attach(inner[g]); inner[g] = spin;
  }
  repivot('Ventilo1'); repivot('Ventilo2');
  repivot('RobotBras', 0.92); repivot('Lianes', 1); repivot('Rideaux', 1); repivot('Guirlande', 1); repivot('Fanions', 1);
  const clockC = W(-1.228, -0.62, 1.88);
  repivot('AiguilleH', clockC); repivot('AiguilleM', clockC);
  repivot('Helices'); repivot('Drone');
  ['MiniIle1', 'MiniIle2', 'MiniIle3', 'Trophee', 'Canette', 'Figurine', 'CasqueVR', 'Chaise', 'MiniRobot', 'Ballon'].forEach((g) => repivot(g, 0.5));
  if (roots.RobotBras && roots.Robot) inner.Robot.attach(roots.RobotBras);
  if (roots.Helices && roots.Drone) inner.Drone.attach(roots.Helices);
  robotArm = inner.RobotBras;

  // objets cliquables
  const owners = { RobotBras: 'Robot', Helices: 'Drone', EcranCode: 'Ecran', EcranTV: 'TV', AiguilleH: 'Horloge', AiguilleM: 'Horloge' };
  for (const g of Object.keys(roots)) {
    const key = owners[g] || g, def = OBJETS[key]; if (!def || !def.label) continue;
    const owner = roots[key]; owner.userData = { ...def, key };
    roots[g].traverse((m) => { if (m.isMesh) { m.userData.pivot = owner; pickables.push(m); } });
  }

  ['Panneau', 'PanneauAPropos', 'PanneauContact'].forEach((g) => { if (roots[g]) roots[g].visible = false; });
  addGlass(); addSteam(); setupIdle();
  idle.push(makeClouds(scene, U, camera));
  idle.push(makeWaterfall(model, W(0.75, -2.0, -0.205), U));
  idle.push(makePool(model, W(0.75, -1.72, -0.172), U));
  idle.push(makeBirds(scene, U));
  idle.push(makeButterflies(model, U));
  idle.push(makeNightLife(scene, model, U));
  idle.push(createRobot({ robot: roots.Robot, arm: inner.RobotBras, ball: roots.Ballon, scene, model,
    sounds: { boing, pop }, isPaused: () => busy || !document.querySelector('#modal').hidden || !controls.enabled,
    setScreenMode: (mode) => screens.forEach((s) => { s.speed = (mode === 'code-rapide' && s.kind === 'pc') ? 5 : (mode === 'match-rapide' && s.kind === 'tv') ? 2.5 : 1; }) }));
  // envoie toutes les textures à la carte graphique pendant l'écran de chargement (évite les taches noires)
  const texs = new Set();
  scene.traverse((o) => { if (!o.material) return; (Array.isArray(o.material) ? o.material : [o.material]).forEach((mm) => { if (mm.map) texs.add(mm.map); }); });
  if (night) Object.values(night).forEach((t) => texs.add(t));
  if (emptyTex) texs.add(emptyTex);
  texs.forEach((t) => renderer.initTexture(t));
  if (location.hash === '#test') window.__T = { THREE, island, U, roots, inner, clickAnim, OBJETS, renderer, toggleNight, scene, camera, controls };
  renderer.compile(scene, camera);
  prepareIntro(emptyTex);
  $('#bar').style.width = '100%'; $('#pct').textContent = 'Prête !';
  ['#enter', '#enter-mute'].forEach((s) => ($(s).disabled = false));
  $('#enter').focus();
}).catch((err) => { $('#pct').textContent = "Le bureau n'a pas pu se charger. Rechargez la page."; console.error(err); });

/* ---------- vitre ---------- */
function addGlass() {
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshPhysicalMaterial({
    color: 0xdfefff, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.22, envMap: env, envMapIntensity: 1.6, clearcoat: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  glass.renderOrder = 2;
  glass.position.set(0.88, 1.5, -1.185);
  island.add(glass);
  const streak = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
  [[0.06, 0.5, -0.09, 0.05], [0.025, 0.42, 0.02, -0.02]].forEach(([w, h, dx, dy]) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), streak); s.rotation.z = 0.6;
    s.position.set(0.88 + dx, 1.5 + dy, -1.183); island.add(s);
  });
}

/* ---------- vapeur de la tasse ---------- */
function addSteam() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  const base = new THREE.Vector3(0.2, 0.885, -1.05);
  const puffs = Array.from({ length: 12 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }));
    s.userData.ph = i / 12; island.add(s); return s;
  });
  idle.push((t, dt) => {
    steamBurst = Math.max(0, steamBurst - (dt || 0.016) * 0.6);
    const mugOn = !roots.Tasse || (roots.Tasse.visible && roots.Tasse.scale.x > 0.9);
    for (const s of puffs) {
      s.visible = mugOn;
      const k = (t * (0.32 + steamBurst * 0.3) + s.userData.ph) % 1;
      s.position.set(base.x + Math.sin(k * 7 + s.userData.ph * 9) * 0.025 * k, base.y + k * 0.32, base.z + Math.cos(k * 5 + s.userData.ph * 6) * 0.02 * k);
      const sc = 0.035 + k * 0.08; s.scale.set(sc, sc, sc);
      s.material.opacity = Math.sin(k * Math.PI) * 0.55;
    }
  });
}

/* ---------- animations d'ambiance ---------- */
let musicOn = true;
function setupIdle() {
  const I = inner;
  const at = (g, f) => { if (I[g]) idle.push((t, dt) => f(I[g], t, dt)); };
  // l'île entière flotte doucement
  if (!reduce) idle.push((t) => { island.position.y = Math.sin(t * 0.55) * 0.07; island.rotation.y = Math.sin(t * 0.2) * 0.015; });
  at('MiniIle1', (n, t) => { n.position.y = Math.sin(t * 0.9) * 0.12; n.rotation.y = t * 0.15; });
  at('MiniIle2', (n, t) => { n.position.y = Math.sin(t * 0.7 + 2) * 0.15; n.rotation.y = -t * 0.12; });
  at('MiniIle3', (n, t) => { n.position.y = Math.sin(t * 1.1 + 4) * 0.1; n.rotation.y = t * 0.2; });
  at('MiniRobot', (n, t) => { n.position.y = Math.abs(Math.sin(t * 2.2)) * 0.012; n.rotation.y = Math.sin(t * 0.8) * 0.4; });
  at('Figurine', (n, t) => { n.rotation.y = Math.sin(t * 0.7) * 0.5; });
  at('Chaise', (n, t) => { n.rotation.y = Math.sin(t * 0.35) * 0.22; });
  at('Drone', (n, t) => { n.position.y = 0.03 + Math.sin(t * 2.0) * 0.025; n.rotation.z = Math.sin(t * 1.3) * 0.06; n.rotation.x = Math.cos(t * 1.1) * 0.05; });
  at('Helices', (n, t, dt) => { n.rotation.y += dt * 30; });
  at('Ventilo1', (n, t, dt) => { n.rotation.x += dt * 11; });
  at('Ventilo2', (n, t, dt) => { n.rotation.x += dt * 9; });
  at('Rideaux', (n, t) => { n.rotation.x = Math.sin(t * 0.9) * 0.025; n.rotation.z = Math.sin(t * 0.7) * 0.015; });
  at('Guirlande', (n, t) => { n.rotation.x = Math.sin(t * 0.8) * 0.02; });
  at('Lianes', (n, t) => { n.rotation.x = Math.sin(t * 0.8) * 0.05; n.rotation.z = Math.cos(t * 0.6) * 0.05; });
  for (const [g, ph] of [['Plante', 0], ['PlanteBureau', 1], ['Lierre', 2], ['PlantesFenetre', 3]])
    at(g, (n, t) => { n.rotation.z = Math.sin(t * 1.2 + ph) * 0.03; n.rotation.x = Math.cos(t * 0.9 + ph) * 0.025; });
  at('Enceintes', (n, t) => { const b = !isMuted() ? Math.pow(Math.max(0, Math.cos(beatPhase() * Math.PI * 2)), 12) : 0; n.scale.set(1 + b * 0.06, 1 + b * 0.1, 1 + b * 0.06); });
  // horloge à l'heure réelle (les aiguilles sont dessinées sur 12 h et 3 h)
  idle.push(() => {
    const d = new Date(), mn = d.getMinutes() + d.getSeconds() / 60, h = (d.getHours() % 12) + mn / 60;
    if (I.AiguilleM && !I.AiguilleM.userData.fast) I.AiguilleM.rotation.x = -((mn / 60) * Math.PI * 2 - Math.PI / 2);
    if (I.AiguilleH && !I.AiguilleH.userData.fast) I.AiguilleH.rotation.x = -((h / 12) * Math.PI * 2);
  });
  // LED gamer qui changent de couleur, guirlande qui scintille, antenne du robot qui clignote
  const hsl = {};
  idle.push((t) => {
    const led = glowMats.LEDViolet; if (led) { led.userData.base.getHSL(hsl); led.color.setHSL((hsl.h + t * 0.05) % 1, hsl.s, hsl.l); }
    const bulbs = glowMats.Lampe; if (bulbs) bulbs.color.copy(bulbs.userData.base).multiplyScalar(0.8 + 0.2 * Math.sin(t * 5));
    const ant = glowMats.LEDRouge; if (ant) ant.color.copy(ant.userData.base).multiplyScalar(0.55 + 0.45 * Math.abs(Math.sin(t * 2.5)));
    if (lampOff && glowMats.LampeLum) glowMats.LampeLum.color.setRGB(0.25, 0.22, 0.18);
  });
  let last = 0;
  idle.push((t, dt) => {
    screens.forEach((s) => { s.tt = (s.tt || 0) + (dt || 0.016) * (s.speed || 1); });
    if (t - last > 0.05) { last = t; screens.forEach((s) => s.draw(s.tt)); }
  });
}
let lampOff = false;

/* ---------- jour / nuit ---------- */
let isNight = false;
const SKY_NIGHT = new THREE.Color(0x3a5a96);
function toggleNight() {
  isNight = !isNight; whoosh();
  document.body.classList.toggle('nuit', isNight);
  $('#theme').setAttribute('aria-label', isNight ? 'Passer en mode jour' : 'Passer en mode nuit');
  gsap.to(U.night, { value: isNight ? 1 : 0, duration: 1.3, ease: 'power2.inOut', onUpdate: () => {
    if (skyMat) skyMat.color.copy(skyMat.userData.base).lerp(SKY_NIGHT, U.night.value);
  } });
}
$('#theme').addEventListener('click', toggleNight);

/* ---------- son ---------- */
$('#sound').addEventListener('click', () => {
  const m = !document.body.classList.contains('muet');
  document.body.classList.toggle('muet', m); setMuted(m);
  $('#sound').setAttribute('aria-label', m ? 'Activer le son' : 'Couper le son');
  if (!m) pop();
});

/* ---------- entrée ---------- */
function enter(muted) {
  initAudio(muted); document.body.classList.toggle('muet', muted);
  $('#loader').classList.add('out'); setTimeout(() => $('#loader').remove(), 900);
  $('#hud').hidden = false;
  gsap.to(camera.position, { x: HOME_POS.x, y: HOME_POS.y, z: HOME_POS.z, duration: 2.2, ease: 'power3.inOut',
    onUpdate: () => camera.lookAt(controls.target),
    onComplete: () => { controls.enabled = true; $('#hint').hidden = false; setTimeout(() => ($('#hint').hidden = true), 7000); } });
  playIntro();
  const order = [...new Set(Object.values(roots).filter((p) => p.userData && p.userData.label))];
  attention(order);
}
$('#enter').addEventListener('click', () => enter(false));
$('#enter-mute').addEventListener('click', () => enter(true));

/* ---------- apparition des objets un par un ---------- */
let introList = [];
const POP_WITH = { EcranCode: 'Ecran', EcranTV: 'TV', AiguilleH: 'Horloge', AiguilleM: 'Horloge' };
function prepareIntro(emptyTex) {
  if (!emptyTex || reduce) return; // sans texture « pièce vide », on garde tout affiché
  const groups = {};
  for (const [g, p] of Object.entries(roots)) {
    if (!p.visible || p.parent === inner.Robot || p.parent === inner.Drone) continue;
    (groups[POP_WITH[g] || g] ||= []).push(p);
  }
  for (const [k, ps] of Object.entries(groups)) {
    let prem = true;
    ps.forEach((p) => p.traverse((o) => { if (o.userData && o.userData.set && o.userData.set !== 'premier') prem = false; }));
    if (prem) delete groups[k]; // la pièce et l'île restent affichées
  }
  introList = Object.values(groups).map((ps) => {
    const box = new THREE.Box3(); ps.forEach((p) => box.expandByObject(p));
    const sz = box.getSize(new THREE.Vector3());
    ps.forEach((p) => { p.visible = false; p.scale.setScalar(0.001); });
    return { ps, vol: sz.x * sz.y * sz.z, y: box.min.y };
  });
  // les meubles d'abord, puis ce qui est posé dessus
  introList.sort((a, b) => (b.vol - a.vol) || (a.y - b.y));
  U.empty.value = 1;
}
function playIntro() {
  if (!introList.length) return;
  const start = 0.55, gap = Math.min(0.07, 2.6 / introList.length);
  introList.forEach(({ ps }, i) => {
    const d = start + i * gap;
    ps.forEach((p) => gsap.timeline({ delay: d })
      .call(() => { p.visible = true; if (i % 3 === 0) pop(); })
      .fromTo(p.scale, { x: 0.001, y: 0.001, z: 0.001 }, { x: 1, y: 1, z: 1, duration: 0.55, ease: 'back.out(2.2)' }));
  });
  // les ombres cuites apparaissent au même rythme que les objets
  gsap.to(U.empty, { value: 0, delay: start + 0.15, duration: introList.length * gap + 0.5, ease: 'power1.inOut' });
  introList = [];
}

let hovered = null;
function attention(order) {
  let i = 0;
  setInterval(() => {
    if (!controls.enabled || hovered || reduce) return;
    const p = order[i++ % order.length];
    if (!p || gsap.isTweening(p.scale)) return;
    gsap.timeline().to(p.scale, { x: 1.08, y: 1.12, z: 1.08, duration: 0.18, ease: 'power2.out' }).to(p.scale, { x: 1, y: 1, z: 1, duration: 0.6, ease: 'elastic.out(1.1,0.4)' });
  }, 1600);
}

/* ---------- survol, clic, zoom ---------- */
const ray = new THREE.Raycaster(), pointer = new THREE.Vector2();
let needsPick = false, lastEvt = null, downAt = null, busy = false;
const tip = $('#tooltip');
canvas.addEventListener('pointermove', (e) => { lastEvt = e; needsPick = true; });
canvas.addEventListener('pointerleave', () => setHover(null));
canvas.addEventListener('pointerdown', (e) => { downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; });
canvas.addEventListener('pointerup', (e) => {
  if (!downAt || !controls.enabled || busy) return;
  if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6 || performance.now() - downAt.t > 500) return;
  const p = pick(e); if (!p) return;
  sparkle(p); clickAnim(p);
  if (p.userData.section) focusOn(p);
});
function pick(e) {
  const r = canvas.getBoundingClientRect();
  pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(pointer, camera);
  const h = ray.intersectObjects(pickables, false)[0];
  return h ? h.object.userData.pivot : null;
}
function setHover(p) {
  if (p === hovered) return;
  if (hovered) gsap.to(hovered.scale, { x: 1, y: 1, z: 1, duration: 0.35, ease: 'power2.out' });
  hovered = p; canvas.style.cursor = p ? 'pointer' : '';
  if (p) { blip(); gsap.to(p.scale, { x: 1.07, y: 1.07, z: 1.07, duration: 0.35, ease: 'back.out(3)' }); tip.textContent = p.userData.label; tip.hidden = false; }
  else tip.hidden = true;
}

const saved = { pos: new THREE.Vector3(), target: new THREE.Vector3() };
let zoomTl = null;
function focusOn(p) {
  busy = true; setHover(null);
  saved.pos.copy(camera.position); saved.target.copy(controls.target);
  const box = new THREE.Box3().setFromObject(p), c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()).length();
  const dir = camera.position.clone().sub(controls.target).normalize();
  const portrait = innerWidth < innerHeight;
  const dist = THREE.MathUtils.clamp(size * 2.4, 1.7, 3.4) * (portrait ? 1.9 : 1);
  // décale la cible pour laisser l'objet visible à côté de la fenêtre de contenu
  const right = new THREE.Vector3().crossVectors(dir, camera.up).normalize().multiplyScalar(-1);
  const shift = innerWidth > 760 ? right.multiplyScalar(dist * 0.18) : new THREE.Vector3(0, -dist * (portrait ? 0.2 : 0.18), 0);
  const tgt = c.clone().add(shift);
  const pos = c.clone().add(dir.multiplyScalar(dist)).add(shift);
  controls.enabled = false;
  const tl = gsap.timeline({ onComplete: () => { zoomTl = null; openSection(p.userData.section); } });
  zoomTl = tl;
  tl.to(camera.position, { x: pos.x, y: pos.y, z: pos.z, duration: reduce ? 0 : 1.1, ease: 'power3.inOut', onUpdate: () => camera.lookAt(controls.target) }, 0)
    .to(controls.target, { x: tgt.x, y: tgt.y, z: tgt.z, duration: reduce ? 0 : 1.1, ease: 'power3.inOut' }, 0);
}
function goBack() {
  gsap.timeline({ onComplete: () => { controls.enabled = true; busy = false; } })
    .to(camera.position, { x: saved.pos.x, y: saved.pos.y, z: saved.pos.z, duration: reduce ? 0 : 1.0, ease: 'power3.inOut', onUpdate: () => camera.lookAt(controls.target) }, 0)
    .to(controls.target, { x: saved.target.x, y: saved.target.y, z: saved.target.z, duration: reduce ? 0 : 1.0, ease: 'power3.inOut' }, 0);
}

function clickAnim(p) {
  const k = p.userData.click || 'jump', I = inner[p.userData.key] || p;
  if (/^MiniIle/.test(p.userData.key)) return miniIle(p);
  if (gsap.isTweening(p.position) || gsap.isTweening(p.rotation)) return;
  const y0 = p.position.y;
  const squash = () => gsap.timeline().to(p.scale, { x: 1.12, y: 0.82, z: 1.12, duration: 0.09 }).to(p.scale, { x: 1, y: 1, z: 1, duration: 0.55, ease: 'elastic.out(1.2,0.35)' });
  switch (k) {
    case 'ballon': return kickBall(p);
    case 'robot': pop(); wave(); squash(); break;
    case 'lampe': pop(); squash(); toggleNight(); break;
    case 'musique': pop(); squash(); $('#sound').click(); break;
    case 'spin': boing(); gsap.timeline().to(p.position, { y: y0 + 0.12, duration: 0.25, ease: 'power2.out' }).to(p.position, { y: y0, duration: 0.3, ease: 'bounce.out' });
      gsap.to(p.rotation, { y: p.rotation.y + Math.PI * 2, duration: 0.7, ease: 'power2.inOut' }); break;
    case 'wobble': pop(); gsap.fromTo(p.rotation, { z: 0.12 }, { z: 0, duration: 1.1, ease: 'elastic.out(1.4,0.25)' }); squash(); break;
    case 'shake': pop(); gsap.fromTo(p.rotation, { x: 0.15, z: -0.12 }, { x: 0, z: 0, duration: 1.2, ease: 'elastic.out(1.6,0.2)' }); break;
    case 'wave': whoosh(); gsap.fromTo(p.rotation, { x: 0.12 }, { x: 0, duration: 1.6, ease: 'elastic.out(1.5,0.18)' }); break;
    case 'squish': boing(); gsap.timeline().to(p.scale, { x: 1.25, y: 0.6, z: 1.25, duration: 0.12 }).to(p.scale, { x: 0.9, y: 1.2, z: 0.9, duration: 0.15 }).to(p.scale, { x: 1, y: 1, z: 1, duration: 0.6, ease: 'elastic.out(1.3,0.3)' }); break;
    case 'slide': pop(); gsap.timeline().to(p.position, { x: p.position.x + 0.05, duration: 0.12 }).to(p.position, { x: p.position.x - 0.05, duration: 0.2 }).to(p.position, { x: p.position.x, duration: 0.12 }); break;
    case 'fly': {
      boing(); const o = p.position.clone();
      gsap.timeline().to(p.position, { y: o.y + 0.5, duration: 0.5, ease: 'power2.out' })
        .to(p.position, { x: o.x + 0.6, z: o.z + 0.4, duration: 0.6, ease: 'sine.inOut' })
        .to(p.position, { x: o.x - 0.4, z: o.z + 0.7, duration: 0.7, ease: 'sine.inOut' })
        .to(p.position, { x: o.x, y: o.y, z: o.z, duration: 0.7, ease: 'power2.inOut' });
      gsap.fromTo(p.rotation, { y: 0 }, { y: Math.PI * 2, duration: 2.5, ease: 'sine.inOut' }); break;
    }
    default: pop(); gsap.timeline().to(p.scale, { x: 1.1, y: 0.85, z: 1.1, duration: 0.08 })
      .to(p.position, { y: y0 + 0.14, duration: 0.22, ease: 'power2.out' }).to(p.scale, { x: 0.95, y: 1.08, z: 0.95, duration: 0.2 }, '<')
      .to(p.position, { y: y0, duration: 0.25, ease: 'power2.in' }).to(p.scale, { x: 1.1, y: 0.88, z: 1.1, duration: 0.06 })
      .to(p.scale, { x: 1, y: 1, z: 1, duration: 0.5, ease: 'elastic.out(1.2,0.35)' });
  }
  if (p.userData.key === 'Horloge') {
    [inner.AiguilleH, inner.AiguilleM].forEach((h, i) => { if (!h) return; h.userData.fast = true;
      gsap.to(h.rotation, { x: h.rotation.x - Math.PI * 2 * (i ? 3 : 1), duration: 1.6, ease: 'power2.inOut', onComplete: () => (h.userData.fast = false) }); });
  }
  if (p.userData.key === 'Tasse') steamBurst = 1.5;
}
let steamBurst = 0;
/* mini-îles : au bout de 5 clics, elles tombent dans le vide puis reviennent */
function miniIle(p) {
  const u = p.userData; if (u.falling) return;
  u.clicks = (u.clicks || 0) + 1;
  const left = 5 - u.clicks;
  if (left > 0) {
    pop();
    const amp = 0.04 + u.clicks * 0.03;
    u.home ||= p.position.clone(); gsap.killTweensOf(p.position); p.position.copy(u.home);
    gsap.timeline().to(p.position, { x: p.position.x + amp, duration: 0.05, yoyo: true, repeat: 3 + u.clicks })
      .to(p.position, { x: u.home ? u.home.x : p.position.x, duration: 0.05 });
    u.home ||= p.position.clone();
    gsap.to(p.rotation, { y: p.rotation.y + Math.PI / 2, duration: 0.5, ease: 'back.out(2)' });
    u.label = left === 1 ? 'Encore 1 clic…' : `Encore ${left} clics…`;
    tip.textContent = u.label;
    return;
  }
  u.falling = true; u.home ||= p.position.clone(); setHover(null);
  const h = u.home.clone();
  whoosh();
  gsap.timeline()
    .to(p.position, { x: h.x + 0.06, duration: 0.04, yoyo: true, repeat: 11 })
    .to(p.position, { x: h.x, duration: 0.04 })
    .to(p.position, { y: h.y - 14, duration: 2.2, ease: 'power2.in', onStart: () => boing() })
    .to(p.rotation, { x: 1.4, z: -0.9, y: p.rotation.y + 3, duration: 2.2, ease: 'power1.in' }, '<')
    .to(p.scale, { x: 0.4, y: 0.4, z: 0.4, duration: 2.2, ease: 'power1.in' }, '<')
    .set(p, { visible: false })
    .set(p.position, { y: h.y - 6 }, '+=4')
    .set(p.rotation, { x: 0, z: 0 })
    .set(p, { visible: true })
    .to(p.scale, { x: 1, y: 1, z: 1, duration: 2.5, ease: 'power2.out' })
    .to(p.position, { y: h.y, duration: 2.5, ease: 'power2.out', onComplete: () => { u.falling = false; u.clicks = 0; u.label = 'Mini-île'; } }, '<');
}
/* étincelles au clic */
const sparkTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 15, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(16 + r * Math.cos(a), 16 + r * Math.sin(a)); } g.fill();
  return new THREE.CanvasTexture(c); })();
const SPARK_COLS = [0xFFD45C, 0xF06A6A, 0x8FD3FF, 0xA98BEA, 0x8CC66B];
function sparkle(p) {
  if (reduce) return;
  const box = new THREE.Box3().setFromObject(p), c = box.getCenter(new THREE.Vector3()); c.y = box.max.y;
  for (let i = 0; i < 12; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: SPARK_COLS[i % 5], transparent: true, depthWrite: false }));
    s.position.copy(c); s.scale.setScalar(0.07); s.renderOrder = 10; scene.add(s);
    const a = (i / 12) * Math.PI * 2, r = 0.25 + Math.random() * 0.2;
    gsap.to(s.position, { x: c.x + Math.cos(a) * r, y: c.y + 0.15 + Math.random() * 0.25, z: c.z + Math.sin(a) * r, duration: 0.7, ease: 'power2.out' });
    gsap.to(s.material, { opacity: 0, duration: 0.7, delay: 0.25, ease: 'power1.in', onComplete: () => { scene.remove(s); s.material.dispose(); } });
    gsap.to(s.material, { rotation: Math.PI, duration: 0.9 });
  }
}
function wave() {
  if (!robotArm) return;
  gsap.timeline().to(robotArm.rotation, { z: 2.5, duration: 0.35, ease: 'back.out(2)' })
    .to(robotArm.rotation, { z: 2.0, duration: 0.18, yoyo: true, repeat: 5, ease: 'sine.inOut' })
    .to(robotArm.rotation, { z: 0, duration: 0.5, ease: 'power2.inOut' });
}
function kickBall(p) {
  boing(); setHover(null);
  const y0 = p.position.y;
  gsap.timeline()
    .to(p.scale, { y: 0.75, x: 1.15, z: 1.15, duration: 0.08 })
    .to(p.position, { y: y0 + 0.55, duration: 0.35, ease: 'power2.out' }, '>')
    .to(p.scale, { y: 1.1, x: 0.95, z: 0.95, duration: 0.2 }, '<')
    .to(p.rotation, { x: p.rotation.x + Math.PI * 2, duration: 0.7, ease: 'none' }, '<')
    .to(p.position, { y: y0, duration: 0.35, ease: 'power2.in' }, '>-0.35')
    .to(p.scale, { y: 0.8, x: 1.12, z: 1.12, duration: 0.06 })
    .to(p.position, { y: y0 + 0.16, duration: 0.18, ease: 'power2.out' })
    .to(p.scale, { y: 1, x: 1, z: 1, duration: 0.2 }, '<')
    .to(p.position, { y: y0, duration: 0.18, ease: 'power2.in' });
}

/* ---------- fenêtres de contenu ---------- */
const modal = $('#modal');
function openSection(id) {
  const s = SECTIONS[id]; if (!s) { busy = false; controls.enabled = true; return; }
  $('#m-kicker').textContent = s.kicker; $('#m-title').textContent = s.title; $('#m-body').innerHTML = s.html;
  $('.card').classList.toggle('large', id === 'cv'); $('.card').scrollTop = 0;
  modal.hidden = false; controls.enabled = false;
  gsap.fromTo('.card', { x: innerWidth > 760 ? 40 : 0, y: innerWidth > 760 ? 0 : 40, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.45, ease: 'back.out(1.6)' });
  gsap.fromTo('.backdrop', { opacity: 0 }, { opacity: 1, duration: 0.3 });
  $('.close').focus();
}
let fromNav = false;
function closeModal() {
  pop();
  gsap.to('.card', { opacity: 0, x: innerWidth > 760 ? 30 : 0, y: innerWidth > 760 ? 0 : 30, duration: 0.22, ease: 'power2.in', onComplete: () => {
    modal.hidden = true;
    if (fromNav) { fromNav = false; controls.enabled = true; busy = false; } else goBack();
  } });
  gsap.to('.backdrop', { opacity: 0, duration: 0.22 });
}
modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!modal.hidden) closeModal();
  else if (zoomTl) { zoomTl.kill(); zoomTl = null; goBack(); }
});
/* ---------- bouton CV : téléchargement du PDF ---------- */
let cvBlob = null;
fetch('./cv.pdf').then((r) => (r.ok ? r.blob() : null)).then((b) => { cvBlob = b; }).catch(() => {});
const withTimeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);
const getDownloads = () => (window.claude && window.claude.use ? withTimeout(window.claude.use('downloads').catch(() => null), 2500) : Promise.resolve(undefined));
const showCv = () => { if (busy && modal.hidden) return; fromNav = modal.hidden ? true : fromNav; busy = true; openSection('cv'); };
$('#cv').addEventListener('click', async () => {
  pop();
  const dl = await getDownloads();
  if (dl === undefined) { // site hébergé ailleurs : lien de téléchargement classique
    const a = document.createElement('a'); a.href = './cv.pdf'; a.download = 'CV_Massimo_Feltrin.pdf'; document.body.append(a); a.click(); a.remove(); return;
  }
  if (!dl) return showCv(); // téléchargement impossible dans cette vue : on affiche le CV
  try {
    const blob = cvBlob || await fetch('./cv.pdf').then((r) => r.blob());
    await dl.save({ filename: 'CV_Massimo_Feltrin.pdf', data: blob });
  } catch (err) {
    if (!err || err.code !== 'declined') showCv();
  }
});
$('#m-body').addEventListener('click', (e) => { if (e.target.classList.contains('cvimg')) { e.target.classList.toggle('zoom'); return; } const a = e.target.closest('[data-goto]'); if (!a) return; e.preventDefault(); pop(); openSection(a.dataset.goto); });
document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => { if (busy && modal.hidden) return; fromNav = modal.hidden ? true : fromNav; busy = true; pop(); openSection(b.dataset.open); }));

/* ---------- boucle ---------- */
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  U.time.value = t;
  if (needsPick && lastEvt && controls.enabled && !isTouch && !busy) {
    needsPick = false; setHover(pick(lastEvt));
    if (hovered) { tip.style.left = lastEvt.clientX + 14 + 'px'; tip.style.top = lastEvt.clientY + 14 + 'px'; }
  }
  for (const f of idle) f(t, dt);
  controls.update();
  renderer.render(scene, camera);
});
