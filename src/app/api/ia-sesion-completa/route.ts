import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

// ============================================
// PROCESOS DIDÁCTICOS POR ÁREA SEGÚN CNEB
// ============================================

const PROCESOS_DIDACTICOS: Record<string, Record<string, string[]>> = {
  'MATEMÁTICA': {
    'Resuelve problemas de cantidad': [
      'Familiarización con el problema: Entender de qué trata la situación problemática.',
      'Búsqueda y ejecución de estrategias: Planificar y probar rutas de solución.',
      'Socialización de representaciones: Explicar lo que hizo usando material concreto, gráfico y simbólico.',
      'Reflexión y formalización: Consolidar el concepto matemático o la regla aprendida.',
      'Planteamiento de otros problemas: Transferir lo aprendido a situaciones nuevas.'
    ],
    'Resuelve problemas de regularidad, equivalencia y cambio': [
      'Familiarización con el problema: Identificar patrones y relaciones.',
      'Búsqueda y ejecución de estrategias: Usar tablas, gráficos y ecuaciones.',
      'Socialización de representaciones: Comunicar los patrones encontrados.',
      'Reflexión y formalización: Generalizar reglas y fórmulas.',
      'Planteamiento de otros problemas: Aplicar a nuevas situaciones de variación.'
    ],
    'Resuelve problemas de forma, movimiento y localización': [
      'Familiarización con el problema: Ubicar en el espacio y formas geométricas.',
      'Búsqueda y ejecución de estrategias: Usar material concreto y dibujos.',
      'Socialización de representaciones: Describir ubicaciones y formas.',
      'Reflexión y formalización: Definir propiedades geométricas.',
      'Planteamiento de otros problemas: Resolver problemas de localización.'
    ],
    'Resuelve problemas de gestión de datos e incertidumbre': [
      'Familiarización con el problema: Identificar datos e información.',
      'Búsqueda y ejecución de estrategias: Recolectar y organizar datos.',
      'Socialización de representaciones: Elaborar tablas y gráficos estadísticos.',
      'Reflexión y formalización: Interpretar resultados y probabilidades.',
      'Planteamiento de otros problemas: Aplicar en situaciones reales de datos.'
    ]
  },
  'COMUNICACIÓN': {
    'Se comunica oralmente': [
      'Antes del diálogo/exposición: Planificar el propósito y organizar ideas previas.',
      'Durante el diálogo/exposición: Escuchar activamente y expresar ideas (inicio, desarrollo, cierre).',
      'Después del diálogo/exposición: Reflexionar sobre lo dicho y escuchado.'
    ],
    'Lee diversos tipos de textos': [
      'Antes de la lectura: Predicciones, hipótesis y propósito lector.',
      'Durante la lectura: Lectura silenciosa, relectura, subrayado y deducciones.',
      'Después de la lectura: Contrastar hipótesis, resúmenes y organizadores.'
    ],
    'Escribe diversos tipos de textos': [
      'Planificación: Definir el destinatario, el tema y el formato del texto.',
      'Textualización: Redactar el primer borrador (manuscrito o digital).',
      'Revisión: Corregir, editar y publicar el texto final.'
    ]
  },
  'PERSONAL SOCIAL': {
    'Construye su identidad': [
      'Problematización: Analizar una situación dilemática personal.',
      'Análisis de información: Buscar información sobre valores y derechos.',
      'Toma de decisiones / Acuerdo o Compromiso: Establecer posturas personales.'
    ],
    'Convive y participa democráticamente': [
      'Problematización: Analizar una situación de convivencia o ciudadanía.',
      'Análisis de información: Buscar información sobre normas y derechos.',
      'Toma de decisiones / Acuerdo o Compromiso: Establecer compromisos de acción.'
    ],
    'Construye interpretaciones históricas': [
      'Problematización: Formular preguntas sobre el pasado.',
      'Análisis de información: Buscar y contrastar fuentes históricas.',
      'Toma de decisiones / Acuerdo o Compromiso: Elaborar explicaciones históricas.'
    ],
    'Gestiona responsablemente el espacio y el ambiente': [
      'Problematización: Identificar problemas ambientales o espaciales.',
      'Análisis de información: Investigar causas y consecuencias.',
      'Toma de decisiones / Acuerdo o Compromiso: Proponer soluciones sostenibles.'
    ],
    'Gestiona responsablemente los recursos económicos': [
      'Problematización: Identificar situaciones económicas del contexto.',
      'Análisis de información: Buscar información sobre ahorro y consumo.',
      'Toma de decisiones / Acuerdo o Compromiso: Tomar decisiones financieras responsables.'
    ]
  },
  'CIENCIA Y TECNOLOGÍA': {
    'Indaga mediante métodos científicos': [
      'Planteamiento del problema: Formular pregunta investigable.',
      'Planteamiento de hipótesis: Proponer posibles respuestas.',
      'Elaboración del plan de acción: Diseñar experimentos o búsqueda de información.',
      'Recojo de datos y análisis de resultados: Observar, registrar y analizar.',
      'Estructuración del saber construido: Comparar hipótesis con resultados.',
      'Evaluación y comunicación: Compartir lo aprendido.'
    ],
    'Explica el mundo físico basándose en conocimientos sobre los seres vivos, materia y energía, biodiversidad, Tierra y universo': [
      'Planteamiento del problema: ¿Por qué ocurre este fenómeno natural?',
      'Planteamiento de hipótesis / Postura personal: Explicación inicial basada en saberes previos.',
      'Elaboración del plan de acción: Definir fuentes de información a consultar.',
      'Recojo de datos y análisis de fuentes: Leer, analizar y extraer información científica.',
      'Estructuración del saber construido: Contrastar hipótesis con información científica.',
      'Evaluación y comunicación: Explicar el fenómeno con argumentos científicos.'
    ],
    'Diseña y construye soluciones tecnológicas para resolver problemas de su entorno': [
      'Determinación de una alternativa de solución tecnológica: Identificar problema y proponer solución.',
      'Diseño de la alternativa de solución tecnológica: Elaborar esquemas, seleccionar materiales.',
      'Implementación y validación de la alternativa de solución tecnológica: Construir y probar prototipo.',
      'Evaluación y comunicación del funcionamiento y del impacto: Probar en contexto real y explicar.'
    ]
  },
  'ARTE Y CULTURA': {
    'Aprecia de manera crítica manifestaciones artístico-culturales': [
      'Percibe: Observar y experimentar la obra artística.',
      'Contextualizar: Situar la obra en su contexto histórico y cultural.',
      'Describir: Identificar elementos formales y materiales.',
      'Analizar: Interpretar significados y mensajes.'
    ],
    'Crea proyectos desde los lenguajes artísticos': [
      'Desafiar: Explorar el problema creativo.',
      'Imaginar/Generar ideas: Proponer soluciones creativas.',
      'Planificar: Organizar el proceso de creación.',
      'Explorar/Experimentar: Probar técnicas y materiales.',
      'Producir: Crear la obra artística.',
      'Revisar: Evaluar y mejorar la creación.'
    ]
  },
  'EDUCACIÓN RELIGIOSA': {
    'Construye su identidad como persona humana, amada por Dios, digna, libre y trascendente, comprendiendo la doctrina de su propia religión, abierto al diálogo con las que le son cercanas': [
      'Ver: Observar la realidad (el hecho de vida).',
      'Juzgar: Iluminar con la Palabra de Dios y el Magisterio.',
      'Actuar: Compromiso personal y grupal.',
      'Revisar: Evaluar el proceso vivido.',
      'Celebrar: Agradecer y celebrar la fe.'
    ],
    'Asume la experiencia del encuentro personal y comunitario con Dios en su proyecto de vida en coherencia con su creencia religiosa': [
      'Ver: Identificar experiencias de encuentro con Dios.',
      'Juzgar: Reflexionar desde la fe y la comunidad.',
      'Actuar: Concretar compromisos de vida cristiana.',
      'Revisar: Evaluar la coherencia entre fe y vida.',
      'Celebrar: Vivir la liturgia y los sacramentos.'
    ]
  },
  'EDUCACIÓN FÍSICA': {
    'Se desenvuelve de manera autónoma a través de su motricidad': [
      'Actividad de inicio: Calentamiento y activación corporal.',
      'Actividad principal: Retos motrices y práctica específica.',
      'Actividad de cierre: Vuelta a la calma, higiene y reflexión.'
    ],
    'Asume una vida saludable': [
      'Actividad de inicio: Activación y preparación física.',
      'Actividad principal: Ejercicios de resistencia, fuerza y flexibilidad.',
      'Actividad de cierre: Relajación y reflexión sobre hábitos saludables.'
    ],
    'Interactúa a través de sus habilidades sociomotrices': [
      'Actividad de inicio: Juegos de integración y comunicación.',
      'Actividad principal: Juegos cooperativos y deportes.',
      'Actividad de cierre: Reflexión sobre el trabajo en equipo.'
    ]
  }
};

