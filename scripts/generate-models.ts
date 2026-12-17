import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { NodeIO, type Document } from '@gltf-transform/core';
import { dedup, mergeDocuments, prune, unpartition } from '@gltf-transform/functions';
import {
  makeArduinoUnoPcbTexture,
  makeBreadboardTopTexture,
  makeDht22FrontTexture,
  makeEsp32PcbTexture,
  makeHcSr04PcbTexture,
  makeIcLabelTexture,
  makeL298nPcbTexture,
  makeLm2596PcbTexture,
  makeMultimeterFaceTexture,
  makeResistorTexture,
  makeSg90LabelTexture,
  makeTransducerMeshTexture,
} from './textures';

if (typeof globalThis.FileReader === 'undefined') {
  (globalThis as unknown as Record<string, unknown>).FileReader = class NodeFileReader {
    result: ArrayBuffer | null = null;
    onloadend: (() => void) | null = null;
    onerror: ((err: unknown) => void) | null = null;
    readAsArrayBuffer(blob: Blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          this.result = buf;
          this.onloadend?.();
        })
        .catch((err) => {
          this.onerror?.(err);
        });
    }
  };
}

const MODELS_DIR = path.join(process.cwd(), 'public', 'models');
const KICAD_DIR = path.join(process.cwd(), 'scripts', 'kicad-cache');
const io = new NodeIO();

const mat = {
  pcbTeal: new THREE.MeshStandardMaterial({ color: 0x006b76, roughness: 0.42, metalness: 0.08 }),
  pcbBlack: new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: 0.48, metalness: 0.06 }),
  pcbBlue: new THREE.MeshStandardMaterial({ color: 0x12479b, roughness: 0.42, metalness: 0.08 }),
  pcbRed: new THREE.MeshStandardMaterial({ color: 0xa61c1c, roughness: 0.42, metalness: 0.08 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd9a83e, roughness: 0.2, metalness: 0.94 }),
  silver: new THREE.MeshStandardMaterial({ color: 0xcbd2da, roughness: 0.24, metalness: 0.9 }),
  brushedAlum: new THREE.MeshStandardMaterial({ color: 0xb8c0c8, roughness: 0.34, metalness: 0.85 }),
  copper: new THREE.MeshStandardMaterial({ color: 0xc26e37, roughness: 0.26, metalness: 0.9 }),
  icCharcoal: new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.52, metalness: 0.05 }),
  plasticBlack: new THREE.MeshStandardMaterial({ color: 0x1f2228, roughness: 0.56, metalness: 0.04 }),
  plasticWhite: new THREE.MeshStandardMaterial({ color: 0xf1f3f6, roughness: 0.46, metalness: 0.02 }),
  plasticRed: new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.38, metalness: 0.05 }),
  plasticBlue: new THREE.MeshStandardMaterial({ color: 0x1d64d2, roughness: 0.36, metalness: 0.05 }),
  servoBlue: new THREE.MeshStandardMaterial({
    color: 0x1c64d4,
    roughness: 0.22,
    metalness: 0.05,
    transparent: true,
    opacity: 0.8,
  }),
  heatsinkBlack: new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: 0.36, metalness: 0.72 }),
  ceramicTan: new THREE.MeshStandardMaterial({ color: 0xd9be93, roughness: 0.36, metalness: 0.04 }),
  emeraldLed: new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x064e3b,
    roughness: 0.14,
    metalness: 0.05,
    transparent: true,
    opacity: 0.84,
  }),
  redLed: new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0x7f1d1d,
    roughness: 0.14,
    metalness: 0.05,
    transparent: true,
    opacity: 0.84,
  }),
  amberLed: new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0x78350f,
    roughness: 0.14,
    metalness: 0.05,
    transparent: true,
    opacity: 0.84,
  }),
  blueLed: new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x1e3a8a,
    roughness: 0.14,
    metalness: 0.05,
    transparent: true,
    opacity: 0.84,
  }),
  meterYellow: new THREE.MeshStandardMaterial({ color: 0xebb014, roughness: 0.54, metalness: 0.03 }),
  darkMesh: new THREE.MeshStandardMaterial({ color: 0x101216, roughness: 0.75, metalness: 0.25 }),
  ferrite: new THREE.MeshStandardMaterial({ color: 0x2b2e33, roughness: 0.65, metalness: 0.12 }),
};

function texturedMat(name: string, roughness = 0.45, metalness = 0.06): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness, metalness });
  m.name = name;
  return m;
}

function box(
  w: number,
  h: number,
  d: number,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  return m;
}

function plane(
  w: number,
  h: number,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rx = -Math.PI / 2,
  ry = 0,
  rz = 0
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  return m;
}

