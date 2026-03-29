import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const estandarId = searchParams.get('estandarId');
    const grado = searchParams.get('grado');
    
    const where: Record<string, string> = {};
    if (estandarId) where.estandarId = estandarId;
    if (grado) where.grado = grado;
    
    const desempenos = await db.desempeno.findMany({
      where,
      include: {
        estandar: {
          include: {
            competencia: true
          }
        }
      }
    });
    
    return NextResponse.json(desempenos);
  } catch (error) {
    console.error('Error fetching desempenos:', error);
    return NextResponse.json({ error: 'Error fetching desempenos' }, { status: 500 });
  }
}
