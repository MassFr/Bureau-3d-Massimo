import * as THREE from 'three';

// Écran du PC : code qui défile + mini graphique animé
export function codeScreen() {
  const W = 512, H = 200, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const cols = ['#6FA8FF', '#5DD6C0', '#F28B6B', '#C8D3E6', '#FFD166', '#B39CFF'];
  const lines = Array.from({ length: 40 }, (_, i) => ({ indent: (i * 7) % 4, segs: Array.from({ length: 1 + (i % 3) }, (_, k) => ({ w: 20 + ((i * 37 + k * 53) % 90), c: cols[(i + k) % cols.length] })) }));
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false;
  let off = 0;
  function draw(t) {
    g.fillStyle = '#1C2130'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#232A3D'; g.fillRect(0, 0, 44, H);
    off = Math.floor((t * 22) % (lines.length * 15));
    for (let i = 0; i < 16; i++) {
      const idx = (Math.floor(off / 15) + i) % lines.length, y = 10 + i * 15 - (off % 15);
      const L = lines[idx]; let x = 58 + L.indent * 16;
      g.fillStyle = '#4A5670'; g.fillRect(14, y, 16, 6);
      for (const s of L.segs) { g.fillStyle = s.c; g.fillRect(x, y, s.w, 9); x += s.w + 8; }
    }
    if (Math.floor(t * 2) % 2) { g.fillStyle = '#FFFFFF'; g.fillRect(58, H - 22, 7, 12); }
    for (let i = 0; i < 6; i++) {
      const v = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 0.9));
      g.fillStyle = '#5DD6C0'; g.fillRect(360 + i * 22, H - 20 - v * 140, 14, v * 140);
    }
    tex.needsUpdate = true;
  }
  return { tex, draw };
}

// Télé : match de foot vu de dessus
export function tvScreen() {
  const W = 400, H = 230, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false;
  const players = Array.from({ length: 10 }, (_, i) => ({ team: i < 5 ? 0 : 1, bx: i < 5 ? 80 + (i % 3) * 50 : 320 - (i % 3) * 50, by: 40 + (i * 37) % 150, ph: i * 1.7 }));
  function draw(t) {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#3AA35A' : '#379D55'; g.fillRect(i * 50, 0, 50, H); }
    g.strokeStyle = '#EAF7EE'; g.lineWidth = 5;
    g.strokeRect(6, 6, W - 12, H - 12); g.beginPath(); g.moveTo(W / 2, 6); g.lineTo(W / 2, H - 6); g.stroke();
    g.beginPath(); g.arc(W / 2, H / 2, 32, 0, Math.PI * 2); g.stroke();
    g.strokeRect(6, H / 2 - 50, 44, 100); g.strokeRect(W - 50, H / 2 - 50, 44, 100);
    const bx = W / 2 + Math.sin(t * 0.9) * 140, by = H / 2 + Math.sin(t * 1.7) * 70;
    for (const p of players) {
      const x = p.bx + Math.sin(t * 0.8 + p.ph) * 25 + (bx - W / 2) * 0.25, y = p.by + Math.cos(t * 0.9 + p.ph) * 18 + (by - H / 2) * 0.2;
      g.fillStyle = p.team ? '#2F6FE0' : '#E2383F'; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(bx, by, 6, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(20,30,45,.75)'; g.fillRect(10, 10, 108, 26);
    g.fillStyle = '#fff'; g.font = '600 16px sans-serif'; g.fillText('ASM  2 - 1', 20, 29);
    tex.needsUpdate = true;
  }
  return { tex, draw };
}