function cyl(
  rTop: number,
  rBot: number,
  h: number,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
  seg = 28
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  return m;
}

function roundedBox(
  w: number,
  h: number,
  d: number,
  radius: number,
  bevel: number,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0
): THREE.Mesh {
  const hw = w / 2 - radius;
  const hd = d / 2 - radius;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -d / 2);
  shape.lineTo(hw, -d / 2);
  shape.quadraticCurveTo(w / 2, -d / 2, w / 2, -hd);
  shape.lineTo(w / 2, hd);
  shape.quadraticCurveTo(w / 2, d / 2, hw, d / 2);
  shape.lineTo(-hw, d / 2);
  shape.quadraticCurveTo(-w / 2, d / 2, -w / 2, hd);
  shape.lineTo(-w / 2, -hd);
  shape.quadraticCurveTo(-w / 2, -d / 2, -hw, -d / 2);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: h - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 6,
  });
  geom.rotateX(Math.PI / 2);
  geom.center();
  const mesh = new THREE.Mesh(geom, material);
  mesh.position.set(x, y, z);
  return mesh;
}

interface KiCadPlacement {
  file: string;
  position: [number, number, number];
  rotationEuler?: [number, number, number]; // radians
  scale?: [number, number, number];
}

function eulerToQuat(rx: number, ry: number, rz: number): [number, number, number, number] {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
  return [q.x, q.y, q.z, q.w];
}

async function exportAndCompose(
  group: THREE.Group,
  textures: Record<string, Buffer>,
  kicadParts: KiCadPlacement[],
  outPath: string
): Promise<number> {
  const exporter = new GLTFExporter();
  const scene = new THREE.Scene();
  scene.add(group);

  const rawArrayBuf = await new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(
      scene,
      (res) => (res instanceof ArrayBuffer ? resolve(res) : reject(new Error('Expected ArrayBuffer'))),
      (err) => reject(err),
      { binary: true }
    );
  });

  const doc: Document = await io.readBinary(new Uint8Array(rawArrayBuf));

  // Attach sharp PNG PBR textures to named materials
  for (const [matName, pngBuffer] of Object.entries(textures)) {
    const tex = doc.createTexture(matName).setImage(new Uint8Array(pngBuffer)).setMimeType('image/png');
    for (const m of doc.getRoot().listMaterials()) {
      if (m.getName() === matName) {
        m.setBaseColorTexture(tex);
      }
    }
  }

  // Merge downloaded KiCad CAD subassemblies
  const mainScene = doc.getRoot().listScenes()[0];
  for (let idx = 0; idx < kicadParts.length; idx++) {
    const part = kicadParts[idx];
    const partPath = path.join(KICAD_DIR, part.file);
    const partDoc = await io.read(partPath);
    await mergeDocuments(doc, partDoc);
    const scenes = doc.getRoot().listScenes();
    const addedScene = scenes[scenes.length - 1];
    const wrapper = doc.createNode(`kicad_${idx}_${part.file}`);
    wrapper.setTranslation(part.position);
    if (part.rotationEuler) {
      wrapper.setRotation(eulerToQuat(...part.rotationEuler));
    }
    if (part.scale) {
      wrapper.setScale(part.scale);
    }
    for (const child of addedScene.listChildren()) {
      addedScene.removeChild(child);
      wrapper.addChild(child);
    }
    mainScene.addChild(wrapper);
    addedScene.dispose();
  }

  await doc.transform(unpartition(), dedup(), prune());
  const finalBinary = await io.writeBinary(doc);
  fs.writeFileSync(outPath, Buffer.from(finalBinary));
  return finalBinary.byteLength;
}

/* ==================== 12 HIGH-CRAFT MODEL BUILDERS ==================== */

