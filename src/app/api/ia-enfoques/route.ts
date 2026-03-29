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
Generas enfoques transversales pertinentes para unidades de aprendizaje.
Los enfoques transversales principales en el currículo peruano son:
1. Enfoque Ambiental - Valores: Solidaridad planetaria y equidad intergeneracional, Justicia y solidaridad, Respeto a toda forma de vida
2. Enfoque Intercultural - Valores: Respeto a la identidad cultural, Diálogo intercultural
3. Enfoque Igualdad de género - Valores: Igualdad y dignidad, Justicia
4. Enfoque Atención a la diversidad - Valores: Equidad y justicia, Confianza en la persona
5. Enfoque Derechos - Valores: Libertad y respeto, Equidad y justicia
6. Enfoque Búsqueda de la excelencia - Valores: Flexibilidad y apertura, Superación personal

DEBES responder SOLO en formato JSON válido.`
        },
        {
          role: 'user',
          content: `Genera enfoques transversales pertinentes para una unidad de aprendizaje de ${grado}° grado de primaria (Ciclo ${ciclo}) en el Perú.

Título de la unidad: "${tituloUnidad}"
Situación significativa: "${situacionSignificativa || 'No especificada'}"

Selecciona los 2-3 enfoques transversales más pertinentes según el tema de la unidad y la situación significativa.
Para cada enfoque, incluye:
- El nombre del enfoque
- Los valores principales (1-2)
- Acciones observables específicas para el contexto de la unidad

IMPORTANTE: Responde SOLO con un JSON válido sin texto adicional. Usa este formato exacto:
{
  "enfoques": [
    {
      "id": "enf_1",
      "enfoqueId": "ENF_AMBIENTAL",
      "enfoqueNombre": "Enfoque Ambiental",
      "valoresIds": ["VAL_SOLIDARIDAD"],
      "valoresNombres": ["Solidaridad planetaria y equidad intergeneracional"],
      "accionesIds": ["ACC_1"],
      "accionesObservables": ["Acción observable específica relacionada con la unidad"]
    }
  ]
}`
        }
      ],
      thinking: { type: 'disabled' }
    });

    const response = completion.choices[0]?.message?.content;
    console.log('IA Enfoques Response:', response);
    
    let enfoques;
    
    try {
      const jsonMatch = response?.match(/\{[\s\S]*"enfoques"[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        enfoques = parsed.enfoques;
      }
    } catch (parseError) {
      console.error('Error parsing enfoques JSON:', parseError);
    }

    // Si no hay datos, generar valores contextuales según el tipo de unidad
    if (!enfoques || enfoques.length === 0) {
      const tituloLower = tituloUnidad?.toLowerCase() || '';
      
      // Seleccionar enfoques según el contexto del título
      if (tituloLower.includes('ambiente') || tituloLower.includes('naturaleza') || tituloLower.includes('recursos') || tituloLower.includes('ecolog')) {
        enfoques = [
          {
            id: `enf_${Date.now()}_1`,
            enfoqueId: 'ENF_AMBIENTAL',
            enfoqueNombre: 'Enfoque Ambiental',
            valoresIds: ['VAL_SOLIDARIDAD_PLANETARIA'],
            valoresNombres: ['Solidaridad planetaria y equidad intergeneracional'],
            accionesIds: [`acc_${Date.now()}_1`],
            accionesObservables: [`Los estudiantes practican acciones de cuidado del ambiente en el contexto de "${tituloUnidad}"`]
          },
          {
            id: `enf_${Date.now()}_2`,
            enfoqueId: 'ENF_DERECHOS',
            enfoqueNombre: 'Enfoque de Derechos',
            valoresIds: ['VAL_LIBERTAD_RESPETO'],
            valoresNombres: ['Libertad y respeto'],
            accionesIds: [`acc_${Date.now()}_2`],
            accionesObservables: ['Los estudiantes reconocen y respetan los derechos de las personas y del ambiente']
          }
        ];
      } else if (tituloLower.includes('convivencia') || tituloLower.includes('comunidad') || tituloLower.includes('social')) {
        enfoques = [
          {
            id: `enf_${Date.now()}_1`,
            enfoqueId: 'ENF_DERECHOS',
            enfoqueNombre: 'Enfoque de Derechos',
            valoresIds: ['VAL_IGUALDAD_DIGNIDAD'],
            valoresNombres: ['Igualdad y dignidad'],
            accionesIds: [`acc_${Date.now()}_1`],
            accionesObservables: [`Los estudiantes reconocen sus derechos y los de sus compañeros en el desarrollo de "${tituloUnidad}"`]
          },
          {
            id: `enf_${Date.now()}_2`,
            enfoqueId: 'ENF_INTERCULTURAL',
            enfoqueNombre: 'Enfoque Intercultural',
            valoresIds: ['VAL_RESPECTO_IDENTIDAD'],
            valoresNombres: ['Respeto a la identidad cultural'],
            accionesIds: [`acc_${Date.now()}_2`],
            accionesObservables: ['Los estudiantes valoran las diferentes manifestaciones culturales de su comunidad']
          }
        ];
      } else {
        // Enfoques por defecto
        enfoques = [
          {
            id: `enf_${Date.now()}_1`,
            enfoqueId: 'ENF_EXCELENCIA',
            enfoqueNombre: 'Enfoque de Búsqueda de la Excelencia',
            valoresIds: ['VAL_SUPERACION'],
            valoresNombres: ['Superación personal'],
            accionesIds: [`acc_${Date.now()}_1`],
            accionesObservables: [`Los estudiantes demuestran flexibilidad y apertura en el desarrollo de "${tituloUnidad}"`]
          },
          {
            id: `enf_${Date.now()}_2`,
            enfoqueId: 'ENF_DERECHOS',
            enfoqueNombre: 'Enfoque de Derechos',
            valoresIds: ['VAL_EQUIDAD_JUSTICIA'],
            valoresNombres: ['Equidad y justicia'],
            accionesIds: [`acc_${Date.now()}_2`],
            accionesObservables: ['Los estudiantes reconocen la importancia de actuar con justicia en su entorno']
          }
        ];
      }
    }

    // Asegurar que cada item tenga id
    enfoques = enfoques.map((enf: { id?: string }, i: number) => ({
      ...enf,
      id: enf.id || `enf_${Date.now()}_${i}`
    }));

    return NextResponse.json({ enfoques });
  } catch (error) {
    console.error('Error generating enfoques:', error);
    return NextResponse.json({ 
      error: 'Error al generar enfoques transversales',
      enfoques: [
        {
          id: 'enf_1',
          enfoqueId: 'ENF_EXCELENCIA',
          enfoqueNombre: 'Enfoque de Búsqueda de la Excelencia',
          valoresIds: ['VAL_SUPERACION'],
          valoresNombres: ['Superación personal'],
          accionesIds: ['acc_1'],
          accionesObservables: ['Los estudiantes demuestran flexibilidad y apertura en su aprendizaje']
        }
      ]
    }, { status: 500 });
  }
}
