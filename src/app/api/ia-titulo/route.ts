import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { grado, ciclo, tituloActual, situacionSignificativa, institucionEducativa, distrito, pais } = body;

    const zai = await ZAI.create();

    // Construir información de contexto
    const contextoInfo = [];
    if (institucionEducativa) contextoInfo.push(`Institución Educativa: ${institucionEducativa}`);
    if (distrito) contextoInfo.push(`Distrito: ${distrito}`);
    if (pais) contextoInfo.push(`País: ${pais}`);
    const contextoAdicional = contextoInfo.length > 0 ? `\n\nContexto:\n${contextoInfo.join('\n')}` : '';

    const prompt = tituloActual 
      ? `Mejora o genera un nuevo título para una unidad de aprendizaje de ${grado}° grado de primaria (Ciclo ${ciclo}) en el Perú.

Título actual: "${tituloActual}"
${situacionSignificativa ? `Contexto de la situación: "${situacionSignificativa.substring(0, 300)}..."` : ''}${contextoAdicional}

El título debe ser:
1. Corto y claro (máximo 10 palabras)
2. Motivador para los estudiantes
3. Relacionado con la situación significativa
4. Escrito en español correcto

Responde SOLO con el título mejorado, sin explicaciones ni comillas.`
      : `Genera un título creativo para una unidad de aprendizaje de ${grado}° grado de primaria (Ciclo ${ciclo}) en el Perú.

${situacionSignificativa ? `Contexto de la situación: "${situacionSignificativa.substring(0, 300)}..."` : ''}${contextoAdicional}

El título debe ser:
1. Corto y claro (máximo 10 palabras)
2. Motivador para los estudiantes
3. Escrito en español correcto

Responde SOLO con el título, sin explicaciones ni comillas.`;

    const completion = await zai.chat.completions.create({
      model: 'GLM-4-Flash',
      messages: [
        {
          role: 'assistant',
          content: 'Eres un experto en educación peruana y diseño curricular. Generas títulos creativos, cortos y motivadores para unidades de aprendizaje según el Currículo Nacional de Educación Básica del Perú.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      thinking: { type: 'disabled' }
    });

    let titulo = completion.choices[0]?.message?.content || '';
    // Limpiar el título de comillas y espacios extra
    titulo = titulo.replace(/^["']|["']$/g, '').trim();

    return NextResponse.json({ titulo });
  } catch (error) {
    console.error('Error generating titulo:', error);
    return NextResponse.json({ error: 'Error al generar título' }, { status: 500 });
  }
}