function getProcesosDidacticos(area: string, competencia: string): string[] {
  const areaProcesos = PROCESOS_DIDACTICOS[area];
  if (!areaProcesos) return ['Gestión y acompañamiento del aprendizaje'];
  
  // Buscar coincidencia parcial de competencia
  for (const [key, value] of Object.entries(areaProcesos)) {
    if (competencia.toLowerCase().includes(key.toLowerCase()) || 
        key.toLowerCase().includes(competencia.toLowerCase())) {
      return value;
    }
  }
  
  // Retornar el primer conjunto de procesos del área
  return Object.values(areaProcesos)[0] || ['Gestión y acompañamiento del aprendizaje'];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      grado, 
      ciclo, 
      tituloUnidad, 
      situacionSignificativa, 
      tema, 
      areaCodigo, 
      areaNombre,
      competenciaNombre,
      capacidades,
      desempenos,
      criteriosEvaluacion,
      evidencia,
      instrumento,
      enfoquesTransversales,
      competenciasTransversales,
      institucionEducativa,
      docente,
      subdirector,
      seccion,
      numeroSesion
    } = body;

    if (!tema || !tema.trim()) {
      return NextResponse.json({ error: 'El tema es requerido' }, { status: 400 });
    }

    // Obtener procesos didácticos específicos del área y competencia
    const procesosDidacticos = getProcesosDidacticos(areaNombre || areaCodigo, competenciaNombre || '');

    const zai = await ZAI.create();

    const prompt = `Eres un experto docente peruano. Genera una SESIÓN DE APRENDIZAJE completa para ${grado}° grado de primaria (Ciclo ${ciclo}).

DATOS:
- Título de Unidad: "${tituloUnidad || 'Unidad de aprendizaje'}"
- Área: ${areaCodigo} - ${areaNombre}
- Competencia: ${competenciaNombre || 'Competencia del área'}
- Capacidades: ${capacidades?.join(', ') || 'Capacidades del área'}
- Desempeños: ${desempenos?.join('; ') || 'Desempeños del grado'}
- Tema de la sesión: "${tema}"
- Situación Significativa: "${situacionSignificativa || 'Situación del contexto'}"

PROCESOS DIDÁCTICOS DEL ÁREA (${areaNombre || areaCodigo}):
${procesosDidacticos.map((p, i) => `${i + 1}. ${p}`).join('\n')}

Genera un JSON con esta estructura EXACTA. El campo "actividades" debe contener TODO el contenido detallado:

{
  "numeroSesion": ${numeroSesion || 1},
  "titulo": "Sesión ${numeroSesion || 1}: ${tema}",
  "datosInformativos": {
    "institucionEducativa": "${institucionEducativa || 'I.E.'}",
    "nombreUnidad": "${tituloUnidad || ''}",
    "nombreSesion": "${tema}",
    "docente": "${docente || ''}",
    "subdirector": "${subdirector || ''}",
    "fecha": "Por definir",
    "gradoSeccion": "${grado}° \\"${seccion || 'A'}\\"",
    "area": "${areaCodigo}",
    "competencia": "${competenciaNombre}",
    "capacidades": "${capacidades?.join(', ')}"
  },
  "propositosEvidencias": {
    "area": "${areaCodigo}",
    "competenciasCapacidades": "${competenciaNombre} - ${capacidades?.join(', ')}",
    "desempenos": "${desempenos?.join('; ')}",
    "criterios": "${criteriosEvaluacion?.join('; ')}",
    "evidencias": "${evidencia}",
    "instrumentos": "${instrumento}"
  },
  "competenciasTransversales": [
    {
      "competenciaTransversal": "${competenciasTransversales?.[0]?.nombre || 'Se desenvuelve en entornos virtuales'}",
      "capacidades": "${competenciasTransversales?.[0]?.capacidades?.join(', ') || 'Gestiona información'}",
      "enfoqueTransversal": "${enfoquesTransversales?.[0]?.nombre || 'Enfoque Ambiental'}",
      "valores": "${enfoquesTransversales?.[0]?.valores?.[0] || 'Solidaridad planetaria'}",
      "actitudes": "Docentes y estudiantes promueven el cuidado del ambiente"
    }
  ],
  "procesosSesion": {
    "inicio": {
      "momento": "I. INICIO",
      "actividades": "CONTENIDO COMPLETO DEL INICIO (15 minutos)\\n\\n1. SALUDO Y BIENVENIDA\\n• Saludo cordial a los estudiantes.\\n• Oración o agradecimiento según el contexto de la I.E.\\n\\n2. ASISTENCIA\\n• Verificar la asistencia del día.\\n\\n3. MOTIVACIÓN Y SABERES PREVIOS\\n🔴 Estudiantes en Inicio: ${generarActividadInicio(tema, areaNombre, 'inicio')}\\n🟡 Estudiantes en Proceso: ${generarActividadInicio(tema, areaNombre, 'proceso')}\\n🟢 Estudiantes en Dominio: ${generarActividadInicio(tema, areaNombre, 'dominio')}\\n\\n4. CONFLICTO COGNITIVO\\n• Plantear pregunta problematizadora: ${generarPreguntaProblematizadora(tema, areaNombre)}\\n\\n5. TÍTULO DE LA SESIÓN\\n• Escribir en la pizarra: \\"${tema}\\"\\n• Los estudiantes copian en su cuaderno.\\n\\n6. PROPÓSITO DEL DÍA\\n• Hoy aprenderemos a ${generarProposito(tema, areaNombre, competenciaNombre)}.\\n\\n7. CRITERIOS DE EVALUACIÓN\\n• ${criteriosEvaluacion?.join('\\n• ') || 'Criterios a evaluar'}\\n\\n8. ACUERDOS DE CONVIVENCIA\\n• Escuchar con respeto, levantar la mano para participar, trabajar en equipo.",
      "recursos": "Pizarra, plumones, tarjetas visuales, imágenes del tema",
      "tiempo": "(15 minutos)"
    },
    "desarrollo": {
      "momento": "II. DESARROLLO",
      "actividades": "DESARROLLO DE LA SESIÓN - ${tema} (60 minutos)\\n\\nPROCESOS DIDÁCTICOS DEL ÁREA ${areaNombre || areaCodigo}:\\n\\n${procesosDidacticos.map((p, i) => `${i + 1}. ${p}\\n   🔴 En Inicio: ${generarActividadDesarrollo(tema, areaNombre, p, 'inicio')}\\n   🟡 En Proceso: ${generarActividadDesarrollo(tema, areaNombre, p, 'proceso')}\\n   🟢 En Dominio: ${generarActividadDesarrollo(tema, areaNombre, p, 'dominio')}\\n`).join('\\n')}\\nRETROALIMENTACIÓN DIFERENCIADA:\\n🔴 En Inicio: Retroalimentación directa con modelado, usar ejemplos concretos, andamiaje visible.\\n🟡 En Proceso: Retroalimentación con preguntas guía, refuerzo positivo, sugerencias de mejora.\\n🟢 En Dominio: Retroalimentación reflexiva, extensión del aprendizaje, nuevos desafíos.",
      "recursos": "Fichas diferenciadas por nivel, material concreto, organizadores gráficos, cuaderno de trabajo",
      "tiempo": "(60 minutos)"
    },
    "cierre": {
      "momento": "III. CIERRE",
      "actividades": "CIERRE DE LA SESIÓN (10 minutos)\\n\\nMETACOGNICIÓN DIFERENCIADA:\\n🔴 En Inicio (Reflexión guiada con apoyo visual):\\n• ¿Qué aprendiste hoy? Señala la imagen.\\n• ¿Te gustó la actividad? Usa las caritas.\\n\\n🟡 En Proceso (Reflexión moderada):\\n• ¿Cómo realizaste tu trabajo? Explica.\\n• ¿Qué fue lo que más te gustó?\\n\\n🟢 En Dominio (Metacognición profunda):\\n• ¿Para qué te servirá lo que aprendiste?\\n• ¿Qué mejorarías la próxima vez?\\n\\nVERIFICACIÓN DE ACUERDOS DE CONVIVENCIA:\\n• ¿Cumplimos nuestros acuerdos? ¿Cuáles?\\n\\nREFLEXIÓN FINAL - IDEAS FUERZA:\\n📝 ${tema}\\n🔗 Lo aprendido se relaciona con ${generarRelacion(tema, areaNombre)}\\n✍️ Podemos aplicarlo en ${generarAplicacion(tema, areaNombre)}",
      "recursos": "Ficha de metacognición, tarjetas de reflexión, autoevaluación visual",
      "tiempo": "(10 minutos)"
    }
  },
  "reflexionDocente": {
    "avances": "¿Qué avances tuvieron mis estudiantes en el desarrollo de la competencia ${competenciaNombre || 'del área'}?",
    "dificultades": "¿Qué dificultades se observaron durante el desarrollo de la sesión sobre ${tema}?",
    "refuerzo": "¿Qué aprendizajes debo reforzar en las próximas sesiones?"
  },
  "listaCotejo": {
    "area": "${areaCodigo}",
    "competencia": "${competenciaNombre}",
    "capacidades": ${JSON.stringify(capacidades || ['Capacidad 1', 'Capacidad 2'])},
    "criterios": ${JSON.stringify(criteriosEvaluacion || ['Criterio 1', 'Criterio 2', 'Criterio 3'])}
  }
}

IMPORTANTE: 
1. Genera contenido ESPECÍFICO y DETALLADO para el tema "${tema}".
2. NO uses placeholders como [Actividad] - escribe el contenido real.
3. Cada actividad debe tener pasos concretos que el docente puede seguir.
4. Incluye diferenciación para los tres niveles: 🔴 Inicio, 🟡 Proceso, 🟢 Dominio.
5. El DESARROLLO debe aplicar los PROCESOS DIDÁCTICOS específicos del área ${areaNombre || areaCodigo}.
6. Responde SOLO con el JSON válido, sin markdown ni explicaciones.`;

    const completion = await zai.chat.completions.create({
      model: 'GLM-4-Flash',
      messages: [
        {
          role: 'assistant',
          content: 'Eres un docente experto en educación primaria peruana. Diseñas sesiones de aprendizaje diferenciadas según el CNEB. Respondes SOLO en JSON válido, sin markdown ni explicaciones adicionales.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      thinking: { type: 'disabled' }
    });

    const responseText = completion.choices[0]?.message?.content || '';
    console.log('IA Sesión Response (first 500 chars):', responseText.substring(0, 500));
    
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
      console.error('Error parsing JSON, returning fallback');
      // Si falla el parseo, crear una sesión estructurada con contenido real
      const sesion = createFallbackSesion({
        grado, ciclo, tituloUnidad, tema, areaCodigo, areaNombre,
        competenciaNombre, capacidades, desempenos, criteriosEvaluacion,
        evidencia, instrumento, enfoquesTransversales, competenciasTransversales,
        institucionEducativa, docente, subdirector, seccion, numeroSesion,
        procesosDidacticos
      });
      return NextResponse.json({ sesion });
    }
  } catch (error) {
    console.error('Error generating sesion completa:', error);
    return NextResponse.json({ error: 'Error al generar sesión completa' }, { status: 500 });
  }
}

