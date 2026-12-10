import * as THREE from 'three';
import { shared } from './shaders.js';
import { mulberry32, radialTexture } from './util.js';
import { heightAt } from './ocean.js';

/*
 * Wetter über dem Meer: ab und zu Regen, Nebel oder ein kleines Gewitter.
 * Das Wetter hängt nur von Uhrzeit und Jahreszeit ab (Abschnitte von 30 Minuten) – alle Besucher sehen dasselbe.
 * Übergänge dauern rund 20 Sekunden. Zum Testen: ?wetter=klar|regen|nebel|gewitter
 */
export const KINDS = ['klar', 'regen', 'nebel', 'gewitter'];
const SLOT_MS = 30 * 60 * 1000;
const FADE_S = 20;

/*
 * Wie oft welches Wetter kommt (klar, Regen, Nebel, Gewitter) – je nach Jahreszeit:
 * im Sommer öfter Gewitter, im Herbst und Winter öfter Nebel, im Frühling öfter Regen.
 * Wenn Schnee fällt (Winter bis Spätwinter), regnet es nicht.
 */
const CHANCES = {
  normal: [0.62, 0.18, 0.13, 0.07],
  summer: [0.62, 0.12, 0.06, 0.2],
  spring: [0.56, 0.28, 0.1, 0.06],
  autumn: [0.52, 0.2, 0.24, 0.04],
  winter: [0.6, 0.1, 0.28, 0.02],
  snow: [0.66, 0, 0.34, 0], // wenn Schnee fällt: kein Regen und kein Gewitter, dafür öfter Nebel
};
const GROUP = {
  summer: 'summer', spring: 'spring', easter: 'spring', autumn: 'autumn', halloween: 'autumn',
  advent: 'snow', winter: 'snow', nikolaus: 'snow', xmas: 'snow', newyear: 'snow', latewinter: 'snow', valentine: 'winter', carnival: 'winter',
};
export const chancesFor = (season) => CHANCES[GROUP[season]] || CHANCES.normal;

/** Wetter zu einem Zeitpunkt (ms): meistens klar, manchmal Regen oder Nebel, selten Gewitter. */
export function weatherAt(ms, season = null) {
  const slot = Math.floor(ms / SLOT_MS);
  let r = mulberry32((slot * 2654435761) >>> 0)();
  const c = chancesFor(season);
  for (let i = 0; i < KINDS.length - 1; i++) {
    if (r < c[i]) return KINDS[i];
    r -= c[i];
  }
  return KINDS[KINDS.length - 1];
}

const TARGET = {
  klar: { rain: 0, fog: 0, storm: 0 },
  regen: { rain: 1, fog: 0.15, storm: 0 },
  nebel: { rain: 0, fog: 1, storm: 0 },
  gewitter: { rain: 1, fog: 0.2, storm: 1 },
};

