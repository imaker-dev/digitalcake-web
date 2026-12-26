'use client';

import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox, useFBX } from '@react-three/drei';
import gsap from 'gsap';
import { SITE_CONFIG } from '@/config/site';

// Silence known, harmless three.js warnings:
//  - "THREE.FBXLoader: Maya|... map is not supported": the model was exported from Maya with
//    material maps three.js can't read. The loader skips them and we assign our own materials anyway.
//  - "THREE.Clock is deprecated": comes from inside React Three Fiber (goes away when it is updated).
// Every other warning still prints normally.
if (typeof window !== 'undefined' && !window.__threeWarnMuted) {
  window.__threeWarnMuted = true;
  const warn = console.warn;
  console.warn = (...args) => {
    const m = typeof args[0] === 'string' ? args[0] : '';
    if (m.startsWith('THREE.FBXLoader:') || m.startsWith('THREE.Clock:')) return;
    warn(...args);
  };
}

/* ============================================================
   CONFIG — everything you may want to tweak lives here
   ============================================================ */

// Put your file at: public/Models/robot.fbx (the capital M matters on servers)
const MODEL_URL = '/Models/robot.fbx';

// Your logo mark, shown on the back of the laptop lid.
// If it can't be loaded, the lid is simply left clean.
const LOGO_URL = SITE_CONFIG.logo.mark;

// The rig is an upper body. We frame it as a "bust" and let the bottom of the
// canvas crop the hips. 0.26 = start the frame 26% up from the model's feet.
const BUST_START = 0.26; // desktop
// On phones and tablets the robot is framed higher in the canvas, which leaves some
// empty "desk" under the laptop for the social icons to sit in (smaller = more space).
const BUST_START_MOBILE = 0.14;

// How big the robot is. Higher = bigger, but the antenna starts to get cropped.
// The scene blends between the two values by canvas width (phones -> desktop).
const FIT = 1.2; // desktop
const FIT_TABLET = 1.1; // tablets
const FIT_MOBILE = 1.05; // phones

// Push the whole scene toward the right (fraction of the canvas width).
// Only used on wide canvases; on phones the robot is always centred.
const SHIFT_X = 0.06;

// Positive turns the robot toward the laptop (right), negative toward the headline (left).
const BASE_YAW = 0.12;

// How far the robot "sits down" behind the laptop (in robot heights).
// Raise it to hide more of the chest; lower it to show more of the body.
const SIT = 0.06;

// Leaning toward the laptop (radians, added on top of the mouse-follow motion).
// Positive pitch = forward / looking down. roll tilts the head sideways.
const LEAN = { chest: 0.08, neck: 0.1, head: 0.2, roll: -0.08 };

// The laptop. All units are "robot heights" (the robot is 1 unit tall,
// feet at y = 0, centred at x = 0, z = 0, facing +z toward the camera).
const LAPTOP = {
  x: -0.02, // sideways offset (0 = centred on the robot)
  y: 0.29, // height of the laptop base
  z: 0.2, // distance in front of the robot (raise it to move it toward the camera)
  w: 0.48, // width (must be wide enough to hide the arms)
  d: 0.3, // depth of the base
  h: 0.15, // lid height (raise it to cover more of the chest)
  open: 0.22, // how far the lid leans back (radians)
  yaw: 0.12, // angle of the laptop (positive turns its back toward the right)
};

// The glowing smile on the eyes. Tune these if the arcs don't sit in the middle of the eyes.
const FACE = {
  show: true, // set to false to remove the smile completely
  width: 1.0, // 1 = as wide as both eye panels together
  eyeX: 0.2, // where each eye sits across the face (0.2 = 20% from each side)
  y: 0, // move up (+) or down (-), as a fraction of the eye panel height
};

