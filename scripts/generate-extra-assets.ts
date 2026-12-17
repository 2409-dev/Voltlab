import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { NodeIO, type Document } from '@gltf-transform/core';
import { dedup, mergeDocuments, prune, unpartition } from '@gltf-transform/functions';
import sharp from 'sharp';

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
const THUMB_DIR = path.join(process.cwd(), 'public', 'thumbnails');
const KICAD_DIR = path.join(process.cwd(), 'scripts', 'kicad-cache');
const io = new NodeIO();

const mat = {
  pcbGreen: new THREE.MeshStandardMaterial({ color: 0x0b7a3e, roughness: 0.42, metalness: 0.08 }),
  pcbBlack: new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.46, metalness: 0.06 }),
  pcbBlue: new THREE.MeshStandardMaterial({ color: 0x12479b, roughness: 0.42, metalness: 0.08 }),
  pcbRed: new THREE.MeshStandardMaterial({ color: 0xa61c1c, roughness: 0.42, metalness: 0.08 }),
  pcbPurple: new THREE.MeshStandardMaterial({ color: 0x581c87, roughness: 0.44, metalness: 0.08 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd9a83e, roughness: 0.2, metalness: 0.94 }),
  silver: new THREE.MeshStandardMaterial({ color: 0xcbd2da, roughness: 0.24, metalness: 0.9 }),
  brushedAlum: new THREE.MeshStandardMaterial({ color: 0xb8c0c8, roughness: 0.34, metalness: 0.85 }),
  copper: new THREE.MeshStandardMaterial({ color: 0xc26e37, roughness: 0.26, metalness: 0.9 }),
  icCharcoal: new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.52, metalness: 0.05 }),
  plasticBlack: new THREE.MeshStandardMaterial({ color: 0x1f2228, roughness: 0.56, metalness: 0.04 }),
  plasticWhite: new THREE.MeshStandardMaterial({ color: 0xf1f3f6, roughness: 0.46, metalness: 0.02 }),
  plasticBlue: new THREE.MeshStandardMaterial({ color: 0x1d64d2, roughness: 0.36, metalness: 0.05 }),
  plasticRed: new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.38, metalness: 0.05 }),
  plasticYellow: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.42, metalness: 0.04 }),
  ceramicTan: new THREE.MeshStandardMaterial({ color: 0xd9be93, roughness: 0.4, metalness: 0.04 }),
  ferrite: new THREE.MeshStandardMaterial({ color: 0x2b2e33, roughness: 0.65, metalness: 0.12 }),
  emeraldLed: new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x064e3b, roughness: 0.2 }),
  redLed: new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, roughness: 0.2 }),
  blueLed: new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x1e3a8a, roughness: 0.2 }),
  amber: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.1 }),
  darkMesh: new THREE.MeshStandardMaterial({ color: 0x101216, roughness: 0.75, metalness: 0.25 }),
};

function texturedMat(name: string, roughness = 0.44, metalness = 0.06): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness, metalness });
  m.name = name;
  return m;
}

function box(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  return mesh;
}

function plane(w: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, rx = -Math.PI / 2) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  mesh.position.set(x, y, z);
  mesh.rotation.x = rx;
  return mesh;
}

function cyl(
  rTop: number,
  rBot: number,
  h: number,
  m: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
  seg = 24
) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), m);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  return mesh;
}

function roundedBox(w: number, h: number, d: number, r: number, bevel: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const hw = w / 2 - r;
  const hd = d / 2 - r;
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
  const mesh = new THREE.Mesh(geom, m);
  mesh.position.set(x, y, z);
  return mesh;
}

async function svgPng(svg: string): Promise<Buffer> {
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}

interface KiCadPart {
  file: string;
  position: [number, number, number];
  rotationEuler?: [number, number, number];
  scale?: [number, number, number];
}

function eulerToQuat(rx: number, ry: number, rz: number): [number, number, number, number] {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
  return [q.x, q.y, q.z, q.w];
}

async function exportGlb(
  group: THREE.Group,
  textures: Record<string, Buffer>,
  kicadParts: KiCadPart[],
  filename: string
): Promise<number> {
  const exporter = new GLTFExporter();
  const scene = new THREE.Scene();
  scene.add(group);
  const buf = await new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(
      scene,
      (res) => (res instanceof ArrayBuffer ? resolve(res) : reject(new Error('Expected ArrayBuffer'))),
      (err) => reject(err),
      { binary: true }
    );
  });

  const doc: Document = await io.readBinary(new Uint8Array(buf));
  for (const [name, png] of Object.entries(textures)) {
    const tex = doc.createTexture(name).setImage(new Uint8Array(png)).setMimeType('image/png');
    for (const m of doc.getRoot().listMaterials()) {
      if (m.getName() === name) m.setBaseColorTexture(tex);
    }
  }

  const mainScene = doc.getRoot().listScenes()[0];
  for (let i = 0; i < kicadParts.length; i++) {
    const p = kicadParts[i];
    const partDoc = await io.read(path.join(KICAD_DIR, p.file));
    await mergeDocuments(doc, partDoc);
    const scenes = doc.getRoot().listScenes();
    const added = scenes[scenes.length - 1];
    const node = doc.createNode(`k_${i}`).setTranslation(p.position);
    if (p.rotationEuler) node.setRotation(eulerToQuat(...p.rotationEuler));
    if (p.scale) node.setScale(p.scale);
    for (const c of added.listChildren()) {
      added.removeChild(c);
      node.addChild(c);
    }
    mainScene.addChild(node);
    added.dispose();
  }

  await doc.transform(unpartition(), dedup(), prune());
  const out = await io.writeBinary(doc);
  fs.writeFileSync(path.join(MODELS_DIR, filename), Buffer.from(out));
  return out.byteLength;
}

