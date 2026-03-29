'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  GraduationCap, 
  BookOpen, 
  FileText, 
  Sparkles, 
  Plus, 
  Trash2, 
  Download,
  Save,
  RefreshCw,
  Eye,
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronRight,
  X,
  Upload
} from 'lucide-react';
import { toast } from 'sonner';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { format, differenceInDays } from 'date-fns';
import { es } from 'date-fns/locale';

// Types
interface Area {
  id: string;
  codigo: string;
  nombre: string;
  color: string;
  competencias: Competencia[];
}

interface Competencia {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  capacidades: Capacidad[];
  estandares: Estandar[];
}

interface Capacidad {
  id: string;
  codigo: string;
  nombre: string;
}

interface Estandar {
  id: string;
  ciclo: string;
  descripcion: string;
  desempenos: Desempeno[];
}

interface Desempeno {
  id: string;
  grado: string;
  descripcion: string;
}

interface Enfoque {
  id: string;
  nombre: string;
  valores: Valor[];
}

interface Valor {
  id: string;
  nombre: string;
  acciones: Accion[];
}

interface Accion {
  id: string;
  descripcion: string;
}

interface Sesion {
  numero: number;
  titulo: string;
  proposito: string;
  descripcion: string;
}

// Estructura para cada área en un día del planificador semanal
interface AreaDia {
  areaCodigo: string;
  areaNombre: string;
  tema: string;
}

// Estructura para cada día del planificador
interface DiaSemanal {
  dia: string; // "Lunes", "Martes", etc.
  fecha: number; // Día del mes (ej: 30, 31, 01)
  fechaCompleta: string; // Fecha completa formateada (ej: "30/03/2026")
  areas: AreaDia[]; // 2 áreas por día
}

// Estructura para cada semana
interface SemanaPlanificador {
  numero: number;
  dias: DiaSemanal[]; // 5 días (Lunes a Viernes)
}

// Estructura para temas con criterios de evaluación
interface TemaRow {
  id: string;
  tema: string;
  criteriosEvaluacion: string[];
  evidencia: string;
  instrumento: string;
}

interface CompetenciaTablaRow {
  id: string;
  areaCodigo: string;
  competenciaId: string;
  capacidadesIds: string[];
  estandaresIds: string[]; // Múltiples estándares (hasta 3)
  desempenosIds: string[];
  temas: TemaRow[]; // Múltiples temas por competencia
}

interface EnfoqueRow {
  id: string;
  enfoqueId: string;
  valoresIds: string[];
  accionesIds: string[];
}

interface Producto {
  numero: number;
  nombre: string;
}

interface Recursos {
  materiales: string;
  recursosTecnologicos: string;
  preguntasReflexion: string[];
}

// Competencias Transversales
interface CompetenciaTransversal {
  id: string;
  nombre: string;
  capacidades: { id: string; nombre: string }[];
}

// Tutoría
interface TutoriaRow {
  id: string;
  tema: string;
  eje: string;
  aspecto: string;
  queBuscamos: string;
}

// Sesión Completa para DOCX
interface SesionCompleta {
  temaId: string;
  rowId: string;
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
    inicio: { momento: string; actividades: string; recursos: string };
    desarrollo: { momento: string; actividades: string; recursos: string };
    cierre: { momento: string; actividades: string; recursos: string };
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

// Constants
const GRADOS = ['1', '2', '3', '4', '5', '6'];
const CICLOS: Record<string, string> = {
  '1': 'III', '2': 'III', '3': 'IV', '4': 'IV', '5': 'V', '6': 'V'
};

const INSTRUMENTOS_EVALUACION = [
  'Lista de cotejo', 'Rúbrica', 'Ficha de observación', 'Ficha de autoevaluación',
  'Ficha de coevaluación', 'Portafolio', 'Diario de aprendizaje', 'Escala de valoración'
];

// Evidencias por área y competencia con verbos clasificados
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

// Fechas Cívicas Mensuales según el año escolar
const FECHAS_CIVICAS_MENSUALES: Record<string, { fecha: string; efemeride: string }[]> = {
  'Marzo': [
    { fecha: '08 de marzo', efemeride: 'Dia Internacional de la Mujer' },
    { fecha: '22 de marzo', efemeride: 'Dia Mundial del Agua' }
  ],
  'Abril': [
    { fecha: '02 de abril', efemeride: 'Dia Internacional del Libro Infantil y Juvenil' },
    { fecha: '07 de abril', efemeride: 'Dia Mundial de la Salud' },
    { fecha: '22 de abril', efemeride: 'Dia Mundial de la Tierra' },
    { fecha: '24 de abril', efemeride: 'Dia de la Accion por la Tolerancia y el Respeto entre los Pueblos' }
  ],
  'Mayo': [
    { fecha: '01 de mayo', efemeride: 'Dia del Trabajador' },
    { fecha: '02 de mayo', efemeride: 'Dia del Campesino Peruano' },
    { fecha: '07 de mayo', efemeride: 'Dia del Constructor' },
    { fecha: '15 de mayo', efemeride: 'Dia del Maestro' },
    { fecha: '17 de mayo', efemeride: 'Dia del Agricultor' },
    { fecha: '31 de mayo', efemeride: 'Dia de la Refleccion sobre el Desastre Natural' }
  ],
  'Junio': [
    { fecha: '05 de junio', efemeride: 'Dia Mundial del Medio Ambiente' },
    { fecha: '07 de junio', efemeride: 'Dia de la Bandera' },
    { fecha: '12 de junio', efemeride: 'Dia Mundial contra el Trabajo Infantil' },
    { fecha: '17 de junio', efemeride: 'Dia Mundial de Lucha contra la Desertificacion y la Sequia' },
    { fecha: '24 de junio', efemeride: 'Dia del Campesino' }
  ],
  'Julio': [
    { fecha: '28 de julio', efemeride: 'Fiestas Patrias - Proclamacion de la Independencia' },
    { fecha: '29 de julio', efemeride: 'Gran Parada Militar' }
  ],
  'Agosto': [
    { fecha: '06 de agosto', efemeride: 'Aniversario de la Batalla de Junin' },
    { fecha: '10 de agosto', efemeride: 'Dia del Niño Peruano' },
    { fecha: '22 de agosto', efemeride: 'Dia de la Defensa del Patrimonio Cultural' },
    { fecha: '26 de agosto', efemeride: 'Dia de la Igualdad de la Mujer' },
    { fecha: '30 de agosto', efemeride: 'Dia de la Educacion Inicial' }
  ],
  'Septiembre': [
    { fecha: '06 de septiembre', efemeride: 'Aniversario de la Proclamacion de la Independencia de Arequipa' },
    { fecha: '08 de septiembre', efemeride: 'Dia de la Alphabetizacion' },
    { fecha: '14 de septiembre', efemeride: 'Aniversario de la Batalla de Angamos' },
    { fecha: '23 de septiembre', efemeride: 'Dia de la Primavera y de la Juventud' },
    { fecha: '26 de septiembre', efemeride: 'Dia de la Prevencion de Embarazo No Planificado en Adolescentes' }
  ],
  'Octubre': [
    { fecha: '01 de octubre', efemeride: 'Dia del Educador' },
    { fecha: '08 de octubre', efemeride: 'Dia del Combate de Angamos' },
    { fecha: '12 de octubre', efemeride: 'Dia de los Pueblos Originarios y Dialogo Intercultural' },
    { fecha: '16 de octubre', efemeride: 'Dia Mundial de la Alimentacion' },
    { fecha: '20 de octubre', efemeride: 'Dia de la Evaluacion de los Aprendizajes' }
  ],
  'Noviembre': [
    { fecha: '01 de noviembre', efemeride: 'Dia de Todos los Santos' },
    { fecha: '04 de noviembre', efemeride: 'Dia de la Persona con Discapacidad' },
    { fecha: '10 de noviembre', efemeride: 'Dia de la Biblioteca Escolar' },
    { fecha: '13 de noviembre', efemeride: 'Dia Mundial de la Lucha contra la Corrupcion' },
    { fecha: '20 de noviembre', efemeride: 'Dia Universal del Niño' },
    { fecha: '25 de noviembre', efemeride: 'Dia Internacional de la Eliminacion de la Violencia contra la Mujer' }
  ],
  'Diciembre': [
    { fecha: '01 de diciembre', efemeride: 'Dia Mundial de la Lucha contra el VIH/SIDA' },
    { fecha: '03 de diciembre', efemeride: 'Dia Internacional de las Personas con Discapacidad' },
    { fecha: '09 de diciembre', efemeride: 'Dia Internacional contra la Corrupcion' },
    { fecha: '10 de diciembre', efemeride: 'Dia de los Derechos Humanos' }
  ]
};

// Problemáticas de la realidad nacional y comunitaria
const PROBLEMATICA_OPTIONS = [
  { categoria: 'Medio Ambiente', problemas: ['Contaminacion del aire en zonas urbanas', 'Gestion inadecuada de residuos solidos', 'Deforestacion y perdida de biodiversidad', 'Escasez de agua potable en comunidades rurales', 'Contaminacion de rios y lagos', 'Cambio climatico y sus efectos locales'] },
  { categoria: 'Educacion', problemas: ['Bajo rendimiento escolar en areas rurales', 'Desercion escolar', 'Brecha digital en educacion', 'Falta de recursos educativos', 'Desnutricion infantil y rendimiento academico', 'Acceso limitado a educacion de calidad'] },
  { categoria: 'Salud', problemas: ['Desnutricion cronica infantil', 'Enfermedades respiratorias agudas', 'Anemia en ninos y gestantes', 'Falta de acceso a servicios de salud', 'Salud mental en estudiantes', 'Prevencion de enfermedades transmisibles'] },
  { categoria: 'Convivencia', problemas: ['Violencia escolar (bullying)', 'Convivencia democratica en el aula', 'Resolucion pacifica de conflictos', 'Inclusion y respeto a la diversidad', 'Participacion ciudadana en la escuela', 'Valores y etica ciudadana'] },
  { categoria: 'Comunidad', problemas: ['Falta de espacios publicos recreativos', 'Inseguridad ciudadana en el barrio', 'Perdida de tradiciones culturales', 'Organizacion comunitaria debil', 'Transporte publico inadecuado', 'Falta de servicios basicos en la comunidad'] },
  { categoria: 'Tecnologia', problemas: ['Uso responsable de redes sociales', 'Ciberacoso y seguridad digital', 'Acceso a informacion veraz', 'Huella digital y privacidad', 'Uso educativo de la tecnologia', 'Brecha tecnologica familiar'] },
  { categoria: 'Economia', problemas: ['Desempleo juvenil', 'Emprendimiento local', 'Ahorro y consumo responsable', 'Trabajo infantil', 'Economia familiar', 'Cooperativismo escolar'] },
  { categoria: 'Identidad', problemas: ['Reconocimiento de la diversidad cultural', 'Identidad nacional y regional', 'Interculturalidad', 'Derechos de los pueblos originarios', 'Patrimonio cultural', 'Lenguas originarias'] },
  { categoria: 'Gestion de Riesgos y Desastres', problemas: ['Prevencion de desastres naturales', 'Sismos y medidas de seguridad', 'Inundaciones y deslizamientos', 'Huaycos y aluviones', 'Incendios forestales', 'Sequias y fenomeno del Nino', 'Preparacion ante emergencias', 'Evacuacion y zonas seguras', 'Kits de emergencia familiar', 'Gestion de riesgos en la escuela'] }
];

// Ejes de Tutoria segun DCN
const EJES_TUTORIA_DCN = [
  { eje: 'Convivencia y disciplina escolar democratica', aspectos: ['Normas de convivencia', 'Resolucion de conflictos', 'Clima escolar favorable', 'Participacion estudiantil'] },
  { eje: 'Educacion sexual integral', aspectos: ['Sexualidad humana', 'Prevencion de embarazo adolescente', 'Prevencion de ITS/VIH', 'Relaciones afectivas sanas'] },
  { eje: 'Prevencion de la violencia escolar', aspectos: ['Deteccion del bullying', 'Acoso escolar', 'Ciberacoso', 'Medidas de proteccion'] },
  { eje: 'Orientacion vocacional', aspectos: ['Conocimiento de si mismo', 'Exploracion vocacional', 'Toma de decisiones', 'Proyecto de vida'] },
  { eje: 'Proyecto de vida', aspectos: ['Metas personales', 'Planificacion del futuro', 'Desarrollo personal', 'Habilidades para la vida'] },
  { eje: 'Cultura de paz', aspectos: ['Derechos humanos', 'Resolucion pacifica de conflictos', 'Convivencia armonica', 'Valores democraticos'] },
  { eje: 'Educacion para la salud', aspectos: ['Alimentacion saludable', 'Actividad fisica', 'Salud mental', 'Prevencion de adicciones'] }
];

// Competencias Transversales según DCN
const COMPETENCIAS_TRANSVERSALES = [
  {
    id: 'CT_SEVTIC',
    nombre: 'Se desenvuelve en los entornos virtuales generados por las TIC',
    capacidades: [
      { id: 'CT_PEV', nombre: 'Personaliza entornos virtuales' },
      { id: 'CT_GIEV', nombre: 'Gestiona información del entorno virtual' },
      { id: 'CT_ICV', nombre: 'Interactúa en los entornos virtuales' },
      { id: 'CT_CBYV', nombre: 'Crea objetos virtuales en diversos formatos' }
    ]
  },
  {
    id: 'CT_GAA',
    nombre: 'Gestiona su aprendizaje de manera autónoma',
    capacidades: [
      { id: 'CT_DMA', nombre: 'Define metas de aprendizaje' },
      { id: 'CT_OEA', nombre: 'Organiza estrategias y acciones' },
      { id: 'CT_MRA', nombre: 'Monitorea y ajusta su desempeño durante el aprendizaje' }
    ]
  }
];

// Función para generar criterios dinámicos con IA
async function generarCriteriosDinamicos(
  grado: string, 
  ciclo: string, 
  competenciaNombre: string, 
  capacidades: string[], 
  estandar: string,
  desempenos: string[]
): Promise<string[]> {
  try {
    const response = await fetch('/api/ia-criterios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        grado, 
        ciclo, 
        competenciaNombre, 
        capacidades, 
        estandar,
        desempenos 
      })
    });
    const data = await response.json();
    return data.criterios || [];
  } catch (error) {
    console.error('Error generando criterios:', error);
    return [];
  }
}

function generateId() {
  return Math.random().toString(36).substring(2, 15);
}

function calcularDuracion(inicio: Date, fin: Date): string {
  const dias = differenceInDays(fin, inicio) + 1;
  const semanas = Math.floor(dias / 7);
  const diasRestantes = dias % 7;
  
  let resultado = '';
  if (semanas > 0) {
    resultado += `${semanas} semana${semanas > 1 ? 's' : ''}`;
  }
  if (diasRestantes > 0) {
    if (semanas > 0) resultado += ' y ';
    resultado += `${diasRestantes} día${diasRestantes > 1 ? 's' : ''}`;
  }
  resultado += ` (${format(inicio, 'dd/MM/yyyy', { locale: es })} - ${format(fin, 'dd/MM/yyyy', { locale: es })})`;
  return resultado;
}

// Helper function to create an empty week with calculated dates and auto-fill from competenciasTabla
function crearSemanaVacia(
  numeroSemana: number, 
  fechaInicio?: Date, 
  competenciasTabla?: CompetenciaTablaRow[], 
  areasList?: Area[]
): SemanaPlanificador {
  const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
  const dias: DiaSemanal[] = [];
  
  // Obtener todos los temas disponibles de competenciasTabla
  const temasDisponibles: { areaCodigo: string; areaNombre: string; tema: string }[] = [];
  if (competenciasTabla && competenciasTabla.length > 0) {
    competenciasTabla.forEach(row => {
      const area = areasList?.find(a => a.codigo === row.areaCodigo);
      row.temas?.forEach(t => {
        if (t.tema && t.tema.trim()) {
          temasDisponibles.push({
            areaCodigo: row.areaCodigo || '',
            areaNombre: area?.nombre || '',
            tema: t.tema
          });
        }
      });
    });
  }
  
  // Calcular el inicio de la semana (cada semana empieza en lunes)
  const inicioSemana = fechaInicio 
    ? new Date(fechaInicio.getTime() + (numeroSemana - 1) * 7 * 24 * 60 * 60 * 1000)
    : new Date();
  
  // Ajustar al lunes de esa semana
  const diaSemanaActual = inicioSemana.getDay(); // 0=domingo, 1=lunes, etc.
  const diasHastaLunes = diaSemanaActual === 0 ? -6 : 1 - diaSemanaActual;
  const lunesSemana = new Date(inicioSemana.getTime() + diasHastaLunes * 24 * 60 * 60 * 1000);
  
  // Índice para rotar temas
  let temaIndex = (numeroSemana - 1) * 10; // 10 sesiones por semana (2 áreas x 5 días)
  
  diasSemana.forEach((nombreDia, index) => {
    const fechaDia = new Date(lunesSemana.getTime() + index * 24 * 60 * 60 * 1000);
    
    // Obtener 2 temas para este día
    const areasDia: AreaDia[] = [];
    for (let a = 0; a < 2; a++) {
      if (temasDisponibles.length > 0) {
        const temaSeleccionado = temasDisponibles[temaIndex % temasDisponibles.length];
        areasDia.push({
          areaCodigo: temaSeleccionado.areaCodigo,
          areaNombre: temaSeleccionado.areaNombre,
          tema: temaSeleccionado.tema
        });
        temaIndex++;
      } else {
        areasDia.push({ areaCodigo: '', areaNombre: '', tema: '' });
      }
    }
    
    dias.push({
      dia: nombreDia,
      fecha: fechaDia.getDate(),
      fechaCompleta: format(fechaDia, 'dd/MM/yyyy', { locale: es }),
      areas: areasDia
    });
  });
  
  return { numero: numeroSemana, dias };
}

