import fs from 'node:fs';
import path from 'node:path';

const THUMB_DIR = path.join(process.cwd(), 'public', 'thumbnails');

interface ThumbSpec {
  filename: string;
  code: string;
  title: string;
  accent: string;
  diagram: string;
}

const THUMBNAILS: ThumbSpec[] = [
  {
    filename: 'arduino-uno-r3.svg',
    code: 'MCU-UNO-R3',
    title: 'ATmega328P · 5V / 16MHz',
    accent: '#0b6e66',
    diagram: `
      <rect x="65" y="52" width="190" height="126" rx="6" fill="#0b6e66" stroke="#10b981" stroke-width="2"/>
      <rect x="52" y="72" width="28" height="28" rx="2" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
      <rect x="54" y="132" width="26" height="22" rx="2" fill="#1e293b" stroke="#475569" stroke-width="1.5"/>
      <rect x="135" y="102" width="84" height="26" rx="2" fill="#111827" stroke="#64748b" stroke-width="1.5"/>
      <rect x="92" y="58" width="142" height="10" rx="1" fill="#111827"/>
      <rect x="108" y="162" width="126" height="10" rx="1" fill="#111827"/>
      <rect x="104" y="84" width="22" height="10" rx="4" fill="#e2e8f0"/>
      <circle cx="72" cy="62" r="5" fill="#dc2626"/>
      <circle cx="222" cy="86" r="3.5" fill="#10b981"/>
    `,
  },
  {
    filename: 'esp32-devkit-v1.svg',
    code: 'WIFI-ESP32-V1',
    title: 'Dual-Core 240MHz · WiFi/BLE',
    accent: '#10b981',
    diagram: `
      <rect x="74" y="58" width="172" height="114" rx="5" fill="#181b20" stroke="#475569" stroke-width="2"/>
      <rect x="164" y="76" width="54" height="78" rx="3" fill="#cbd5e1" stroke="#64748b" stroke-width="1.5"/>
      <path d="M224 88 h14 v12 h-10 v12 h10 v12 h-10 v12 h10" fill="none" stroke="#eab308" stroke-width="2.2"/>
      <rect x="66" y="100" width="16" height="30" rx="2" fill="#94a3b8"/>
      <rect x="88" y="64" width="120" height="6" fill="#d97706" opacity="0.9"/>
      <rect x="88" y="160" width="120" height="6" fill="#d97706" opacity="0.9"/>
      <circle cx="94" cy="84" r="4" fill="#e2e8f0"/>
      <circle cx="94" cy="146" r="4" fill="#e2e8f0"/>
    `,
  },
  {
    filename: 'hc-sr04-ultrasonic.svg',
    code: 'SEN-HCSR04',
    title: '40kHz Sonar · 2–400cm',
    accent: '#2563eb',
    diagram: `
      <rect x="62" y="68" width="196" height="92" rx="6" fill="#14499e" stroke="#60a5fa" stroke-width="2"/>
      <circle cx="110" cy="114" r="32" fill="#cbd5e1" stroke="#64748b" stroke-width="3"/>
      <circle cx="110" cy="114" r="22" fill="#0f172a"/>
      <circle cx="110" cy="114" r="8" fill="#94a3b8"/>
      <circle cx="210" cy="114" r="32" fill="#cbd5e1" stroke="#64748b" stroke-width="3"/>
      <circle cx="210" cy="114" r="22" fill="#0f172a"/>
      <circle cx="210" cy="114" r="8" fill="#94a3b8"/>
      <rect x="148" y="76" width="24" height="10" rx="4" fill="#e2e8f0"/>
      <rect x="144" y="158" width="32" height="16" fill="#1e293b"/>
    `,
  },
  {
    filename: 'dht22-temp-humidity.svg',
    code: 'SEN-DHT22',
    title: '±0.5°C · 0–100% RH',
    accent: '#0ea5e9',
    diagram: `
      <rect x="116" y="42" width="88" height="26" rx="4" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>
      <circle cx="160" cy="54" r="7" fill="#0f172a"/>
      <rect x="112" y="64" width="96" height="104" rx="4" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
      <g fill="#334155">
        <rect x="124" y="78" width="20" height="16" rx="1"/>
        <rect x="150" y="78" width="20" height="16" rx="1"/>
        <rect x="176" y="78" width="20" height="16" rx="1"/>
        <rect x="124" y="102" width="20" height="16" rx="1"/>
        <rect x="150" y="102" width="20" height="16" rx="1"/>
        <rect x="176" y="102" width="20" height="16" rx="1"/>
        <rect x="124" y="126" width="20" height="16" rx="1"/>
        <rect x="150" y="126" width="20" height="16" rx="1"/>
        <rect x="176" y="126" width="20" height="16" rx="1"/>
      </g>
      <path d="M134 168 v24 M151 168 v24 M169 168 v24 M186 168 v24" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
    `,
  },
  {
    filename: 'ne555-timer-ic.svg',
    code: 'IC-NE555P',
    title: 'DIP-8 Precision Timer',
    accent: '#64748b',
    diagram: `
      <g stroke="#cbd5e1" stroke-width="6" stroke-linecap="round">
        <line x1="112" y1="68" x2="112" y2="162"/>
        <line x1="144" y1="68" x2="144" y2="162"/>
        <line x1="176" y1="68" x2="176" y2="162"/>
        <line x1="208" y1="68" x2="208" y2="162"/>
      </g>
      <rect x="92" y="84" width="136" height="62" rx="4" fill="#1e2024" stroke="#475569" stroke-width="2"/>
      <path d="M92 104 a11 11 0 0 1 0 22" fill="#0f172a" stroke="#64748b" stroke-width="1.5"/>
      <circle cx="110" cy="130" r="4" fill="#94a3b8"/>
      <text x="160" y="120" text-anchor="middle" fill="#cbd5e1" font-family="monospace" font-size="16" font-weight="bold">NE555P</text>
    `,
  },
  {
    filename: 'resistor-1k-pack.svg',
    code: 'RES-1K-14W',
    title: '1kΩ ±5% · 0.25W Axial',
    accent: '#d97706',
    diagram: `
      <line x1="44" y1="115" x2="276" y2="115" stroke="#94a3b8" stroke-width="6" stroke-linecap="round"/>
      <rect x="86" y="91" width="148" height="48" rx="18" fill="#d9be93" stroke="#b48a5a" stroke-width="2"/>
      <rect x="108" y="91" width="14" height="48" fill="#5c3317"/>
      <rect x="134" y="91" width="14" height="48" fill="#111827"/>
      <rect x="160" y="91" width="14" height="48" fill="#dc2626"/>
      <rect x="198" y="91" width="14" height="48" fill="#d9a83e"/>
    `,
  },
  {
    filename: 'lm2596-buck-converter.svg',
    code: 'PWR-LM2596',
    title: '3A Step-Down · 1.25–35V',
    accent: '#2563eb',
    diagram: `
      <rect x="64" y="68" width="192" height="94" rx="5" fill="#14499e" stroke="#60a5fa" stroke-width="2"/>
      <circle cx="184" cy="108" r="24" fill="#2b2e33" stroke="#b86835" stroke-width="7"/>
      <circle cx="184" cy="108" r="10" fill="#14499e"/>
      <circle cx="96" cy="96" r="16" fill="#1e293b" stroke="#cbd5e1" stroke-width="2.5"/>
      <circle cx="224" cy="136" r="16" fill="#1e293b" stroke="#cbd5e1" stroke-width="2.5"/>
      <rect x="122" y="114" width="32" height="32" rx="2" fill="#111827" stroke="#94a3b8" stroke-width="1.5"/>
      <rect x="116" y="76" width="34" height="18" rx="2" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.5"/>
      <circle cx="124" cy="85" r="4" fill="#eab308"/>
    `,
  },
  {
    filename: 'l298n-motor-driver.svg',
    code: 'DRV-L298N',
    title: 'Dual H-Bridge · 2A / Ch',
    accent: '#dc2626',
    diagram: `
      <rect x="78" y="42" width="164" height="146" rx="5" fill="#a61c1c" stroke="#f87171" stroke-width="2"/>
      <rect x="114" y="48" width="92" height="46" rx="2" fill="#17191d" stroke="#475569" stroke-width="1.5"/>
      <g stroke="#334155" stroke-width="4">
        <line x1="126" y1="50" x2="126" y2="92"/>
        <line x1="143" y1="50" x2="143" y2="92"/>
        <line x1="160" y1="50" x2="160" y2="92"/>
        <line x1="177" y1="50" x2="177" y2="92"/>
        <line x1="194" y1="50" x2="194" y2="92"/>
      </g>
      <rect x="82" y="106" width="24" height="42" rx="2" fill="#1e66d0"/>
      <rect x="214" y="106" width="24" height="42" rx="2" fill="#1e66d0"/>
      <rect x="110" y="160" width="54" height="22" rx="2" fill="#1e66d0"/>
      <circle cx="136" cy="126" r="14" fill="#111827" stroke="#cbd5e1" stroke-width="2"/>
    `,
  },
  {
    filename: 'sg90-micro-servo.svg',
    code: 'ACT-SG90',
    title: '1.8kg·cm · 180° PWM',
    accent: '#2563eb',
    diagram: `
      <rect x="96" y="76" width="128" height="20" rx="3" fill="#1c64d4"/>
      <rect x="114" y="64" width="92" height="96" rx="4" fill="#2563eb" stroke="#60a5fa" stroke-width="2"/>
      <circle cx="176" cy="54" r="20" fill="#1d4ed8"/>
      <rect x="166" y="34" width="66" height="16" rx="8" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
      <circle cx="176" cy="42" r="5" fill="#94a3b8"/>
      <path d="M114 144 h-44" stroke="#f97316" stroke-width="4"/>
      <path d="M114 148 h-44" stroke="#dc2626" stroke-width="4"/>
      <path d="M114 152 h-44" stroke="#78350f" stroke-width="4"/>
    `,
  },
  {
    filename: 'breadboard-830-point.svg',
    code: 'PRT-BB830',
    title: '830 Tie-Points · 2.54mm',
    accent: '#10b981',
    diagram: `
      <rect x="44" y="66" width="232" height="98" rx="5" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
      <line x1="54" y1="74" x2="266" y2="74" stroke="#ef4444" stroke-width="2.5"/>
      <line x1="54" y1="84" x2="266" y2="84" stroke="#2563eb" stroke-width="2.5"/>
      <rect x="44" y="111" width="232" height="8" fill="#cbd5e1"/>
      <line x1="54" y1="146" x2="266" y2="146" stroke="#ef4444" stroke-width="2.5"/>
      <line x1="54" y1="156" x2="266" y2="156" stroke="#2563eb" stroke-width="2.5"/>
      <g fill="#334155">
        <rect x="60" y="92" width="200" height="14" rx="2" opacity="0.35"/>
        <rect x="60" y="124" width="200" height="14" rx="2" opacity="0.35"/>
      </g>
    `,
  },
  {
    filename: 'digital-multimeter.svg',
    code: 'TST-DMM830',
    title: 'AC/DC V · A · Ω · Continuity',
    accent: '#eab308',
    diagram: `
      <rect x="108" y="34" width="104" height="162" rx="12" fill="#eab308" stroke="#ca8a04" stroke-width="2"/>
      <rect x="116" y="42" width="88" height="146" rx="8" fill="#1e2024"/>
      <rect x="126" y="52" width="68" height="36" rx="3" fill="#8ea38b" stroke="#475569" stroke-width="1.5"/>
      <text x="160" y="76" text-anchor="middle" fill="#0f172a" font-family="monospace" font-size="16" font-weight="bold">05.00V</text>
      <circle cx="160" cy="122" r="24" fill="#334155" stroke="#64748b" stroke-width="2"/>
      <line x1="146" y1="108" x2="174" y2="136" stroke="#eab308" stroke-width="5" stroke-linecap="round"/>
      <circle cx="134" cy="168" r="7" fill="#dc2626" stroke="#cbd5e1" stroke-width="1.5"/>
      <circle cx="160" cy="168" r="7" fill="#0f172a" stroke="#cbd5e1" stroke-width="1.5"/>
      <circle cx="186" cy="168" r="7" fill="#dc2626" stroke="#cbd5e1" stroke-width="1.5"/>
    `,
  },
  {
    filename: 'led-5mm-kit.svg',
    code: 'OPT-LED5MM',
    title: '5mm Diffused · R/G/Y/B',
    accent: '#10b981',
    diagram: `
      <g>
        <line x1="76" y1="115" x2="76" y2="172" stroke="#94a3b8" stroke-width="3.5"/>
        <line x1="90" y1="115" x2="90" y2="158" stroke="#94a3b8" stroke-width="3.5"/>
        <path d="M68 115 v-26 a15 15 0 0 1 30 0 v26 z" fill="#ef4444" opacity="0.9"/>
      </g>
      <g>
        <line x1="128" y1="115" x2="128" y2="172" stroke="#94a3b8" stroke-width="3.5"/>
        <line x1="142" y1="115" x2="142" y2="158" stroke="#94a3b8" stroke-width="3.5"/>
        <path d="M120 115 v-26 a15 15 0 0 1 30 0 v26 z" fill="#f59e0b" opacity="0.9"/>
      </g>
      <g>
        <line x1="180" y1="115" x2="180" y2="172" stroke="#94a3b8" stroke-width="3.5"/>
        <line x1="194" y1="115" x2="194" y2="158" stroke="#94a3b8" stroke-width="3.5"/>
        <path d="M172 115 v-26 a15 15 0 0 1 30 0 v26 z" fill="#10b981" opacity="0.9"/>
      </g>
      <g>
        <line x1="232" y1="115" x2="232" y2="172" stroke="#94a3b8" stroke-width="3.5"/>
        <line x1="246" y1="115" x2="246" y2="158" stroke="#94a3b8" stroke-width="3.5"/>
        <path d="M224 115 v-26 a15 15 0 0 1 30 0 v26 z" fill="#3b82f6" opacity="0.9"/>
      </g>
    `,
  },
];

function buildSvg(spec: ThumbSpec): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" width="320" height="220">
  <defs>
    <pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse">
      <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#27272a" stroke-width="0.6" opacity="0.45"/>
    </pattern>
  </defs>
  <rect width="320" height="220" fill="#111216"/>
  <rect width="320" height="220" fill="url(#grid)"/>
  <rect x="8" y="8" width="304" height="204" rx="6" fill="none" stroke="#27272a" stroke-width="1"/>
  <text x="18" y="26" fill="#f59e0b" font-family="monospace" font-size="11" font-weight="bold">${spec.code}</text>
  <text x="302" y="26" text-anchor="end" fill="#71717a" font-family="monospace" font-size="10">VOLTLAB 3D</text>
  ${spec.diagram}
  <text x="18" y="202" fill="#a1a1aa" font-family="monospace" font-size="10.5">${spec.title}</text>
</svg>`;
}

function main() {
  fs.mkdirSync(THUMB_DIR, { recursive: true });
  for (const item of THUMBNAILS) {
    const outPath = path.join(THUMB_DIR, item.filename);
    fs.writeFileSync(outPath, buildSvg(item), 'utf8');
  }
  console.log(`Generated ${THUMBNAILS.length} technical SVG thumbnails.`);
}

main();
