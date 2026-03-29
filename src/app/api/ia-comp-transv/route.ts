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
          content: `Eres un experto en educación peruana y diseño curricular según el Currículo Nacional de Educación Básica del Perú. 
Generas competencias transversales pertinentes para unidades de aprendizaje.
Las competencias transversales principales en el currículo peruano son:
1. "Se desenvuelve en los entornos virtuales generados por las TIC"
2. "Gestiona su aprendizaje de manera autónoma"

DEBES responder SOLO en formato JSON válido.`
        },
        {
          role: 'user',
          content: `Genera actividades y desempeños para las competencias transversales de una unidad de aprendizaje de ${grado}° grado de primaria (Ciclo ${ciclo}) en el Perú.

Título de la unidad: "${tituloUnidad}"
Situación significativa: "${situacionSignificativa || 'No especificada'}"

Debes incluir las 2 competencias transversales principales con sus capacidades correspondientes.

IMPORTANTE: Responde SOLO con un JSON válido sin texto adicional. Usa este formato exacto:
{
  "competenciasTransv": [
    {
      "id": "ct1",
      "compTransvId": "CT_SEVTIC",
      "competenciaNombre": "Se desenvuelve en los entornos virtuales generados por las TIC",
      "capacidadesIds": ["CT_PEV", "CT_GIEV"],
      "capacidadesNombres": ["Personaliza entornos virtuales", "Gestiona información del entorno virtual"],
      "desempenos": "Desempeño específico para el grado...",
      "actividades": "Actividad relacionada con la unidad..."
    },
    {
      "id": "ct2",
      "compTransvId": "CT_GAA",
      "competenciaNombre": "Gestiona su aprendizaje de manera autónoma",
      "capacidadesIds": ["CT_DMA", "CT_OEA"],
      "capacidadesNombres": ["Define metas de aprendizaje", "Organiza estrategias y acciones"],
      "desempenos": "Desempeño específico para el grado...",
      "actividades": "Actividad relacionada con la unidad..."
    }
  ]
}`
        }
      ],
      thinking: { type: 'disabled' }
    });

    const response = completion.choices[0]?.message?.content;
    console.log('IA Comp Transv Response:', response);
    
    let competenciasTransv;
    
    try {
      const jsonMatch = response?.match(/\{[\s\S]*"competenciasTransv"[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        competenciasTransv = parsed.competenciasTransv;
      }
    } catch (parseError) {
      console.error('Error parsing comp transv JSON:', parseError);
    }

    // Si no hay datos, generar valores contextuales
    if (!competenciasTransv || competenciasTransv.length === 0) {
      competenciasTransv = [
        {
          id: `ct_${Date.now()}_1`,
          compTransvId: 'CT_SEVTIC',
          competenciaNombre: 'Se desenvuelve en los entornos virtuales generados por las TIC',
          capacidadesIds: ['CT_PEV', 'CT_GIEV'],
          capacidadesNombres: ['Personaliza entornos virtuales', 'Gestiona información del entorno virtual'],
          desempenos: `Utiliza herramientas digitales básicas de manera autónoma en el desarrollo de "${tituloUnidad}"`,
          actividades: `Búsqueda y selección de información digital relacionada con ${tituloUnidad}`
        },
        {
          id: `ct_${Date.now()}_2`,
          compTransvId: 'CT_GAA',
          competenciaNombre: 'Gestiona su aprendizaje de manera autónoma',
          capacidadesIds: ['CT_DMA', 'CT_OEA'],
          capacidadesNombres: ['Define metas de aprendizaje', 'Organiza estrategias y acciones'],
          desempenos: `Establece metas de aprendizaje claras para desarrollar ${tituloUnidad}`,
          actividades: 'Organización del tiempo y recursos para el logro de objetivos de aprendizaje'
        }
      ];
    }

    // Asegurar que cada item tenga id
    competenciasTransv = competenciasTransv.map((ct: { id?: string }, i: number) => ({
      ...ct,
      id: ct.id || `ct_${Date.now()}_${i}`
    }));

    return NextResponse.json({ competenciasTransv });
  } catch (error) {
    console.error('Error generating competencias transversales:', error);
    return NextResponse.json({ 
      error: 'Error al generar competencias transversales',
      competenciasTransv: [
        {
          id: 'ct_1',
          compTransvId: 'CT_SEVTIC',
          competenciaNombre: 'Se desenvuelve en los entornos virtuales generados por las TIC',
          capacidadesIds: ['CT_PEV'],
          capacidadesNombres: ['Personaliza entornos virtuales'],
          desempenos: 'Utiliza herramientas digitales básicas',
          actividades: 'Búsqueda de información digital'
        },
        {
          id: 'ct_2',
          compTransvId: 'CT_GAA',
          competenciaNombre: 'Gestiona su aprendizaje de manera autónoma',
          capacidadesIds: ['CT_DMA'],
          capacidadesNombres: ['Define metas de aprendizaje'],
          desempenos: 'Establece metas de aprendizaje',
          actividades: 'Organización del tiempo de estudio'
        }
      ]
    }, { status: 500 });
  }
}
