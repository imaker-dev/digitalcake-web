"use client";

import { Suspense, useMemo, useRef } from "react";
import { SRGBColorSpace } from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uProgress;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    vec3 col = texture2D(uMap, vUv).rgb;
    vec3 blur = texture2D(uMap, vUv, 3.0).rgb; // soft halo per building
    float hi = max(max(blur.r, blur.g), blur.b);
    float lo = min(min(blur.r, blur.g), blur.b);
    float sat = (hi - lo) / (hi + 0.0001);

    vec2 p = vUv * vec2(1.778, 1.0);
    float n = noise(p * 6.0) * 0.65 + noise(p * 17.0) * 0.35;
    float dist = length((vUv - vec2(0.5, 0.45)) * vec2(1.778, 1.0));
    float t = dist * 0.9 + n * 0.35 - sat * 0.5 + 0.2; // vivid + central first
    float reveal = smoothstep(t, t + 0.34, uProgress * 2.2 - 0.3);

    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 pale = mix(vec3(lum), vec3(1.0), 0.65);
    vec3 outColor = mix(pale, col, reveal);

    float edge = reveal * (1.0 - reveal) * 4.0;
    vec3 glow = 0.5 + 0.5 * cos(6.2831 * (n * 1.5 + vec3(0.0, 0.33, 0.67)));
    outColor = mix(outColor, outColor * 0.5 + glow * 0.6, edge * 0.45);

    gl_FragColor = vec4(outColor, 1.0);
    #include <colorspace_fragment>
  }
`;

function City({ src, progress }) {
  const map = useTexture(src, (t) => {
    t.colorSpace = SRGBColorSpace;
  });
  const uniforms = useMemo(() => ({ uMap: { value: map }, uProgress: { value: 0 } }), [map]);

  const material = useRef(null);

  useFrame(() => {
    if (material.current) material.current.uniforms.uProgress.value = progress.current.v;
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={VERT} fragmentShader={FRAG} />
    </mesh>
  );
}

export default function CityCanvas({ src, progress, bridge }) {
  return (
    <Canvas
      flat
      frameloop="demand"
      dpr={[1, 1.5]}
      resize={{ offsetSize: true }}
      onCreated={({ invalidate }) => (bridge.current = invalidate)}
    >
      <Suspense fallback={null}>
        <City src={src} progress={progress} />
      </Suspense>
    </Canvas>
  );
}