import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/**
 * The canal model. A job (red crate) travels left to right through two gates.
 * `stop` is a number: 0 is the hero, 1 to 7 are the steps, 8 is the view of the seven docks.
 */

const C = {
  water: 0x0c5661, land: 0xdde8e6, wall: 0xb4c8c8, white: 0xf3f8f6, ink: 0x12303a,
  gate: 0xffc61a, job: 0xe5432d, wood: 0xc99a62, tree: 0x1f7a5c, slate: 0x4d7680,
};
const GATE_X = [-7, 19.4];
export const DOCK_X = [-3.6, -1, 1.6, 4.2, 6.8, 9.4, 12];
const DOCK_Z = -6.3;

type V3 = [number, number, number];
const VIEWS: { from: V3; to: V3 }[] = [
  { from: [-37, 12, 11], to: [-10.5, -1.6, -7] },
  { from: [-20, 7, 13], to: [-16.5, 0.6, -1.2] },
  { from: [-8, 7.5, 13], to: [-11.8, 0.6, -1.2] },
  { from: [-15.5, 5.2, 8.5], to: [-7.4, 0.5, 0] },
  { from: [-2, 11, 14], to: [3, 0.4, -3.2] },
  { from: [8.5, 6, 11], to: [15, 1, -0.3] },
  { from: [15.6, 5.6, 9.5], to: [19.2, 0.5, 0] },
  { from: [32, 8, 14], to: [24.8, 0.4, 0] },
  { from: [4.2, 13, 15.5], to: [4.2, 0.3, -5] },
];
const BOAT: [number, number][] = [[-23, 0.3], [-16.2, 0], [-11.6, 0], [-9.2, 0], [4.2, -2.5], [14.9, 0], [17.5, 0], [25, 0.5], [25, 0.5]];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export interface Harbour {
  setStop(stop: number): void;
  setDock(index: number): void;
  setApproved(gate: 1 | 2, open: boolean): void;
  setActive(active: boolean): void;
  dispose(): void;
}

