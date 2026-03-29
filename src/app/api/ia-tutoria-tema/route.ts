import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

// Ejes de Tutoria segun DCN - API para generar campos automáticamente
const EJES_TUTORIA_DCN = [
  { eje: 'Convivencia y disciplina escolar democrática', aspectos: ['Normas de convivencia', 'Resolución de conflictos', 'Clima escolar favorable', 'Participación estudiantil'] },
  { eje: 'Educación sexual integral', aspectos: ['Sexualidad humana', 'Prevención de embarazo adolescente', 'Prevención de ITS/VIH', 'Relaciones afectivas sanas'] },
  { eje: 'Prevención de la violencia escolar', aspectos: ['Detección del bullying', 'Acoso escolar', 'Ciberacoso', 'Medidas de protección'] },
  { eje: 'Orientación vocacional', aspectos: ['Conocimiento de sí mismo', 'Exploración vocacional', 'Toma de decisiones', 'Proyecto de vida'] },
  { eje: 'Proyecto de vida', aspectos: ['Metas personales', 'Planificación del futuro', 'Desarrollo personal', 'Habilidades para la vida'] },
  { eje: 'Cultura de paz', aspectos: ['Derechos humanos', 'Resolución pacífica de conflictos', 'Convivencia armónica', 'Valores democráticos'] },
  { eje: 'Educación para la salud', aspectos: ['Alimentación saludable', 'Actividad física', 'Salud mental', 'Prevención de adicciones'] }
];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tema, grado, ciclo, tituloUnidad, situacionSignificativa } = body;

    if (!tema) {
      return NextResponse.json({ error: 'El tema es requerido' }, { status: 400 });
    }

    // Construir lista de ejes y aspectos disponibles
    const ejesDisponibles = EJES_TUTORIA_DCN.map(e => `- ${e.eje}: ${e.aspectos.join(', ')}`).join('\n');

    const zai = await ZAI.create();

    const completion = await zai.chat.completions.create({
      model: 'GLM-4-Flash',
      messages: [
        {
          role: 'assistant',
          content: 'Eres un experto en tutoría y orientación educativa según el Diseño Curricular Nacional (DCN) de Perú. DEBES responder SOLO en formato JSON válido.'
        },
        {
          role: 'user',
          content: `Dado el siguiente tema de tutoría para estudiantes de ${grado}° grado de Primaria (Ciclo ${ciclo}), genera:

1. El Eje de Tutoría más apropiado (debe ser uno de los siguientes):
${ejesDisponibles}

2. El Aspecto específico del eje seleccionado

3. "Qué buscamos" - Un objetivo claro y específico de lo que se busca lograr con los estudiantes

TEMA: "${tema}"

CONTEXTO:
- Título de la Unidad: ${tituloUnidad || 'No especificado'}
- Situación Significativa: ${situacionSignificativa || 'No especificada'}

IMPORTANTE: Responde SOLO con un JSON válido sin texto adicional. Usa este formato exacto:
{"tutoria": {"eje": "Nombre exacto del eje de tutoría", "aspecto": "Aspecto específico", "queBuscamos": "Objetivo claro de la tutoría"}}`
        }
      ],
      thinking: { type: 'disabled' }
    });

    const response = completion.choices[0]?.message?.content;
    console.log('IA Tutoría Tema Response:', response);
    
    let tutoriaData;
    
    try {
      // Intentar extraer JSON del response
      const jsonMatch = response?.match(/\{[\s\S]*"tutoria"[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        tutoriaData = parsed.tutoria;
      } else {
        const parsed = JSON.parse(response || '{}');
        tutoriaData = parsed.tutoria || parsed;
      }
    } catch (parseError) {
      console.error('Error parsing tutoría JSON:', parseError);
    }

    // Si no hay datos, generar valores contextuales
    if (!tutoriaData) {
      tutoriaData = {
        eje: EJES_TUTORIA_DCN[0].eje,
        aspecto: EJES_TUTORIA_DCN[0].aspectos[0],
        queBuscamos: `Desarrollar en los estudiantes competencias relacionadas con ${tema}`
      };
    }

    // Validar que el eje sea uno de los disponibles
    const ejeValido = EJES_TUTORIA_DCN.find(e => e.eje === tutoriaData.eje);
    if (!ejeValido) {
      // Buscar el eje más similar
      const ejeEncontrado = EJES_TUTORIA_DCN.find(e => 
        tutoriaData.eje.toLowerCase().includes(e.eje.toLowerCase().split(' ')[0]) ||
        e.eje.toLowerCase().includes(tutoriaData.eje.toLowerCase().split(' ')[0])
      );
      if (ejeEncontrado) {
        tutoriaData.eje = ejeEncontrado.eje;
        // Validar aspecto
        if (!ejeEncontrado.aspectos.includes(tutoriaData.aspecto)) {
          tutoriaData.aspecto = ejeEncontrado.aspectos[0];
        }
      } else {
        tutoriaData.eje = EJES_TUTORIA_DCN[0].eje;
        tutoriaData.aspecto = EJES_TUTORIA_DCN[0].aspectos[0];
      }
    }

    return NextResponse.json({ tutoria: tutoriaData });

  } catch (error) {
    console.error('Error en ia-tutoria-tema:', error);
    return NextResponse.json({ 
      error: 'Error al generar los campos de tutoría. Intente de nuevo.',
      tutoria: {
        eje: 'Cultura de paz',
        aspecto: 'Resolución pacífica de conflictos',
        queBuscamos: 'Desarrollar habilidades para la convivencia armónica'
      }
    }, { status: 500 });
  }
}
