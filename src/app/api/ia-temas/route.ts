import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { grado, ciclo, tituloUnidad, situacionSignificativa, competenciaNombre, capacidades } = body;

    const zai = await ZAI.create();

    const completion = await zai.chat.completions.create({
      model: 'GLM-4-Flash',
      messages: [
        {
          role: 'assistant',
          content: `Eres un experto en educación peruana y diseño curricular según el Currículo Nacional de Educación Básica del Perú. 
Generas temas de aprendizaje pertinentes y contextualizados para unidades de aprendizaje.
DEBES responder SOLO en formato JSON válido.`
        },
        {
          role: 'user',
          content: `Genera 3 temas de aprendizaje para una unidad de aprendizaje de ${grado}° grado de primaria (Ciclo ${ciclo}) en el Perú.

Título de la unidad: "${tituloUnidad}"
Situación significativa: "${situacionSignificativa || 'No especificada'}"
Competencia: "${competenciaNombre || 'No especificada'}"
Capacidades: ${capacidades?.join(', ') || 'No especificadas'}

Los temas deben:
1. Estar directamente relacionados con el título y situación significativa
2. Ser apropiados para el grado y ciclo indicado
3. Permitir desarrollar la competencia y capacidades
4. Ser progresivos y coherentes entre sí
5. Tener una duración adecuada para cada sesión

IMPORTANTE: Responde SOLO con un JSON válido sin texto adicional. Usa este formato exacto:
{"temas": [{"tema": "Nombre del tema 1"}, {"tema": "Nombre del tema 2"}, {"tema": "Nombre del tema 3"}]}`
        }
      ],
      thinking: { type: 'disabled' }
    });

    const response = completion.choices[0]?.message?.content;
    console.log('IA Temas Response:', response);
    
    let temas;
    
    try {
      const jsonMatch = response?.match(/\{[\s\S]*"temas"[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        temas = parsed.temas;
      } else {
        const parsed = JSON.parse(response || '{}');
        temas = parsed.temas;
      }
    } catch (parseError) {
      console.error('Error parsing temas JSON:', parseError);
      // Extraer temas del texto
      const lines = response?.split('\n').filter((l: string) => 
        l.includes('tema') || l.includes('Tema') || l.match(/^\d+\./)
      ) || [];
      temas = lines.slice(0, 3).map((l: string, i: number) => ({
        tema: l.replace(/^\d+\.?\s*[-•]?\s*/, '').replace(/^[Tt]ema\s*\d*:?\s*/, '').trim() || `Tema ${i + 1}`
      }));
    }

    // Si no hay temas, generar algunos contextuales
    if (!temas || temas.length === 0) {
      temas = [
        { tema: `Explorando: ${tituloUnidad}` },
        { tema: `Desarrollando habilidades para: ${tituloUnidad}` },
        { tema: `Aplicando lo aprendido sobre: ${tituloUnidad}` }
      ];
    }

    // Asegurar que cada tema tenga el formato correcto
    temas = temas.map((t: { tema?: string }, i: number) => ({
      id: `tema_${Date.now()}_${i}`,
      tema: typeof t === 'string' ? t : (t.tema || `Tema ${i + 1}`),
      criteriosEvaluacion: [],
      evidencia: '',
      instrumento: 'Lista de cotejo'
    }));

    return NextResponse.json({ temas });
  } catch (error) {
    console.error('Error generating temas:', error);
    return NextResponse.json({ 
      error: 'Error al generar temas',
      temas: [
        { id: `t_${Date.now()}_1`, tema: 'Exploración del tema', criteriosEvaluacion: [], evidencia: '', instrumento: 'Lista de cotejo' },
        { id: `t_${Date.now()}_2`, tema: 'Desarrollo de actividades', criteriosEvaluacion: [], evidencia: '', instrumento: 'Lista de cotejo' },
        { id: `t_${Date.now()}_3`, tema: 'Aplicación y cierre', criteriosEvaluacion: [], evidencia: '', instrumento: 'Lista de cotejo' }
      ]
    }, { status: 500 });
  }
}