async function generateArduinoUno() {
  const g = new THREE.Group();
  // Beveled Arduino Uno PCB: 68.6mm x 1.6mm x 53.3mm
  g.add(roundedBox(0.0686, 0.0016, 0.0533, 0.0015, 0.0002, mat.pcbTeal, 0, 0, 0));
  g.add(plane(0.0676, 0.0523, texturedMat('uno_pcb_top', 0.42, 0.08), 0, 0.00083, 0));

  // Detailed USB Type-B port with recessed dark tongue & gold pins
  g.add(box(0.016, 0.0108, 0.012, mat.silver, -0.029, 0.0062, -0.012));
  g.add(box(0.0025, 0.0076, 0.0086, mat.darkMesh, -0.0362, 0.0062, -0.012));
  g.add(box(0.003, 0.0024, 0.0052, mat.plasticWhite, -0.0355, 0.0062, -0.012));

  // Socketed ATmega328P DIP-28 with laser-etched IC label
  g.add(box(0.0365, 0.0034, 0.0086, mat.plasticBlack, 0.009, 0.0025, 0.008));
  g.add(box(0.0345, 0.0032, 0.0072, mat.icCharcoal, 0.009, 0.0047, 0.008));
  g.add(plane(0.033, 0.0066, texturedMat('uno_328p_top', 0.55, 0.05), 0.009, 0.00635, 0.008));
  for (let i = 0; i < 14; i++) {
    const px = -0.0075 + i * 0.00254;
    g.add(box(0.00075, 0.003, 0.001, mat.silver, px, 0.0028, 0.0125));
    g.add(box(0.00075, 0.003, 0.001, mat.silver, px, 0.0028, 0.0035));
  }

  // 16MHz HC-49S Crystal & Electrolytic Filter Capacitors
  g.add(roundedBox(0.0108, 0.0034, 0.0044, 0.0018, 0.0002, mat.silver, -0.009, 0.0025, -0.006));
  for (const cx of [-0.016, -0.009]) {
    g.add(cyl(0.0032, 0.0032, 0.0065, mat.silver, cx, 0.004, 0.005, 0, 0, 0, 22));
    g.add(cyl(0.0031, 0.0031, 0.0012, mat.plasticBlack, cx, 0.0014, 0.005, 0, 0, 0, 22));
  }
  // AMS1117 5V Voltage Regulator (SOT-223)
  g.add(box(0.0066, 0.0018, 0.0036, mat.icCharcoal, -0.016, 0.0017, 0.014));
  g.add(box(0.0036, 0.0012, 0.0028, mat.silver, -0.016, 0.0014, 0.0168));

  // Female Header Banks with recessed pin sockets
  g.add(box(0.0445, 0.0085, 0.0026, mat.plasticBlack, 0.006, 0.005, -0.0235));
  g.add(box(0.0355, 0.0085, 0.0026, mat.plasticBlack, 0.010, 0.005, 0.0235));
  for (let i = 0; i < 16; i++) {
    g.add(box(0.0011, 0.0004, 0.0011, mat.gold, -0.014 + i * 0.0026, 0.0093, -0.0235));
  }
  for (let i = 0; i < 13; i++) {
    g.add(box(0.0011, 0.0004, 0.0011, mat.gold, -0.006 + i * 0.0026, 0.0093, 0.0235));
  }

  // Status SMD LEDs (ON green, TX/RX/L amber)
  g.add(box(0.002, 0.0009, 0.0012, mat.emeraldLed, 0.022, 0.0012, -0.011));
  g.add(box(0.002, 0.0009, 0.0012, mat.amberLed, -0.005, 0.0012, -0.014));

  const [unoTex, mcuTex] = await Promise.all([
    makeArduinoUnoPcbTexture(),
    makeIcLabelTexture('ATMEGA328P-PU', 'AVR 16MHz · 32K'),
  ]);

  return exportAndCompose(
    g,
    { uno_pcb_top: unoTex, uno_328p_top: mcuTex },
    [
      { file: 'barrel-jack.glb', position: [-0.029, 0.0008, 0.016], rotationEuler: [0, -Math.PI / 2, 0] },
      { file: 'tqfp-32.glb', position: [-0.016, 0.0008, -0.012] },
      { file: 'tactile-push.glb', position: [-0.028, 0.0008, -0.021] },
      { file: 'pinheader-2x03.glb', position: [0.030, 0.0008, 0] },
    ],
    path.join(MODELS_DIR, 'arduino-uno-r3.glb')
  );
}

