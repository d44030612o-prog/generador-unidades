import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const areas = await db.area.findMany({
      orderBy: { orden: 'asc' },
      include: {
        competencias: {
          include: {
            capacidades: true,
            estandares: {
              include: {
                desempenos: true
              }
            }
          }
        }
      }
    });
    return NextResponse.json(areas);
  } catch (error) {
    console.error('Error fetching areas:', error);
    return NextResponse.json({ error: 'Error fetching areas' }, { status: 500 });
  }
}