function writeThumb(filename: string, code: string, title: string, diagram: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" width="320" height="220">
  <defs><pattern id="g" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M 16 0 L 0 0 0 16" fill="none" stroke="#27272a" stroke-width="0.6" opacity="0.45"/></pattern></defs>
  <rect width="320" height="220" fill="#111216"/><rect width="320" height="220" fill="url(#g)"/>
  <rect x="8" y="8" width="304" height="204" rx="6" fill="none" stroke="#27272a" stroke-width="1"/>
  <text x="18" y="26" fill="#f59e0b" font-family="monospace" font-size="11" font-weight="bold">${code}</text>
  <text x="302" y="26" text-anchor="end" fill="#71717a" font-family="monospace" font-size="10">VOLTLAB 3D</text>
  ${diagram}
  <text x="18" y="202" fill="#a1aa9e" font-family="monospace" font-size="10.5">${title}</text>
</svg>`;
  fs.writeFileSync(path.join(THUMB_DIR, filename), svg, 'utf8');
}

/* ==================== FLAGSHIP RASPBERRY PI 4 MODEL B ==================== */
async function buildRaspberryPi4B() {
  const g = new THREE.Group();
  // Official Pi 4B size: 85mm x 1.6mm x 56mm
  g.add(roundedBox(0.085, 0.0016, 0.056, 0.003, 0.0002, mat.pcbGreen, 0, 0, 0));

  const piTex = await svgPng(`<svg width="1024" height="675" xmlns="http://www.w3.org/2000/svg">
    <rect width="1024" height="675" fill="#0b7a3e"/>
    <g stroke="#11994e" stroke-width="4" fill="none" opacity="0.7">
      <path d="M180 80 H600 L660 140"/>
      <path d="M350 320 H650 L720 260"/>
      <path d="M220 560 V420 L340 360"/>
    </g>
    <rect x="16" y="16" width="992" height="643" rx="22" fill="none" stroke="#d9a83e" stroke-width="3" opacity="0.75"/>
    <circle cx="52" cy="52" r="20" fill="#d9a83e"/><circle cx="52" cy="52" r="10" fill="#073d1f"/>
    <circle cx="715" cy="52" r="20" fill="#d9a83e"/><circle cx="715" cy="52" r="10" fill="#073d1f"/>
    <circle cx="52" cy="623" r="20" fill="#d9a83e"/><circle cx="52" cy="623" r="10" fill="#073d1f"/>
    <circle cx="715" cy="623" r="20" fill="#d9a83e"/><circle cx="715" cy="623" r="10" fill="#073d1f"/>
    <text x="175" y="138" fill="#ffffff" font-family="Consolas, monospace" font-size="22" font-weight="bold">GPIO 40-PIN</text>
    <text x="315" y="455" fill="#ffffff" font-family="Arial, sans-serif" font-size="26" font-weight="bold">Raspberry Pi 4 Model B</text>
    <text x="315" y="488" fill="#d1fae5" font-family="Consolas, monospace" font-size="16">BCM2711 QUAD-CORE · 4GB LPDDR4 · GbE</text>
    <text x="115" y="612" fill="#ffffff" font-family="Consolas, monospace" font-size="14" font-weight="bold">PWR   HDMI0   HDMI1   AV</text>
  </svg>`);
  g.add(plane(0.084, 0.055, texturedMat('pi_pcb', 0.4, 0.08), 0, 0.00083, 0));

  // Broadcom BCM2711 Metal Heatspreader SoC + LPDDR4 SDRAM
  const socTex = await svgPng(`<svg width="256" height="256" xmlns="http://www.w3.org/2000/svg">
    <rect width="256" height="256" fill="#bfc6ce"/>
    <rect x="8" y="8" width="240" height="240" rx="10" fill="none" stroke="#94a3b8" stroke-width="4"/>
    <text x="128" y="112" text-anchor="middle" fill="#1e293b" font-family="Consolas, monospace" font-size="28" font-weight="bold">BROADCOM</text>
    <text x="128" y="152" text-anchor="middle" fill="#334155" font-family="Consolas, monospace" font-size="24" font-weight="bold">BCM2711</text>
  </svg>`);
  g.add(box(0.015, 0.0022, 0.015, mat.brushedAlum, -0.012, 0.0019, -0.002));
  g.add(plane(0.0145, 0.0145, texturedMat('pi_soc', 0.3, 0.8), -0.012, 0.00304, -0.002));
  g.add(box(0.010, 0.0015, 0.014, mat.icCharcoal, 0.004, 0.0015, -0.002)); // RAM
  g.add(box(0.006, 0.0015, 0.006, mat.icCharcoal, -0.026, 0.0015, 0.006)); // PMIC

  // Dual Micro-HDMI + 3.5mm Audio/Video Jack along front edge
  g.add(box(0.007, 0.0032, 0.006, mat.silver, -0.016, 0.0024, 0.025));
  g.add(box(0.007, 0.0032, 0.006, mat.silver, -0.003, 0.0024, 0.025));
  g.add(box(0.007, 0.0055, 0.012, mat.plasticBlack, 0.011, 0.0035, 0.022));
  g.add(cyl(0.0028, 0.0028, 0.003, mat.silver, 0.011, 0.0035, 0.028, Math.PI / 2, 0, 0, 16));

  // DSI Display + CSI Camera Ribbon Connectors
  g.add(box(0.003, 0.0045, 0.022, mat.plasticWhite, -0.036, 0.003, 0.001));
  g.add(box(0.003, 0.0045, 0.022, mat.plasticWhite, 0.004, 0.003, 0.014));

  // Twin Dual-Stack USB 3.0 (Blue interior) & USB 2.0 Housings on right edge
  g.add(box(0.017, 0.015, 0.014, mat.brushedAlum, 0.035, 0.0083, 0.001));
  g.add(box(0.002, 0.011, 0.011, mat.plasticBlue, 0.043, 0.0083, 0.001));
  g.add(box(0.017, 0.015, 0.014, mat.brushedAlum, 0.035, 0.0083, 0.018));
  g.add(box(0.002, 0.011, 0.011, mat.plasticBlack, 0.043, 0.0083, 0.018));

  // Power & Activity LEDs
  g.add(box(0.002, 0.001, 0.0015, mat.redLed, -0.039, 0.0013, 0.021));
  g.add(box(0.002, 0.001, 0.0015, mat.emeraldLed, -0.039, 0.0013, 0.018));

  const bytes = await exportGlb(
    g,
    { pi_pcb: piTex, pi_soc: socTex },
    [
      { file: 'pinheader-2x20.glb', position: [-0.010, 0.0008, -0.024], rotationEuler: [0, Math.PI / 2, 0] },
      { file: 'rj45.glb', position: [0.033, 0.0008, -0.018], rotationEuler: [0, -Math.PI / 2, 0] },
      { file: 'usb-c.glb', position: [-0.031, 0.0008, 0.024] },
      { file: 'esp32-wroom-32.glb', position: [-0.029, 0.0008, -0.012], scale: [0.58, 0.7, 0.45] },
    ],
    'raspberry-pi-4b.glb'
  );

  writeThumb(
    'raspberry-pi-4b.svg',
    'SBC-RPI4B-4G',
    'BCM2711 · 4GB · Dual HDMI · GbE',
    `<rect x="52" y="48" width="216" height="128" rx="8" fill="#0b7a3e" stroke="#10b981" stroke-width="2"/>
     <rect x="74" y="54" width="128" height="14" rx="2" fill="#1e293b"/>
     <rect x="116" y="92" width="44" height="44" rx="3" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
     <rect x="226" y="56" width="46" height="32" rx="2" fill="#cbd5e1"/>
     <rect x="226" y="94" width="46" height="32" rx="2" fill="#94a3b8"/>
     <rect x="226" y="132" width="46" height="32" rx="2" fill="#94a3b8"/>
     <rect x="74" y="164" width="24" height="14" rx="2" fill="#cbd5e1"/>`
  );
  console.log(`Built raspberry-pi-4b.glb (${(bytes / 1024).toFixed(1)} KB)`);
}

/* ==================== HELPER FOR CLEAN TEXTURED PCB BREAKOUTS ==================== */
async function buildBreakoutBoard(opts: {
  filename: string;
  thumbFile: string;
  code: string;
  subtitle: string;
  pcbColor: number;
  pcbHex: string;
  w: number;
  d: number;
  labelTop: string;
  labelSub: string;
  pinsCount: number;
  chipSize?: [number, number, number];
  extra?: (g: THREE.Group) => void;
  kicad?: KiCadPart[];
}) {
  const g = new THREE.Group();
  const pcbMat = new THREE.MeshStandardMaterial({ color: opts.pcbColor, roughness: 0.42, metalness: 0.08 });
  g.add(roundedBox(opts.w, 0.0016, opts.d, 0.0012, 0.0002, pcbMat, 0, 0, 0));

  const tex = await svgPng(`<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
    <rect width="512" height="512" fill="${opts.pcbHex}"/>
    <rect x="14" y="14" width="484" height="484" rx="14" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.65"/>
    <text x="256" y="120" text-anchor="middle" fill="#ffffff" font-family="Consolas, monospace" font-size="38" font-weight="bold">${opts.labelTop}</text>
    <text x="256" y="425" text-anchor="middle" fill="#e2e8f0" font-family="Consolas, monospace" font-size="24">${opts.labelSub}</text>
  </svg>`);
  g.add(plane(opts.w - 0.001, opts.d - 0.001, texturedMat(`m_${opts.filename}`, 0.42, 0.08), 0, 0.00083, 0));

  if (opts.chipSize) {
    g.add(box(opts.chipSize[0], opts.chipSize[1], opts.chipSize[2], mat.icCharcoal, 0, 0.0008 + opts.chipSize[1] / 2, 0));
  }

  for (let i = 0; i < opts.pinsCount; i++) {
    const px = -((opts.pinsCount - 1) * 0.00254) / 2 + i * 0.00254;
    g.add(box(0.0007, 0.010, 0.0007, mat.gold, px, -0.0035, opts.d / 2 - 0.0025));
    g.add(box(0.0022, 0.0022, 0.0022, mat.plasticBlack, px, -0.0018, opts.d / 2 - 0.0025));
  }

  opts.extra?.(g);
  const bytes = await exportGlb(g, { [`m_${opts.filename}`]: tex }, opts.kicad ?? [], opts.filename);
  writeThumb(
    opts.thumbFile,
    opts.code,
    opts.subtitle,
    `<rect x="76" y="54" width="168" height="114" rx="6" fill="${opts.pcbHex}" stroke="#71717a" stroke-width="2"/>
     <rect x="134" y="92" width="52" height="38" rx="3" fill="#18181b" stroke="#a1a1aa" stroke-width="1.5"/>
     <rect x="108" y="160" width="104" height="14" rx="2" fill="#d9a83e"/>`
  );
  console.log(`Built ${opts.filename} (${(bytes / 1024).toFixed(1)} KB)`);
}

async function main() {
  fs.mkdirSync(MODELS_DIR, { recursive: true });
  fs.mkdirSync(THUMB_DIR, { recursive: true });

  await buildRaspberryPi4B();

  // Remaining Boards & Programmers (4)
  await buildBreakoutBoard({
    filename: 'stm32-black-pill.glb',
    thumbFile: 'stm32-black-pill.svg',
    code: 'MCU-STM32F411',
    subtitle: 'ARM Cortex-M4 · 100MHz · USB-C',
    pcbColor: 0x15181e,
    pcbHex: '#15181e',
    w: 0.053,
    d: 0.021,
    labelTop: 'STM32F411CEU6',
    labelSub: 'BLACK PILL · 100MHz',
    pinsCount: 16,
    chipSize: [0.007, 0.0014, 0.007],
    kicad: [
      { file: 'usb-c.glb', position: [-0.024, 0.0008, 0], rotationEuler: [0, -Math.PI / 2, 0] },
      { file: 'tactile-push.glb', position: [-0.014, 0.0008, 0.004], scale: [0.6, 0.6, 0.6] },
    ],
  });

  await buildBreakoutBoard({
    filename: 'attiny85-board.glb',
    thumbFile: 'attiny85-board.svg',
    code: 'MCU-ATTINY85',
    subtitle: '8-bit AVR · 8KB Flash · USB',
    pcbColor: 0x14499e,
    pcbHex: '#14499e',
    w: 0.027,
    d: 0.019,
    labelTop: 'ATTINY85',
    labelSub: '5V · 6 GPIO',
    pinsCount: 6,
    chipSize: [0.0055, 0.0018, 0.0055],
    extra: (g) => {
      g.add(box(0.012, 0.0018, 0.012, mat.gold, -0.016, 0.0005, 0)); // USB-A PCB tongue
    },
  });

  await buildBreakoutBoard({
    filename: 'fpga-ice40-board.glb',
    thumbFile: 'fpga-ice40-board.svg',
    code: 'FPGA-ICE40UP5K',
    subtitle: '5.2K LUTs · Verilog/VHDL · SPI',
    pcbColor: 0x0b6e66,
    pcbHex: '#0b6e66',
    w: 0.062,
    d: 0.036,
    labelTop: 'iCE40UP5K FPGA',
    labelSub: '5280 LUT · 128KB SPRAM',
    pinsCount: 16,
    kicad: [
      { file: 'tqfp-32.glb', position: [0.004, 0.0008, 0], scale: [1.5, 1.2, 1.5] },
      { file: 'usb-c.glb', position: [-0.027, 0.0008, 0], rotationEuler: [0, -Math.PI / 2, 0] },
      { file: 'pinheader-1x15.glb', position: [0, 0.0008, -0.015], rotationEuler: [0, Math.PI / 2, 0] },
    ],
  });

  await buildBreakoutBoard({
    filename: 'usb-programmer.glb',
    thumbFile: 'usb-programmer.svg',
    code: 'DBG-STLINK-V2',
    subtitle: 'SWD / JTAG / UART Adapter',
    pcbColor: 0x12479b,
    pcbHex: '#12479b',
    w: 0.054,
    d: 0.019,
    labelTop: 'ST-LINK V2',
    labelSub: 'SWDIO · SWCLK · 3V3',
    pinsCount: 0,
    extra: (g) => {
      g.add(box(0.048, 0.009, 0.019, mat.brushedAlum, 0, 0.005, 0));
      g.add(box(0.014, 0.0045, 0.012, mat.silver, -0.030, 0.0045, 0));
    },
    kicad: [{ file: 'pinheader-2x03.glb', position: [0.026, 0.004, 0], rotationEuler: [0, 0, -Math.PI / 2] }],
  });

  // Remaining Sensors & Modules (6)
  await buildBreakoutBoard({
    filename: 'mpu6050-imu.glb',
    thumbFile: 'mpu6050-imu.svg',
    code: 'SEN-MPU6050',
    subtitle: '6-Axis Gyro + Accel · I2C',
    pcbColor: 0x12479b,
    pcbHex: '#12479b',
    w: 0.021,
    d: 0.016,
    labelTop: 'MPU-6050',
    labelSub: 'VCC GND SCL SDA',
    pinsCount: 8,
    chipSize: [0.004, 0.001, 0.004],
    extra: (g) => g.add(box(0.002, 0.0008, 0.0014, mat.emeraldLed, -0.007, 0.0012, -0.004)),
  });

  await buildBreakoutBoard({
    filename: 'mq2-gas-sensor.glb',
    thumbFile: 'mq2-gas-sensor.svg',
    code: 'SEN-MQ2-GAS',
    subtitle: 'LPG / Smoke · Analog + DOUT',
    pcbColor: 0x14499e,
    pcbHex: '#14499e',
    w: 0.032,
    d: 0.020,
    labelTop: 'MQ-2 GAS',
    labelSub: '5V · A0 / D0',
    pinsCount: 4,
    extra: (g) => {
      g.add(cyl(0.0085, 0.0085, 0.013, mat.brushedAlum, -0.004, 0.0073, 0, 0, 0, 0, 28));
      g.add(cyl(0.0072, 0.0072, 0.001, mat.darkMesh, -0.004, 0.0139, 0, 0, 0, 0, 24));
      g.add(box(0.007, 0.004, 0.007, mat.plasticBlue, 0.010, 0.0028, 0));
    },
  });

  await buildBreakoutBoard({
    filename: 'bmp280-pressure.glb',
    thumbFile: 'bmp280-pressure.svg',
    code: 'SEN-BMP280',
    subtitle: '300–1100 hPa · I2C / SPI',
    pcbColor: 0x581c87,
    pcbHex: '#581c87',
    w: 0.016,
    d: 0.012,
    labelTop: 'BMP280',
    labelSub: '3.3V · I2C/SPI',
    pinsCount: 6,
    extra: (g) => g.add(box(0.003, 0.0012, 0.003, mat.brushedAlum, 0, 0.0014, -0.001)),
  });

  await buildBreakoutBoard({
    filename: 'bh1750-lux.glb',
    thumbFile: 'bh1750-lux.svg',
    code: 'SEN-BH1750',
    subtitle: '1–65535 lx · I2C Photodiode',
    pcbColor: 0x12479b,
    pcbHex: '#12479b',
    w: 0.018,
    d: 0.014,
    labelTop: 'BH1750FVI',
    labelSub: 'LUX · I2C',
    pinsCount: 5,
    extra: (g) => g.add(box(0.0045, 0.0012, 0.003, mat.amber, 0, 0.0014, -0.001)),
  });

  await buildBreakoutBoard({
    filename: 'acs712-current.glb',
    thumbFile: 'acs712-current.svg',
    code: 'SEN-ACS712-20A',
    subtitle: '±20A Hall-Effect · 100mV/A',
    pcbColor: 0x12479b,
    pcbHex: '#12479b',
    w: 0.031,
    d: 0.014,
    labelTop: 'ACS712',
    labelSub: '±20A HALL',
    pinsCount: 3,
    chipSize: [0.005, 0.0016, 0.004],
    extra: (g) => {
      g.add(box(0.009, 0.010, 0.007, mat.plasticBlue, -0.010, 0.0058, 0));
      g.add(cyl(0.0016, 0.0016, 0.001, mat.silver, -0.012, 0.011, 0));
      g.add(cyl(0.0016, 0.0016, 0.001, mat.silver, -0.008, 0.011, 0));
    },
  });

  await buildBreakoutBoard({
    filename: 'neo6m-gps.glb',
    thumbFile: 'neo6m-gps.svg',
    code: 'RF-NEO6M-GPS',
    subtitle: '50-Ch GNSS · UART 9600bps',
    pcbColor: 0x14499e,
    pcbHex: '#14499e',
    w: 0.036,
    d: 0.026,
    labelTop: 'NEO-6M GPS',
    labelSub: 'TX RX VCC GND',
    pinsCount: 4,
    extra: (g) => {
      g.add(box(0.016, 0.0024, 0.012, mat.brushedAlum, -0.006, 0.002, 0));
      g.add(box(0.025, 0.0045, 0.025, mat.ceramicTan, 0.026, 0.002, 0));
      g.add(cyl(0.002, 0.002, 0.001, mat.silver, 0.026, 0.0046, 0));
    },
  });

  // Remaining Electronic Components (5)
  {
    const g = new THREE.Group();
    g.add(cyl(0.0042, 0.0042, 0.012, mat.icCharcoal, -0.006, 0.007, 0));
    g.add(cyl(0.0038, 0.0038, 0.0005, mat.silver, -0.006, 0.0131, 0));
    g.add(cyl(0.0004, 0.0004, 0.008, mat.silver, -0.008, 0, 0));
    g.add(cyl(0.0004, 0.0004, 0.006, mat.silver, -0.004, -0.001, 0));
    g.add(cyl(0.003, 0.003, 0.0015, mat.amber, 0.007, 0.007, 0, Math.PI / 2, 0, 0, 20));
    g.add(cyl(0.0003, 0.0003, 0.008, mat.silver, 0.0055, 0.002, 0));
    g.add(cyl(0.0003, 0.0003, 0.008, mat.silver, 0.0085, 0.002, 0));
    const b = await exportGlb(g, {}, [], 'capacitor-kit.glb');
    writeThumb('capacitor-kit.svg', 'CMP-CAP-KIT', '470µF + 100nF Decoupling', `<rect x="108" y="64" width="44" height="82" rx="6" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/><ellipse cx="196" cy="96" rx="22" ry="26" fill="#f59e0b"/>`);
    console.log(`Built capacitor-kit.glb (${(b / 1024).toFixed(1)} KB)`);
  }

  {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.TorusGeometry(0.0065, 0.0026, 16, 32), mat.ferrite);
    core.rotation.x = Math.PI / 2;
    core.position.y = 0.007;
    g.add(core);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 220; i++) {
      const u = (i / 220) * Math.PI * 2;
      const v = (i / 220) * 20 * Math.PI * 2;
      pts.push(new THREE.Vector3((0.0065 + 0.0029 * Math.cos(v)) * Math.cos(u), 0.007 + 0.0029 * Math.sin(v), (0.0065 + 0.0029 * Math.cos(v)) * Math.sin(u)));
    }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 220, 0.00038, 6, true), mat.copper));
    const b = await exportGlb(g, {}, [], 'inductor-toroid.glb');
    writeThumb('inductor-toroid.svg', 'CMP-IND-100UH', '100µH · 3A Toroidal Choke', `<circle cx="160" cy="112" r="42" fill="none" stroke="#2b2e33" stroke-width="18"/><circle cx="160" cy="112" r="42" fill="none" stroke="#c26e37" stroke-width="10" stroke-dasharray="6 4"/>`);
    console.log(`Built inductor-toroid.glb (${(b / 1024).toFixed(1)} KB)`);
  }

  {
    const g = new THREE.Group();
    g.add(cyl(0.0014, 0.0014, 0.0052, mat.icCharcoal, 0, 0.0045, 0, 0, 0, Math.PI / 2));
    g.add(cyl(0.00145, 0.00145, 0.001, mat.silver, 0.0018, 0.0045, 0, 0, 0, Math.PI / 2));
    g.add(cyl(0.00035, 0.00035, 0.015, mat.silver, 0, 0.0045, 0, 0, 0, Math.PI / 2));
    const b = await exportGlb(g, {}, [], 'diode-pack.glb');
    writeThumb('diode-pack.svg', 'CMP-1N4007-5819', '1N4007 + 1N5819 Schottky', `<line x1="56" y1="112" x2="264" y2="112" stroke="#cbd5e1" stroke-width="6"/><rect x="112" y="92" width="96" height="40" rx="4" fill="#1c1e22"/><rect x="184" y="92" width="16" height="40" fill="#cbd5e1"/>`);
    console.log(`Built diode-pack.glb (${(b / 1024).toFixed(1)} KB)`);
  }

  {
    const g = new THREE.Group();
    const b = await exportGlb(g, {}, [{ file: 'to-220.glb', position: [0, 0, 0] }], 'irlz44n-mosfet.glb');
    writeThumb('irlz44n-mosfet.svg', 'FET-IRLZ44N', '55V · 47A Logic-Level N-MOS', `<rect x="122" y="52" width="76" height="24" fill="#cbd5e1"/><circle cx="160" cy="64" r="7" fill="#111216"/><rect x="122" y="76" width="76" height="62" fill="#1c1e22"/><path d="M138 138 v42 M160 138 v42 M182 138 v42" stroke="#cbd5e1" stroke-width="5"/>`);
    console.log(`Built irlz44n-mosfet.glb (${(b / 1024).toFixed(1)} KB)`);
  }

  {
    const g = new THREE.Group();
    g.add(roundedBox(0.011, 0.013, 0.0045, 0.002, 0.0003, mat.silver, 0, 0.007, 0));
    g.add(cyl(0.0003, 0.0003, 0.008, mat.silver, -0.0024, 0, 0));
    g.add(cyl(0.0003, 0.0003, 0.008, mat.silver, 0.0024, 0, 0));
    const b = await exportGlb(g, {}, [], 'crystal-16mhz.glb');
    writeThumb('crystal-16mhz.svg', 'OSC-16MHZ', '16.000 MHz HC-49S Quartz', `<rect x="108" y="64" width="104" height="68" rx="22" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/><text x="160" y="104" text-anchor="middle" fill="#0f172a" font-family="monospace" font-size="16" font-weight="bold">16.000M</text>`);
    console.log(`Built crystal-16mhz.glb (${(b / 1024).toFixed(1)} KB)`);
  }

  // Remaining Power Supply (4)
  {
    const g = new THREE.Group();
    g.add(roundedBox(0.068, 0.026, 0.042, 0.003, 0.001, mat.plasticBlack, 0, 0.013, 0));
    g.add(box(0.010, 0.004, 0.008, mat.silver, 0.035, 0.008, 0));
    const b = await exportGlb(g, {}, [{ file: 'barrel-jack.glb', position: [-0.032, 0.004, 0], rotationEuler: [0, -Math.PI / 2, 0] }], 'acdc-12v-supply.glb');
    writeThumb('acdc-12v-supply.svg', 'PWR-12V-2A', '100-240V AC to 12V 2A DC', `<rect x="76" y="68" width="168" height="88" rx="8" fill="#1c1e22" stroke="#475569" stroke-width="2"/><text x="160" y="116" text-anchor="middle" fill="#f59e0b" font-family="monospace" font-size="20" font-weight="bold">12V 2A DC</text>`);
    console.log(`Built acdc-12v-supply.glb (${(b / 1024).toFixed(1)} KB)`);
  }

  {
    const g = new THREE.Group();
    const b = await exportGlb(g, {}, [{ file: 'to-220.glb', position: [0, 0, 0] }], 'l7805-regulator.glb');
    writeThumb('l7805-regulator.svg', 'REG-L7805CV', '5V 1.5A Linear LDO · TO-220', `<rect x="122" y="52" width="76" height="24" fill="#cbd5e1"/><rect x="122" y="76" width="76" height="62" fill="#1c1e22"/><text x="160" y="114" text-anchor="middle" fill="#e2e8f0" font-family="monospace" font-size="14">L7805</text>`);
    console.log(`Built l7805-regulator.glb (${(b / 1024).toFixed(1)} KB)`);
  }

  {
    const g = new THREE.Group();
    g.add(cyl(0.009, 0.009, 0.065, mat.plasticBlue, 0, 0.011, 0, 0, 0, Math.PI / 2, 28));
    const b = await exportGlb(g, {}, [{ file: 'battery-18650.glb', position: [0, 0, 0] }], 'battery-18650-holder.glb');
    writeThumb('battery-18650-holder.svg', 'PWR-18650', '3.7V 2600mAh Cell + Holder', `<rect x="64" y="82" width="192" height="58" rx="8" fill="#1c1e22" stroke="#64748b" stroke-width="2"/><rect x="74" y="90" width="172" height="42" rx="6" fill="#2563eb"/>`);
    console.log(`Built battery-18650-holder.glb (${(b / 1024).toFixed(1)} KB)`);
  }

  await buildBreakoutBoard({
    filename: 'tp4056-charger.glb',
    thumbFile: 'tp4056-charger.svg',
    code: 'BMS-TP4056-USBC',
    subtitle: '1A Li-Ion CC/CV + DW01A',
    pcbColor: 0x12479b,
    pcbHex: '#12479b',
    w: 0.026,
    d: 0.017,
    labelTop: 'TP4056 BMS',
    labelSub: 'B+ B- OUT+ OUT-',
    pinsCount: 4,
    chipSize: [0.005, 0.0012, 0.004],
    kicad: [{ file: 'usb-c.glb', position: [-0.011, 0.0008, 0], rotationEuler: [0, -Math.PI / 2, 0] }],
  });

  // Remaining Robotics (3)
  {
    const g = new THREE.Group();
    g.add(cyl(0.006, 0.006, 0.015, mat.brushedAlum, -0.008, 0.006, 0, 0, 0, Math.PI / 2));
    g.add(box(0.010, 0.010, 0.012, mat.gold, 0.005, 0.006, 0));
    g.add(cyl(0.0015, 0.0015, 0.010, mat.silver, 0.015, 0.006, 0, 0, 0, Math.PI / 2));
    const b = await exportGlb(g, {}, [], 'n20-gear-motor.glb');
    writeThumb('n20-gear-motor.svg', 'MOT-N20-300', '6V 300RPM Metal Gear Motor', `<rect x="72" y="92" width="84" height="44" rx="4" fill="#cbd5e1"/><rect x="156" y="92" width="52" height="44" fill="#d9a83e"/><rect x="208" y="109" width="38" height="10" fill="#94a3b8"/>`);
    console.log(`Built n20-gear-motor.glb (${(b / 1024).toFixed(1)} KB)`);
  }

  {
    const g = new THREE.Group();
    g.add(cyl(0.032, 0.032, 0.026, mat.plasticBlack, 0, 0.032, 0, Math.PI / 2, 0, 0, 32));
    g.add(cyl(0.021, 0.021, 0.027, mat.plasticYellow, 0, 0.032, 0, Math.PI / 2, 0, 0, 24));
    g.add(cyl(0.005, 0.005, 0.030, mat.plasticWhite, 0, 0.032, 0, Math.PI / 2, 0, 0, 16));
    const b = await exportGlb(g, {}, [], 'robot-wheel.glb');
    writeThumb('robot-wheel.svg', 'ROB-WHL-65', '65mm Silicone Tire + Rim', `<circle cx="160" cy="112" r="52" fill="#1c1e22" stroke="#475569" stroke-width="4"/><circle cx="160" cy="112" r="32" fill="#eab308"/><circle cx="160" cy="112" r="9" fill="#111216"/>`);
    console.log(`Built robot-wheel.glb (${(b / 1024).toFixed(1)} KB)`);
  }

  {
    const g = new THREE.Group();
    g.add(roundedBox(0.036, 0.003, 0.036, 0.002, 0.0003, mat.plasticBlack, 0, 0.002, 0));
    g.add(box(0.004, 0.032, 0.024, mat.plasticBlack, -0.014, 0.018, 0));
    g.add(box(0.004, 0.032, 0.024, mat.plasticBlack, 0.014, 0.018, 0));
    g.add(box(0.028, 0.004, 0.024, mat.plasticBlack, 0, 0.034, 0));
    const b = await exportGlb(g, {}, [], 'pantilt-gimbal.glb');
    writeThumb('pantilt-gimbal.svg', 'ROB-GIMBAL-2D', '2-DOF Pan-Tilt Servo Bracket', `<rect x="108" y="138" width="104" height="18" rx="3" fill="#27272a"/><rect x="122" y="72" width="76" height="66" rx="4" fill="none" stroke="#94a3b8" stroke-width="4"/>`);
    console.log(`Built pantilt-gimbal.glb (${(b / 1024).toFixed(1)} KB)`);
  }

  // Remaining Tools & Connectors (5)
  {
    const g = new THREE.Group();
    g.add(cyl(0.008, 0.009, 0.075, mat.plasticBlue, -0.03, 0.009, 0, 0, 0, Math.PI / 2));
    g.add(cyl(0.003, 0.003, 0.055, mat.silver, 0.035, 0.009, 0, 0, 0, Math.PI / 2));
    g.add(cyl(0.0005, 0.003, 0.012, mat.copper, 0.068, 0.009, 0, 0, 0, -Math.PI / 2));
    const b = await exportGlb(g, {}, [], 'soldering-iron.glb');
    writeThumb('soldering-iron.svg', 'TLS-IRON-60W', '60W 200–450°C Soldering Iron', `<rect x="64" y="98" width="108" height="28" rx="6" fill="#1d64d2"/><rect x="172" y="106" width="66" height="12" fill="#cbd5e1"/><polygon points="238,106 266,112 238,118" fill="#c26e37"/>`);
    console.log(`Built soldering-iron.glb (${(b / 1024).toFixed(1)} KB)`);
  }

  {
    const g = new THREE.Group();
    const cols = [mat.plasticRed, mat.amber, mat.emeraldLed, mat.plasticBlue, mat.plasticBlack];
    cols.forEach((cm, i) => {
      const z = -0.005 + i * 0.0025;
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.04, 0.002, z), new THREE.Vector3(0, 0.012, z * 1.4), new THREE.Vector3(0.04, 0.002, z)]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.0009, 8, false), cm));
      g.add(box(0.012, 0.0024, 0.0024, mat.plasticBlack, -0.044, 0.002, z));
      g.add(box(0.012, 0.0024, 0.0024, mat.plasticBlack, 0.044, 0.002, z));
    });
    const b = await exportGlb(g, {}, [], 'dupont-wires.glb');
    writeThumb('dupont-wires.svg', 'TLS-DUPONT-120', '2.54mm M-M / M-F / F-F Ribbon', `<path d="M56 128 C110 68, 210 68, 264 128" fill="none" stroke="#ef4444" stroke-width="5"/><path d="M56 138 C110 78, 210 78, 264 138" fill="none" stroke="#f59e0b" stroke-width="5"/><path d="M56 148 C110 88, 210 88, 264 148" fill="none" stroke="#10b981" stroke-width="5"/>`);
    console.log(`Built dupont-wires.glb (${(b / 1024).toFixed(1)} KB)`);
  }

  {
    const g = new THREE.Group();
    g.add(box(0.012, 0.010, 0.008, mat.plasticBlue, 0.012, 0.005, 0));
    g.add(cyl(0.0016, 0.0016, 0.001, mat.silver, 0.009, 0.0105, 0));
    g.add(cyl(0.0016, 0.0016, 0.001, mat.silver, 0.015, 0.0105, 0));
    const b = await exportGlb(g, {}, [{ file: 'pinheader-1x06.glb', position: [-0.012, 0, 0] }], 'connectors-pack.glb');
    writeThumb('connectors-pack.svg', 'CON-HDR-TERM', '2.54mm Headers + Screw Blocks', `<rect x="74" y="88" width="76" height="44" rx="3" fill="#1c1e22"/><rect x="172" y="74" width="74" height="62" rx="4" fill="#1d64d2"/>`);
    console.log(`Built connectors-pack.glb (${(b / 1024).toFixed(1)} KB)`);
  }

  await buildBreakoutBoard({
    filename: 'relay-5v-module.glb',
    thumbFile: 'relay-5v-module.svg',
    code: 'SW-RLY-5V-1CH',
    subtitle: '10A 250VAC · Opto-Isolated',
    pcbColor: 0x12479b,
    pcbHex: '#12479b',
    w: 0.043,
    d: 0.018,
    labelTop: '5V RELAY',
    labelSub: 'NO · COM · NC',
    pinsCount: 3,
    extra: (g) => {
      g.add(box(0.015, 0.010, 0.008, mat.plasticBlue, 0.013, 0.0058, 0));
      g.add(box(0.002, 0.001, 0.0014, mat.redLed, -0.015, 0.0013, -0.004));
    },
    kicad: [{ file: 'relay-spdt.glb', position: [-0.003, 0.0008, 0], scale: [0.85, 0.85, 0.85] }],
  });

  {
    const g = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      g.add(cyl(0.0028, 0.0028, 0.012, mat.gold, -0.012 + i * 0.008, 0.006, 0, 0, 0, 0, 6));
      g.add(cyl(0.0014, 0.0014, 0.004, mat.gold, -0.012 + i * 0.008, 0.014, 0, 0, 0, 0, 12));
    }
    const b = await exportGlb(g, {}, [], 'standoff-kit.glb');
    writeThumb('standoff-kit.svg', 'ACC-M3-BRASS', 'M3 Hex Brass Standoffs + Nuts', `<rect x="86" y="72" width="16" height="84" fill="#d9a83e"/><rect x="132" y="72" width="16" height="84" fill="#d9a83e"/><rect x="178" y="72" width="16" height="84" fill="#d9a83e"/><rect x="224" y="72" width="16" height="84" fill="#d9a83e"/>`);
    console.log(`Built standoff-kit.glb (${(b / 1024).toFixed(1)} KB)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