// Your FBX has no base-color texture (only normal / metal / rough / emissive),
// so colors are assigned per part here. Names are the FBX mesh names.
const PARTS = {
  // pink: ear rings, antenna, neck ring, shoulder caps, chest trims
  accent: [
    'polySurface33', 'pCube15', 'polySurface18',
    'polySurface104', 'polySurface95', 'polySurface78', 'polySurface77',
  ],
  // cream shell: head dome, face plate, torso, upper arms, forearms, hips
  shell: [
    'polySurface94', 'polySurface16', 'polySurface9', 'pCylinder5',
    'polySurface89', 'polySurface90', 'polySurface93', 'polySurface68',
    'polySurface62', 'polySurface63', 'polySurface65', 'polySurface66',
  ],
  // dark glass screen (the smile is drawn on top of it)
  visor: ['polySurface17'],
  // everything not listed above (joints, fingers, neck…) is "dark"
};

const COLORS = {
  shell: '#f6e8dc',
  accent: '#ee8e98',
  dark: '#1d1618',
  visor: '#0b0809',
  face: '#fff3ee', // glowing eyes
  faceGlow: '#ffb1b8',
  laptop: '#e6e2e2',
  keys: '#2a2224',
};

/* ============================================================ */

const ROLE = {};
Object.entries(PARTS).forEach(([role, names]) =>
  names.forEach((n) => {
    ROLE[n] = role;
  })
);

/* ---------- glowing smiley eyes drawn on a canvas ---------- */
function makeFaceTexture(eyeX = 0.2) {
  const xL = 640 * eyeX;
  const xR = 640 * (1 - eyeX);
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 240;
  const g = c.getContext('2d');
  g.lineCap = 'round';

  const eye = (x, y, r, rot) => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.beginPath();
    g.arc(0, 0, r, Math.PI * 1.1, Math.PI * 1.9);
    g.stroke();
    g.restore();
  };

  // soft glow pass, then crisp pass
  g.strokeStyle = COLORS.faceGlow;
  g.shadowColor = COLORS.faceGlow;
  g.shadowBlur = 40;
  g.lineWidth = 26;
  eye(xL, 172, 82, -0.08);
  eye(xR, 172, 82, 0.08);

  g.shadowBlur = 14;
  g.strokeStyle = COLORS.face;
  g.lineWidth = 20;
  eye(xL, 172, 82, -0.08);
  eye(xR, 172, 82, 0.08);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ---------- soft contact shadow under the laptop ---------- */
function makeShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(81,63,58,0.55)');
  grad.addColorStop(0.5, 'rgba(81,63,58,0.22)');
  grad.addColorStop(1, 'rgba(81,63,58,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/* ---------- load the logo into a sharp canvas texture (works for PNG and SVG) ---------- */
function loadLogo(url, done) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const iw = img.naturalWidth || img.width || 512;
    const ih = img.naturalHeight || img.height || 512;
    const k = 1024 / Math.max(iw, ih);
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(iw * k));
    c.height = Math.max(1, Math.round(ih * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    done({ tex, aspect: c.width / c.height });
  };
  img.onerror = () => done(null);
  img.src = url;
}

/* ---------- fine brushed-aluminium grain (used as a roughness map) ---------- */
function makeMetalGrain() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#8a8a8a';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const a = 0.04 + Math.random() * 0.08;
    g.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
    g.fillRect(0, Math.random() * 256, 256, Math.random() * 1.5 + 0.4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}

