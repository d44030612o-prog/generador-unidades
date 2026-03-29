import { NextRequest, NextResponse } from 'next/server';
import { writeFileSync, readFileSync, existsSync, mkdirSync, unlinkSync } from 'fs';
import { join } from 'path';

// Directorio para guardar las imágenes
const UPLOAD_DIR = join(process.cwd(), 'upload');
const HEADER_IMAGE_PATH = join(UPLOAD_DIR, 'imagen de cabecera.png');
const CUSTOM_HEADER_PATH = join(UPLOAD_DIR, 'header_custom.png');

// GET - Obtener la imagen de cabecera actual
export async function GET() {
  try {
    // Verificar si existe imagen personalizada
    if (existsSync(CUSTOM_HEADER_PATH)) {
      const imageBuffer = readFileSync(CUSTOM_HEADER_PATH);
      return new NextResponse(imageBuffer, {
        headers: {
          'Content-Type': 'image/png',
          'Cache-Control': 'no-cache'
        }
      });
    }
    
    // Si no hay imagen personalizada, usar la original
    if (existsSync(HEADER_IMAGE_PATH)) {
      const imageBuffer = readFileSync(HEADER_IMAGE_PATH);
      return new NextResponse(imageBuffer, {
        headers: {
          'Content-Type': 'image/png',
          'Cache-Control': 'no-cache'
        }
      });
    }
    
    return NextResponse.json({ error: 'No hay imagen de cabecera' }, { status: 404 });
  } catch (error) {
    console.error('Error al obtener imagen:', error);
    return NextResponse.json({ error: 'Error al obtener imagen' }, { status: 500 });
  }
}

// POST - Subir nueva imagen de cabecera
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No se proporcionó archivo' }, { status: 400 });
    }
    
    // Validar tipo de archivo
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ 
        error: 'Tipo de archivo no permitido. Use PNG, JPG, GIF o WebP' 
      }, { status: 400 });
    }
    
    // Validar tamaño (máximo 2MB)
    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json({ 
        error: 'El archivo es muy grande. Máximo 2MB' 
      }, { status: 400 });
    }
    
    // Crear directorio si no existe
    if (!existsSync(UPLOAD_DIR)) {
      mkdirSync(UPLOAD_DIR, { recursive: true });
    }
    
    // Convertir archivo a buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // Guardar como imagen personalizada (siempre como PNG para consistencia)
    writeFileSync(CUSTOM_HEADER_PATH, buffer);
    
    return NextResponse.json({ 
      success: true, 
      message: 'Imagen de cabecera actualizada correctamente',
      path: '/api/upload-header'
    });
  } catch (error) {
    console.error('Error al subir imagen:', error);
    return NextResponse.json({ error: 'Error al subir imagen' }, { status: 500 });
  }
}

// DELETE - Restaurar imagen original
export async function DELETE() {
  try {
    if (existsSync(CUSTOM_HEADER_PATH)) {
      unlinkSync(CUSTOM_HEADER_PATH);
      return NextResponse.json({ 
        success: true, 
        message: 'Imagen de cabecera restaurada al original' 
      });
    }
    
    return NextResponse.json({ 
      message: 'No hay imagen personalizada para eliminar' 
    });
  } catch (error) {
    console.error('Error al eliminar imagen:', error);
    return NextResponse.json({ error: 'Error al eliminar imagen' }, { status: 500 });
  }
}
