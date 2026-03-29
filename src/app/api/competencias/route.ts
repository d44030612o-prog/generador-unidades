import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const areaId = searchParams.get('areaId');
    
    const where = areaId ? { areaId } : {};
    
    const competencias = await db.competencia.findMany({
      where,
      include: {
        area: true,
        capacidades: true,
        estandares: {
          include: {
            desempenos: true
          }
        }
      },
      orderBy: { codigo: 'asc' }
    });
    
    return NextResponse.json(competencias);
  } catch (error) {
    console.error('Error fetching competencias:', error);
    return NextResponse.json({ error: 'Error fetching competencias' }, { status: 500 });
  }
}
