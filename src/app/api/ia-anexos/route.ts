import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      tipoAnexo, // 'texto', 'problema', 'lectura', 'ficha', 'organizador'
      tema, 
      area, 
      competencia,
      grado,
      capacidades,
      cantidad = 1
    } = body;

    if (!tema || !tipoAnexo) {
      return NextResponse.json({ error: 'El tema y tipo de anexo son requeridos' }, { status: 400 });
    }

    const zai = await ZAI.create();

    let prompt = '';
    
    if (tipoAnexo === 'texto') {
      prompt = `Genera ${cantidad} texto(s) informativo(s) sobre "${tema}" para estudiantes de ${grado}° grado de primaria en el área de ${area}.
      
El texto debe:
- Tener un título atractivo
- Tener una extensión apropiada para el grado (150-250 palabras)
- Incluir vocabulario adecuado al nivel
- Tener una estructura clara: introducción, desarrollo, conclusión
- Ser útil para trabajar la competencia: ${competencia}

Genera en formato JSON:
{
  "anexos": [
    {
      "tipo": "texto",
      "titulo": "Título del texto",
      "contenido": "Texto completo...",
      "preguntasComprension": ["Pregunta 1", "Pregunta 2", "Pregunta 3"],
      "vocabulario": ["palabra1: definición", "palabra2: definición"]
    }
  ]
}`;
    } else if (tipoAnexo === 'problema') {
      prompt = `Genera ${cantidad} problema(s) matemático(s) sobre "${tema}" para estudiantes de ${grado}° grado de primaria.

Los problemas deben:
- Tener un contexto real y significativo
- Ser apropiados para el nivel
- Incluir datos numéricos coherentes
- Tener solución verificable
- Relacionarse con la competencia: ${competencia}

Genera en formato JSON:
{
  "anexos": [
    {
      "tipo": "problema",
      "titulo": "Título del problema",
      "enunciado": "Enunciado completo del problema...",
      "datos": ["Dato 1", "Dato 2"],
      "pregunta": "¿Qué se pide calcular?",
      "solucion": "Procedimiento paso a paso...",
      "respuesta": "Respuesta final"
    }
  ]
}`;
    } else if (tipoAnexo === 'lectura') {
      prompt = `Genera ${cantidad} texto(s) de lectura sobre "${tema}" para estudiantes de ${grado}° grado de primaria en el área de ${area}.

El texto debe:
- Ser de tipo narrativo, informativo o descriptivo según convenga
- Tener extensión apropiada (200-300 palabras)
- Incluir elementos que permitan trabajar: ${competencia}
- Capacidades: ${capacidades?.join(', ')}

Genera en formato JSON:
{
  "anexos": [
    {
      "tipo": "lectura",
      "titulo": "Título de la lectura",
      "genero": "narrativo/informativo/descriptivo",
      "contenido": "Texto completo de la lectura...",
      "preguntasAntes": ["Pregunta de anticipación 1", "Pregunta 2"],
      "preguntasDurante": ["Pregunta de comprensión 1", "Pregunta 2"],
      "preguntasDespues": ["Pregunta de reflexión 1", "Pregunta 2"],
      "actividadExtension": "Actividad sugerida para profundizar"
    }
  ]
}`;
    } else if (tipoAnexo === 'ficha') {
      prompt = `Genera ${cantidad} ficha(s) de trabajo sobre "${tema}" para estudiantes de ${grado}° grado de primaria en el área de ${area}.

La ficha debe:
- Tener instrucciones claras
- Incluir ejercicios variados
- Ser apropiada para el nivel
- Relacionarse con: ${competencia}

Genera en formato JSON:
{
  "anexos": [
    {
      "tipo": "ficha",
      "titulo": "Título de la ficha",
      "instrucciones": "Instrucciones generales...",
      "ejercicios": [
        {
          "numero": 1,
          "tipo": "completar/seleccionar/relacionar/resolver",
          "consigna": "Instrucción del ejercicio",
          "contenido": "Contenido del ejercicio..."
        }
      ],
      "respuesta": "Respuestas o solucionario"
    }
  ]
}`;
    } else if (tipoAnexo === 'organizador') {
      prompt = `Genera ${cantidad} organizador(es) visual(es) sobre "${tema}" para estudiantes de ${grado}° grado de primaria en el área de ${area}.

El organizador debe:
- Ser de un tipo apropiado: mapa conceptual, mapa mental, cuadro sinóptico, línea de tiempo, diagrama de causa-efecto
- Tener estructura clara
- Incluir los conceptos principales del tema

Genera en formato JSON:
{
  "anexos": [
    {
      "tipo": "organizador",
      "titulo": "Título del organizador",
      "tipoOrganizador": "mapa conceptual/mapa mental/cuadro sinóptico/línea de tiempo",
      "estructura": {
        "conceptoCentral": "Concepto principal",
        "subconceptos": [
          {
            "nombre": "Subconcepto 1",
            "detalles": ["Detalle 1", "Detalle 2"]
          }
        ]
      },
      "instruccionesUso": "Cómo completar el organizador..."
    }
  ]
}`;
    } else {
      return NextResponse.json({ error: 'Tipo de anexo no válido' }, { status: 400 });
    }

    prompt += '\n\nIMPORTANTE: Responde SOLO con el JSON válido, sin markdown ni explicaciones.';

    const completion = await zai.chat.completions.create({
      model: 'GLM-4-Flash',
      messages: [
        {
          role: 'assistant',
          content: 'Eres un docente experto en educación primaria peruana. Creas materiales educativos de alta calidad para estudiantes. Respondes SOLO en JSON válido.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      thinking: { type: 'disabled' }
    });

    const responseText = completion.choices[0]?.message?.content || '';
    console.log('IA Anexos Response:', responseText.substring(0, 300));
    
    // Intentar parsear la respuesta JSON
    try {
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
      
      const anexos = JSON.parse(cleanResponse);
      return NextResponse.json(anexos);
    } catch (parseError) {
      console.error('Error parsing JSON:', parseError);
      // Retornar estructura básica si falla
      return NextResponse.json({
        anexos: [{
          tipo: tipoAnexo,
          titulo: `Anexo sobre ${tema}`,
          contenido: responseText,
          error: 'No se pudo parsear correctamente'
        }]
      });
    }
  } catch (error) {
    console.error('Error generating anexos:', error);
    return NextResponse.json({ error: 'Error al generar anexos' }, { status: 500 });
  }
}
