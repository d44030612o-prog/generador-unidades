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
          content: 'Eres un experto en educación peruana y diseño curricular según el Currículo Nacional de Educación Básica del Perú. Generas retos y preguntas orientadoras que promueven el pensamiento crítico y la indagación. DEBES responder SOLO en formato JSON válido.'
        },
        {
          role: 'user',
          content: `Genera 3 retos o preguntas orientadoras para una unidad de aprendizaje de ${grado}° grado de primaria (Ciclo ${ciclo}) en el Perú.

Título de la unidad: "${tituloUnidad}"
Situación significativa: "${situacionSignificativa || 'No especificada'}"

Los retos deben:
1. Ser preguntas abiertas que promuevan la indagación
2. Estar relacionadas con las competencias a desarrollar
3. Ser comprensibles para estudiantes del grado indicado
4. Fomentar la resolución de problemas
5. LONGITUD EXACTA: Entre 15 y 25 palabras cada reto (ni muy cortas ni muy largas)
6. Deben ser directas y claras, sin rodeos innecesarios

IMPORTANTE: Responde SOLO con un JSON válido sin texto adicional. Usa este formato exacto:
{"retos": ["¿Cómo podemos...?", "¿De qué manera...?", "¿Por qué es importante...?"]}`
        }
      ],
      thinking: { type: 'disabled' }
    });

    const response = completion.choices[0]?.message?.content;
    console.log('IA Retos Response:', response);
    
    let retos;
    
    try {
      // Intentar extraer JSON del response
      const jsonMatch = response?.match(/\{[\s\S]*"retos"[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        retos = parsed.retos;
      } else {
        const parsed = JSON.parse(response || '{}');
        retos = parsed.retos;
      }
    } catch (parseError) {
      console.error('Error parsing retos JSON:', parseError);
      // Si no es JSON válido, intentar extraer las preguntas
      const lines = response?.split('\n').filter((l: string) => l.trim().startsWith('¿') || l.includes('?')) || [];
      retos = lines.slice(0, 3).map((l: string) => l.replace(/^\d+\.?\s*[-•]?\s*/, '').trim());
    }

    // Si no hay retos, generar algunos contextuales
    if (!retos || retos.length === 0) {
      retos = [
        `¿Cómo podemos aplicar lo aprendido en nuestra vida diaria?`,
        '¿De qué manera podemos trabajar en equipo para resolver este desafío?',
        '¿Por qué es importante aprender sobre este tema?'
      ];
    }

    return NextResponse.json({ retos });
  } catch (error) {
    console.error('Error generating retos:', error);
    return NextResponse.json({ 
      error: 'Error al generar retos',
      retos: [
        '¿Cómo podemos resolver esta situación de manera creativa?',
        '¿Qué acciones podemos realizar para mejorar nuestro entorno?',
        '¿Por qué es importante trabajar en equipo en este proyecto?'
      ]
    }, { status: 500 });
  }
}
