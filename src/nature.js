import * as THREE from 'three';

const rnd = (a, b) => a + Math.random() * (b - a);

function softDot(size = 64, inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

/* Nuages : boules douces avec un dégradé de couleur (ombrage peint) */
export function makeClouds(scene, U, camera) {
  const geo = new THREE.IcosahedronGeometry(1, 3);
  const col = []; const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = 0.82 + 0.18 * (y * 0.5 + 0.5); col.push(k, k, Math.min(1, k + 0.04)); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const clouds = [];
  const spots = [[-11, 1.5, 1], [-2, 2.5, -12], [-8, -1.5, -9], [4, 0.5, -12], [-3.5, -4.6, 1.2], [1.0, -5.0, -3.0], [-11, 3.5, -5]];
  for (const [x, y, z] of spots) {
    const g = new THREE.Group(); const big = Math.hypot(x, z) > 8 ? 2.2 : 1.2; g.scale.setScalar(big);
    const n = 4 + Math.floor(Math.random() * 3);
    for (let k = 0; k < n; k++) {
      const m = new THREE.Mesh(geo, mat); const s = rnd(0.35, 0.6) * (k === 1 ? 1.3 : 1);
      m.scale.set(s, s * 0.82, s); m.position.set((k - n / 2) * 0.42, rnd(-0.05, 0.15) + (k === 1 ? 0.15 : 0), rnd(-0.15, 0.15)); g.add(m);
    }
    g.position.set(x, y, z); g.userData = { r: Math.hypot(x, z), a: Math.atan2(z, x), y, sp: rnd(0.04, 0.08), k: 1, base: g.scale.x };
    scene.add(g); clouds.push(g);
  }
  return (t) => {
    const cam = camera.position, cd = Math.hypot(cam.x, cam.z), ca = Math.atan2(cam.z, cam.x);
    for (const c of clouds) {
      const u = c.userData, a = u.a + Math.sin(t * u.sp + u.a) * 0.35;  // va-et-vient, toujours derrière l'île
      c.position.set(Math.cos(a) * u.r, u.y + Math.sin(t * 0.3 + u.a) * 0.12, Math.sin(a) * u.r);
      // s'efface s'il passe entre la caméra et la chambre
      let da = Math.abs(Math.atan2(Math.sin(a - ca), Math.cos(a - ca)));
      const inFront = u.r > 4 && da < 1.1 && c.position.distanceTo(cam) < cd + 1;
      u.k += ((inFront ? 0 : 1) - u.k) * 0.06;
      c.scale.setScalar(u.base * Math.max(u.k, 0.001)); c.visible = u.k > 0.02;
    }
    const k = 1 - U.night.value * 0.72; mat.color.setRGB(k, k, Math.min(1, k + U.night.value * 0.12));
  };
}

/* Cascade : ruban d'eau animé + gouttes + écume */
export function makeWaterfall(parent, top, U) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#9DD6F5'; g.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${rnd(0.25, 0.7)})`; g.fillRect(rnd(0, 60), rnd(0, 256), rnd(2, 5), rnd(18, 50)); }
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 2.5);
  const H = 3.2, W = 0.3;
  const geo = new THREE.PlaneGeometry(W, H, 1, 12);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); const k = Math.min(1, Math.max(0, (H / 2 - y) / H)); pos.setZ(i, Math.pow(k, 0.6) * 0.35); pos.setX(i, pos.getX(i) * (1 + k * 0.6)); }
  geo.computeVertexNormals();
  tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
  const fall = new THREE.Mesh(geo, mat); fall.renderOrder = 3; fall.position.set(top.x, top.y - H / 2 + 0.02, top.z + 0.02); parent.add(fall);
  // fondu en bas
  const fade = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.8, 0.9), new THREE.MeshBasicMaterial({ map: softDot(64, 'rgba(220,240,255,0.9)', 'rgba(220,240,255,0)'), transparent: true, depthWrite: false }));
  fade.position.set(top.x, top.y - H + 0.1, top.z + 0.4); fade.renderOrder = 4; parent.add(fade);
  const dot = softDot();
  const drops = Array.from({ length: 26 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xeaf7ff, transparent: true, depthWrite: false })); s.renderOrder = 5; s.userData.ph = i / 26; parent.add(s); return s;
  });
  const foam = Array.from({ length: 8 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xffffff, transparent: true, depthWrite: false, opacity: 0.8 })); s.renderOrder = 6; s.userData.ph = i / 8; parent.add(s); return s;
  });
  return (t) => {
    tex.offset.y = -t * 1.4;
    for (const d of drops) {
      const k = (t * 0.45 + d.userData.ph) % 1;
      d.position.set(top.x + Math.sin(d.userData.ph * 40) * (0.12 + k * 0.25), top.y - k * H, top.z + 0.05 + Math.pow(k, 0.6) * 0.45);
      const s = 0.03 + k * 0.05; d.scale.set(s, s, s); d.material.opacity = (1 - k) * 0.7;
    }
    for (const f of foam) {
      const k = (t * 0.6 + f.userData.ph) % 1;
      f.position.set(top.x + Math.sin(f.userData.ph * 20) * 0.14, top.y + 0.02 + k * 0.05, top.z + 0.05);
      const s = 0.05 + k * 0.06; f.scale.set(s, s, s); f.material.opacity = Math.sin(k * Math.PI) * 0.8;
    }
    mat.color.setScalar(1 - U.night.value * 0.45);
  };
}

