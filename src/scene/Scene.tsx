import { Suspense, use, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import wallpaper from '../assets/wallpaper.webp';
import { calm, GLIDE, region, rig } from '../rig';
import { SCREEN, SEAT, SPOTS, STOPS } from './stops';
import type { Stop } from './stops';
import { sleepingScreen, whiteboard } from './paint';

const MODEL = `${import.meta.env.BASE_URL}models/desk.glb`;
const FOV = 28;
const textures = { board: whiteboard(), screen: sleepingScreen(wallpaper) };

const mix = THREE.MathUtils.lerp;
const ease = (t: number) => t * t * (3 - 2 * t);
const view = () => ({ at: new THREE.Vector3(), from: new THREE.Vector3(), nums: [0, 0, 0, 0] });
const [shown, start, cur, end] = [view(), view(), view(), view()]; // the page's view, where a jump began, the camera, scratch
const nums = (s: Stop) => [s.fit[0], s.fit[1], s.chair, s.light];

function useDesk() {
  const gltf = useLoader(GLTFLoader, MODEL, (loader) => {
    loader.setMeshoptDecoder(MeshoptDecoder);
    // Decode images through <img>, which works under strict content policies.
    loader.register((parser) => {
      parser.textureLoader = new THREE.TextureLoader(parser.options.manager);
      return { name: 'img-textures' };
    });
  });
  return useMemo(() => {
    const desk = gltf.scene;
    const get = (n: string) => desk.getObjectByName(n)!;
    desk.traverse((o) => {
      if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true;
    });
    const board = get('whiteboard');
    if (!board.userData.hung) {
      board.position.z += 54; // hung on a far wall; bring it over the desk
      board.position.y -= 5;
      board.userData.hung = true;
      get('screen').visible = false;
      (get('computer_table') as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>).material.color.multiplyScalar(0.42);
    }
    return { desk, chair: get('chair'), chairZ: get('chair').position.z };
  }, [gltf]);
}

// Wire bin: an open cone with a see-through grid instead of 193k triangles.
function Bin({ onClick }: { onClick: (e: ThreeEvent<MouseEvent>) => void }) {
  const grid = useMemo(() => {
    const el = document.createElement('canvas');
    el.width = el.height = 32;
    const c = el.getContext('2d')!;
    c.fillStyle = '#000'; c.fillRect(0, 0, 32, 32);
    c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeRect(0, 0, 32, 32);
    const t = new THREE.CanvasTexture(el);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(56, 18);
    t.anisotropy = 8;
    return t;
  }, []);
  return (
    <group position={[-21.2, -3.4, 28.6]} onClick={onClick}>
      <mesh castShadow>
        <cylinderGeometry args={[4.5, 3.4, 10.6, 40, 1, true]} />
        <meshStandardMaterial color="#17171a" alphaMap={grid} transparent alphaTest={0.12} side={THREE.DoubleSide} />
      </mesh>
      <mesh position-y={5.3} rotation-x={Math.PI / 2}>
        <torusGeometry args={[4.5, 0.16, 8, 48]} />
        <meshStandardMaterial color="#17171a" />
      </mesh>
      <mesh position-y={-5.2}>
        <cylinderGeometry args={[3.4, 3.4, 0.3, 40]} />
        <meshStandardMaterial color="#17171a" />
      </mesh>
    </group>
  );
}

function Rig({ chair, chairZ, onReady }: { chair: THREE.Object3D; chairZ: number; onReady: () => void }) {
  const { camera, gl, scene, invalidate, size } = useThree();
  const now = useRef({ stop: rig.goal, seat: 0, yaw: 0, glide: 0, ready: false, arrived: false });
  const key = useRef<THREE.DirectionalLight>(null);
  const glow = useRef<THREE.PointLight>(null);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    rig.wake = invalidate;
    invalidate();
    return () => { rig.wake = () => {}; };
  }, [gl, scene, invalidate]);

  useFrame((_, dt) => {
    const n = now.current;
    const cam = camera as THREE.PerspectiveCamera;
    const k = calm() ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 6);
    if (rig.jump) {
      // Blend from what is on screen now straight to the new stop.
      rig.jump = false;
      n.stop = rig.goal;
      if (n.ready && !calm()) { start.at.copy(shown.at); start.from.copy(shown.from); start.nums = shown.nums; n.glide = 1; }
    }
    n.glide = Math.max(0, n.glide - Math.min(dt, 0.05) / GLIDE);
    n.stop += (rig.goal - n.stop) * k;
    n.seat += (rig.seat - n.seat) * k * 0.8;
    n.yaw += (rig.yaw - n.yaw) * k;
    const left = Math.max(Math.abs(rig.goal - n.stop), Math.abs(rig.seat - n.seat), Math.abs(rig.yaw - n.yaw), n.glide);
    if (left < 0.0006) { n.stop = rig.goal; n.seat = rig.seat; n.yaw = rig.yaw; }

    const i = Math.min(Math.floor(n.stop), STOPS.length - 2);
    const t = n.stop - i;
    const [a, b, s] = [STOPS[i], STOPS[i + 1], ease(Math.min(1, n.seat))];
    const g = ease(n.glide);
    shown.at.fromArray(a.at).lerp(end.at.fromArray(b.at), t).lerp(start.at, g);
    shown.from.fromArray(a.from).lerp(end.from.fromArray(b.from), t).lerp(start.from, g);
    const to = nums(b);
    shown.nums = nums(a).map((v, j) => mix(mix(v, to[j], t), start.nums[j], g));
    const seat = nums(SEAT);
    const [fitW, fitH, roll, light] = shown.nums.map((v, j) => mix(v, seat[j], s));
    cur.at.copy(shown.at).lerp(end.at.fromArray(SEAT.at), s);
    cur.from.copy(shown.from).lerp(end.from.fromArray(SEAT.from), s);
    cur.from.sub(cur.at).applyAxisAngle(THREE.Object3D.DEFAULT_UP, n.yaw * (1 - s)).add(cur.at);
    cam.position.copy(cur.from);
    cam.lookAt(cur.at);

    // Zoom until the subject fits its part of the window, then slide it there.
    const r = region(size.width, size.height);
    const box = { x: mix(r.x, 0, s), y: mix(r.y, 0, s), w: mix(r.w, size.width, s), h: mix(r.h, size.height, s) };
    const seen = 2 * cam.position.distanceTo(cur.at) * Math.tan((FOV * Math.PI) / 360);
    cam.zoom = (seen / size.height) * Math.min(box.w / fitW, box.h / fitH);
    cam.setViewOffset(size.width, size.height, size.width / 2 - box.x - box.w / 2, size.height / 2 - box.y - box.h / 2, size.width, size.height);
    cam.updateMatrixWorld();

    scene.environmentIntensity = 0.12 + 0.55 * light;
    if (key.current) key.current.intensity = 0.15 + 2.5 * light;
    if (glow.current) glow.current.intensity = 5200 * (1 - light);
    const z = chairZ + roll;
    if (Math.abs(chair.position.z - z) > 0.01) { chair.position.z = z; gl.shadowMap.needsUpdate = true; }

    for (const spot of SPOTS) {
      const el = document.getElementById(`spot-${spot.to}`);
      if (!el) continue;
      const p = end.at.fromArray(spot.p).project(cam);
      el.style.transform = `translate(${((p.x + 1) / 2) * size.width}px, ${((1 - p.y) / 2) * size.height}px)`;
    }

    if (!n.ready) { n.ready = true; requestAnimationFrame(onReady); }
    if (rig.seat && n.seat > 0.985) { if (!n.arrived) { n.arrived = true; rig.arrived(); } } else if (!rig.seat) n.arrived = false;
    if (left >= 0.0006) invalidate();
  });

  return (
    <>
      <directionalLight ref={key} position={[-60, 105, 70]} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.12} shadow-radius={5}>
        <orthographicCamera attach="shadow-camera" args={[-75, 75, 75, -75, 10, 260]} />
      </directionalLight>
      <pointLight ref={glow} color="#ffb08a" position={[1.6, 27, 10]} intensity={0} />
    </>
  );
}

