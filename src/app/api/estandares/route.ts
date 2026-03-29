import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const competenciaId = searchParams.get('competenciaId');
    const ciclo = searchParams.get('ciclo');
    
    const where: Record<string, string> = {};
    if (competenciaId) where.competenciaId = competenciaId;
    if (ciclo) where.ciclo = ciclo;
    
    const estandares = await db.estandar.findMany({
      where,
      include: {
        competencia: true,
        desempenos: true
      }
    });
    
    return NextResponse.json(estandares);
  } catch (error) {
    console.error('Error fetching estandares:', error);
    return NextResponse.json({ error: 'Error fetching estandares' }, { status: 500 });
  }
}
