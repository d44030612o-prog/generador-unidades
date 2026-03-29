import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Colores por área según MINEDU
const areaColors: Record<string, string> = {
  'PS': '#2E7D32',    // Personal Social - Verde
  'COM': '#1565C0',   // Comunicación - Azul
  'MAT': '#C62828',   // Matemática - Rojo
  'CT': '#6A1B9A',    // Ciencia y Tecnología - Púrpura
  'AR': '#AD1457',    // Arte y Cultura - Rosa
  'ER': '#F9A825',    // Educación Religiosa - Amarillo/Dorado
  'CTRV': '#00838F',  // Competencias Transversales - Turquesa
};

async function main() {
  console.log('🌱 Iniciando sembrado de datos MINEDU completo...');

  // === CREAR ÁREAS ===
  const areas = await Promise.all([
    prisma.area.upsert({
      where: { codigo: 'MAT' },
      update: {},
      create: { codigo: 'MAT', nombre: 'Matemática', color: areaColors['MAT'], descripcion: 'Desarrolla el razonamiento lógico-matemático', orden: 1 }
    }),
    prisma.area.upsert({
      where: { codigo: 'COM' },
      update: {},
      create: { codigo: 'COM', nombre: 'Comunicación', color: areaColors['COM'], descripcion: 'Desarrolla competencias comunicativas', orden: 2 }
    }),
    prisma.area.upsert({
      where: { codigo: 'PS' },
      update: {},
      create: { codigo: 'PS', nombre: 'Personal Social', color: areaColors['PS'], descripcion: 'Desarrolla competencias ciudadanas', orden: 3 }
    }),
    prisma.area.upsert({
      where: { codigo: 'CT' },
      update: {},
      create: { codigo: 'CT', nombre: 'Ciencia y Tecnología', color: areaColors['CT'], descripcion: 'Desarrolla la indagación científica', orden: 4 }
    }),
    prisma.area.upsert({
      where: { codigo: 'AR' },
      update: {},
      create: { codigo: 'AR', nombre: 'Arte y Cultura', color: areaColors['AR'], descripcion: 'Desarrolla la creatividad artística', orden: 5 }
    }),
    prisma.area.upsert({
      where: { codigo: 'ER' },
      update: {},
      create: { codigo: 'ER', nombre: 'Educación Religiosa', color: areaColors['ER'], descripcion: 'Desarrolla la dimensión espiritual', orden: 6 }
    }),
    prisma.area.upsert({
      where: { codigo: 'CTRV' },
      update: {},
      create: { codigo: 'CTRV', nombre: 'Competencias Transversales', color: areaColors['CTRV'], descripcion: 'Competencias que se desarrollan en todas las áreas', orden: 7 }
    }),
  ]);

  console.log(`✅ ${areas.length} áreas creadas`);

  // =====================================================
  // MATEMÁTICA - 4 COMPETENCIAS
  // =====================================================
  const areaMAT = areas.find(a => a.codigo === 'MAT')!;

  // Competencia 1: Resuelve problemas de cantidad
  const compMAT1 = await prisma.competencia.upsert({
    where: { codigo: 'MAT_RP_CAN' },
    update: {},
    create: { codigo: 'MAT_RP_CAN', nombre: 'Resuelve problemas de cantidad', descripcion: 'Resuelve problemas referidos a relaciones entre cantidades o magnitudes que implican variar, igualar, comparar, repartir, combinar, medir, etc.', areaId: areaMAT.id }
  });

  const capsMAT1 = [
    { codigo: 'MAT_TCAN', nombre: 'Traduce cantidades a expresiones numéricas' },
    { codigo: 'MAT_CNO', nombre: 'Comunica su comprensión sobre los números y las operaciones' },
    { codigo: 'MAT_UEC', nombre: 'Usa estrategias y procedimientos de estimación y cálculo' },
    { codigo: 'MAT_AARN', nombre: 'Argumenta afirmaciones sobre las relaciones numéricas y las operaciones' },
  ];

  for (const cap of capsMAT1) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compMAT1.id }
    });
  }

  // Estándares para MAT_RP_CAN
  const estMAT1_III = await prisma.estandar.upsert({
    where: { id: 'est_mat1_iii' },
    update: {},
    create: { id: 'est_mat1_iii', ciclo: 'III', descripcion: 'Resuelve problemas referidos a relaciones entre cantidades de objetos y magnitudes que implican medir, comparar, igualar, repartir y combinar.', competenciaId: compMAT1.id }
  });

  const estMAT1_IV = await prisma.estandar.upsert({
    where: { id: 'est_mat1_iv' },
    update: {},
    create: { id: 'est_mat1_iv', ciclo: 'IV', descripcion: 'Resuelve problemas referidos a relaciones entre cantidades de objetos y magnitudes que implican medir, comparar, igualar, repartir y combinar, así como con las cantidades de objetos de colecciones.', competenciaId: compMAT1.id }
  });

  const estMAT1_V = await prisma.estandar.upsert({
    where: { id: 'est_mat1_v' },
    update: {},
    create: { id: 'est_mat1_v', ciclo: 'V', descripcion: 'Resuelve problemas referidos a relaciones entre cantidades y magnitudes que implican variar, igualar, comparar, repartir, combinar y medir.', competenciaId: compMAT1.id }
  });

  // Desempeños
  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_mat1_1' }, update: {}, create: { id: 'des_mat1_1', grado: '1', descripcion: 'Establece relaciones entre datos y acciones de agregar, quitar, igualar y comparar cantidades, y las transforma en expresiones numéricas.', estandarId: estMAT1_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat1_2' }, update: {}, create: { id: 'des_mat1_2', grado: '2', descripcion: 'Establece relaciones entre datos y acciones de agregar, quitar, igualar, comparar, agrupar y repartir cantidades.', estandarId: estMAT1_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat1_3' }, update: {}, create: { id: 'des_mat1_3', grado: '3', descripcion: 'Establece relaciones entre datos y acciones de agregar, quitar, igualar, comparar y repartir cantidades, y las transforma en expresiones numéricas.', estandarId: estMAT1_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat1_4' }, update: {}, create: { id: 'des_mat1_4', grado: '4', descripcion: 'Establece relaciones entre datos y acciones de agregar, quitar, igualar, comparar y repartir cantidades, y las transforma en expresiones numéricas.', estandarId: estMAT1_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat1_5' }, update: {}, create: { id: 'des_mat1_5', grado: '5', descripcion: 'Identifica datos en problemas de una o más etapas que implican variar, igualar, comparar, repartir y combinar cantidades.', estandarId: estMAT1_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat1_6' }, update: {}, create: { id: 'des_mat1_6', grado: '6', descripcion: 'Identifica datos en problemas de una o más etapas que implican variar, igualar, comparar, repartir y combinar cantidades.', estandarId: estMAT1_V.id } }),
  ]);

  // Competencia 2: Resuelve problemas de regularidad, equivalencia y cambio
  const compMAT2 = await prisma.competencia.upsert({
    where: { codigo: 'MAT_RP_REC' },
    update: {},
    create: { codigo: 'MAT_RP_REC', nombre: 'Resuelve problemas de regularidad, equivalencia y cambio', descripcion: 'Resuelve problemas que implican identificar patrones, establecer relaciones entre variables y encontrar equivalencias.', areaId: areaMAT.id }
  });

  const capsMAT2 = [
    { codigo: 'MAT_TDAE', nombre: 'Traduce datos y condiciones a expresiones algebraicas' },
    { codigo: 'MAT_CCRA', nombre: 'Comunica su comprensión sobre las relaciones algebraicas' },
    { codigo: 'MAT_UEE', nombre: 'Usa estrategias y procedimientos para encontrar equivalencias y reglas generales' },
    { codigo: 'MAT_ARD', nombre: 'Argumenta afirmaciones sobre relaciones de cambio y equivalencia' },
  ];

  for (const cap of capsMAT2) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compMAT2.id }
    });
  }

  // Estándares y desempeños para MAT_RP_REC
  const estMAT2_III = await prisma.estandar.upsert({
    where: { id: 'est_mat2_iii' },
    update: {},
    create: { id: 'est_mat2_iii', ciclo: 'III', descripcion: 'Resuelve problemas que implican identificar patrones de repetición que involucran objetos, figuras y cantidades.', competenciaId: compMAT2.id }
  });

  const estMAT2_IV = await prisma.estandar.upsert({
    where: { id: 'est_mat2_iv' },
    update: {},
    create: { id: 'est_mat2_iv', ciclo: 'IV', descripcion: 'Resuelve problemas que implican identificar patrones de repetición que involucran objetos, figuras, cantidades y patrones aditivos.', competenciaId: compMAT2.id }
  });

  const estMAT2_V = await prisma.estandar.upsert({
    where: { id: 'est_mat2_v' },
    update: {},
    create: { id: 'est_mat2_v', ciclo: 'V', descripcion: 'Resuelve problemas que implican identificar patrones numéricos, geométricos y de equivalencia.', competenciaId: compMAT2.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_mat2_1' }, update: {}, create: { id: 'des_mat2_1', grado: '1', descripcion: 'Identifica patrones de repetición en secuencias de objetos, figuras y cantidades.', estandarId: estMAT2_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat2_2' }, update: {}, create: { id: 'des_mat2_2', grado: '2', descripcion: 'Identifica y continúa patrones de repetición en secuencias de objetos, figuras y cantidades.', estandarId: estMAT2_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat2_3' }, update: {}, create: { id: 'des_mat2_3', grado: '3', descripcion: 'Identifica patrones de repetición y patrones aditivos en secuencias numéricas.', estandarId: estMAT2_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat2_4' }, update: {}, create: { id: 'des_mat2_4', grado: '4', descripcion: 'Identifica y describe patrones de repetición y patrones aditivos.', estandarId: estMAT2_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat2_5' }, update: {}, create: { id: 'des_mat2_5', grado: '5', descripcion: 'Identifica y establece relaciones de equivalencia entre expresiones numéricas.', estandarId: estMAT2_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat2_6' }, update: {}, create: { id: 'des_mat2_6', grado: '6', descripcion: 'Identifica y establece relaciones de cambio entre variables y determina reglas generales.', estandarId: estMAT2_V.id } }),
  ]);

  // Competencia 3: Resuelve problemas de forma, movimiento y localización
  const compMAT3 = await prisma.competencia.upsert({
    where: { codigo: 'MAT_RP_FML' },
    update: {},
    create: { codigo: 'MAT_RP_FML', nombre: 'Resuelve problemas de forma, movimiento y localización', descripcion: 'Resuelve problemas referidos a formas, figuras, cuerpos geométricos, movimientos y posición en el espacio.', areaId: areaMAT.id }
  });

  const capsMAT3 = [
    { codigo: 'MAT_TDGE', nombre: 'Traduce datos y condiciones a expresiones geométricas' },
    { codigo: 'MAT_CFRG', nombre: 'Comunica su comprensión sobre las formas y relaciones geométricas' },
    { codigo: 'MAT_UEOE', nombre: 'Usa estrategias y procedimientos para orientarse en el espacio' },
    { codigo: 'MAT_AFRG', nombre: 'Argumenta afirmaciones sobre relaciones geométricas' },
  ];

  for (const cap of capsMAT3) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compMAT3.id }
    });
  }

  const estMAT3_III = await prisma.estandar.upsert({
    where: { id: 'est_mat3_iii' },
    update: {},
    create: { id: 'est_mat3_iii', ciclo: 'III', descripcion: 'Resuelve problemas referidos a formas, figuras y cuerpos geométricos, y posición en el espacio.', competenciaId: compMAT3.id }
  });

  const estMAT3_IV = await prisma.estandar.upsert({
    where: { id: 'est_mat3_iv' },
    update: {},
    create: { id: 'est_mat3_iv', ciclo: 'IV', descripcion: 'Resuelve problemas referidos a formas, figuras y cuerpos geométricos, movimientos y posición en el espacio.', competenciaId: compMAT3.id }
  });

  const estMAT3_V = await prisma.estandar.upsert({
    where: { id: 'est_mat3_v' },
    update: {},
    create: { id: 'est_mat3_v', ciclo: 'V', descripcion: 'Resuelve problemas referidos a formas, figuras y cuerpos geométricos, movimientos, posición y localización en el espacio.', competenciaId: compMAT3.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_mat3_1' }, update: {}, create: { id: 'des_mat3_1', grado: '1', descripcion: 'Identifica formas y figuras geométricas en objetos de su entorno.', estandarId: estMAT3_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat3_2' }, update: {}, create: { id: 'des_mat3_2', grado: '2', descripcion: 'Describe las características de formas y figuras geométricas.', estandarId: estMAT3_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat3_3' }, update: {}, create: { id: 'des_mat3_3', grado: '3', descripcion: 'Identifica y describe características de figuras y cuerpos geométricos.', estandarId: estMAT3_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat3_4' }, update: {}, create: { id: 'des_mat3_4', grado: '4', descripcion: 'Clasifica figuras y cuerpos geométricos según sus características.', estandarId: estMAT3_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat3_5' }, update: {}, create: { id: 'des_mat3_5', grado: '5', descripcion: 'Establece relaciones entre las características de figuras y cuerpos geométricos.', estandarId: estMAT3_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat3_6' }, update: {}, create: { id: 'des_mat3_6', grado: '6', descripcion: 'Determina la ubicación y trayectoria de objetos en el espacio.', estandarId: estMAT3_V.id } }),
  ]);

  // Competencia 4: Resuelve problemas de gestión de datos e incertidumbre
  const compMAT4 = await prisma.competencia.upsert({
    where: { codigo: 'MAT_RP_GDI' },
    update: {},
    create: { codigo: 'MAT_RP_GDI', nombre: 'Resuelve problemas de gestión de datos e incertidumbre', descripcion: 'Resuelve problemas que implican recoger, organizar, analizar y representar datos.', areaId: areaMAT.id }
  });

  const capsMAT4 = [
    { codigo: 'MAT_RDCP', nombre: 'Representa datos con gráficos y medidas estadísticas o probabilísticas' },
    { codigo: 'MAT_CCCE', nombre: 'Comunica la comprensión de los conceptos estadísticos y probabilísticos' },
    { codigo: 'MAT_SCIE', nombre: 'Sustenta conclusiones o decisiones con información estadística' },
  ];

  for (const cap of capsMAT4) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compMAT4.id }
    });
  }

  const estMAT4_III = await prisma.estandar.upsert({
    where: { id: 'est_mat4_iii' },
    update: {},
    create: { id: 'est_mat4_iii', ciclo: 'III', descripcion: 'Resuelve problemas que implican recoger y organizar datos en tablas y gráficos simples.', competenciaId: compMAT4.id }
  });

  const estMAT4_IV = await prisma.estandar.upsert({
    where: { id: 'est_mat4_iv' },
    update: {},
    create: { id: 'est_mat4_iv', ciclo: 'IV', descripcion: 'Resuelve problemas que implican recoger, organizar y analizar datos en tablas y gráficos.', competenciaId: compMAT4.id }
  });

  const estMAT4_V = await prisma.estandar.upsert({
    where: { id: 'est_mat4_v' },
    update: {},
    create: { id: 'est_mat4_v', ciclo: 'V', descripcion: 'Resuelve problemas que implican recoger, organizar, analizar, interpretar y representar datos.', competenciaId: compMAT4.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_mat4_1' }, update: {}, create: { id: 'des_mat4_1', grado: '1', descripcion: 'Recoge y organiza datos en tablas y gráficos simples.', estandarId: estMAT4_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat4_2' }, update: {}, create: { id: 'des_mat4_2', grado: '2', descripcion: 'Recoge y organiza datos, y los representa en tablas y gráficos.', estandarId: estMAT4_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat4_3' }, update: {}, create: { id: 'des_mat4_3', grado: '3', descripcion: 'Organiza y analiza datos en tablas y gráficos de barras.', estandarId: estMAT4_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat4_4' }, update: {}, create: { id: 'des_mat4_4', grado: '4', descripcion: 'Analiza e interpreta datos en tablas y gráficos de barras y pictogramas.', estandarId: estMAT4_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat4_5' }, update: {}, create: { id: 'des_mat4_5', grado: '5', descripcion: 'Analiza e interpreta datos en tablas y gráficos de barras, líneas y circulares.', estandarId: estMAT4_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_mat4_6' }, update: {}, create: { id: 'des_mat4_6', grado: '6', descripcion: 'Sustenta conclusiones a partir del análisis e interpretación de datos estadísticos.', estandarId: estMAT4_V.id } }),
  ]);

  console.log('✅ Matemática: 4 competencias creadas');

  // =====================================================
  // COMUNICACIÓN - 3 COMPETENCIAS
  // =====================================================
  const areaCOM = areas.find(a => a.codigo === 'COM')!;

  // Competencia 1: Se comunica oralmente en su lengua materna
  const compCOM1 = await prisma.competencia.upsert({
    where: { codigo: 'COM_ORAL' },
    update: {},
    create: { codigo: 'COM_ORAL', nombre: 'Se comunica oralmente en su lengua materna', descripcion: 'Se comunica oralmente mediante diversos tipos de textos; infiere el tema, propósito, hechos y conclusiones.', areaId: areaCOM.id }
  });

  const capsCOM1 = [
    { codigo: 'COM_OIT', nombre: 'Obtiene información del texto oral' },
    { codigo: 'COM_IIT', nombre: 'Infiere e interpreta información del texto oral' },
    { codigo: 'COM_ADE', nombre: 'Adecúa, organiza y desarrolla el texto de forma coherente y cohesionada' },
    { codigo: 'COM_RNV', nombre: 'Utiliza recursos no verbales y paraverbales de forma estratégica' },
    { codigo: 'COM_IES', nombre: 'Interactúa estratégicamente con distintos interlocutores' },
    { codigo: 'COM_RFE', nombre: 'Reflexiona y evalúa la forma, contenido y contexto del texto oral' },
  ];

  for (const cap of capsCOM1) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compCOM1.id }
    });
  }

  const estCOM1_III = await prisma.estandar.upsert({
    where: { id: 'est_com1_iii' },
    update: {},
    create: { id: 'est_com1_iii', ciclo: 'III', descripcion: 'Se comunica oralmente mediante diversos tipos de textos; infiere el tema y propósito a partir de información explícita.', competenciaId: compCOM1.id }
  });

  const estCOM1_IV = await prisma.estandar.upsert({
    where: { id: 'est_com1_iv' },
    update: {},
    create: { id: 'est_com1_iv', ciclo: 'IV', descripcion: 'Se comunica oralmente mediante diversos tipos de textos; infiere el tema, propósito, hechos y conclusiones a partir de información explícita.', competenciaId: compCOM1.id }
  });

  const estCOM1_V = await prisma.estandar.upsert({
    where: { id: 'est_com1_v' },
    update: {},
    create: { id: 'est_com1_v', ciclo: 'V', descripcion: 'Se comunica oralmente mediante diversos tipos de textos; infiere el tema, propósito, hechos y conclusiones a partir de información explícita e implícita.', competenciaId: compCOM1.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_com1_1' }, update: {}, create: { id: 'des_com1_1', grado: '1', descripcion: 'Obtiene información explícita del texto oral. Expresa sus ideas con claridad.', estandarId: estCOM1_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_com1_2' }, update: {}, create: { id: 'des_com1_2', grado: '2', descripcion: 'Infiere el tema y propósito del texto oral. Organiza sus ideas coherentemente.', estandarId: estCOM1_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_com1_3' }, update: {}, create: { id: 'des_com1_3', grado: '3', descripcion: 'Infiere el tema, propósito y hechos del texto oral. Adecúa su texto al contexto.', estandarId: estCOM1_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_com1_4' }, update: {}, create: { id: 'des_com1_4', grado: '4', descripcion: 'Infiere información implícita del texto oral. Interactúa con distintos interlocutores.', estandarId: estCOM1_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_com1_5' }, update: {}, create: { id: 'des_com1_5', grado: '5', descripcion: 'Infiere y deduce información del texto oral. Utiliza recursos no verbales y paraverbales.', estandarId: estCOM1_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_com1_6' }, update: {}, create: { id: 'des_com1_6', grado: '6', descripcion: 'Reflexiona y evalúa la forma, contenido y contexto del texto oral.', estandarId: estCOM1_V.id } }),
  ]);

  // Competencia 2: Lee diversos tipos de textos escritos
  const compCOM2 = await prisma.competencia.upsert({
    where: { codigo: 'COM_LEC' },
    update: {},
    create: { codigo: 'COM_LEC', nombre: 'Lee diversos tipos de textos escritos en su lengua materna', descripcion: 'Lee diversos tipos de textos con variados propósitos; obtiene información e integra datos.', areaId: areaCOM.id }
  });

  const capsCOM2 = [
    { codigo: 'COM_OIE', nombre: 'Obtiene información del texto escrito' },
    { codigo: 'COM_IIE', nombre: 'Infiere e interpreta información del texto' },
    { codigo: 'COM_RFC', nombre: 'Reflexiona y evalúa la forma, contenido y contexto del texto' },
  ];

  for (const cap of capsCOM2) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compCOM2.id }
    });
  }

  const estCOM2_III = await prisma.estandar.upsert({
    where: { id: 'est_com2_iii' },
    update: {},
    create: { id: 'est_com2_iii', ciclo: 'III', descripcion: 'Lee diversos tipos de textos con variados propósitos; obtiene información explícita del texto.', competenciaId: compCOM2.id }
  });

  const estCOM2_IV = await prisma.estandar.upsert({
    where: { id: 'est_com2_iv' },
    update: {},
    create: { id: 'est_com2_iv', ciclo: 'IV', descripcion: 'Lee diversos tipos de textos con variados propósitos; obtiene información e integra datos de diferentes partes del texto.', competenciaId: compCOM2.id }
  });

  const estCOM2_V = await prisma.estandar.upsert({
    where: { id: 'est_com2_v' },
    update: {},
    create: { id: 'est_com2_v', ciclo: 'V', descripcion: 'Lee diversos tipos de textos con variados propósitos; obtiene información e integra datos, e infiere información implícita.', competenciaId: compCOM2.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_com2_1' }, update: {}, create: { id: 'des_com2_1', grado: '1', descripcion: 'Obtiene información explícita del texto. Localiza información en diferentes partes del texto.', estandarId: estCOM2_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_com2_2' }, update: {}, create: { id: 'des_com2_2', grado: '2', descripcion: 'Identifica la idea principal del texto. Infiere el significado de palabras por el contexto.', estandarId: estCOM2_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_com2_3' }, update: {}, create: { id: 'des_com2_3', grado: '3', descripcion: 'Obtiene información e integra datos de diferentes partes del texto.', estandarId: estCOM2_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_com2_4' }, update: {}, create: { id: 'des_com2_4', grado: '4', descripcion: 'Infiere información implícita del texto. Deduce relaciones lógicas entre ideas.', estandarId: estCOM2_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_com2_5' }, update: {}, create: { id: 'des_com2_5', grado: '5', descripcion: 'Reflexiona sobre la forma, contenido y contexto del texto. Opina sobre el contenido.', estandarId: estCOM2_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_com2_6' }, update: {}, create: { id: 'des_com2_6', grado: '6', descripcion: 'Evalúa la confiabilidad de la información y la intención del autor.', estandarId: estCOM2_V.id } }),
  ]);

  // Competencia 3: Escribe diversos tipos de textos
  const compCOM3 = await prisma.competencia.upsert({
    where: { codigo: 'COM_ESC' },
    update: {},
    create: { codigo: 'COM_ESC', nombre: 'Escribe diversos tipos de textos en su lengua materna', descripcion: 'Escribe diversos tipos de textos con variados propósitos; organiza y desarrolla ideas de forma coherente.', areaId: areaCOM.id }
  });

  const capsCOM3 = [
    { codigo: 'COM_ATS', nombre: 'Adecúa el texto a la situación comunicativa' },
    { codigo: 'COM_OYC', nombre: 'Organiza y desarrolla las ideas de forma coherente y cohesionada' },
    { codigo: 'COM_UCO', nombre: 'Utiliza convenciones del lenguaje escrito de manera pertinente' },
    { codigo: 'COM_RFT', nombre: 'Reflexiona y evalúa la forma, contenido y contexto del texto escrito' },
  ];

  for (const cap of capsCOM3) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compCOM3.id }
    });
  }

  const estCOM3_III = await prisma.estandar.upsert({
    where: { id: 'est_com3_iii' },
    update: {},
    create: { id: 'est_com3_iii', ciclo: 'III', descripcion: 'Escribe diversos tipos de textos con variados propósitos; organiza y desarrolla ideas de forma coherente.', competenciaId: compCOM3.id }
  });

  const estCOM3_IV = await prisma.estandar.upsert({
    where: { id: 'est_com3_iv' },
    update: {},
    create: { id: 'est_com3_iv', ciclo: 'IV', descripcion: 'Escribe diversos tipos de textos con variados propósitos; organiza y desarrolla ideas de forma coherente y cohesionada.', competenciaId: compCOM3.id }
  });

  const estCOM3_V = await prisma.estandar.upsert({
    where: { id: 'est_com3_v' },
    update: {},
    create: { id: 'est_com3_v', ciclo: 'V', descripcion: 'Escribe diversos tipos de textos con variados propósitos; adecúa el texto a la situación comunicativa, organiza y desarrolla ideas.', competenciaId: compCOM3.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_com3_1' }, update: {}, create: { id: 'des_com3_1', grado: '1', descripcion: 'Escribe textos sencillos con variados propósitos. Organiza sus ideas de forma coherente.', estandarId: estCOM3_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_com3_2' }, update: {}, create: { id: 'des_com3_2', grado: '2', descripcion: 'Escribe textos con variados propósitos. Utiliza convenciones del lenguaje escrito.', estandarId: estCOM3_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_com3_3' }, update: {}, create: { id: 'des_com3_3', grado: '3', descripcion: 'Escribe textos con variados propósitos. Desarrolla ideas de forma coherente y cohesionada.', estandarId: estCOM3_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_com3_4' }, update: {}, create: { id: 'des_com3_4', grado: '4', descripcion: 'Adecúa el texto a la situación comunicativa. Utiliza recursos textuales.', estandarId: estCOM3_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_com3_5' }, update: {}, create: { id: 'des_com3_5', grado: '5', descripcion: 'Escribe textos complejos con variados propósitos. Reflexiona sobre su texto.', estandarId: estCOM3_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_com3_6' }, update: {}, create: { id: 'des_com3_6', grado: '6', descripcion: 'Evalúa la eficacia de su texto y lo revisa para mejorarlo.', estandarId: estCOM3_V.id } }),
  ]);

  console.log('✅ Comunicación: 3 competencias creadas');

  // =====================================================
  // PERSONAL SOCIAL - 5 COMPETENCIAS
  // =====================================================
  const areaPS = areas.find(a => a.codigo === 'PS')!;

  // Competencia 1: Construye su identidad
  const compPS1 = await prisma.competencia.upsert({
    where: { codigo: 'PS_CSI' },
    update: {},
    create: { codigo: 'PS_CSI', nombre: 'Construye su identidad', descripcion: 'Toma conciencia de las características que lo hacen único, cuando se reconoce a sí mismo a partir de sus características personales.', areaId: areaPS.id }
  });

  const capsPS1 = [
    { codigo: 'PS_VSM', nombre: 'Se valora a sí mismo' },
    { codigo: 'PS_ARE', nombre: 'Autorregula sus emociones' },
    { codigo: 'PS_RAE', nombre: 'Reflexiona y argumenta éticamente' },
    { codigo: 'PS_VSI', nombre: 'Vive su sexualidad de manera integral y responsable de acuerdo a su etapa de desarrollo' },
  ];

  for (const cap of capsPS1) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compPS1.id }
    });
  }

  const estPS1_III = await prisma.estandar.upsert({
    where: { id: 'est_ps1_iii' },
    update: {},
    create: { id: 'est_ps1_iii', ciclo: 'III', descripcion: 'Construye su identidad al tomar conciencia de los aspectos que lo hacen único, cuando se reconoce a sí mismo a partir de sus características físicas, habilidades y gustos.', competenciaId: compPS1.id }
  });

  const estPS1_IV = await prisma.estandar.upsert({
    where: { id: 'est_ps1_iv' },
    update: {},
    create: { id: 'est_ps1_iv', ciclo: 'IV', descripcion: 'Construye su identidad al tomar conciencia de los aspectos que lo hacen único, cuando se reconoce a sí mismo a partir de sus características físicas, cualidades, habilidades, intereses y logros.', competenciaId: compPS1.id }
  });

  const estPS1_V = await prisma.estandar.upsert({
    where: { id: 'est_ps1_v' },
    update: {},
    create: { id: 'est_ps1_v', ciclo: 'V', descripcion: 'Construye su identidad al tomar conciencia de los aspectos que lo hacen único, cuando se reconoce a sí mismo a partir de sus características personales, sus capacidades y limitaciones.', competenciaId: compPS1.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_ps1_1' }, update: {}, create: { id: 'des_ps1_1', grado: '1', descripcion: 'Expresa de diversas maneras algunas de sus características físicas, cualidades, gustos y preferencias, y las diferencia de las de los demás.', estandarId: estPS1_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps1_2' }, update: {}, create: { id: 'des_ps1_2', grado: '2', descripcion: 'Expresa sus características físicas, habilidades y gustos, y explica las razones de aquello que le agrada de sí mismo.', estandarId: estPS1_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps1_3' }, update: {}, create: { id: 'des_ps1_3', grado: '3', descripcion: 'Describe aquellas características personales, cualidades, habilidades y logros que hacen que se sienta orgulloso de sí mismo.', estandarId: estPS1_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps1_4' }, update: {}, create: { id: 'des_ps1_4', grado: '4', descripcion: 'Describe sus características físicas, cualidades e intereses, y las fortalezas que le permiten lograr sus metas.', estandarId: estPS1_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps1_5' }, update: {}, create: { id: 'des_ps1_5', grado: '5', descripcion: 'Explica sus características personales (cualidades, gustos, fortalezas y limitaciones), las cuales le permiten definir y fortalecer su identidad.', estandarId: estPS1_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps1_6' }, update: {}, create: { id: 'des_ps1_6', grado: '6', descripcion: 'Explica las características personales que tiene por ser parte de una familia, así como la contribución de esta a su formación personal.', estandarId: estPS1_V.id } }),
  ]);

  // Competencia 2: Convive y participa democráticamente
  const compPS2 = await prisma.competencia.upsert({
    where: { codigo: 'PS_CPD' },
    update: {},
    create: { codigo: 'PS_CPD', nombre: 'Convive y participa democráticamente en la búsqueda del bien común', descripcion: 'Se relaciona con los demás de manera justa y equitativa, reconociendo que todos tienen los mismos derechos.', areaId: areaPS.id }
  });

  const capsPS2 = [
    { codigo: 'PS_ITP', nombre: 'Interactúa con todas las personas' },
    { codigo: 'PS_CNAL', nombre: 'Construye normas y asume acuerdos y leyes' },
    { codigo: 'PS_MCC', nombre: 'Maneja conflictos de manera constructiva' },
    { codigo: 'PS_DAP', nombre: 'Delibera sobre asuntos públicos' },
    { codigo: 'PS_PAB', nombre: 'Participa en acciones que promueven el bienestar común' },
  ];

  for (const cap of capsPS2) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compPS2.id }
    });
  }

  const estPS2_III = await prisma.estandar.upsert({
    where: { id: 'est_ps2_iii' },
    update: {},
    create: { id: 'est_ps2_iii', ciclo: 'III', descripcion: 'Convive y participa democráticamente cuando se relaciona con los demás de manera justa y equitativa.', competenciaId: compPS2.id }
  });

  const estPS2_IV = await prisma.estandar.upsert({
    where: { id: 'est_ps2_iv' },
    update: {},
    create: { id: 'est_ps2_iv', ciclo: 'IV', descripcion: 'Convive y participa democráticamente cuando se relaciona con los demás de manera justa y equitativa, reconociendo que todos tienen los mismos derechos.', competenciaId: compPS2.id }
  });

  const estPS2_V = await prisma.estandar.upsert({
    where: { id: 'est_ps2_v' },
    update: {},
    create: { id: 'est_ps2_v', ciclo: 'V', descripcion: 'Convive y participa democráticamente cuando se relaciona con los demás de manera justa y equitativa, reconoce que todos tienen los mismos derechos y cumple sus deberes.', competenciaId: compPS2.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_ps2_1' }, update: {}, create: { id: 'des_ps2_1', grado: '1', descripcion: 'Se relaciona con los demás de manera respetuosa. Participa en actividades colectivas.', estandarId: estPS2_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps2_2' }, update: {}, create: { id: 'des_ps2_2', grado: '2', descripcion: 'Reconoce que todos tienen los mismos derechos. Construye normas de convivencia.', estandarId: estPS2_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps2_3' }, update: {}, create: { id: 'des_ps2_3', grado: '3', descripcion: 'Se relaciona con los demás de manera justa y equitativa. Maneja conflictos de manera pacífica.', estandarId: estPS2_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps2_4' }, update: {}, create: { id: 'des_ps2_4', grado: '4', descripcion: 'Participa en la construcción de normas y acuerdos. Delibera sobre asuntos públicos.', estandarId: estPS2_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps2_5' }, update: {}, create: { id: 'des_ps2_5', grado: '5', descripcion: 'Convive respetando los derechos de todos. Participa en acciones que promueven el bien común.', estandarId: estPS2_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps2_6' }, update: {}, create: { id: 'des_ps2_6', grado: '6', descripcion: 'Cumple sus deberes y respeta los derechos de los demás. Propone soluciones a problemas colectivos.', estandarId: estPS2_V.id } }),
  ]);

  // Competencia 3: Construye interpretaciones históricas
  const compPS3 = await prisma.competencia.upsert({
    where: { codigo: 'PS_CIH' },
    update: {},
    create: { codigo: 'PS_CIH', nombre: 'Construye interpretaciones históricas', descripcion: 'Sustenta una posición crítica sobre hechos históricos, a partir de la interpretación de fuentes.', areaId: areaPS.id }
  });

  const capsPS3 = [
    { codigo: 'PS_ICF', nombre: 'Interpreta críticamente fuentes diversas' },
    { codigo: 'PS_CTH', nombre: 'Comprende el tiempo histórico' },
    { codigo: 'PS_EEPH', nombre: 'Elabora explicaciones sobre procesos históricos' },
  ];

  for (const cap of capsPS3) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compPS3.id }
    });
  }

  const estPS3_III = await prisma.estandar.upsert({
    where: { id: 'est_ps3_iii' },
    update: {},
    create: { id: 'est_ps3_iii', ciclo: 'III', descripcion: 'Construye interpretaciones históricas cuando identifica elementos de su historia personal y familiar.', competenciaId: compPS3.id }
  });

  const estPS3_IV = await prisma.estandar.upsert({
    where: { id: 'est_ps3_iv' },
    update: {},
    create: { id: 'est_ps3_iv', ciclo: 'IV', descripcion: 'Construye interpretaciones históricas cuando identifica elementos de su historia personal, familiar y local.', competenciaId: compPS3.id }
  });

  const estPS3_V = await prisma.estandar.upsert({
    where: { id: 'est_ps3_v' },
    update: {},
    create: { id: 'est_ps3_v', ciclo: 'V', descripcion: 'Construye interpretaciones históricas cuando identifica elementos de su historia personal, familiar, local y regional.', competenciaId: compPS3.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_ps3_1' }, update: {}, create: { id: 'des_ps3_1', grado: '1', descripcion: 'Identifica elementos de su historia personal. Usa nociones temporales básicas.', estandarId: estPS3_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps3_2' }, update: {}, create: { id: 'des_ps3_2', grado: '2', descripcion: 'Identifica elementos de su historia familiar. Ordena hechos en secuencia temporal.', estandarId: estPS3_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps3_3' }, update: {}, create: { id: 'des_ps3_3', grado: '3', descripcion: 'Interpreta fuentes sobre su historia personal y familiar. Usa nociones temporales.', estandarId: estPS3_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps3_4' }, update: {}, create: { id: 'des_ps3_4', grado: '4', descripcion: 'Interpreta fuentes sobre su historia local. Explica cambios y permanencias.', estandarId: estPS3_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps3_5' }, update: {}, create: { id: 'des_ps3_5', grado: '5', descripcion: 'Interpreta fuentes diversas sobre procesos históricos. Usa nociones temporales complejas.', estandarId: estPS3_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps3_6' }, update: {}, create: { id: 'des_ps3_6', grado: '6', descripcion: 'Elabora explicaciones sobre procesos históricos. Sustenta su posición crítica.', estandarId: estPS3_V.id } }),
  ]);

  // Competencia 4: Actúa responsablemente en el ambiente
  const compPS4 = await prisma.competencia.upsert({
    where: { codigo: 'PS_ARA' },
    update: {},
    create: { codigo: 'PS_ARA', nombre: 'Actúa responsablemente en el ambiente', descripcion: 'Actúa responsablemente en el ambiente a partir de identificar y comprender las interacciones entre los elementos naturales y sociales.', areaId: areaPS.id }
  });

  const capsPS4 = [
    { codigo: 'PS_CPE', nombre: 'Comprende las relaciones entre los elementos naturales y sociales' },
    { codigo: 'PS_MIP', nombre: 'Maneja información sobre los espacios geográficos y el ambiente' },
    { codigo: 'PS_ARE2', nombre: 'Aprecia y reflexiona sobre la diversidad natural y cultural' },
  ];

  for (const cap of capsPS4) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compPS4.id }
    });
  }

  const estPS4_III = await prisma.estandar.upsert({
    where: { id: 'est_ps4_iii' },
    update: {},
    create: { id: 'est_ps4_iii', ciclo: 'III', descripcion: 'Actúa responsablemente en el ambiente cuando identifica los elementos naturales y sociales de su entorno.', competenciaId: compPS4.id }
  });

  const estPS4_IV = await prisma.estandar.upsert({
    where: { id: 'est_ps4_iv' },
    update: {},
    create: { id: 'est_ps4_iv', ciclo: 'IV', descripcion: 'Actúa responsablemente en el ambiente cuando comprende las relaciones entre los elementos naturales y sociales de su entorno.', competenciaId: compPS4.id }
  });

  const estPS4_V = await prisma.estandar.upsert({
    where: { id: 'est_ps4_v' },
    update: {},
    create: { id: 'est_ps4_v', ciclo: 'V', descripcion: 'Actúa responsablemente en el ambiente cuando comprende las interacciones entre los elementos naturales y sociales, y desarrolla acciones de conservación.', competenciaId: compPS4.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_ps4_1' }, update: {}, create: { id: 'des_ps4_1', grado: '1', descripcion: 'Identifica los elementos naturales y sociales de su entorno inmediato.', estandarId: estPS4_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps4_2' }, update: {}, create: { id: 'des_ps4_2', grado: '2', descripcion: 'Describe las características de los elementos naturales y sociales de su entorno.', estandarId: estPS4_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps4_3' }, update: {}, create: { id: 'des_ps4_3', grado: '3', descripcion: 'Comprende las relaciones entre los elementos naturales y sociales de su entorno.', estandarId: estPS4_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps4_4' }, update: {}, create: { id: 'des_ps4_4', grado: '4', descripcion: 'Maneja información sobre los espacios geográficos y el ambiente.', estandarId: estPS4_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps4_5' }, update: {}, create: { id: 'des_ps4_5', grado: '5', descripcion: 'Comprende las interacciones entre los elementos naturales y sociales. Desarrolla acciones de conservación.', estandarId: estPS4_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps4_6' }, update: {}, create: { id: 'des_ps4_6', grado: '6', descripcion: 'Aprecia y reflexiona sobre la diversidad natural y cultural de su localidad y región.', estandarId: estPS4_V.id } }),
  ]);

  // Competencia 5: Actúa responsablemente respecto a los recursos económicos
  const compPS5 = await prisma.competencia.upsert({
    where: { codigo: 'PS_ARE5' },
    update: {},
    create: { codigo: 'PS_ARE5', nombre: 'Actúa responsablemente respecto a los recursos económicos', descripcion: 'Actúa responsablemente respecto a los recursos económicos a partir de identificar y comprender las actividades económicas de su entorno.', areaId: areaPS.id }
  });

  const capsPS5 = [
    { codigo: 'PS_CAE', nombre: 'Comprende las actividades económicas de su entorno' },
    { codigo: 'PS_GRE', nombre: 'Gestiona los recursos de manera responsable' },
    { codigo: 'PS_PRE', nombre: 'Participa responsablemente en actividades económicas' },
  ];

  for (const cap of capsPS5) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compPS5.id }
    });
  }

  const estPS5_III = await prisma.estandar.upsert({
    where: { id: 'est_ps5_iii' },
    update: {},
    create: { id: 'est_ps5_iii', ciclo: 'III', descripcion: 'Actúa responsablemente respecto a los recursos económicos cuando identifica las actividades económicas de su entorno inmediato.', competenciaId: compPS5.id }
  });

  const estPS5_IV = await prisma.estandar.upsert({
    where: { id: 'est_ps5_iv' },
    update: {},
    create: { id: 'est_ps5_iv', ciclo: 'IV', descripcion: 'Actúa responsablemente respecto a los recursos económicos cuando comprende las actividades económicas de su entorno local.', competenciaId: compPS5.id }
  });

  const estPS5_V = await prisma.estandar.upsert({
    where: { id: 'est_ps5_v' },
    update: {},
    create: { id: 'est_ps5_v', ciclo: 'V', descripcion: 'Actúa responsablemente respecto a los recursos económicos cuando comprende las actividades económicas y el funcionamiento del sistema económico.', competenciaId: compPS5.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_ps5_1' }, update: {}, create: { id: 'des_ps5_1', grado: '1', descripcion: 'Identifica las actividades económicas de su entorno inmediato. Reconoce el dinero.', estandarId: estPS5_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps5_2' }, update: {}, create: { id: 'des_ps5_2', grado: '2', descripcion: 'Identifica las actividades económicas de su familia y comunidad. Distingue entre necesidades y deseos.', estandarId: estPS5_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps5_3' }, update: {}, create: { id: 'des_ps5_3', grado: '3', descripcion: 'Comprende las actividades económicas de su entorno local. Reconoce la importancia del ahorro.', estandarId: estPS5_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps5_4' }, update: {}, create: { id: 'des_ps5_4', grado: '4', descripcion: 'Gestiona los recursos de manera responsable. Participa en actividades económicas sencillas.', estandarId: estPS5_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps5_5' }, update: {}, create: { id: 'des_ps5_5', grado: '5', descripcion: 'Comprende el funcionamiento del sistema económico. Toma decisiones económicas responsables.', estandarId: estPS5_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ps5_6' }, update: {}, create: { id: 'des_ps5_6', grado: '6', descripcion: 'Participa responsablemente en actividades económicas. Reflexiona sobre el consumo responsable.', estandarId: estPS5_V.id } }),
  ]);

  console.log('✅ Personal Social: 5 competencias creadas');

  // =====================================================
  // CIENCIA Y TECNOLOGÍA - 3 COMPETENCIAS
  // =====================================================
  const areaCT = areas.find(a => a.codigo === 'CT')!;

  // Competencia 1: Indaga mediante métodos científicos
  const compCT1 = await prisma.competencia.upsert({
    where: { codigo: 'CT_IND' },
    update: {},
    create: { codigo: 'CT_IND', nombre: 'Indaga mediante métodos científicos para construir sus conocimientos', descripcion: 'Indaga sobre situaciones del entorno natural y construye conocimientos basándose en la ciencia.', areaId: areaCT.id }
  });

  const capsCT1 = [
    { codigo: 'CT_PIN', nombre: 'Problematiza situaciones para hacer indagación' },
    { codigo: 'CT_DEI', nombre: 'Diseña estrategias para hacer indagación' },
    { codigo: 'CT_GDI', nombre: 'Genera y registra datos e información' },
    { codigo: 'CT_ADI', nombre: 'Analiza datos e información' },
    { codigo: 'CT_ECI', nombre: 'Evalúa y comunica el proceso y resultados de su indagación' },
  ];

  for (const cap of capsCT1) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compCT1.id }
    });
  }

  const estCT1_III = await prisma.estandar.upsert({
    where: { id: 'est_ct1_iii' },
    update: {},
    create: { id: 'est_ct1_iii', ciclo: 'III', descripcion: 'Indaga sobre situaciones del entorno natural y construye conocimientos basándose en la ciencia, con orientación del docente.', competenciaId: compCT1.id }
  });

  const estCT1_IV = await prisma.estandar.upsert({
    where: { id: 'est_ct1_iv' },
    update: {},
    create: { id: 'est_ct1_iv', ciclo: 'IV', descripcion: 'Indaga sobre situaciones del entorno natural y construye conocimientos basándose en la ciencia, con algunas orientaciones del docente.', competenciaId: compCT1.id }
  });

  const estCT1_V = await prisma.estandar.upsert({
    where: { id: 'est_ct1_v' },
    update: {},
    create: { id: 'est_ct1_v', ciclo: 'V', descripcion: 'Indaga sobre situaciones del entorno natural y construye conocimientos basándose en la ciencia, de manera autónoma.', competenciaId: compCT1.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_ct1_1' }, update: {}, create: { id: 'des_ct1_1', grado: '1', descripcion: 'Formula preguntas sobre situaciones del entorno natural. Explora y observa con orientación.', estandarId: estCT1_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ct1_2' }, update: {}, create: { id: 'des_ct1_2', grado: '2', descripcion: 'Problematiza situaciones para hacer indagación. Registra datos de observaciones.', estandarId: estCT1_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ct1_3' }, update: {}, create: { id: 'des_ct1_3', grado: '3', descripcion: 'Diseña estrategias para hacer indagación. Genera y registra datos e información.', estandarId: estCT1_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ct1_4' }, update: {}, create: { id: 'des_ct1_4', grado: '4', descripcion: 'Analiza datos e información. Sustenta conclusiones basándose en evidencias.', estandarId: estCT1_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ct1_5' }, update: {}, create: { id: 'des_ct1_5', grado: '5', descripcion: 'Indaga de manera autónoma sobre situaciones del entorno natural. Evalúa el proceso y resultados.', estandarId: estCT1_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ct1_6' }, update: {}, create: { id: 'des_ct1_6', grado: '6', descripcion: 'Comunica el proceso y resultados de su indagación. Argumenta basándose en evidencias científicas.', estandarId: estCT1_V.id } }),
  ]);

  // Competencia 2: Explica el mundo físico
  const compCT2 = await prisma.competencia.upsert({
    where: { codigo: 'CT_EMF' },
    update: {},
    create: { codigo: 'CT_EMF', nombre: 'Explica el mundo físico basándose en conocimientos sobre los seres vivos, materia y energía, biodiversidad, Tierra y universo', descripcion: 'Explica fenómenos naturales basándose en conocimientos científicos.', areaId: areaCT.id }
  });

  const capsCT2 = [
    { codigo: 'CT_CUS', nombre: 'Comprende y usa conocimientos sobre los seres vivos, materia y energía, biodiversidad, Tierra y universo' },
    { codigo: 'CT_EIC', nombre: 'Evalúa las implicancias del saber y del quehacer científico y tecnológico' },
  ];

  for (const cap of capsCT2) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compCT2.id }
    });
  }

  const estCT2_III = await prisma.estandar.upsert({
    where: { id: 'est_ct2_iii' },
    update: {},
    create: { id: 'est_ct2_iii', ciclo: 'III', descripcion: 'Explica fenómenos naturales del entorno basándose en conocimientos científicos básicos.', competenciaId: compCT2.id }
  });

  const estCT2_IV = await prisma.estandar.upsert({
    where: { id: 'est_ct2_iv' },
    update: {},
    create: { id: 'est_ct2_iv', ciclo: 'IV', descripcion: 'Explica fenómenos naturales basándose en conocimientos sobre los seres vivos, materia y energía.', competenciaId: compCT2.id }
  });

  const estCT2_V = await prisma.estandar.upsert({
    where: { id: 'est_ct2_v' },
    update: {},
    create: { id: 'est_ct2_v', ciclo: 'V', descripcion: 'Explica fenómenos naturales basándose en conocimientos sobre los seres vivos, materia y energía, biodiversidad, Tierra y universo.', competenciaId: compCT2.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_ct2_1' }, update: {}, create: { id: 'des_ct2_1', grado: '1', descripcion: 'Identifica características de los seres vivos y la materia. Describe fenómenos naturales.', estandarId: estCT2_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ct2_2' }, update: {}, create: { id: 'des_ct2_2', grado: '2', descripcion: 'Comprende y usa conocimientos básicos sobre los seres vivos y la materia.', estandarId: estCT2_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ct2_3' }, update: {}, create: { id: 'des_ct2_3', grado: '3', descripcion: 'Explica fenómenos naturales usando conocimientos sobre los seres vivos, materia y energía.', estandarId: estCT2_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ct2_4' }, update: {}, create: { id: 'des_ct2_4', grado: '4', descripcion: 'Evalúa las implicancias del saber científico en la vida cotidiana.', estandarId: estCT2_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ct2_5' }, update: {}, create: { id: 'des_ct2_5', grado: '5', descripcion: 'Explica fenómenos naturales complejos usando conocimientos sobre biodiversidad, Tierra y universo.', estandarId: estCT2_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ct2_6' }, update: {}, create: { id: 'des_ct2_6', grado: '6', descripcion: 'Evalúa las implicancias del quehacer científico y tecnológico en la sociedad.', estandarId: estCT2_V.id } }),
  ]);

  // Competencia 3: Diseña y construye soluciones tecnológicas
  const compCT3 = await prisma.competencia.upsert({
    where: { codigo: 'CT_DST' },
    update: {},
    create: { codigo: 'CT_DST', nombre: 'Diseña y construye soluciones tecnológicas para resolver problemas de su entorno', descripcion: 'Diseña y construye prototipos tecnológicos para resolver problemas de su entorno.', areaId: areaCT.id }
  });

  const capsCT3 = [
    { codigo: 'CT_DAS', nombre: 'Determina alternativa de solución tecnológica' },
    { codigo: 'CT_DAT', nombre: 'Diseña la alternativa de solución tecnológica' },
    { codigo: 'CT_IVA', nombre: 'Implementa y valida la alternativa de solución tecnológica' },
    { codigo: 'CT_ECT', nombre: 'Evalúa y comunica el funcionamiento de la alternativa de solución tecnológica' },
  ];

  for (const cap of capsCT3) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compCT3.id }
    });
  }

  const estCT3_III = await prisma.estandar.upsert({
    where: { id: 'est_ct3_iii' },
    update: {},
    create: { id: 'est_ct3_iii', ciclo: 'III', descripcion: 'Diseña y construye soluciones tecnológicas sencillas para resolver problemas de su entorno, con orientación.', competenciaId: compCT3.id }
  });

  const estCT3_IV = await prisma.estandar.upsert({
    where: { id: 'est_ct3_iv' },
    update: {},
    create: { id: 'est_ct3_iv', ciclo: 'IV', descripcion: 'Diseña y construye soluciones tecnológicas para resolver problemas de su entorno, con algunas orientaciones.', competenciaId: compCT3.id }
  });

  const estCT3_V = await prisma.estandar.upsert({
    where: { id: 'est_ct3_v' },
    update: {},
    create: { id: 'est_ct3_v', ciclo: 'V', descripcion: 'Diseña y construye soluciones tecnológicas para resolver problemas de su entorno, de manera autónoma.', competenciaId: compCT3.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_ct3_1' }, update: {}, create: { id: 'des_ct3_1', grado: '1', descripcion: 'Identifica problemas de su entorno que pueden resolverse con tecnología. Explora materiales.', estandarId: estCT3_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ct3_2' }, update: {}, create: { id: 'des_ct3_2', grado: '2', descripcion: 'Determina alternativa de solución tecnológica sencilla. Diseña y construye con orientación.', estandarId: estCT3_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ct3_3' }, update: {}, create: { id: 'des_ct3_3', grado: '3', descripcion: 'Diseña la alternativa de solución tecnológica. Selecciona materiales y herramientas.', estandarId: estCT3_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ct3_4' }, update: {}, create: { id: 'des_ct3_4', grado: '4', descripcion: 'Implementa y valida la alternativa de solución tecnológica. Evalúa su funcionamiento.', estandarId: estCT3_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ct3_5' }, update: {}, create: { id: 'des_ct3_5', grado: '5', descripcion: 'Diseña y construye soluciones tecnológicas de manera autónoma. Aplica criterios de diseño.', estandarId: estCT3_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ct3_6' }, update: {}, create: { id: 'des_ct3_6', grado: '6', descripcion: 'Evalúa y comunica el funcionamiento de la solución tecnológica. Propone mejoras.', estandarId: estCT3_V.id } }),
  ]);

  console.log('✅ Ciencia y Tecnología: 3 competencias creadas');

  // =====================================================
  // ARTE Y CULTURA - 2 COMPETENCIAS
  // =====================================================
  const areaAR = areas.find(a => a.codigo === 'AR')!;

  // Competencia 1: Aprecia de manera crítica manifestaciones artístico-culturales
  const compAR1 = await prisma.competencia.upsert({
    where: { codigo: 'AR_AMC' },
    update: {},
    create: { codigo: 'AR_AMC', nombre: 'Aprecia de manera crítica manifestaciones artístico-culturales', descripcion: 'Aprecia de manera crítica manifestaciones artístico-culturales al observar, describir, analizar e interpretar obras de arte.', areaId: areaAR.id }
  });

  const capsAR1 = [
    { codigo: 'AR_PMA', nombre: 'Percibe manifestaciones artístico-culturales' },
    { codigo: 'AR_CMA', nombre: 'Contextualiza manifestaciones artístico-culturales' },
    { codigo: 'AR_RMA', nombre: 'Reflexiona creativa y críticamente sobre manifestaciones artístico-culturales' },
  ];

  for (const cap of capsAR1) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compAR1.id }
    });
  }

  const estAR1_III = await prisma.estandar.upsert({
    where: { id: 'est_ar1_iii' },
    update: {},
    create: { id: 'est_ar1_iii', ciclo: 'III', descripcion: 'Aprecia de manera crítica manifestaciones artístico-culturales al observar y describir obras de arte.', competenciaId: compAR1.id }
  });

  const estAR1_IV = await prisma.estandar.upsert({
    where: { id: 'est_ar1_iv' },
    update: {},
    create: { id: 'est_ar1_iv', ciclo: 'IV', descripcion: 'Aprecia de manera crítica manifestaciones artístico-culturales al observar, describir y analizar obras de arte.', competenciaId: compAR1.id }
  });

  const estAR1_V = await prisma.estandar.upsert({
    where: { id: 'est_ar1_v' },
    update: {},
    create: { id: 'est_ar1_v', ciclo: 'V', descripcion: 'Aprecia de manera crítica manifestaciones artístico-culturales al observar, describir, analizar e interpretar obras de arte.', competenciaId: compAR1.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_ar1_1' }, update: {}, create: { id: 'des_ar1_1', grado: '1', descripcion: 'Observa y describe obras de arte. Identifica elementos visuales, sonoros y corporales.', estandarId: estAR1_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ar1_2' }, update: {}, create: { id: 'des_ar1_2', grado: '2', descripcion: 'Percibe manifestaciones artístico-culturales. Describe los elementos que observa.', estandarId: estAR1_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ar1_3' }, update: {}, create: { id: 'des_ar1_3', grado: '3', descripcion: 'Analiza obras de arte. Contextualiza manifestaciones artístico-culturales de su entorno.', estandarId: estAR1_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ar1_4' }, update: {}, create: { id: 'des_ar1_4', grado: '4', descripcion: 'Reflexiona sobre manifestaciones artístico-culturales. Opina sobre las obras que observa.', estandarId: estAR1_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ar1_5' }, update: {}, create: { id: 'des_ar1_5', grado: '5', descripcion: 'Interpreta obras de arte. Aprecia manifestaciones artístico-culturales de manera crítica.', estandarId: estAR1_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ar1_6' }, update: {}, create: { id: 'des_ar1_6', grado: '6', descripcion: 'Reflexiona creativa y críticamente sobre manifestaciones artístico-culturales. Argumenta sus opiniones.', estandarId: estAR1_V.id } }),
  ]);

  // Competencia 2: Crea proyectos desde los lenguajes artísticos
  const compAR2 = await prisma.competencia.upsert({
    where: { codigo: 'AR_CPL' },
    update: {},
    create: { codigo: 'AR_CPL', nombre: 'Crea proyectos desde los lenguajes artísticos', descripcion: 'Crea proyectos artísticos que comunican experiencias, ideas y sentimientos utilizando diversos lenguajes artísticos.', areaId: areaAR.id }
  });

  const capsAR2 = [
    { codigo: 'AR_ELA', nombre: 'Explora y experimenta los lenguajes artísticos' },
    { codigo: 'AR_APC', nombre: 'Aplica procesos de creación' },
    { codigo: 'AR_EPP', nombre: 'Evalúa y comunica sus procesos y proyectos' },
  ];

  for (const cap of capsAR2) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compAR2.id }
    });
  }

  const estAR2_III = await prisma.estandar.upsert({
    where: { id: 'est_ar2_iii' },
    update: {},
    create: { id: 'est_ar2_iii', ciclo: 'III', descripcion: 'Crea proyectos artísticos sencillos que comunican experiencias, ideas y sentimientos utilizando elementos de los lenguajes artísticos.', competenciaId: compAR2.id }
  });

  const estAR2_IV = await prisma.estandar.upsert({
    where: { id: 'est_ar2_iv' },
    update: {},
    create: { id: 'est_ar2_iv', ciclo: 'IV', descripcion: 'Crea proyectos artísticos que comunican experiencias, ideas y sentimientos utilizando diversos lenguajes artísticos.', competenciaId: compAR2.id }
  });

  const estAR2_V = await prisma.estandar.upsert({
    where: { id: 'est_ar2_v' },
    update: {},
    create: { id: 'est_ar2_v', ciclo: 'V', descripcion: 'Crea proyectos artísticos complejos que comunican experiencias, ideas y sentimientos utilizando diversos lenguajes artísticos.', competenciaId: compAR2.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_ar2_1' }, update: {}, create: { id: 'des_ar2_1', grado: '1', descripcion: 'Explora y experimenta con elementos de los lenguajes artísticos. Crea proyectos sencillos.', estandarId: estAR2_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ar2_2' }, update: {}, create: { id: 'des_ar2_2', grado: '2', descripcion: 'Aplica procesos de creación sencillos. Comunica sus ideas a través del arte.', estandarId: estAR2_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ar2_3' }, update: {}, create: { id: 'des_ar2_3', grado: '3', descripcion: 'Explora y experimenta con diversos lenguajes artísticos. Aplica procesos de creación.', estandarId: estAR2_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ar2_4' }, update: {}, create: { id: 'des_ar2_4', grado: '4', descripcion: 'Crea proyectos artísticos que comunican experiencias e ideas. Evalúa su proceso creativo.', estandarId: estAR2_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ar2_5' }, update: {}, create: { id: 'des_ar2_5', grado: '5', descripcion: 'Crea proyectos artísticos complejos. Combina diversos lenguajes artísticos.', estandarId: estAR2_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ar2_6' }, update: {}, create: { id: 'des_ar2_6', grado: '6', descripcion: 'Evalúa y comunica sus procesos y proyectos. Reflexiona sobre su creación artística.', estandarId: estAR2_V.id } }),
  ]);

  console.log('✅ Arte y Cultura: 2 competencias creadas');

  // =====================================================
  // EDUCACIÓN RELIGIOSA - 2 COMPETENCIAS
  // =====================================================
  const areaER = areas.find(a => a.codigo === 'ER')!;

  // Competencia 1: Construye su identidad como persona humana, amada por Dios
  const compER1 = await prisma.competencia.upsert({
    where: { codigo: 'ER_CIP' },
    update: {},
    create: { codigo: 'ER_CIP', nombre: 'Construye su identidad como persona humana, amada por Dios, digna, libre y trascendente', descripcion: 'Construye su identidad como persona humana, amada por Dios, digna, libre y trascendente, comprendiendo la doctrina de su propia confesión religiosa.', areaId: areaER.id }
  });

  const capsER1 = [
    { codigo: 'ER_CDI', nombre: 'Conoce a Dios y asume su identidad religiosa y espiritual como persona digna, libre y trascendente' },
    { codigo: 'ER_CVM', nombre: 'Cultiva y valora las manifestaciones religiosas de su entorno argumentando su fe de manera comprensible y respetuosa' },
  ];

  for (const cap of capsER1) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compER1.id }
    });
  }

  const estER1_III = await prisma.estandar.upsert({
    where: { id: 'est_er1_iii' },
    update: {},
    create: { id: 'est_er1_iii', ciclo: 'III', descripcion: 'Construye su identidad como persona humana, amada por Dios, digna, libre y trascendente, reconociendo que es creado por Dios.', competenciaId: compER1.id }
  });

  const estER1_IV = await prisma.estandar.upsert({
    where: { id: 'est_er1_iv' },
    update: {},
    create: { id: 'est_er1_iv', ciclo: 'IV', descripcion: 'Construye su identidad como persona humana, amada por Dios, digna, libre y trascendente, comprendiendo el mensaje de Jesús.', competenciaId: compER1.id }
  });

  const estER1_V = await prisma.estandar.upsert({
    where: { id: 'est_er1_v' },
    update: {},
    create: { id: 'est_er1_v', ciclo: 'V', descripcion: 'Construye su identidad como persona humana, amada por Dios, digna, libre y trascendente, comprendiendo la doctrina de su propia confesión religiosa.', competenciaId: compER1.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_er1_1' }, update: {}, create: { id: 'des_er1_1', grado: '1', descripcion: 'Reconoce que es creado por Dios y amado por Él. Identifica las manifestaciones de amor de Dios.', estandarId: estER1_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_er1_2' }, update: {}, create: { id: 'des_er1_2', grado: '2', descripcion: 'Descubre que es amado por Dios. Valora las manifestaciones religiosas de su entorno.', estandarId: estER1_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_er1_3' }, update: {}, create: { id: 'des_er1_3', grado: '3', descripcion: 'Comprende el mensaje de Jesús. Conoce a Dios a través de la Biblia.', estandarId: estER1_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_er1_4' }, update: {}, create: { id: 'des_er1_4', grado: '4', descripcion: 'Construye su identidad como persona amada por Dios. Asume su identidad religiosa.', estandarId: estER1_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_er1_5' }, update: {}, create: { id: 'des_er1_5', grado: '5', descripcion: 'Comprende la doctrina de su propia confesión religiosa. Cultiva y valora las manifestaciones religiosas.', estandarId: estER1_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_er1_6' }, update: {}, create: { id: 'des_er1_6', grado: '6', descripcion: 'Argumenta su fe de manera comprensible y respetuosa. Asume su identidad como persona digna, libre y trascendente.', estandarId: estER1_V.id } }),
  ]);

  // Competencia 2: Asume la experiencia del encuentro personal y comunitario con Dios
  const compER2 = await prisma.competencia.upsert({
    where: { codigo: 'ER_AEE' },
    update: {},
    create: { codigo: 'ER_AEE', nombre: 'Asume la experiencia del encuentro personal y comunitario con Dios en su proyecto de vida en coherencia con su creencia religiosa', descripcion: 'Asume la experiencia del encuentro personal y comunitario con Dios en su proyecto de vida en coherencia con su creencia religiosa.', areaId: areaER.id }
  });

  const capsER2 = [
    { codigo: 'ER_TEE', nombre: 'Transforma su entorno desde el encuentro personal y comunitario con Dios y desde la fe que profesa' },
    { codigo: 'ER_DSL', nombre: 'Discierne los signos de los tiempos a la luz del Evangelio' },
  ];

  for (const cap of capsER2) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compER2.id }
    });
  }

  const estER2_III = await prisma.estandar.upsert({
    where: { id: 'est_er2_iii' },
    update: {},
    create: { id: 'est_er2_iii', ciclo: 'III', descripcion: 'Asume la experiencia del encuentro con Dios, participando en actividades religiosas de su entorno.', competenciaId: compER2.id }
  });

  const estER2_IV = await prisma.estandar.upsert({
    where: { id: 'est_er2_iv' },
    update: {},
    create: { id: 'est_er2_iv', ciclo: 'IV', descripcion: 'Asume la experiencia del encuentro personal y comunitario con Dios, viviendo en coherencia con su fe.', competenciaId: compER2.id }
  });

  const estER2_V = await prisma.estandar.upsert({
    where: { id: 'est_er2_v' },
    update: {},
    create: { id: 'est_er2_v', ciclo: 'V', descripcion: 'Asume la experiencia del encuentro personal y comunitario con Dios en su proyecto de vida en coherencia con su creencia religiosa.', competenciaId: compER2.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_er2_1' }, update: {}, create: { id: 'des_er2_1', grado: '1', descripcion: 'Participa en actividades religiosas de su entorno. Experimenta el amor de Dios.', estandarId: estER2_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_er2_2' }, update: {}, create: { id: 'des_er2_2', grado: '2', descripcion: 'Vive la experiencia del encuentro con Dios. Participa en celebraciones religiosas.', estandarId: estER2_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_er2_3' }, update: {}, create: { id: 'des_er2_3', grado: '3', descripcion: 'Vive en coherencia con su fe. Transforma su entorno desde el encuentro con Dios.', estandarId: estER2_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_er2_4' }, update: {}, create: { id: 'des_er2_4', grado: '4', descripcion: 'Discierne los signos de los tiempos a la luz del Evangelio. Vive en comunidad.', estandarId: estER2_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_er2_5' }, update: {}, create: { id: 'des_er2_5', grado: '5', descripcion: 'Asume la experiencia del encuentro con Dios en su proyecto de vida. Integra fe y vida.', estandarId: estER2_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_er2_6' }, update: {}, create: { id: 'des_er2_6', grado: '6', descripcion: 'Transforma su entorno desde la fe que profesa. Da testimonio de su fe en la comunidad.', estandarId: estER2_V.id } }),
  ]);

  console.log('✅ Educación Religiosa: 2 competencias creadas');

  // =====================================================
  // COMPETENCIAS TRANSVERSALES - 2 COMPETENCIAS
  // =====================================================
  const areaCTRV = areas.find(a => a.codigo === 'CTRV')!;

  // Competencia 1: Se desenvuelve en los entornos virtuales generados por las TIC
  const compCTRV1 = await prisma.competencia.upsert({
    where: { codigo: 'CTRV_EVI' },
    update: {},
    create: { codigo: 'CTRV_EVI', nombre: 'Se desenvuelve en los entornos virtuales generados por las TIC', descripcion: 'Se desenvuelve en los entornos virtuales generados por las TIC, interactuando con diversos dispositivos y sistemas.', areaId: areaCTRV.id }
  });

  const capsCTRV1 = [
    { codigo: 'CTRV_PTV', nombre: 'Personaliza entornos virtuales' },
    { codigo: 'CTRV_GIV', nombre: 'Gestiona información del entorno virtual' },
    { codigo: 'CTRV_IGV', nombre: 'Interactúa en entornos virtuales' },
    { codigo: 'CTRV_CEV', nombre: 'Crea objetos virtuales en diferentes formatos' },
  ];

  for (const cap of capsCTRV1) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compCTRV1.id }
    });
  }

  const estCTRV1_III = await prisma.estandar.upsert({
    where: { id: 'est_ctrv1_iii' },
    update: {},
    create: { id: 'est_ctrv1_iii', ciclo: 'III', descripcion: 'Se desenvuelve en los entornos virtuales generados por las TIC, interactuando con diversos dispositivos de manera básica.', competenciaId: compCTRV1.id }
  });

  const estCTRV1_IV = await prisma.estandar.upsert({
    where: { id: 'est_ctrv1_iv' },
    update: {},
    create: { id: 'est_ctrv1_iv', ciclo: 'IV', descripcion: 'Se desenvuelve en los entornos virtuales generados por las TIC, gestionando información y creando objetos virtuales.', competenciaId: compCTRV1.id }
  });

  const estCTRV1_V = await prisma.estandar.upsert({
    where: { id: 'est_ctrv1_v' },
    update: {},
    create: { id: 'est_ctrv1_v', ciclo: 'V', descripcion: 'Se desenvuelve en los entornos virtuales generados por las TIC, personalizando entornos y creando objetos virtuales en diferentes formatos.', competenciaId: compCTRV1.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_ctrv1_1' }, update: {}, create: { id: 'des_ctrv1_1', grado: '1', descripcion: 'Interactúa con dispositivos tecnológicos básicos. Reconoce entornos virtuales.', estandarId: estCTRV1_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ctrv1_2' }, update: {}, create: { id: 'des_ctrv1_2', grado: '2', descripcion: 'Explora entornos virtuales. Usa herramientas digitales básicas.', estandarId: estCTRV1_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ctrv1_3' }, update: {}, create: { id: 'des_ctrv1_3', grado: '3', descripcion: 'Gestiona información en entornos virtuales. Interactúa con otros en entornos virtuales.', estandarId: estCTRV1_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ctrv1_4' }, update: {}, create: { id: 'des_ctrv1_4', grado: '4', descripcion: 'Crea objetos virtuales sencillos. Organiza información en entornos virtuales.', estandarId: estCTRV1_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ctrv1_5' }, update: {}, create: { id: 'des_ctrv1_5', grado: '5', descripcion: 'Personaliza entornos virtuales. Crea objetos virtuales en diferentes formatos.', estandarId: estCTRV1_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ctrv1_6' }, update: {}, create: { id: 'des_ctrv1_6', grado: '6', descripcion: 'Se desenvuelve con autonomía en entornos virtuales. Evalúa la información en entornos virtuales.', estandarId: estCTRV1_V.id } }),
  ]);

  // Competencia 2: Gestiona su aprendizaje de manera autónoma
  const compCTRV2 = await prisma.competencia.upsert({
    where: { codigo: 'CTRV_GAA' },
    update: {},
    create: { codigo: 'CTRV_GAA', nombre: 'Gestiona su aprendizaje de manera autónoma', descripcion: 'Gestiona su aprendizaje de manera autónoma, definiendo metas y organizando estrategias para alcanzarlas.', areaId: areaCTRV.id }
  });

  const capsCTRV2 = [
    { codigo: 'CTRV_DMA', nombre: 'Define metas de aprendizaje' },
    { codigo: 'CTRV_OEA', nombre: 'Organiza un conjunto de estrategias y acciones para alcanzar sus metas' },
    { codigo: 'CTRV_MPA', nombre: 'Monitorea y ajusta su desempeño durante el proceso de aprendizaje' },
  ];

  for (const cap of capsCTRV2) {
    await prisma.capacidad.upsert({
      where: { id: `cap_${cap.codigo}` },
      update: {},
      create: { id: `cap_${cap.codigo}`, codigo: cap.codigo, nombre: cap.nombre, descripcion: cap.nombre, competenciaId: compCTRV2.id }
    });
  }

  const estCTRV2_III = await prisma.estandar.upsert({
    where: { id: 'est_ctrv2_iii' },
    update: {},
    create: { id: 'est_ctrv2_iii', ciclo: 'III', descripcion: 'Gestiona su aprendizaje de manera autónoma, identificando sus metas de aprendizaje con orientación.', competenciaId: compCTRV2.id }
  });

  const estCTRV2_IV = await prisma.estandar.upsert({
    where: { id: 'est_ctrv2_iv' },
    update: {},
    create: { id: 'est_ctrv2_iv', ciclo: 'IV', descripcion: 'Gestiona su aprendizaje de manera autónoma, definiendo metas y organizando estrategias.', competenciaId: compCTRV2.id }
  });

  const estCTRV2_V = await prisma.estandar.upsert({
    where: { id: 'est_ctrv2_v' },
    update: {},
    create: { id: 'est_ctrv2_v', ciclo: 'V', descripcion: 'Gestiona su aprendizaje de manera autónoma, definiendo metas, organizando estrategias y monitoreando su progreso.', competenciaId: compCTRV2.id }
  });

  await Promise.all([
    prisma.desempeno.upsert({ where: { id: 'des_ctrv2_1' }, update: {}, create: { id: 'des_ctrv2_1', grado: '1', descripcion: 'Identifica sus metas de aprendizaje. Sigue instrucciones para aprender.', estandarId: estCTRV2_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ctrv2_2' }, update: {}, create: { id: 'des_ctrv2_2', grado: '2', descripcion: 'Define metas sencillas con orientación. Organiza acciones para aprender.', estandarId: estCTRV2_III.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ctrv2_3' }, update: {}, create: { id: 'des_ctrv2_3', grado: '3', descripcion: 'Define metas de aprendizaje. Organiza estrategias y acciones para alcanzarlas.', estandarId: estCTRV2_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ctrv2_4' }, update: {}, create: { id: 'des_ctrv2_4', grado: '4', descripcion: 'Monitorea su desempeño durante el proceso de aprendizaje. Ajusta sus estrategias.', estandarId: estCTRV2_IV.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ctrv2_5' }, update: {}, create: { id: 'des_ctrv2_5', grado: '5', descripcion: 'Gestiona su aprendizaje de manera autónoma. Evalúa su progreso y ajusta sus metas.', estandarId: estCTRV2_V.id } }),
    prisma.desempeno.upsert({ where: { id: 'des_ctrv2_6' }, update: {}, create: { id: 'des_ctrv2_6', grado: '6', descripcion: 'Define metas y estrategias de manera autónoma. Reflexiona sobre su proceso de aprendizaje.', estandarId: estCTRV2_V.id } }),
  ]);

  console.log('✅ Competencias Transversales: 2 competencias creadas');

  // =====================================================
  // ENFOQUES TRANSVERSALES (Según DCN - Diseño Curricular Nacional)
  // =====================================================
  
  // 1. ENFOQUE AMBIENTAL
  const enfAmb = await prisma.enfoqueTransversal.upsert({
    where: { id: 'enf_amb' },
    update: { descripcion: 'Contribuye a la formación de una conciencia ambiental orientada a la sostenibilidad' },
    create: { id: 'enf_amb', nombre: 'Enfoque Ambiental', descripcion: 'Contribuye a la formación de una conciencia ambiental orientada a la sostenibilidad' }
  });

  // Valores del Enfoque Ambiental
  const valSol = await prisma.valor.upsert({
    where: { id: 'val_sol' },
    update: {},
    create: { id: 'val_sol', nombre: 'Solidaridad planetaria y equidad intergeneracional', enfoqueId: enfAmb.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_amb_1' },
    update: {},
    create: { id: 'acc_amb_1', descripcion: 'Los estudiantes demuestran respeto por los recursos naturales y el ambiente.', valorId: valSol.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_amb_1b' },
    update: {},
    create: { id: 'acc_amb_1b', descripcion: 'Los estudiantes participan en acciones que contribuyen a la conservación del ambiente.', valorId: valSol.id }
  });

  const valJus = await prisma.valor.upsert({
    where: { id: 'val_jus' },
    update: {},
    create: { id: 'val_jus', nombre: 'Justicia y solidaridad', enfoqueId: enfAmb.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_amb_2' },
    update: {},
    create: { id: 'acc_amb_2', descripcion: 'Los estudiantes reconocen el impacto de sus acciones en el ambiente y asumen responsabilidades.', valorId: valJus.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_amb_2b' },
    update: {},
    create: { id: 'acc_amb_2b', descripcion: 'Los estudiantes practican hábitos de consumo responsable.', valorId: valJus.id }
  });

  const valVida = await prisma.valor.upsert({
    where: { id: 'val_vida' },
    update: {},
    create: { id: 'val_vida', nombre: 'Respeto a toda forma de vida', enfoqueId: enfAmb.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_amb_3' },
    update: {},
    create: { id: 'acc_amb_3', descripcion: 'Los estudiantes valoran la biodiversidad y protegen los ecosistemas.', valorId: valVida.id }
  });

  // 2. ENFOQUE INTERCULTURAL
  const enfInt = await prisma.enfoqueTransversal.upsert({
    where: { id: 'enf_int' },
    update: { descripcion: 'Reconoce y valora la diversidad cultural como riqueza de la sociedad' },
    create: { id: 'enf_int', nombre: 'Enfoque Intercultural', descripcion: 'Reconoce y valora la diversidad cultural como riqueza de la sociedad' }
  });

  const valRes = await prisma.valor.upsert({
    where: { id: 'val_res' },
    update: {},
    create: { id: 'val_res', nombre: 'Respeto a la identidad cultural', enfoqueId: enfInt.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_int_1' },
    update: {},
    create: { id: 'acc_int_1', descripcion: 'Los estudiantes reconocen el valor de las diversas identidades culturales y las tradiciones de su comunidad.', valorId: valRes.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_int_1b' },
    update: {},
    create: { id: 'acc_int_1b', descripcion: 'Los estudiantes valoran las lenguas originarias y la diversidad lingüística del país.', valorId: valRes.id }
  });

  const valDialogo = await prisma.valor.upsert({
    where: { id: 'val_dialogo' },
    update: {},
    create: { id: 'val_dialogo', nombre: 'Diálogo intercultural', enfoqueId: enfInt.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_int_2' },
    update: {},
    create: { id: 'acc_int_2', descripcion: 'Los estudiantes participan en actividades de intercambio cultural respetando las diferencias.', valorId: valDialogo.id }
  });

  // 3. ENFOQUE DE IGUALDAD DE GÉNERO
  const enfIgualdad = await prisma.enfoqueTransversal.upsert({
    where: { id: 'enf_igualdad' },
    update: { descripcion: 'Promueve la igualdad de oportunidades entre hombres y mujeres, eliminando estereotipos de género' },
    create: { id: 'enf_igualdad', nombre: 'Enfoque de Igualdad de Género', descripcion: 'Promueve la igualdad de oportunidades entre hombres y mujeres, eliminando estereotipos de género' }
  });

  const valIgualdad = await prisma.valor.upsert({
    where: { id: 'val_igualdad' },
    update: {},
    create: { id: 'val_igualdad', nombre: 'Igualdad y dignidad', enfoqueId: enfIgualdad.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_igualdad_1' },
    update: {},
    create: { id: 'acc_igualdad_1', descripcion: 'Los estudiantes reconocen la igualdad de derechos entre hombres y mujeres.', valorId: valIgualdad.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_igualdad_1b' },
    update: {},
    create: { id: 'acc_igualdad_1b', descripcion: 'Los estudiantes participan equitativamente en actividades sin distinción de género.', valorId: valIgualdad.id }
  });

  const valJusticiaGen = await prisma.valor.upsert({
    where: { id: 'val_justicia_gen' },
    update: {},
    create: { id: 'val_justicia_gen', nombre: 'Justicia', enfoqueId: enfIgualdad.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_igualdad_2' },
    update: {},
    create: { id: 'acc_igualdad_2', descripcion: 'Los estudiantes cuestionan estereotipos de género y promueven relaciones equitativas.', valorId: valJusticiaGen.id }
  });

  const valReconocimiento = await prisma.valor.upsert({
    where: { id: 'val_reconocimiento' },
    update: {},
    create: { id: 'val_reconocimiento', nombre: 'Reconocimiento al valor de las personas', enfoqueId: enfIgualdad.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_igualdad_3' },
    update: {},
    create: { id: 'acc_igualdad_3', descripcion: 'Los estudiantes valoran las capacidades de cada persona sin prejuicios de género.', valorId: valReconocimiento.id }
  });

  // 4. ENFOQUE DE DERECHOS
  const enfDerechos = await prisma.enfoqueTransversal.upsert({
    where: { id: 'enf_derechos' },
    update: { descripcion: 'Orienta la formación de los estudiantes como sujetos de derechos y responsabilidades' },
    create: { id: 'enf_derechos', nombre: 'Enfoque de Derechos', descripcion: 'Orienta la formación de los estudiantes como sujetos de derechos y responsabilidades' }
  });

  const valLibertad = await prisma.valor.upsert({
    where: { id: 'val_libertad' },
    update: {},
    create: { id: 'val_libertad', nombre: 'Libertad y autonomía', enfoqueId: enfDerechos.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_derechos_1' },
    update: {},
    create: { id: 'acc_derechos_1', descripcion: 'Los estudiantes ejercen sus derechos en la vida cotidiana de manera responsable.', valorId: valLibertad.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_derechos_1b' },
    update: {},
    create: { id: 'acc_derechos_1b', descripcion: 'Los estudiantes toman decisiones responsables sobre su vida y su aprendizaje.', valorId: valLibertad.id }
  });

  const valDignidad = await prisma.valor.upsert({
    where: { id: 'val_dignidad' },
    update: {},
    create: { id: 'val_dignidad', nombre: 'Reconocimiento de la dignidad humana', enfoqueId: enfDerechos.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_derechos_2' },
    update: {},
    create: { id: 'acc_derechos_2', descripcion: 'Los estudiantes reconocen y respetan la dignidad de todas las personas.', valorId: valDignidad.id }
  });

  const valJusticiaSoc = await prisma.valor.upsert({
    where: { id: 'val_justicia_soc' },
    update: {},
    create: { id: 'val_justicia_soc', nombre: 'Justicia social', enfoqueId: enfDerechos.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_derechos_3' },
    update: {},
    create: { id: 'acc_derechos_3', descripcion: 'Los estudiantes actúan de manera justa y solidaria con los demás.', valorId: valJusticiaSoc.id }
  });

  // 5. ENFOQUE DE BIENESTAR
  const enfBienestar = await prisma.enfoqueTransversal.upsert({
    where: { id: 'enf_bienestar' },
    update: { descripcion: 'Promueve el bienestar integral y la calidad de vida de los estudiantes' },
    create: { id: 'enf_bienestar', nombre: 'Enfoque de Bienestar', descripcion: 'Promueve el bienestar integral y la calidad de vida de los estudiantes' }
  });

  const valBienestar = await prisma.valor.upsert({
    where: { id: 'val_bienestar' },
    update: {},
    create: { id: 'val_bienestar', nombre: 'Bienestar y buen trato', enfoqueId: enfBienestar.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_bienestar_1' },
    update: {},
    create: { id: 'acc_bienestar_1', descripcion: 'Los estudiantes practican hábitos saludables de alimentación, higiene y actividad física.', valorId: valBienestar.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_bienestar_1b' },
    update: {},
    create: { id: 'acc_bienestar_1b', descripcion: 'Los estudiantes desarrollan relaciones de buen trato con sus compañeros y docentes.', valorId: valBienestar.id }
  });

  const valSalud = await prisma.valor.upsert({
    where: { id: 'val_salud' },
    update: {},
    create: { id: 'val_salud', nombre: 'Salud integral', enfoqueId: enfBienestar.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_bienestar_2' },
    update: {},
    create: { id: 'acc_bienestar_2', descripcion: 'Los estudiantes reconocen la importancia del cuidado de su salud física, mental y emocional.', valorId: valSalud.id }
  });

  // 6. ENFOQUE DE BÚSQUEDA DE LA EXCELENCIA
  const enfBusqueda = await prisma.enfoqueTransversal.upsert({
    where: { id: 'enf_busqueda' },
    update: { descripcion: 'Promueve la excelencia académica, personal y profesional de los estudiantes' },
    create: { id: 'enf_busqueda', nombre: 'Enfoque de Búsqueda de la Excelencia', descripcion: 'Promueve la excelencia académica, personal y profesional de los estudiantes' }
  });

  const valExcelencia = await prisma.valor.upsert({
    where: { id: 'val_excelencia' },
    update: {},
    create: { id: 'val_excelencia', nombre: 'Flexibilidad y apertura', enfoqueId: enfBusqueda.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_excelencia_1' },
    update: {},
    create: { id: 'acc_excelencia_1', descripcion: 'Los estudiantes demuestran disposición para el aprendizaje continuo.', valorId: valExcelencia.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_excelencia_1b' },
    update: {},
    create: { id: 'acc_excelencia_1b', descripcion: 'Los estudiantes se adaptan a nuevas situaciones y desafíos con actitud positiva.', valorId: valExcelencia.id }
  });

  const valSuperacion = await prisma.valor.upsert({
    where: { id: 'val_superacion' },
    update: {},
    create: { id: 'val_superacion', nombre: 'Superación personal', enfoqueId: enfBusqueda.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_excelencia_2' },
    update: {},
    create: { id: 'acc_excelencia_2', descripcion: 'Los estudiantes se esfuerzan por mejorar sus aprendizajes y alcanzar sus metas.', valorId: valSuperacion.id }
  });

  const valCalidad = await prisma.valor.upsert({
    where: { id: 'val_calidad' },
    update: {},
    create: { id: 'val_calidad', nombre: 'Calidad y mejora continua', enfoqueId: enfBusqueda.id }
  });
  await prisma.accionObservabel.upsert({
    where: { id: 'acc_excelencia_3' },
    update: {},
    create: { id: 'acc_excelencia_3', descripcion: 'Los estudiantes realizan sus trabajos con calidad y buscan mejorar continuamente.', valorId: valCalidad.id }
  });

  console.log('✅ Enfoques Transversales creados según DCN');
  console.log('🎉 Sembrado de datos MINEDU completado exitosamente!');
  console.log('');
  console.log('📊 RESUMEN:');
  console.log('  - Matemática: 4 competencias');
  console.log('  - Comunicación: 3 competencias');
  console.log('  - Personal Social: 5 competencias');
  console.log('  - Ciencia y Tecnología: 3 competencias');
  console.log('  - Arte y Cultura: 2 competencias');
  console.log('  - Educación Religiosa: 2 competencias');
  console.log('  - Competencias Transversales: 2 competencias');
  console.log('  - TOTAL: 21 competencias con sus capacidades, estándares y desempeños');
}

main()
  .catch((e) => {
    console.error('❌ Error al sembrar datos:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