async function generateEsp32() {
  const g = new THREE.Group();
  // Matte black PCB: 54mm x 1.6mm x 28mm
  g.add(roundedBox(0.054, 0.0016, 0.028, 0.0012, 0.0002, mat.pcbBlack, 0, 0, 0));
  g.add(plane(0.053, 0.027, texturedMat('esp32_pcb_top', 0.45, 0.06), 0, 0.00083, 0));

  // CP2102 QFN & AMS1117 3.3V LDO
  g.add(box(0.005, 0.001, 0.005, mat.icCharcoal, -0.015, 0.0013, 0.002));
  g.add(box(0.006, 0.0016, 0.0035, mat.icCharcoal, -0.013, 0.0016, -0.006));
  // Power Red LED & GPIO2 Blue LED
  g.add(box(0.0018, 0.0008, 0.0012, mat.redLed, -0.020, 0.0012, -0.001));
  g.add(box(0.0018, 0.0008, 0.0012, mat.blueLed, -0.007, 0.0012, 0.005));

  const espTex = await makeEsp32PcbTexture();

  return exportAndCompose(
    g,
    { esp32_pcb_top: espTex },
    [
      // Real KiCad ESP32-WROOM-32 module (rotated so PCB antenna points +X)
      { file: 'esp32-wroom-32.glb', position: [0.012, 0.0008, 0], rotationEuler: [0, Math.PI / 2, 0] },
      // Real KiCad USB Micro-B port
      { file: 'usb-micro-b.glb', position: [-0.025, 0.0008, 0], rotationEuler: [0, -Math.PI / 2, 0] },
      // Real KiCad EN & BOOT tactile pushbuttons
      { file: 'tactile-push.glb', position: [-0.021, 0.0008, -0.007], scale: [0.65, 0.65, 0.65] },
      { file: 'tactile-push.glb', position: [-0.021, 0.0008, 0.007], scale: [0.65, 0.65, 0.65] },
      // Real KiCad 1x15 Pin Headers (bottom facing down)
      { file: 'pinheader-1x15.glb', position: [-0.002, -0.0008, -0.0124], rotationEuler: [Math.PI, Math.PI / 2, 0] },
      { file: 'pinheader-1x15.glb', position: [-0.002, -0.0008, 0.0124], rotationEuler: [Math.PI, Math.PI / 2, 0] },
    ],
    path.join(MODELS_DIR, 'esp32-devkit-v1.glb')
  );
}

async function generateHcSr04() {
  const g = new THREE.Group();
  // Upright Blue PCB: 45mm x 20mm x 1.6mm
  g.add(roundedBox(0.045, 0.020, 0.0016, 0.001, 0.0002, mat.pcbBlue, 0, 0, 0));
  g.add(plane(0.044, 0.019, texturedMat('hcsr04_pcb', 0.42, 0.08), 0, 0, 0.00083, 0, 0, 0));

  // Twin Brushed Aluminum Ultrasonic Transducers with Acoustic Honeycomb Mesh Face
  const meshMat = texturedMat('hcsr04_mesh', 0.38, 0.72);
  for (const tx of [-0.013, 0.013]) {
    g.add(cyl(0.008, 0.008, 0.012, mat.brushedAlum, tx, 0, 0.0068, Math.PI / 2, 0, 0, 32));
    // Inner chamfered acoustic cone + honeycomb screen disc
    g.add(cyl(0.0066, 0.003, 0.003, mat.silver, tx, 0, 0.0115, Math.PI / 2, 0, 0, 24));
    g.add(
      new THREE.Mesh(new THREE.CircleGeometry(0.0073, 32), meshMat).translateX(tx).translateZ(0.0129)
    );
  }

  // 4.000 MHz Crystal + 3 Backside SOIC ICs
  g.add(roundedBox(0.010, 0.0038, 0.0032, 0.0014, 0.0002, mat.silver, 0, 0.0068, 0.0024));
  for (const ix of [-0.012, 0, 0.012]) {
    g.add(box(0.0082, 0.0044, 0.0018, mat.icCharcoal, ix, 0.001, -0.0017));
  }

  const [pcbTex, meshTex] = await Promise.all([makeHcSr04PcbTexture(), makeTransducerMeshTexture()]);

  return exportAndCompose(
    g,
    { hcsr04_pcb: pcbTex, hcsr04_mesh: meshTex },
    [
      {
        file: 'pinheader-1x04-ra.glb',
        position: [0, -0.009, 0.0008],
        rotationEuler: [Math.PI / 2, Math.PI / 2, 0],
      },
    ],
    path.join(MODELS_DIR, 'hc-sr04-ultrasonic.glb')
  );
}

async function generateDht22() {
  const g = new THREE.Group();
  // Mounting tab with brass eyelet
  g.add(roundedBox(0.0151, 0.006, 0.0024, 0.002, 0.0002, mat.plasticWhite, 0, 0.0135, -0.0022));
  g.add(cyl(0.002, 0.002, 0.0026, mat.silver, 0, 0.0135, -0.0022, Math.PI / 2, 0, 0, 20));
  g.add(cyl(0.0014, 0.0014, 0.0028, mat.darkMesh, 0, 0.0135, -0.0022, Math.PI / 2, 0, 0, 20));

  // Beveled White ABS Body + Faceplate
  g.add(roundedBox(0.0151, 0.0205, 0.0077, 0.001, 0.0003, mat.plasticWhite, 0, 0.001, 0));
  g.add(plane(0.014, 0.019, texturedMat('dht_front', 0.48, 0.02), 0, 0.001, 0.00388, 0, 0, 0));

  // Recessed Ventilation Louver Grille revealing internal PCB
  g.add(box(0.0112, 0.0125, 0.0012, mat.pcbTeal, 0, 0.0018, 0.0034));
  for (let row = 0; row < 4; row++) {
    g.add(box(0.0118, 0.0009, 0.0014, mat.plasticWhite, 0, -0.0025 + row * 0.0028, 0.0039));
  }
  for (let col = 0; col < 3; col++) {
    g.add(box(0.0009, 0.0128, 0.0014, mat.plasticWhite, -0.003 + col * 0.003, 0.0018, 0.0039));
  }

  // 4 Tinned Leads
  for (let i = 0; i < 4; i++) {
    g.add(box(0.00065, 0.012, 0.00045, mat.silver, -0.00381 + i * 0.00254, -0.015, 0));
  }

  const dhtTex = await makeDht22FrontTexture();
  return exportAndCompose(g, { dht_front: dhtTex }, [], path.join(MODELS_DIR, 'dht22-temp-humidity.glb'));
}

