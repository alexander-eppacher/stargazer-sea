import * as THREE from 'three';
import { range } from './util.js';
import { heightAt, WORLD } from './ocean.js';

/*
 * Mit den Krabben spielen: Futter streuen (die Krabben in der Nähe kommen angelaufen und knabbern)
 * oder einen Ball werfen (sie laufen hinterher und schubsen ihn herum).
 */
const FLAKES = 160, PER_PILE = 10, MAX_PILES = 4;
const FLAKE_COLORS = [0xf59e0b, 0xef4444, 0x84cc16, 0xfbbf24, 0xf97316];
const BALL_R = 0.42;

export function createPlay({ scene, camera, crabs, obstacles, bubbles, sound, isSelected = () => false, reduced = () => false }) {
  /* ---------- Futterflocken (ein Instanz-Netz für alle) ---------- */
  const flakeGeo = new THREE.PlaneGeometry(0.3, 0.22);
  const flakeMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9, emissive: 0x332211 });
  const flakeMesh = new THREE.InstancedMesh(flakeGeo, flakeMat, FLAKES);
  flakeMesh.frustumCulled = false;
  flakeMesh.count = 0;
  scene.add(flakeMesh);
  const flakes = []; // { x, y, z, ground, vy, rx, ry, spin, pile, eaten }
  const piles = [];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), v3 = new THREE.Vector3();
  const color = new THREE.Color();

  function freeCrabs(x, z, r) {
    const list = [];
    for (const c of crabs.values()) {
      if (!c.root.visible) continue;
      if (c.busy() || c.mission || isSelected(c)) continue; // wer gerade tanzt oder schläft, kommt trotzdem
      const d = Math.hypot(c.x - x, c.z - z);
      if (d < r) list.push([d, c]);
    }
    return list.sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  }

  /** Futter an dieser Stelle streuen. */
  function feed(p) {
    if (piles.length >= MAX_PILES) dropPile(piles[0]);
    const pile = { x: p.x, z: p.z, age: 0, flakes: [], eaters: new Set(), pending: [] };
    for (let i = 0; i < PER_PILE; i++) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * 0.9;
      const x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d;
      const f = {
        x, z, y: heightAt(x, z) + range(Math.random, 3.2, 4.4), ground: heightAt(x, z) + 0.04,
        vy: -range(Math.random, 1.6, 2.2), rx: Math.random() * 6, ry: Math.random() * 6, spin: range(Math.random, 2, 5),
        ph: Math.random() * 6, pile, c: FLAKE_COLORS[i % FLAKE_COLORS.length],
      };
      flakes.push(f); pile.flakes.push(f);
    }
    while (flakes.length > FLAKES) removeFlake(flakes[0]);
    piles.push(pile);
    bubbles.spawn(p.x, heightAt(p.x, p.z) + 4, p.z, 10, 0.4, 0.05, 0.12);
    sound.bubble(0.7);
    // Krabben in der Nähe kommen angelaufen (nicht alle gleichzeitig)
    const eaters = freeCrabs(p.x, p.z, 14).slice(0, 6);
    eaters.forEach((c, i) => pile.pending.push({ c, at: 0.2 + i * 0.25 + Math.random() * 0.4 }));
    return eaters.length;
  }

  function startEater(pile, c) {
    if (c.busy() || c.mission || isSelected(c)) return;
    // von der eigenen Seite her ans Futter, damit sie sich nicht kreuzen
    const dx = c.x - pile.x, dz = c.z - pile.z, d = Math.hypot(dx, dz) || 1;
    const tx = pile.x + (dx / d) * 1.0, tz = pile.z + (dz / d) * 1.0;
    pile.eaters.add(c);
    c.seek(tx, tz, {
      rush: 1.6, arrive: 0.55, timer: d / (c.speed * 1.6) + 4, mission: 'food',
      onArrive(crab) {
        const near = Math.hypot(crab.x - pile.x, crab.z - pile.z) < 3;
        if (near && pile.flakes.length && piles.includes(pile)) crab.eat(range(Math.random, 2.6, 4.2));
        else { pile.eaters.delete(crab); crab.setExpr('surprised', 0.8); }
      },
    });
  }

  function removeFlake(f) {
    const i = flakes.indexOf(f);
    if (i >= 0) flakes.splice(i, 1);
    const j = f.pile.flakes.indexOf(f);
    if (j >= 0) f.pile.flakes.splice(j, 1);
  }
  function dropPile(pile) {
    for (const f of [...pile.flakes]) removeFlake(f);
    piles.splice(piles.indexOf(pile), 1);
  }

  function updateFood(dt, t) {
    for (const pile of [...piles]) {
      pile.age += dt;
      for (const p of [...pile.pending]) {
        p.at -= dt;
        if (p.at <= 0) { pile.pending.splice(pile.pending.indexOf(p), 1); startEater(pile, p.c); }
      }
      // wer knabbert, nimmt nach und nach Flocken weg
      for (const c of pile.eaters) {
        if (c.state !== 'eat') continue;
        c.bite = (c.bite || 0) + dt;
        if (c.bite > 0.7 && pile.flakes.some((f) => f.landed)) {
          c.bite = 0;
          let best = null, bd = 1e9;
          for (const f of pile.flakes) { if (!f.landed) continue; const d = Math.hypot(f.x - c.x, f.z - c.z); if (d < bd) { bd = d; best = f; } }
          if (best) removeFlake(best);
        }
      }
      for (const c of [...pile.eaters]) if (c.state !== 'eat' && c.mission !== 'food') pile.eaters.delete(c);
      const empty = !pile.flakes.length && !pile.pending.length;
      if (empty || pile.age > 40) dropPile(pile);
    }
    // Flocken sinken taumelnd, dann liegen sie im Sand
    let n = 0;
    for (const f of flakes) {
      if (!f.landed) {
        f.y += f.vy * dt;
        f.x += Math.sin(t * 2 + f.ph) * 0.25 * dt;
        f.rx += f.spin * dt; f.ry += f.spin * 0.7 * dt;
        if (f.y <= f.ground) { f.y = f.ground; f.landed = true; f.rx = -Math.PI / 2 + (Math.random() - 0.5) * 0.3; f.ry = Math.random() * 6; }
      }
      e.set(f.rx, f.ry, 0);
      q.setFromEuler(e);
      const s = f.pile.age > 36 ? Math.max(0.01, (40 - f.pile.age) / 4) : 1;
      m4.compose(v3.set(f.x, f.y, f.z), q, one.set(s, s, s));
      flakeMesh.setMatrixAt(n, m4);
      flakeMesh.setColorAt(n, color.setHex(f.c));
      n++;
    }
    flakeMesh.count = n;
    flakeMesh.instanceMatrix.needsUpdate = true;
    if (flakeMesh.instanceColor) flakeMesh.instanceColor.needsUpdate = true;
  }

  /* ---------- Ball: Papier-Wasserball mit bunten Feldern ---------- */
  const ballGeo = new THREE.IcosahedronGeometry(BALL_R, 2); // schon ohne Index: jede Fläche eigene Ecken
  {
    const pos = ballGeo.attributes.position, cols = new Float32Array(pos.count * 3);
    const BALL_COLORS = [0xef4444, 0xffffff, 0x3b82f6, 0xfde047, 0x22c55e, 0xffffff];
    for (let i = 0; i < pos.count; i += 3) {
      let x = 0, y = 0, z = 0;
      for (let k = 0; k < 3; k++) { x += pos.getX(i + k); y += pos.getY(i + k); z += pos.getZ(i + k); }
      const seg = Math.floor(((Math.atan2(z, x) / (Math.PI * 2)) + 1) * 6) % 6;
      color.setHex(Math.abs(y / 3) > BALL_R * 0.82 ? 0xffffff : BALL_COLORS[seg]);
      for (let k = 0; k < 3; k++) cols.set([color.r, color.g, color.b], (i + k) * 3);
    }
    ballGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  }
  const ball = new THREE.Mesh(ballGeo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.65, transparent: true }));
  ball.castShadow = true;
  ball.visible = false;
  scene.add(ball);
  const B = { p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, leaving: 0, players: new Map() };
  const axis = new THREE.Vector3(), rq = new THREE.Quaternion();

  /** Ball werfen: kommt von der Kamera her geflogen und landet ungefähr an der Stelle. */
  function throwBall(p) {
    const dir = v3.subVectors(p, camera.position).setY(0);
    if (dir.lengthSq() < 1e-6) dir.set(0, 0, -1);
    dir.normalize();
    B.p.set(p.x - dir.x * 2.5, heightAt(p.x, p.z) + 6, p.z - dir.z * 2.5);
    B.v.set(dir.x * 2.2, -0.5, dir.z * 2.2);
    B.life = 0; B.leaving = 0;
    ball.visible = true;
    ball.material.opacity = 1;
    ball.scale.setScalar(1);
    sound.bubble(0.8);
    for (const c of freeCrabs(p.x, p.z, 16).slice(0, 5)) {
      if (!B.players.has(c)) B.players.set(c, { until: range(Math.random, 14, 24), next: Math.random() * 0.8 });
    }
    return B.players.size;
  }

  function kick(c) {
    const dx = B.p.x - c.x, dz = B.p.z - c.z;
    if (Math.hypot(dx, dz) > 1.4 || B.leaving) return;
    const a = Math.atan2(dz, dx) + (Math.random() - 0.5) * 1.2, k = range(Math.random, 3.2, 5.2);
    B.v.x += Math.cos(a) * k; B.v.z += Math.sin(a) * k;
    B.v.y = Math.max(B.v.y, 0) + range(Math.random, 2, 3.4);
    c.setExpr(Math.random() < 0.5 ? 'happy' : 'smile', 0.9);
    c.hopV = 2.2;
    bubbles.spawn(B.p.x, B.p.y, B.p.z, 5, 0.4, 0.04, 0.1);
    sound.bubble(0.5);
  }

  function updateBall(dt, t) {
    if (!ball.visible) return;
    B.life += dt;
    const p = B.p, v = B.v;
    if (B.leaving) {
      // nach einer Weile ohne Spieler: langsam nach oben schweben und verschwinden
      B.leaving += dt;
      v.set(0, 1.6, 0);
      ball.material.opacity = Math.max(0, 1 - B.leaving / 3);
      if (B.leaving > 3) { ball.visible = false; B.players.clear(); return; }
    } else {
      v.y -= 5.5 * dt;          // im Wasser fällt er gemächlich
      v.multiplyScalar(Math.exp(-0.35 * dt));
    }
    p.addScaledVector(v, dt);
    if (!B.leaving) {
      const g = heightAt(p.x, p.z) + BALL_R;
      if (p.y < g) {
        // eine Stufe (Plateau) wie eine Wand behandeln
        if (g - p.y > 0.6) { p.x -= v.x * dt; p.z -= v.z * dt; v.x *= -0.5; v.z *= -0.5; }
        p.y = Math.max(p.y, heightAt(p.x, p.z) + BALL_R);
        v.y = Math.abs(v.y) > 0.8 ? -v.y * 0.45 : 0;
        const fr = Math.exp(-1.4 * dt);
        v.x *= fr; v.z *= fr;
      }
      for (const o of obstacles) {
        const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), min = o.r + BALL_R;
        if (d < min && d > 1e-4 && p.y < heightAt(o.x, o.z) + 3) {
          const nx = dx / d, nz = dz / d;
          p.x = o.x + nx * min; p.z = o.z + nz * min;
          const vn = v.x * nx + v.z * nz;
          if (vn < 0) { v.x -= 1.6 * vn * nx; v.z -= 1.6 * vn * nz; }
        }
      }
      const r = Math.hypot(p.x, p.z), max = WORLD.crabRadius + 3;
      if (r > max) {
        const nx = p.x / r, nz = p.z / r;
        p.x = nx * max; p.z = nz * max;
        const vn = v.x * nx + v.z * nz;
        if (vn > 0) { v.x -= 1.6 * vn * nx; v.z -= 1.6 * vn * nz; }
      }
    }
    ball.position.copy(p);
    // rollen: um die Achse quer zur Bewegung drehen
    const sp = Math.hypot(v.x, v.z);
    if (sp > 0.01 && !reduced()) {
      axis.set(v.z, 0, -v.x).normalize();
      rq.setFromAxisAngle(axis, (sp * dt) / BALL_R);
      ball.quaternion.premultiply(rq);
    }

    // Spieler: hinterherlaufen, schubsen, nach einer Weile die Lust verlieren
    for (const [c, s] of B.players) {
      s.until -= dt; s.next -= dt;
      if (s.until <= 0 || !c.root.visible || isSelected(c) || B.leaving) {
        if (c.mission === 'ball') { c.mission = null; c.onArrive = null; c.arrive = 0; c.timer = 0.5; }
        B.players.delete(c);
        continue;
      }
      if (c.mission === 'ball' && c.state === 'walk') { c.target.x = p.x; c.target.z = p.z; continue; }
      if (c.state === 'idle' && s.next <= 0 && !c.busy() && !c.mission) {
        s.next = range(Math.random, 0.5, 1.4);
        c.seek(p.x, p.z, { rush: 1.7, arrive: 0.8, timer: 7, mission: 'ball', onArrive: (crab, late) => { if (!late) kick(crab); } });
      }
    }
    if (!B.players.size && B.life > 60 && !B.leaving) B.leaving = 0.001;
  }

  return {
    feed, throwBall,
    get ball() { return ball.visible ? B.p : null; },
    get piles() { return piles.length; },
    update(dt, t) { updateFood(dt, t); updateBall(dt, t); },
  };
}

