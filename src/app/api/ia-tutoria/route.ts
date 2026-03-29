import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { grado, ciclo, tituloUnidad, situacionSignificativa } = body;

    const zai = await ZAI.create();

    const completion = await zai.chat.completions.create({
      model: 'GLM-4-Flash',
      messages: [
        {
          role: 'assistant',
          content: 'Eres un experto en educación peruana y tutoría según el Currículo Nacional de Educación Básica del Perú. Generas planes de tutoría pertinentes y contextualizados. DEBES responder SOLO en formato JSON válido.'
        },
        {
          role: 'user',
          content: `Genera actividades de tutoría y orientación educativa para una unidad de aprendizaje de ${grado}° grado de primaria (Ciclo ${ciclo}) en el Perú.

Título de la unidad: "${tituloUnidad}"
Situación significativa: "${situacionSignificativa || 'No especificada'}"

Debes incluir al menos 2 ejes de tutoría del listado oficial:
- Convivencia y disciplina escolar democrática
- Educación sexual integral
- Prevención de la violencia escolar
- Orientación vocacional
- Proyecto de vida
- Cultura de paz
- Educación para la salud

IMPORTANTE: Responde SOLO con un JSON válido sin texto adicional. Usa este formato exacto:
{"tutoria": [{"id": "t1", "eje": "Cultura de paz", "tema": "Convivencia armónica", "actividades": "Actividades de reflexión sobre la convivencia"}]}`
        }
      ],
      thinking: { type: 'disabled' }
    });

    const response = completion.choices[0]?.message?.content;
    console.log('IA Tutoría Response:', response);
    
    let tutoria;
    
    try {
      // Intentar extraer JSON del response
      const jsonMatch = response?.match(/\{[\s\S]*"tutoria"[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        tutoria = parsed.tutoria;
      } else {
        const parsed = JSON.parse(response || '{}');
        tutoria = parsed.tutoria;
      }
    } catch (parseError) {
      console.error('Error parsing tutoría JSON:', parseError);
    }

    // Si no hay tutoría, generar valores contextuales
    if (!tutoria || tutoria.length === 0) {
      tutoria = [
        { 
          id: `t_${Date.now()}_1`, 
          eje: 'Cultura de paz', 
          tema: 'Convivencia armónica', 
          actividades: `Actividades de reflexión sobre la convivencia relacionadas con "${tituloUnidad}"` 
        },
        { 
          id: `t_${Date.now()}_2`, 
          eje: 'Educación para la salud', 
          tema: 'Cuidado personal', 
          actividades: 'Prácticas de higiene y autocuidado en el contexto de la unidad' 
        }
      ];
    }

    // Asegurar que cada item tenga un id
    tutoria = tutoria.map((t: { id?: string; eje: string; tema: string; actividades: string }, i: number) => ({
      ...t,
      id: t.id || `t_${Date.now()}_${i}`
    }));

    return NextResponse.json({ tutoria });
  } catch (error) {
    console.error('Error generating tutoria:', error);
    return NextResponse.json({ 
      error: 'Error al generar tutoría',
      tutoria: [
        { id: 't_1', eje: 'Cultura de paz', tema: 'Convivencia armónica', actividades: 'Actividades de reflexión sobre la convivencia' },
        { id: 't_2', eje: 'Educación para la salud', tema: 'Cuidado personal', actividades: 'Prácticas de higiene y autocuidado' }
      ]
    }, { status: 500 });
  }
}