async function generateNe555() {
  const g = new THREE.Group();
  // Laser-etched top marking plate sitting flush on KiCad DIP-8 body
  g.add(plane(0.0082, 0.0052, texturedMat('ne555_top', 0.52, 0.06), 0, 0.00698, 0));
  const icTex = await makeIcLabelTexture('NE555P', 'TI · 46K8');

  return exportAndCompose(
    g,
    { ne555_top: icTex },
    [{ file: 'dip-8.glb', position: [0, 0, 0], rotationEuler: [0, Math.PI / 2, 0] }],
    path.join(MODELS_DIR, 'ne555-timer-ic.glb')
  );
}

async function generateResistor1k() {
  const g = new THREE.Group();
  const resMat = texturedMat('res_body', 0.3, 0.04);

  // Smooth LatheGeometry peanut profile for authentic axial ceramic resistor
  const profile: THREE.Vector2[] = [];
  const halfLen = 0.0042;
  for (let i = 0; i <= 28; i++) {
    const t = i / 28; // 0..1
    const y = (t - 0.5) * 2 * halfLen;
    // Bulge at both ends, slender waist in middle
    const endCap = Math.sin(Math.min(1, t * 7) * (Math.PI / 2)) * Math.sin(Math.min(1, (1 - t) * 7) * (Math.PI / 2));
    const waist = 1 - 0.14 * Math.exp(-Math.pow((t - 0.5) * 3.4, 2));
    const r = 0.00148 * endCap * waist;
    profile.push(new THREE.Vector2(Math.max(0.00028, r), y));
  }
  const latheGeom = new THREE.LatheGeometry(profile, 32);
  latheGeom.rotateZ(Math.PI / 2);

  const makeSingle = (zOff: number, yaw: number) => {
    const r = new THREE.Group();
    const body = new THREE.Mesh(latheGeom, resMat);
    body.position.set(0, 0.005, 0);
    r.add(body);

    // Smooth bent tinned copper axial lead using CatmullRomCurve3 + TubeGeometry
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.0076, -0.002, 0),
      new THREE.Vector3(-0.0076, 0.004, 0),
      new THREE.Vector3(-0.0068, 0.005, 0),
      new THREE.Vector3(0.0068, 0.005, 0),
      new THREE.Vector3(0.0076, 0.004, 0),
      new THREE.Vector3(0.0076, -0.002, 0),
    ]);
    r.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.00028, 10, false), mat.silver));
    r.position.z = zOff;
    r.rotation.y = yaw;
    return r;
  };

  g.add(makeSingle(-0.0036, 0));
  g.add(makeSingle(0.0036, 0.07));

  const resTex = await makeResistorTexture();
  return exportAndCompose(g, { res_body: resTex }, [], path.join(MODELS_DIR, 'resistor-1k-pack.glb'));
}