// Funciones auxiliares para generar contenido específico
function generarActividadInicio(tema: string, area: string | undefined, nivel: string): string {
  const actividades: Record<string, Record<string, string[]>> = {
    'inicio': {
      'MATEMÁTICA': ['Observan imágenes del problema y responden preguntas cerradas con sí/no', 'Manipulan material concreto para explorar el concepto'],
      'COMUNICACIÓN': ['Escuchan un cuento corto y señalan imágenes relacionadas', 'Observan láminas y nombran elementos'],
      'CIENCIA Y TECNOLOGÍA': ['Observan un objeto o fenómeno y lo describen con palabras simples', 'Tocan y exploran materiales'],
      'PERSONAL SOCIAL': ['Observan imágenes de situaciones y señalan lo que ven', 'Responden preguntas con una palabra'],
      'DEFAULT': ['Observan imágenes relacionadas con el tema', 'Responden preguntas sencillas con apoyo visual']
    },
    'proceso': {
      'MATEMÁTICA': ['Identifican datos del problema con preguntas guía', 'Representan la situación con material semi-concreto'],
      'COMUNICACIÓN': ['Identifican personajes y acciones principales', 'Hacen predicciones sobre el texto'],
      'CIENCIA Y TECNOLOGÍA': ['Formulan preguntas sobre lo observado', 'Registran datos simples en tablas'],
      'PERSONAL SOCIAL': ['Describen la situación presentada', 'Identifican emociones y hechos'],
      'DEFAULT': ['Identifican elementos clave del tema', 'Hacen predicciones y formulan hipótesis']
    },
    'dominio': {
      'MATEMÁTICA': ['Analizan el problema y proponen estrategias', 'Justifican sus respuestas con argumentos'],
      'COMUNICACIÓN': ['Analizan el texto y hacen inferencias', 'Relacionan el contenido con experiencias previas'],
      'CIENCIA Y TECNOLOGÍA': ['Plantean hipótesis sobre el fenómeno', 'Diseñan formas de verificar sus ideas'],
      'PERSONAL SOCIAL': ['Analizan causas y consecuencias', 'Proponen alternativas de solución'],
      'DEFAULT': ['Analizan la situación en profundidad', 'Formulan preguntas de mayor complejidad']
    }
  };
  
  const nivelActividades = actividades[nivel] || actividades['DEFAULT'];
  const areaActividades = nivelActividades[area || 'DEFAULT'] || nivelActividades['DEFAULT'];
  return areaActividades[Math.floor(Math.random() * areaActividades.length)];
}

