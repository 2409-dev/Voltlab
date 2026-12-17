import { GoogleGenAI } from '@google/genai';
import { getProductBySlug, type ProductWithCategory } from '@/lib/catalog';
import { aiChatSchema } from '@/lib/validators';

function buildSystemPrompt(product: ProductWithCategory | null): string {
  if (!product) {
    return [
      'You are VoltLab AI Lab Tutor, a concise, accurate Electronics & Communication Engineering (ECE) lab assistant.',
      'Help ECE students understand circuits, microcontrollers (Arduino/ESP32), sensors, power electronics, PCB prototyping, and debugging.',
      'Use practical lab terminology, Ohm/Kirchhoff equations where helpful, voltage-level warnings (3.3V vs 5V), and clean Arduino/C++ code examples.',
    ].join('\n');
  }

  const specsText = Object.entries(product.specs)
    .map(([k, v]) => `- ${k}: ${v}`)
    .join('\n');

  const hotspotsText = product.hotspots
    .map((h) => `- ${h.label}: ${h.description}`)
    .join('\n');

  return [
    'You are VoltLab AI Lab Tutor, an Electronics & Communication Engineering (ECE) lab instructor.',
    `The student is currently inspecting **${product.name}** (SKU: ${product.sku}) in category **${product.parentCategoryName ?? ''} > ${product.categoryName}**.`,
    '',
    'Component Overview:',
    product.shortDescription,
    '',
    'Electrical Specifications:',
    specsText,
    '',
    '3D Hardware Hotspots:',
    hotspotsText,
    '',
    'Lab Reference Guide:',
    product.learningGuideMarkdown,
    '',
    'Answer clearly in clean Markdown. Include exact pin names, voltage safety checks (3.3V vs 5V), and copy-pasteable Arduino/ESP32 C++ code when asked.',
  ].join('\n');
}

function buildFallbackResponse(
  prompt: string,
  product: ProductWithCategory | null
): string {
  const q = prompt.toLowerCase();
  const name = product?.name ?? 'this ECE component';
  const specsList = product
    ? Object.entries(product.specs)
        .slice(0, 6)
        .map(([k, v]) => `- **${k}**: ${v}`)
        .join('\n')
    : '- **Standard Lab Logic**: Verify 3.3 V vs 5 V rail before powering on.';

  if (q.includes('code') || q.includes('arduino') || q.includes('esp32') || q.includes('starter')) {
    if (product?.slug === 'hc-sr04-ultrasonic') {
      return `### Arduino / ESP32 Starter Sketch — ${name}

\`\`\`cpp
const int TRIG_PIN = 9;
const int ECHO_PIN = 10;

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
}

void loop() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long durationUs = pulseIn(ECHO_PIN, HIGH, 30000);
  float distanceCm = (durationUs * 0.0343f) / 2.0f;
  Serial.print("Distance: ");
  Serial.print(distanceCm, 1);
  Serial.println(" cm");
  delay(150);
}
\`\`\`

> **Lab Note**: If wiring to an **ESP32 (3.3 V)**, use a 1 kΩ / 2 kΩ resistor divider on \`ECHO_PIN\` because HC-SR04 outputs 5 V.`;
    }

    if (product?.slug === 'sg90-micro-servo') {
      return `### Arduino Starter Sketch — ${name}

\`\`\`cpp
#include <Servo.h>

Servo actuator;
const int SERVO_PIN = 9; // 50 Hz PWM pin

void setup() {
  actuator.attach(SERVO_PIN, 500, 2400);
}

void loop() {
  actuator.write(0);   delay(800);
  actuator.write(90);  delay(800);
  actuator.write(180); delay(800);
}
\`\`\`

> **Power Rule**: Power the red wire from an external 5 V supply for multi-servo builds and share **GND** with your microcontroller.`;
    }

    return `### Starter Firmware Template — ${name}

\`\`\`cpp
// VoltLab Lab Bench Template for ${name}
const int SIGNAL_PIN = 2; // Adjust to your board GPIO
const int LED_PIN = LED_BUILTIN;

void setup() {
  Serial.begin(115200);
  pinMode(SIGNAL_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  Serial.println("VoltLab bench initialized: ${name}");
}

void loop() {
  int reading = digitalRead(SIGNAL_PIN);
  digitalWrite(LED_PIN, reading);
  Serial.println(reading);
  delay(250);
}
\`\`\`

**Key Specs to Match in Code**:
${specsList}`;
  }

  if (q.includes('pinout') || q.includes('wiring')) {
    const hotspotNotes =
      product && product.hotspots.length > 0
        ? product.hotspots.map((h) => `- **${h.label}**: ${h.description}`).join('\n')
        : '- Check silkscreen labels for **VCC**, **GND**, and signal lines before applying power.';

    return `### Pinout & Lab Wiring Guide — ${name}

${hotspotNotes}

**Electrical Limits**:
${specsList}

**Pre-Power Checklist**:
1. Verify common **GND** between microcontroller, power supply, and ${name}.
2. Confirm supply polarity and voltage range before switching on bench power.`;
  }

  if (q.includes('mistake') || q.includes('avoid') || q.includes('debug')) {
    return `### Common Lab Mistakes to Avoid — ${name}

1. **Voltage Mismatch**: Mixing 5 V signals with 3.3 V-only pins (such as ESP32 GPIOs) without a voltage divider or logic level shifter.
2. **Missing Common Ground**: External power rails (buck converters, servo supplies, L298N motor power) must share a **GND** reference with the MCU.
3. **Floating Inputs / Missing Pull-ups**: Single-wire and I2C lines require pull-up resistors (typically 4.7 kΩ–10 kΩ), and unused CMOS inputs shouldn't float.
4. **Probing Live Resistance / Parallel Current**: Never set a multimeter to Amps and probe across supply rails.

${product ? `**Reference Notes for ${product.name}**:\n${product.learningGuideMarkdown}` : ''}`;
  }

  if (product) {
    return `### ${product.name} — Simple Working Principle

${product.shortDescription}

${product.learningGuideMarkdown}

**Quick Specifications**:
${specsList}`;
  }

  return `### VoltLab AI Lab Tutor (Offline Bench Mode)

Ask me about any component's **working principle**, **pinout & wiring**, **Arduino/ESP32 starter code**, or **common lab debugging checks**. Open any component's 3D Learning Studio to inject its exact datasheet specs into our chat!`;
}