async function generateLm2596() {
  const g = new THREE.Group();
  g.add(roundedBox(0.043, 0.0016, 0.021, 0.001, 0.0002, mat.pcbBlue, 0, 0, 0));
  g.add(plane(0.042, 0.020, texturedMat('lm2596_pcb', 0.42, 0.08), 0, 0.00083, 0));

  // Realistic Wound Toroidal Power Inductor (Ferrite Core + Helical Copper Wire)
  const cx = 0.008;
  const cy = 0.0052;
  const cz = -0.003;
  const core = new THREE.Mesh(new THREE.TorusGeometry(0.0052, 0.0022, 16, 32), mat.ferrite);
  core.position.set(cx, cy, cz);
  core.rotation.x = Math.PI / 2;
  g.add(core);

  const wirePts: THREE.Vector3[] = [];
  const turns = 18;
  const steps = turns * 10;
  for (let i = 0; i <= steps; i++) {
    const u = (i / steps) * Math.PI * 2;
    const v = (i / steps) * turns * Math.PI * 2;
    const R = 0.0052;
    const r = 0.0025;
    const px = cx + (R + r * Math.cos(v)) * Math.cos(u);
    const pz = cz + (R + r * Math.cos(v)) * Math.sin(u);
    const py = cy + r * Math.sin(v);
    wirePts.push(new THREE.Vector3(px, py, pz));
  }
  const coilCurve = new THREE.CatmullRomCurve3(wirePts, true);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(coilCurve, 220, 0.00032, 6, true), mat.copper));

  // LM2596S TO-263 Switching IC
  g.add(box(0.0092, 0.0042, 0.009, mat.icCharcoal, -0.004, 0.0029, 0.002));
  g.add(plane(0.0086, 0.0082, texturedMat('lm2596_ic', 0.55, 0.05), -0.004, 0.00505, 0.002));
  g.add(box(0.0102, 0.0012, 0.0038, mat.silver, -0.004, 0.0014, 0.007));

  // Input & Output Electrolytic Capacitors (220uF)
  for (const capX of [-0.014, 0.016]) {
    g.add(cyl(0.004, 0.004, 0.010, mat.icCharcoal, capX, 0.0058, 0.004, 0, 0, 0, 24));
    g.add(cyl(0.0036, 0.0036, 0.0006, mat.silver, capX, 0.0109, 0.004, 0, 0, 0, 24));
  }

  // Blue Multi-turn Precision Trimpot + Slotted Brass Screw
  g.add(box(0.0095, 0.0095, 0.0045, mat.plasticBlue, -0.006, 0.0055, -0.007));
  g.add(cyl(0.0013, 0.0013, 0.0012, mat.gold, -0.0095, 0.0105, -0.007, 0, 0, 0, 16));

  // SS34 Schottky Diode + Gold Input/Output Solder Pads
  g.add(box(0.0052, 0.0022, 0.003, mat.icCharcoal, 0.004, 0.0019, 0.007));
  for (const px of [-0.0195, 0.0195]) {
    for (const pz of [-0.0065, 0.0065]) {
      g.add(cyl(0.0018, 0.0018, 0.0019, mat.gold, px, 0, pz, 0, 0, 0, 16));
    }
  }

  const [pcbTex, icTex] = await Promise.all([
    makeLm2596PcbTexture(),
    makeIcLabelTexture('LM2596S', 'ADJ · 150kHz'),
  ]);
  return exportAndCompose(g, { lm2596_pcb: pcbTex, lm2596_ic: icTex }, [], path.join(MODELS_DIR, 'lm2596-buck-converter.glb'));
}

async function generateL298n() {
  const g = new THREE.Group();
  g.add(roundedBox(0.043, 0.0016, 0.043, 0.0012, 0.0002, mat.pcbRed, 0, 0, 0));
  g.add(plane(0.042, 0.042, texturedMat('l298n_pcb', 0.42, 0.08), 0, 0.00083, 0));

  // L298N Multiwatt-15 Vertical IC + 15 Staggered Pins
  g.add(box(0.019, 0.014, 0.0045, mat.icCharcoal, 0, 0.009, -0.0045));
  for (let i = 0; i < 15; i++) {
    g.add(box(0.0006, 0.0042, 0.0005, mat.silver, -0.0085 + i * 0.0012, 0.0022, -0.0045));
  }

  // Three Blue Screw Terminal Blocks with wire entry ports & silver screws
  const addTerminal = (x: number, z: number, ry: number, poles: number) => {
    const t = new THREE.Group();
    t.add(box(poles * 0.005, 0.010, 0.0075, mat.plasticBlue, 0, 0.0058, 0));
    for (let p = 0; p < poles; p++) {
      const px = -((poles - 1) * 0.005) / 2 + p * 0.005;
      t.add(cyl(0.0016, 0.0016, 0.0012, mat.silver, px, 0.011, 0, 0, 0, 0, 16));
      t.add(box(0.0028, 0.0028, 0.0015, mat.darkMesh, px, 0.004, 0.0036));
    }
    t.position.set(x, 0, z);
    t.rotation.y = ry;
    g.add(t);
  };
  addTerminal(-0.017, 0.004, Math.PI / 2, 2);
  addTerminal(0.017, 0.004, Math.PI / 2, 2);
  addTerminal(-0.007, 0.017, 0, 3);

  // Filter Cap, 78M05 Regulator, 8 Flyback Diodes
  g.add(cyl(0.0045, 0.0045, 0.011, mat.icCharcoal, -0.006, 0.0063, 0.006, 0, 0, 0, 22));
  g.add(cyl(0.0042, 0.0042, 0.0005, mat.silver, -0.006, 0.0119, 0.006, 0, 0, 0, 22));
  g.add(box(0.0065, 0.0025, 0.0065, mat.icCharcoal, 0.005, 0.002, 0.006));
  for (let d = 0; d < 4; d++) {
    g.add(box(0.0038, 0.0018, 0.0018, mat.icCharcoal, -0.012 + d * 0.008, 0.0017, 0.001));
  }

  const pcbTex = await makeL298nPcbTexture();
  return exportAndCompose(
    g,
    { l298n_pcb: pcbTex },
    [
      // Real KiCad AAVID Extruded Aluminum Heatsink (scaled neatly to fit 43mm PCB)
      { file: 'heatsink-aavid.glb', position: [0, 0.0008, -0.0115], scale: [0.72, 0.92, 0.9] },
      // Real KiCad 1x06 PWM Control Pin Header
      { file: 'pinheader-1x06.glb', position: [0.010, 0.0008, 0.017], rotationEuler: [0, Math.PI / 2, 0] },
    ],
    path.join(MODELS_DIR, 'l298n-motor-driver.glb')
  );
}

