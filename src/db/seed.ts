import bcrypt from 'bcryptjs';
import { eq, sql } from 'drizzle-orm';
import { db } from './index';
import {
  users,
  categories,
  products,
  orders,
  orderItems,
  contactMessages,
} from './schema';
import type { HotspotItem, SpecsMap } from '../types/voltlab';
import { EXTRA_PRODUCTS } from './extra-products';

interface ParentSeed {
  name: string;
  slug: string;
  description: string;
  subcategories: Array<{ name: string; slug: string; description: string }>;
}

const TAXONOMY: ParentSeed[] = [
  {
    name: 'BOARDS & PROGRAMMERS',
    slug: 'boards-and-programmers',
    description:
      'Microcontroller development boards, Wi-Fi/BLE SoCs, FPGA trainers, and USB in-circuit programmers.',
    subcategories: [
      { name: 'Arduino Boards', slug: 'arduino-boards', description: 'AVR and ARM-based open-source prototyping boards.' },
      { name: 'Raspberry Pi Boards', slug: 'raspberry-pi-boards', description: 'Single-board Linux computers and RP2040 boards.' },
      { name: 'ESP32 & ESP8266 Boards', slug: 'esp32-esp8266-boards', description: 'Dual-core Wi-Fi and Bluetooth IoT development modules.' },
      { name: 'Development Boards', slug: 'development-boards', description: 'General-purpose evaluation and breakout boards.' },
      { name: 'Microcontroller Boards', slug: 'microcontroller-boards', description: 'STM32, PIC, and AVR bare-metal MCU carrier boards.' },
      { name: 'FPGA & CPLD Boards', slug: 'fpga-cpld-boards', description: 'Programmable logic boards for Verilog/VHDL digital design labs.' },
      { name: 'USB Programmers & Debuggers', slug: 'usb-programmers-debuggers', description: 'USBasp, ST-Link, FTDI, and JTAG/SWD adapters.' },
    ],
  },
  {
    name: 'SENSORS & MODULES',
    slug: 'sensors-and-modules',
    description:
      'Calibrated environmental, distance, inertial, optical, power-monitoring, and RF telemetry sensors.',
    subcategories: [
      { name: 'Temperature & Humidity Sensors', slug: 'temperature-humidity-sensors', description: 'Digital capacitive and thermistor climate modules.' },
      { name: 'Ultrasonic & IR Sensors', slug: 'ultrasonic-ir-sensors', description: 'Time-of-flight sonar and infrared obstacle sensors.' },
      { name: 'Motion & Proximity Sensors', slug: 'motion-proximity-sensors', description: '6-axis IMUs, PIR detectors, and Hall-effect switches.' },
      { name: 'Gas & Smoke Sensors', slug: 'gas-smoke-sensors', description: 'MQ-series chemoresistive air quality and gas modules.' },
      { name: 'Pressure & Force Sensors', slug: 'pressure-force-sensors', description: 'Barometric MEMS, load cells, and FSR pads.' },
      { name: 'Light & Color Sensors', slug: 'light-color-sensors', description: 'LDRs, lux meters, and RGB spectral breakout boards.' },
      { name: 'Current & Voltage Sensors', slug: 'current-voltage-sensors', description: 'Hall-effect current sensors and I2C power monitors.' },
      { name: 'GPS & GSM Modules', slug: 'gps-gsm-modules', description: 'GNSS positioning receivers and cellular telemetry modems.' },
    ],
  },
  {
    name: 'ELECTRONIC COMPONENTS',
    slug: 'electronic-components',
    description:
      'Passive RLC parts, discrete semiconductors, timing/logic ICs, optoelectronics, and quartz crystals.',
    subcategories: [
      { name: 'Resistors', slug: 'resistors', description: 'Carbon film, metal film 1%, and precision wirewound resistors.' },
      { name: 'Capacitors', slug: 'capacitors', description: 'Ceramic disc, electrolytic, and film decoupling capacitors.' },
      { name: 'Inductors', slug: 'inductors', description: 'Toroidal chokes, axial coils, and SMD power inductors.' },
      { name: 'Diodes & Rectifiers', slug: 'diodes-rectifiers', description: 'Schottky, Zener, flyback, and bridge rectifier diodes.' },
      { name: 'Transistors & MOSFETs', slug: 'transistors-mosfets', description: 'BJT amplifiers and logic-level power MOSFET switches.' },
      { name: 'Integrated Circuits (ICs)', slug: 'integrated-circuits', description: 'Timers, op-amps, 74xx logic gates, and shift registers.' },
      { name: 'LEDs & Optoelectronics', slug: 'leds-optoelectronics', description: 'Through-hole LEDs, 7-segment displays, and optocouplers.' },
      { name: 'Crystals & Oscillators', slug: 'crystals-oscillators', description: 'Quartz resonators and clock oscillator cans.' },
    ],
  },
  {
    name: 'POWER SUPPLY',
    slug: 'power-supply',
    description:
      'Regulated AC-DC bench adapters, high-efficiency buck/boost converters, LDOs, and Li-ion BMS.',
    subcategories: [
      { name: 'AC-DC Power Supplies', slug: 'ac-dc-power-supplies', description: 'Isolated 5V/12V benchtop and wall power adapters.' },
      { name: 'DC-DC Converters', slug: 'dc-dc-converters', description: 'Switched-mode buck, boost, and buck-boost modules.' },
      { name: 'Voltage Regulators', slug: 'voltage-regulators', description: 'Linear 78xx and AMS1117 low-dropout regulators.' },
      { name: 'Batteries & Battery Holders', slug: 'batteries-battery-holders', description: '18650 cells, LiPo packs, and AA snap holders.' },
      { name: 'Battery Chargers & BMS', slug: 'battery-chargers-bms', description: 'TP4056 USB-C chargers and multi-cell protection boards.' },
    ],
  },
  {
    name: 'ROBOTICS',
    slug: 'robotics',
    description:
      'Geared DC actuators, PWM servos, stepper motors, dual H-bridge drivers, and chassis hardware.',
    subcategories: [
      { name: 'DC Motors & Gear Motors', slug: 'dc-motors-gear-motors', description: 'BO motors, N20 micro gear motors, and encoder motors.' },
      { name: 'Servo & Stepper Motors', slug: 'servo-stepper-motors', description: 'Micro/high-torque servos and NEMA-17 steppers.' },
      { name: 'Motor Drivers', slug: 'motor-drivers', description: 'H-bridge, MOSFET, and microstepping driver modules.' },
      { name: 'Robot Chassis & Wheels', slug: 'robot-chassis-wheels', description: 'Acrylic/aluminum robot frames, casters, and rubber tires.' },
      { name: 'Robotic Arms & Accessories', slug: 'robotic-arms-accessories', description: 'Grippers, brackets, couplings, and pan-tilt kits.' },
    ],
  },
  {
    name: 'TOOLS & CONNECTORS',
    slug: 'tools-and-connectors',
    description:
      'Soldering stations, digital multimeters, jumper leads, solderless breadboards, and enclosures.',
    subcategories: [
      { name: 'Soldering Tools', slug: 'soldering-tools', description: 'Temperature-controlled irons, lead-free solder, and flux.' },
      { name: 'Multimeters & Testing Equipment', slug: 'multimeters-testing-equipment', description: 'Digital multimeters, logic analyzers, and pocket scopes.' },
      { name: 'Wires & Cables', slug: 'wires-cables', description: 'Dupont jumper bundles, silicone hookup wire, and USB data cables.' },
      { name: 'Connectors & Terminals', slug: 'connectors-terminals', description: 'Pin headers, JST sockets, and PCB screw terminal blocks.' },
      { name: 'Breadboards & Prototyping Boards', slug: 'breadboards-prototyping-boards', description: 'Solderless breadboards and double-sided perfboards.' },
      { name: 'Switches, Relays & Fuses', slug: 'switches-relays-fuses', description: 'Tactile buttons, opto-isolated relays, and PTC fuses.' },
      { name: 'PCB Accessories & Enclosures', slug: 'pcb-accessories-enclosures', description: 'Brass standoffs, heatsinks, and ABS project boxes.' },
    ],
  },
];