/* ---------- keyboard + trackpad, drawn on a transparent canvas (sits on the aluminium deck) ---------- */
function makeKeyboardTexture() {
  const W = 1024;
  const H = 640;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  const rr = (x, y, w, h, r) => {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  };

  // trackpad: toward the top of the texture = the edge nearest the robot (the user)
  rr(330, 36, 364, 214, 18);
  g.strokeStyle = 'rgba(90,78,78,0.45)';
  g.lineWidth = 3;
  g.stroke();

  // keys: toward the bottom of the texture = the hinge side
  const rows = [14, 14, 13, 13, 12];
  const keyH = 54;
  const gap = 9;
  const left = 36;
  const full = W - left * 2;
  rows.forEach((n, r) => {
    const keyW = (full - gap * (n - 1)) / n;
    const y = 290 + r * (keyH + gap);
    for (let i = 0; i < n; i++) {
      const x = left + i * (keyW + gap);
      rr(x, y, keyW, keyH, 9);
      g.fillStyle = '#171214';
      g.fill();
      rr(x + 2, y + 2, keyW - 4, keyH * 0.45, 7);
      g.fillStyle = 'rgba(255,255,255,0.05)';
      g.fill();
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* ---------- laptop + desk occluder + shadow (all built in code) ---------- */
function Laptop({ groupRef }) {
  const { x, y, z, w, d, h, open } = LAPTOP;
  const shadow = useMemo(makeShadowTexture, []);
  const grain = useMemo(makeMetalGrain, []);
  const keys = useMemo(makeKeyboardTexture, []);
  const [logo, setLogo] = useState(null); // { tex, aspect } or null

  useEffect(() => {
    if (!LOGO_URL) return undefined;
    let alive = true;
    let loaded = null;
    loadLogo(LOGO_URL, (res) => {
      if (!alive) {
        res?.tex.dispose();
        return;
      }
      loaded = res;
      setLogo(res);
    });
    return () => {
      alive = false;
      loaded?.tex.dispose();
    };
  }, []);

  useEffect(
    () => () => {
      shadow.dispose();
      grain.dispose();
      keys.dispose();
    },
    [shadow, grain, keys]
  );

  // everything below this height is hidden (the robot's legs under the "desk")
  const cut = y - 0.02;

  // real laptop logos are small and centred on the lid
  const aspect = logo?.aspect || 1;
  const logoH = Math.min(h * 0.6, (w * 0.3) / aspect);
  const logoW = logoH * aspect;

  // anodised aluminium: mostly metal, fine brushed grain, a hint of clear coat
  const alu = (
    <meshPhysicalMaterial
      color={COLORS.laptop}
      metalness={0.6}
      roughness={0.6}
      roughnessMap={grain}
      clearcoat={0.15}
      clearcoatRoughness={0.35}
      envMapIntensity={1.3}
    />
  );

  return (
    <group ref={groupRef}>
      {/* invisible block: writes depth only, so it hides the legs but shows the page behind */}
      <mesh position={[0, (cut - 2) / 2, 0]} renderOrder={-10}>
        <boxGeometry args={[4, cut + 2, 2]} />
        <meshBasicMaterial colorWrite={false} />
      </mesh>

      {/* soft shadow on the "desk" */}
      <mesh position={[x, y - 0.012, z + 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w * 1.9, d * 2.6]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} toneMapped={false} />
      </mesh>

      <group position={[x, y, z]}>
        {/* base (the part with the keyboard) */}
        <RoundedBox args={[w, 0.018, d]} radius={0.007} smoothness={4}>
          {alu}
        </RoundedBox>

        {/* keyboard + trackpad on the deck */}
        <mesh position={[0, 0.0096, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w * 0.9, d * 0.9]} />
          <meshStandardMaterial map={keys} transparent roughness={0.55} metalness={0} depthWrite={false} />
        </mesh>

        {/* hinge barrel */}
        <mesh position={[0, 0.011, d / 2 - 0.004]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.0075, 0.0075, w * 0.82, 20]} />
          <meshStandardMaterial color="#2d2729" metalness={0.8} roughness={0.35} />
        </mesh>

        {/* lid, hinged on the edge nearest the camera (screen faces the robot) */}
        <group position={[0, 0.012, d / 2]} rotation={[open, 0, 0]}>
          <RoundedBox args={[w, h, 0.011]} radius={0.0055} smoothness={4} position={[0, h / 2, 0]}>
            {alu}
          </RoundedBox>

          {/* your logo on the back of the lid */}
          {logo && (
            <mesh position={[0, h * 0.5, 0.0058]}>
              <planeGeometry args={[logoW, logoH]} />
              <meshBasicMaterial map={logo.tex} transparent toneMapped={false} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
}

/* ---------- bone driver: rotate a bone by a rotation given in model space ---------- */
function makeDriver(bone, fqInv) {
  if (!bone || !bone.parent) return null;
  const P = bone.parent.getWorldQuaternion(new THREE.Quaternion());
  const Prel = fqInv.clone().multiply(P);
  const PrelInv = Prel.clone().invert();
  const R = bone.quaternion.clone();
  const tmp = new THREE.Quaternion();
  return {
    apply: (qw) => {
      tmp.copy(PrelInv).multiply(qw).multiply(Prel).multiply(R);
      bone.quaternion.copy(tmp);
    },
    reset: () => bone.quaternion.copy(R),
  };
}

/* ---------- the robot ---------- */
function Robot({ onReady }) {
  const fbx = useFBX(MODEL_URL);
  const outer = useRef(null);
  const lap = useRef(null);
  const rig = useRef(null);
  const intro = useRef({ v: 0 });
  const look = useRef({ x: 0, y: 0 });
  const blink = useRef({ start: -10, next: 2.2 });
  const tmp = useMemo(
    () => ({
      qa: new THREE.Quaternion(),
      qb: new THREE.Quaternion(),
      qc: new THREE.Quaternion(),
      e: new THREE.Euler(0, 0, 0, 'YXZ'),
    }),
    []
  );

  const mats = useMemo(
    () => ({
      shell: new THREE.MeshPhysicalMaterial({
        color: COLORS.shell,
        roughness: 0.34,
        metalness: 0.05,
        clearcoat: 0.7,
        clearcoatRoughness: 0.28,
      }),
      accent: new THREE.MeshPhysicalMaterial({
        color: COLORS.accent,
        roughness: 0.3,
        metalness: 0.05,
        clearcoat: 0.8,
        clearcoatRoughness: 0.2,
      }),
      dark: new THREE.MeshStandardMaterial({
        color: COLORS.dark,
        roughness: 0.42,
        metalness: 0.65,
      }),
      visor: new THREE.MeshPhysicalMaterial({
        color: COLORS.visor,
        roughness: 0.1,
        metalness: 0.25,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      }),
    }),
    []
  );

  // normalise any unit scale / pivot: height → 1, centred on x/z, feet on y = 0
  const norm = useMemo(() => {
    fbx.updateWorldMatrix(true, true);
    const box = new THREE.Box3();
    fbx.traverse((o) => {
      if (o.isMesh) box.expandByObject(o, true);
    });
    const h = box.max.y - box.min.y || 1;
    const c = box.getCenter(new THREE.Vector3());
    return { s: 1 / h, x: -c.x / h, y: -box.min.y / h, z: -c.z / h };
  }, [fbx]);

  useLayoutEffect(() => {
    // 1) hide the Maya NURBS controller curves, recolor meshes
    fbx.traverse((o) => {
      if (o.isLine || o.isPoints) {
        o.visible = false;
        return;
      }
      if (o.isMesh) {
        o.material = mats[ROLE[o.name] || 'dark'];
        o.frustumCulled = false; // skinned meshes move outside their rest bounds
      }
    });

    fbx.updateWorldMatrix(true, true);
    const fq = fbx.getWorldQuaternion(new THREE.Quaternion());
    const fqInv = fq.clone().invert();
    const fs = fbx.getWorldScale(new THREE.Vector3()).x;

    const headBone = fbx.getObjectByName('Head_JNT');
    const drivers = {
      head: makeDriver(headBone, fqInv),
      neck: makeDriver(fbx.getObjectByName('Neck_JNT'), fqInv),
      chest: makeDriver(fbx.getObjectByName('Chest_JNT'), fqInv),
    };

    // 2) glowing face, parented to the head bone so it follows the head
    let face = null;
    let faceS = 1;
    const visor = fbx.getObjectByName('polySurface17');
    if (headBone && visor && FACE.show) {
      const wb = new THREE.Box3().setFromObject(visor, true);
      const size = wb.getSize(new THREE.Vector3());
      const center = wb.getCenter(new THREE.Vector3());

      const width = (size.x * FACE.width) / fs;
      const height = width * (240 / 640);
      face = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        new THREE.MeshBasicMaterial({
          map: makeFaceTexture(FACE.eyeX),
          transparent: true,
          depthWrite: false,
          depthTest: false, // always visible on top of the face, whatever the head pose
          toneMapped: false,
        })
      );
      face.renderOrder = 10;

      const worldPos = new THREE.Vector3(
        center.x,
        center.y + size.y * FACE.y,
        wb.max.z + size.x * 0.03
      );
      face.position.copy(headBone.worldToLocal(worldPos));

      const headQ = headBone.getWorldQuaternion(new THREE.Quaternion());
      face.quaternion.copy(headQ.invert().multiply(fq));

      const hs = headBone.getWorldScale(new THREE.Vector3()).x;
      faceS = fs / hs;
      face.scale.setScalar(faceS);
      headBone.add(face);
    }

    rig.current = { ...drivers, face, faceS };

    // 3) entrance
    const t = gsap.to(intro.current, {
      v: 1,
      duration: 1.8,
      delay: 0.15,
      ease: 'power3.out',
    });
    onReady?.();

    return () => {
      t.kill();
      Object.values(drivers).forEach((d) => d?.reset());
      if (face) {
        face.parent?.remove(face);
        face.geometry.dispose();
        face.material.map?.dispose();
        face.material.dispose();
      }
      rig.current = null;
    };
  }, [fbx, mats, onReady]);

  useFrame((state, dt) => {
    const r = rig.current;
    const g = outer.current;
    if (!r || !g) return;

    const t = state.clock.elapsedTime;
    const vp = state.viewport;

    // phone → tablet (by canvas width), then tablet → desktop layout (by window width)
    const tab = THREE.MathUtils.clamp((state.size.width - 480) / 160, 0, 1);
    const desk = THREE.MathUtils.clamp((window.innerWidth - 960) / 120, 0, 1);
    const fit = THREE.MathUtils.lerp(THREE.MathUtils.lerp(FIT_MOBILE, FIT_TABLET, tab), FIT, desk);
    const bust = THREE.MathUtils.lerp(BUST_START_MOBILE, BUST_START, desk);
    const shift = SHIFT_X * desk;

    // responsive fit: bust fills the canvas height, never wider than the canvas
    const S = Math.min(vp.height * fit, vp.width * 1.7);
    const k = intro.current.v;
    g.scale.setScalar(S * (0.92 + 0.08 * k));
    g.position.set(
      vp.width * shift,
      -vp.height / 2 - bust * S + Math.sin(t * 1.1) * 0.01 * S - (1 - k) * 0.35 * S,
      0
    );
    g.rotation.y = BASE_YAW + (1 - k) * 0.8;
    g.visible = true;

    // the laptop stays square to the camera while the robot turns
    if (lap.current) lap.current.rotation.y = -g.rotation.y + LAPTOP.yaw;

    // head follows the pointer (smoothed, with a small range so the face stays visible)
    const px = THREE.MathUtils.clamp(state.pointer.x, -1, 1);
    const py = THREE.MathUtils.clamp(state.pointer.y, -1, 1);
    look.current.x = THREE.MathUtils.damp(look.current.x, px, 4, dt);
    look.current.y = THREE.MathUtils.damp(look.current.y, py, 4, dt);

    const yaw = look.current.x * 0.3 + Math.sin(t * 0.7) * 0.03;
    const pitch = -look.current.y * 0.15 + Math.sin(t * 0.9) * 0.02;

    const { qa, qb, qc, e } = tmp;
    r.head?.apply(qa.setFromEuler(e.set(pitch * 0.65 + LEAN.head, yaw * 0.65, LEAN.roll)));
    r.neck?.apply(qb.setFromEuler(e.set(pitch * 0.35 + LEAN.neck, yaw * 0.35, 0)));
    r.chest?.apply(
      qc.setFromEuler(
        e.set(LEAN.chest + Math.sin(t * 1.6) * 0.01, Math.sin(t * 0.8) * 0.02, 0)
      )
    );

    // blink (never fully closes, so the smile stays readable)
    if (r.face) {
      const b = blink.current;
      if (t > b.next) {
        b.start = t;
        b.next = t + 2.6 + Math.random() * 3;
      }
      const bt = (t - b.start) / 0.16;
      const f = bt >= 0 && bt <= 1 ? 1 - Math.sin(bt * Math.PI) * 0.8 : 1;
      r.face.scale.y = r.faceS * f;
    }
  });

  return (
    <group ref={outer} visible={false}>
      {/* the robot sits down a little behind the laptop */}
      <group scale={norm.s} position={[norm.x, norm.y - SIT, norm.z]}>
        <primitive object={fbx} />
      </group>

      {/* laptop sits in front of the robot, in the same "robot height" units */}
      <Laptop groupRef={lap} />
    </group>
  );
}

/* ---------- can this browser create a WebGL context at all? ---------- */
function supportsWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    gl?.getExtension('WEBGL_lose_context')?.loseContext(); // free the test context straight away
    return !!gl;
  } catch {
    return false;
  }
}

/* ---------- if the scene can't start (no WebGL, missing FBX), fail quietly instead of crashing the page ---------- */
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err) {
    const noGL = /WebGL/i.test(String(err?.message));
    console.error(
      noGL
        ? '[RobotScene] WebGL is not available in this browser (graphics acceleration is off or blocked), so the 3D robot is skipped.'
        : `[RobotScene] could not load "${MODEL_URL}". Is the file in public/Models/robot.fbx?`,
      err
    );
    this.props.onFail?.(); // stop the page loader from spinning forever
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/* ---------- canvas ---------- */
export default function RobotScene({ eventSource, active = true, onReady, onFail }) {
  const webgl = useMemo(supportsWebGL, []);

  // no WebGL: skip the 3D scene and let the page finish loading
  useEffect(() => {
    if (!webgl) {
      console.warn('[RobotScene] WebGL is not available in this browser, so the 3D robot is skipped.');
      onFail?.();
      onReady?.();
    }
  }, [webgl, onReady, onFail]);

  if (!webgl) return null;

  return (
    <SceneBoundary
      onFail={() => {
        onFail?.();
        onReady?.();
      }}
    >
      <Canvas
        dpr={[1, 1.75]}
        frameloop={active ? 'always' : 'never'}
        camera={{ position: [0, 0, 8], fov: 30, near: 0.1, far: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'default' }}
        eventSource={eventSource}
        eventPrefix="client"
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[3, 4, 5]} intensity={2.1} color="#fff1e6" />
        <directionalLight position={[-4, 2, -3]} intensity={1.4} color="#ff9fb0" />

        {/* local studio lighting, no network request */}
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2.4} color="#fff4ec" position={[-3, 3, 4]} scale={[6, 4, 1]} />
          <Lightformer form="rect" intensity={1.5} color="#ffb8c4" position={[4, 1, 2]} scale={[3, 6, 1]} />
          <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[0, 4, -4]} scale={4} />
          {/* floor bounce: what the laptop lid reflects (it leans slightly, so it mirrors the floor) */}
          <Lightformer form="rect" intensity={1.4} color="#fff1e8" position={[0, -3.5, 5]} scale={[10, 5, 1]} />
        </Environment>

        <Suspense fallback={null}>
          <Robot onReady={onReady} />
        </Suspense>
      </Canvas>
    </SceneBoundary>
  );
}

useFBX.preload(MODEL_URL);