function generarActividadDesarrollo(tema: string, area: string | undefined, proceso: string, nivel: string): string {
  const prefijos: Record<string, string> = {
    'inicio': 'Con apoyo del docente y material concreto, ',
    'proceso': 'Con guía del docente, ',
    'dominio': 'De manera autónoma, '
  };
  
  const prefijo = prefijos[nivel] || '';
  const procesoLimpio = proceso.split(':')[0].toLowerCase();
  
  if (procesoLimpio.includes('familiarización') || procesoLimpio.includes('antes')) {
    return `${prefijo}identifican y comprenden la situación planteada sobre ${tema}`;
  }
  if (procesoLimpio.includes('búsqueda') || procesoLimpio.includes('estrategia') || procesoLimpio.includes('durante') || procesoLimpio.includes('planificación')) {
    return `${prefijo}aplican estrategias para resolver la situación de ${tema}`;
  }
  if (procesoLimpio.includes('socialización') || procesoLimpio.includes('representación') || procesoLimpio.includes('textualización')) {
    return `${prefijo}comunican y representan lo aprendido sobre ${tema}`;
  }
  if (procesoLimpio.includes('reflexión') || procesoLimpio.includes('formalización') || procesoLimpio.includes('después') || procesoLimpio.includes('revisión')) {
    return `${prefijo}consolidan y formalizan el aprendizaje sobre ${tema}`;
  }
  if (procesoLimpio.includes('problematización') || procesoLimpio.includes('problema')) {
    return `${prefijo}analizan y formulan preguntas sobre ${tema}`;
  }
  if (procesoLimpio.includes('análisis') || procesoLimpio.includes('análisi')) {
    return `${prefijo}buscan y organizan información sobre ${tema}`;
  }
  if (procesoLimpio.includes('toma de decisiones') || procesoLimpio.includes('compromiso')) {
    return `${prefijo}establecen compromisos y conclusiones sobre ${tema}`;
  }
  if (procesoLimpio.includes('actividad') || procesoLimpio.includes('inicio') || procesoLimpio.includes('principal') || procesoLimpio.includes('cierre')) {
    return `${prefijo}participan activamente en las actividades de ${tema}`;
  }
  
  return `${prefijo}desarrollan actividades de ${tema} según el proceso indicado`;
}

