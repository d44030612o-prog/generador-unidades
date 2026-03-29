import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Listar competencias personalizadas
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const grado = searchParams.get('grado');
    const ciclo = searchParams.get('ciclo');
    
    const where: Record<string, string> = {};
    if (grado) where.grado = grado;
    if (ciclo) where.ciclo = ciclo;
    
    const competencias = await db.competenciaPersonalizada.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });
    
    return NextResponse.json(competencias);
  } catch (error) {
    console.error('Error fetching competencias personalizadas:', error);
    return NextResponse.json({ error: 'Error fetching competencias' }, { status: 500 });
  }
}

// POST - Crear competencia personalizada
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const competencia = await db.competenciaPersonalizada.create({
      data: {
        nombre: body.nombre,
        descripcion: body.descripcion,
        capacidades: body.capacidades ? JSON.stringify(body.capacidades) : null,
        grado: body.grado,
        ciclo: body.ciclo,
        area: body.area
      }
    });
    
    return NextResponse.json(competencia);
  } catch (error) {
    console.error('Error creating competencia personalizada:', error);
    return NextResponse.json({ error: 'Error creating competencia' }, { status: 500 });
  }
}

// DELETE - Eliminar competencia personalizada
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }
    
    await db.competenciaPersonalizada.delete({
      where: { id }
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting competencia personalizada:', error);
    return NextResponse.json({ error: 'Error deleting competencia' }, { status: 500 });
  }
}
