import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface PaletteColors {
  accent: string;
  secondary: string;
  text: string;
}

function parseRgbTriplet(raw: string, fallback: string): string {
  const parts = raw
    .trim()
    .split(/\s+/)
    .map((n) => Number(n));
  if (parts.length >= 3 && parts.every((n) => Number.isFinite(n))) {
    return `rgb(${parts[0]}, ${parts[1]}, ${parts[2]})`;
  }
  return fallback;
}

function readThemeColors(): PaletteColors {
  if (typeof window === 'undefined') {
    return {
      accent: 'rgb(91, 110, 92)',
      secondary: 'rgb(242, 237, 228)',
      text: 'rgb(44, 38, 35)',
    };
  }
  const styles = getComputedStyle(document.documentElement);
  return {
    accent: parseRgbTriplet(styles.getPropertyValue('--accent'), 'rgb(91, 110, 92)'),
    secondary: parseRgbTriplet(styles.getPropertyValue('--bg-secondary'), 'rgb(242, 237, 228)'),
    text: parseRgbTriplet(styles.getPropertyValue('--text-primary'), 'rgb(44, 38, 35)'),
  };
}

function detectSoftwareWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext
      ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
      : String(gl.getParameter(gl.RENDERER));
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
  } catch {
    return true;
  }
}

function hasWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const probeCanvas = document.createElement('canvas');
    return Boolean(probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function EnvironmentRig() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const renderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    const previousEnv = scene.environment;
    scene.environment = renderTarget.texture;

    return () => {
      scene.environment = previousEnv;
      renderTarget.dispose();
      roomEnv.dispose();
      pmremGenerator.dispose();
    };
  }, [gl, scene]);

  return null;
}

interface BotanicalSculptureProps {
  colors: PaletteColors;
  isSoftwareGl: boolean;
  reducedMotion: boolean;
  pointerTarget: React.MutableRefObject<{ x: number; y: number; hovered: boolean }>;
}

function BotanicalSculpture({
  colors,
  isSoftwareGl,
  reducedMotion,
  pointerTarget,
}: BotanicalSculptureProps) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const pearlRef = useRef<THREE.Mesh>(null);

  const geometries = useMemo(() => {
    // 1. Sculpted organic botanical leaf (extruded with soft chamfered bevel)
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, -0.58);
    leafShape.bezierCurveTo(0.42, -0.32, 0.44, 0.25, 0.03, 0.72);
    leafShape.bezierCurveTo(-0.38, 0.26, -0.36, -0.32, 0, -0.58);

    const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.035,
      bevelThickness: 0.035,
      curveSegments: 24,
    });
    leafGeo.center();

    // 2. Lathe serum dewdrop vessel (teardrop silhouette)
    const dropPoints: THREE.Vector2[] = [];
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = (t - 0.42) * 1.15;
      // Smooth droplet radius tapering gently toward top tip
      const r = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.37 * (1 - t * 0.22);
      dropPoints.push(new THREE.Vector2(Math.max(0.001, r), y));
    }
    const dropGeo = new THREE.LatheGeometry(dropPoints, 32);

    // 3. Inner serum pearl essence core
    const coreGeo = new THREE.SphereGeometry(0.16, 24, 24);

    // 4. Stepped ceramic/travertine pedestal disc
    const baseGeo = new THREE.CylinderGeometry(0.46, 0.52, 0.13, 36);

    // 5. Brushed brass collar ring
    const collarGeo = new THREE.CylinderGeometry(0.29, 0.34, 0.09, 32);

    // 6. Delicate orbital brass halo
    const haloGeo = new THREE.TorusGeometry(0.68, 0.022, 16, 64);

    // 7. Tiny orbiting botanical dew pearl
    const pearlGeo = new THREE.SphereGeometry(0.075, 20, 20);

    return {
      leafGeo,
      dropGeo,
      coreGeo,
      baseGeo,
      collarGeo,
      haloGeo,
      pearlGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((geo) => geo.dispose());
    };
  }, [geometries]);

  const materials = useMemo(() => {
    const accentColor = new THREE.Color(colors.accent);
    const secondaryColor = new THREE.Color(colors.secondary);

    const leafMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      roughness: 0.42,
      metalness: 0.08,
    });

    const dropMat = new THREE.MeshPhysicalMaterial({
      color: secondaryColor.clone().lerp(new THREE.Color('#ffffff'), 0.65),
      roughness: 0.08,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.86,
      thickness: 0.45,
      ior: 1.48,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: isSoftwareGl ? 0.62 : 1,
    });

    const coreMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#dfc08d'),
      emissive: accentColor.clone().multiplyScalar(0.18),
      roughness: 0.18,
      metalness: 0.68,
    });

    const baseMat = new THREE.MeshStandardMaterial({
      color: secondaryColor.clone().lerp(new THREE.Color('#d8cfc2'), 0.35),
      roughness: 0.78,
      metalness: 0.04,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c8a76e'),
      roughness: 0.24,
      metalness: 0.88,
    });

    const pearlMat = new THREE.MeshStandardMaterial({
      color: accentColor.clone().lerp(new THREE.Color('#f7f2ea'), 0.45),
      roughness: 0.15,
      metalness: 0.35,
    });

    return { leafMat, dropMat, coreMat, baseMat, brassMat, pearlMat };
  }, [colors.accent, colors.secondary, isSoftwareGl]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((mat) => mat.dispose());
    };
  }, [materials]);

  useFrame((state, delta) => {
    const group = rootGroupRef.current;
    if (!group) return;

    if (reducedMotion) {
      group.rotation.set(0.16, -0.36, 0.04);
      group.position.y = 0;
      return;
    }

    const t = state.clock.elapsedTime;
    const hoverBoost = pointerTarget.current.hovered ? 0.42 : 0.16;
    const targetRotY = t * 0.48 + pointerTarget.current.x * hoverBoost;
    const targetRotX = 0.14 + Math.sin(t * 0.9) * 0.06 - pointerTarget.current.y * hoverBoost;

    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, 4.5, delta);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, 4.5, delta);
    group.position.y = Math.sin(t * 1.4) * 0.045;

    if (haloRef.current) {
      haloRef.current.rotation.z = t * 0.35;
    }
    if (pearlRef.current) {
      const orbitAngle = t * 1.15;
      pearlRef.current.position.set(
        Math.cos(orbitAngle) * 0.68,
        Math.sin(orbitAngle) * 0.26 + 0.08,
        Math.sin(orbitAngle) * 0.68
      );
    }
  });

  return (
    <group ref={rootGroupRef} rotation={[0.16, -0.36, 0.04]} scale={0.95}>
      {/* Travertine pedestal */}
      <mesh geometry={geometries.baseGeo} material={materials.baseMat} position={[0, -0.62, 0]} />

      {/* Brushed brass collar */}
      <mesh geometry={geometries.collarGeo} material={materials.brassMat} position={[0, -0.51, 0]} />

      {/* Sculpted botanical leaf backing */}
      <mesh
        geometry={geometries.leafGeo}
        material={materials.leafMat}
        position={[-0.14, 0.06, -0.14]}
        rotation={[0.08, 0.28, 0.22]}
        scale={[0.92, 0.92, 0.92]}
      />

      {/* Translucent glass serum dewdrop */}
      <mesh
        geometry={geometries.dropGeo}
        material={materials.dropMat}
        position={[0.06, 0.04, 0.08]}
      />

      {/* Warm golden essence core inside vessel */}
      <mesh
        geometry={geometries.coreGeo}
        material={materials.coreMat}
        position={[0.06, -0.08, 0.08]}
      />

      {/* Tilted brushed brass orbital halo */}
      <mesh
        ref={haloRef}
        geometry={geometries.haloGeo}
        material={materials.brassMat}
        rotation={[1.18, 0.32, 0]}
      />

      {/* Floating botanical dew pearl */}
      <mesh
        ref={pearlRef}
        geometry={geometries.pearlGeo}
        material={materials.pearlMat}
        position={[0.68, 0.08, 0]}
      />
    </group>
  );
}

