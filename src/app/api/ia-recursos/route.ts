import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { grado, ciclo, tituloUnidad, situacionSignificativa, competencias } = body;

    const zai = await ZAI.create();

    const competenciasStr = competencias?.map((c: { competencia: string; area: string }) => 
      `- ${c.competencia} (${c.area})`
    ).join('\n') || '';

    const prompt = `Genera recursos y materiales educativos para una unidad de aprendizaje de ${grado}° grado de primaria (Ciclo ${ciclo}) en el Perú.

Título de la unidad: "${tituloUnidad}"
Situación significativa: "${situacionSignificativa}"

Competencias seleccionadas:
${competenciasStr}

IMPORTANTE - GENERA LISTADOS CORTOS Y CONCISOS:
1. "materiales": Lista corta de 5-7 materiales básicos separados por comas (ej: "Cuaderno de trabajo, fichas de lectura, material concreto, libros del MED, regla, lápices")
2. "recursosTecnologicos": Lista corta de 3-5 recursos digitales separados por comas (ej: "Plataforma PerúEduca, videos educativos, Canva, PowerPoint")
3. "preguntasReflexion": EXACTAMENTE 3 preguntas CORTAS y SENCILLAS para el docente (máximo 10 palabras cada una)

Responde SOLO con el JSON en este formato exacto:
{
  "materiales": "material 1, material 2, material 3, material 4, material 5",
  "recursosTecnologicos": "recurso 1, recurso 2, recurso 3",
  "preguntasReflexion": ["Pregunta corta 1", "Pregunta corta 2", "Pregunta corta 3"]
}`;

    const completion = await zai.chat.completions.create({
      model: 'GLM-4-Flash',
      messages: [
        {
          role: 'assistant',
          content: 'Eres un experto en educación peruana. Generas listados cortos y concisos de recursos educativos. Responde SOLO con JSON válido.'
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
    let recursos;
    try {
      // Buscar JSON en la respuesta
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        recursos = JSON.parse(jsonMatch[0]);
      } else {
        recursos = JSON.parse(responseText);
      }
    } catch {
      recursos = {
        materiales: 'Cuaderno de trabajo, fichas de lectura, material concreto, libros del MED',
        recursosTecnologicos: 'Plataforma PerúEduca, videos educativos, Canva',
        preguntasReflexion: [
          '¿Lograron los estudiantes el aprendizaje esperado?',
          '¿Qué estrategias funcionaron mejor?',
          '¿Cómo puedo mejorar la próxima sesión?'
        ]
      };
    }

    // Asegurar que preguntasReflexion tenga exactamente 3 elementos
    if (!recursos.preguntasReflexion || recursos.preguntasReflexion.length === 0) {
      recursos.preguntasReflexion = [
        '¿Lograron los estudiantes el aprendizaje esperado?',
        '¿Qué estrategias funcionaron mejor?',
        '¿Cómo puedo mejorar la próxima sesión?'
      ];
    } else if (recursos.preguntasReflexion.length > 3) {
      recursos.preguntasReflexion = recursos.preguntasReflexion.slice(0, 3);
    }

    return NextResponse.json({ recursos });
  } catch (error) {
    console.error('Error generating recursos:', error);
    return NextResponse.json({ 
      error: 'Error al generar recursos',
      recursos: {
        materiales: 'Cuaderno de trabajo, fichas de lectura, material concreto, libros del MED',
        recursosTecnologicos: 'Plataforma PerúEduca, videos educativos, Canva',
        preguntasReflexion: [
          '¿Lograron los estudiantes el aprendizaje esperado?',
          '¿Qué estrategias funcionaron mejor?',
          '¿Cómo puedo mejorar la próxima sesión?'
        ]
      }
    }, { status: 500 });
  }
}