async function generateSg90() {
  const g = new THREE.Group();
  // Translucent beveled blue polycarbonate casing
  g.add(roundedBox(0.0225, 0.0225, 0.0118, 0.0012, 0.0003, mat.servoBlue, 0, 0, 0));
  g.add(roundedBox(0.032, 0.0024, 0.0118, 0.001, 0.0002, mat.servoBlue, 0, 0.0045, 0));
  g.add(plane(0.020, 0.016, texturedMat('sg90_label', 0.35, 0.05), 0, -0.0015, 0.00595, 0, 0, 0));

  // Visible Internal Brass & Nylon Reduction Gears inside translucent shell!
  g.add(cyl(0.0046, 0.0046, 0.0032, mat.gold, 0.0055, 0.008, 0, 0, 0, 0, 20));
  g.add(cyl(0.0042, 0.0042, 0.0032, mat.plasticWhite, -0.0025, 0.007, 0, 0, 0, 0, 20));
  g.add(cyl(0.0055, 0.0055, 0.009, mat.silver, -0.005, -0.004, 0, 0, 0, 0, 20));

  // Top Gearbox Turret & White Nylon Single-Arm Servo Horn
  g.add(cyl(0.0058, 0.0058, 0.0042, mat.servoBlue, 0.0055, 0.0133, 0, 0, 0, 0, 24));
  g.add(cyl(0.0024, 0.0024, 0.0035, mat.plasticWhite, 0.0055, 0.0162, 0, 0, 0, 0, 18));
  g.add(cyl(0.0034, 0.0034, 0.002, mat.plasticWhite, 0.0055, 0.018, 0, 0, 0, 0, 20));
  g.add(roundedBox(0.016, 0.0018, 0.0042, 0.0018, 0.0002, mat.plasticWhite, 0.012, 0.018, 0));
  g.add(cyl(0.0012, 0.0012, 0.0009, mat.silver, 0.0055, 0.0192, 0, 0, 0, 0, 14));

  // Curved 3-Wire Ribbon Cable + Dupont Plug
  const brown = new THREE.MeshStandardMaterial({ color: 0x543622, roughness: 0.55 });
  const orange = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
  const wireMats = [brown, mat.plasticRed, orange];
  [-0.0014, 0, 0.0014].forEach((zOff, i) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.011, -0.007, zOff),
      new THREE.Vector3(-0.020, -0.009, zOff),
      new THREE.Vector3(-0.029, -0.007, zOff),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.00062, 8, false), wireMats[i]));
  });
  g.add(box(0.010, 0.0026, 0.0076, mat.plasticBlack, -0.033, -0.007, 0));

  const sgTex = await makeSg90LabelTexture();
  return exportAndCompose(g, { sg90_label: sgTex }, [], path.join(MODELS_DIR, 'sg90-micro-servo.glb'));
}

async function generateBreadboard() {
  const g = new THREE.Group();
  g.add(roundedBox(0.165, 0.0085, 0.055, 0.002, 0.0003, mat.plasticWhite, 0, 0, 0));
  g.add(plane(0.163, 0.053, texturedMat('bb_top', 0.5, 0.02), 0, 0.00428, 0));

  const bbTex = await makeBreadboardTopTexture();
  return exportAndCompose(g, { bb_top: bbTex }, [], path.join(MODELS_DIR, 'breadboard-830-point.glb'));
}

