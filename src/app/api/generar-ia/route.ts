import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

interface GenerateRequest {
  grado: string;
  ciclo: string;
  tituloUnidad: string;
  situacionSignificativa: string;
  areasSeleccionadas: string[];
  retos: string[];
  competenciasData: Array<{
    competenciaId: string;
    competenciaNombre: string;
    capacidades: string[];
    estandar: string;
    desempenos: string[];
  }>;
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateRequest = await request.json();
    
    const zai = await ZAI.create();
    
    const prompt = `Eres un especialista en planificación curricular del MINEDU (Ministerio de Educación del Perú). 
Genera una Unidad de Aprendizaje completa en formato JSON con la siguiente estructura:

DATOS:
- Grado: ${body.grado}° de Primaria
- Ciclo: ${body.ciclo}
- Título: ${body.tituloUnidad}
- Situación Significativa: ${body.situacionSignificativa}
- Retos: ${body.retos.join(', ')}

COMPETENCIAS SELECCIONADAS:
${body.competenciasData.map((c, i) => `${i + 1}. ${c.competenciaNombre}
   - Capacidades: ${c.capacidades.join(', ')}
   - Estándar: ${c.estandar}
   - Desempeños: ${c.desempenos.join('; ')}`).join('\n')}

Genera el siguiente contenido en formato JSON:
{
  "proposito": "Propósito general de la unidad (2-3 oraciones)",
  "productos": [
    {"numero": 1, "nombre": "Nombre del producto", "descripcion": "Descripción breve"},
    {"numero": 2, "nombre": "Nombre del producto", "descripcion": "Descripción breve"},
    {"numero": 3, "nombre": "Nombre del producto", "descripcion": "Descripción breve"}
  ],
  "tablasCompetencias": [
    {
      "competenciaNombre": "Nombre de la competencia",
      "capacidades": "Capacidades seleccionadas",
      "estandar": "Estándar del ciclo",
      "desempenos": "Desempeños precisados para esta unidad",
      "tema": "Tema específico de la sesión",
      "criteriosEvaluacion": "1. Criterio uno. 2. Criterio dos. 3. Criterio tres.",
      "evidencia": "Evidencia de aprendizaje",
      "instrumento": "Instrumento de evaluación (Lista de cotejo, Rúbrica, Ficha de observación, etc.)"
    }
  ],
  "tablasEnfoques": [
    {
      "enfoqueNombre": "Enfoque Transversal",
      "valores": "Valores asociados",
      "accionesObservables": "Acciones observables en los estudiantes"
    }
  ],
  "sesiones": [
    {
      "numero": 1,
      "titulo": "Título de la sesión",
      "proposito": "Propósito de aprendizaje de la sesión",
      "descripcion": "Breve descripción de las actividades principales"
    }
  ],
  "recursos": {
    "materiales": "Lista de materiales MINEDU necesarios",
    "recursosTecnologicos": "Recursos tecnológicos a utilizar",
    "preguntasReflexion": ["Pregunta 1 para reflexión docente", "Pregunta 2", "Pregunta 3"]
  }
}

REGLAS IMPORTANTES:
1. Los criterios de evaluación deben seguir el formato: Verbo + Contenido + Condición
2. Las sesiones deben ser coherentes con la situación significativa y los retos planteados
3. Los productos deben responder al reto de la situación significativa
4. Incluye al menos 3 enfoques transversales relevantes
5. Genera entre 8-12 sesiones de aprendizaje
6. Usa lenguaje técnico-pedagógico del Currículo Nacional de la Educación Básica (CNEB)

Responde SOLO con el JSON, sin explicaciones adicionales.`;

    const response = await zai.chat.completions.create({
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    const content = response.choices[0]?.message?.content || '';
    
    // Intentar parsear el JSON de la respuesta
    let jsonContent;
    try {
      // Limpiar la respuesta de posibles caracteres adicionales
      const cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      jsonContent = JSON.parse(cleanContent);
    } catch {
      // Si no es JSON válido, devolver el texto como error estructurado
      return NextResponse.json({ 
        error: 'Error parsing AI response',
        raw: content 
      }, { status: 500 });
    }

    return NextResponse.json(jsonContent);
  } catch (error) {
    console.error('Error generating unit:', error);
    return NextResponse.json({ error: 'Error generating unit' }, { status: 500 });
  }
}
