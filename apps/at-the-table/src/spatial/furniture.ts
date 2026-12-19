import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type Finish = THREE.Material;
type Profile = [radius: number, height: number][];

// Bake all of the joinery into a handful of static meshes. Keep the two
// furnishings separate so a ray hit can identify the correct lesson.
function workshop() {
  const pieces = new Map<Finish, THREE.BufferGeometry[]>();
  function place(geometry: THREE.BufferGeometry, material: Finish, x: number, y: number, z: number,
                 rx = 0, ry = 0, rz = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    if (g !== geometry) geometry.dispose();
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)));
    g.translate(x, y, z);
    if (!pieces.has(material)) pieces.set(material, []);
    pieces.get(material)!.push(g);
  }
  function box(m: Finish, w: number, h: number, d: number, x: number, y: number, z: number,
               rx = 0, ry = 0, rz = 0) {
    place(new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz);
  }
  function turn(m: Finish, profile: Profile, x: number, y: number, z: number, sides = 20) {
    const points = profile.map(([r, h]) => new THREE.Vector2(r, h));
    place(new THREE.LatheGeometry(points, sides), m, x, y, z);
  }
  function ring(m: Finish, radius: number, gauge: number, x: number, y: number, z: number) {
    place(new THREE.TorusGeometry(radius, gauge, 6, 40), m, x, y, z);
  }
  function finish(name: string, x: number, z: number) {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(x, .18, z);
    for (const [material, geometries] of pieces) {
      const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      geometries.forEach(g => g.dispose());
    }
    pieces.clear();
    return group;
  }
  return {place, box, turn, ring, finish};
}

// A low-contrast, tileable vein pattern keeps the stone quiet under warm light.
function marbleFinish() {
  const size = 256;
  const pixels = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const x = (i % size) * Math.PI * 2 / size;
    const y = Math.floor(i / size) * Math.PI * 2 / size;
    const wave = Math.sin(y * 2 + Math.sin(x * 3 + y) + .21 * Math.sin(x * 9 - y * 7));
    const vein = Math.abs(Math.sin(x + y + .4 * wave + .04 * Math.sin(17 * x + 5 * y)));
    const shade = Math.round(13 * Math.exp(-vein * 24) + 4 * wave + 5 * Math.sin(2 * x + y + wave));
    pixels.set([232 - shade, 222 - shade, 202 - shade, 255], i * 4);
  }
  const map = new THREE.DataTexture(pixels, size, size);
  map.colorSpace = THREE.SRGBColorSpace;
  map.generateMipmaps = true;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.needsUpdate = true;
  return new THREE.MeshStandardMaterial({map, roughness: .55});
}