interface ProductSeed {
  name: string;
  slug: string;
  categorySlug: string;
  sku: string;
  priceCents: number;
  stock: number;
  thumbnailUrl: string;
  modelUrl: string;
  posterUrl: string;
  hotspots: HotspotItem[];
  shortDescription: string;
  learningGuideMarkdown: string;
  specs: SpecsMap;
  featured: boolean;
}

const PRODUCTS: ProductSeed[] = [
  {
    name: 'Arduino Uno R3 (ATmega328P)',
    slug: 'arduino-uno-r3',
    categorySlug: 'arduino-boards',
    sku: 'VL-BRD-001',
    priceCents: 2499,
    stock: 42,
    thumbnailUrl: '/thumbnails/arduino-uno-r3.svg',
    modelUrl: '/models/arduino-uno-r3.glb',
    posterUrl: '/thumbnails/arduino-uno-r3.svg',
    featured: true,
    shortDescription:
      '8-bit AVR microcontroller development board with 14 digital I/O pins, 6 analog inputs, 16 MHz clock, and USB-to-serial bridge.',
    specs: {
      Microcontroller: 'ATmega328P (8-bit AVR)',
      'Operating Voltage': '5 V',
      'Input Voltage (Vin)': '7–12 V DC',
      'Clock Speed': '16 MHz Quartz Crystal',
      'Digital I/O Pins': '14 (6 PWM channels)',
      'Analog Input Pins': '6 (10-bit ADC)',
      'Flash / SRAM': '32 KB / 2 KB',
      Interface: 'USB Type-B (ATmega16U2)',
    },
    hotspots: [
      {
        id: 'mcu',
        label: 'ATmega328P MCU',
        description: '28-pin DIP 8-bit AVR processor running at 16 MHz with 32 KB Flash and 10-bit ADC.',
        position: '0.009m 0.007m 0.008m',
        normal: '0m 1m 0m',
      },
      {
        id: 'usb',
        label: 'USB Type-B Port',
        description: 'Provides 5 V regulated USB bus power and UART serial programming via ATmega16U2.',
        position: '-0.029m 0.012m -0.012m',
        normal: '0m 1m 0m',
      },
      {
        id: 'headers',
        label: 'Digital I/O Headers (D0–D13)',
        description: '14 GPIO lines at 5V CMOS logic; pins 3, 5, 6, 9, 10, 11 support 490/980 Hz PWM.',
        position: '0.006m 0.010m -0.0235m',
        normal: '0m 1m 0m',
      },
      {
        id: 'barrel',
        label: 'DC Barrel Jack (7–12V)',
        description: 'Unregulated external input routed through reverse-polarity diode to the 5V LDO regulator.',
        position: '-0.029m 0.012m 0.016m',
        normal: '0m 1m 0m',
      },
    ],
    learningGuideMarkdown: `### Working Principle
The Arduino Uno R3 pairs the **ATmega328P** RISC microcontroller with an **ATmega16U2** USB-to-UART bridge. When connected via USB, the host computer resets the MCU through a 100 nF DTR capacitor to trigger the **Optiboot** bootloader.

### Key Pinout & Electrical Notes
- **I/O Current Limit**: Max **20 mA** continuous (40 mA absolute max) per GPIO pin; **200 mA** total across VCC/GND.
- **ADC Reference**: Default \`AREF\` = 5 V, giving resolution:
$$V_{LSB} = \\frac{5.0\\text{ V}}{1024} \\approx 4.88\\text{ mV/count}$$
- **PWM Timer Mapping**: Timer0 (D5, D6), Timer1 (D9, D10), Timer2 (D3, D11).`,
  },
  {
    name: 'ESP32 DevKit V1 (Wi-Fi + BLE)',
    slug: 'esp32-devkit-v1',
    categorySlug: 'esp32-esp8266-boards',
    sku: 'VL-BRD-002',
    priceCents: 1299,
    stock: 64,
    thumbnailUrl: '/thumbnails/esp32-devkit-v1.svg',
    modelUrl: '/models/esp32-devkit-v1.glb',
    posterUrl: '/thumbnails/esp32-devkit-v1.svg',
    featured: true,
    shortDescription:
      'Dual-core Tensilica LX6 240 MHz IoT board with integrated 2.4 GHz Wi-Fi, Bluetooth 4.2 BLE, 12-bit SAR ADC, and capacitive touch.',
    specs: {
      SoC: 'ESP-WROOM-32 (Dual-Core 240 MHz)',
      'Logic Voltage': '3.3 V (NOT 5V tolerant)',
      'Input Supply': '5 V via Micro-USB or VIN',
      Connectivity: '802.11 b/g/n Wi-Fi + BLE 4.2',
      'SRAM / Flash': '520 KB SRAM / 4 MB SPI Flash',
      'ADC / DAC': '12-bit SAR ADC, Dual 8-bit DAC',
      Interfaces: 'SPI, I2C, I2S, UART, CAN, PWM',
      Package: '30-Pin Breadboard Header',
    },
    hotspots: [
      {
        id: 'rf-shield',
        label: 'ESP-WROOM-32 RF Shield',
        description: 'FCC-shielded module housing the dual-core MCU, 4 MB SPI flash, and 40 MHz crystal.',
        position: '0.010m 0.005m 0m',
        normal: '0m 1m 0m',
      },
      {
        id: 'antenna',
        label: '2.4 GHz PCB Meander Antenna',
        description: 'Impedance-matched inverted-F trace antenna; keep clear of metal enclosures.',
        position: '0.023m 0.002m 0m',
        normal: '0m 1m 0m',
      },
      {
        id: 'usb-uart',
        label: 'CP2102 Bridge & Micro-USB',
        description: 'Auto-flashes firmware by toggling EN and GPIO0 via RTS/DTR signals.',
        position: '-0.024m 0.004m 0m',
        normal: '0m 1m 0m',
      },
    ],
    learningGuideMarkdown: `### Working Principle
The ESP32 integrates dual **Xtensa LX6** 32-bit cores running FreeRTOS alongside a dedicated Wi-Fi/BLE baseband and ultra-low-power (ULP) coprocessor.

### Pinout & Safety Precautions
- **3.3 V Logic Only**: Never drive ESP32 GPIOs directly with 5 V signals; use a voltage divider or level shifter.
- **Strapping Pins**: \`GPIO0\`, \`GPIO2\`, \`GPIO12\`, and \`GPIO15\` determine boot mode. Avoid heavy external pull-ups/downs on \`GPIO12\`.
- **ADC2 Caveat**: \`ADC2\` channels cannot be read while the Wi-Fi radio is active; use \`ADC1\` (GPIO32–39) for analog sensors.`,
  },
  {
    name: 'HC-SR04 Ultrasonic Distance Sensor',
    slug: 'hc-sr04-ultrasonic',
    categorySlug: 'ultrasonic-ir-sensors',
    sku: 'VL-SEN-003',
    priceCents: 399,
    stock: 95,
    thumbnailUrl: '/thumbnails/hc-sr04-ultrasonic.svg',
    modelUrl: '/models/hc-sr04-ultrasonic.glb',
    posterUrl: '/thumbnails/hc-sr04-ultrasonic.svg',
    featured: true,
    shortDescription:
      'Non-contact 40 kHz sonar ranging module measuring 2 cm to 400 cm with 3 mm resolution and simple Trig/Echo pulse interface.',
    specs: {
      'Operating Voltage': '5 V DC',
      'Quiescent / Active Current': '< 2 mA / 15 mA',
      Frequency: '40 kHz Ultrasonic Burst',
      Range: '2 cm – 400 cm',
      'Measuring Angle': '15° Effective Cone',
      'Trigger Pulse': '10 µs TTL High',
      Dimensions: '45 × 20 × 15 mm',
      Interface: '4-Pin (VCC, Trig, Echo, GND)',
    },
    hotspots: [
      {
        id: 'tx',
        label: '40 kHz Piezo Transmitter (T)',
        description: 'Emits an 8-cycle 40 kHz ultrasonic burst when Trig receives a 10 µs HIGH pulse.',
        position: '-0.013m 0m 0.013m',
        normal: '0m 0m 1m',
      },
      {
        id: 'rx',
        label: 'Ultrasonic Receiver (R)',
        description: 'Captures reflected acoustic wave; Echo stays HIGH for the round-trip time of flight.',
        position: '0.013m 0m 0.013m',
        normal: '0m 0m 1m',
      },
      {
        id: 'pins',
        label: '4-Pin Interface Header',
        description: 'VCC (5V), Trig (Input), Echo (5V Output — divide to 3.3V for ESP32), GND.',
        position: '0m -0.012m 0.002m',
        normal: '0m -1m 0m',
      },
    ],
    learningGuideMarkdown: `### Working Principle
1. Send a **10 µs HIGH pulse** to \`Trig\`.
2. The module transmits eight 40 kHz acoustic pulses and sets \`Echo\` HIGH.
3. Measure \`Echo\` pulse duration $t$ (in microseconds).

### Distance Formula
At 20 °C, speed of sound $v \\approx 343\\text{ m/s} = 0.0343\\text{ cm/µs}$. Because the sound travels to the target and back:
$$d\\text{ (cm)} = \\frac{t\\text{ (µs)} \\times 0.0343}{2}$$`,
  },
  {
    name: 'DHT22 (AM2302) Digital Temp & Humidity Sensor',
    slug: 'dht22-temp-humidity',
    categorySlug: 'temperature-humidity-sensors',
    sku: 'VL-SEN-004',
    priceCents: 649,
    stock: 54,
    thumbnailUrl: '/thumbnails/dht22-temp-humidity.svg',
    modelUrl: '/models/dht22-temp-humidity.glb',
    posterUrl: '/thumbnails/dht22-temp-humidity.svg',
    featured: false,
    shortDescription:
      'Factory-calibrated capacitive humidity and NTC thermistor module outputting 16-bit digital readings over a single-wire bus.',
    specs: {
      'Supply Voltage': '3.3 V – 5.5 V DC',
      'Temperature Range': '-40 °C to +80 °C (±0.5 °C)',
      'Humidity Range': '0 – 100% RH (±2% RH)',
      'Sampling Rate': '0.5 Hz (once every 2 seconds)',
      Interface: 'Single-Wire Bidirectional (requires 4.7k–10kΩ pull-up)',
      'Resolution': '0.1 °C / 0.1% RH',
      'Standby Current': '40 µA',
      Package: '4-Pin SIP Slotted Housing',
    },
    hotspots: [
      {
        id: 'louver',
        label: 'Capacitive Polymer & NTC Window',
        description: 'Vented grille houses a humidity-sensitive dielectric capacitor and precision thermistor.',
        position: '0m 0.001m 0.0042m',
        normal: '0m 0m 1m',
      },
      {
        id: 'pins',
        label: '4-Pin Out (VCC, DATA, NC, GND)',
        description: 'Pin 1: VCC (3.3–5V), Pin 2: DATA (add 10kΩ pull-up to VCC), Pin 3: NC, Pin 4: GND.',
        position: '0m -0.015m 0m',
        normal: '0m 0m 1m',
      },
    ],
    learningGuideMarkdown: `### Working Principle
Inside the DHT22, an internal 8-bit MCU samples a **capacitive humidity polymer** (whose capacitance varies linearly with relative humidity) and an **NTC thermistor**, then transmits 40 bits (16-bit RH + 16-bit Temp + 8-bit Checksum) over a single open-drain line.

### Wiring Notes
- Connect a **4.7 kΩ or 10 kΩ pull-up resistor** between \`DATA\` and \`VCC\`.
- Wait at least **2 seconds** between consecutive polls to avoid stale cache reads.`,
  },
  {
    name: 'NE555P Precision Timer IC (DIP-8)',
    slug: 'ne555-timer-ic',
    categorySlug: 'integrated-circuits',
    sku: 'VL-CMP-005',
    priceCents: 149,
    stock: 180,
    thumbnailUrl: '/thumbnails/ne555-timer-ic.svg',
    modelUrl: '/models/ne555-timer-ic.glb',
    posterUrl: '/thumbnails/ne555-timer-ic.svg',
    featured: false,
    shortDescription:
      'Classic monolithic timing IC capable of astable square-wave oscillation, monostable one-shot delays, and PWM generation.',
    specs: {
      'Supply Voltage (VCC)': '4.5 V – 16 V DC',
      'Output Drive Current': 'Up to ±200 mA sink/source',
      'Max Frequency': '500 kHz (Astable)',
      'Timing Range': 'Microseconds to Hours',
      'Internal Reference': '3 × 5 kΩ Voltage Divider (1/3 & 2/3 VCC)',
      Package: '8-Pin DIP (2.54 mm pitch)',
    },
    hotspots: [
      {
        id: 'notch',
        label: 'Pin-1 Orientation Notch',
        description: 'Pin 1 (GND) sits immediately counter-clockwise from the semicircle notch.',
        position: '-0.0049m 0.0045m 0m',
        normal: '0m 1m 0m',
      },
      {
        id: 'body',
        label: 'Dual Comparators & SR Flip-Flop',
        description: 'Internal 5kΩ resistor ladder compares TRIG (<1/3 VCC) and THRES (>2/3 VCC).',
        position: '0m 0.0045m 0m',
        normal: '0m 1m 0m',
      },
    ],
    learningGuideMarkdown: `### Working Principle
Named for its three internal **5 kΩ** resistors forming $1/3\\,V_{CC}$ and $2/3\\,V_{CC}$ comparator thresholds, the NE555 drives an SR flip-flop and open-collector discharge transistor.

### Astable Oscillator Formulas
$$f = \\frac{1.44}{(R_1 + 2R_2)\\,C}, \\quad D = \\frac{R_1 + R_2}{R_1 + 2R_2}$$
- **Monostable Pulse Width**: $T = 1.1 \\times R \\times C$
- Bypass Pin 5 (\`CTRL\`) to GND with a **10 nF** ceramic capacitor for noise immunity.`,
  },
  {
    name: '1 kΩ 1/4W Carbon Film Resistor Pack (50 pcs)',
    slug: 'resistor-1k-pack',
    categorySlug: 'resistors',
    sku: 'VL-CMP-006',
    priceCents: 199,
    stock: 250,
    thumbnailUrl: '/thumbnails/resistor-1k-pack.svg',
    modelUrl: '/models/resistor-1k-pack.glb',
    posterUrl: '/thumbnails/resistor-1k-pack.svg',
    featured: false,
    shortDescription:
      'Essential 1000 Ω axial through-hole resistors for LED current limiting, BJT base bias, and I2C/GPIO pull-up networks.',
    specs: {
      Resistance: '1 kΩ (1000 Ω)',
      Tolerance: '±5% (Gold Band)',
      'Power Rating': '0.25 W (1/4 Watt)',
      'Color Code': 'Brown – Black – Red – Gold',
      'Max Working Voltage': '250 V',
      Package: 'Axial Through-Hole (Pack of 50)',
    },
    hotspots: [
      {
        id: 'bands',
        label: 'EIA 4-Band Color Code',
        description: 'Brown (1), Black (0), Red (×10² = 100) = 10 × 100 = 1,000 Ω; Gold = ±5% tolerance.',
        position: '-0.001m 0.006m -0.0035m',
        normal: '0m 1m 0m',
      },
      {
        id: 'leads',
        label: 'Tinned Copper Axial Leads',
        description: '0.5 mm diameter solderable leads pre-formed for standard 2.54 mm breadboards.',
        position: '0.007m 0.004m -0.0035m',
        normal: '1m 0m 0m',
      },
    ],
    learningGuideMarkdown: `### Working Principle & Ohm's Law
A resistor introduces controlled electrical impedance by dissipating energy as heat according to **Ohm's Law** ($V = I \\cdot R$) and **Joule's Law** ($P = I^2 R = V^2 / R$).

### Derating Check
For a 1/4 W resistor, keep continuous power under $0.25\\text{ W}$:
$$I_{\\max} = \\sqrt{\\frac{0.25\\text{ W}}{1000\\,\\Omega}} = 15.8\\text{ mA}$$
Ideal for driving a standard 5 mm LED from a 5 V GPIO ($I \\approx (5 - 2)/1000 = 3\\text{ mA}$).`,
  },
  {
    name: 'LM2596 DC-DC Buck Step-Down Converter',
    slug: 'lm2596-buck-converter',
    categorySlug: 'dc-dc-converters',
    sku: 'VL-PWR-007',
    priceCents: 449,
    stock: 72,
    thumbnailUrl: '/thumbnails/lm2596-buck-converter.svg',
    modelUrl: '/models/lm2596-buck-converter.glb',
    posterUrl: '/thumbnails/lm2596-buck-converter.svg',
    featured: true,
    shortDescription:
      'High-efficiency 150 kHz switched-mode step-down regulator converting 4.5–40 V DC input down to adjustable 1.25–35 V at up to 3 A.',
    specs: {
      'Input Voltage': '4.5 V – 40 V DC',
      'Output Voltage': '1.25 V – 35 V (Adjustable, Vin > Vout + 1.5V)',
      'Max Output Current': '3 A (use heatsink above 2 A)',
      'Switching Frequency': '150 kHz Fixed PWM',
      'Peak Efficiency': 'Up to 92%',
      'Feedback Reference': '1.23 V Internal Bandgap',
    },
    hotspots: [
      {
        id: 'inductor',
        label: '330 µH Toroidal Power Inductor',
        description: 'Stores magnetic energy during the switch-ON cycle and smooths ripple current.',
        position: '0.008m 0.008m -0.003m',
        normal: '0m 1m 0m',
      },
      {
        id: 'trimpot',
        label: 'Multi-Turn Voltage Trimpot',
        description: '25-turn potentiometer adjusting the resistive feedback divider (turn CCW to lower Vout).',
        position: '-0.009m 0.011m -0.007m',
        normal: '0m 1m 0m',
      },
      {
        id: 'ic',
        label: 'LM2596S Switching Regulator',
        description: 'Integrates a 150 kHz oscillator, PWM error amplifier, and internal NPN power switch.',
        position: '-0.004m 0.005m 0.002m',
        normal: '0m 1m 0m',
      },
    ],
    learningGuideMarkdown: `### Working Principle
Unlike linear regulators (like 7805) that burn excess voltage as heat, the **LM2596** chops $V_{in}$ at **150 kHz** into an LC low-pass filter (inductor + output capacitor) with an SS34 Schottky freewheeling diode.

### Ideal Duty Cycle & Power Savings
$$D \\approx \\frac{V_{out}}{V_{in}}, \\qquad \\eta \\approx 85\\% - 92\\%$$
Always adjust the multi-turn trimpot with a multimeter **before** connecting sensitive 3.3 V / 5 V logic loads.`,
  },
  {
    name: 'L298N Dual H-Bridge Motor Driver Module',
    slug: 'l298n-motor-driver',
    categorySlug: 'motor-drivers',
    sku: 'VL-ROB-008',
    priceCents: 599,
    stock: 48,
    thumbnailUrl: '/thumbnails/l298n-motor-driver.svg',
    modelUrl: '/models/l298n-motor-driver.glb',
    posterUrl: '/thumbnails/l298n-motor-driver.svg',
    featured: true,
    shortDescription:
      '2-channel full H-bridge driver controlling speed (PWM) and direction of two DC motors or one bipolar stepper up to 35 V / 2 A per channel.',
    specs: {
      'Driver IC': 'ST L298N Dual Full-Bridge',
      'Motor Supply (VMS)': '5 V – 35 V DC',
      'Continuous Current': '2 A per channel (3 A peak)',
      'Logic Voltage': '5 V (onboard 78M05 LDO)',
      'Protection': '8 × Fast Recovery Flyback Diodes',
      'Control Signals': 'ENA, IN1, IN2, IN3, IN4, ENB',
    },
    hotspots: [
      {
        id: 'heatsink',
        label: 'Anodized Aluminum Heatsink',
        description: 'Dissipates heat from the BJT H-bridge ~2V saturation drop across high-current loads.',
        position: '0m 0.025m -0.011m',
        normal: '0m 1m 0m',
      },
      {
        id: 'terminals',
        label: 'Motor Output Terminals (OUT1–OUT4)',
        description: 'Blue screw blocks connect directly to DC motor A and motor B leads.',
        position: '-0.017m 0.011m 0.004m',
        normal: '0m 1m 0m',
      },
      {
        id: 'logic',
        label: 'PWM & Direction Header',
        description: 'IN1/IN2 set polarity; remove jumper on ENA/ENB to inject PWM speed control.',
        position: '0.010m 0.010m 0.017m',
        normal: '0m 1m 0m',
      },
    ],
    learningGuideMarkdown: `### Working Principle
Each H-Bridge arranges four bipolar power switches around a motor winding. Driving diagonal pairs reverses current direction, spinning the motor forward or backward; pulsing \`ENA\`/\`ENB\` with PWM modulates average voltage.

### Truth Table (Channel A)
| ENA | IN1 | IN2 | Motor State |
| --- | --- | --- | --- |
| PWM/H | HIGH | LOW | Forward |
| PWM/H | LOW | HIGH | Reverse |
| HIGH | LOW | LOW | Active Brake |
| LOW | X | X | Coast (Freewheel) |`,
  },
  {
    name: 'SG90 9g Micro Servo Motor (180°)',
    slug: 'sg90-micro-servo',
    categorySlug: 'servo-stepper-motors',
    sku: 'VL-ROB-009',
    priceCents: 349,
    stock: 110,
    thumbnailUrl: '/thumbnails/sg90-micro-servo.svg',
    modelUrl: '/models/sg90-micro-servo.glb',
    posterUrl: '/thumbnails/sg90-micro-servo.svg',
    featured: false,
    shortDescription:
      'Compact closed-loop positional actuator with internal potentiometer feedback, gear reduction train, and 50 Hz PWM control.',
    specs: {
      'Operating Voltage': '4.8 V – 6.0 V DC',
      'Stall Torque': '1.8 kg·cm @ 4.8 V',
      'Operating Speed': '0.10 sec / 60°',
      'Control Signal': '50 Hz PWM (1.0 ms – 2.0 ms pulse)',
      'Rotation Range': '0° – 180°',
      Wiring: 'Brown (GND), Red (+5V), Orange (PWM)',
    },
    hotspots: [
      {
        id: 'horn',
        label: 'Splined Output Shaft & Horn',
        description: 'Delivers geared positional torque over 0°–180° with internal pot feedback.',
        position: '0.012m 0.019m 0m',
        normal: '0m 1m 0m',
      },
      {
        id: 'cable',
        label: '3-Pin PWM Lead',
        description: 'Brown = GND, Red = +5V (use external 5V for >1 servo), Orange = 50 Hz PWM.',
        position: '-0.032m -0.006m 0m',
        normal: '0m 1m 0m',
      },
    ],
    learningGuideMarkdown: `### Working Principle
The SG90 is a **closed-loop PID position controller** in a 9 g shell. An internal potentiometer reads the output shaft angle and compares it against the commanded PWM pulse width every **20 ms** (50 Hz).

### Pulse-Width to Angle Mapping
- **1.0 ms** pulse $\\rightarrow 0^\\circ$
- **1.5 ms** pulse $\\rightarrow 90^\\circ$ (Neutral)
- **2.0 ms** pulse $\\rightarrow 180^\\circ$
Always share a **common ground** between your MCU and external servo 5 V supply.`,
  },
  {
    name: '830-Point Solderless Prototype Breadboard',
    slug: 'breadboard-830-point',
    categorySlug: 'breadboards-prototyping-boards',
    sku: 'VL-TLS-010',
    priceCents: 499,
    stock: 85,
    thumbnailUrl: '/thumbnails/breadboard-830-point.svg',
    modelUrl: '/models/breadboard-830-point.glb',
    posterUrl: '/thumbnails/breadboard-830-point.svg',
    featured: false,
    shortDescription:
      'Full-size 2.54 mm pitch solderless prototyping board with dual split power rails, 630 terminal tie-points, and adhesive backing.',
    specs: {
      'Total Tie-Points': '830 (630 IC Matrix + 200 Power Rails)',
      'Contact Pitch': '2.54 mm (0.1 inch standard DIP)',
      'Wire Gauge': '20 – 29 AWG Solid Core',
      'Contact Material': 'Phosphor Bronze with Nickel Plating',
      'Max Current / Voltage': '1 A @ 30 V (low-frequency prototyping)',
      Dimensions: '165 × 55 × 8.5 mm',
    },
    hotspots: [
      {
        id: 'rails',
        label: 'Power Distribution Rails (+ / -)',
        description: 'Horizontally bused red (+VCC) and blue (GND) rows running along both edges.',
        position: '0m 0.005m -0.024m',
        normal: '0m 1m 0m',
      },
      {
        id: 'dip-gap',
        label: '7.62 mm Center DIP Channel',
        description: 'Electrically isolates rows A–E from F–J so DIP ICs straddle without shorting pins.',
        position: '0m 0.005m 0m',
        normal: '0m 1m 0m',
      },
    ],
    learningGuideMarkdown: `### Internal Bus Topology
- **Terminal Strips (A–E and F–J)**: Connected **vertically** in 5-pin columns, separated by the center DIP trench.
- **Power Rails (+ and -)**: Connected **horizontally** along the board edges (note: some boards split rails at column 30—check continuity with a multimeter!).

### Lab Best Practices
- Avoid pushing thick stranded wires or >0.8 mm pins into sockets, which permanently loosens phosphor-bronze spring clips.`,
  },
  {
    name: 'Compact Digital Multimeter (CAT II 600V)',
    slug: 'digital-multimeter',
    categorySlug: 'multimeters-testing-equipment',
    sku: 'VL-TLS-011',
    priceCents: 1899,
    stock: 32,
    thumbnailUrl: '/thumbnails/digital-multimeter.svg',
    modelUrl: '/models/digital-multimeter.glb',
    posterUrl: '/thumbnails/digital-multimeter.svg',
    featured: true,
    shortDescription:
      '2000-count lab multimeter with DC/AC voltage, 10A fused current, resistance, diode drop, and audible continuity buzzer.',
    specs: {
      'DC Voltage': '200 mV – 600 V (±0.5%)',
      'AC Voltage': '200 V / 600 V',
      'DC Current': '200 µA – 10 A (fused)',
      Resistance: '200 Ω – 2 MΩ',
      Extras: 'Continuity Buzzer (<50 Ω), Diode Forward Vf, hFE',
      Safety: 'CAT II 600 V + Rubberized Holster',
    },
    hotspots: [
      {
        id: 'lcd',
        label: '2000-Count LCD Readout',
        description: 'Displays polarity, unit symbols, and low-battery indicator.',
        position: '0m 0.020m -0.040m',
        normal: '0m 1m 0m',
      },
      {
        id: 'dial',
        label: 'Rotary Function Selector',
        description: 'Selects V⎓ (DC), V~ (AC), Ω, Continuity/Diode, or A⎓ range.',
        position: '0m 0.025m 0.005m',
        normal: '0m 1m 0m',
      },
      {
        id: 'jacks',
        label: 'Probe Jacks (10A / COM / VΩmA)',
        description: 'Black lead always goes to COM; move red lead to 10A ONLY for series current tests.',
        position: '0.018m 0.021m 0.046m',
        normal: '0m 1m 0m',
      },
    ],
    learningGuideMarkdown: `### Measurement Rules (Don't Blow the Fuse!)
- **Voltage ($V$)**: Measure in **parallel** across two nodes with the red probe in \`VΩmA\`.
- **Current ($I$)**: Break the circuit and measure in **series**. Never probe across a battery or power rail while set to \`A\` or \`mA\`—that creates a dead short!
- **Resistance / Continuity**: Always **power off** the circuit first.`,
  },
  {
    name: '5mm Diffused LED Assortment Kit (100 pcs)',
    slug: 'led-5mm-kit',
    categorySlug: 'leds-optoelectronics',
    sku: 'VL-CMP-012',
    priceCents: 299,
    stock: 140,
    thumbnailUrl: '/thumbnails/led-5mm-kit.svg',
    modelUrl: '/models/led-5mm-kit.glb',
    posterUrl: '/thumbnails/led-5mm-kit.svg',
    featured: false,
    shortDescription:
      'High-visibility 5mm through-hole LED kit (Red, Amber, Emerald Green, Blue) with clear polarity keying for breadboard prototyping.',
    specs: {
      Colors: 'Red (625nm), Amber (590nm), Green (525nm), Blue (470nm)',
      'Forward Voltage (Vf)': '1.8–2.1V (R/Y) · 3.0–3.3V (G/B)',
      'Rated Current (If)': '20 mA Max (10 mA Recommended)',
      'Lens Diameter': '5 mm Diffused Epoxy Dome',
      Polarity: 'Long Leg = Anode (+), Flat Edge = Cathode (-)',
      Quantity: '100 LEDs (25 per color)',
    },
    hotspots: [
      {
        id: 'dome',
        label: '5mm Diffused Epoxy Dome',
        description: 'Disperses die emission over a wide 60° viewing angle and acts as a lens.',
        position: '0.005m 0.016m 0m',
        normal: '0m 1m 0m',
      },
      {
        id: 'leads',
        label: 'Anode (+) & Cathode (-) Leads',
        description: 'Longer lead is Anode (+); shorter lead next to the rim flat spot is Cathode (-).',
        position: '-0.015m 0.002m 0m',
        normal: '0m 0m 1m',
      },
    ],
    learningGuideMarkdown: `### Current-Limiting Resistor Calculation
Never connect an LED directly across a voltage source without a series resistor—above $V_f$, exponential diode current will destroy the junction.
$$R_{limit} = \\frac{V_{supply} - V_f}{I_f}$$
**Example**: Driving a Red LED ($V_f = 2.0\\text{ V}$) from a $5\\text{ V}$ Arduino pin at $10\\text{ mA}$:
$$R = \\frac{5.0 - 2.0}{0.010} = 300\\,\\Omega \\;(\\text{use } 330\\,\\Omega\\text{ or } 1\\text{ k}\\Omega)$`,
  },
];

