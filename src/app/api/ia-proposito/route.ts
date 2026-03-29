import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { grado, ciclo, tituloUnidad, situacionSignificativa, retos } = body;

    const zai = await ZAI.create();

    const completion = await zai.chat.completions.create({
      model: 'GLM-4-Flash',
      messages: [
        {
          role: 'assistant',
          content: 'Eres un experto en educación peruana y diseño curricular según el Currículo Nacional de Educación Básica del Perú. Redactas propósitos de unidad claros y orientadores.'
        },
        {
          role: 'user',
          content: `Genera un propósito para una unidad de aprendizaje de ${grado}° grado de primaria (Ciclo ${ciclo}) en el Perú.

Título de la unidad: "${tituloUnidad}"
Situación significativa: "${situacionSignificativa}"
${retos?.length > 0 ? `Retos: ${retos.join(', ')}` : ''}

El propósito debe:
1. Expresar la intención educativa de la unidad
2. Orientar el desarrollo de competencias
3. Ser claro y motivador para los estudiantes
4. Conectar con la situación significativa

Responde SOLO con el propósito en máximo 3 oraciones, sin explicaciones adicionales.`
        }
      ],
      thinking: { type: 'disabled' }
    });

    const proposito = completion.choices[0]?.message?.content;

    return NextResponse.json({ proposito });
  } catch (error) {
    console.error('Error generating proposito:', error);
    return NextResponse.json({ error: 'Error al generar propósito' }, { status: 500 });
  }
}
