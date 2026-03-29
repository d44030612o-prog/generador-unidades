import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { grado, ciclo, tituloUnidad, situacionSignificativa, tema, areaCodigo, areaNombre } = body;

    if (!tema || !tema.trim()) {
      return NextResponse.json({ error: 'El tema es requerido' }, { status: 400 });
    }

    const zai = await ZAI.create();

    const prompt = `Genera una sesión de aprendizaje completa para el siguiente tema de una unidad de aprendizaje en educación primaria peruana.

DATOS DE LA UNIDAD:
- Título de la Unidad: "${tituloUnidad || 'No especificado'}"
- Grado: ${grado}° de primaria (Ciclo ${ciclo})
- Área: ${areaCodigo} - ${areaNombre}
- Situación Significativa: "${situacionSignificativa || 'No especificada'}"

TEMA DE LA SESIÓN:
"${tema}"

Genera una sesión de aprendizaje en formato JSON con la siguiente estructura:
{
  "titulo": "Título descriptivo de la sesión (máximo 8 palabras)",
  "proposito": "Propósito de aprendizaje claro y medible (2-3 oraciones)",
  "descripcion": "Descripción detallada de las actividades de la sesión incluyendo: inicio (10 min), desarrollo (60 min), cierre (10 min). Incluye estrategias, recursos y momentos clave."
}

IMPORTANTE:
- La sesión debe estar relacionada con el tema proporcionado
- Usar metodología activa y participativa
- Incluir actividades apropiadas para el grado ${grado}° de primaria
- El propósito debe ser claro y medible
- La descripción debe ser práctica y detallada

Responde SOLO con el JSON, sin explicaciones adicionales ni markdown.`;

    const completion = await zai.chat.completions.create({
      model: 'GLM-4-Flash',
      messages: [
        {
          role: 'assistant',
          content: 'Eres un experto en educación peruana y diseño de sesiones de aprendizaje según el Currículo Nacional de Educación Básica del Perú. Generas sesiones prácticas, activas y significativas.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      thinking: { type: 'disabled' }
    });

    const responseText = completion.choices[0]?.message?.content || '';
    
    // Intentar parsear la respuesta JSON
    try {
      // Limpiar la respuesta de markdown si existe
      let cleanResponse = responseText.trim();
      if (cleanResponse.startsWith('```json')) {
        cleanResponse = cleanResponse.slice(7);
      }
      if (cleanResponse.startsWith('```')) {
        cleanResponse = cleanResponse.slice(3);
      }
      if (cleanResponse.endsWith('```')) {
        cleanResponse = cleanResponse.slice(0, -3);
      }
      
      const sesion = JSON.parse(cleanResponse);
      return NextResponse.json({ sesion });
    } catch {
      // Si falla el parseo, crear una sesión básica
      const sesion = {
        titulo: `Sesión: ${tema.substring(0, 30)}${tema.length > 30 ? '...' : ''}`,
        proposito: `Los estudiantes desarrollarán competencias relacionadas con ${tema}`,
        descripcion: `Inicio (10 min): Activación de saberes previos sobre ${tema}.\n\nDesarrollo (60 min): Los estudiantes trabajarán en actividades relacionadas con ${tema}, aplicando estrategias de aprendizaje activo.\n\nCierre (10 min): Reflexión sobre lo aprendido y metacognición.`
      };
      return NextResponse.json({ sesion });
    }
  } catch (error) {
    console.error('Error generating sesion:', error);
    return NextResponse.json({ error: 'Error al generar sesión' }, { status: 500 });
  }
}