export default function UnidadAprendizajeGenerator() {
  // Main states
  const [areas, setAreas] = useState<Area[]>([]);
  const [enfoques, setEnfoques] = useState<Enfoque[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('datos');
  
  // Individual AI generating states
  const [generandoSituacion, setGenerandoSituacion] = useState(false);
  const [generandoRetos, setGenerandoRetos] = useState(false);
  const [generandoProposito, setGenerandoProposito] = useState(false);
  const [generandoProductos, setGenerandoProductos] = useState(false);
  const [generandoTutoria, setGenerandoTutoria] = useState(false);
  const [generandoCriterios, setGenerandoCriterios] = useState(false);
  const [generandoTemas, setGenerandoTemas] = useState(false);
  const [generandoCompTransv, setGenerandoCompTransv] = useState(false);
  const [generandoEnfoques, setGenerandoEnfoques] = useState(false);
  const [generandoRecursos, setGenerandoRecursos] = useState(false);
  const [generandoSesiones, setGenerandoSesiones] = useState(false);
  const [generandoTitulo, setGenerandoTitulo] = useState(false);
  const [generandoSesionTema, setGenerandoSesionTema] = useState<string | null>(null); // Track which tema is generating
  const [generandoTutoriaRow, setGenerandoTutoriaRow] = useState<string | null>(null); // Track which tutoria row is generating
  
  // Form states
  const [grado, setGrado] = useState('5');
  const [ciclo, setCiclo] = useState('V');
  const [numeroUnidad, setNumeroUnidad] = useState('1');
  const [tituloUnidad, setTituloUnidad] = useState('');
  const [institucionEducativa, setInstitucionEducativa] = useState('');
  const [docentes, setDocentes] = useState('');
  const [secciones, setSecciones] = useState('');
  const [subdirectora, setSubdirectora] = useState('');
  const [distrito, setDistrito] = useState('');
  const [pais, setPais] = useState('Peru');
  const [problematicasSeleccionadas, setProblematicasSeleccionadas] = useState<string[]>([]);
  const [fechasCivicasSeleccionadas, setFechasCivicasSeleccionadas] = useState<string[]>([]);
  const [problematicasAbierto, setProblematicasAbierto] = useState(false);
  const [fechasCivicasAbierto, setFechasCivicasAbierto] = useState(false);
  const [nuevaProblematica, setNuevaProblematica] = useState('');
  const [nuevaFechaCivica, setNuevaFechaCivica] = useState('');
  const [problematicasPersonalizadas, setProblematicasPersonalizadas] = useState<string[]>([]);
  const [fechasCivicasPersonalizadas, setFechasCivicasPersonalizadas] = useState<string[]>([]);
  const [fechaInicio, setFechaInicio] = useState<Date | undefined>(undefined);
  const [fechaTermino, setFechaTermino] = useState<Date | undefined>(undefined);
  const [situacionSignificativa, setSituacionSignificativa] = useState('');
  const [retos, setRetos] = useState<string[]>(['']);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [proposito, setProposito] = useState('');
  
  // Selection states
  const [competenciasSeleccionadas, setCompetenciasSeleccionadas] = useState<Record<string, boolean>>({});
  const [competenciasTransvSeleccionadas, setCompetenciasTransvSeleccionadas] = useState<Record<string, boolean>>({});
  const [capacidadesTransvSeleccionadas, setCapacidadesTransvSeleccionadas] = useState<Record<string, boolean>>({});
  
  // Table states
  const [competenciasTabla, setCompetenciasTabla] = useState<CompetenciaTablaRow[]>([]);
  const [competenciasTransvTabla, setCompetenciasTransvTabla] = useState<{ id: string; compTransvId: string; capacidadesIds: string[]; desempenos?: string; actividades?: string }[]>([]);
  const [enfoquesTabla, setEnfoquesTabla] = useState<EnfoqueRow[]>([]);
  const [tutoriaTabla, setTutoriaTabla] = useState<TutoriaRow[]>([]);
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [planificadorSemanal, setPlanificadorSemanal] = useState<SemanaPlanificador[]>([]);
  const [recursos, setRecursos] = useState<Recursos>({
    materiales: '',
    recursosTecnologicos: '',
    preguntasReflexion: []
  });
  
  // Sesiones generadas completas (para descarga DOCX)
  const [sesionesGeneradas, setSesionesGeneradas] = useState<Record<string, SesionCompleta>>({});
  const [descargandoSesion, setDescargandoSesion] = useState<string | null>(null);
  
  // Anexos generados
  const [anexosGenerados, setAnexosGenerados] = useState<Record<string, any[]>>({});
  const [generandoAnexo, setGenerandoAnexo] = useState<string | null>(null);
  const [anexoModalOpen, setAnexoModalOpen] = useState(false);
  const [anexoModalData, setAnexoModalData] = useState<{rowId: string; temaId: string; tema: string; areaCodigo: string} | null>(null);

  // Load initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [areasRes, enfoquesRes] = await Promise.all([
          fetch('/api/areas'),
          fetch('/api/enfoques')
        ]);
        const areasData = await areasRes.json();
        const enfoquesData = await enfoquesRes.json();
        // Filtrar Competencias Transversales del área principal
        const areasFiltradas = areasData.filter((a: Area) => a.codigo !== 'CTRV');
        setAreas(areasFiltradas);
        setEnfoques(enfoquesData);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Error al cargar los datos');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Update ciclo when grado changes
  useEffect(() => {
    setCiclo(CICLOS[grado] || 'V');
  }, [grado]);

  // Helper functions
  const getCompetenciasByArea = (areaCodigo: string): Competencia[] => {
    const area = areas.find(a => a.codigo === areaCodigo);
    return area?.competencias || [];
  };

  const getCompetenciaById = (competenciaId: string): Competencia | undefined => {
    for (const area of areas) {
      const comp = area.competencias.find(c => c.id === competenciaId);
      if (comp) return comp;
    }
    return undefined;
  };

  const getEstandaresByCompetencia = (competenciaId: string): Estandar[] => {
    return getCompetenciaById(competenciaId)?.estandares || [];
  };

  const getEstandarById = (competenciaId: string, estandarId: string): Estandar | undefined => {
    return getEstandaresByCompetencia(competenciaId).find(e => e.id === estandarId);
  };

  const getDesempenosByEstandar = (competenciaId: string, estandarId: string): Desempeno[] => {
    return getEstandarById(competenciaId, estandarId)?.desempenos || [];
  };

  // Functions to manage retos
  const agregarReto = () => setRetos([...retos, '']);
  const eliminarReto = (index: number) => setRetos(retos.filter((_, i) => i !== index));
  const actualizarReto = (index: number, value: string) => {
    const newRetos = [...retos];
    newRetos[index] = value;
    setRetos(newRetos);
  };

  // Functions to manage productos (ahora es un array de strings)
  const agregarProducto = () => setProductos([...productos, { numero: productos.length + 1, nombre: '' }]);
  const eliminarProducto = (index: number) => setProductos(productos.filter((_, i) => i !== index).map((p, i) => ({ ...p, numero: i + 1 })));

  // Add new competency row
  const agregarCompetenciaRow = () => {
    setCompetenciasTabla([...competenciasTabla, {
      id: generateId(),
      areaCodigo: '',
      competenciaId: '',
      capacidadesIds: [],
      estandaresIds: [],
      desempenosIds: [],
      temas: [{ id: generateId(), tema: '', criteriosEvaluacion: [], evidencia: '', instrumento: 'Lista de cotejo' }]
    }]);
  };

  // Add theme to existing competency row
  const agregarTema = (rowId: string) => {
    setCompetenciasTabla(prev => prev.map(row => {
      if (row.id !== rowId) return row;
      return {
        ...row,
        temas: [...row.temas, { id: generateId(), tema: '', criteriosEvaluacion: [], evidencia: '', instrumento: 'Lista de cotejo' }]
      };
    }));
  };

  // Remove theme from competency row
  const eliminarTema = (rowId: string, temaId: string) => {
    setCompetenciasTabla(prev => prev.map(row => {
      if (row.id !== rowId) return row;
      return {
        ...row,
        temas: row.temas.filter(t => t.id !== temaId)
      };
    }));
  };

  // Add transversal competency row
  const agregarCompTransvRow = () => {
    setCompetenciasTransvTabla([...competenciasTransvTabla, {
      id: generateId(),
      compTransvId: '',
      capacidadesIds: [],
      desempenos: '',
      actividades: ''
    }]);
  };

  // Add enfoque row
  const agregarEnfoqueRow = () => {
    setEnfoquesTabla([...enfoquesTabla, {
      id: generateId(),
      enfoqueId: '',
      valoresIds: [],
      accionesIds: []
    }]);
  };

  // Add tutoria row
  const agregarTutoriaRow = () => {
    setTutoriaTabla([...tutoriaTabla, {
      id: generateId(),
      tema: '',
      eje: '',
      aspecto: '',
      queBuscamos: ''
    }]);
  };

  // Handle changes
  const handleAreaChange = (rowId: string, areaCodigo: string) => {
    setCompetenciasTabla(prev => prev.map(row => 
      row.id === rowId 
        ? { ...row, areaCodigo, competenciaId: '', capacidadesIds: [], estandaresIds: [], desempenosIds: [], temas: [{ id: generateId(), tema: '', criteriosEvaluacion: [], evidencia: '', instrumento: 'Lista de cotejo' }] }
        : row
    ));
  };

  const handleCompetenciaChange = (rowId: string, competenciaId: string) => {
    // Obtener todos los estándares de la competencia
    const estandares = getEstandaresByCompetencia(competenciaId);
    // Seleccionar automáticamente el estándar del ciclo actual
    const estandaresDelCiclo = estandares.filter(e => e.ciclo === ciclo);
    const estandaresIds = estandaresDelCiclo.map(e => e.id);
    // Obtener todos los desempeños del grado de los estándares seleccionados
    const desempenosDelGrado = estandaresDelCiclo.flatMap(e => e.desempenos.filter(d => d.grado === grado).map(d => d.id));
    
    setCompetenciasTabla(prev => prev.map(row => 
      row.id === rowId 
        ? { 
            ...row, 
            competenciaId, 
            capacidadesIds: [], 
            estandaresIds,
            desempenosIds: desempenosDelGrado
          }
        : row
    ));
  };

  const toggleEstandar = (rowId: string, estandarId: string) => {
    setCompetenciasTabla(prev => prev.map(row => {
      if (row.id !== rowId) return row;
      const current = row.estandaresIds || [];
      // Permitir seleccionar múltiples estándares sin límite
      if (current.includes(estandarId)) {
        return { ...row, estandaresIds: current.filter(id => id !== estandarId) };
      } else {
        return { ...row, estandaresIds: [...current, estandarId] };
      }
    }));
  };

  const toggleCapacidad = (rowId: string, capacidadId: string) => {
    setCompetenciasTabla(prev => prev.map(row => {
      if (row.id !== rowId) return row;
      const current = row.capacidadesIds;
      return {
        ...row,
        capacidadesIds: current.includes(capacidadId) 
          ? current.filter(id => id !== capacidadId) 
          : [...current, capacidadId]
      };
    }));
  };

  const toggleDesempeno = (rowId: string, desempenoId: string) => {
    setCompetenciasTabla(prev => prev.map(row => {
      if (row.id !== rowId) return row;
      const current = row.desempenosIds || [];
      return {
        ...row,
        desempenosIds: current.includes(desempenoId) 
          ? current.filter(id => id !== desempenoId) 
          : [...current, desempenoId]
      };
    }));
  };

  const toggleCriterio = (rowId: string, temaId: string, criterio: string) => {
    setCompetenciasTabla(prev => prev.map(row => {
      if (row.id !== rowId) return row;
      return {
        ...row,
        temas: row.temas.map(t => {
          if (t.id !== temaId) return t;
          const current = t.criteriosEvaluacion;
          return {
            ...t,
            criteriosEvaluacion: current.includes(criterio) 
              ? current.filter(c => c !== criterio) 
              : [...current, criterio]
          };
        })
      };
    }));
  };

  // Helper function to select the most relevant evidencia based on tema and competencia
  const seleccionarEvidenciaPertinente = (tema: string, areaCodigo: string, competenciaNombre: string): string => {
    if (!tema || !areaCodigo) return '';
    
    const areaEvidencias = EVIDENCIAS_POR_AREA_COMPETENCIA[areaCodigo] || EVIDENCIAS_POR_AREA_COMPETENCIA['DEFAULT'];
    const evidenciasDisponibles = areaEvidencias[competenciaNombre] || areaEvidencias['DEFAULT'] || [];
    
    if (evidenciasDisponibles.length === 0) return '';
    
    const temaLower = tema.toLowerCase();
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
      if (temaLower.includes('escri') || temaLower.includes('redact')) {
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
      if (temaLower.includes('dato') || temaLower.includes('estadistic') || temaLower.includes('grafic')) {
        if (evidLower.includes('dato') || evidLower.includes('estadistic') || evidLower.includes('grafic')) {
          coincidencias += 3;
        }
      }
      if (temaLower.includes('cuento') || temaLower.includes('narracion') || temaLower.includes('leyenda')) {
        if (evidLower.includes('narracion') || evidLower.includes('cuento') || evidLower.includes('crea')) {
          coincidencias += 3;
        }
      }
      
      if (coincidencias > mayorCoincidencia) {
        mayorCoincidencia = coincidencias;
        mejorEvidencia = evid;
      }
    }
    
    return mejorEvidencia;
  };

  const handleTemaChange = (rowId: string, temaId: string, field: string, value: string) => {
    setCompetenciasTabla(prev => prev.map(row => {
      if (row.id !== rowId) return row;
      
      // Si el campo es 'tema' y hay valor, auto-seleccionar evidencia
      if (field === 'tema' && value.trim().length > 3) {
        const competencia = getCompetenciaById(row.competenciaId);
        const competenciaNombre = competencia?.nombre || '';
        const evidenciaAuto = seleccionarEvidenciaPertinente(value, row.areaCodigo, competenciaNombre);
        
        return {
          ...row,
          temas: row.temas.map(t => t.id === temaId ? { 
            ...t, 
            [field]: value,
            // Auto-seleccionar evidencia si no hay una seleccionada o si el tema cambió significativamente
            evidencia: evidenciaAuto || t.evidencia
          } : t)
        };
      }
      
      return {
        ...row,
        temas: row.temas.map(t => t.id === temaId ? { ...t, [field]: value } : t)
      };
    }));
  };

  // Enfoques handlers
  const handleEnfoqueChange = (rowId: string, enfoqueId: string) => {
    setEnfoquesTabla(prev => prev.map(row => 
      row.id === rowId 
        ? { ...row, enfoqueId, valoresIds: [], accionesIds: [] }
        : row
    ));
  };

  const toggleValor = (rowId: string, valorId: string) => {
    setEnfoquesTabla(prev => prev.map(row => {
      if (row.id !== rowId) return row;
      const current = row.valoresIds;
      return {
        ...row,
        valoresIds: current.includes(valorId) ? current.filter(id => id !== valorId) : [...current, valorId],
        accionesIds: []
      };
    }));
  };

  const toggleAccion = (rowId: string, accionId: string) => {
    setEnfoquesTabla(prev => prev.map(row => {
      if (row.id !== rowId) return row;
      const current = row.accionesIds;
      return {
        ...row,
        accionesIds: current.includes(accionId) ? current.filter(id => id !== accionId) : [...current, accionId]
      };
    }));
  };

  // AI Generation Functions for individual sections
  // Generar Título con IA
  const generarTituloConIA = async () => {
    setGenerandoTitulo(true);
    try {
      const response = await fetch('/api/ia-titulo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          grado, 
          ciclo, 
          tituloActual: tituloUnidad,
          situacionSignificativa,
          institucionEducativa,
          distrito,
          pais
        })
      });
      
      if (!response.ok) throw new Error('Error en la respuesta del servidor');
      
      const data = await response.json();
      if (data.titulo) {
        setTituloUnidad(data.titulo);
        toast.success('Título generado correctamente');
      } else if (data.error) {
        toast.error(data.error);
      } else {
        toast.error('No se pudo generar el título');
      }
    } catch (error) {
      console.error('Error generando título:', error);
      toast.error('Error al generar título. Intente de nuevo.');
    } finally {
      setGenerandoTitulo(false);
    }
  };

  const generarSituacionConIA = async () => {
    if (!tituloUnidad) {
      toast.error('Por favor ingrese el título de la unidad');
      return;
    }
    setGenerandoSituacion(true);
    try {
      const response = await fetch('/api/ia-situacion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          grado, 
          ciclo, 
          tituloUnidad, 
          situacionActual: situacionSignificativa,
          institucionEducativa,
          distrito,
          pais,
          problematicas: problematicasSeleccionadas,
          fechasCivicas: fechasCivicasSeleccionadas
        })
      });
      
      if (!response.ok) {
        throw new Error('Error en la respuesta del servidor');
      }
      
      const data = await response.json();
      if (data.situacion) {
        setSituacionSignificativa(data.situacion);
        toast.success('Situación significativa generada correctamente');
      } else if (data.error) {
        toast.error(data.error);
      } else {
        toast.error('No se pudo generar la situación');
      }
    } catch (error) {
      console.error('Error generando situación:', error);
      toast.error('Error al generar situación. Intente de nuevo.');
    } finally {
      setGenerandoSituacion(false);
    }
  };

  const generarRetosConIA = async () => {
    if (!tituloUnidad || !situacionSignificativa) {
      toast.error('Complete el título y la situación significativa primero');
      return;
    }
    setGenerandoRetos(true);
    try {
      const response = await fetch('/api/ia-retos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grado, ciclo, tituloUnidad, situacionSignificativa })
      });
      
      if (!response.ok) {
        throw new Error('Error en la respuesta del servidor');
      }
      
      const data = await response.json();
      if (data.retos && data.retos.length > 0) {
        setRetos(data.retos);
        toast.success(`${data.retos.length} retos generados correctamente`);
      } else if (data.error) {
        toast.error(data.error);
      } else {
        toast.error('No se pudieron generar los retos');
      }
    } catch (error) {
      console.error('Error generando retos:', error);
      toast.error('Error al generar retos. Intente de nuevo.');
    } finally {
      setGenerandoRetos(false);
    }
  };

  const generarPropositoConIA = async () => {
    if (!tituloUnidad || !situacionSignificativa) {
      toast.error('Complete el título y situación significativa primero');
      return;
    }
    setGenerandoProposito(true);
    try {
      const response = await fetch('/api/ia-proposito', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grado, ciclo, tituloUnidad, situacionSignificativa, retos: retos.filter(r => r.trim()) })
      });
      
      if (!response.ok) {
        throw new Error('Error en la respuesta del servidor');
      }
      
      const data = await response.json();
      if (data.proposito) {
        setProposito(data.proposito);
        toast.success('Propósito generado correctamente');
      } else if (data.error) {
        toast.error(data.error);
      } else {
        toast.error('No se pudo generar el propósito');
      }
    } catch (error) {
      console.error('Error generando propósito:', error);
      toast.error('Error al generar propósito. Intente de nuevo.');
    } finally {
      setGenerandoProposito(false);
    }
  };

  const generarProductosConIA = async () => {
    if (!tituloUnidad || !situacionSignificativa) {
      toast.error('Complete el título y situación significativa primero');
      return;
    }
    setGenerandoProductos(true);
    try {
      const response = await fetch('/api/ia-productos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grado, ciclo, tituloUnidad, situacionSignificativa, proposito })
      });
      
      if (!response.ok) {
        throw new Error('Error en la respuesta del servidor');
      }
      
      const data = await response.json();
      if (data.productos && data.productos.length > 0) {
        // Convertir strings a objetos con numero y nombre
        const productosFormateados = data.productos.map((p: string, i: number) => ({
          numero: i + 1,
          nombre: typeof p === 'string' ? p : (p as { nombre?: string }).nombre || ''
        }));
        setProductos(productosFormateados);
        toast.success(`${productosFormateados.length} productos generados correctamente`);
      } else if (data.error) {
        toast.error(data.error);
      } else {
        toast.error('No se pudieron generar los productos');
      }
    } catch (error) {
      console.error('Error generando productos:', error);
      toast.error('Error al generar productos. Intente de nuevo.');
    } finally {
      setGenerandoProductos(false);
    }
  };

  const generarTutoriaConIA = async () => {
    if (!tituloUnidad) {
      toast.error('Complete el título de la unidad primero');
      return;
    }
    setGenerandoTutoria(true);
    try {
      const response = await fetch('/api/ia-tutoria', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grado, ciclo, tituloUnidad, situacionSignificativa })
      });
      
      if (!response.ok) {
        throw new Error('Error en la respuesta del servidor');
      }
      
      const data = await response.json();
      if (data.tutoria && data.tutoria.length > 0) {
        setTutoriaTabla(data.tutoria);
        toast.success(`${data.tutoria.length} actividades de tutoría generadas`);
      } else if (data.error) {
        toast.error(data.error);
      } else {
        toast.error('No se pudo generar la tutoría');
      }
    } catch (error) {
      console.error('Error generando tutoría:', error);
      toast.error('Error al generar tutoría. Intente de nuevo.');
    } finally {
      setGenerandoTutoria(false);
    }
  };

  // Generar campos de tutoría para una fila específica basado en el tema
  const generarTutoriaRowConIA = async (rowId: string, tema: string) => {
    if (!tema || tema.trim() === '') {
      toast.error('Ingrese un tema primero');
      return;
    }
    
    setGenerandoTutoriaRow(rowId);
    try {
      const response = await fetch('/api/ia-tutoria-tema', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          tema, 
          grado, 
          ciclo, 
          tituloUnidad,
          situacionSignificativa
        })
      });
      
      if (!response.ok) {
        throw new Error('Error en la respuesta del servidor');
      }
      
      const data = await response.json();
      if (data.tutoria) {
        setTutoriaTabla(prev => prev.map(r => 
          r.id === rowId 
            ? { 
                ...r, 
                eje: data.tutoria.eje || '',
                aspecto: data.tutoria.aspecto || '',
                queBuscamos: data.tutoria.queBuscamos || ''
              } 
            : r
        ));
        toast.success('Campos de tutoría generados correctamente');
      } else if (data.error) {
        toast.error(data.error);
      } else {
        toast.error('No se pudieron generar los campos');
      }
    } catch (error) {
      console.error('Error generando tutoría:', error);
      toast.error('Error al generar tutoría. Intente de nuevo.');
    } finally {
      setGenerandoTutoriaRow(null);
    }
  };

  const generarCriteriosConIA = async (rowId: string, temaId?: string) => {
    const row = competenciasTabla.find(r => r.id === rowId);
    if (!row || !row.competenciaId) {
      toast.error('Seleccione una competencia primero');
      return;
    }
    if (!row.estandaresIds || row.estandaresIds.length === 0) {
      toast.error('Seleccione al menos un estándar primero');
      return;
    }
    
    // Obtener el tema específico o el primer tema
    const tema = temaId 
      ? row.temas.find(t => t.id === temaId) 
      : row.temas[0];
    
    if (!tema) {
      toast.error('No hay tema disponible para generar criterios');
      return;
    }
    
    // VALIDACIÓN: El tema debe estar completo antes de generar criterios
    if (!tema.tema || tema.tema.trim() === '') {
      toast.error('Primero debe ingresar el TEMA antes de generar los criterios de evaluación');
      return;
    }
    
    setGenerandoCriterios(true);
    try {
      const competencia = getCompetenciaById(row.competenciaId);
      const area = areas.find(a => a.codigo === row.areaCodigo);
      
      // Obtener descripciones de todos los estándares seleccionados
      const estandaresDescripciones = row.estandaresIds
        .map(eid => getEstandarById(row.competenciaId, eid)?.descripcion)
        .filter(Boolean) as string[];
      const capacidadesNombres = row.capacidadesIds.map(cid => competencia?.capacidades.find(c => c.id === cid)?.nombre).filter(Boolean) as string[];
      const desempenosNombres = row.desempenosIds.map(did => {
        // Buscar en todos los estándares seleccionados
        for (const eid of row.estandaresIds) {
          const est = getEstandarById(row.competenciaId, eid);
          const des = est?.desempenos.find(d => d.id === did);
          if (des) return des.descripcion;
        }
        return null;
      }).filter(Boolean) as string[];
      
      const response = await fetch('/api/ia-criterios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          grado, 
          ciclo, 
          competenciaNombre: competencia?.nombre,
          capacidades: capacidadesNombres,
          estandar: estandaresDescripciones.join(' | '),
          desempenos: desempenosNombres,
          tema: tema.tema, // ENVIAR EL TEMA A LA API
          areaNombre: area?.nombre, // ENVIAR EL ÁREA A LA API
          areaCodigo: row.areaCodigo // ENVIAR CÓDIGO DE ÁREA PARA EVIDENCIA
        })
      });
      const data = await response.json();
      if (data.criterios && data.criterios.length > 0) {
        // Asignar criterios y evidencia al tema específico
        setCompetenciasTabla(prev => prev.map(r => {
          if (r.id !== rowId) return r;
          return {
            ...r,
            temas: r.temas.map(t => t.id === tema.id ? { 
              ...t, 
              criteriosEvaluacion: data.criterios,
              // Auto-seleccionar evidencia recomendada si viene de la API
              evidencia: data.evidencia || t.evidencia
            } : t)
          };
        }));
        toast.success(`${data.criterios.length} criterios generados para el tema "${tema.tema}"${data.evidencia ? ' con evidencia auto-seleccionada' : ''}`);
      } else {
        toast.error('No se generaron criterios. Intente de nuevo.');
      }
    } catch (error) {
      console.error('Error generando criterios:', error);
      toast.error('Error al generar criterios');
    } finally {
      setGenerandoCriterios(false);
    }
  };

  // Generar Temas con IA
  const generarTemasConIA = async () => {
    if (!tituloUnidad) {
      toast.error('Ingrese el título de la unidad primero');
      return;
    }
    setGenerandoTemas(true);
    try {
      const response = await fetch('/api/ia-temas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          grado, 
          ciclo, 
          tituloUnidad, 
          situacionSignificativa,
          competenciaNombre: competenciasTabla[0]?.competenciaId ? getCompetenciaById(competenciasTabla[0].competenciaId)?.nombre : undefined,
          capacidades: competenciasTabla[0]?.capacidadesIds?.map(cid => getCompetenciaById(competenciasTabla[0].competenciaId)?.capacidades.find(c => c.id === cid)?.nombre).filter(Boolean)
        })
      });
      
      if (!response.ok) throw new Error('Error en la respuesta del servidor');
      
      const data = await response.json();
      if (data.temas && data.temas.length > 0) {
        // Actualizar cada row de competencias con los temas generados
        setCompetenciasTabla(prev => prev.map(row => ({
          ...row,
          temas: data.temas.map((t: { id?: string; tema: string; criteriosEvaluacion?: string[]; evidencia?: string; instrumento?: string }) => ({
            id: t.id || generateId(),
            tema: t.tema,
            criteriosEvaluacion: t.criteriosEvaluacion || [],
            evidencia: t.evidencia || '',
            instrumento: t.instrumento || 'Lista de cotejo'
          }))
        })));
        toast.success(`${data.temas.length} temas generados correctamente`);
      } else {
        toast.error('No se generaron temas');
      }
    } catch (error) {
      console.error('Error generando temas:', error);
      toast.error('Error al generar temas');
    } finally {
      setGenerandoTemas(false);
    }
  };

  // Generar Competencias Transversales con IA
  const generarCompTransvConIA = async () => {
    if (!tituloUnidad) {
      toast.error('Ingrese el título de la unidad primero');
      return;
    }
    setGenerandoCompTransv(true);
    try {
      const response = await fetch('/api/ia-comp-transv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grado, ciclo, tituloUnidad, situacionSignificativa })
      });
      
      if (!response.ok) throw new Error('Error en la respuesta del servidor');
      
      const data = await response.json();
      if (data.competenciasTransv && data.competenciasTransv.length > 0) {
        // Formatear para la tabla
        const newRows = data.competenciasTransv.map((ct: { 
          id?: string; 
          compTransvId?: string; 
          competenciaNombre: string; 
          capacidadesIds?: string[]; 
          capacidadesNombres?: string[];
          desempenos?: string;
          actividades?: string;
        }) => ({
          id: ct.id || generateId(),
          compTransvId: ct.compTransvId || '',
          capacidadesIds: ct.capacidadesIds || [],
          desempenos: ct.desempenos || '',
          actividades: ct.actividades || ''
        }));
        setCompetenciasTransvTabla(newRows);
        toast.success(`${newRows.length} competencias transversales generadas`);
      } else {
        toast.error('No se generaron competencias transversales');
      }
    } catch (error) {
      console.error('Error generando competencias transversales:', error);
      toast.error('Error al generar competencias transversales');
    } finally {
      setGenerandoCompTransv(false);
    }
  };

  // Generar Enfoques Transversales con IA
  const generarEnfoquesConIA = async () => {
    if (!tituloUnidad) {
      toast.error('Ingrese el título de la unidad primero');
      return;
    }
    setGenerandoEnfoques(true);
    try {
      const response = await fetch('/api/ia-enfoques', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grado, ciclo, tituloUnidad, situacionSignificativa })
      });
      
      if (!response.ok) throw new Error('Error en la respuesta del servidor');
      
      const data = await response.json();
      if (data.enfoques && data.enfoques.length > 0) {
        // Formatear para la tabla
        const newRows = data.enfoques.map((enf: { 
          id?: string; 
          enfoqueId?: string; 
          enfoqueNombre: string; 
          valoresIds?: string[]; 
          valoresNombres?: string[];
          accionesIds?: string[];
          accionesObservables?: string[];
        }) => ({
          id: enf.id || generateId(),
          enfoqueId: enf.enfoqueId || '',
          valoresIds: enf.valoresIds || [],
          accionesIds: enf.accionesIds || []
        }));
        setEnfoquesTabla(newRows);
        toast.success(`${newRows.length} enfoques transversales generados`);
      } else {
        toast.error('No se generaron enfoques transversales');
      }
    } catch (error) {
      console.error('Error generando enfoques:', error);
      toast.error('Error al generar enfoques transversales');
    } finally {
      setGenerandoEnfoques(false);
    }
  };

  // Generar Recursos con IA
  const generarRecursosConIA = async () => {
    if (!tituloUnidad) {
      toast.error('Ingrese el título de la unidad primero');
      return;
    }
    setGenerandoRecursos(true);
    try {
      const response = await fetch('/api/ia-recursos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          grado, 
          ciclo, 
          tituloUnidad, 
          situacionSignificativa,
          competencias: competenciasTabla.map(row => ({
            competencia: getCompetenciaById(row.competenciaId)?.nombre,
            area: areas.find(a => a.codigo === row.areaCodigo)?.nombre
          }))
        })
      });
      
      if (!response.ok) throw new Error('Error en la respuesta del servidor');
      
      const data = await response.json();
      if (data.recursos) {
        setRecursos({
          materiales: data.recursos.materiales || '',
          recursosTecnologicos: data.recursos.recursosTecnologicos || '',
          preguntasReflexion: data.recursos.preguntasReflexion || []
        });
        toast.success('Recursos generados correctamente');
      } else {
        toast.error('No se generaron recursos');
      }
    } catch (error) {
      console.error('Error generando recursos:', error);
      toast.error('Error al generar recursos');
    } finally {
      setGenerandoRecursos(false);
    }
  };

  // Generar Planificador Semanal con IA
  const generarPlanificadorSemanalConIA = async () => {
    if (!tituloUnidad) {
      toast.error('Ingrese el título de la unidad primero');
      return;
    }
    if (competenciasTabla.length === 0) {
      toast.error('Agregue competencias y temas en Propósitos de Aprendizaje primero');
      return;
    }
    
    // Verificar que hay temas definidos
    const temasDisponibles = competenciasTabla.flatMap(row => 
      row.temas.filter(t => t.tema.trim()).map(t => ({
        areaCodigo: row.areaCodigo,
        areaNombre: areas.find(a => a.codigo === row.areaCodigo)?.nombre || '',
        tema: t.tema
      }))
    );
    
    if (temasDisponibles.length === 0) {
      toast.error('Ingrese temas en Propósitos de Aprendizaje primero');
      return;
    }
    
    setGenerandoSesiones(true);
    try {
      const response = await fetch('/api/ia-planificador', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          grado, 
          ciclo, 
          tituloUnidad, 
          situacionSignificativa,
          fechaInicio: fechaInicio ? format(fechaInicio, 'yyyy-MM-dd') : null,
          fechaTermino: fechaTermino ? format(fechaTermino, 'yyyy-MM-dd') : null,
          temas: temasDisponibles
        })
      });
      
      if (!response.ok) throw new Error('Error en la respuesta del servidor');
      
      const data = await response.json();
      if (data.planificador && data.planificador.length > 0) {
        setPlanificadorSemanal(data.planificador);
        toast.success(`Planificador semanal generado correctamente`);
      } else {
        toast.error('No se generó el planificador');
      }
    } catch (error) {
      console.error('Error generando planificador:', error);
      toast.error('Error al generar planificador');
    } finally {
      setGenerandoSesiones(false);
    }
  };

  // Generar Sesiones con IA (mantener para compatibilidad)
  const generarSesionesConIA = async () => {
    await generarPlanificadorSemanalConIA();
  };

  // Generar sesión individual para un tema específico
  const generarSesionParaTema = async (rowId: string, temaId: string, temaNombre: string, areaCodigo: string) => {
    if (!temaNombre || !temaNombre.trim()) {
      toast.error('Ingrese el tema primero');
      return;
    }

    const temaKey = `${rowId}-${temaId}`;
    setGenerandoSesionTema(temaKey);
    
    try {
      // Obtener datos de la competencia actual
      const row = competenciasTabla.find(r => r.id === rowId);
      const competencia = row ? getCompetenciaById(row.competenciaId) : null;
      const temaItem = row?.temas.find(t => t.id === temaId);
      
      // Obtener desempeños seleccionados
      const desempenosSeleccionados = row?.estandaresIds?.flatMap(estId => {
        const estandar = competencia?.estandares.find(e => e.id === estId);
        return estandar?.desempenos.filter(d => d.grado === grado).map(d => d.descripcion) || [];
      }) || [];
      
      // Obtener capacidades seleccionadas
      const capacidadesSeleccionadas = row?.capacidadesIds?.map(capId => {
        const cap = competencia?.capacidades.find(c => c.id === capId);
        return cap?.nombre || '';
      }).filter(Boolean) || [];
      
      // Obtener enfoques transversales para la sesión
      const enfoquesParaSesion = enfoquesTabla.map(e => {
        const enfoque = enfoques.find(en => en.id === e.enfoqueId);
        const valores = e.valoresIds?.map(vId => {
          const valor = enfoque?.valores.find(v => v.id === vId);
          return valor?.nombre || '';
        }).filter(Boolean) || [];
        return { nombre: enfoque?.nombre || '', valores };
      });
      
      // Obtener competencias transversales
      const compTransvParaSesion = competenciasTransvTabla.map(ct => {
        const compTransv = COMPETENCIAS_TRANSVERSALES.find(c => c.id === ct.compTransvId);
        const caps = ct.capacidadesIds?.map(capId => {
          const cap = compTransv?.capacidades.find(c => c.id === capId);
          return cap?.nombre || '';
        }).filter(Boolean) || [];
        return { nombre: compTransv?.nombre || '', capacidades: caps };
      });
      
      // Calcular número de sesión
      const numSesion = Object.keys(sesionesGeneradas).length + 1;
      
      const response = await fetch('/api/ia-sesion-completa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          grado, 
          ciclo, 
          tituloUnidad, 
          situacionSignificativa,
          tema: temaNombre,
          areaCodigo,
          areaNombre: areas.find(a => a.codigo === areaCodigo)?.nombre || '',
          competenciaNombre: competencia?.nombre || '',
          capacidades: capacidadesSeleccionadas,
          desempenos: desempenosSeleccionados,
          criteriosEvaluacion: temaItem?.criteriosEvaluacion || [],
          evidencia: temaItem?.evidencia || '',
          instrumento: temaItem?.instrumento || 'Lista de cotejo',
          enfoquesTransversales: enfoquesParaSesion,
          competenciasTransversales: compTransvParaSesion,
          institucionEducativa,
          docente: docentes,
          subdirector: subdirectora,
          seccion: secciones,
          numeroSesion: numSesion
        })
      });
      
      if (!response.ok) throw new Error('Error en la respuesta del servidor');
      
      const data = await response.json();
      if (data.sesion) {
        // Guardar la sesión completa para descarga
        const sesionCompleta: SesionCompleta = {
          ...data.sesion,
          temaId,
          rowId,
          numeroSesion: numSesion
        };
        setSesionesGeneradas(prev => ({
          ...prev,
          [temaKey]: sesionCompleta
        }));
        
        // Crear nueva entrada en el planificador con la sesión generada
        const area = areas.find(a => a.codigo === areaCodigo);
        
        // Agregar a una nueva semana o a la última existente
        if (planificadorSemanal.length === 0) {
          // Crear nueva semana con el tema en el primer día
          const nuevaSemana: SemanaPlanificador = {
            numero: 1,
            dias: crearSemanaVacia(1, fechaInicio || undefined, competenciasTabla, areas).dias.map((d, idx) => ({
              ...d,
              areas: idx === 0 
                ? [{ areaCodigo, areaNombre: area?.nombre || '', tema: temaNombre }, { areaCodigo: '', areaNombre: '', tema: '' }]
                : [{ areaCodigo: '', areaNombre: '', tema: '' }, { areaCodigo: '', areaNombre: '', tema: '' }]
            }))
          };
          setPlanificadorSemanal([nuevaSemana]);
        } else {
          // Agregar a la última semana existente
          const nuevoPlanificador = [...planificadorSemanal];
          const ultimaSemana = nuevoPlanificador[nuevoPlanificador.length - 1];
          
          // Encontrar el primer espacio vacío
          let agregado = false;
          for (let i = 0; i < ultimaSemana.dias.length; i++) {
            if (!ultimaSemana.dias[i].areas[0]?.tema) {
              ultimaSemana.dias[i].areas[0] = { areaCodigo, areaNombre: area?.nombre || '', tema: temaNombre };
              agregado = true;
              break;
            } else if (!ultimaSemana.dias[i].areas[1]?.tema) {
              ultimaSemana.dias[i].areas[1] = { areaCodigo, areaNombre: area?.nombre || '', tema: temaNombre };
              agregado = true;
              break;
            }
          }
          
          // Si no hay espacio, crear una nueva semana
          if (!agregado) {
            const nuevaSemana: SemanaPlanificador = {
              numero: nuevoPlanificador.length + 1,
              dias: crearSemanaVacia(nuevoPlanificador.length + 1, fechaInicio || undefined, competenciasTabla, areas).dias.map((d, idx) => ({
                ...d,
                areas: idx === 0 
                  ? [{ areaCodigo, areaNombre: area?.nombre || '', tema: temaNombre }, { areaCodigo: '', areaNombre: '', tema: '' }]
                  : [{ areaCodigo: '', areaNombre: '', tema: '' }, { areaCodigo: '', areaNombre: '', tema: '' }]
              }))
            };
            nuevoPlanificador.push(nuevaSemana);
          }
          
          setPlanificadorSemanal(nuevoPlanificador);
        }
        
        toast.success('Sesión generada y lista para descargar');
      } else {
        toast.error('No se generó la sesión');
      }
    } catch (error) {
      console.error('Error generando sesión:', error);
      toast.error('Error al generar sesión. Intente de nuevo.');
    } finally {
      setGenerandoSesionTema(null);
    }
  };

  // Descargar sesión como DOCX
  const descargarSesionDOCX = async (rowId: string, temaId: string) => {
    const temaKey = `${rowId}-${temaId}`;
    const sesion = sesionesGeneradas[temaKey];
    
    if (!sesion) {
      toast.error('Primero genere la sesión');
      return;
    }
    
    setDescargandoSesion(temaKey);
    
    try {
      // Incluir anexos si existen
      const sesionConAnexos = {
        ...sesion,
        anexos: anexosGenerados[temaKey] || []
      };
      
      const response = await fetch('/api/exportar-sesion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sesionConAnexos)
      });
      
      if (!response.ok) throw new Error('Error al exportar');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Sesion_${sesion.numeroSesion}_${(sesion.titulo || 'Aprendizaje').substring(0, 30).replace(/[^a-zA-Z0-9]/g, '_')}.docx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success('Sesión descargada correctamente');
    } catch (error) {
      console.error('Error descargando sesión:', error);
      toast.error('Error al descargar la sesión');
    } finally {
      setDescargandoSesion(null);
    }
  };

  // Generar anexos para una sesión
  const generarAnexo = async (tipoAnexo: string) => {
    if (!anexoModalData) return;
    
    const { rowId, temaId, tema, areaCodigo } = anexoModalData;
    const temaKey = `${rowId}-${temaId}`;
    
    setGenerandoAnexo(temaKey);
    
    try {
      const row = competenciasTabla.find(r => r.id === rowId);
      const competencia = getCompetenciaById(row?.competenciaId || '');
      const area = areas.find(a => a.codigo === areaCodigo);
      
      const response = await fetch('/api/ia-anexos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipoAnexo,
          tema,
          area: area?.nombre || areaCodigo,
          competencia: competencia?.nombre || '',
          grado,
          capacidades: row?.capacidadesIds?.map(capId => {
            const cap = competencia?.capacidades.find(c => c.id === capId);
            return cap?.nombre || '';
          }).filter(Boolean) || [],
          cantidad: 1
        })
      });
      
      if (!response.ok) throw new Error('Error al generar anexo');
      
      const data = await response.json();
      
      if (data.anexos && data.anexos.length > 0) {
        setAnexosGenerados(prev => ({
          ...prev,
          [temaKey]: [...(prev[temaKey] || []), ...data.anexos]
        }));
        toast.success(`Anexo generado: ${tipoAnexo}`);
      }
    } catch (error) {
      console.error('Error generando anexo:', error);
      toast.error('Error al generar anexo');
    } finally {
      setGenerandoAnexo(null);
      setAnexoModalOpen(false);
    }
  };

  // Generate with AI
  const generarConIA = async () => {
    if (!tituloUnidad || !situacionSignificativa) {
      toast.error('Por favor complete el título y la situación significativa');
      return;
    }

    const competenciasData = Object.entries(competenciasSeleccionadas)
      .filter(([, selected]) => selected)
      .map(([compId]) => {
        const area = areas.find(a => a.competencias.some(c => c.id === compId));
        const competencia = area?.competencias.find(c => c.id === compId);
        const estandar = competencia?.estandares.find(e => e.ciclo === ciclo);
        const desempeno = estandar?.desempenos.find(d => d.grado === grado);
        
        return {
          competenciaId: compId,
          competenciaNombre: competencia?.nombre || '',
          capacidades: competencia?.capacidades.map(c => c.nombre) || [],
          estandar: estandar?.descripcion || '',
          desempenos: desempeno ? [desempeno.descripcion] : []
        };
      });

    if (competenciasData.length === 0) {
      toast.error('Por favor seleccione al menos una competencia');
      return;
    }

    setGenerating(true);
    try {
      const response = await fetch('/api/generar-ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grado,
          ciclo,
          tituloUnidad,
          situacionSignificativa,
          retos: retos.filter(r => r.trim()),
          competenciasData
        })
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      setProposito(data.proposito || '');
      setProductos(data.productos || []);
      setSesiones(data.sesiones || []);
      setRecursos(data.recursos || { materiales: '', recursosTecnologicos: '', preguntasReflexion: [] });
      
      toast.success('Unidad generada exitosamente');
      setActiveTab('propositos');
    } catch {
      toast.error('Error al generar la unidad');
    } finally {
      setGenerating(false);
    }
  };

  // Save unit
  const guardarUnidad = async () => {
    if (!tituloUnidad) {
      toast.error('Por favor complete el título de la unidad');
      return;
    }
    
    try {
      setGenerating(true);
      
      const response = await fetch('/api/unidades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          numero: parseInt(numeroUnidad),
          titulo: tituloUnidad,
          proposito,
          duracion: fechaInicio && fechaTermino ? calcularDuracion(fechaInicio, fechaTermino) : '',
          fechaInicio: fechaInicio ? format(fechaInicio, 'yyyy-MM-dd') : null,
          fechaTermino: fechaTermino ? format(fechaTermino, 'yyyy-MM-dd') : null,
          grado,
          ciclo,
          institucionEducativa,
          distrito,
          pais,
          docentes,
          secciones,
          subdirectora,
          situacionSignificativa,
          retos: retos.filter(r => r.trim()),
          problematicas: problematicasSeleccionadas,
          fechasCivicas: fechasCivicasSeleccionadas,
          productos,
          creadoConIA: true,
          sesiones,
          competenciasTabla,
          competenciasTransvTabla,
          enfoquesTabla,
          tutoriaTabla,
          recursos,
          planificadorSemanal
        })
      });

      if (response.ok) {
        const data = await response.json();
        toast.success('Unidad guardada exitosamente');
        console.log('Unidad guardada:', data.id);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al guardar');
      }
    } catch (error) {
      console.error('Error al guardar:', error);
      toast.error('Error al guardar la unidad');
    } finally {
      setGenerating(false);
    }
  };

  // Export to DOCX
  const exportarDOCX = async () => {
    if (!tituloUnidad) {
      toast.error('Por favor complete el título de la unidad');
      return;
    }
    
    try {
      // Preparar datos de competencias agrupando temas bajo cada competencia
      const tablasCompetencias = competenciasTabla.map(row => {
        const competencia = getCompetenciaById(row.competenciaId);
        const area = areas.find(a => a.codigo === row.areaCodigo);
        
        // Solo nombres de capacidades sin códigos
        const capacidadesNombres = row.capacidadesIds.map(cid => {
          const cap = competencia?.capacidades.find(c => c.id === cid);
          return cap?.nombre || '';
        }).filter(Boolean);
        
        // Obtener descripciones de todos los estándares seleccionados
        const estandaresDescripciones = (row.estandaresIds || []).map(eid => {
          const est = getEstandarById(row.competenciaId, eid);
          return est?.descripcion || '';
        }).filter(Boolean);
        
        // Obtener descripciones de desempeños de todos los estándares seleccionados
        const desempenosNombres = (row.desempenosIds || []).map(did => {
          for (const eid of row.estandaresIds || []) {
            const est = getEstandarById(row.competenciaId, eid);
            const des = est?.desempenos.find(d => d.id === did);
            if (des) return des.descripcion;
          }
          return '';
        }).filter(Boolean);
        
        // Temas agrupados con sus criterios
        const temas = row.temas.map(tema => ({
          tema: tema.tema,
          criteriosEvaluacion: tema.criteriosEvaluacion,
          evidencia: tema.evidencia,
          instrumento: tema.instrumento
        }));
        
        return {
          areaNombre: area?.nombre || '',
          areaCodigo: row.areaCodigo || '',
          competenciaNombre: competencia?.nombre || '',
          capacidades: capacidadesNombres,
          estandar: estandaresDescripciones.join('\n\n'),
          desempenos: desempenosNombres,
          temas
        };
      });

      // Preparar competencias transversales
      const tablasCompTransv = competenciasTransvTabla.map(row => {
        const compTransv = COMPETENCIAS_TRANSVERSALES.find(c => c.id === row.compTransvId);
        const capacidadesNombres = row.capacidadesIds.map(cid => {
          const cap = compTransv?.capacidades.find(c => c.id === cid);
          return cap?.nombre || '';
        }).filter(Boolean);
        
        return {
          competenciaNombre: compTransv?.nombre || '',
          capacidades: capacidadesNombres
        };
      });

      // Preparar enfoques con valores y acciones
      const tablasEnfoques = enfoquesTabla.map(row => {
        const enfoque = enfoques.find(e => e.id === row.enfoqueId);
        const valoresNombres = row.valoresIds.map(vid => {
          const valor = enfoque?.valores.find(v => v.id === vid);
          return valor?.nombre || '';
        }).filter(Boolean);
        const accionesDescripciones = row.accionesIds.map(aid => {
          for (const valor of enfoque?.valores || []) {
            const accion = valor.acciones.find(a => a.id === aid);
            if (accion) return accion.descripcion;
          }
          return '';
        }).filter(Boolean);
        
        return {
          enfoqueNombre: enfoque?.nombre || '',
          valores: valoresNombres,
          accionesObservables: accionesDescripciones
        };
      });

      // Preparar tutoría
      const tablasTutoria = tutoriaTabla.map(row => ({
        tema: row.tema,
        eje: row.eje,
        aspecto: row.aspecto,
        queBuscamos: row.queBuscamos
      }));

      const response = await fetch('/api/exportar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          numero: parseInt(numeroUnidad),
          titulo: tituloUnidad,
          proposito,
          duracion: fechaInicio && fechaTermino ? calcularDuracion(fechaInicio, fechaTermino) : '',
          fechaInicio: fechaInicio ? format(fechaInicio, 'yyyy-MM-dd') : null,
          fechaTermino: fechaTermino ? format(fechaTermino, 'yyyy-MM-dd') : null,
          grado,
          ciclo,
          institucionEducativa,
          distrito,
          pais,
          docentes,
          secciones,
          subdirectora,
          situacionSignificativa,
          retos: retos.filter(r => r.trim()),
          productos,
          tablasCompetencias,
          tablasCompTransv,
          tablasEnfoques,
          tablasTutoria,
          sesiones,
          planificadorSemanal,
          recursos
        })
      });

      if (!response.ok) {
        throw new Error('Error al exportar');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Unidad_Aprendizaje_${numeroUnidad}_${grado}Grado.docx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success('Documento exportado exitosamente');
    } catch {
      toast.error('Error al exportar el documento');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <RefreshCw className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Cargando datos curriculares...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-800 via-blue-900 to-slate-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-white/10 p-3 rounded-xl">
                <GraduationCap className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Generador de Unidades de Aprendizaje MINEDU</h1>
                <p className="text-blue-200 text-sm">Planificación Curricular - Currículo Nacional de Educación Básica</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20" onClick={guardarUnidad}>
                <Save className="h-4 w-4 mr-2" />
                Guardar
              </Button>
              <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20" onClick={exportarDOCX}>
                <Download className="h-4 w-4 mr-2" />
                Exportar DOCX
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 flex-1">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-6 lg:w-auto lg:inline-grid gap-2 bg-white shadow-md rounded-xl p-2">
            <TabsTrigger value="datos" className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Datos</span>
            </TabsTrigger>
            <TabsTrigger value="competencias" className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Competencias</span>
            </TabsTrigger>
            <TabsTrigger value="propositos" className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg">
              <Eye className="h-4 w-4" />
              <span className="hidden sm:inline">Propósitos</span>
            </TabsTrigger>
            <TabsTrigger value="sesiones" className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Planificador</span>
            </TabsTrigger>
            <TabsTrigger value="recursos" className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Recursos</span>
            </TabsTrigger>
            <TabsTrigger value="configuracion" className="flex items-center gap-2 data-[state=active]:bg-purple-600 data-[state=active]:text-white rounded-lg">
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">Config</span>
            </TabsTrigger>
          </TabsList>

          {/* TAB: Datos Informativos */}
          <TabsContent value="datos" className="space-y-6">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  DATOS INFORMATIVOS
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {/* Row 1: N° de Unidad | Grado | Secciones | Ciclo */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <Label className="text-sm font-semibold text-gray-700">N° de Unidad</Label>
                      <Input value={numeroUnidad} onChange={(e) => setNumeroUnidad(e.target.value)} className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-sm font-semibold text-gray-700">Grado</Label>
                      <Select value={grado} onValueChange={setGrado}>
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {GRADOS.map(g => (
                            <SelectItem key={g} value={g}>{g}° Grado</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-sm font-semibold text-gray-700">Secciones</Label>
                      <Input value={secciones} onChange={(e) => setSecciones(e.target.value)} placeholder="A, B, C" className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-sm font-semibold text-gray-700">Ciclo</Label>
                      <Input value={ciclo} disabled className="mt-1 bg-gray-100" />
                    </div>
                  </div>

                  {/* Row 2: Título de la unidad | Fecha de Inicio | Fecha de Término | Duración */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="md:col-span-1">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-semibold text-gray-700">Título de la Unidad</Label>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={generarTituloConIA}
                          disabled={generandoTitulo}
                          className="h-7 text-xs bg-purple-500/10 border-purple-300 text-purple-700 hover:bg-purple-500/20"
                        >
                          {generandoTitulo ? (
                            <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                          ) : (
                            <Sparkles className="h-3 w-3 mr-1" />
                          )}
                          IA
                        </Button>
                      </div>
                      <Input value={tituloUnidad} onChange={(e) => setTituloUnidad(e.target.value)} placeholder="Ej: Nos organizamos para tener una buena convivencia" className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-sm font-semibold text-gray-700">Fecha de Inicio</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className={`w-full mt-1 justify-start text-left font-normal ${!fechaInicio && 'text-muted-foreground'}`}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {fechaInicio ? format(fechaInicio, 'dd/MM/yyyy', { locale: es }) : 'Seleccionar'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={fechaInicio} onSelect={(date) => { setFechaInicio(date); if (fechaTermino && date && fechaTermino < date) setFechaTermino(undefined); }} disabled={(date) => date < new Date(new Date().getFullYear(), 0, 1)} initialFocus locale={es} />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div>
                      <Label className="text-sm font-semibold text-gray-700">Fecha de Término</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className={`w-full mt-1 justify-start text-left font-normal ${!fechaTermino && 'text-muted-foreground'}`}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {fechaTermino ? format(fechaTermino, 'dd/MM/yyyy', { locale: es }) : 'Seleccionar'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={fechaTermino} onSelect={setFechaTermino} disabled={(date) => (fechaInicio ? date < fechaInicio : date < new Date(new Date().getFullYear(), 0, 1))} initialFocus locale={es} />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div>
                      <Label className="text-sm font-semibold text-gray-700">Duración</Label>
                      <Input value={fechaInicio && fechaTermino ? calcularDuracion(fechaInicio, fechaTermino) : ''} disabled className="mt-1 bg-gray-100 text-xs" placeholder="Auto" />
                    </div>
                  </div>

                  {/* Row 3: Institución Educativa | Distrito | País */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-sm font-semibold text-gray-700">Institución Educativa</Label>
                      <Input value={institucionEducativa} onChange={(e) => setInstitucionEducativa(e.target.value)} className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-sm font-semibold text-gray-700">Distrito</Label>
                      <Input value={distrito} onChange={(e) => setDistrito(e.target.value)} placeholder="Nombre del distrito" className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-sm font-semibold text-gray-700">País</Label>
                      <Input value={pais} onChange={(e) => setPais(e.target.value)} className="mt-1" />
                    </div>
                  </div>

                  {/* Row 4: Docente/s | Subdirector(a) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-semibold text-gray-700">Docente/s</Label>
                      <Input value={docentes} onChange={(e) => setDocentes(e.target.value)} className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-sm font-semibold text-gray-700">Subdirector(a)</Label>
                      <Input value={subdirectora} onChange={(e) => setSubdirectora(e.target.value)} className="mt-1" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Problemáticas de la Realidad y Fechas Cívicas - Layout Horizontal con Desplegables */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Problemáticas de la Realidad - Desplegable */}
              <Collapsible open={problematicasAbierto} onOpenChange={setProblematicasAbierto}>
                <Card className="shadow-lg border-0">
                  <CollapsibleTrigger asChild>
                    <CardHeader className="bg-gradient-to-r from-rose-700 to-rose-600 text-white rounded-t-lg cursor-pointer hover:from-rose-800 hover:to-rose-700 transition-colors">
                      <CardTitle className="flex items-center justify-between gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4" />
                          PROBLEMÁTICAS DE LA REALIDAD
                          {problematicasSeleccionadas.length > 0 && (
                            <Badge className="bg-white/20 text-white ml-2">{problematicasSeleccionadas.length}</Badge>
                          )}
                        </div>
                        {problematicasAbierto ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      </CardTitle>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="p-4">
                      <div className="max-h-48 overflow-y-auto border rounded-lg p-2 bg-gray-50 mb-3">
                        {PROBLEMATICA_OPTIONS.map((cat) => (
                          <div key={cat.categoria} className="mb-2">
                            <div className="text-xs font-bold text-gray-600 uppercase mb-1 flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                              {cat.categoria}
                            </div>
                            <div className="grid grid-cols-1 gap-0.5 pl-3">
                              {cat.problemas.map((problema) => (
                                <label key={problema} className="flex items-center gap-2 text-xs cursor-pointer hover:bg-white p-1 rounded">
                                  <input 
                                    type="checkbox" 
                                    checked={problematicasSeleccionadas.includes(problema)}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setProblematicasSeleccionadas([...problematicasSeleccionadas, problema]);
                                      } else {
                                        setProblematicasSeleccionadas(problematicasSeleccionadas.filter(p => p !== problema));
                                      }
                                    }}
                                    className="h-3 w-3 rounded border-gray-300 text-rose-600 focus:ring-rose-500"
                                  />
                                  <span className="line-clamp-1">{problema}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                      {/* Agregar nueva problemática */}
                      <div className="flex gap-2">
                        <Input 
                          value={nuevaProblematica} 
                          onChange={(e) => setNuevaProblematica(e.target.value)} 
                          placeholder="Agregar nueva problemática..."
                          className="h-8 text-xs"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && nuevaProblematica.trim()) {
                              setProblematicasPersonalizadas([...problematicasPersonalizadas, nuevaProblematica.trim()]);
                              setProblematicasSeleccionadas([...problematicasSeleccionadas, nuevaProblematica.trim()]);
                              setNuevaProblematica('');
                            }
                          }}
                        />
                        <Button 
                          size="sm" 
                          className="h-8"
                          onClick={() => {
                            if (nuevaProblematica.trim()) {
                              setProblematicasPersonalizadas([...problematicasPersonalizadas, nuevaProblematica.trim()]);
                              setProblematicasSeleccionadas([...problematicasSeleccionadas, nuevaProblematica.trim()]);
                              setNuevaProblematica('');
                            }
                          }}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      {/* Problemáticas personalizadas */}
                      {problematicasPersonalizadas.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {problematicasPersonalizadas.map((p, i) => (
                            <Badge key={i} variant="secondary" className="text-xs bg-rose-100 text-rose-800 pr-1">
                              {p}
                              <button 
                                onClick={() => {
                                  setProblematicasPersonalizadas(problematicasPersonalizadas.filter((_, idx) => idx !== i));
                                  setProblematicasSeleccionadas(problematicasSeleccionadas.filter(item => item !== p));
                                }}
                                className="ml-1 hover:text-rose-600"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>

              {/* Fechas Cívicas Mensuales - Desplegable */}
              <Collapsible open={fechasCivicasAbierto} onOpenChange={setFechasCivicasAbierto}>
                <Card className="shadow-lg border-0">
                  <CollapsibleTrigger asChild>
                    <CardHeader className="bg-gradient-to-r from-blue-700 to-blue-600 text-white rounded-t-lg cursor-pointer hover:from-blue-800 hover:to-blue-700 transition-colors">
                      <CardTitle className="flex items-center justify-between gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <CalendarIcon className="h-4 w-4" />
                          FECHAS CÍVICAS MENSUALES
                          {fechasCivicasSeleccionadas.length > 0 && (
                            <Badge className="bg-white/20 text-white ml-2">{fechasCivicasSeleccionadas.length}</Badge>
                          )}
                        </div>
                        {fechasCivicasAbierto ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      </CardTitle>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="p-4">
                      <div className="max-h-48 overflow-y-auto border rounded-lg p-2 bg-blue-50 mb-3">
                        {Object.entries(FECHAS_CIVICAS_MENSUALES).map(([mes, fechas]) => (
                          <div key={mes} className="mb-2">
                            <div className="text-xs font-bold text-blue-700 uppercase mb-1">{mes}</div>
                            <div className="grid grid-cols-1 gap-0.5 pl-2">
                              {fechas.map((fecha) => (
                                <label key={fecha.fecha} className="flex items-center gap-2 text-xs cursor-pointer hover:bg-white p-1 rounded">
                                  <input 
                                    type="checkbox" 
                                    checked={fechasCivicasSeleccionadas.includes(`${fecha.fecha}: ${fecha.efemeride}`)}
                                    onChange={(e) => {
                                      const valor = `${fecha.fecha}: ${fecha.efemeride}`;
                                      if (e.target.checked) {
                                        setFechasCivicasSeleccionadas([...fechasCivicasSeleccionadas, valor]);
                                      } else {
                                        setFechasCivicasSeleccionadas(fechasCivicasSeleccionadas.filter(f => f !== valor));
                                      }
                                    }}
                                    className="h-3 w-3 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                  />
                                  <span className="line-clamp-1"><strong>{fecha.fecha}:</strong> {fecha.efemeride}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                      {/* Agregar nueva fecha cívica */}
                      <div className="flex gap-2">
                        <Input 
                          value={nuevaFechaCivica} 
                          onChange={(e) => setNuevaFechaCivica(e.target.value)} 
                          placeholder="Agregar nueva fecha cívica..."
                          className="h-8 text-xs"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && nuevaFechaCivica.trim()) {
                              setFechasCivicasPersonalizadas([...fechasCivicasPersonalizadas, nuevaFechaCivica.trim()]);
                              setFechasCivicasSeleccionadas([...fechasCivicasSeleccionadas, nuevaFechaCivica.trim()]);
                              setNuevaFechaCivica('');
                            }
                          }}
                        />
                        <Button 
                          size="sm" 
                          className="h-8"
                          onClick={() => {
                            if (nuevaFechaCivica.trim()) {
                              setFechasCivicasPersonalizadas([...fechasCivicasPersonalizadas, nuevaFechaCivica.trim()]);
                              setFechasCivicasSeleccionadas([...fechasCivicasSeleccionadas, nuevaFechaCivica.trim()]);
                              setNuevaFechaCivica('');
                            }
                          }}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      {/* Fechas cívicas personalizadas */}
                      {fechasCivicasPersonalizadas.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {fechasCivicasPersonalizadas.map((f, i) => (
                            <Badge key={i} variant="secondary" className="text-xs bg-blue-100 text-blue-800 pr-1">
                              {f}
                              <button 
                                onClick={() => {
                                  setFechasCivicasPersonalizadas(fechasCivicasPersonalizadas.filter((_, idx) => idx !== i));
                                  setFechasCivicasSeleccionadas(fechasCivicasSeleccionadas.filter(item => item !== f));
                                }}
                                className="ml-1 hover:text-blue-600"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            </div>

            {/* Selecciones resumidas */}
            {(problematicasSeleccionadas.length > 0 || fechasCivicasSeleccionadas.length > 0) && (
              <Card className="shadow-md border-0 bg-gray-50">
                <CardContent className="p-3">
                  <div className="flex flex-wrap gap-2 items-center">
                    {problematicasSeleccionadas.length > 0 && (
                      <div className="flex flex-wrap gap-1 items-center">
                        <span className="text-xs font-semibold text-rose-700">Problemáticas:</span>
                        {problematicasSeleccionadas.slice(0, 3).map((p, i) => (
                          <Badge key={i} variant="secondary" className="text-xs bg-rose-100 text-rose-800">
                            {p.length > 30 ? p.substring(0, 30) + '...' : p}
                          </Badge>
                        ))}
                        {problematicasSeleccionadas.length > 3 && (
                          <Badge variant="secondary" className="text-xs bg-rose-200 text-rose-800">
                            +{problematicasSeleccionadas.length - 3} más
                          </Badge>
                        )}
                      </div>
                    )}
                    {fechasCivicasSeleccionadas.length > 0 && (
                      <div className="flex flex-wrap gap-1 items-center">
                        <span className="text-xs font-semibold text-blue-700">Fechas:</span>
                        {fechasCivicasSeleccionadas.slice(0, 2).map((f, i) => (
                          <Badge key={i} variant="secondary" className="text-xs bg-blue-100 text-blue-800">
                            {f.length > 25 ? f.substring(0, 25) + '...' : f}
                          </Badge>
                        ))}
                        {fechasCivicasSeleccionadas.length > 2 && (
                          <Badge variant="secondary" className="text-xs bg-blue-200 text-blue-800">
                            +{fechasCivicasSeleccionadas.length - 2} más
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Situación Significativa */}
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-emerald-700 to-emerald-600 text-white rounded-t-lg">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5" />
                    II. SITUACIÓN SIGNIFICATIVA
                  </CardTitle>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                    onClick={generarSituacionConIA}
                    disabled={generandoSituacion}
                  >
                    {generandoSituacion ? (
                      <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4 mr-1" />
                    )}
                    Generar con IA
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div>
                  <Label className="text-sm font-semibold text-gray-700">Contexto del aula y descripción</Label>
                  <Textarea value={situacionSignificativa} onChange={(e) => setSituacionSignificativa(e.target.value)} placeholder="Describa la situación significativa..." className="mt-1 min-h-32" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm font-semibold text-gray-700">Retos / Preguntas orientadoras</Label>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={generarRetosConIA}
                        disabled={generandoRetos}
                      >
                        {generandoRetos ? (
                          <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                        ) : (
                          <Sparkles className="h-4 w-4 mr-1" />
                        )}
                        Generar con IA
                      </Button>
                      <Button variant="outline" size="sm" onClick={agregarReto}>
                        <Plus className="h-4 w-4 mr-1" /> Agregar
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {retos.map((reto, index) => (
                      <div key={index} className="flex gap-2">
                        <Input value={reto} onChange={(e) => actualizarReto(index, e.target.value)} placeholder={`Reto ${index + 1}: ¿Cómo podemos...?`} className="flex-1" />
                        {retos.length > 1 && (
                          <Button variant="ghost" size="icon" onClick={() => eliminarReto(index)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB: Competencias */}
          <TabsContent value="competencias" className="space-y-6">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-purple-700 to-purple-600 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Selección de Competencias y Capacidades
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <ScrollArea className="h-[600px] pr-4">
                  <div className="space-y-4">
                    {areas.map((area) => (
                      <Card key={area.id} className="border-l-4 shadow-md" style={{ borderLeftColor: area.color }}>
                        <CardHeader className="py-3 px-4 bg-gray-50">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: area.color }} />
                              <CardTitle className="text-base font-semibold">{area.codigo} - {area.nombre}</CardTitle>
                            </div>
                            <Badge variant="secondary">{area.competencias.length} competencias</Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="p-4">
                          <div className="space-y-3">
                            {area.competencias.map((comp) => (
                              <div key={comp.id} className="border rounded-lg p-3 bg-white">
                                <div className="flex items-start gap-3">
                                  <input
                                    type="checkbox"
                                    id={comp.id}
                                    checked={competenciasSeleccionadas[comp.id] || false}
                                    onChange={(e) => {
                                      const newSelection = { ...competenciasSeleccionadas };
                                      if (e.target.checked) {
                                        newSelection[comp.id] = true;
                                      } else {
                                        delete newSelection[comp.id];
                                      }
                                      setCompetenciasSeleccionadas(newSelection);
                                    }}
                                    className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                  />
                                  <div className="flex-1">
                                    <label htmlFor={comp.id} className="font-medium text-gray-900 cursor-pointer">
                                      {comp.codigo} - {comp.nombre}
                                    </label>
                                    <p className="text-sm text-gray-500 mt-1">{comp.descripcion}</p>
                                    
                                    {competenciasSeleccionadas[comp.id] && (
                                      <div className="mt-3 pl-4 border-l-2 border-blue-200">
                                        <p className="text-xs font-semibold text-gray-600 mb-2">CAPACIDADES:</p>
                                        <div className="flex flex-wrap gap-2">
                                          {comp.capacidades.map((cap) => (
                                            <Badge key={cap.id} variant="outline" className="cursor-pointer">
                                              {cap.codigo} - {cap.nombre}
                                            </Badge>
                                          ))}
                                        </div>
                                        
                                        {/* Estándares - Todos los ciclos con multi-select */}
                                        {comp.estandares.length > 0 && (
                                          <div className="mt-3 p-2 bg-blue-50 rounded">
                                            <p className="font-semibold text-blue-800 text-xs mb-2">ESTÁNDARES (seleccione uno o más):</p>
                                            <div className="space-y-2">
                                              {comp.estandares.map((est) => (
                                                <div key={est.id} className="p-2 bg-white rounded border border-blue-100">
                                                  <div className="flex items-start gap-2">
                                                    <Badge className="bg-blue-600 text-white text-[10px] shrink-0">Ciclo {est.ciclo}</Badge>
                                                    <p className="text-gray-700 text-xs line-clamp-2">{est.descripcion}</p>
                                                  </div>
                                                  
                                                  {/* Desempeños por grado - Multi-select */}
                                                  {est.desempenos.length > 0 && (
                                                    <div className="mt-2 pl-2 border-l-2 border-green-200">
                                                      <p className="text-[10px] font-semibold text-green-700 mb-1">DESEMPEÑOS {grado}° GRADO:</p>
                                                      <div className="space-y-1">
                                                        {est.desempenos.filter(d => d.grado === grado).map((des) => (
                                                          <div key={des.id} className="text-xs text-gray-600 bg-green-50 p-1 rounded line-clamp-1">
                                                            {des.descripcion}
                                                          </div>
                                                        ))}
                                                      </div>
                                                    </div>
                                                  )}
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <div className="flex justify-center">
              <Button onClick={generarConIA} disabled={generating} className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-8 py-6 text-lg shadow-lg">
                {generating ? (
                  <>
                    <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                    Generando unidad...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 mr-2" />
                    Generar Unidad con IA
                  </>
                )}
              </Button>
            </div>
          </TabsContent>

          {/* TAB: Propósitos */}
          <TabsContent value="propositos" className="space-y-6">
            {/* Propósito */}
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-teal-700 to-teal-600 text-white rounded-t-lg">
                <div className="flex items-center justify-between">
                  <CardTitle>Propósito de la unidad</CardTitle>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                    onClick={generarPropositoConIA}
                    disabled={generandoProposito}
                  >
                    {generandoProposito ? (
                      <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4 mr-1" />
                    )}
                    Generar con IA
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <Textarea value={proposito} onChange={(e) => setProposito(e.target.value)} placeholder="Propósito general de la unidad..." className="min-h-24" />
              </CardContent>
            </Card>

            {/* Productos */}
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-amber-700 to-amber-600 text-white rounded-t-lg">
                <div className="flex items-center justify-between">
                  <CardTitle>Productos de la Unidad</CardTitle>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                      onClick={generarProductosConIA}
                      disabled={generandoProductos}
                    >
                      {generandoProductos ? (
                        <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                      ) : (
                        <Sparkles className="h-4 w-4 mr-1" />
                      )}
                      Generar con IA
                    </Button>
                    <Button variant="outline" size="sm" className="bg-white/20 border-white/30 text-white hover:bg-white/30" onClick={agregarProducto}>
                      <Plus className="h-4 w-4 mr-1" /> Agregar
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {productos.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">Genere la unidad con IA o agregue productos manualmente</p>
                ) : (
                  <div className="space-y-2">
                    {productos.map((producto, index) => (
                      <div key={index} className="flex gap-3 items-center p-2 bg-gray-50 rounded-lg">
                        <Badge variant="secondary" className="shrink-0">{producto.numero}</Badge>
                        <Input 
                          value={producto.nombre} 
                          onChange={(e) => { 
                            const newProductos = [...productos]; 
                            newProductos[index] = { ...producto, nombre: e.target.value }; 
                            setProductos(newProductos); 
                          }} 
                          placeholder="Nombre del producto" 
                          className="flex-1"
                        />
                        <Button variant="ghost" size="icon" onClick={() => eliminarProducto(index)}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* TABLA 1: Propósitos de Aprendizaje y Evaluación - MOVIDO AQUÍ DESPUÉS DE PRODUCTOS */}
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 text-white rounded-t-lg">
                <div className="flex items-center justify-between">
                  <CardTitle>III. PROPÓSITOS DE APRENDIZAJE Y EVALUACIÓN</CardTitle>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="bg-purple-500/80 border-white/30 text-white hover:bg-purple-600"
                      onClick={generarTemasConIA}
                      disabled={generandoTemas || !tituloUnidad}
                    >
                      {generandoTemas ? (
                        <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                      ) : (
                        <Sparkles className="h-4 w-4 mr-1" />
                      )}
                      Generar Temas IA
                    </Button>
                    <Button variant="outline" size="sm" className="bg-white/20 border-white/30 text-white hover:bg-white/30" onClick={agregarCompetenciaRow}>
                      <Plus className="h-4 w-4 mr-1" /> Agregar Competencia
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  {competenciasTabla.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">Genere la unidad con IA o agregue competencias manualmente</div>
                  ) : (
                    <div className="divide-y divide-gray-200">
                      {competenciasTabla.map((row) => {
                        const competencias = getCompetenciasByArea(row.areaCodigo);
                        const competencia = getCompetenciaById(row.competenciaId);
                        const estandares = getEstandaresByCompetencia(row.competenciaId);

                        return (
                          <div key={row.id} className="p-4 bg-white">
                            {/* Fila de datos comunes */}
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
                              {/* Área */}
                              <div>
                                <Label className="text-xs font-semibold text-gray-600">Área</Label>
                                <Select value={row.areaCodigo} onValueChange={(value) => handleAreaChange(row.id, value)}>
                                  <SelectTrigger className="mt-1 h-9">
                                    <SelectValue placeholder="Área" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {areas.map(area => (
                                      <SelectItem key={area.id} value={area.codigo}>{area.codigo}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              {/* Competencia */}
                              <div>
                                <Label className="text-xs font-semibold text-gray-600">Competencia</Label>
                                <Select value={row.competenciaId} onValueChange={(value) => handleCompetenciaChange(row.id, value)} disabled={!row.areaCodigo}>
                                  <SelectTrigger className="mt-1 h-9">
                                    <SelectValue placeholder="Competencia" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {competencias.map(comp => (
                                      <SelectItem key={comp.id} value={comp.id}>{comp.nombre.length > 30 ? comp.nombre.substring(0, 30) + '...' : comp.nombre}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              {/* Capacidades */}
                              <div>
                                <Label className="text-xs font-semibold text-gray-600">Capacidades ({row.capacidadesIds.length})</Label>
                                {row.competenciaId && (
                                  <div className="mt-1 max-h-20 overflow-y-auto border rounded p-1 bg-gray-50">
                                    {competencia?.capacidades.map(cap => (
                                      <label key={cap.id} className="flex items-center gap-1 text-xs cursor-pointer hover:bg-white p-1 rounded">
                                        <input type="checkbox" checked={row.capacidadesIds.includes(cap.id)} onChange={() => toggleCapacidad(row.id, cap.id)} className="h-3 w-3" />
                                        <span title={cap.nombre}>{cap.codigo}</span>
                                      </label>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* Estándares - Mostrar todos los ciclos, multi-select */}
                              <div>
                                <Label className="text-xs font-semibold text-gray-600">Estándares ({row.estandaresIds?.length || 0} seleccionados)</Label>
                                {row.competenciaId && (
                                  <div className="mt-1 max-h-32 overflow-y-auto border rounded p-2 bg-gray-50 space-y-1">
                                    {estandares.map(est => (
                                      <label key={est.id} className="flex items-start gap-2 text-xs cursor-pointer hover:bg-white p-1 rounded border-l-2 border-transparent data-[checked=true]:border-blue-500">
                                        <input 
                                          type="checkbox" 
                                          checked={row.estandaresIds?.includes(est.id) || false} 
                                          onChange={() => toggleEstandar(row.id, est.id)} 
                                          className="h-3 w-3 mt-0.5" 
                                        />
                                        <div className="flex-1">
                                          <span className="font-semibold text-blue-700">Ciclo {est.ciclo}</span>
                                          <p className="text-gray-600 line-clamp-2 text-[10px] leading-tight">{est.descripcion}</p>
                                        </div>
                                      </label>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* Desempeños - Por grado, multi-select */}
                              <div>
                                <Label className="text-xs font-semibold text-gray-600">Desempeños {grado}° Grado ({row.desempenosIds?.length || 0})</Label>
                                {row.estandaresIds && row.estandaresIds.length > 0 && (
                                  <div className="mt-1 max-h-32 overflow-y-auto border rounded p-2 bg-gray-50 space-y-1">
                                    {estandares
                                      .filter(e => row.estandaresIds?.includes(e.id))
                                      .flatMap(e => e.desempenos.filter(d => d.grado === grado))
                                      .map(des => (
                                        <label key={des.id} className="flex items-start gap-2 text-xs cursor-pointer hover:bg-white p-1 rounded">
                                          <input type="checkbox" checked={row.desempenosIds?.includes(des.id) || false} onChange={() => toggleDesempeno(row.id, des.id)} className="h-3 w-3 mt-0.5 shrink-0" />
                                          <span className="line-clamp-3 leading-tight">{des.descripcion}</span>
                                        </label>
                                      ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Temas */}
                            <div className="border-t pt-4">
                              <div className="flex items-center justify-between mb-2">
                                <Label className="text-sm font-semibold text-gray-700">Temas con Criterios, Evidencias e Instrumentos</Label>
                                <Button variant="outline" size="sm" onClick={() => agregarTema(row.id)}>
                                  <Plus className="h-3 w-3 mr-1" /> Agregar Tema
                                </Button>
                              </div>

                              <div className="overflow-x-auto">
                                <table className="w-full border-collapse min-w-[1100px]">
                                  <thead>
                                    <tr className="bg-gray-100">
                                      <th className="p-2 text-left text-xs font-semibold border">Tema</th>
                                      <th className="p-2 text-left text-xs font-semibold border">Criterios de Evaluación (máx. 3)</th>
                                      <th className="p-2 text-left text-xs font-semibold border">Evidencia</th>
                                      <th className="p-2 text-left text-xs font-semibold border">Instrumento</th>
                                      <th className="p-2 text-center text-xs font-semibold border w-32">Acciones Sesión</th>
                                      <th className="p-2 text-center text-xs font-semibold border w-12">Eliminar</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {row.temas.map((temaItem) => (
                                      <tr key={temaItem.id} className="bg-white hover:bg-gray-50">
                                        <td className="p-2 border">
                                          <Input 
                                            value={temaItem.tema} 
                                            onChange={(e) => handleTemaChange(row.id, temaItem.id, 'tema', e.target.value)} 
                                            placeholder="Ingrese el tema primero..." 
                                            className="border-0 h-9 font-medium" 
                                          />
                                        </td>
                                        <td className="p-2 border">
                                          {temaItem.criteriosEvaluacion.length > 0 ? (
                                            <div className="space-y-1 max-h-24 overflow-y-auto">
                                              {temaItem.criteriosEvaluacion.map((criterio, i) => (
                                                <label key={i} className="flex items-start gap-1 text-xs cursor-pointer hover:bg-gray-100 p-1 rounded">
                                                  <input type="checkbox" checked={temaItem.criteriosEvaluacion.includes(criterio)} onChange={() => toggleCriterio(row.id, temaItem.id, criterio)} className="h-3 w-3 mt-0.5" />
                                                  <span className="line-clamp-2">{criterio}</span>
                                                </label>
                                              ))}
                                            </div>
                                          ) : (
                                            <div className="text-xs text-gray-400 italic">
                                              Ingrese el tema y haga clic en el botón IA
                                            </div>
                                          )}
                                          <div className="flex items-center justify-between mt-1">
                                            <div className={`text-xs font-medium ${temaItem.criteriosEvaluacion.length === 3 ? 'text-green-600' : temaItem.criteriosEvaluacion.length > 0 ? 'text-amber-500' : 'text-red-500'}`}>
                                              {temaItem.criteriosEvaluacion.length}/3 criterios
                                            </div>
                                            <Button 
                                              variant="ghost" 
                                              size="sm"
                                              className="h-6 text-xs text-purple-600 hover:text-purple-800"
                                              onClick={() => generarCriteriosConIA(row.id, temaItem.id)}
                                              disabled={generandoCriterios}
                                            >
                                              {generandoCriterios ? (
                                                <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                                              ) : (
                                                <Sparkles className="h-3 w-3 mr-1" />
                                              )}
                                              IA
                                            </Button>
                                          </div>
                                        </td>
                                        <td className="p-2 border">
                                          <Select value={temaItem.evidencia} onValueChange={(value) => handleTemaChange(row.id, temaItem.id, 'evidencia', value)}>
                                            <SelectTrigger className="border-0 h-9">
                                              <SelectValue placeholder="Seleccionar evidencia..." />
                                            </SelectTrigger>
                                            <SelectContent className="max-h-64">
                                              {(() => {
                                                const areaEvidencias = EVIDENCIAS_POR_AREA_COMPETENCIA[row.areaCodigo] || EVIDENCIAS_POR_AREA_COMPETENCIA['DEFAULT'];
                                                const competenciaNombre = competencia?.nombre || '';
                                                const evidencias = areaEvidencias[competenciaNombre] || areaEvidencias['DEFAULT'] || [];
                                                return evidencias.map(evid => (
                                                  <SelectItem key={evid} value={evid} className="text-xs">{evid}</SelectItem>
                                                ));
                                              })()}
                                            </SelectContent>
                                          </Select>
                                        </td>
                                        <td className="p-2 border">
                                          <Select value={temaItem.instrumento} onValueChange={(value) => handleTemaChange(row.id, temaItem.id, 'instrumento', value)}>
                                            <SelectTrigger className="border-0 h-9">
                                              <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                              {INSTRUMENTOS_EVALUACION.map(inst => (
                                                <SelectItem key={inst} value={inst}>{inst}</SelectItem>
                                              ))}
                                            </SelectContent>
                                          </Select>
                                        </td>
                                        <td className="p-2 border text-center">
                                          <div className="flex flex-col gap-1 items-center">
                                            <Button 
                                              variant="ghost" 
                                              size="sm"
                                              className="h-7 text-xs text-green-600 hover:text-white hover:bg-green-600 border border-green-300 hover:border-green-600 w-full"
                                              onClick={() => generarSesionParaTema(row.id, temaItem.id, temaItem.tema, row.areaCodigo)}
                                              disabled={generandoSesionTema === `${row.id}-${temaItem.id}`}
                                              title="Generar sesión de aprendizaje completa"
                                            >
                                              {generandoSesionTema === `${row.id}-${temaItem.id}` ? (
                                                <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                                              ) : (
                                                <Sparkles className="h-3 w-3 mr-1" />
                                              )}
                                              Generar
                                            </Button>
                                            {sesionesGeneradas[`${row.id}-${temaItem.id}`] && (
                                              <Button 
                                                variant="ghost" 
                                                size="sm"
                                                className="h-7 text-xs text-blue-600 hover:text-white hover:bg-blue-600 border border-blue-300 hover:border-blue-600 w-full"
                                                onClick={() => descargarSesionDOCX(row.id, temaItem.id)}
                                                disabled={descargandoSesion === `${row.id}-${temaItem.id}`}
                                                title="Descargar sesión en formato DOCX"
                                              >
                                                {descargandoSesion === `${row.id}-${temaItem.id}` ? (
                                                  <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                                                ) : (
                                                  <Download className="h-3 w-3 mr-1" />
                                                )}
                                                DOCX
                                              </Button>
                                            )}
                                            {sesionesGeneradas[`${row.id}-${temaItem.id}`] && (
                                              <Button 
                                                variant="ghost" 
                                                size="sm"
                                                className="h-7 text-xs text-purple-600 hover:text-white hover:bg-purple-600 border border-purple-300 hover:border-purple-600 w-full"
                                                onClick={() => {
                                                  setAnexoModalData({ rowId: row.id, temaId: temaItem.id, tema: temaItem.tema, areaCodigo: row.areaCodigo });
                                                  setAnexoModalOpen(true);
                                                }}
                                                disabled={generandoAnexo === `${row.id}-${temaItem.id}`}
                                                title="Generar anexos: textos, problemas, fichas"
                                              >
                                                {generandoAnexo === `${row.id}-${temaItem.id}` ? (
                                                  <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                                                ) : (
                                                  <FileText className="h-3 w-3 mr-1" />
                                                )}
                                                Anexo
                                              </Button>
                                            )}
                                            {anexosGenerados[`${row.id}-${temaItem.id}`] && anexosGenerados[`${row.id}-${temaItem.id}`].length > 0 && (
                                              <span className="text-xs text-gray-500 mt-1">
                                                {anexosGenerados[`${row.id}-${temaItem.id}`].length} anexo(s)
                                              </span>
                                            )}
                                          </div>
                                        </td>
                                        <td className="p-2 border text-center">
                                          {row.temas.length > 1 && (
                                            <Button variant="ghost" size="icon" onClick={() => eliminarTema(row.id, temaItem.id)}>
                                              <Trash2 className="h-4 w-4 text-red-500" />
                                            </Button>
                                          )}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>

                            {/* Botón eliminar competencia */}
                            <div className="mt-4 flex justify-end">
                              <Button variant="ghost" size="sm" onClick={() => setCompetenciasTabla(prev => prev.filter(r => r.id !== row.id))}>
                                <Trash2 className="h-4 w-4 mr-1 text-red-500" /> Eliminar Competencia
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* TUTORÍA */}
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-orange-600 to-orange-500 text-white rounded-t-lg">
                <div className="flex items-center justify-between">
                  <CardTitle>TUTORÍA Y ORIENTACIÓN EDUCATIVA</CardTitle>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="bg-purple-500/80 border-white/30 text-white hover:bg-purple-600"
                      onClick={generarTutoriaConIA}
                      disabled={generandoTutoria}
                    >
                      {generandoTutoria ? (
                        <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                      ) : (
                        <Sparkles className="h-4 w-4 mr-1" />
                      )}
                      Generar con IA
                    </Button>
                    <Button variant="outline" size="sm" className="bg-white/20 border-white/30 text-white hover:bg-white/30" onClick={agregarTutoriaRow}>
                      <Plus className="h-4 w-4 mr-1" /> Agregar
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse min-w-[1000px]">
                    <thead>
                      <tr className="bg-orange-600 text-white">
                        <th className="p-3 text-left text-sm font-semibold border border-orange-500">Tema</th>
                        <th className="p-3 text-left text-sm font-semibold border border-orange-500">Eje de Tutoria</th>
                        <th className="p-3 text-left text-sm font-semibold border border-orange-500">Aspecto</th>
                        <th className="p-3 text-left text-sm font-semibold border border-orange-500">Que Buscamos</th>
                        <th className="p-3 text-center text-sm font-semibold border border-orange-500 w-12">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tutoriaTabla.map((row) => {
                        const ejesTutoria = EJES_TUTORIA_DCN.find(e => e.eje === row.eje);
                        return (
                          <tr key={row.id} className="bg-white hover:bg-orange-50">
                            <td className="p-2 border border-gray-200">
                              <div className="flex gap-1 items-center">
                                <Input value={row.tema} onChange={(e) => setTutoriaTabla(prev => prev.map(r => r.id === row.id ? { ...r, tema: e.target.value } : r))} placeholder="Ingrese tema y genere IA" className="border-0 h-9 flex-1" />
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-8 w-8 shrink-0 text-purple-600 hover:bg-purple-100"
                                  onClick={() => generarTutoriaRowConIA(row.id, row.tema)}
                                  disabled={!row.tema || generandoTutoriaRow === row.id}
                                >
                                  {generandoTutoriaRow === row.id ? (
                                    <RefreshCw className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Sparkles className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                            </td>
                            <td className="p-2 border border-gray-200">
                              <Select value={row.eje} onValueChange={(value) => setTutoriaTabla(prev => prev.map(r => r.id === row.id ? { ...r, eje: value, aspecto: '' } : r))}>
                                <SelectTrigger className="border-0 h-9">
                                  <SelectValue placeholder="Seleccionar eje" />
                                </SelectTrigger>
                                <SelectContent>
                                  {EJES_TUTORIA_DCN.map(eje => (
                                    <SelectItem key={eje.eje} value={eje.eje}>{eje.eje}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="p-2 border border-gray-200">
                              <Select value={row.aspecto} onValueChange={(value) => setTutoriaTabla(prev => prev.map(r => r.id === row.id ? { ...r, aspecto: value } : r))} disabled={!row.eje}>
                                <SelectTrigger className="border-0 h-9">
                                  <SelectValue placeholder="Seleccionar aspecto" />
                                </SelectTrigger>
                                <SelectContent>
                                  {ejesTutoria?.aspectos.map(aspecto => (
                                    <SelectItem key={aspecto} value={aspecto}>{aspecto}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="p-2 border border-gray-200">
                              <Textarea value={row.queBuscamos || ''} onChange={(e) => setTutoriaTabla(prev => prev.map(r => r.id === row.id ? { ...r, queBuscamos: e.target.value } : r))} placeholder="Que buscamos" className="border-0 min-h-16" />
                            </td>
                            <td className="p-2 border border-gray-200 text-center">
                              <Button variant="ghost" size="icon" onClick={() => setTutoriaTabla(prev => prev.filter(r => r.id !== row.id))}>
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                      {tutoriaTabla.length === 0 && (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-gray-500">Agregue ejes de tutoria</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* COMPETENCIAS TRANSVERSALES */}
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-cyan-700 to-cyan-600 text-white rounded-t-lg">
                <div className="flex items-center justify-between">
                  <CardTitle>IV. COMPETENCIAS TRANSVERSALES</CardTitle>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="bg-purple-500/80 border-white/30 text-white hover:bg-purple-600"
                      onClick={generarCompTransvConIA}
                      disabled={generandoCompTransv || !tituloUnidad}
                    >
                      {generandoCompTransv ? (
                        <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                      ) : (
                        <Sparkles className="h-4 w-4 mr-1" />
                      )}
                      Generar con IA
                    </Button>
                    <Button variant="outline" size="sm" className="bg-white/20 border-white/30 text-white hover:bg-white/30" onClick={agregarCompTransvRow}>
                      <Plus className="h-4 w-4 mr-1" /> Agregar
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse min-w-[900px]">
                    <thead>
                      <tr className="bg-cyan-700 text-white">
                        <th className="p-3 text-left text-sm font-semibold border border-cyan-600">Competencia Transversal</th>
                        <th className="p-3 text-left text-sm font-semibold border border-cyan-600">Capacidades</th>
                        <th className="p-3 text-left text-sm font-semibold border border-cyan-600">Desempeños</th>
                        <th className="p-3 text-left text-sm font-semibold border border-cyan-600">Actividades</th>
                        <th className="p-3 text-center text-sm font-semibold border border-cyan-600 w-12">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {competenciasTransvTabla.map((row) => {
                        const compTransv = COMPETENCIAS_TRANSVERSALES.find(c => c.id === row.compTransvId);
                        return (
                          <tr key={row.id} className="bg-white hover:bg-cyan-50">
                            <td className="p-2 border border-gray-200">
                              <Select value={row.compTransvId} onValueChange={(value) => setCompetenciasTransvTabla(prev => prev.map(r => r.id === row.id ? { ...r, compTransvId: value, capacidadesIds: [] } : r))}>
                                <SelectTrigger className="border-0 h-9">
                                  <SelectValue placeholder="Seleccionar" />
                                </SelectTrigger>
                                <SelectContent>
                                  {COMPETENCIAS_TRANSVERSALES.map(ct => (
                                    <SelectItem key={ct.id} value={ct.id}>{ct.nombre}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="p-2 border border-gray-200">
                              {row.compTransvId && (
                                <div className="space-y-1 max-h-28 overflow-y-auto">
                                  {compTransv?.capacidades.map(cap => (
                                    <label key={cap.id} className="flex items-center gap-2 text-xs cursor-pointer hover:bg-gray-100 p-1 rounded">
                                      <input type="checkbox" checked={row.capacidadesIds.includes(cap.id)} onChange={() => {
                                        setCompetenciasTransvTabla(prev => prev.map(r => {
                                          if (r.id !== row.id) return r;
                                          const current = r.capacidadesIds;
                                          return { ...r, capacidadesIds: current.includes(cap.id) ? current.filter(id => id !== cap.id) : [...current, cap.id] };
                                        }));
                                      }} className="h-3 w-3" />
                                      <span>{cap.nombre}</span>
                                    </label>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td className="p-2 border border-gray-200">
                              <Textarea 
                                value={row.desempenos || ''} 
                                onChange={(e) => setCompetenciasTransvTabla(prev => prev.map(r => r.id === row.id ? { ...r, desempenos: e.target.value } : r))} 
                                placeholder="Desempeños..." 
                                className="border-0 min-h-16 text-xs" 
                              />
                            </td>
                            <td className="p-2 border border-gray-200">
                              <Textarea 
                                value={row.actividades || ''} 
                                onChange={(e) => setCompetenciasTransvTabla(prev => prev.map(r => r.id === row.id ? { ...r, actividades: e.target.value } : r))} 
                                placeholder="Actividades..." 
                                className="border-0 min-h-16 text-xs" 
                              />
                            </td>
                            <td className="p-2 border border-gray-200 text-center">
                              <Button variant="ghost" size="icon" onClick={() => setCompetenciasTransvTabla(prev => prev.filter(r => r.id !== row.id))}>
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                      {competenciasTransvTabla.length === 0 && (
                        <tr>
                          <td colSpan={3} className="p-8 text-center text-gray-500">Agregue competencias transversales</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* TABLA 2: Enfoques Transversales */}
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-emerald-800 to-emerald-700 text-white rounded-t-lg">
                <div className="flex items-center justify-between">
                  <CardTitle>V. ENFOQUES TRANSVERSALES</CardTitle>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="bg-purple-500/80 border-white/30 text-white hover:bg-purple-600"
                      onClick={generarEnfoquesConIA}
                      disabled={generandoEnfoques || !tituloUnidad}
                    >
                      {generandoEnfoques ? (
                        <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                      ) : (
                        <Sparkles className="h-4 w-4 mr-1" />
                      )}
                      Generar con IA
                    </Button>
                    <Button variant="outline" size="sm" className="bg-white/20 border-white/30 text-white hover:bg-white/30" onClick={agregarEnfoqueRow}>
                      <Plus className="h-4 w-4 mr-1" /> Agregar
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse min-w-[900px]">
                    <thead>
                      <tr className="bg-emerald-800 text-white">
                        <th className="p-3 text-left text-sm font-semibold border border-emerald-700">Enfoque Transversal</th>
                        <th className="p-3 text-left text-sm font-semibold border border-emerald-700">Valores y Actitudes</th>
                        <th className="p-3 text-left text-sm font-semibold border border-emerald-700">Acciones Observables</th>
                        <th className="p-3 text-center text-sm font-semibold border border-emerald-700 w-12">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {enfoquesTabla.map((row) => {
                        const enfoqueActual = enfoques.find(e => e.id === row.enfoqueId);
                        const accionesDisponibles = enfoqueActual?.valores.filter(v => row.valoresIds.includes(v.id)).flatMap(v => v.acciones) || [];

                        return (
                          <tr key={row.id} className="bg-white hover:bg-emerald-50">
                            <td className="p-2 border border-gray-200">
                              <Select value={row.enfoqueId} onValueChange={(value) => handleEnfoqueChange(row.id, value)}>
                                <SelectTrigger className="border-0 h-9">
                                  <SelectValue placeholder="Seleccionar" />
                                </SelectTrigger>
                                <SelectContent>
                                  {enfoques.map(enf => (
                                    <SelectItem key={enf.id} value={enf.id}>{enf.nombre}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="p-2 border border-gray-200">
                              {row.enfoqueId && (
                                <div className="space-y-2 max-h-40 overflow-y-auto">
                                  {enfoqueActual?.valores.map(valor => (
                                    <div key={valor.id} className="border-b pb-1">
                                      <label className="flex items-center gap-2 text-xs font-medium cursor-pointer hover:bg-gray-100 p-1 rounded">
                                        <input type="checkbox" checked={row.valoresIds.includes(valor.id)} onChange={() => toggleValor(row.id, valor.id)} className="h-3 w-3" />
                                        <span>{valor.nombre}</span>
                                      </label>
                                      {row.valoresIds.includes(valor.id) && valor.acciones.length > 0 && (
                                        <div className="ml-5 mt-1 space-y-1">
                                          <p className="text-xs text-gray-500">Actitudes:</p>
                                          {valor.acciones.map(acc => (
                                            <label key={acc.id} className="flex items-start gap-1 text-xs cursor-pointer hover:bg-gray-100 p-1 rounded">
                                              <input type="checkbox" checked={row.accionesIds.includes(acc.id)} onChange={() => toggleAccion(row.id, acc.id)} className="h-3 w-3 mt-0.5" />
                                              <span className="line-clamp-2">{acc.descripcion}</span>
                                            </label>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td className="p-2 border border-gray-200">
                              {row.accionesIds.length > 0 && (
                                <div className="space-y-1">
                                  {row.accionesIds.map(aid => {
                                    const accion = accionesDisponibles.find(a => a.id === aid);
                                    return accion ? (
                                      <p key={aid} className="text-xs bg-green-50 p-1 rounded">• {accion.descripcion}</p>
                                    ) : null;
                                  })}
                                </div>
                              )}
                            </td>
                            <td className="p-2 border border-gray-200 text-center">
                              <Button variant="ghost" size="icon" onClick={() => setEnfoquesTabla(prev => prev.filter(r => r.id !== row.id))}>
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                      {enfoquesTabla.length === 0 && (
                        <tr>
                          <td colSpan={4} className="p-8 text-center text-gray-500">Genere la unidad con IA o agregue enfoques manualmente</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB: Sesiones - Planificador Semanal */}
          <TabsContent value="sesiones" className="space-y-6">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-purple-800 to-purple-700 text-white rounded-t-lg">
                <div className="flex items-center justify-between">
                  <CardTitle>VI. PLANIFICADOR Y CRONOGRAMA DE SESIONES</CardTitle>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                      onClick={generarPlanificadorSemanalConIA}
                      disabled={generandoSesiones}
                    >
                      {generandoSesiones ? (
                        <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                      ) : (
                        <Sparkles className="h-4 w-4 mr-1" />
                      )}
                      Generar con IA
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                      onClick={() => {
                        const newSemana = crearSemanaVacia(
                          planificadorSemanal.length + 1, 
                          fechaInicio || undefined,
                          competenciasTabla,
                          areas
                        );
                        setPlanificadorSemanal([...planificadorSemanal, newSemana]);
                      }}
                    >
                      <Plus className="h-4 w-4 mr-1" /> Agregar Semana
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {planificadorSemanal.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    Genere el planificador con IA basado en los temas de Propósitos de Aprendizaje y Evaluación
                  </div>
                ) : (
                  <div className="space-y-6 p-4">
                    {planificadorSemanal.map((semana, semanaIndex) => (
                      <div key={semanaIndex} className="border rounded-lg overflow-hidden">
                        {/* Header de la semana - CENTRADO */}
                        <div className="bg-purple-700 text-white px-4 py-2 flex items-center justify-center relative">
                          <span className="font-bold text-lg">SEMANA {semana.numero}</span>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-white hover:bg-purple-600 h-7 absolute right-4"
                            onClick={() => {
                              const newPlanificador = planificadorSemanal.filter((_, i) => i !== semanaIndex)
                                .map((s, i) => ({ ...s, numero: i + 1 }));
                              setPlanificadorSemanal(newPlanificador);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        {/* Tabla de la semana */}
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="bg-purple-100">
                              {semana.dias.map((dia, diaIndex) => (
                                <th key={diaIndex} className="border border-purple-200 p-2 text-center font-bold text-purple-800 w-[20%]">
                                  <div className="flex flex-col">
                                    <span className="text-sm">{dia.dia.toUpperCase()}</span>
                                    {dia.fecha && (
                                      <span className="text-lg font-bold">{dia.fecha}</span>
                                    )}
                                  </div>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {/* Fila para Área 1 */}
                            <tr>
                              {semana.dias.map((dia, diaIndex) => (
                                <td key={diaIndex} className="border border-gray-200 p-2 align-top">
                                  <div className="space-y-2">
                                    <div>
                                      <Label className="text-xs text-gray-500">Área 1:</Label>
                                      <Select 
                                        value={dia.areas[0]?.areaCodigo || ''} 
                                        onValueChange={(value) => {
                                          const newPlanificador = [...planificadorSemanal];
                                          const area = areas.find(a => a.codigo === value);
                                          newPlanificador[semanaIndex].dias[diaIndex].areas[0] = {
                                            areaCodigo: value,
                                            areaNombre: area?.nombre || '',
                                            tema: dia.areas[0]?.tema || ''
                                          };
                                          setPlanificadorSemanal(newPlanificador);
                                        }}
                                      >
                                        <SelectTrigger className="h-8 text-xs">
                                          <SelectValue placeholder="Área" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {areas.map(area => (
                                            <SelectItem key={area.id} value={area.codigo}>{area.codigo}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div>
                                      <Label className="text-xs text-gray-500">Tema:</Label>
                                      <Input 
                                        value={dia.areas[0]?.tema || ''} 
                                        onChange={(e) => {
                                          const newPlanificador = [...planificadorSemanal];
                                          newPlanificador[semanaIndex].dias[diaIndex].areas[0] = {
                                            ...dia.areas[0],
                                            tema: e.target.value
                                          };
                                          setPlanificadorSemanal(newPlanificador);
                                        }}
                                        placeholder="Tema..."
                                        className="h-8 text-xs"
                                      />
                                    </div>
                                  </div>
                                </td>
                              ))}
                            </tr>
                            {/* Fila para Área 2 */}
                            <tr className="bg-gray-50">
                              {semana.dias.map((dia, diaIndex) => (
                                <td key={diaIndex} className="border border-gray-200 p-2 align-top">
                                  <div className="space-y-2">
                                    <div>
                                      <Label className="text-xs text-gray-500">Área 2:</Label>
                                      <Select 
                                        value={dia.areas[1]?.areaCodigo || ''} 
                                        onValueChange={(value) => {
                                          const newPlanificador = [...planificadorSemanal];
                                          const area = areas.find(a => a.codigo === value);
                                          newPlanificador[semanaIndex].dias[diaIndex].areas[1] = {
                                            areaCodigo: value,
                                            areaNombre: area?.nombre || '',
                                            tema: dia.areas[1]?.tema || ''
                                          };
                                          setPlanificadorSemanal(newPlanificador);
                                        }}
                                      >
                                        <SelectTrigger className="h-8 text-xs">
                                          <SelectValue placeholder="Área" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {areas.map(area => (
                                            <SelectItem key={area.id} value={area.codigo}>{area.codigo}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div>
                                      <Label className="text-xs text-gray-500">Tema:</Label>
                                      <Input 
                                        value={dia.areas[1]?.tema || ''} 
                                        onChange={(e) => {
                                          const newPlanificador = [...planificadorSemanal];
                                          newPlanificador[semanaIndex].dias[diaIndex].areas[1] = {
                                            ...dia.areas[1],
                                            tema: e.target.value
                                          };
                                          setPlanificadorSemanal(newPlanificador);
                                        }}
                                        placeholder="Tema..."
                                        className="h-8 text-xs"
                                      />
                                    </div>
                                  </div>
                                </td>
                              ))}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB: Recursos */}
          <TabsContent value="recursos" className="space-y-6">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-teal-800 to-teal-700 text-white rounded-t-lg">
                <div className="flex items-center justify-between">
                  <CardTitle>VII. RECURSOS Y MATERIALES</CardTitle>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                    onClick={generarRecursosConIA}
                    disabled={generandoRecursos}
                  >
                    {generandoRecursos ? (
                      <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4 mr-1" />
                    )}
                    Generar con IA
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-semibold text-gray-700">Materiales y Recursos Educativos</Label>
                    <Textarea value={recursos.materiales} onChange={(e) => setRecursos({ ...recursos, materiales: e.target.value })} placeholder="Materiales del MINEDU, cuadernos de trabajo, fichas..." className="mt-1 min-h-32" />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-700">Recursos Tecnológicos</Label>
                    <Textarea value={recursos.recursosTecnologicos} onChange={(e) => setRecursos({ ...recursos, recursosTecnologicos: e.target.value })} placeholder="Plataformas digitales, videos, aplicaciones..." className="mt-1 min-h-32" />
                  </div>
                </div>
                
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm font-semibold text-gray-700">Preguntas de Reflexión para el Docente</Label>
                    <Button variant="outline" size="sm" onClick={() => setRecursos({ ...recursos, preguntasReflexion: [...recursos.preguntasReflexion, ''] })}>
                      <Plus className="h-4 w-4 mr-1" /> Agregar
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {recursos.preguntasReflexion.map((pregunta, index) => (
                      <div key={index} className="flex gap-2">
                        <Input value={pregunta} onChange={(e) => { const newPreguntas = [...recursos.preguntasReflexion]; newPreguntas[index] = e.target.value; setRecursos({ ...recursos, preguntasReflexion: newPreguntas }); }} placeholder={`Pregunta ${index + 1}`} className="flex-1" />
                        <Button variant="ghost" size="icon" onClick={() => { const newPreguntas = recursos.preguntasReflexion.filter((_, i) => i !== index); setRecursos({ ...recursos, preguntasReflexion: newPreguntas }); }}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* FIRMA */}
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-slate-700 to-slate-600 text-white rounded-t-lg">
                <CardTitle>VIII. FIRMA</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="mb-6 text-right">
                  <p className="text-gray-900 font-semibold text-lg">
                    {distrito ? `${distrito.toUpperCase()}, ` : ''}
                    {format(new Date(), "dd 'DE' MMMM 'yyyy", { locale: es }).toUpperCase()}
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-8">
                  <div className="text-center">
                    <div className="border-b-2 border-gray-400 mb-2 h-16"></div>
                    <p className="text-sm font-semibold text-gray-700">Docente(s)</p>
                    <p className="text-xs text-gray-500 mt-1">Firma y sello</p>
                  </div>
                  <div className="text-center">
                    <div className="border-b-2 border-gray-400 mb-2 h-16"></div>
                    <p className="text-sm font-semibold text-gray-700">Subdirector(a)</p>
                    <p className="text-xs text-gray-500 mt-1">Firma y sello</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB: Configuración */}
          <TabsContent value="configuracion" className="space-y-6">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-purple-800 to-purple-700 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  CONFIGURACIÓN
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {/* Imagen de Cabecera */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800">Imagen de Cabecera para Documentos</h3>
                  <p className="text-sm text-gray-600">
                    Sube una imagen personalizada que aparecerá en los documentos DOCX de Unidades y Sesiones de Aprendizaje.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Vista previa */}
                    <div className="space-y-3">
                      <Label className="text-sm font-semibold text-gray-700">Vista Previa Actual</Label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50">
                        <img 
                          src="/api/upload-header" 
                          alt="Imagen de cabecera" 
                          className="w-full h-auto max-h-24 object-contain mx-auto"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="40" viewBox="0 0 200 40"><rect fill="%23f3f4f6" width="200" height="40"/><text x="50%" y="50%" fill="%239ca3af" text-anchor="middle" dy=".3em" font-size="12">Sin imagen</text></svg>';
                          }}
                        />
                      </div>
                    </div>
                    
                    {/* Subir imagen */}
                    <div className="space-y-3">
                      <Label className="text-sm font-semibold text-gray-700">Subir Nueva Imagen</Label>
                      <div className="border-2 border-dashed border-purple-300 rounded-lg p-6 text-center hover:border-purple-500 transition-colors">
                        <input
                          type="file"
                          id="header-image"
                          accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            
                            const formData = new FormData();
                            formData.append('file', file);
                            
                            try {
                              const response = await fetch('/api/upload-header', {
                                method: 'POST',
                                body: formData
                              });
                              
                              const data = await response.json();
                              if (data.success) {
                                toast.success('Imagen de cabecera actualizada');
                                // Forzar recarga de la imagen
                                const img = document.querySelector('img[alt="Imagen de cabecera"]') as HTMLImageElement;
                                if (img) {
                                  img.src = `/api/upload-header?t=${Date.now()}`;
                                }
                              } else {
                                toast.error(data.error || 'Error al subir imagen');
                              }
                            } catch {
                              toast.error('Error al subir imagen');
                            }
                          }}
                        />
                        <label htmlFor="header-image" className="cursor-pointer">
                          <div className="space-y-2">
                            <Upload className="h-8 w-8 mx-auto text-purple-500" />
                            <p className="text-sm text-gray-600">
                              <span className="text-purple-600 font-medium">Click para subir</span> o arrastra una imagen
                            </p>
                            <p className="text-xs text-gray-400">PNG, JPG, GIF o WebP (máx. 2MB)</p>
                          </div>
                        </label>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          className="flex-1"
                          onClick={async () => {
                            try {
                              const response = await fetch('/api/upload-header', { method: 'DELETE' });
                              const data = await response.json();
                              if (data.success) {
                                toast.success('Imagen restaurada al original');
                                const img = document.querySelector('img[alt="Imagen de cabecera"]') as HTMLImageElement;
                                if (img) {
                                  img.src = `/api/upload-header?t=${Date.now()}`;
                                }
                              } else {
                                toast.info(data.message || 'No hay imagen personalizada');
                              }
                            } catch {
                              toast.error('Error al restaurar imagen');
                            }
                          }}
                        >
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Restaurar Original
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Información adicional */}
                <div className="mt-8 p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-semibold text-purple-800 mb-2">📌 Recomendaciones</h4>
                  <ul className="text-sm text-purple-700 space-y-1">
                    <li>• La imagen ideal debe tener una proporción aproximada de 10:1 (ej: 1000x100px)</li>
                    <li>• Se recomienda formato PNG con fondo transparente</li>
                    <li>• La imagen aparecerá centrada en la cabecera de los documentos</li>
                    <li>• Los cambios se aplican inmediatamente en nuevas exportaciones</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
      
      {/* Modal de Anexos */}
      {anexoModalOpen && anexoModalData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Generar Anexos</h3>
              <Button variant="ghost" size="icon" onClick={() => setAnexoModalOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            
            <p className="text-sm text-gray-600 mb-4">
              Tema: <span className="font-medium">{anexoModalData?.tema}</span>
            </p>
            
            {/* Anexos ya generados */}
            {anexosGenerados[`${anexoModalData.rowId}-${anexoModalData.temaId}`] && 
             anexosGenerados[`${anexoModalData.rowId}-${anexoModalData.temaId}`].length > 0 && (
              <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
                <h4 className="font-semibold text-green-800 mb-2">
                  ✓ Anexos generados ({anexosGenerados[`${anexoModalData.rowId}-${anexoModalData.temaId}`].length})
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {anexosGenerados[`${anexoModalData.rowId}-${anexoModalData.temaId}`].map((anexo: any, idx: number) => (
                    <div key={idx} className="text-sm bg-white p-2 rounded border">
                      <span className="font-medium text-purple-700">{anexo.tipo}</span>: {anexo.titulo}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-green-600 mt-2">
                  Los anexos se incluirán automáticamente al descargar el DOCX de la sesión.
                </p>
              </div>
            )}
            
            <h4 className="font-medium text-gray-700 mb-3">Agregar nuevo anexo:</h4>
            
            <div className="grid grid-cols-2 gap-3 mb-6">
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2 border-2 border-blue-200 hover:border-blue-500 hover:bg-blue-50"
                onClick={() => generarAnexo('texto')}
                disabled={generandoAnexo === `${anexoModalData.rowId}-${anexoModalData.temaId}`}
              >
                <FileText className="h-6 w-6 text-blue-600" />
                <span className="text-xs">Texto Informativo</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2 border-2 border-green-200 hover:border-green-500 hover:bg-green-50"
                onClick={() => generarAnexo('problema')}
                disabled={generandoAnexo === `${anexoModalData.rowId}-${anexoModalData.temaId}`}
              >
                <BookOpen className="h-6 w-6 text-green-600" />
                <span className="text-xs">Problema Matemático</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2 border-2 border-purple-200 hover:border-purple-500 hover:bg-purple-50"
                onClick={() => generarAnexo('lectura')}
                disabled={generandoAnexo === `${anexoModalData.rowId}-${anexoModalData.temaId}`}
              >
                <BookOpen className="h-6 w-6 text-purple-600" />
                <span className="text-xs">Texto de Lectura</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2 border-2 border-orange-200 hover:border-orange-500 hover:bg-orange-50"
                onClick={() => generarAnexo('ficha')}
                disabled={generandoAnexo === `${anexoModalData.rowId}-${anexoModalData.temaId}`}
              >
                <FileText className="h-6 w-6 text-orange-600" />
                <span className="text-xs">Ficha de Trabajo</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2 border-2 border-cyan-200 hover:border-cyan-500 hover:bg-cyan-50 col-span-2"
                onClick={() => generarAnexo('organizador')}
                disabled={generandoAnexo === `${anexoModalData.rowId}-${anexoModalData.temaId}`}
              >
                <FileText className="h-6 w-6 text-cyan-600" />
                <span className="text-xs">Organizador Visual</span>
              </Button>
            </div>
            
            {/* Botón para descargar sesión con anexos */}
            {anexosGenerados[`${anexoModalData.rowId}-${anexoModalData.temaId}`] && 
             anexosGenerados[`${anexoModalData.rowId}-${anexoModalData.temaId}`].length > 0 && (
              <Button 
                className="w-full bg-purple-600 hover:bg-purple-700"
                onClick={() => {
                  descargarSesionDOCX(anexoModalData.rowId, anexoModalData.temaId);
                  setAnexoModalOpen(false);
                }}
              >
                <Download className="h-4 w-4 mr-2" />
                Descargar Sesión con Anexos (DOCX)
              </Button>
            )}
          </div>
        </div>
      )}
      
      {/* Footer */}
      <footer className="bg-slate-800 text-white py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm">
          <p>Generador de Unidades de Aprendizaje - MINEDU Perú</p>
          <p className="text-slate-400 mt-1">Planificación Curricular basada en el Currículo Nacional de Educación Básica</p>
        </div>
      </footer>
    </div>
  );
}
