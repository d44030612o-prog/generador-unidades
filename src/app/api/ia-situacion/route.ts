import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { grado, ciclo, tituloUnidad, situacionActual, institucionEducativa, distrito, pais, problematicas, fechasCivicas } = body;

    const zai = await ZAI.create();

    // Construir información de contexto adicional
    const contextoInfo = [];
    if (institucionEducativa) contextoInfo.push(`Institucion Educativa: ${institucionEducativa}`);
    if (distrito) contextoInfo.push(`Distrito: ${distrito}`);
    if (pais) contextoInfo.push(`Pais: ${pais}`);
    
    // Agregar problematicas si estan seleccionadas
    const problematicaInfo = problematicas && problematicas.length > 0 
      ? `\n\nPROBLEMATICA(S) DE LA REALIDAD A ABORDAR:\n${problematicas.map((p: string, i: number) => `${i + 1}. ${p}`).join('\n')}`
      : '';
    
    // Agregar fechas civicas si estan seleccionadas
    const fechasCivicasInfo = fechasCivicas && fechasCivicas.length > 0
      ? `\n\nFECHAS CIVICAS A CONSIDERAR:\n${fechasCivicas.map((f: string, i: number) => `${i + 1}. ${f}`).join('\n')}`
      : '';
    
    const contextoAdicional = contextoInfo.length > 0 ? `\n\nContexto institucional:\n${contextoInfo.join('\n')}` : '';

    const prompt = situacionActual 
      ? `Mejora la siguiente situacion significativa para una unidad de aprendizaje de ${grado} grado de primaria (Ciclo ${ciclo}) en el Peru:

Titulo de la unidad: "${tituloUnidad}"
Situacion actual: "${situacionActual}"${contextoAdicional}${problematicaInfo}${fechasCivicasInfo}

IMPORTANTE: La situacion significativa debe ser:
1. De longitud MEDIA (5-7 oraciones aproximadamente)
2. Clara y bien estructurada
3. Identificar UNA problematica u oportunidad concreta del contexto
4. Incluir detalles relevantes del contexto del distrito${distrito ? ` (${distrito})` : ''}
5. Motivadora y significativa para los estudiantes
6. ${problematicas?.length > 0 ? `Abordar directamente la(s) problematica(s) seleccionada(s)` : 'Basarse en una problematica real de la comunidad o pais'}
7. ${fechasCivicas?.length > 0 ? `Considerar las fechas civicas seleccionadas como contexto adicional` : ''}

La situacion debe tener suficiente detalle para ser comprensible pero sin ser excesivamente larga. Responde SOLO con la situacion significativa mejorada, sin explicaciones adicionales.`
      : `Genera una situacion significativa para una unidad de aprendizaje de ${grado} grado de primaria (Ciclo ${ciclo}) en el Peru.

Titulo de la unidad: "${tituloUnidad}"${contextoAdicional}${problematicaInfo}${fechasCivicasInfo}

IMPORTANTE: La situacion significativa debe ser:
1. De longitud MEDIA (5-7 oraciones aproximadamente)
2. Clara y bien estructurada
3. Identificar UNA problematica u oportunidad concreta del contexto
4. Incluir detalles relevantes del contexto del distrito${distrito ? ` (${distrito})` : ''}
5. Motivadora y significativa para los estudiantes
6. ${problematicas?.length > 0 ? `Abordar directamente la(s) problematica(s) seleccionada(s)` : 'Basarse en una problematica real de la comunidad o pais'}
7. ${fechasCivicas?.length > 0 ? `Considerar las fechas civicas seleccionadas como contexto adicional` : ''}

La situacion debe tener suficiente detalle para ser comprensible pero sin ser excesivamente larga. Responde SOLO con la situacion significativa, sin explicaciones adicionales.`;

    const completion = await zai.chat.completions.create({
      model: 'GLM-4-Flash',
      messages: [
        {
          role: 'assistant',
          content: 'Eres un experto en educacion peruana y diseno curricular. Generas situaciones significativas de longitud MEDIA (5-7 oraciones), bien estructuradas y con suficiente detalle segun el Curriculo Nacional de Educacion Basica del Peru. Las situaciones son comprensibles, motivadoras y significativas para los estudiantes, siempre basadas en problematicas reales de la comunidad o pais.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      thinking: { type: 'disabled' }
    });

    const situacion = completion.choices[0]?.message?.content;

    return NextResponse.json({ situacion });
  } catch (error) {
    console.error('Error generating situacion:', error);
    return NextResponse.json({ error: 'Error al generar situacion' }, { status: 500 });
  }
}
