import { NextResponse } from 'next/server';

// Criterios de Evaluación predefinidos según formato: Verbo + Contenido + Condición
// Organizados por área y competencia

const CRITERIOS_EVALUACION: Record<string, string[]> = {
  // Comunicación
  "COM": [
    "Identifica la idea principal del texto leído mediante la lectura comprensiva.",
    "Infiere el significado de palabras nuevas a partir del contexto de la lectura.",
    "Expresa sus ideas con claridad y coherencia en situaciones comunicativas reales.",
    "Organiza información relevante en esquemas visuales utilizando organizadores gráficos.",
    "Produce textos escritos coherentes siguiendo el proceso de planificación, textualización y revisión.",
    "Opina fundamentando su punto de vista sobre el contenido del texto leído.",
    "Aplica normas ortográficas en la producción de textos escritos.",
    "Participa activamente en diálogos respetando turnos y opiniones diversas."
  ],
  
  // Matemática
  "MAT": [
    "Resuelve problemas de cantidad aplicando estrategias heurísticas.",
    "Comunica procesos de resolución usando lenguaje matemático convencional.",
    "Razona y argumenta generando ideas matemáticas para resolver problemas.",
    "Elabora representaciones con material concreto para resolver problemas aditivos.",
    "Establece relaciones entre datos para resolver problemas multiplicativos.",
    "Mide y compara magnitudes utilizando unidades convencionales.",
    "Interpreta datos estadísticos presentados en tablas y gráficos.",
    "Aplica propiedades de las operaciones en situaciones problemáticas."
  ],
  
  // Ciencia y Tecnología
  "CT": [
    "Indaga mediante métodos científicos situaciones del entorno natural.",
    "Explica fenómenos naturales basándose en conocimientos científicos.",
    "Diseña y construye prototipos tecnológicos para resolver problemas del entorno.",
    "Registra datos de observaciones sistemáticas en fichas de campo.",
    "Evalúa las implicancias del saber científico en la vida cotidiana.",
    "Formula hipótesis basándose en conocimientos previos y observaciones.",
    "Argumenta la importancia de la conservación del ambiente con evidencia científica."
  ],
  
  // Personal Social
  "PS": [
    "Convive respetándose a sí mismo y a los demás en espacios democráticos.",
    "Participa en acciones colectivas para el bienestar común del aula.",
    "Construye su identidad personal valorando sus características y logros.",
    "Reflexiona sobre sus derechos y deberes en situaciones de la vida diaria.",
    "Propone soluciones pacíficas ante situaciones de conflicto en el aula.",
    "Practica hábitos saludables para el cuidado de su cuerpo e integridad.",
    "Reconoce y valora la diversidad cultural de su comunidad local."
  ],
  
  // Arte y Cultura
  "AYC": [
    "Explora elementos del arte para expresar ideas y emociones.",
    "Crea proyectos artísticos utilizando diversos materiales y técnicas.",
    "Aprecia manifestaciones artísticas valorando su significado cultural.",
    "Experimenta con sonidos, colores y formas en producciones artísticas.",
    "Expresa sentimientos a través de diferentes lenguajes artísticos."
  ],
  
  // Educación Religiosa
  "ER": [
    "Construye su identidad como persona humana amada por Dios.",
    "Asume la experiencia del encuentro personal y comunitario con Dios.",
    "Vive su fe en actitudes coherentes con el mensaje de Jesús.",
    "Respeta las diferentes expresiones religiosas de su entorno.",
    "Participa en celebraciones religiosas de su comunidad de fe."
  ],
  
  // Educación Física
  "EF": [
    "Se desenvuelve corporalmente de manera autónoma en situaciones motrices.",
    "Utiliza habilidades motrices básicas en juegos y actividades físicas.",
    "Interactúa con seguridad y respeto en prácticas lúdicas diversas.",
    "Practica actividades físicas para mejorar su condición corporal.",
    "Participa en juegos cooperativos respetando reglas y compañeros."
  ],
  
  // Inglés
  "ING": [
    "Se comunica oralmente en inglés en situaciones cotidianas simples.",
    "Obtiene información de textos orales y escritos en inglés.",
    "Produce textos escritos breves en inglés con vocabulario básico.",
    "Participa en diálogos simples usando expresiones cotidianas en inglés."
  ]
};

// Verbos para criterios personalizados
const VERBOS = [
  "Identifica", "Reconoce", "Describe", "Explica", "Analiza", "Compara",
  "Clasifica", "Ordena", "Organiza", "Representa", "Interpreta", "Infiere",
  "Aplica", "Utiliza", "Emplea", "Resuelve", "Formula", "Propone",
  "Evalúa", "Valora", "Argumenta", "Demuestra", "Participa", "Colabora",
  "Produce", "Elabora", "Construye", "Diseña", "Crea", "Planifica",
  "Comunica", "Expresa", "Presenta", "Muestra", "Practica", "Ejecuta"
];

// Contenidos por área
const CONTENIDOS: Record<string, string[]> = {
  "COM": [
    "la idea principal del texto",
    "el significado de palabras nuevas",
    "las ideas principales y secundarias",
    "la estructura del texto",
    "la intención del autor",
    "la información relevante",
    "textos narrativos",
    "textos informativos",
    "textos argumentativos"
  ],
  "MAT": [
    "problemas de cantidad",
    "problemas de cambio",
    "problemas de equivalencia",
    "figuras geométricas",
    "magnitudes y medidas",
    "datos estadísticos",
    "patrones numéricos",
    "operaciones básicas"
  ],
  "CT": [
    "fenómenos naturales",
    "seres vivos y su entorno",
    "materia y energía",
    "el cuerpo humano",
    "tecnología y ambiente",
    "ecosistemas locales"
  ],
  "PS": [
    "normas de convivencia",
    "derechos y responsabilidades",
    "identidad personal",
    "diversidad cultural",
    "problemas ambientales",
    "hábitos saludables"
  ]
};

// Condiciones
const CONDICIONES = [
  "mediante la participación activa",
  "a partir de situaciones significativas",
  "utilizando material concreto",
  "con apoyo de organizadores visuales",
  "en trabajo colaborativo",
  "de manera autónoma",
  "aplicando estrategias aprendidas",
  "respetando las normas establecidas",
  "demostrando responsabilidad",
  "con creatividad y originalidad",
  "siguiendo instrucciones dadas",
  "en situaciones de la vida diaria"
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const area = searchParams.get('area');
  const tipo = searchParams.get('tipo'); // 'criterios', 'verbos', 'contenidos', 'condiciones'
  
  if (tipo === 'verbos') {
    return NextResponse.json(VERBOS);
  }
  
  if (tipo === 'contenidos') {
    if (area && CONTENIDOS[area]) {
      return NextResponse.json(CONTENIDOS[area]);
    }
    return NextResponse.json(Object.values(CONTENIDOS).flat());
  }
  
  if (tipo === 'condiciones') {
    return NextResponse.json(CONDICIONES);
  }
  
  if (area && CRITERIOS_EVALUACION[area]) {
    return NextResponse.json(CRITERIOS_EVALUACION[area]);
  }
  
  return NextResponse.json(CRITERIOS_EVALUACION);
}
