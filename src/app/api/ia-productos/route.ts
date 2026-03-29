import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { grado, ciclo, tituloUnidad, situacionSignificativa, proposito } = body;

    const zai = await ZAI.create();

    const completion = await zai.chat.completions.create({
      model: 'GLM-4-Flash',
      messages: [
        {
          role: 'assistant',
          content: 'Eres un experto en educación peruana y diseño curricular según el Currículo Nacional de Educación Básica del Perú. Generas productos de aprendizaje pertinentes y evaluables. DEBES responder SOLO en formato JSON válido.'
        },
        {
          role: 'user',
          content: `Genera 3 productos de aprendizaje para una unidad de aprendizaje de ${grado}° grado de primaria (Ciclo ${ciclo}) en el Perú.

Título de la unidad: "${tituloUnidad}"
Situación significativa: "${situacionSignificativa || 'No especificada'}"
Propósito: "${proposito || 'No especificado'}"

Los productos deben:
1. Ser evidencias tangibles del aprendizaje
2. Ser pertinentes al grado y contexto
3. Permitir evaluar las competencias trabajadas
4. Ser realizables en el tiempo de la unidad
5. SOLO nombres cortos y específicos (sin descripciones)
6. Máximo 5 palabras por nombre de producto

IMPORTANTE: Responde SOLO con un JSON válido sin texto adicional. Usa este formato exacto (SOLO nombres, sin descripción):
{"productos": ["Nombre del producto 1", "Nombre del producto 2", "Nombre del producto 3"]}`
        }
      ],
      thinking: { type: 'disabled' }
    });

    const response = completion.choices[0]?.message?.content;
    console.log('IA Productos Response:', response);
    
    let productos;
    
    try {
      // Intentar extraer JSON del response
      const jsonMatch = response?.match(/\{[\s\S]*"productos"[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        productos = parsed.productos;
      } else {
        const parsed = JSON.parse(response || '{}');
        productos = parsed.productos;
      }
    } catch (parseError) {
      console.error('Error parsing productos JSON:', parseError);
      // Intentar extraer productos del texto si el parsing falla
      const lines = response?.split('\n').filter((l: string) => l.includes('producto') || l.includes('Producto')) || [];
      productos = lines.slice(0, 3).map((l: string) => l.replace(/^[\d\.\-\*]+\s*/, '').trim());
    }

    // Si no hay productos, generar algunos contextuales
    if (!productos || productos.length === 0) {
      productos = [
        'Portafolio de evidencias',
        'Exposición oral',
        'Proyecto integrador'
      ];
    }

    return NextResponse.json({ productos });
  } catch (error) {
    console.error('Error generating productos:', error);
    return NextResponse.json({ 
      error: 'Error al generar productos',
      productos: [
        'Portafolio de evidencias',
        'Exposición oral',
        'Proyecto integrador'
      ]
    }, { status: 500 });
  }
}