export function createHarbour(canvas: HTMLCanvasElement, opts: { reduced: boolean; onDock: (i: number) => void }): Harbour {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.water);
  const fog = (scene.fog = new THREE.Fog(C.water, 40, 85));
  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 160);

  scene.add(new THREE.HemisphereLight(0xe8fbff, 0x2a6b70, 1.35));
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.35);
  sun.position.set(-14, 24, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 18, bottom: -18, near: 1, far: 70 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const mats = new Map<number, THREE.MeshStandardMaterial>();
  const mat = (color: number) => {
    let m = mats.get(color);
    if (!m) mats.set(color, (m = new THREE.MeshStandardMaterial({ color, roughness: 0.72 })));
    return m;
  };
  const add = (geo: THREE.BufferGeometry, color: number, at: V3, parent: THREE.Object3D = scene) => {
    const mesh = new THREE.Mesh(geo, mat(color));
    mesh.position.set(...at);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, color: number, at: V3, parent?: THREE.Object3D) =>
    add(new RoundedBoxGeometry(w, h, d, 2, Math.min(0.06, w / 4, h / 4, d / 4)), color, at, parent);
  const cyl = (r: number, h: number, color: number, at: V3, parent?: THREE.Object3D, top = r) =>
    add(new THREE.CylinderGeometry(top, r, h, 28), color, at, parent);

  // Water, with small facets that move.
  const time = { value: 0 };
  const waterMat = new THREE.MeshStandardMaterial({ color: C.water, roughness: 0.42, metalness: 0.05, flatShading: true });
  waterMat.onBeforeCompile = (s) => {
    s.uniforms.uTime = time;
    s.vertexShader = "uniform float uTime;\n" + s.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
       transformed.z += sin(position.x * 1.1 + uTime) * 0.035 + sin(position.y * 1.7 - uTime * 0.8 + position.x * 0.6) * 0.035;`,
    );
  };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(190, 130, 230, 150), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.receiveShadow = true;
  scene.add(water);

  // Two banks. The far one opens into the basin with the docks.
  const bank = (points: [number, number][]) => {
    const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, z)));
    const layer = (depth: number, y: number, color: number, grow: number) => {
      const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: grow, bevelThickness: 0.05, bevelSegments: 2 });
      geo.rotateX(Math.PI / 2);
      add(geo, color, [0, y, 0]);
    };
    layer(1.2, 0.42, C.wall, 0.06);
    layer(0.1, 0.55, C.land, 0.02);
  };
  bank([[-19.5, -1.7], [-20.5, -4], [-17, -7.5], [-9, -8.6], [-4, -11], [13, -11], [17, -8.2], [21, -6], [21.5, -1.7], [14.2, -1.7], [13.4, -4.9], [-5, -4.9], [-5.8, -1.7]]);
  bank([[-19.5, 1.7], [21.5, 1.7], [20.5, 4], [14, 5.2], [3, 4.4], [-8, 5.4], [-18, 4.4]]);

  // Trees, away from the water's edge.
  const spots: [number, number, number][] = [
    [-18.6, -4.2, 0.9], [-14.2, -6.4, 1.1], [-12.9, -7, 0.8], [-9.8, -7, 1], [-7, -7.6, 1.2], [-17.2, 3.4, 0.8], 
    [-4.6, 3.9, 0.9], [0.6, 3.5, 0.7], [8.4, 3.8, 1], [9.7, 3.6, 0.7], [15.6, -6.6, 1.1], [17, -6, 0.8], [19.6, -4.6, 0.9], [-3, -10, 1], [13.6, -9.4, 1],
  ];
  const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.62, 1), new THREE.MeshStandardMaterial({ color: C.tree, roughness: 0.9, flatShading: true }), spots.length);
  crown.castShadow = crown.receiveShadow = true;
  const m4 = new THREE.Matrix4();
  spots.forEach(([x, z, s], i) => {
    crown.setMatrixAt(i, m4.makeRotationY(i * 1.7).scale(new THREE.Vector3(s, s * 1.15, s)).setPosition(x, 0.75 + 0.75 * s, z));
    cyl(0.07, 0.8, C.wood, [x, 0.85, z]);
  });
  scene.add(crown);

  const house = (x: number, z: number, w: number, d: number, h: number, roof: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0.58, z);
    scene.add(g);
    box(w, h, d, C.white, [0, h / 2, 0], g);
    const tri = new THREE.Shape([new THREE.Vector2(-d / 2 - 0.12, 0), new THREE.Vector2(d / 2 + 0.12, 0), new THREE.Vector2(0, d * 0.42)]);
    const geo = new THREE.ExtrudeGeometry(tri, { depth: w + 0.24, bevelEnabled: false });
    geo.translate(0, 0, -(w + 0.24) / 2).rotateY(Math.PI / 2);
    add(geo, roof, [0, h, 0], g);
    const n = Math.max(2, Math.round(w / 0.62));
    for (let i = 0; i < n; i++) box(0.24, 0.4, 0.06, C.ink, [((i + 0.5) / n - 0.5) * w * 0.9, h * 0.52, d / 2], g);
    return g;
  };
  house(-16.4, -3.6, 2.6, 1.7, 1.25, C.slate); // intake
  const est = house(-11.7, -3.5, 2, 1.7, 1.7, C.slate); // estimate, with a scale beside it
  box(0.1, 1.3, 0.1, C.ink, [1.75, 0.65, 0.9], est);
  box(1, 0.08, 0.08, C.ink, [1.75, 1.28, 0.9], est).rotation.z = 0.12;
  box(0.34, 0.2, 0.34, C.job, [1.33, 1.02, 0.9], est);
  box(0.34, 0.2, 0.34, C.wood, [2.17, 1.14, 0.9], est);
  house(-2, 3, 1.6, 1.2, 0.9, C.slate);
  house(4.6, 3.2, 2.2, 1.2, 1, C.slate);

  // The start pier and the landing.
  const pier = (x: number, z: number, len: number) => {
    for (let i = 0; i < len / 0.36; i++) box(0.3, 0.1, 1.5, C.wood, [x + i * 0.36, 0.34, z]);
    for (const dx of [0, len - 0.3]) for (const dz of [-0.6, 0.6]) cyl(0.09, 1.5, C.ink, [x + dx, 0.1, z + dz]);
  };
  pier(-25.4, -1.7, 4.4);
  pier(23, -1.7, 4.6);
  house(25.4, -3.5, 2.4, 1.5, 1, C.slate).position.y = 0.3;
  box(4.8, 0.6, 2.4, C.land, [25.3, 0.05, -3.6]);

  // Gates. Yellow belongs to the founder.
  const gates = GATE_X.map((x) => {
    const leaves = [-1, 1].map((side) => {
      const hinge = new THREE.Group();
      hinge.position.set(x, 0, side * 1.68);
      box(0.2, 1.7, 1.72, C.gate, [0, 0.55, -side * 0.86], hinge);
      box(0.3, 0.12, 1.9, C.ink, [0, 1.46, -side * 0.7], hinge);
      for (const y of [0.35, 0.85]) box(0.28, 0.1, 1.6, C.ink, [0, y, -side * 0.86], hinge);
      scene.add(hinge);
      box(0.9, 1.5, 0.8, C.white, [x - 0.1, 1.2, side * 2.35]);
      box(1.1, 0.18, 1, C.gate, [x - 0.1, 2.04, side * 2.35]);
      box(0.5, 0.42, 0.06, C.ink, [x - 0.1, 1.45, side * 2.35 + 0.4]);
      return { hinge, side };
    });
    return { leaves, open: 0, approved: false };
  });

  // Seven docks, one sculpture for each specialist.
  const docks = DOCK_X.map((x, i) => {
    box(1.9, 0.16, 2.2, C.wood, [x, 0.4, -4.4]);
    for (const dx of [-0.8, 0.8]) cyl(0.08, 1.2, C.ink, [x + dx, 0.05, -3.5]);
    box(2.1, 0.22, 2.1, C.wall, [x, 0.68, DOCK_Z]);
    const g = new THREE.Group();
    g.position.set(x, 0.79, DOCK_Z);
    g.userData.dock = i;
    // An unseen box makes the whole dock easy to press.
    const area = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 4.4), mat(C.wood));
    area.position.set(0, 0.6, 0.9);
    area.visible = false;
    g.add(area);
    scene.add(g);
    return g;
  });
  const [auto, analyst, engineer, web, cloud, market, design] = docks;
  // automation: blocks joined by a loop
  box(0.55, 0.55, 0.55, C.ink, [-0.6, 0.28, 0.35], auto);
  box(0.55, 0.9, 0.55, C.white, [0.6, 0.45, 0.35], auto);
  box(0.55, 0.55, 0.55, C.slate, [0, 0.28, -0.55], auto);
  add(new THREE.TorusGeometry(0.6, 0.07, 12, 40, Math.PI), C.job, [0, 0.62, 0.35], auto);
  // analysis: bars
  [0.5, 0.95, 0.7, 1.55].forEach((h, k) => box(0.36, h, 0.6, k === 3 ? C.job : k % 2 ? C.white : C.slate, [-0.69 + k * 0.46, h / 2, 0], analyst));
  // engineering: tanks and a pipe
  cyl(0.42, 1.15, C.white, [-0.5, 0.58, -0.1], engineer);
  cyl(0.42, 0.75, C.slate, [0.5, 0.38, -0.1], engineer);
  cyl(0.44, 0.1, C.ink, [-0.5, 1.18, -0.1], engineer);
  cyl(0.44, 0.1, C.ink, [0.5, 0.78, -0.1], engineer);
  add(new THREE.TorusGeometry(0.5, 0.07, 12, 32, Math.PI), C.job, [0, 0.95, -0.1], engineer).rotation.z = -0.36;
  // web: stacked floors
  [0, 1, 2, 3].forEach((k) => box(1.5 - k * 0.26, 0.3, 1.2 - k * 0.2, [C.ink, C.slate, C.white, C.job][k], [0, 0.17 + k * 0.36, 0], web));
  // cloud: a rack
  for (const px of [-0.7, 0.7]) box(0.1, 1.55, 0.8, C.ink, [px, 0.78, 0], cloud);
  [0.25, 0.68, 1.11].forEach((y, k) => box(1.3, 0.32, 0.76, k === 1 ? C.job : k ? C.white : C.slate, [0, y, 0], cloud));
  // marketing: a horn on a mast
  cyl(0.1, 1.1, C.ink, [0, 0.55, 0], market);
  const horn = add(new THREE.CylinderGeometry(0.52, 0.14, 0.95, 28, 1, true), C.job, [0.12, 1.25, 0.18], market);
  (horn.material as THREE.Material) = new THREE.MeshStandardMaterial({ color: C.job, roughness: 0.7, side: THREE.DoubleSide });
  horn.rotation.set(1.15, 0, -0.5);
  cyl(0.5, 0.14, C.slate, [0, 0.07, 0], market);
  // design: an easel of panels
  box(1.5, 1.2, 0.1, C.white, [0, 0.85, -0.1], design).rotation.x = -0.16;
  box(0.6, 0.7, 0.12, C.job, [-0.32, 0.88, 0], design).rotation.x = -0.16;
  box(0.5, 0.3, 0.12, C.slate, [0.38, 1.08, -0.04], design).rotation.x = -0.16;
  box(0.5, 0.3, 0.12, C.ink, [0.38, 0.7, 0.03], design).rotation.x = -0.16;
  for (const px of [-0.6, 0.6]) box(0.09, 0.5, 0.5, C.ink, [px, 0.2, -0.05], design);

  // QA: an arch with a bar that scans whatever passes.
  for (const z of [-1.95, 1.95]) box(0.5, 3, 0.34, C.white, [14.9, 1.95, z]);
  box(0.6, 0.36, 4.5, C.ink, [14.9, 3.5, 0]);
  const scanner = box(0.14, 0.1, 3.6, C.job, [14.9, 2.4, 0]);

  // The boat and its crate.
  const boat = new THREE.Group();
  scene.add(boat);
  const hull = new THREE.Shape();
  hull.moveTo(-1.5, -0.5);
  hull.lineTo(0.75, -0.52);
  hull.quadraticCurveTo(1.35, -0.42, 1.75, 0);
  hull.quadraticCurveTo(1.35, 0.42, 0.75, 0.52);
  hull.lineTo(-1.5, 0.5);
  const hullGeo = new THREE.ExtrudeGeometry(hull, { depth: 0.42, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.05, bevelSegments: 2 });
  hullGeo.rotateX(Math.PI / 2);
  add(hullGeo, C.ink, [0, 0.42, 0], boat);
  box(2.1, 0.06, 0.84, C.wood, [-0.25, 0.49, 0], boat);
  box(0.62, 0.62, 0.66, C.white, [-1.08, 0.82, 0], boat);
  box(0.74, 0.1, 0.78, C.slate, [-1.08, 1.17, 0], boat);
  box(0.06, 0.24, 0.5, C.ink, [-0.77, 0.92, 0], boat);
  box(0.95, 0.72, 0.76, C.job, [0.2, 0.88, 0], boat);
  const seal = new THREE.Group();
  seal.position.set(0.2, 0.88, 0);
  boat.add(seal);
  box(0.2, 0.77, 0.81, C.gate, [0, 0, 0], seal);
  box(1, 0.2, 0.81, C.gate, [0, 0, 0], seal);

  let target = 0, stop = 0, dock = 0, active = true, frame = 0, last = 0, portrait = false, stale = true;
  const lift = DOCK_X.map(() => 0);
  const look = new THREE.Vector3(), from = new THREE.Vector3();
  const wantLook = new THREE.Vector3(), wantFrom = new THREE.Vector3();

  const pose = (s: number, snap: boolean) => {
    const i = Math.min(Math.floor(s), VIEWS.length - 2);
    const t = ease(clamp(s - i));
    const a = VIEWS[i], b = VIEWS[i + 1];
    wantFrom.set(mix(a.from[0], b.from[0], t), mix(a.from[1], b.from[1], t), mix(a.from[2], b.from[2], t));
    wantLook.set(mix(a.to[0], b.to[0], t), mix(a.to[1], b.to[1], t), mix(a.to[2], b.to[2], t));
    const near = clamp(s - 7.35, 0, 0.5) * 2; // at the docks, lean toward the chosen one
    const dx = (DOCK_X[dock] - 4.2) * near;
    wantLook.x += dx * 0.72;
    wantFrom.x += dx * 0.5;
    if (portrait) wantFrom.sub(wantLook).multiplyScalar(s < 1 ? mix(2.05, 1.45, s) : s > 7 ? mix(1.45, 1.1, s - 7) : 1.45).add(wantLook);
    const k = snap ? 1 : 0.14;
    look.lerp(wantLook, k);
    from.lerp(wantFrom, k);
    camera.position.copy(from);
    camera.lookAt(look);
  };

  const place = (s: number, now: number) => {
    const i = Math.min(Math.floor(s), BOAT.length - 2);
    const t = ease(clamp(s - i));
    const [ax, az] = BOAT[i], [bx, bz] = BOAT[i + 1];
    boat.position.set(mix(ax, bx, t), Math.sin(now * 1.1) * 0.025, mix(az, bz, t));
    boat.rotation.set(Math.sin(now * 0.9) * 0.018, -Math.atan2(bz - az, Math.max(4, bx - ax)) * Math.sin(Math.PI * clamp(s - i)), 0);
    seal.scale.setScalar(Math.max(0.001, ease(clamp((s - 5.8) * 3))));
  };

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    portrait = window.matchMedia("(max-width: 60rem)").matches; // same width as the CSS
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, portrait ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the subject clear of the text: right of it on wide screens, above it on phones.
    fog.near = portrait ? 70 : 40;
    fog.far = portrait ? 130 : 85;
    if (portrait) camera.setViewOffset(w, h, 0, h * 0.17, w, h);
    else camera.setViewOffset(w, h, -w * 0.15, 0, w, h);
    camera.updateProjectionMatrix();
    stale = true;
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  pose(0, true);

  const tick = (ms: number) => {
    frame = requestAnimationFrame(tick);
    if (!active) return;
    const now = ms / 1000, dt = Math.min(0.05, now - last);
    last = now;
    const still = opts.reduced;
    if (still && !stale) return;
    stale = false;
    const chase = still ? 1 : 1 - Math.exp(-dt * 7);
    stop += ((still ? Math.round(target) : target) - stop) * chase;
    if (!still) time.value = now;
    place(stop, still ? 0 : now);
    gates.forEach((gate, i) => {
      const at = i ? 6 : 3; // the step where this gate stands
      const want = Math.max(gate.approved && stop > at - 0.6 ? 1 : 0, clamp((stop - at - 0.08) * 6));
      gate.open += (want - gate.open) * (still ? 1 : 1 - Math.exp(-dt * 5));
      gate.leaves.forEach(({ hinge, side }) => (hinge.rotation.y = -side * mix(-0.2, Math.PI / 2, ease(gate.open))));
    });
    docks.forEach((d, i) => {
      const want = stop > 7.4 && i === dock ? 1 : 0;
      lift[i] += (want - lift[i]) * chase;
      d.scale.setScalar(1 + lift[i] * 0.34);
      d.rotation.y = still ? 0 : lift[i] * Math.sin(now * 0.7) * 0.35;
    });
    scanner.position.y = still ? 2 : 2.1 + Math.sin(now * 1.6) * 0.75;
    pose(stop, still);
    renderer.render(scene, camera);
  };
  frame = requestAnimationFrame(tick);

  // Docks can be picked in the model too. The list on the page does the same for keyboards.
  const ray = new THREE.Raycaster();
  const hit = (e: PointerEvent) => {
    if (stop < 7.5) return -1;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    let o: THREE.Object3D | null = ray.intersectObjects(docks, true)[0]?.object ?? null;
    while (o && o.userData.dock === undefined) o = o.parent;
    return o ? (o.userData.dock as number) : -1;
  };
  const onClick = (e: PointerEvent) => {
    const i = hit(e);
    if (i >= 0) opts.onDock(i);
  };
  const onMove = (e: PointerEvent) => (canvas.style.cursor = hit(e) >= 0 ? "pointer" : "");
  canvas.addEventListener("click", onClick as EventListener);
  canvas.addEventListener("pointermove", onMove);

  return {
    setStop(s) { target = clamp(s, 0, VIEWS.length - 1); stale = true; },
    setDock(i) { dock = i; stale = true; },
    setApproved(g, open) { gates[g - 1].approved = open; stale = true; },
    setActive(a) { active = a; stale = true; },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("click", onClick as EventListener);
      canvas.removeEventListener("pointermove", onMove);
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      });
      renderer.dispose();
    },
  };
}
