import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Listar todas las unidades
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (id) {
      const unidad = await db.unidadAprendizaje.findUnique({
        where: { id },
        include: {
          sesiones: { orderBy: { numero: 'asc' } },
          tablasCompetencia: { orderBy: { orden: 'asc' } },
          tablasEnfoque: { orderBy: { orden: 'asc' } }
        }
      });
      return NextResponse.json(unidad);
    }
    
    const unidades = await db.unidadAprendizaje.findMany({
      include: {
        sesiones: { orderBy: { numero: 'asc' } },
        tablasCompetencia: { orderBy: { orden: 'asc' } },
        tablasEnfoque: { orderBy: { orden: 'asc' } }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    return NextResponse.json(unidades);
  } catch (error) {
    console.error('Error fetching unidades:', error);
    return NextResponse.json({ error: 'Error fetching unidades' }, { status: 500 });
  }
}

// POST - Crear nueva unidad
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const unidad = await db.unidadAprendizaje.create({
      data: {
        numero: body.numero || 1,
        titulo: body.titulo || 'Sin título',
        proposito: body.proposito,
        duracion: body.duracion,
        grado: body.grado || '1',
        ciclo: body.ciclo || 'III',
        institucionEducativa: body.institucionEducativa,
        docentes: body.docentes,
        secciones: body.secciones,
        subdirectora: body.subdirectora,
        distrito: body.distrito,
        pais: body.pais || 'Peru',
        fechaInicio: body.fechaInicio,
        fechaTermino: body.fechaTermino,
        situacionSignificativa: body.situacionSignificativa,
        retos: body.retos ? JSON.stringify(body.retos) : null,
        problematicas: body.problematicas ? JSON.stringify(body.problematicas) : null,
        fechasCivicas: body.fechasCivicas ? JSON.stringify(body.fechasCivicas) : null,
        productos: body.productos ? JSON.stringify(body.productos) : null,
        competenciasSeleccionadas: body.competenciasSeleccionadas ? JSON.stringify(body.competenciasSeleccionadas) : null,
        competenciasTabla: body.competenciasTabla ? JSON.stringify(body.competenciasTabla) : null,
        competenciasTransvTabla: body.competenciasTransvTabla ? JSON.stringify(body.competenciasTransvTabla) : null,
        enfoquesTabla: body.enfoquesTabla ? JSON.stringify(body.enfoquesTabla) : null,
        tutoriaTabla: body.tutoriaTabla ? JSON.stringify(body.tutoriaTabla) : null,
        recursos: body.recursos ? JSON.stringify(body.recursos) : null,
        planificadorSemanal: body.planificadorSemanal ? JSON.stringify(body.planificadorSemanal) : null,
        creadoConIA: body.creadoConIA || false,
        sesiones: {
          create: body.sesiones || []
        },
        tablasCompetencia: {
          create: body.tablasCompetencia || []
        },
        tablasEnfoque: {
          create: body.tablasEnfoque || []
        }
      },
      include: {
        sesiones: true,
        tablasCompetencia: true,
        tablasEnfoque: true
      }
    });
    
    return NextResponse.json(unidad);
  } catch (error) {
    console.error('Error creating unidad:', error);
    return NextResponse.json({ error: 'Error creating unidad' }, { status: 500 });
  }
}

// PUT - Actualizar unidad
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...data } = body;
    
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }
    
    // Actualizar unidad
    const unidad = await db.unidadAprendizaje.update({
      where: { id },
      data: {
        numero: data.numero,
        titulo: data.titulo,
        proposito: data.proposito,
        duracion: data.duracion,
        grado: data.grado,
        ciclo: data.ciclo,
        institucionEducativa: data.institucionEducativa,
        docentes: data.docentes,
        secciones: data.secciones,
        subdirectora: data.subdirectora,
        distrito: data.distrito,
        pais: data.pais,
        fechaInicio: data.fechaInicio,
        fechaTermino: data.fechaTermino,
        situacionSignificativa: data.situacionSignificativa,
        retos: data.retos ? JSON.stringify(data.retos) : null,
        problematicas: data.problematicas ? JSON.stringify(data.problematicas) : null,
        fechasCivicas: data.fechasCivicas ? JSON.stringify(data.fechasCivicas) : null,
        productos: data.productos ? JSON.stringify(data.productos) : null,
        competenciasSeleccionadas: data.competenciasSeleccionadas ? JSON.stringify(data.competenciasSeleccionadas) : null,
        competenciasTabla: data.competenciasTabla ? JSON.stringify(data.competenciasTabla) : null,
        competenciasTransvTabla: data.competenciasTransvTabla ? JSON.stringify(data.competenciasTransvTabla) : null,
        enfoquesTabla: data.enfoquesTabla ? JSON.stringify(data.enfoquesTabla) : null,
        tutoriaTabla: data.tutoriaTabla ? JSON.stringify(data.tutoriaTabla) : null,
        recursos: data.recursos ? JSON.stringify(data.recursos) : null,
        planificadorSemanal: data.planificadorSemanal ? JSON.stringify(data.planificadorSemanal) : null,
        updatedAt: new Date()
      }
    });
    
    // Si hay sesiones, actualizarlas
    if (data.sesiones) {
      // Eliminar sesiones existentes
      await db.sesion.deleteMany({ where: { unidadId: id } });
      // Crear nuevas sesiones
      await db.sesion.createMany({
        data: data.sesiones.map((s: Record<string, unknown>) => ({ ...s, unidadId: id }))
      });
    }
    
    // Si hay tablas de competencia, actualizarlas
    if (data.tablasCompetencia) {
      await db.tablaCompetencia.deleteMany({ where: { unidadId: id } });
      await db.tablaCompetencia.createMany({
        data: data.tablasCompetencia.map((t: Record<string, unknown>) => ({ ...t, unidadId: id }))
      });
    }
    
    // Si hay tablas de enfoque, actualizarlas
    if (data.tablasEnfoque) {
      await db.tablaEnfoque.deleteMany({ where: { unidadId: id } });
      await db.tablaEnfoque.createMany({
        data: data.tablasEnfoque.map((t: Record<string, unknown>) => ({ ...t, unidadId: id }))
      });
    }
    
    return NextResponse.json(unidad);
  } catch (error) {
    console.error('Error updating unidad:', error);
    return NextResponse.json({ error: 'Error updating unidad' }, { status: 500 });
  }
}

// DELETE - Eliminar unidad
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }
    
    await db.unidadAprendizaje.delete({
      where: { id }
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting unidad:', error);
    return NextResponse.json({ error: 'Error deleting unidad' }, { status: 500 });
  }
}
