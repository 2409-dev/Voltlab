import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';

const MAX_GLB_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Missing .glb file field' }, { status: 400 });
    }

    const originalName = file.name || 'model.glb';
    if (!originalName.toLowerCase().endsWith('.glb')) {
      return NextResponse.json(
        { error: 'Only binary glTF (.glb) files are permitted' },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_GLB_BYTES) {
      return NextResponse.json(
        { error: 'File must be between 1 byte and 10 MB' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Validate binary glTF 2.0 header magic ("glTF" = 0x46546C67 little-endian)
    if (buffer.length < 12 || buffer.toString('ascii', 0, 4) !== 'glTF') {
      return NextResponse.json(
        { error: 'Invalid binary glTF (.glb) file header' },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'models');
    fs.mkdirSync(uploadDir, { recursive: true });

    const baseName = path
      .basename(originalName, '.glb')
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 60);

    const filename = `${Date.now()}-${baseName || 'component'}.glb`;
    const filePath = path.join(uploadDir, filename);
    fs.writeFileSync(filePath, buffer);

    return NextResponse.json(
      { modelUrl: `/uploads/models/${filename}`, sizeBytes: buffer.length },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Failed to store uploaded 3D model' },
      { status: 500 }
    );
  }
}
