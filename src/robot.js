import * as THREE from 'three';
import gsap from 'gsap';

// Coordonnées Blender (x, y) -> Three (x, z = -y). Sol de la pièce : y ≈ 0.05.
const P = (x, y) => new THREE.Vector3(x, 0, -y);

// Endroits où le robot s'arrête (coordonnées Blender, zones libres)
const SPOTS = {
  maison: { at: P(0.82, 0.15), face: P(0.82, -1.0) },
  ordi: { at: P(0.66, 0.42), face: P(0.45, 1.2) },
  pouf: { at: P(-0.13, -0.42), face: P(-1.3, -0.42), seat: P(-0.66, -0.42), sit: 0.36 },
  tapis: { at: P(0.1, -0.5), face: P(1.5, -1.5) },
  coucou: { at: P(0.55, -0.62), face: P(3, -3) },
};

// Meubles posés au sol (rectangles Blender x0, x1, y0, y1) : le robot ne les traverse jamais
const OBST = [
  [-1.25, 0.71, 0.64, 1.24], // bureau
  [-0.70, -0.10, -0.03, 0.62], // chaise
  [0.18, 0.42, 0.45, 0.67], // pile de livres
  [0.94, 1.26, 0.46, 0.78], // lampadaire
  [-1.23, -0.86, -0.95, 0.05], // meuble TV
  [0.97, 1.19, -0.32, -0.08], // pile de jeux
  [-1.18, -0.86, -1.22, -0.92], // plante
  [-0.94, -0.38, -0.70, -0.14], // pouf
  [-0.70, -0.40, -1.13, -0.83], // tabouret
  [-0.33, -0.07, -1.17, -0.90], // baskets
];
const R = 0.2, CELL = 0.04, X0 = -1.24, Y0 = -1.24, N = Math.round(2.48 / CELL) + 1;
const cx = (i) => X0 + i * CELL, cy = (j) => Y0 + j * CELL;
function makeGrid(extra) {
  const g = new Uint8Array(N * N);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = cx(i), y = cy(j);
    let b = x < X0 + R || x > -X0 - R || y < Y0 + R || y > -Y0 - R;
    for (const [a0, a1, b0, b1] of OBST) {
      const dx = Math.max(a0 - x, 0, x - a1), dy = Math.max(b0 - y, 0, y - b1);
      if (dx * dx + dy * dy < R * R) { b = true; break; }
    }
    if (!b && extra) for (const e of extra) if ((x - e.x) ** 2 + (y - e.y) ** 2 < (e.r + R) ** 2) { b = true; break; }
    g[i * N + j] = b ? 1 : 0;
  }
  return g;
}
const toCell = (v) => [Math.round((v.x - X0) / CELL), Math.round((-v.z - Y0) / CELL)];
function nearestFree(g, [i, j]) {
  i = Math.min(N - 1, Math.max(0, i)); j = Math.min(N - 1, Math.max(0, j));
  if (!g[i * N + j]) return [i, j];
  for (let r = 1; r < N; r++) for (let di = -r; di <= r; di++) for (const dj of [-r, r]) {
    for (const [a, b] of [[i + di, j + dj], [i + dj, j + di]]) if (a >= 0 && b >= 0 && a < N && b < N && !g[a * N + b]) return [a, b];
  }
  return [i, j];
}
function los(g, a, b) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
  for (let k = 0; k <= n; k++) {
    const i = Math.round(a[0] + (b[0] - a[0]) * k / n), j = Math.round(a[1] + (b[1] - a[1]) * k / n);
    if (g[i * N + j]) return false;
  }
  return true;
}
function plan(g, from, to) {
  const s = nearestFree(g, toCell(from)), t = nearestFree(g, toCell(to));
  const key = (c) => c[0] * N + c[1];
  const open = [[0, s]], gs = new Float32Array(N * N).fill(1e9), prev = new Int32Array(N * N).fill(-1);
  gs[key(s)] = 0;
  while (open.length) {
    let bi = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k;
    const [, c] = open.splice(bi, 1)[0];
    if (c[0] === t[0] && c[1] === t[1]) break;
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      if (!di && !dj) continue;
      const a = c[0] + di, b = c[1] + dj; if (a < 0 || b < 0 || a >= N || b >= N || g[a * N + b]) continue;
      if (di && dj && (g[(c[0] + di) * N + c[1]] || g[c[0] * N + c[1] + dj])) continue;
      const ng = gs[key(c)] + (di && dj ? 1.414 : 1);
      if (ng < gs[a * N + b]) { gs[a * N + b] = ng; prev[a * N + b] = key(c); open.push([ng + Math.hypot(t[0] - a, t[1] - b), [a, b]]); }
    }
  }
  if (prev[key(t)] < 0 && key(t) !== key(s)) return [];
  const cells = []; for (let k = key(t); k >= 0; k = prev[k]) { cells.push([Math.floor(k / N), k % N]); if (k === key(s)) break; }
  cells.reverse();
  // lissage : on garde seulement les points nécessaires (ligne de vue)
  const out = []; let a = cells[0];
  for (let k = 1; k < cells.length; k++) if (!los(g, a, cells[k])) { a = cells[k - 1]; out.push(a); }
  out.push(t);
  return out.map(([i, j]) => P(cx(i), cy(j)));
}
const BALL_ZONE = { x: [0.05, 0.75], y: [-0.95, -0.6] };