function generarPreguntaProblematizadora(tema: string, area: string | undefined): string {
  const preguntas: Record<string, string[]> = {
    'MATEMÁTICA': [
      `¿Cómo podemos resolver esta situación usando matemáticas?`,
      `¿Qué operaciones necesitamos para encontrar la solución?`,
      `¿Qué patrones o relaciones encuentras en esta situación?`
    ],
    'COMUNICACIÓN': [
      `¿Qué mensaje nos quiere transmitir el autor?`,
      `¿Cómo podemos expresar nuestras ideas de manera clara?`,
      `¿Qué información es importante comunicar?`
    ],
    'CIENCIA Y TECNOLOGÍA': [
      `¿Por qué creen que sucede este fenómeno?`,
      `¿Cómo podemos investigar sobre este tema?`,
      `¿Qué evidencia necesitamos para responder?`
    ],
    'PERSONAL SOCIAL': [
      `¿Qué situaciones problemáticas identificamos?`,
      `¿Cómo podemos contribuir a mejorar esta situación?`,
      `¿Qué valores están en juego?`
    ],
    'DEFAULT': [
      `¿Qué sabemos sobre ${tema}?`,
      `¿Qué nos gustaría aprender sobre este tema?`,
      `¿Por qué es importante conocer sobre ${tema}?`
    ]
  };
  
  const areaPreguntas = preguntas[area || 'DEFAULT'] || preguntas['DEFAULT'];
  return areaPreguntas[Math.floor(Math.random() * areaPreguntas.length)];
}