function StaticFallbackEmblem() {
  return (
    <svg
      viewBox="0 0 40 40"
      className="w-full h-full text-sage"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="14" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.25" />
      <path
        d="M20 7C14.8 13.5 13 18.6 13 22.8C13 26.8 16.1 30 20 30C23.9 30 27 26.8 27 22.8C27 18.6 25.2 13.5 20 7Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle cx="20" cy="22.5" r="2.8" fill="currentColor" />
    </svg>
  );
}

class CanvasErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function Header3DEmblem() {
  const [colors, setColors] = useState<PaletteColors>(() => readThemeColors());
  const [webglReady] = useState<boolean>(() => hasWebGLSupport());
  const [isSoftwareGl] = useState<boolean>(() => detectSoftwareWebGL());
  const [contextLost, setContextLost] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const pointerTarget = useRef({ x: 0, y: 0, hovered: false });

  useEffect(() => {
    const syncColors = () => setColors(readThemeColors());
    syncColors();

    const observer = new MutationObserver(syncColors);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'data-style'],
    });

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      observer.disconnect();
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerTarget.current.x = THREE.MathUtils.clamp(nx, -1, 1);
    pointerTarget.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    pointerTarget.current.hovered = true;
  };

  const handlePointerLeave = () => {
    pointerTarget.current.x = 0;
    pointerTarget.current.y = 0;
    pointerTarget.current.hovered = false;
  };

  if (!webglReady || contextLost) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <StaticFallbackEmblem />
      </div>
    );
  }

  return (
    <CanvasErrorBoundary fallback={<StaticFallbackEmblem />}>
      <div
        className="w-full h-full"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <Canvas
          dpr={isSoftwareGl ? 1 : [1, 2]}
          camera={{ position: [0, 0.12, 2.55], fov: 36, near: 0.1, far: 20 }}
          gl={{
            antialias: !isSoftwareGl,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const onLost = (event: Event) => {
              event.preventDefault();
              setContextLost(true);
            };
            const onRestored = () => {
              setContextLost(false);
            };
            canvas.addEventListener('webglcontextlost', onLost, false);
            canvas.addEventListener('webglcontextrestored', onRestored, false);
          }}
        >
          <EnvironmentRig />
          <hemisphereLight args={['#faf8f5', '#6e655f', 0.65]} />
          <directionalLight position={[2.8, 3.6, 2.8]} intensity={1.75} color="#fff5e8" />
          <directionalLight position={[-2.6, -1.2, 2.0]} intensity={0.85} color="#dce8f5" />
          <BotanicalSculpture
            colors={colors}
            isSoftwareGl={isSoftwareGl}
            reducedMotion={reducedMotion}
            pointerTarget={pointerTarget}
          />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}

export default Header3DEmblem;