function createTextStream(text: string): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const words = text.split(/(\s+)/);
  let index = 0;

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (index >= words.length) {
        controller.close();
        return;
      }
      const chunk = words.slice(index, index + 6).join('');
      index += 6;
      controller.enqueue(encoder.encode(chunk));
      await new Promise((r) => setTimeout(r, 12));
    },
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = aiChatSchema.safeParse(body);
    if (!parsed.success) {
      return new Response(
        JSON.stringify({ error: parsed.error.issues[0]?.message ?? 'Invalid chat payload' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const product = parsed.data.productSlug
      ? await getProductBySlug(parsed.data.productSlug)
      : null;

    const systemInstruction = buildSystemPrompt(product);
    const lastUserMessage =
      [...parsed.data.messages].reverse().find((m) => m.role === 'user')?.content ??
      'Explain how this component works.';

    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (apiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const contents = parsed.data.messages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        }));

        const responseStream = await ai.models.generateContentStream({
          model: 'gemini-2.5-flash',
          contents,
          config: {
            systemInstruction,
            temperature: 0.4,
            maxOutputTokens: 1024,
          },
        });

        const encoder = new TextEncoder();
        const stream = new ReadableStream<Uint8Array>({
          async start(controller) {
            try {
              for await (const chunk of responseStream) {
                const text = chunk.text;
                if (text) {
                  controller.enqueue(encoder.encode(text));
                }
              }
              controller.close();
            } catch {
              const fallback = buildFallbackResponse(lastUserMessage, product);
              controller.enqueue(encoder.encode(`\n\n${fallback}`));
              controller.close();
            }
          },
        });

        return new Response(stream, {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
          },
        });
      } catch {
        // Fall through cleanly to offline ECE tutor fallback
      }
    }

    const fallbackText = buildFallbackResponse(lastUserMessage, product);
    return new Response(createTextStream(fallbackText), {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'X-VoltLab-Mode': 'offline-fallback',
      },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Unable to process AI tutor request' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
