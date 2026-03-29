import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { grado, ciclo, tituloUnidad, situacionSignificativa, proposito, competencias, temas } = body;

    const zai = await ZAI.create();

    const competenciasStr = competencias?.map((c: { competencia: string; capacidades: string[] }) => 
      `- ${c.competencia} (Capacidades: ${c.capacidades?.join(', ') || 'Todas'})`
    ).join('\n') || '';

    const temasStr = temas?.join(', ') || '';

    const prompt = `Genera un cronograma de sesiones de aprendizaje para una unidad de aprendizaje de ${grado}° grado de primaria (Ciclo ${ciclo}) en el Perú.

Título de la unidad: "${tituloUnidad}"
Situación significativa: "${situacionSignificativa}"
Propósito: "${proposito || 'No especificado'}"

Competencias seleccionadas:
${competenciasStr}

Temas a desarrollar: ${temasStr}

Genera entre 6 y 12 sesiones de aprendizaje en formato JSON:
{
  "sesiones": [
    {
      "numero": 1,
      "titulo": "Título descriptivo de la sesión",
      "proposito": "Propósito de aprendizaje de la sesión (qué se espera que logren los estudiantes)",
      "descripcion": "Descripción breve de las principales actividades y estrategias de la sesión"
    },
    ... más sesiones
  ]
}

Cada sesión debe:
- Tener un título claro y motivador
- Incluir un propósito de aprendizaje específico y medible
- Describir actividades variadas y significativas
- Relacionarse con las competencias y temas de la unidad
- Seguir una secuencia lógica de aprendizaje

Responde SOLO con el JSON, sin explicaciones adicionales.`;

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'assistant',
          content: 'Eres un experto en educación peruana y diseño curricular. Generas sesiones de aprendizaje contextualizadas según el Currículo Nacional de Educación Básica del Perú, con enfoque en el aprendizaje significativo y competencias.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      thinking: { type: 'disabled' }
    });

    const responseText = completion.choices[0]?.message?.content || '';
    
    // Intentar parsear el JSON
    let sesiones;
    try {
      // Buscar JSON en la respuesta
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        sesiones = parsed.sesiones || parsed;
      } else {
        const parsed = JSON.parse(responseText);
        sesiones = parsed.sesiones || parsed;
      }
    } catch {
      // Si no se puede parsear, crear sesiones por defecto
      sesiones = [];
    }

    // Asegurar que sea un array
    if (!Array.isArray(sesiones)) {
      sesiones = [];
    }

    // Asegurar que cada sesión tenga la estructura correcta
    sesiones = sesiones.map((s: { numero?: number; titulo?: string; proposito?: string; descripcion?: string }, index: number) => ({
      numero: s.numero || index + 1,
      titulo: s.titulo || `Sesión ${index + 1}`,
      proposito: s.proposito || '',
      descripcion: s.descripcion || ''
    }));

    return NextResponse.json({ sesiones });
  } catch (error) {
    console.error('Error generating sesiones:', error);
    return NextResponse.json({ error: 'Error al generar sesiones' }, { status: 500 });
  }
}