async function seed() {
  console.log('Seeding VoltLab SQLite database...');

  // 1. Seed Users (idempotent by email)
  const adminHash = await bcrypt.hash('Admin@123', 10);
  const studentHash = await bcrypt.hash('Student@123', 10);

  await db
    .insert(users)
    .values([
      {
        name: 'VoltLab Admin',
        email: 'admin@voltlab.dev',
        passwordHash: adminHash,
        role: 'ADMIN',
      },
      {
        name: 'Aarav Sharma (ECE Student)',
        email: 'student@voltlab.dev',
        passwordHash: studentHash,
        role: 'USER',
      },
    ])
    .onConflictDoNothing({ target: users.email });

  // 2. Seed 6 Parent Categories + 40 Subcategories (idempotent by slug)
  const slugToId = new Map<string, number>();

  for (let pIdx = 0; pIdx < TAXONOMY.length; pIdx++) {
    const parent = TAXONOMY[pIdx];
    await db
      .insert(categories)
      .values({
        name: parent.name,
        slug: parent.slug,
        parentId: null,
        displayOrder: pIdx + 1,
        description: parent.description,
      })
      .onConflictDoNothing({ target: categories.slug });

    const [parentRow] = await db
      .select()
      .from(categories)
      .where(eq(categories.slug, parent.slug));

    if (!parentRow) {
      throw new Error(`Failed to resolve parent category ${parent.slug}`);
    }
    slugToId.set(parent.slug, parentRow.id);

    for (let sIdx = 0; sIdx < parent.subcategories.length; sIdx++) {
      const sub = parent.subcategories[sIdx];
      await db
        .insert(categories)
        .values({
          name: sub.name,
          slug: sub.slug,
          parentId: parentRow.id,
          displayOrder: sIdx + 1,
          description: sub.description,
        })
        .onConflictDoNothing({ target: categories.slug });

      const [subRow] = await db
        .select()
        .from(categories)
        .where(eq(categories.slug, sub.slug));

      if (!subRow) {
        throw new Error(`Failed to resolve subcategory ${sub.slug}`);
      }
      slugToId.set(sub.slug, subRow.id);
    }
  }

  // 3. Seed All 40 Realistic ECE Products (idempotent by slug)
  const allProducts = [...PRODUCTS, ...EXTRA_PRODUCTS];
  for (const prod of allProducts) {
    const categoryId = slugToId.get(prod.categorySlug);
    if (!categoryId) {
      throw new Error(`Missing category slug ${prod.categorySlug}`);
    }

    await db
      .insert(products)
      .values({
        name: prod.name,
        slug: prod.slug,
        categoryId,
        sku: prod.sku,
        priceCents: prod.priceCents,
        stock: prod.stock,
        thumbnailUrl: prod.thumbnailUrl,
        modelUrl: prod.modelUrl,
        posterUrl: prod.posterUrl,
        hotspotsJson: JSON.stringify(prod.hotspots),
        shortDescription: prod.shortDescription,
        learningGuideMarkdown: prod.learningGuideMarkdown,
        specsJson: JSON.stringify(prod.specs),
        featured: prod.featured,
      })
      .onConflictDoNothing({ target: products.slug });
  }

  // 4. Seed 1 sample order if orders table is empty
  const [{ count: orderCount }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(orders);

  if (Number(orderCount) === 0) {
    const [studentUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, 'student@voltlab.dev'));
    const [uno] = await db
      .select()
      .from(products)
      .where(eq(products.slug, 'arduino-uno-r3'));
    const [sonar] = await db
      .select()
      .from(products)
      .where(eq(products.slug, 'hc-sr04-ultrasonic'));

    if (studentUser && uno && sonar) {
      const totalCents = uno.priceCents + sonar.priceCents * 2;
      const [createdOrder] = await db
        .insert(orders)
        .values({
          userId: studentUser.id,
          totalCents,
          status: 'SHIPPED',
          shippingAddressJson: JSON.stringify({
            fullName: 'Aarav Sharma',
            email: 'student@voltlab.dev',
            phone: '+91 98765 43210',
            addressLine1: 'Hostel Block C, Room 214, ECE Dept',
            city: 'Bengaluru',
            state: 'Karnataka',
            postalCode: '560012',
            country: 'India',
            institution: 'Department of ECE Lab',
          }),
        })
        .returning();

      await db.insert(orderItems).values([
        {
          orderId: createdOrder.id,
          productId: uno.id,
          quantity: 1,
          unitPriceCents: uno.priceCents,
        },
        {
          orderId: createdOrder.id,
          productId: sonar.id,
          quantity: 2,
          unitPriceCents: sonar.priceCents,
        },
      ]);
    }
  }

  // 5. Seed 1 sample contact message if contact_messages is empty
  const [{ count: msgCount }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(contactMessages);

  if (Number(msgCount) === 0) {
    await db.insert(contactMessages).values({
      name: 'Prof. R. Subramanian',
      email: 'ece.labs@university.edu',
      subject: 'Embedded Systems Lab Kit Inquiry (60 Units)',
      message:
        'Hello VoltLab team, we are equipping our 3rd-semester Microcontrollers Lab with 60 Arduino Uno R3 and HC-SR04 kits. Please share institutional lead time.',
      status: 'NEW',
    });
  }

  const [{ count: totalCats }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(categories);
  const [{ count: totalProds }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(products);

  console.log(`Seed complete: ${totalCats} categories, ${totalProds} products.`);
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  });
