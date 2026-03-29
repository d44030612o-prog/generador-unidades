import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

// Evidencias por área y competencia
const EVIDENCIAS_POR_AREA_COMPETENCIA: Record<string, Record<string, string[]>> = {
  'COM': {
    'Se comunica oralmente': [
      'Expone oralmente un tema con claridad', 'Sustenta sus argumentos en un debate', 
      'Recita poemas o narraciones con expresividad', 'Participa en dialogos y conversatorios',
      'Realiza entrevistas a companeros', 'Narraciones orales'
    ],
    'Lee diversos tipos de textos': [
      'Analiza textos literarios', 'Interpreta mensajes implícitos en textos', 
      'Infiere información del texto leído', 'Resume textos de diferentes géneros',
      'Elabora fichas de lectura', 'Organizadores visuales de textos'
    ],
    'Escribe diversos tipos de textos': [
      'Redacta textos narrativos', 'Elabora resúmenes y síntesis', 
      'Produce textos informativos', 'Crea cuentos y leyendas',
      'Escribe cartas y mensajes', 'Portafolio de comunicacion'
    ],
    'DEFAULT': [
      'Cuaderno de trabajo', 'Ficha de lectura', 'Exposicion oral', 'Trabajo escrito'
    ]
  },
  'MAT': {
    'Resuelve problemas de cantidad': [
      'Resuelve problemas de cantidad con operaciones', 'Resuelve problemas de equivalencia',
      'Demuestra procedimientos matematicos', 'Justifica soluciones encontradas',
      'Trabajo matematico escrito', 'Ficha de ejercicios resueltos'
    ],
    'Resuelve problemas de regularidad, equivalencia y cambio': [
      'Resuelve problemas de regularidad', 'Resuelve problemas de equivalencia',
      'Identifica patrones y secuencias', 'Elabora tablas de equivalencia',
      'Proyecto matematico', 'Ficha de ejercicios'
    ],
    'Resuelve problemas de forma, movimiento y localización': [
      'Resuelve problemas de forma', 'Construye figuras geometricas',
      'Identifica formas en su entorno', 'Elabora maquetas geometricas',
      'Maqueta geometrica', 'Dibujo geometrico'
    ],
    'Resuelve problemas de gestión de datos e incertidumbre': [
      'Resuelve problemas de gestion de datos', 'Elabora graficos estadisticos',
      'Representa datos en tablas', 'Interpreta encuestas y graficos',
      'Proyecto estadistico', 'Encuesta aplicada'
    ],
    'DEFAULT': [
      'Trabajo matematico escrito', 'Ficha de ejercicios', 'Maqueta geometrica', 'Proyecto matematico'
    ]
  },
  'CNA': {
    'Indaga mediante métodos científicos': [
      'Indaga sobre fenomenos naturales', 'Experimenta y registra datos', 
      'Formula hipotesis y las comprueba', 'Elabora informes de experimentos',
      'Maqueta cientifica', 'Huerto escolar', 'Informe cientifico'
    ],
    'Explica el mundo físico basándose en conocimientos sobre los seres vivos': [
      'Explica procesos cientificos', 'Describe ciclos de vida',
      'Clasifica seres vivos', 'Elabora herbarios',
      'Herbario', 'Album cientifico', 'Cuaderno de campo'
    ],
    'Diseña y construye soluciones tecnológicas': [
      'Disena prototipos tecnologicos', 'Construye modelos cientificos',
      'Planifica proyectos tecnologicos', 'Ejecuta proyectos de innovacion',
      'Prototipo tecnologico', 'Modelo cientifico'
    ],
    'DEFAULT': [
      'Maqueta cientifica', 'Huerto escolar', 'Proyecto ecologico', 'Herbario', 'Album cientifico'
    ]
  },
  'PS': {
    'Construye interpretaciones históricas': [
      'Elabora lineas de tiempo', 'Analiza fuentes historicas',
      'Interpreta hechos historicos', 'Compara épocas diferentes',
      'Mapa historico', 'Linea de tiempo', 'Informe historico'
    ],
    'Actúa y participa responsablemente en el ambiente': [
      'Participa en actividades democraticas', 'Organiza proyectos ciudadanos',
      'Valora su patrimonio local', 'Identifica problemas ambientales',
      'Mapa geografico', 'Maqueta geografica', 'Proyecto ciudadano'
    ],
    'Convive y participa democráticamente': [
      'Practica valores civicos', 'Reconoce su identidad personal y cultural',
      'Participa en asambleas', 'Dramatiza situaciones civicas',
      'Dramatizacion civica', 'Album civico', 'Proyecto comunitario'
    ],
    'DEFAULT': [
      'Mapa historico', 'Proyecto ciudadano', 'Maqueta geografica', 'Album civico'
    ]
  },
  'EF': {
    'Se desenvuelve de manera autónoma a través de su motricidad': [
      'Demuestra habilidades motrices', 'Ejecuta rutinas fisicas',
      'Practica juegos deportivos', 'Desarrolla coordinacion motora',
      'Video demostrativo', 'Ficha de registro fisico'
    ],
    'Asume una vida saludable': [
      'Practica actividad fisica regular', 'Elabora rutinas de ejercicio',
      'Identifica habitos saludables', 'Organiza eventos deportivos',
      'Plan de actividad fisica', 'Registro de habitos'
    ],
    'Interactúa a través de sus habilidades sociomotrices': [
      'Participa en juegos cooperativos', 'Demuestra trabajo en equipo',
      'Organiza torneos deportivos', 'Aplica reglas deportivas',
      'Coreografia', 'Torneo deportivo', 'Organizacion de juego'
    ],
    'DEFAULT': [
      'Coreografia', 'Video demostrativo', 'Torneo deportivo', 'Ficha de registro fisico'
    ]
  },
  'EPT': {
    'Gestiona proyectos de emprendimiento económico o social': [
      'Gestiona proyectos de emprendimiento', 'Administra recursos eficientemente',
      'Plan de negocio', 'Proyecto de emprendimiento', 'Presupuesto'
    ],
    'Diseña y construye soluciones tecnológicas': [
      'Disena proyectos tecnicos', 'Elabora prototipos',
      'Planifica procesos productivos', 'Ejecuta procesos tecnicos',
      'Prototipo tecnologico', 'Manual de procedimientos'
    ],
    'Se desenvuelve en los entornos virtuales generados por las TIC': [
      'Elabora presentaciones digitales', 'Investiga en fuentes virtuales',
      'Usa herramientas digitales', 'Crea contenido multimedia',
      'Presentacion digital', 'Video tutorial'
    ],
    'DEFAULT': [
      'Prototipo tecnologico', 'Plan de negocio', 'Manual de procedimientos', 'Producto artesanal'
    ]
  },
  'AR': {
    'Aprecia de manera crítica manifestaciones artístico-culturales': [
      'Aprecia obras artisticas', 'Analiza expresiones artisticas',
      'Interpreta obras de arte', 'Compara estilos artisticos',
      'Ficha de analisis artistico', 'Album artistico'
    ],
    'Crea proyectos desde los lenguajes artísticos': [
      'Crea obras artisticas visuales', 'Ejecuta composiciones musicales',
      'Realiza representaciones dramaticas', 'Dibujo artistico',
      'Pintura', 'Escultura', 'Collage', 'Mural', 'Portafolio creativo'
    ],
    'DEFAULT': [
      'Dibujo artistico', 'Pintura', 'Escultura', 'Collage', 'Mural', 'Portafolio creativo'
    ]
  },
  'ING': {
    'Se comunica oralmente en inglés': [
      'Se expresa oralmente en ingles', 'Participa en dialogos en ingles',
      'Realiza presentaciones orales', 'Presentacion en ingles oral'
    ],
    'Lee diversos tipos de textos en inglés': [
      'Comprende textos en ingles', 'Interpreta mensajes en ingles',
      'Resume textos en ingles', 'Ficha de lectura en ingles'
    ],
    'Escribe diversos tipos de textos en inglés': [
      'Redacta textos en ingles', 'Elabora presentaciones en ingles',
      'Escribe mensajes y cartas', 'Poster bilingue', 'Carta en ingles'
    ],
    'DEFAULT': [
      'Presentacion en ingles', 'Video en ingles', 'Poster bilingue', 'Album ilustrado'
    ]
  },
  'EDC': {
    'Construye su identidad': [
      'Fortalece su identidad', 'Reconoce su cultura',
      'Valora su historia personal', 'Autobiografia', 'Mapa de identidad'
    ],
    'Convive y participa democráticamente en la búsqueda del bien común': [
      'Participa en actividades civicas', 'Promueve derechos humanos',
      'Practica valores democraticos', 'Proyecto comunitario', 'Asamblea escolar'
    ],
    'DEFAULT': [
      'Proyecto comunitario', 'Campana de sensibilizacion', 'Poster de valores', 'Carta abierta'
    ]
  },
  'DEFAULT': {
    'DEFAULT': [
      'Trabajo escrito', 'Exposicion oral', 'Maqueta', 'Proyecto', 'Presentacion', 
      'Cuaderno de trabajo', 'Ficha de trabajo', 'Producto elaborado', 'Poster', 'Organizador visual'
    ]
  }
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { grado, ciclo, competenciaNombre, capacidades, estandar, desempenos, tema, areaNombre, areaCodigo } = body;

    const zai = await ZAI.create();

    // Construir el prompt incluyendo el TEMA si está disponible
    const temaInfo = tema 
      ? `\nTEMA DE LA UNIDAD: "${tema}"\n` 
      : '';
    
    const areaInfo = areaNombre 
      ? `\nÁREA CURRICULAR: ${areaNombre}\n` 
      : '';

    const completion = await zai.chat.completions.create({
      model: 'GLM-4-Flash',
      messages: [
        {
          role: 'assistant',
          content: `Eres un experto en evaluación educativa peruana según el Currículo Nacional de Educación Básica del Perú. 
Generas criterios de evaluación en el formato: [Verbo/Habilidad] + [Contenido] + [Condición].
Los criterios deben estar alineados con la competencia, capacidades, estándar, desempeños y TEMA proporcionados.
Usa verbos como: Identifica, Selecciona, Organiza, Explica, Aplica, Argumenta, Representa, Formula, Evalúa, Demuestra, Construye, Diseña, Expresa, Infiere, Comunica, Resuelve, etc.

IMPORTANTE: Si se proporciona un TEMA, los criterios deben estar DIRECTAMENTE relacionados con ese tema específico.`
        },
        {
          role: 'user',
          content: `Genera 3 criterios de evaluación específicos para ${grado}° grado de primaria (Ciclo ${ciclo}) en el Perú.
${areaInfo}${temaInfo}
Competencia: "${competenciaNombre}"
Capacidades: ${capacidades?.join(', ') || 'No especificadas'}
Estándar del ciclo: "${estandar || 'No especificado'}"
Desempeños del grado: ${desempenos?.join('; ') || 'No especificados'}

INSTRUCCIONES CRÍTICAS:
1. Cada criterio debe estar directamente relacionado con el TEMA de la unidad (si se proporciona)
2. Los criterios deben reflejar las capacidades y la competencia seleccionada
3. Seguir estrictamente el formato: [Verbo/Habilidad] + [Contenido] + [Condición]
4. Ser evaluable y observable en el contexto del tema
5. Ser apropiado para el grado y ciclo indicado

Ejemplos de formato correcto:
- "Identifica datos explícitos en el enunciado a través de la lectura comprensiva del texto."
- "Resuelve problemas de cantidad utilizando estrategias heurísticas con material concreto."

Responde SOLO con un JSON con la propiedad "criterios" que contenga un array de 3 strings. Ejemplo:
{"criterios": ["Criterio 1", "Criterio 2", "Criterio 3"]}`
        }
      ],
      thinking: { type: 'disabled' }
    });

    const response = completion.choices[0]?.message?.content;
    let criterios;
    
    try {
      // Intentar extraer JSON del response
      const jsonMatch = response?.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        criterios = parsed.criterios || [];
      } else {
        const parsed = JSON.parse(response || '{}');
        criterios = parsed.criterios || [];
      }
    } catch {
      // Si no es JSON válido, intentar extraer las líneas que parecen criterios
      const lines = response?.split('\n').filter((l: string) => {
        const trimmed = l.trim();
        return trimmed.length > 20 && !trimmed.startsWith('{') && !trimmed.startsWith('}') && !trimmed.startsWith('[');
      }) || [];
      criterios = lines.slice(0, 3).map((l: string) => l.replace(/^\d+\.?\s*[-•]?\s*/, '').trim());
    }

    // Si no hay criterios, generar algunos por defecto basados en la competencia
    if (criterios.length === 0) {
      criterios = [
        `Identifica información clave de ${competenciaNombre?.toLowerCase() || 'la actividad'} a través de la observación y análisis.`,
        `Organiza datos relevantes mediante tablas y organizadores gráficos apropiados.`,
        `Explica procedimientos utilizados con argumentos lógicos y claros.`
      ];
    }

    // Limitar a máximo 3 criterios
    criterios = criterios.slice(0, 3);

    // Determinar la evidencia más pertinente basada en el tema y competencia
    let evidenciaRecomendada = '';
    
    if (tema && competenciaNombre && areaCodigo) {
      const areaEvidencias = EVIDENCIAS_POR_AREA_COMPETENCIA[areaCodigo] || EVIDENCIAS_POR_AREA_COMPETENCIA['DEFAULT'];
      const evidenciasDisponibles = areaEvidencias[competenciaNombre] || areaEvidencias['DEFAULT'] || [];
      
      if (evidenciasDisponibles.length > 0) {
        // Palabras clave del tema para buscar la evidencia más relevante
        const temaLower = tema.toLowerCase();
        
        // Buscar coincidencias con palabras del tema
        let mejorEvidencia = evidenciasDisponibles[0];
        let mayorCoincidencia = 0;
        
        for (const evid of evidenciasDisponibles) {
          const evidLower = evid.toLowerCase();
          let coincidencias = 0;
          
          // Dividir el tema en palabras y buscar coincidencias
          const palabrasTema = temaLower.split(/\s+/);
          for (const palabra of palabrasTema) {
            if (palabra.length > 3 && evidLower.includes(palabra)) {
              coincidencias++;
            }
          }
          
          // Verificar si el verbo de la evidencia está relacionado con el tema
          const verbosEvidencia = ['expone', 'sustenta', 'recita', 'participa', 'realiza', 'analiza', 
            'interpreta', 'infiere', 'resume', 'elabora', 'redacta', 'produce', 'crea', 'escribe',
            'resuelve', 'demuestra', 'justifica', 'identifica', 'construye', 'indaga', 'experimenta',
            'formula', 'explica', 'describe', 'clasifica', 'disena', 'participa', 'organiza', 
            'valora', 'practica', 'dramatiza', 'ejecuta', 'desarrolla', 'gestiona', 'administra',
            'investiga', 'usa', 'aprecia', 'compara', 'fortalece', 'reconoce', 'promueve'];
          
          for (const verbo of verbosEvidencia) {
            if (evidLower.includes(verbo) && temaLower.includes(verbo)) {
              coincidencias += 2; // Mayor peso a coincidencias de verbos
            }
          }
          
          // Coincidencias especiales por tipo de actividad
          if (temaLower.includes('oral') || temaLower.includes('exposicion') || temaLower.includes('debate')) {
            if (evidLower.includes('oral') || evidLower.includes('expone') || evidLower.includes('sustenta')) {
              coincidencias += 3;
            }
          }
          if (temaLower.includes('texto') || temaLower.includes('lectura') || temaLower.includes('libro')) {
            if (evidLower.includes('texto') || evidLower.includes('lee') || evidLower.includes('ficha')) {
              coincidencias += 3;
            }
          }
          if (temaLower.includes('escri') || temaLower.includes('redact') || temaLower.includes('texto')) {
            if (evidLower.includes('escri') || evidLower.includes('redact') || evidLower.includes('produce')) {
              coincidencias += 3;
            }
          }
          if (temaLower.includes('problema') || temaLower.includes('operacion') || temaLower.includes('calculo')) {
            if (evidLower.includes('resuelve') || evidLower.includes('problema') || evidLower.includes('ejercicio')) {
              coincidencias += 3;
            }
          }
          if (temaLower.includes('figura') || temaLower.includes('geometr') || temaLower.includes('forma')) {
            if (evidLower.includes('figura') || evidLower.includes('geometr') || evidLower.includes('maqueta')) {
              coincidencias += 3;
            }
          }
          if (temaLower.includes('experimento') || temaLower.includes('ciencia') || temaLower.includes('investig')) {
            if (evidLower.includes('indaga') || evidLower.includes('experiment') || evidLower.includes('informe')) {
              coincidencias += 3;
            }
          }
          if (temaLower.includes('historia') || temaLower.includes('pasado') || temaLower.includes('epoca')) {
            if (evidLower.includes('historia') || evidLower.includes('linea de tiempo') || evidLower.includes('mapa')) {
              coincidencias += 3;
            }
          }
          if (temaLower.includes('arte') || temaLower.includes('dibujo') || temaLower.includes('pintura') || temaLower.includes('musica')) {
            if (evidLower.includes('artist') || evidLower.includes('dibujo') || evidLower.includes('pintura') || evidLower.includes('crea')) {
              coincidencias += 3;
            }
          }
          if (temaLower.includes('deport') || temaLower.includes('juego') || temaLower.includes('ejercicio')) {
            if (evidLower.includes('fisic') || evidLower.includes('deport') || evidLower.includes('juego') || evidLower.includes('motriz')) {
              coincidencias += 3;
            }
          }
          if (temaLower.includes('proyecto') || temaLower.includes('emprend')) {
            if (evidLower.includes('proyecto') || evidLower.includes('plan') || evidLower.includes('emprend')) {
              coincidencias += 3;
            }
          }
          
          if (coincidencias > mayorCoincidencia) {
            mayorCoincidencia = coincidencias;
            mejorEvidencia = evid;
          }
        }
        
        evidenciaRecomendada = mejorEvidencia;
      }
    }

    return NextResponse.json({ criterios, evidencia: evidenciaRecomendada });
  } catch (error) {
    console.error('Error generating criterios:', error);
    return NextResponse.json({ 
      error: 'Error al generar criterios',
      criterios: [
        'Identifica información relevante del contexto mediante la observación directa.',
        'Organiza datos recolectados a través de tablas y organizadores gráficos.',
        'Explica sus conclusiones utilizando evidencia del trabajo realizado.'
      ]
    }, { status: 500 });
  }
}