/* Oiseaux : petits corps + ailes qui battent, en cercle autour de l'île (le jour) */
export function makeBirds(scene, U) {
  const body = new THREE.MeshBasicMaterial({ color: 0x3a3f4c });
  const wingG = new THREE.BufferGeometry();
  wingG.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.22, 0, 0.06, 0.05, 0, -0.1], 3));
  wingG.computeVertexNormals();
  const wingM = new THREE.MeshBasicMaterial({ color: 0x4a5060, side: THREE.DoubleSide });
  const birds = Array.from({ length: 4 }, (_, i) => {
    const b = new THREE.Group();
    const bod = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), body); bod.scale.set(0.8, 0.7, 1.6); b.add(bod);
    const l = new THREE.Mesh(wingG, wingM), r = new THREE.Mesh(wingG, wingM); r.scale.x = -1; b.add(l, r);
    b.userData = { l, r, rad: rnd(4.6, 6.2), h: rnd(1.6, 3.0), sp: rnd(0.18, 0.26) * (i % 2 ? 1 : -1), ph: rnd(0, 6), fl: rnd(9, 12) };
    scene.add(b); return b;
  });
  return (t) => {
    for (const b of birds) {
      const u = b.userData, a = u.ph + t * u.sp;
      b.position.set(Math.cos(a) * u.rad, u.h + Math.sin(t * 0.7 + u.ph) * 0.3, Math.sin(a) * u.rad);
      b.rotation.y = -a + (u.sp > 0 ? 0 : Math.PI);
      const f = Math.sin(t * u.fl + u.ph) * 0.9; u.l.rotation.z = f; u.r.rotation.z = -f;
      b.visible = U.night.value < 0.6;
    }
  };
}

/* Papillons autour des fleurs */
export function makeButterflies(parent, U) {
  const cols = [0xffb347, 0xf49ac1, 0x8fd3ff];
  const wing = new THREE.CircleGeometry(0.06, 10);
  const list = cols.map((c, i) => {
    const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
    const l = new THREE.Mesh(wing, m), r = new THREE.Mesh(wing, m); l.position.x = -0.055; r.position.x = 0.055;
    const lp = new THREE.Group(), rp = new THREE.Group(); lp.add(l); rp.add(r); g.add(lp, rp);
    const bodyM = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6), new THREE.MeshBasicMaterial({ color: 0x2b2f3a })); bodyM.rotation.x = Math.PI / 2; g.add(bodyM);
    g.userData = { lp, rp, cx: [1.6, -1.65, 1.2][i], cz: [1.2, 1.4, -1.6][i], ph: i * 2.1 };
    parent.add(g); return g;
  });
  return (t) => {
    for (const b of list) {
      const u = b.userData, k = t * 0.6 + u.ph;
      b.position.set(u.cx + Math.sin(k * 1.3) * 0.45, 0.1 + Math.sin(k * 2.1) * 0.18 + 0.15, u.cz + Math.cos(k * 0.9) * 0.4);
      b.rotation.y = Math.atan2(Math.cos(k * 1.3), -Math.sin(k * 0.9)) ;
      const f = Math.sin(t * 22 + u.ph) * 1.1; u.lp.rotation.z = f; u.rp.rotation.z = -f;
      b.visible = U.night.value < 0.6;
    }
  };
}

/* Lucioles et étoiles (la nuit) */
export function makeNightLife(scene, parent, U) {
  const dot = softDot(64, 'rgba(255,240,150,1)', 'rgba(255,220,90,0)');
  const flies = Array.from({ length: 36 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const a = rnd(0, 6.28), r = rnd(2.3, 3.6);
    s.userData = { x: Math.cos(a) * r, z: Math.sin(a) * r, y: rnd(-0.6, 1.1), ph: rnd(0, 6), sp: rnd(0.3, 0.8) };
    parent.add(s); return s;
  });
  const n = 260, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = rnd(0, Math.PI * 2), ph = rnd(0.05, 1.4), r = 40;
    pos.set([r * Math.cos(th) * Math.cos(ph - 0.3), r * Math.sin(ph - 0.3), r * Math.sin(th) * Math.cos(ph - 0.3)], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.18, transparent: true, opacity: 0, depthWrite: false, map: softDot(32) }));
  scene.add(stars);
  return (t) => {
    const n = U.night.value;
    stars.material.opacity = n * 0.9; stars.visible = n > 0.02;
    for (const f of flies) {
      const u = f.userData;
      f.position.set(u.x + Math.sin(t * u.sp + u.ph) * 0.35, u.y + Math.sin(t * u.sp * 1.7 + u.ph) * 0.25, u.z + Math.cos(t * u.sp * 1.3 + u.ph) * 0.35);
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + u.ph * 3); f.material.opacity = n * (0.3 + 0.7 * tw);
      const s = 0.06 + 0.04 * tw; f.scale.set(s, s, s); f.visible = n > 0.02;
    }
  };
}

/* Source de la cascade : surface d'eau animée avec ondes */
export function makePool(parent, center, U) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.255, 40), mat); disc.rotation.x = -Math.PI / 2; disc.position.copy(center); parent.add(disc);
  const ch = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.3), mat); ch.rotation.x = -Math.PI / 2; ch.position.set(center.x, center.y, center.z + 0.2); parent.add(ch);
  let last = 0;
  return (t) => {
    if (t - last < 0.05) return; last = t;
    const n = U.night.value;
    g.fillStyle = n > 0.5 ? '#3E6A9E' : '#8FD0F2'; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) { const r = ((t * 22 + i * 21) % 60); g.globalAlpha = 1 - r / 60; g.beginPath(); g.arc(64, 64, r, 0, Math.PI * 2); g.stroke(); }
    g.globalAlpha = 0.5; g.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) g.fillRect(20 + ((t * 30 + i * 23) % 90), 30 + i * 16, 10, 3);
    g.globalAlpha = 1; tex.needsUpdate = true;
  };
}