export function buildWeather(scene, camera, renderer, { onFlash = () => {}, reduced = () => false, season = null } = {}) {
  const lv = { rain: 0, fog: 0, storm: 0, flash: 0 };
  let kind = 'klar';
  const center = new THREE.Vector3();
  const rainU = { value: 0 }, stormU = { value: 0 };

  /* ---------- Regen: feine Striche, die durchs Wasser fallen ---------- */
  const N = 1600, BOX = 64, TOP = 30;
  const rng = mulberry32(777);
  const pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos.set([(rng() - 0.5) * BOX, rng() * TOP, (rng() - 0.5) * BOX], i * 3);
    seed[i] = rng();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const rainMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: {
      uTime: shared.uTime, uCenter: { value: center }, uScale: { value: 400 }, uRain: rainU, uStorm: stormU,
      uDensity: { value: 1 },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed; uniform float uTime; uniform vec3 uCenter; uniform float uScale;
      uniform float uRain; uniform float uStorm; uniform float uDensity; varying float vA;
      void main() {
        vec3 p = position;
        float fall = 9.0 + aSeed * 5.0 + uStorm * 6.0;
        p.y = mod(p.y - uTime * fall, ${TOP.toFixed(1)}) - 1.0;
        p.x += p.y * uStorm * 0.25; // Sturm: schräg
        p.xz = uCenter.xz + mod(p.xz - uCenter.xz + ${(BOX / 2).toFixed(1)}, ${BOX.toFixed(1)}) - ${(BOX / 2).toFixed(1)};
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float on = step(aSeed, uRain * uDensity * (0.55 + uStorm * 0.45));
        gl_PointSize = on * (0.75 + aSeed * 0.4) * uScale / max(-mv.z, 0.01);
        float dz = -mv.z * 0.028;
        vA = on * exp(-dz * dz) * 0.5;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uStorm; varying float vA;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float x = abs(c.x + c.y * uStorm * 0.25);
        if (x > 0.035 || vA <= 0.0) discard;
        gl_FragColor = vec4(vec3(0.86, 0.95, 1.0), vA * (0.35 + 0.65 * (0.5 - c.y)));
      }`,
  });
  const rain = new THREE.Points(g, rainMat);
  rain.frustumCulled = false;
  rain.visible = false;
  scene.add(rain);

  /* ---------- Tropfen-Ringe im Sand ---------- */
  const RINGS = 70;
  const ringGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const ringPhase = new Float32Array(RINGS);
  for (let i = 0; i < RINGS; i++) ringPhase[i] = rng();
  ringGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(ringPhase, 1));
  const ringMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: shared.uTime, uRain: rainU },
    vertexShader: /* glsl */ `
      attribute float aPhase; uniform float uTime; varying vec2 vUv; varying float vF;
      void main() {
        vUv = uv;
        vF = fract(uTime * 0.9 + aPhase);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uRain; varying vec2 vUv; varying float vF;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float r = vF;
        float ring = smoothstep(0.09, 0.0, abs(d - r)) * (1.0 - vF) * uRain;
        if (ring < 0.01) discard;
        gl_FragColor = vec4(vec3(1.0), ring * 0.55);
      }`,
  });
  const rings = new THREE.InstancedMesh(ringGeo, ringMat, RINGS);
  rings.frustumCulled = false;
  rings.visible = false;
  rings.renderOrder = 2;
  scene.add(rings);
  const ringCycle = new Int32Array(RINGS).fill(-1);
  const m4 = new THREE.Matrix4();
  function placeRings(t) {
    for (let i = 0; i < RINGS; i++) {
      const cyc = Math.floor(t * 0.9 + ringPhase[i]);
      if (cyc === ringCycle[i]) continue;
      ringCycle[i] = cyc;
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * 22;
      const x = center.x + Math.cos(a) * d, z = center.z + Math.sin(a) * d;
      const s = 0.6 + Math.random() * 0.6;
      m4.makeScale(s, 1, s).setPosition(x, heightAt(x, z) + 0.04, z);
      rings.setMatrixAt(i, m4);
    }
    rings.instanceMatrix.needsUpdate = true;
  }

  /* ---------- Nebelschwaden knapp über dem Boden ---------- */
  const fogTex = radialTexture('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)', 128);
  const wisps = [];
  for (let i = 0; i < 16; i++) {
    const mat = new THREE.SpriteMaterial({ map: fogTex, transparent: true, depthWrite: false, opacity: 0, color: 0xe6f2f2 });
    const s = new THREE.Sprite(mat);
    s.scale.set(16 + rng() * 10, 5 + rng() * 3, 1);
    s.userData = { a: rng() * Math.PI * 2, r: 6 + rng() * 26, y: 1.2 + rng() * 3.2, sp: (0.01 + rng() * 0.02) * (rng() < 0.5 ? 1 : -1), k: 0.6 + rng() * 0.4 };
    s.visible = false;
    scene.add(s);
    wisps.push(s);
  }

  /* ---------- Blitz ---------- */
  let nextFlash = 8, flashT = -1;
  const FLASH = [[0, 0.9], [0.09, 0.25], [0.16, 1], [0.32, 0.4], [0.9, 0]]; // zweimal kurz hell, dann ausklingen
  function flashAt(t) {
    for (let i = 1; i < FLASH.length; i++) {
      const [t0, v0] = FLASH[i - 1], [t1, v1] = FLASH[i];
      if (t <= t1) return v0 + (v1 - v0) * ((t - t0) / (t1 - t0));
    }
    return 0;
  }

  const forced = new URLSearchParams(location.search).get('wetter');
  const api = {
    lv,
    get kind() { return kind; },
    enabled: true,
    density: 1,
    /** Blitz sofort auslösen (zum Ausprobieren). */
    flash() { flashT = 0; nextFlash = 7 + Math.random() * 11; onFlash(); },
    /** Wetter jetzt sofort (Tests) – ohne Übergang. */
    force(k) {
      kind = KINDS.includes(k) ? k : 'klar';
      Object.assign(lv, TARGET[kind]);
    },
    /** Welches Wetter gilt gerade (Uhrzeit, Testschalter, Einstellung)? */
    pick(ms) {
      if (!api.enabled) return 'klar';
      if (forced && KINDS.includes(forced)) return forced;
      return weatherAt(ms, season);
    },
    update(dt, t, focus, ms) {
      kind = api.pick(ms);
      const want = TARGET[kind];
      const k = Math.min(1, dt / FADE_S * 3);
      for (const key of ['rain', 'fog', 'storm']) {
        const d = want[key] - lv[key];
        lv[key] = Math.abs(d) < 0.002 ? want[key] : lv[key] + d * k;
      }
      center.copy(focus);
      rainU.value = lv.rain; stormU.value = lv.storm;
      rainMat.uniforms.uDensity.value = api.density;
      rainMat.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
      rain.visible = rings.visible = lv.rain > 0.01;
      if (rings.visible) placeRings(t);

      for (const s of wisps) {
        const u = s.userData;
        s.visible = lv.fog > 0.01;
        if (!s.visible) continue;
        u.a += u.sp * dt;
        s.position.set(Math.cos(u.a) * u.r, heightAt(Math.cos(u.a) * u.r, Math.sin(u.a) * u.r) + u.y, Math.sin(u.a) * u.r);
        s.material.opacity = lv.fog * 0.32 * u.k;
      }

      // Blitze nur bei Gewitter (und nicht bei „Bewegung reduzieren“)
      if (lv.storm > 0.6 && !reduced()) {
        nextFlash -= dt;
        if (nextFlash <= 0 && flashT < 0) { flashT = 0; nextFlash = 7 + Math.random() * 11; onFlash(); }
      }
      if (flashT >= 0) {
        flashT += dt;
        lv.flash = flashAt(flashT) * lv.storm;
        if (flashT > FLASH[FLASH.length - 1][0]) { flashT = -1; lv.flash = 0; }
      }
    },
  };
  if (forced && KINDS.includes(forced)) api.force(forced);
  return api;
}
