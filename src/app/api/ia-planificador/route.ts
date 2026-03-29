import { NextRequest, NextResponse } from 'next/server';

interface TemaInput {
  areaCodigo: string;
  areaNombre: string;
  tema: string;
}

interface AreaDia {
  areaCodigo: string;
  areaNombre: string;
  tema: string;
}

interface DiaSemanal {
  dia: string;
  fecha: number;
  fechaCompleta: string;
  areas: AreaDia[];
}

interface SemanaPlanificador {
  numero: number;
  dias: DiaSemanal[];
}

// Secuencia estricta de áreas por día según MINEDU
const SECUENCIA_AREAS_POR_DIA: Record<string, { area1: string; area2: string }> = {
  'Lunes': { area1: 'ER', area2: 'MAT' },      // Educación Religiosa y Matemática
  'Martes': { area1: 'COM', area2: 'PS' },     // Comunicación y Personal Social
  'Miércoles': { area1: 'MAT', area2: 'TUTORIA' }, // Matemática y Tutoría
  'Jueves': { area1: 'AIP', area2: 'COM' },    // AIP y Comunicación
  'Viernes': { area1: 'CNA', area2: 'AR' }     // Ciencia y Tecnología y Arte y Cultura
};

// Nombres de áreas para mostrar
const NOMBRES_AREAS: Record<string, string> = {
  'ER': 'Educación Religiosa',
  'MAT': 'Matemática',
  'COM': 'Comunicación',
  'PS': 'Personal Social',
  'TUTORIA': 'Tutoría',
  'AIP': 'AIP',
  'CNA': 'Ciencia y Tecnología',
  'AR': 'Arte y Cultura',
  'EF': 'Educación Física',
  'ING': 'Inglés',
  'EPT': 'Educación para el Trabajo',
  'EDC': 'Educación Cívica'
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fechaInicio, fechaTermino, competenciasTabla } = body;

    // Calcular número de semanas basado en fechas
    let numSemanas = 4; // Default 4 semanas
    let fechaBase = fechaInicio ? new Date(fechaInicio) : new Date();
    
    if (fechaInicio && fechaTermino) {
      const inicio = new Date(fechaInicio);
      const fin = new Date(fechaTermino);
      const dias = Math.ceil((fin.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      numSemanas = Math.max(1, Math.ceil(dias / 7));
    }

    const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
    
    // Obtener temas disponibles del competenciasTabla
    const temasDisponibles: TemaInput[] = [];
    if (competenciasTabla && Array.isArray(competenciasTabla)) {
      competenciasTabla.forEach((row: { areaCodigo?: string; areaNombre?: string; temas?: { tema: string }[] }) => {
        if (row.temas && Array.isArray(row.temas)) {
          row.temas.forEach((t: { tema: string }) => {
            if (t.tema && t.tema.trim()) {
              temasDisponibles.push({
                areaCodigo: row.areaCodigo || '',
                areaNombre: row.areaNombre || NOMBRES_AREAS[row.areaCodigo || ''] || '',
                tema: t.tema
              });
            }
          });
        }
      });
    }

    // Agrupar temas por área
    const temasPorArea: Record<string, string[]> = {};
    temasDisponibles.forEach(t => {
      if (!temasPorArea[t.areaCodigo]) {
        temasPorArea[t.areaCodigo] = [];
      }
      temasPorArea[t.areaCodigo].push(t.tema);
    });

    // Temas por defecto para cada área si no hay temas disponibles
    const temasDefecto: Record<string, string[]> = {
      'ER': ['Valores cristianos', 'La Biblia', 'Jesús nos enseña'],
      'MAT': ['Resolución de problemas', 'Operaciones básicas', 'Geometría'],
      'COM': ['Comprensión lectora', 'Producción de textos', 'Comunicación oral'],
      'PS': ['Identidad y pertenencia', 'Convivencia democrática', 'Historia local'],
      'TUTORIA': ['Hábitos de estudio', 'Valores personales', 'Proyecto de vida'],
      'AIP': ['Proyecto de innovación', 'Trabajo colaborativo', 'Solución de problemas'],
      'CNA': ['El mundo natural', 'Experimentos sencillos', 'Cuidado del ambiente'],
      'AR': ['Expresión artística', 'Apreciación musical', 'Artes visuales']
    };

    // Función para obtener tema de un área
    function obtenerTema(areaCodigo: string, semanaNum: number, diaIndex: number): string {
      const temas = temasPorArea[areaCodigo] || temasDefecto[areaCodigo] || ['Tema de ' + (NOMBRES_AREAS[areaCodigo] || areaCodigo)];
      const index = (semanaNum * 5 + diaIndex) % temas.length;
      return temas[index];
    }

    // Función para ajustar al lunes de la semana
    function ajustarALunes(fecha: Date): Date {
      const diaSemana = fecha.getDay(); // 0=domingo, 1=lunes, etc.
      const diasHastaLunes = diaSemana === 0 ? -6 : 1 - diaSemana;
      return new Date(fecha.getTime() + diasHastaLunes * 24 * 60 * 60 * 1000);
    }

    // Función para formatear fecha
    function formatearFecha(fecha: Date): string {
      const dia = String(fecha.getDate()).padStart(2, '0');
      const mes = String(fecha.getMonth() + 1).padStart(2, '0');
      const año = fecha.getFullYear();
      return `${dia}/${mes}/${año}`;
    }

    // Crear planificador con secuencia estricta de áreas
    const planificador: SemanaPlanificador[] = [];
    const lunesBase = ajustarALunes(fechaBase);

    for (let s = 0; s < numSemanas; s++) {
      const dias: DiaSemanal[] = [];
      const lunesSemana = new Date(lunesBase.getTime() + s * 7 * 24 * 60 * 60 * 1000);
      
      for (let d = 0; d < 5; d++) { // 5 días (Lunes a Viernes)
        const fechaDia = new Date(lunesSemana.getTime() + d * 24 * 60 * 60 * 1000);
        const nombreDia = diasSemana[d];
        const secuenciaDia = SECUENCIA_AREAS_POR_DIA[nombreDia];
        
        const areasDia: AreaDia[] = [];
        
        if (secuenciaDia) {
          const { area1, area2 } = secuenciaDia;
          
          // Primera área del día
          areasDia.push({
            areaCodigo: area1,
            areaNombre: NOMBRES_AREAS[area1] || area1,
            tema: obtenerTema(area1, s, d)
          });
          
          // Segunda área del día
          areasDia.push({
            areaCodigo: area2,
            areaNombre: NOMBRES_AREAS[area2] || area2,
            tema: obtenerTema(area2, s, d)
          });
        }
        
        dias.push({
          dia: nombreDia,
          fecha: fechaDia.getDate(),
          fechaCompleta: formatearFecha(fechaDia),
          areas: areasDia
        });
      }
      
      planificador.push({
        numero: s + 1,
        dias
      });
    }

    return NextResponse.json({ planificador });
  } catch (error) {
    console.error('Error generating planificador:', error);
    return NextResponse.json({ error: 'Error al generar planificador' }, { status: 500 });
  }
}
