import { NextResponse } from 'next/server';
import { existsSync, statSync } from 'fs';
import { join } from 'path';

const UPLOAD_DIR = join(process.cwd(), 'upload');
const HEADER_IMAGE_PATH = join(UPLOAD_DIR, 'imagen de cabecera.png');
const CUSTOM_HEADER_PATH = join(UPLOAD_DIR, 'header_custom.png');

export async function GET() {
  try {
    const hasCustom = existsSync(CUSTOM_HEADER_PATH);
    const hasOriginal = existsSync(HEADER_IMAGE_PATH);
    
    let customInfo = null;
    let originalInfo = null;
    
    if (hasCustom) {
      const stats = statSync(CUSTOM_HEADER_PATH);
      customInfo = {
        exists: true,
        size: stats.size,
        modified: stats.mtime
      };
    }
    
    if (hasOriginal) {
      const stats = statSync(HEADER_IMAGE_PATH);
      originalInfo = {
        exists: true,
        size: stats.size,
        modified: stats.mtime
      };
    }
    
    return NextResponse.json({
      hasCustomImage: hasCustom,
      hasOriginalImage: hasOriginal,
      currentImage: hasCustom ? 'custom' : 'original',
      customImage: customInfo,
      originalImage: originalInfo
    });
  } catch (error) {
    console.error('Error al verificar estado de imagen:', error);
    return NextResponse.json({ error: 'Error al verificar estado' }, { status: 500 });
  }
}