function generarProposito(tema: string, area: string | undefined, competencia: string | undefined): string {
  const verbos: Record<string, string[]> = {
    'MATEMÁTICA': ['resolver problemas', 'calcular', 'identificar patrones', 'representar'],
    'COMUNICACIÓN': ['comunicar ideas', 'comprender textos', 'producir escritos', 'expresar'],
    'CIENCIA Y TECNOLOGÍA': ['indagar', 'experimentar', 'explicar fenómenos', 'diseñar soluciones'],
    'PERSONAL SOCIAL': ['analizar situaciones', 'proponer soluciones', 'convivir democráticamente', 'construir identidad'],
    'DEFAULT': ['aplicar', 'comprender', 'analizar', 'resolver']
  };
  
  const verbosArea = verbos[area || 'DEFAULT'] || verbos['DEFAULT'];
  const verbo = verbosArea[Math.floor(Math.random() * verbosArea.length)];
  
  return `${verbo} sobre ${tema} para desarrollar la competencia de ${competencia || 'área'}`;
}

function generarRelacion(tema: string, area: string | undefined): string {
  return `nuestras experiencias cotidianas y otras áreas curriculares`;
}

function generarAplicacion(tema: string, area: string | undefined): string {
  return `situaciones de la vida diaria y en futuros aprendizajes`;
}

