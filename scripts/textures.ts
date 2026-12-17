import sharp from 'sharp';

async function svgToPng(svg: string): Promise<Buffer> {
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}

export async function makeArduinoUnoPcbTexture(): Promise<Buffer> {
  const pinsTop = ['SCL', 'SDA', 'AREF', 'GND', '13', '12', '~11', '~10', '~9', '8', '7', '~6', '~5', '4', '~3', '2', 'TX1', 'RX0'];
  const pinsBot = ['IOREF', 'RST', '3.3V', '5V', 'GND', 'GND', 'Vin', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'];

  const topLabels = pinsTop
    .map((lbl, i) => {
      const x = 235 + i * 38;
      return `<circle cx="${x}" cy="46" r="10" fill="#d9a83e"/><circle cx="${x}" cy="46" r="5" fill="#091f26"/><text x="${x}" y="82" text-anchor="middle" fill="#f8fafc" font-family="Consolas, monospace" font-size="14" font-weight="bold">${lbl}</text>`;
    })
    .join('');

  const botLabels = pinsBot
    .map((lbl, i) => {
      const x = 355 + i * 38;
      return `<circle cx="${x}" cy="750" r="10" fill="#d9a83e"/><circle cx="${x}" cy="750" r="5" fill="#091f26"/><text x="${x}" y="724" text-anchor="middle" fill="#f8fafc" font-family="Consolas, monospace" font-size="14" font-weight="bold">${lbl}</text>`;
    })
    .join('');

  return svgToPng(`<svg width="1024" height="795" xmlns="http://www.w3.org/2000/svg">
    <rect width="1024" height="795" fill="#006b76"/>
    <!-- Subtle copper PCB traces under solder mask -->
    <g stroke="#00838f" stroke-width="4" fill="none" opacity="0.65">
      <path d="M235 46 V140 L380 280 H600"/>
      <path d="M311 46 V160 L440 290 H640"/>
      <path d="M425 46 V185 L510 270 H720"/>
      <path d="M539 46 V200 L560 220 V450"/>
      <path d="M620 450 H850 V750"/>
      <path d="M469 750 V620 L550 540"/>
      <path d="M583 750 V610 L620 570"/>
      <path d="M180 220 H320 L380 280"/>
    </g>
    <!-- White silkscreen border & branding -->
    <rect x="18" y="18" width="988" height="759" rx="12" fill="none" stroke="#e2f1f3" stroke-width="3" opacity="0.7"/>
    <rect x="550" y="145" width="235" height="92" rx="8" fill="none" stroke="#ffffff" stroke-width="3"/>
    <text x="668" y="188" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="38" font-weight="bold">UNO</text>
    <text x="668" y="218" text-anchor="middle" fill="#e2f1f3" font-family="Consolas, monospace" font-size="18" font-weight="bold">R3 · ATMEGA328P</text>
    <text x="580" y="114" fill="#ffffff" font-family="Consolas, monospace" font-size="16" font-weight="bold">DIGITAL (PWM ~)</text>
    <text x="410" y="692" fill="#ffffff" font-family="Consolas, monospace" font-size="15" font-weight="bold">POWER</text>
    <text x="690" y="692" fill="#ffffff" font-family="Consolas, monospace" font-size="15" font-weight="bold">ANALOG IN</text>
    <text x="120" y="102" fill="#ffffff" font-family="Consolas, monospace" font-size="15" font-weight="bold">RESET</text>
    <text x="860" y="215" fill="#ffffff" font-family="Consolas, monospace" font-size="15" font-weight="bold">ON</text>
    <text x="410" y="210" fill="#ffffff" font-family="Consolas, monospace" font-size="14">TX  RX  L</text>
    <text x="905" y="425" fill="#ffffff" font-family="Consolas, monospace" font-size="14" transform="rotate(-90 905 425)">ICSP</text>
    ${topLabels}
    ${botLabels}
  </svg>`);
}

export async function makeEsp32PcbTexture(): Promise<Buffer> {
  const topPins = ['3V3', 'EN', 'VP', 'VN', 'D34', 'D35', 'D32', 'D33', 'D25', 'D26', 'D27', 'D14', 'D12', 'GND', 'D13'];
  const botPins = ['VIN', 'GND', 'D15', 'D2', 'D4', 'RX2', 'TX2', 'D5', 'D18', 'D19', 'D21', 'RX0', 'TX0', 'D22', 'D23'];

  const renderRow = (list: string[], yPad: number, yTxt: number) =>
    list
      .map((lbl, i) => {
        const x = 148 + i * 48.2;
        return `<circle cx="${x}" cy="${yPad}" r="11" fill="#d9a83e"/><circle cx="${x}" cy="${yPad}" r="5.5" fill="#121418"/><text x="${x}" y="${yTxt}" text-anchor="middle" fill="#e2e8f0" font-family="Consolas, monospace" font-size="15" font-weight="bold">${lbl}</text>`;
      })
      .join('');

  return svgToPng(`<svg width="1024" height="530" xmlns="http://www.w3.org/2000/svg">
    <rect width="1024" height="530" fill="#14161b"/>
    <g stroke="#222630" stroke-width="3" fill="none">
      <path d="M148 36 V130 L320 200 H550"/>
      <path d="M292 36 V150 L420 220 H580"/>
      <path d="M196 494 V400 L350 320 H560"/>
      <path d="M437 494 V380 L500 320"/>
    </g>
    <rect x="14" y="14" width="996" height="502" rx="10" fill="none" stroke="#94a3b8" stroke-width="2" opacity="0.4"/>
    <text x="360" y="255" fill="#f8fafc" font-family="Consolas, monospace" font-size="22" font-weight="bold">ESP32 DEVKIT V1</text>
    <text x="360" y="282" fill="#94a3b8" font-family="Consolas, monospace" font-size="14">WIFI + BLE · 3.3V LOGIC</text>
    <text x="125" y="116" fill="#e2e8f0" font-family="Consolas, monospace" font-size="14" font-weight="bold">EN</text>
    <text x="115" y="422" fill="#e2e8f0" font-family="Consolas, monospace" font-size="14" font-weight="bold">BOOT</text>
    ${renderRow(topPins, 36, 74)}
    ${renderRow(botPins, 494, 466)}
  </svg>`);
}

export async function makeHcSr04PcbTexture(): Promise<Buffer> {
  return svgToPng(`<svg width="1024" height="455" xmlns="http://www.w3.org/2000/svg">
    <rect width="1024" height="455" fill="#12479b"/>
    <g stroke="#1d5bc0" stroke-width="4" fill="none">
      <path d="M260 227 H480 V380"/>
      <path d="M760 227 H544 V380"/>
      <path d="M512 90 V220"/>
    </g>
    <rect x="16" y="16" width="992" height="423" rx="12" fill="none" stroke="#dbeafe" stroke-width="3" opacity="0.8"/>
    <circle cx="62" cy="62" r="18" fill="#d9a83e"/><circle cx="62" cy="62" r="9" fill="#0b1d3a"/>
    <circle cx="962" cy="62" r="18" fill="#d9a83e"/><circle cx="962" cy="62" r="9" fill="#0b1d3a"/>
    <circle cx="62" cy="393" r="18" fill="#d9a83e"/><circle cx="62" cy="393" r="9" fill="#0b1d3a"/>
    <circle cx="962" cy="393" r="18" fill="#d9a83e"/><circle cx="962" cy="393" r="9" fill="#0b1d3a"/>
    <text x="512" y="198" text-anchor="middle" fill="#ffffff" font-family="Consolas, monospace" font-size="32" font-weight="bold">HC-SR04</text>
    <text x="110" y="340" fill="#ffffff" font-family="Consolas, monospace" font-size="38" font-weight="bold">T</text>
    <text x="890" y="340" fill="#ffffff" font-family="Consolas, monospace" font-size="38" font-weight="bold">R</text>
    <text x="415" y="425" fill="#ffffff" font-family="Consolas, monospace" font-size="22" font-weight="bold">VCC  Trig  Echo  Gnd</text>
  </svg>`);
}

export async function makeTransducerMeshTexture(): Promise<Buffer> {
  return svgToPng(`<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="hex" width="24" height="24" patternUnits="userSpaceOnUse">
        <circle cx="12" cy="12" r="7.5" fill="#0c0e12"/>
        <circle cx="0" cy="0" r="7.5" fill="#0c0e12"/>
        <circle cx="24" cy="0" r="7.5" fill="#0c0e12"/>
        <circle cx="0" cy="24" r="7.5" fill="#0c0e12"/>
        <circle cx="24" cy="24" r="7.5" fill="#0c0e12"/>
      </pattern>
    </defs>
    <rect width="512" height="512" fill="#9ca3af"/>
    <circle cx="256" cy="256" r="245" fill="url(#hex)"/>
    <circle cx="256" cy="256" r="244" fill="none" stroke="#d1d5db" stroke-width="18"/>
  </svg>`);
}

export async function makeIcLabelTexture(line1: string, line2: string): Promise<Buffer> {
  return svgToPng(`<svg width="512" height="256" xmlns="http://www.w3.org/2000/svg">
    <rect width="512" height="256" fill="#1c1e22"/>
    <circle cx="52" cy="196" r="14" fill="#2c3038"/>
    <text x="268" y="118" text-anchor="middle" fill="#cbd5e1" font-family="Consolas, monospace" font-size="44" font-weight="bold" letter-spacing="3">${line1}</text>
    <text x="268" y="168" text-anchor="middle" fill="#94a3b8" font-family="Consolas, monospace" font-size="26" letter-spacing="2">${line2}</text>
  </svg>`);
}

export async function makeResistorTexture(): Promise<Buffer> {
  // LatheGeometry UVs wrap V along profile (bottom to top).
  return svgToPng(`<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
    <rect width="512" height="512" fill="#d9be93"/>
    <!-- Subtle ceramic grain -->
    <rect width="512" height="512" fill="#c7a97b" opacity="0.16"/>
    <!-- 4-Band Color Code: Brown (1), Black (0), Red (x100), Gold (±5%) -->
    <rect x="0" y="95" width="512" height="44" fill="#5c3317"/>
    <rect x="0" y="175" width="512" height="40" fill="#111317"/>
    <rect x="0" y="250" width="512" height="40" fill="#dc2626"/>
    <rect x="0" y="368" width="512" height="44" fill="#d9a83e"/>
  </svg>`);
}

export async function makeLm2596PcbTexture(): Promise<Buffer> {
  return svgToPng(`<svg width="1024" height="500" xmlns="http://www.w3.org/2000/svg">
    <rect width="1024" height="500" fill="#14499e"/>
    <rect x="14" y="14" width="996" height="472" rx="10" fill="none" stroke="#dbeafe" stroke-width="3" opacity="0.7"/>
    <text x="45" y="105" fill="#ffffff" font-family="Consolas, monospace" font-size="28" font-weight="bold">IN+</text>
    <text x="45" y="415" fill="#ffffff" font-family="Consolas, monospace" font-size="28" font-weight="bold">IN-</text>
    <text x="915" y="105" fill="#ffffff" font-family="Consolas, monospace" font-size="28" font-weight="bold">OUT+</text>
    <text x="915" y="415" fill="#ffffff" font-family="Consolas, monospace" font-size="28" font-weight="bold">OUT-</text>
    <text x="512" y="468" text-anchor="middle" fill="#ffffff" font-family="Consolas, monospace" font-size="24" font-weight="bold">LM2596S DC-DC BUCK · 3A</text>
  </svg>`);
}

export async function makeL298nPcbTexture(): Promise<Buffer> {
  return svgToPng(`<svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg">
    <rect width="1024" height="1024" fill="#a61c1c"/>
    <rect x="18" y="18" width="988" height="988" rx="14" fill="none" stroke="#fee2e2" stroke-width="3" opacity="0.75"/>
    <text x="512" y="92" text-anchor="middle" fill="#ffffff" font-family="Consolas, monospace" font-size="36" font-weight="bold">L298N DUAL H-BRIDGE</text>
    <text x="45" y="480" fill="#ffffff" font-family="Consolas, monospace" font-size="26" font-weight="bold" transform="rotate(-90 45 480)">OUT1   OUT2</text>
    <text x="980" y="610" fill="#ffffff" font-family="Consolas, monospace" font-size="26" font-weight="bold" transform="rotate(-90 980 610)">OUT3   OUT4</text>
    <text x="200" y="965" fill="#ffffff" font-family="Consolas, monospace" font-size="24" font-weight="bold">12V   GND   5V</text>
    <text x="595" y="965" fill="#ffffff" font-family="Consolas, monospace" font-size="22" font-weight="bold">ENA IN1 IN2 IN3 IN4 ENB</text>
  </svg>`);
}

export async function makeSg90LabelTexture(): Promise<Buffer> {
  return svgToPng(`<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
    <rect width="512" height="512" fill="#1c64d4"/>
    <rect x="34" y="110" width="444" height="290" rx="14" fill="#0f172a"/>
    <rect x="48" y="124" width="416" height="262" rx="10" fill="none" stroke="#38bdf8" stroke-width="4"/>
    <text x="256" y="210" text-anchor="middle" fill="#f8fafc" font-family="Arial, sans-serif" font-size="48" font-weight="bold">SG90</text>
    <text x="256" y="270" text-anchor="middle" fill="#38bdf8" font-family="Consolas, monospace" font-size="30" font-weight="bold">Micro Servo 9g</text>
    <text x="256" y="330" text-anchor="middle" fill="#cbd5e1" font-family="Consolas, monospace" font-size="22">4.8-6V · 180° PWM</text>
  </svg>`);
}

export async function makeBreadboardTopTexture(): Promise<Buffer> {
  let holes = '';
  // 63 columns of A-E and F-J tie-points
  for (let col = 0; col < 63; col++) {
    const x = 66 + col * 30.4;
    for (let row = 0; row < 5; row++) {
      const yTop = 192 + row * 28;
      const yBot = 398 + row * 28;
      holes += `<rect x="${x - 6}" y="${yTop - 6}" width="12" height="12" rx="1.5" fill="#181a1f"/>`;
      holes += `<rect x="${x - 6}" y="${yBot - 6}" width="12" height="12" rx="1.5" fill="#181a1f"/>`;
    }
  }
  // Power rail holes (10 groups of 5)
  for (let grp = 0; grp < 10; grp++) {
    for (let i = 0; i < 5; i++) {
      const x = 115 + grp * 186 + i * 30.4;
      for (const y of [56, 98, 584, 626]) {
        holes += `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" rx="1.5" fill="#181a1f"/>`;
      }
    }
  }
  return svgToPng(`<svg width="2048" height="682" xmlns="http://www.w3.org/2000/svg">
    <rect width="2048" height="682" fill="#f1f3f6"/>
    <!-- Power rail stripes -->
    <line x1="56" y1="36" x2="1992" y2="36" stroke="#dc2626" stroke-width="5"/>
    <line x1="56" y1="118" x2="1992" y2="118" stroke="#2563eb" stroke-width="5"/>
    <line x1="56" y1="564" x2="1992" y2="564" stroke="#dc2626" stroke-width="5"/>
    <line x1="56" y1="646" x2="1992" y2="646" stroke="#2563eb" stroke-width="5"/>
    <text x="28" y="64" fill="#dc2626" font-family="Consolas, monospace" font-size="24" font-weight="bold">+</text>
    <text x="28" y="106" fill="#2563eb" font-family="Consolas, monospace" font-size="24" font-weight="bold">-</text>
    <text x="28" y="592" fill="#dc2626" font-family="Consolas, monospace" font-size="24" font-weight="bold">+</text>
    <text x="28" y="634" fill="#2563eb" font-family="Consolas, monospace" font-size="24" font-weight="bold">-</text>
    <!-- Center DIP trench -->
    <rect x="0" y="330" width="2048" height="34" fill="#d8dde6"/>
    <text x="26" y="200" fill="#475569" font-family="Consolas, monospace" font-size="18" font-weight="bold">A</text>
    <text x="26" y="312" fill="#475569" font-family="Consolas, monospace" font-size="18" font-weight="bold">E</text>
    <text x="26" y="406" fill="#475569" font-family="Consolas, monospace" font-size="18" font-weight="bold">F</text>
    <text x="26" y="518" fill="#475569" font-family="Consolas, monospace" font-size="18" font-weight="bold">J</text>
    ${holes}
  </svg>`);
}

export async function makeMultimeterFaceTexture(): Promise<Buffer> {
  return svgToPng(`<svg width="1024" height="1960" xmlns="http://www.w3.org/2000/svg">
    <rect width="1024" height="1960" fill="#181b20"/>
    <!-- LCD Bezel & Display -->
    <rect x="112" y="130" width="800" height="440" rx="22" fill="#0f1115" stroke="#334155" stroke-width="6"/>
    <rect x="152" y="170" width="720" height="360" rx="12" fill="#8ea38b"/>
    <text x="190" y="226" fill="#1e293b" font-family="Consolas, monospace" font-size="34" font-weight="bold">DC AUTO</text>
    <text x="820" y="420" text-anchor="end" fill="#0f172a" font-family="Consolas, monospace" font-size="168" font-weight="bold">05.00</text>
    <text x="820" y="492" text-anchor="end" fill="#1e293b" font-family="Consolas, monospace" font-size="44" font-weight="bold">VOLTS</text>

    <!-- Model Label -->
    <text x="512" y="655" text-anchor="middle" fill="#f59e0b" font-family="Consolas, monospace" font-size="40" font-weight="bold">VOLTLAB DMM-830</text>
    <text x="512" y="705" text-anchor="middle" fill="#94a3b8" font-family="Consolas, monospace" font-size="24">CAT II 600V · 10A FUSED</text>

    <!-- Rotary Dial Markings -->
    <circle cx="512" cy="1080" r="320" fill="none" stroke="#334155" stroke-width="4"/>
    <text x="512" y="742" text-anchor="middle" fill="#f8fafc" font-family="Consolas, monospace" font-size="30" font-weight="bold">OFF</text>
    <text x="720" y="810" fill="#ef4444" font-family="Consolas, monospace" font-size="28" font-weight="bold">600V~</text>
    <text x="825" y="960" fill="#ef4444" font-family="Consolas, monospace" font-size="28" font-weight="bold">200V~</text>
    <text x="845" y="1120" fill="#38bdf8" font-family="Consolas, monospace" font-size="28" font-weight="bold">10A</text>
    <text x="760" y="1310" fill="#10b981" font-family="Consolas, monospace" font-size="28" font-weight="bold">CONT</text>
    <text x="512" y="1438" text-anchor="middle" fill="#f59e0b" font-family="Consolas, monospace" font-size="28" font-weight="bold">20kΩ</text>
    <text x="200" y="1310" fill="#f59e0b" font-family="Consolas, monospace" font-size="28" font-weight="bold">2MΩ</text>
    <text x="125" y="1120" fill="#f8fafc" font-family="Consolas, monospace" font-size="28" font-weight="bold">20V⎓</text>
    <text x="145" y="960" fill="#f8fafc" font-family="Consolas, monospace" font-size="28" font-weight="bold">200V⎓</text>
    <text x="245" y="810" fill="#f8fafc" font-family="Consolas, monospace" font-size="28" font-weight="bold">600V⎓</text>

    <!-- Jack Labels -->
    <text x="256" y="1645" text-anchor="middle" fill="#ef4444" font-family="Consolas, monospace" font-size="34" font-weight="bold">10A</text>
    <text x="512" y="1645" text-anchor="middle" fill="#cbd5e1" font-family="Consolas, monospace" font-size="34" font-weight="bold">COM</text>
    <text x="768" y="1645" text-anchor="middle" fill="#ef4444" font-family="Consolas, monospace" font-size="34" font-weight="bold">VΩmA</text>
  </svg>`);
}

export async function makeDht22FrontTexture(): Promise<Buffer> {
  return svgToPng(`<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
    <rect width="512" height="512" fill="#f4f5f7"/>
    <text x="256" y="458" text-anchor="middle" fill="#334155" font-family="Consolas, monospace" font-size="38" font-weight="bold">AM2302 · DHT22</text>
  </svg>`);
}