export function createRobot({ robot, arm, ball, scene, model, sounds, isPaused, setScreenMode }) {
  if (!robot) return () => {};
  const base = robot.position.clone();
  const floorY = base.y;
  const body = robot.children[0];
  const state = { busy: false, walking: false, task: 'maison', sitting: 0 };

  // ombres douces qui suivent le robot et le ballon (leur ombre n'est plus cuite dans le sol)
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 4, 32, 32, 31); gr.addColorStop(0, 'rgba(20,20,30,0.45)'); gr.addColorStop(1, 'rgba(20,20,30,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const shTex = new THREE.CanvasTexture(c);
  const blob = (s) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 1; model.add(m); return m;
  };
  const rShadow = blob(0.55), bShadow = ball ? blob(0.3) : null;

  const faceTo = (target, d = 0.4) => {
    const dx = target.x - robot.position.x, dz = target.z - robot.position.z;
    let a = Math.atan2(dx, dz), cur = robot.rotation.y;
    while (a - cur > Math.PI) a -= Math.PI * 2; while (a - cur < -Math.PI) a += Math.PI * 2;
    return gsap.to(robot.rotation, { y: a, duration: d, ease: 'power2.inOut' });
  };
  const step = (to) => new Promise((res) => {
    const dist = Math.hypot(to.x - robot.position.x, to.z - robot.position.z);
    if (dist < 0.02) return res();
    faceTo(to, 0.3).then(() => gsap.to(robot.position, { x: to.x, z: to.z, duration: dist / 0.45, ease: 'none', onComplete: res }));
  });
  const ballObstacle = () => ball ? [{ x: ball.position.x, y: -ball.position.z, r: 0.12 }] : null;
  async function walkTo(to, { avoidBall = true } = {}) {
    const grid = makeGrid(avoidBall ? ballObstacle() : null);
    const path = plan(grid, robot.position, to);
    state.walking = true;
    for (const p of path) await step(p);
    const [i, j] = toCell(to);
    if (avoidBall === 'final' || !grid[i * N + j]) await step(to); // jamais dans un meuble

    state.walking = false;
  }
  const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
  const armWiggle = (from, to, n, d = 0.12) => arm ? new Promise((r) => gsap.timeline({ onComplete: r }).to(arm.rotation, { z: from, duration: 0.25 }).to(arm.rotation, { z: to, duration: d, yoyo: true, repeat: n * 2 - 1, ease: 'sine.inOut' }).to(arm.rotation, { z: 0, duration: 0.3 })) : wait(n * d * 2);

  // saut en arc de cloche d'un point à un autre (monter / descendre du pouf)
  const hop = (to, y0, y1) => new Promise((r) => {
    const tl = gsap.timeline({ onComplete: r });
    tl.to(body.scale, squash(0.85, 0.12, 'power2.out'))
      .to(body.scale, squash(1, 0.15, 'back.out(3)'))
      .to(robot.position, { x: to.x, z: to.z, duration: 0.5, ease: 'sine.inOut' }, '<')
      .to(robot.position, { y: Math.max(y0, y1) + 0.22, duration: 0.25, ease: 'power2.out' }, '<')
      .to(robot.position, { y: y1, duration: 0.25, ease: 'power2.in' }, '>')
      .to(body.scale, squash(0.9, 0.08)).to(body.scale, squash(1, 0.2, 'back.out(3)'));
  });
  async function standUp() {
    if (!state.sitting) return;
    const s = SPOTS.pouf;
    await faceTo(s.at, 0.35);
    await hop(s.at, robot.position.y, floorY);
    state.sitting = 0;
  }
  async function goSpot(name) {
    const s = SPOTS[name];
    if (arm) gsap.to(arm.rotation, { z: 0, duration: 0.3 });
    await standUp();
    await walkTo(s.at); state.task = name;
    if (s.seat) {
      await faceTo(s.seat, 0.35);
      await hop(s.seat, floorY, floorY + s.sit);
      state.sitting = s.sit;
    }
    await faceTo(s.face, 0.4);
  }
  // petites animations du corps (le bras reste au repos)
  const squash = (y, d, ease) => ({ y, duration: d, ease });
  const nod = (n, amp = 0.08, d = 0.22) => new Promise((r) => gsap.timeline({ onComplete: r })
    .to(robot.rotation, { x: amp, duration: d, yoyo: true, repeat: n * 2 - 1, ease: 'sine.inOut' }).to(robot.rotation, { x: 0, duration: 0.2 }));
  const sway = (n, amp = 0.1, d = 0.3) => new Promise((r) => gsap.timeline({ onComplete: r })
    .to(robot.rotation, { z: amp, duration: d / 2, ease: 'sine.out' })
    .to(robot.rotation, { z: -amp, duration: d, yoyo: true, repeat: n * 2 - 1, ease: 'sine.inOut' }).to(robot.rotation, { z: 0, duration: 0.25 }));
  const joy = (n = 2) => new Promise((r) => {
    const tl = gsap.timeline({ onComplete: r }), y = robot.position.y;
    for (let k = 0; k < n; k++) tl.to(robot.position, { y: y + 0.09, duration: 0.16, ease: 'power2.out' }).to(robot.position, { y, duration: 0.16, ease: 'power2.in' });
  });

  const ACTIONS = {
    async ballon() {
      if (!ball) return;
      if (arm) gsap.to(arm.rotation, { z: 0, duration: 0.3 });
      await standUp();
      const b = ball.position.clone();
      // se placer derrière le ballon, côté pièce, pour le pousser vers l'avant
      const hub = P(0.35, -0.35);
      const dir = new THREE.Vector3(b.x - hub.x, 0, b.z - hub.z).normalize();
      const behind = b.clone().sub(dir.multiplyScalar(0.25)); behind.y = 0;
      await walkTo(behind, { avoidBall: 'final' }); await faceTo(b, 0.25);
      gsap.timeline().to(robot.rotation, { x: 0.18, duration: 0.12 }).to(robot.rotation, { x: 0, duration: 0.3, ease: 'back.out(3)' });
      await wait(0.1);
      sounds.boing();
      const tx = THREE.MathUtils.randFloat(...BALL_ZONE.x), ty = THREE.MathUtils.randFloat(...BALL_ZONE.y);
      const target = P(tx, ty); target.y = b.y;
      const d = Math.hypot(target.x - b.x, target.z - b.z), dur = 0.5 + d * 0.9;
      gsap.to(ball.position, { x: target.x, z: target.z, duration: dur, ease: 'power2.out' });
      gsap.timeline().to(ball.position, { y: b.y + 0.18, duration: dur * 0.3, ease: 'power2.out' }).to(ball.position, { y: b.y, duration: dur * 0.25, ease: 'bounce.out' });
      gsap.to(ball.rotation, { x: ball.rotation.x + d * 9, duration: dur, ease: 'power2.out' });
      await wait(dur + 0.3);
      await joy(2); // petite célébration
      state.task = 'ballon';
    },
    async ordi() {
      await goSpot('ordi');
      setScreenMode && setScreenMode('code-rapide');
      await nod(6, 0.07, 0.18);
      await wait(0.6);
      await nod(4, 0.07, 0.18);
      setScreenMode && setScreenMode('normal');
    },
    async console() {
      await goSpot('pouf');
      setScreenMode && setScreenMode('match-rapide');
      for (let i = 0; i < 3; i++) { await sway(3, 0.09, 0.28); await wait(0.4); }
      await joy(2);
      setScreenMode && setScreenMode('normal');
    },
    async danse() {
      await goSpot('tapis');
      sounds.pop();
      await new Promise((r) => gsap.timeline({ onComplete: r })
        .to(robot.rotation, { y: robot.rotation.y + Math.PI * 2, duration: 0.9, ease: 'power2.inOut' })
        .to(robot.position, { y: floorY + 0.1, duration: 0.18, yoyo: true, repeat: 3, ease: 'power2.out' })
        .to(robot.rotation, { z: 0.15, duration: 0.2, yoyo: true, repeat: 3 }, '<')
        .to(robot.rotation, { y: robot.rotation.y - Math.PI * 2, duration: 0.9, ease: 'power2.inOut' }));
    },
    async coucou() {
      await goSpot('coucou');
      await armWiggle(2.0, 2.5, 4, 0.16);
    },
    async maison() {
      await goSpot('maison');
      await wait(2);
    },
  };
  const NAMES = Object.keys(ACTIONS);
  let last = 'maison';

  async function life() {
    await wait(3);
    for (;;) {
      while (isPaused()) await wait(0.5);
      let n; do { n = NAMES[Math.floor(Math.random() * NAMES.length)]; } while (n === last);
      last = n; state.busy = true;
      try { await ACTIONS[n](); } catch (e) { console.warn(e); }
      state.busy = false;
      await wait(1.5 + Math.random() * 3);
    }
  }
  life();

  // animation de marche + ombres (appelé à chaque image)
  return (t) => {
    if (state.walking) { robot.children[0].position.y = Math.abs(Math.sin(t * 9)) * 0.03; robot.children[0].rotation.z = Math.sin(t * 9) * 0.06; }
    else { robot.children[0].rotation.z *= 0.85; }
    rShadow.visible = robot.visible; rShadow.position.set(robot.position.x, floorY + 0.006, robot.position.z);
    rShadow.scale.setScalar(Math.max(0.001, (1 - (robot.position.y - floorY) * 0.6) * robot.scale.x));
    if (ball && bShadow) { bShadow.visible = ball.visible; bShadow.position.set(ball.position.x, floorY + 0.006, ball.position.z); bShadow.scale.setScalar(Math.max(0.001, (1 - (ball.position.y - floorY) * 1.5) * ball.scale.x)); }
  };
}