export function addFurniture(scene: THREE.Scene): {ambo: THREE.Group; altar: THREE.Group} {
  const {place, box, turn, ring, finish} = workshop();
  const surface = (color: number, roughness = .75, metalness = 0) =>
    new THREE.MeshStandardMaterial({color, roughness, metalness});
  const oak = surface(0x693a22, .54);
  const walnut = surface(0x381c15);
  const carved = surface(0x965831, .52);
  const brass = surface(0xe7ad4d, .29, .58);
  const gilt = surface(0xffda83, .24, .38);
  const oxblood = surface(0x8b2331);
  const parchment = surface(0xffedc5);
  const stone = marbleFinish();
  const shadowStone = surface(0xb3a28a);
  const lapis = surface(0x192f47, .36);
  const linen = surface(0xfff9ee);
  const fire = new THREE.MeshBasicMaterial({color: 0xffdc89});

  // The carved oak reader's stand. The paired mouldings cast small reveals
  // even when the viewer is sitting level with the desk.
  box(oak, .72, .068, .60, 0, .034, 0);
  box(carved, .67, .038, .55, 0, .087, 0);
  box(walnut, .62, .055, .51, 0, .133, 0);
  box(oak, .55, .86, .44, 0, .59, 0);
  box(walnut, .42, .71, .024, 0, .586, .222);
  for (const sign of [-1, 1]) {
    const x = sign * .239;
    turn(carved, [[.045, 0], [.045, .05], [.035, .064], [.035, .083], [.024, .097],
      [.024, .715], [.035, .73], [.036, .755], [.048, .77], [.048, .81]], x, .16, .223, 12);
    for (const y of [.246, .895]) turn(brass, [[.035, 0], [.035, .012]], x, y, .223, 12);
    box(carved, .014, .695, .018, sign * .19, .581, .239);
    box(carved, .39, .019, .018, 0, .581 + sign * .35, .239);
    box(walnut, .014, .72, .34, sign * .276, .581, 0);
    box(oak, .018, .66, .285, sign * .281, .581, 0);
  }
  // A pointed arch, inset cross and a small quatrefoil.
  const arch = new THREE.Shape();
  arch.moveTo(-.16, .265);
  arch.lineTo(-.16, .66);
  arch.quadraticCurveTo(-.16, .79, 0, .88);
  arch.quadraticCurveTo(.16, .79, .16, .66);
  arch.lineTo(.16, .265);
  arch.closePath();
  place(new THREE.ExtrudeGeometry(arch, {depth: .009, bevelThickness: .005,
    bevelSize: .008, bevelSegments: 1, curveSegments: 8}), oak, 0, 0, .235);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * i / 2;
    ring(carved, .054, .009, .064 * Math.cos(a), .61 + .064 * Math.sin(a), .253);
  }
  box(brass, .034, .345, .022, 0, .552, .266);
  box(brass, .198, .034, .022, 0, .61, .266);
  box(carved, .65, .05, .533, 0, .984, 0);
  box(brass, .66, .009, .547, 0, 1.013, 0);
  box(oak, .70, .048, .566, 0, 1.04, 0);
  box(walnut, .56, .115, .34, 0, 1.109, -.052);

  // Revolve the desk, binding, gold-edged leaves and printing as a single plane.
  const slope = .32;
  function desk(m: Finish, w: number, h: number, d: number, x: number, up: number, along: number, tilt = 0) {
    box(m, w, h, d, x, 1.175 + up * Math.cos(slope) - along * Math.sin(slope),
      up * Math.sin(slope) + along * Math.cos(slope), slope, 0, tilt);
  }
  desk(oak, .79, .055, .585, 0, 0, 0);
  desk(carved, .79, .042, .037, 0, .042, .268);
  desk(brass, .76, .009, .006, 0, .04, .288);
  desk(oxblood, .603, .019, .402, 0, .041, .025);
  for (const sign of [-1, 1]) {
    desk(brass, .285, .04, .375, sign * .145, .071, .025, sign * .05);
    desk(parchment, .281, .012, .37, sign * .145, .095, .025, sign * .06);
    for (let i = 0; i < 12; i++) {
      const width = i % 4 === 3 ? .145 : .215;
      desk(i % 4 === 0 ? oxblood : walnut, width, .0015, .005,
        sign * .145, .102, -.11 + i * .024, sign * .06);
    }
  }
  desk(oxblood, .018, .005, .423, 0, .102, .082);
  box(oxblood, .019, .176, .005, 0, 1.096, .313);
  const ambo = finish('Ambo', -1.75, -3.9);
  ambo.rotation.y = .23;

  // Pale stone altar with recessed lapis and a gilt sunburst on the frontal.
  box(shadowStone, 2.07, .059, .89, 0, .0295, 0);
  box(stone, 2, .058, .836, 0, .088, 0);
  box(shadowStone, 1.86, .694, .67, 0, .462, 0);
  box(stone, 1.49, .64, .708, 0, .462, 0);
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const x = s * .841, z = t * .327;
      turn(stone, [[.112, 0], [.112, .043], [.089, .06], [.095, .077], [.069, .093],
        [.065, .57], [.078, .583], [.078, .595], [.109, .632], [.107, .692]], x, .117, z, 16);
      for (const y of [.19, .70]) turn(brass, [[.085, 0], [.085, .014]], x, y, z, 16);
    }
    box(brass, 1.394, .009, .008, 0, .465 + .286 * s, .355);
    box(brass, .009, .578, .008, .696 * s, .465, .355);
  }
  place(new THREE.CylinderGeometry(.225, .225, .022, 48), lapis, 0, .464, .364, Math.PI / 2);
  ring(brass, .223, .012, 0, .464, .378);
  ring(gilt, .202, .003, 0, .464, .378);
  for (let i = 0; i < 32; i++) {
    const a = i * Math.PI / 16;
    const len = i % 2 ? .038 : .064;
    box(brass, .006, len, .004, -.158 * Math.sin(a), .464 + .158 * Math.cos(a), .38, 0, 0, a);
  }
  box(gilt, .026, .251, .015, 0, .453, .387);
  box(gilt, .157, .026, .015, 0, .496, .387);
  box(stone, 2.034, .057, .872, 0, .827, 0);
  box(brass, 2.074, .014, .896, 0, .861, 0);
  box(stone, 2.21, .097, .993, 0, .9165, 0);
  box(linen, 2.235, .012, 1.02, 0, .971, 0);
  for (const s of [-1, 1]) {
    box(linen, .013, .49, 1.02, 1.112 * s, .73, 0);
    box(linen, 2.229, .096, .012, 0, .925, .506 * s);
    for (const h of [.502, .518]) box(brass, .003, .005, 1.015, 1.12 * s, h, 0);
    for (const h of [.889, .901]) box(brass, 2.229, .004, .003, 0, h, .513 * s);
    for (let i = -16; i <= 16; i++) {
      box(shadowStone, .01, .01, .003, i * .065, .921, .513 * s, 0, 0, Math.PI / 4);
    }
  }

  turn(brass, [[0, 0], [.076, 0], [.078, .008], [.071, .014], [.042, .021], [.017, .048],
    [.014, .085], [.028, .094], [.028, .106], [.015, .115], [.015, .132], [.045, .147],
    [.064, .172], [.075, .222], [.076, .24], [.071, .24], [.06, .181], [.04, .157], [0, .148]],
    .043, .978, -.047, 32);
  turn(gilt, [[.076, 0], [.077, .009]], .043, 1.209, -.047, 32);
  turn(gilt, [[0, 0], [.063, 0], [.106, .014], [.116, .025], [.106, .021], [.06, .009], [0, .009]],
    -.222, .978, .044, 32);

  function candle(x: number, base: number, z: number, height: number) {
    turn(brass, [[0, 0], [.095, 0], [.095, .013], [.065, .024], [.036, .052],
      [.024, .063], [.021, height - .059], [.049, height - .03], [.08, height - .019],
      [.08, height], [0, height]], x, base, z);
    const wick = base + height + .235;
    place(new THREE.CylinderGeometry(.037, .039, .235, 16), parchment, x, wick - .1175, z);
    turn(fire, [[0, 0], [.015, .015], [.012, .033], [0, .066]], x, wick, z, 10);
  }
  for (const side of [-1, 1]) {
    candle(side * .89, .978, -.17, .167);
    candle(side * .535, 0, -.975, 1.192);
  }

  // A freestanding cross with trefoil ends, standing behind the mensa.
  const back = -1.066;
  turn(brass, [[0, 0], [.26, 0], [.26, .034], [.201, .054], [.178, .088], [.095, .113],
    [.034, .202], [.027, 1.46], [.056, 1.49], [.055, 1.531], [.03, 1.551]], 0, 0, back, 24);
  box(brass, .084, 1.105, .05, 0, 2.072, back);
  box(brass, .749, .084, .05, 0, 2.264, back);
  box(gilt, .033, 1.096, .007, 0, 2.072, back + .027);
  box(gilt, .739, .033, .007, 0, 2.264, back + .028);
  ring(brass, .154, .012, 0, 2.264, back);
  for (const [x, y, a] of [[0, 2.612, 0], [-.36, 2.264, Math.PI / 2], [.36, 2.264, -Math.PI / 2]]) {
    for (const t of [a - Math.PI / 2, a, a + Math.PI / 2]) {
      place(new THREE.CylinderGeometry(.034, .034, .051, 12), brass,
        x - .045 * Math.sin(t), y + .045 * Math.cos(t), back, Math.PI / 2);
    }
  }
  const altar = finish('Altar', .65, -4.5);
  scene.add(ambo, altar);
  return {ambo, altar};
}
