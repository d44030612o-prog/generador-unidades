import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const enfoques = await db.enfoqueTransversal.findMany({
      include: {
        valores: {
          include: {
            acciones: true
          }
        }
      }
    });
    return NextResponse.json(enfoques);
  } catch (error) {
    console.error('Error fetching enfoques:', error);
    return NextResponse.json({ error: 'Error fetching enfoques' }, { status: 500 });
  }
}