interface Props { go: (id: string) => void; sit: (app?: string) => void; onReady: () => void }

function Desk({ go, sit, onReady }: Props) {
  const { desk, chair, chairZ } = useDesk();
  const board = use(textures.board);
  const screen = use(textures.screen);
  const pick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6) return; // that was a drag
    e.stopPropagation();
    let o: THREE.Object3D | null = e.object;
    const to: Record<string, () => void> = {
      monitor: () => sit(), whiteboard: () => go('build'), keyboard: () => go('skills'), mouse: () => go('skills'),
      mesh_organizer: () => go('experience'), bookstack: () => go('education'), chair: () => sit(),
    };
    while (o && !to[o.name]) o = o.parent;
    if (o) to[o.name]();
  };
  const [w, h] = [SCREEN.x[1] - SCREEN.x[0], SCREEN.y[1] - SCREEN.y[0]];
  return (
    <>
      <primitive object={desk} onClick={pick} />
      <mesh position={[SEAT.at[0], SEAT.at[1], SCREEN.z]} onClick={(e) => { if (e.delta <= 6) { e.stopPropagation(); sit(); } }}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      <mesh position={[0, 49.42, -24.12]} receiveShadow onClick={(e) => { if (e.delta <= 6) { e.stopPropagation(); go('build'); } }}>
        <planeGeometry args={[32.74, 20.07]} />
        <meshStandardMaterial map={board} roughness={0.55} />
      </mesh>
      <Bin onClick={(e) => { if (e.delta <= 6) { e.stopPropagation(); sit('trash'); } }} />
      <mesh rotation-x={-Math.PI / 2} position-y={-9.15} receiveShadow>
        <planeGeometry args={[500, 500]} />
        <shadowMaterial opacity={0.26} />
      </mesh>
      <Rig chair={chair} chairZ={chairZ} onReady={onReady} />
    </>
  );
}

export default function Scene(props: Props) {
  return (
    <Canvas
      frameloop="demand"
      shadows="soft"
      dpr={[1, 1.75]}
      camera={{ fov: FOV, near: 5, far: 600, position: STOPS[0].from }}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: 'pan-y' }}
    >
      <Suspense fallback={null}>
        <Desk {...props} />
      </Suspense>
    </Canvas>
  );
}