// Función para crear sesión de respaldo con contenido real
function createFallbackSesion(params: {
  grado: string;
  ciclo: string;
  tituloUnidad: string | undefined;
  tema: string;
  areaCodigo: string | undefined;
  areaNombre: string | undefined;
  competenciaNombre: string | undefined;
  capacidades: string[] | undefined;
  desempenos: string[] | undefined;
  criteriosEvaluacion: string[] | undefined;
  evidencia: string | undefined;
  instrumento: string | undefined;
  enfoquesTransversales: any;
  competenciasTransversales: any;
  institucionEducativa: string | undefined;
  docente: string | undefined;
  subdirector: string | undefined;
  seccion: string | undefined;
  numeroSesion: number | undefined;
  procesosDidacticos: string[];
}): SesionData {
  const { 
    grado, ciclo, tituloUnidad, tema, areaCodigo, areaNombre,
    competenciaNombre, capacidades, desempenos, criteriosEvaluacion,
    evidencia, instrumento, enfoquesTransversales, competenciasTransversales,
    institucionEducativa, docente, subdirector, seccion, numeroSesion,
    procesosDidacticos
  } = params;

  // Generar contenido específico para cada momento
  const inicioActividades = `I. INICIO - ${tema} (15 minutos)

1. SALUDO Y BIENVENIDA
• Saludo cordial a los estudiantes.
• Bienvenida y motivación para iniciar el día.

2. ASISTENCIA
• Verificar la asistencia del día.
• Revisar materiales necesarios para la sesión.

3. MOTIVACIÓN Y SABERES PREVIOS
🔴 Estudiantes en Inicio:
   • Observan imágenes relacionadas con ${tema}.
   • Responden preguntas cerradas (sí/no) sobre lo que ven.
   • Reciben apoyo visual y concreto.

🟡 Estudiantes en Proceso:
   • Identifican elementos principales de ${tema}.
   • Describen lo que observan con oraciones simples.
   • Relacionan con experiencias previas.

🟢 Estudiantes en Dominio:
   • Analizan la situación presentada sobre ${tema}.
   • Formulan hipótesis y predicciones.
   • Hacen conexiones con aprendizajes anteriores.

4. CONFLICTO COGNITIVO
• Pregunta problematizadora: ${generarPreguntaProblematizadora(tema, areaNombre)}
• Los estudiantes reflexionan y comparten sus ideas.

5. TÍTULO DE LA SESIÓN
• Se escribe en la pizarra: "${tema}"
• Los estudiantes copian en su cuaderno.

6. PROPÓSITO DEL DÍA
• Hoy aprenderemos a ${generarProposito(tema, areaNombre, competenciaNombre)}.

7. CRITERIOS DE EVALUACIÓN
• ${criteriosEvaluacion?.join('\n• ') || 'Participación activa\nTrabajo colaborativo\nAplicación de aprendizajes'}

8. ACUERDOS DE CONVIVENCIA
• Escuchar con respeto a los compañeros.
• Levantar la mano para participar.
• Cuidar los materiales de trabajo.`;

  const desarrolloActividades = `II. DESARROLLO - ${tema} (60 minutos)

DESARROLLO DE PROCESOS DIDÁCTICOS DEL ÁREA ${areaNombre || areaCodigo}:

${procesosDidacticos.map((p, i) => `${i + 1}. ${p}
   🔴 Estudiantes en Inicio:
   ${generarActividadDesarrollo(tema, areaNombre, p, 'inicio')}
   - Trabajan con fichas guiadas y ejemplos resueltos.
   - Reciben andamiaje constante del docente.
   
   🟡 Estudiantes en Proceso:
   ${generarActividadDesarrollo(tema, areaNombre, p, 'proceso')}
   - Usan organizadores gráficos semi-estructurados.
   - Trabajan con apoyo ocasional del docente.
   
   🟢 Estudiantes en Dominio:
   ${generarActividadDesarrollo(tema, areaNombre, p, 'dominio')}
   - Resuelven desafíos de mayor complejidad.
   - Apoyan a sus compañeros como monitores.

`).join('\n')}

RETROALIMENTACIÓN DIFERENCIADA:
🔴 En Inicio:
   • Retroalimentación directa y modelada.
   • Uso de ejemplos concretos y visuales.
   • Refuerzo positivo de logros parciales.

🟡 En Proceso:
   • Retroalimentación con preguntas guía.
   • Sugerencias específicas de mejora.
   • Estímulo para continuar avanzando.

🟢 En Dominio:
   • Retroalimentación reflexiva.
   • Extensiones y desafíos adicionales.
   • Propuesta de aplicaciones a nuevas situaciones.`;

  const cierreActividades = `III. CIERRE - ${tema} (10 minutos)

METACOGNICIÓN DIFERENCIADA:

🔴 Estudiantes en Inicio (Reflexión guiada):
   • ¿Qué aprendiste hoy? (Señalan imágenes o palabras clave)
   • ¿Cómo te sentiste durante la actividad? (Caritas felices)
   • ¿Te gustó lo que hiciste? (Pulgar arriba/abajo)

🟡 Estudiantes en Proceso (Reflexión moderada):
   • ¿Qué aprendiste hoy sobre ${tema}?
   • ¿Cómo realizaste tu trabajo?
   • ¿Qué fue lo que más te gustó de la sesión?

🟢 Estudiantes en Dominio (Metacognición profunda):
   • ¿Para qué te servirá lo que aprendiste sobre ${tema}?
   • ¿Qué estrategia usaste para resolver las actividades?
   • ¿Qué mejorarías la próxima vez?

VERIFICACIÓN DE ACUERDOS DE CONVIVENCIA:
• ¿Cumplimos nuestros acuerdos hoy?
• ¿Qué acuerdos debemos reforzar?

REFLEXIÓN FINAL - IDEAS FUERZA:
📝 Tema: ${tema}
🔗 Lo aprendido se relaciona con nuestras experiencias diarias.
✍️ Podemos aplicarlo en situaciones de la vida cotidiana.`;

  return {
    numeroSesion: numeroSesion || 1,
    titulo: `Sesión ${numeroSesion || 1}: ${tema}`,
    datosInformativos: {
      institucionEducativa: institucionEducativa || 'I.E.',
      nombreUnidad: tituloUnidad || '',
      nombreSesion: tema,
      docente: docente || '',
      subdirector: subdirector || '',
      fecha: 'Por definir',
      gradoSeccion: `${grado}° "${seccion || 'A'}"`,
      area: areaCodigo,
      competencia: competenciaNombre,
      capacidades: capacidades?.join(', ')
    },
    propositosEvidencias: {
      area: areaCodigo || '',
      competenciasCapacidades: `${competenciaNombre} - ${capacidades?.join(', ')}`,
      desempenos: desempenos?.join('; ') || '',
      criterios: criteriosEvaluacion?.join('; ') || '',
      evidencias: evidencia || '',
      instrumentos: instrumento || 'Lista de cotejo'
    },
    competenciasTransversales: competenciasTransversales?.map((c: { nombre: string; capacidades: string[] }) => ({
      competenciaTransversal: c.nombre,
      capacidades: c.capacidades?.join(', ') || '',
      enfoqueTransversal: enfoquesTransversales?.[0]?.nombre || 'Enfoque Ambiental',
      valores: enfoquesTransversales?.[0]?.valores?.[0] || 'Solidaridad',
      actitudes: 'Docentes y estudiantes promueven el cuidado del ambiente'
    })) || [{
      competenciaTransversal: 'Se desenvuelve en entornos virtuales',
      capacidades: 'Gestiona información del entorno virtual',
      enfoqueTransversal: 'Enfoque Ambiental',
      valores: 'Solidaridad planetaria',
      actitudes: 'Docentes y estudiantes promueven el cuidado del ambiente'
    }],
    procesosSesion: {
      inicio: {
        momento: 'I. INICIO',
        actividades: inicioActividades,
        recursos: 'Pizarra, plumones, tarjetas visuales, imágenes, material concreto',
        tiempo: '(15 minutos)'
      },
      desarrollo: {
        momento: 'II. DESARROLLO',
        actividades: desarrolloActividades,
        recursos: 'Fichas diferenciadas, material concreto, organizadores gráficos, cuaderno de trabajo',
        tiempo: '(60 minutos)'
      },
      cierre: {
        momento: 'III. CIERRE',
        actividades: cierreActividades,
        recursos: 'Ficha de metacognición, tarjetas de reflexión, autoevaluación visual',
        tiempo: '(10 minutos)'
      }
    },
    reflexionDocente: {
      avances: `¿Qué avances tuvieron mis estudiantes en el desarrollo de la competencia "${competenciaNombre || 'del área'}" durante la sesión sobre "${tema}"?`,
      dificultades: `¿Qué dificultades se observaron durante el desarrollo de la sesión sobre "${tema}"?`,
      refuerzo: '¿Qué aprendizajes debo reforzar en las próximas sesiones?'
    },
    listaCotejo: {
      area: areaCodigo || '',
      competencia: competenciaNombre || '',
      capacidades: capacidades || [],
      criterios: criteriosEvaluacion || ['Participación activa', 'Trabajo colaborativo', 'Aplicación de aprendizajes']
    }
  };
}

interface SesionData {
  numeroSesion: number;
  titulo: string;
  datosInformativos: {
    institucionEducativa: string;
    nombreUnidad: string;
    nombreSesion: string;
    docente: string;
    subdirector: string;
    fecha: string;
    gradoSeccion: string;
    area?: string;
    competencia?: string;
    capacidades?: string;
  };
  propositosEvidencias: {
    area: string;
    competenciasCapacidades: string;
    desempenos: string;
    criterios: string;
    evidencias: string;
    instrumentos: string;
  };
  competenciasTransversales: Array<{
    competenciaTransversal: string;
    capacidades: string;
    enfoqueTransversal: string;
    valores: string;
    actitudes: string;
  }>;
  procesosSesion: {
    inicio: { momento: string; actividades: string; recursos: string; tiempo: string };
    desarrollo: { momento: string; actividades: string; recursos: string; tiempo: string };
    cierre: { momento: string; actividades: string; recursos: string; tiempo: string };
  };
  reflexionDocente: {
    avances: string;
    dificultades: string;
    refuerzo: string;
  };
  listaCotejo: {
    area: string;
    competencia: string;
    capacidades: string[];
    criterios: string[];
  };
}