async function generateMultimeter() {
  const g = new THREE.Group();
  // Ruggedized Amber-Yellow Protective Rubber Holster + Charcoal Meter Shell
  g.add(roundedBox(0.074, 0.034, 0.140, 0.008, 0.002, mat.meterYellow, 0, 0, 0));
  g.add(roundedBox(0.064, 0.0355, 0.130, 0.005, 0.001, mat.plasticBlack, 0, 0.001, 0));
  g.add(plane(0.061, 0.124, texturedMat('dmm_face', 0.35, 0.05), 0, 0.0188, 0));

  // Tactile Sculpted Rotary Range Selector Dial
  g.add(cyl(0.020, 0.021, 0.0045, mat.icCharcoal, 0, 0.021, 0.006, 0, 0, 0, 36));
  g.add(roundedBox(0.006, 0.005, 0.036, 0.001, 0.0005, mat.plasticBlack, 0, 0.0235, 0.006));
  g.add(box(0.0028, 0.001, 0.013, mat.meterYellow, 0, 0.0262, -0.003));

  // 3 Recessed Banana Probe Jacks (10A, COM, VΩmA)
  g.add(cyl(0.0048, 0.0048, 0.0032, mat.plasticRed, -0.016, 0.0192, 0.048, 0, 0, 0, 20));
  g.add(cyl(0.0048, 0.0048, 0.0032, mat.icCharcoal, 0, 0.0192, 0.048, 0, 0, 0, 20));
  g.add(cyl(0.0048, 0.0048, 0.0032, mat.plasticRed, 0.016, 0.0192, 0.048, 0, 0, 0, 20));
  for (const jx of [-0.016, 0, 0.016]) {
    g.add(cyl(0.0024, 0.0024, 0.0036, mat.silver, jx, 0.0194, 0.048, 0, 0, 0, 16));
  }

  const faceTex = await makeMultimeterFaceTexture();
  return exportAndCompose(g, { dmm_face: faceTex }, [], path.join(MODELS_DIR, 'digital-multimeter.glb'));
}

async function generateLedKit() {
  const g = new THREE.Group();
  const ledMats = [mat.redLed, mat.amberLed, mat.emeraldLed, mat.blueLed];

  // LatheGeometry for realistic 5mm domed LED epoxy package
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0029, 0.0),
    new THREE.Vector2(0.0029, 0.0011),
    new THREE.Vector2(0.0025, 0.0012),
    new THREE.Vector2(0.0025, 0.0062),
  ];
  for (let i = 1; i <= 10; i++) {
    const theta = (i / 10) * (Math.PI / 2);
    pts.push(new THREE.Vector2(0.0025 * Math.cos(theta), 0.0062 + 0.0025 * Math.sin(theta)));
  }
  const domeGeom = new THREE.LatheGeometry(pts, 28);

  ledMats.forEach((ledMat, idx) => {
    const lx = -0.015 + idx * 0.010;
    const led = new THREE.Group();
    const dome = new THREE.Mesh(domeGeom, ledMat);
    dome.position.y = 0.008;
    led.add(dome);

    // Internal metal anvil, post & reflector cup visible inside translucent dome
    led.add(box(0.0009, 0.0038, 0.0004, mat.silver, -0.0009, 0.0108, 0));
    led.add(box(0.0013, 0.0034, 0.0005, mat.silver, 0.0008, 0.0108, 0));

    // Asymmetric leads: long Anode (+), short Cathode (-)
    led.add(box(0.0005, 0.014, 0.0005, mat.silver, -0.00127, 0.001, 0));
    led.add(box(0.0005, 0.0115, 0.0005, mat.silver, 0.00127, 0.0022, 0));

    led.position.x = lx;
    g.add(led);
  });

  return exportAndCompose(g, {}, [], path.join(MODELS_DIR, 'led-5mm-kit.glb'));
}

async function main() {
  fs.mkdirSync(MODELS_DIR, { recursive: true });
  const tasks: Array<{ name: string; run: () => Promise<number> }> = [
    { name: 'arduino-uno-r3.glb', run: generateArduinoUno },
    { name: 'esp32-devkit-v1.glb', run: generateEsp32 },
    { name: 'hc-sr04-ultrasonic.glb', run: generateHcSr04 },
    { name: 'dht22-temp-humidity.glb', run: generateDht22 },
    { name: 'ne555-timer-ic.glb', run: generateNe555 },
    { name: 'resistor-1k-pack.glb', run: generateResistor1k },
    { name: 'lm2596-buck-converter.glb', run: generateLm2596 },
    { name: 'l298n-motor-driver.glb', run: generateL298n },
    { name: 'sg90-micro-servo.glb', run: generateSg90 },
    { name: 'breadboard-830-point.glb', run: generateBreadboard },
    { name: 'digital-multimeter.glb', run: generateMultimeter },
    { name: 'led-5mm-kit.glb', run: generateLedKit },
  ];

  for (const t of tasks) {
    const bytes = await t.run();
    console.log(`Built ${t.name} (${(bytes / 1024).toFixed(1)} KB)`);
  }
}

main().catch((err) => {
  console.error('Model generation failed:', err);
  process.exit(1);
});
