'use client';

import { Component, Suspense, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, useFBX } from '@react-three/drei';
import gsap from 'gsap';

/* ============================================================
   CONFIG — everything you may want to tweak lives here
   ============================================================ */

// Put your file at: public/models/robot.fbx
const MODEL_URL = '/Models/robot.fbx';

// The rig is an upper body. We frame it as a "bust" and let the bottom of the
// canvas crop the hips. 0.2 = start the frame 20% up from the model's feet.
const BUST_START = 0.2;
const BASE_YAW = -0.28; // turn the robot slightly toward the headline (left)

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
};

/* ============================================================ */

const ROLE = {};
Object.entries(PARTS).forEach(([role, names]) =>
  names.forEach((n) => {
    ROLE[n] = role;
  })
);

/* ---------- glowing smiley eyes drawn on a canvas ---------- */
function makeFaceTexture() {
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
  eye(175, 150, 82, -0.08);
  eye(465, 150, 82, 0.08);

  g.shadowBlur = 14;
  g.strokeStyle = COLORS.face;
  g.lineWidth = 20;
  eye(175, 150, 82, -0.08);
  eye(465, 150, 82, 0.08);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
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
    if (headBone && visor) {
      const wb = new THREE.Box3().setFromObject(visor, true);
      const size = wb.getSize(new THREE.Vector3());
      const center = wb.getCenter(new THREE.Vector3());

      const width = (size.x * 0.74) / fs;
      const height = width * (240 / 640);
      face = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        new THREE.MeshBasicMaterial({
          map: makeFaceTexture(),
          transparent: true,
          depthWrite: false,
          toneMapped: false,
        })
      );
      face.renderOrder = 10;

      const worldPos = new THREE.Vector3(
        center.x,
        center.y - size.y * 0.03,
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

    // responsive fit: bust fills the canvas height, never wider than the canvas
    const S = Math.min(vp.height * 1.08, vp.width * 1.7);
    const k = intro.current.v;
    g.scale.setScalar(S * (0.92 + 0.08 * k));
    g.position.set(
      0,
      -vp.height / 2 - BUST_START * S + Math.sin(t * 1.1) * 0.01 * S - (1 - k) * 0.35 * S,
      0
    );
    g.rotation.y = BASE_YAW + (1 - k) * 0.8;
    g.visible = true;

    // head follows the pointer (smoothed)
    const px = THREE.MathUtils.clamp(state.pointer.x, -1, 1);
    const py = THREE.MathUtils.clamp(state.pointer.y, -1, 1);
    look.current.x = THREE.MathUtils.damp(look.current.x, px, 4, dt);
    look.current.y = THREE.MathUtils.damp(look.current.y, py, 4, dt);

    const yaw = look.current.x * 0.55 + Math.sin(t * 0.7) * 0.04;
    const pitch = -look.current.y * 0.3 + Math.sin(t * 0.9) * 0.02;

    const { qa, qb, qc, e } = tmp;
    r.head?.apply(qa.setFromEuler(e.set(pitch * 0.65, yaw * 0.65, 0)));
    r.neck?.apply(qb.setFromEuler(e.set(pitch * 0.35, yaw * 0.35, 0)));
    r.chest?.apply(
      qc.setFromEuler(e.set(Math.sin(t * 1.6) * 0.01, Math.sin(t * 0.8) * 0.02, 0))
    );

    // blink
    if (r.face) {
      const b = blink.current;
      if (t > b.next) {
        b.start = t;
        b.next = t + 2.6 + Math.random() * 3;
      }
      const bt = (t - b.start) / 0.16;
      const f = bt >= 0 && bt <= 1 ? 1 - Math.sin(bt * Math.PI) * 0.9 : 1;
      r.face.scale.y = r.faceS * f;
    }
  });

  return (
    <group ref={outer} visible={false}>
      <group scale={norm.s} position={[norm.x, norm.y, norm.z]}>
        <primitive object={fbx} />
      </group>
    </group>
  );
}

/* ---------- if the FBX is missing, fail quietly instead of crashing the page ---------- */
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err) {
    console.error(
      `[RobotScene] could not load "${MODEL_URL}". Is the file in public/models/robot.fbx?`,
      err
    );
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/* ---------- canvas ---------- */
export default function RobotScene({ eventSource, active = true, onReady }) {
  return (
    <SceneBoundary>
      <Canvas
        dpr={[1, 2]}
        frameloop={active ? 'always' : 'never'}
        camera={{ position: [0, 0, 8], fov: 30, near: 0.1, far: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        eventSource={eventSource}
        eventPrefix="client"
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[3, 4, 5]} intensity={2.1} color="#fff1e6" />
        <directionalLight position={[-4, 2, -3]} intensity={1.4} color="#ff9fb0" />

        {/* local studio lighting, no network request */}
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={2.4} color="#fff4ec" position={[-3, 3, 4]} scale={[6, 4, 1]} />
          <Lightformer form="rect" intensity={1.5} color="#ffb8c4" position={[4, 1, 2]} scale={[3, 6, 1]} />
          <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[0, 4, -4]} scale={4} />
        </Environment>

        <Suspense fallback={null}>
          <Robot onReady={onReady} />
        </Suspense>
      </Canvas>
    </SceneBoundary>
  );
}

useFBX.preload(MODEL_URL);