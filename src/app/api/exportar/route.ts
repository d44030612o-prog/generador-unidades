import { NextRequest, NextResponse } from 'next/server';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, 
         AlignmentType, BorderStyle, WidthType, ShadingType, VerticalAlign,
         Header, Footer, PageNumber, ImageRun, convertInchesToTwip } from 'docx';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

// Colores del MINEDU
const COLORS = {
  headerBlue: '1A365D',
  headerGreen: '2E7D32',
  headerPurple: '6A1B9A',
  headerTeal: '00695C',
  headerOrange: 'E65100',
  headerCyan: '00838F',
  lightBlue: 'E3F2FD',
  lightGreen: 'E8F5E9',
  lightOrange: 'FFF3E0',
  lightCyan: 'E0F7FA',
  white: 'FFFFFF',
  black: '000000',
  gray: '666666'
};

interface ExportData {
  numero: number;
  titulo: string;
  proposito: string;
  duracion: string;
  grado: string;
  ciclo: string;
  institucionEducativa: string;
  docentes: string;
  secciones: string;
  subdirectora: string;
  situacionSignificativa: string;
  retos: string[];
  productos: Array<{ numero: number; nombre: string }>; // Solo nombre, sin descripción
  // Nueva estructura: competencias agrupadas con múltiples temas
  tablasCompetencias: Array<{
    areaNombre?: string;
    areaCodigo?: string;
    competenciaNombre: string;
    capacidades: string[]; // Array de nombres sin códigos
    estandar: string;
    desempenos: string[];
    temas: Array<{
      tema: string;
      criteriosEvaluacion: string[];
      evidencia: string;
      instrumento: string;
    }>;
  }>;
  tablasCompTransv: Array<{
    competenciaNombre: string;
    capacidades: string[];
  }>;
  tablasEnfoques: Array<{
    enfoqueNombre: string;
    valores: string[];
    accionesObservables: string[];
  }>;
  tablasTutoria: Array<{
    tema: string;
    eje: string;
    aspecto: string;
    queBuscamos: string;
  }>;
  sesiones: Array<{
    numero: number;
    titulo: string;
    proposito: string;
    descripcion: string;
  }>;
  // Planificador Semanal
  planificadorSemanal: Array<{
    numero: number;
    dias: Array<{
      dia: string;
      fecha?: number;
      areas: Array<{
        areaCodigo: string;
        areaNombre: string;
        tema: string;
      }>;
    }>;
  }>;
  recursos: {
    materiales: string;
    recursosTecnologicos: string;
    preguntasReflexion: string[];
  };
}

const tableBorder = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' };
const cellBorders = { top: tableBorder, bottom: tableBorder, left: tableBorder, right: tableBorder };

// Single line spacing = 240 twips (240 twips = 12 points = single line)
const SINGLE_LINE_SPACING = 240;

function createCell(text: string, options: {
  width?: number;
  bold?: boolean;
  fill?: string;
  align?: typeof AlignmentType[keyof typeof AlignmentType];
  rowSpan?: number;
} = {}) {
  return new TableCell({
    width: { size: options.width || 1500, type: WidthType.DXA },
    borders: cellBorders,
    shading: { fill: options.fill || COLORS.white, type: ShadingType.CLEAR },
    verticalAlign: VerticalAlign.CENTER,
    rowSpan: options.rowSpan,
    children: [
      new Paragraph({
        alignment: options.align || AlignmentType.LEFT,
        spacing: { before: 0, after: 0, line: SINGLE_LINE_SPACING, lineRule: 'auto' },
        children: [
          new TextRun({
            text: text || '',
            bold: options.bold || false,
            size: 20,
            font: 'Arial'
          })
        ]
      })
    ]
  });
}

// Función para crear celda con múltiples líneas (bullet points)
function createCellWithBullets(title: string, items: string[], options: {
  width?: number;
  bold?: boolean;
  fill?: string;
} = {}) {
  const paragraphs: Paragraph[] = [
    new Paragraph({
      spacing: { before: 0, after: 0, line: SINGLE_LINE_SPACING, lineRule: 'auto' },
      children: [
        new TextRun({
          text: title,
          bold: true,
          size: 20,
          font: 'Arial'
        })
      ]
    })
  ];
  
  items.forEach(item => {
    paragraphs.push(
      new Paragraph({
        spacing: { before: 0, after: 0, line: SINGLE_LINE_SPACING, lineRule: 'auto' },
        indent: { left: 200 },
        children: [
          new TextRun({
            text: `- ${item}`,
            size: 18,
            font: 'Arial'
          })
        ]
      })
    );
  });
  
  return new TableCell({
    width: { size: options.width || 2000, type: WidthType.DXA },
    borders: cellBorders,
    shading: { fill: options.fill || COLORS.white, type: ShadingType.CLEAR },
    verticalAlign: VerticalAlign.TOP,
    children: paragraphs
  });
}

function createHeaderCell(text: string, width: number, fillColor: string = COLORS.headerBlue) {
  return createCell(text, { width, bold: true, fill: fillColor, align: AlignmentType.CENTER });
}

export async function POST(request: NextRequest) {
  try {
    const body: ExportData = await request.json();
    
    // Cargar imagen de cabecera (personalizada o original)
    const customImagePath = join(process.cwd(), 'upload', 'header_custom.png');
    const originalImagePath = join(process.cwd(), 'upload', 'imagen de cabecera.png');
    let imageBuffer: Buffer | null = null;
    
    // Priorizar imagen personalizada
    if (existsSync(customImagePath)) {
      imageBuffer = readFileSync(customImagePath);
    } else if (existsSync(originalImagePath)) {
      imageBuffer = readFileSync(originalImagePath);
    }
    
    // Obtener fecha actual para la firma
    const fechaActual = new Date();
    const fechaFormateada = fechaActual.toLocaleDateString('es-PE', { 
      day: '2-digit', 
      month: 'long', 
      year: 'numeric' 
    });
    
    const doc = new Document({
      styles: {
        default: {
          document: {
            run: { font: 'Arial', size: 22 }
          }
        }
      },
      sections: [{
        properties: {
          page: {
            size: { orientation: 'landscape' },
            margin: { top: 800, right: 800, bottom: 800, left: 800 }
          }
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: 'UNIDAD DE APRENDIZAJE - MINEDU', bold: true, size: 18, color: COLORS.gray })
                ]
              })
            ]
          })
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: 'Página ', size: 18 }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 18 }),
                  new TextRun({ text: ' de ', size: 18 }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18 })
                ]
              })
            ]
          })
        },
        children: [
          // Imagen de cabecera
          ...(imageBuffer ? [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 100 },
              children: [
                new ImageRun({
                  data: imageBuffer,
                  transformation: {
                    width: 700,
                    height: 66
                  },
                  type: 'png'
                })
              ]
            })
          ] : []),
          // Título
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
            children: [
              new TextRun({ text: '"AÑO DE LA ESPERANZA Y EL FORTALECIMIENTO DE LA DEMOCRACIA"', bold: true, size: 28 })
            ]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
            children: [
              new TextRun({ text: `UNIDAD DE APRENDIZAJE N° ${body.numero || '00'}`, bold: true, size: 28, color: 'C62828' })
            ]
          }),
          
          // I. DATOS INFORMATIVOS
          new Paragraph({
            spacing: { before: 300, after: 200 },
            children: [new TextRun({ text: 'I. DATOS INFORMATIVOS', bold: true, size: 24 })]
          }),
          
          new Table({
            columnWidths: [3000, 6360],
            margins: { top: 0, bottom: 0, left: 60, right: 60 },
            rows: [
              new TableRow({
                tableHeader: true,
                children: [
                  createHeaderCell('ELEMENTO', 3000),
                  createHeaderCell('DESCRIPCIÓN', 6360)
                ]
              }),
              new TableRow({
                children: [
                  createCell('1.1 Título de la Unidad:', { bold: true, width: 3000 }),
                  createCell(body.titulo || '', { width: 6360 })
                ]
              }),
              new TableRow({
                children: [
                  createCell('1.2 Institución Educativa:', { bold: true, width: 3000, fill: COLORS.lightBlue }),
                  createCell(body.institucionEducativa || '', { width: 6360, fill: COLORS.lightBlue })
                ]
              }),
              new TableRow({
                children: [
                  createCell('1.3 Nivel / Ciclo / Grado:', { bold: true, width: 3000 }),
                  createCell(`Primaria / Ciclo ${body.ciclo} / ${body.grado}° Grado`, { width: 6360 })
                ]
              }),
              new TableRow({
                children: [
                  createCell('1.4 Secciones:', { bold: true, width: 3000, fill: COLORS.lightBlue }),
                  createCell(body.secciones || '', { width: 6360, fill: COLORS.lightBlue })
                ]
              }),
              new TableRow({
                children: [
                  createCell('1.5 Duración:', { bold: true, width: 3000 }),
                  createCell(body.duracion || '', { width: 6360 })
                ]
              }),
              new TableRow({
                children: [
                  createCell('1.6 Docentes:', { bold: true, width: 3000, fill: COLORS.lightBlue }),
                  createCell(body.docentes || '', { width: 6360, fill: COLORS.lightBlue })
                ]
              }),
              new TableRow({
                children: [
                  createCell('1.7 Subdirector(a):', { bold: true, width: 3000 }),
                  createCell(body.subdirectora || '', { width: 6360 })
                ]
              })
            ]
          }),
          
          // II. SITUACIÓN SIGNIFICATIVA
          new Paragraph({
            spacing: { before: 400, after: 200 },
            children: [new TextRun({ text: 'II. SITUACIÓN SIGNIFICATIVA', bold: true, size: 24 })]
          }),
          
          new Paragraph({
            spacing: { after: 200 },
            children: [new TextRun({ text: body.situacionSignificativa || '', size: 22 })]
          }),
          
          // Texto antes de los retos
          new Paragraph({
            spacing: { before: 150, after: 100 },
            children: [new TextRun({ text: 'En esta situación se presenta los siguientes retos que orientan la unidad:', bold: true, size: 22 })]
          }),
          
          // Retos
          ...(body.retos?.filter(r => r.trim()).map(reto => 
            new Paragraph({
              spacing: { after: 100 },
              children: [new TextRun({ text: `• ${reto}`, size: 22 })]
            })
          ) || []),
          
          // Propósito
          new Paragraph({
            spacing: { before: 200, after: 200 },
            children: [
              new TextRun({ text: 'Propósito: ', bold: true, size: 22 }),
              new TextRun({ text: body.proposito || '', size: 22 })
            ]
          }),
          
          // Productos de la Unidad (minúsculas) - Solo nombres en lista
          ...(body.productos?.length > 0 ? [
            new Paragraph({
              spacing: { before: 300, after: 150 },
              children: [new TextRun({ text: 'Productos de la unidad', bold: true, size: 22, color: COLORS.headerOrange })]
            }),
            new Table({
              columnWidths: [800, 8860],
              margins: { top: 0, bottom: 0, left: 60, right: 60 },
              rows: [
                new TableRow({
                  tableHeader: true,
                  children: [
                    createHeaderCell('N°', 800, COLORS.headerOrange),
                    createHeaderCell('Nombre del Producto', 8860, COLORS.headerOrange)
                  ]
                }),
                ...body.productos.map((producto, i) => 
                  new TableRow({
                    children: [
                      createCell(String(producto.numero || i + 1), { width: 800, align: AlignmentType.CENTER, fill: i % 2 === 0 ? COLORS.white : COLORS.lightOrange }),
                      createCell(producto.nombre || '', { width: 8860, fill: i % 2 === 0 ? COLORS.white : COLORS.lightOrange })
                    ]
                  })
                )
              ]
            })
          ] : []),
          
          // III. PROPÓSITOS DE APRENDIZAJE Y EVALUACIÓN
          new Paragraph({
            spacing: { before: 300, after: 150 },
            children: [new TextRun({ text: 'III. PROPÓSITOS DE APRENDIZAJE Y EVALUACIÓN', bold: true, size: 22, color: COLORS.headerBlue })]
          }),
          
          ...(body.tablasCompetencias?.length > 0 ? [
            new Table({
              columnWidths: [1500, 2000, 1500, 1500, 1200, 1500, 1200, 1000],
              margins: { top: 0, bottom: 0, left: 40, right: 40 },
              rows: [
                new TableRow({
                  tableHeader: true,
                  children: [
                    createHeaderCell('Área', 1500),
                    createHeaderCell('Competencia / Capacidades', 2000),
                    createHeaderCell('Estándar', 1500),
                    createHeaderCell('Desempeños', 1500),
                    createHeaderCell('Tema', 1200),
                    createHeaderCell('Criterios de Evaluación', 1500),
                    createHeaderCell('Evidencia', 1200),
                    createHeaderCell('Instrumento', 1000)
                  ]
                }),
                // Generar filas con rowSpan para agrupar temas bajo la misma competencia
                ...body.tablasCompetencias.flatMap((tabla, compIndex) => {
                  const numTemas = tabla.temas?.length || 1;
                  const fill = compIndex % 2 === 0 ? COLORS.white : COLORS.lightBlue;
                  
                  // Crear filas para cada tema
                  return (tabla.temas || [{ tema: '', criteriosEvaluacion: [], evidencia: '', instrumento: '' }]).map((tema, temaIndex) => {
                    const isFirstRow = temaIndex === 0;
                    
                    // Celdas comunes (solo en la primera fila, con rowSpan)
                    const commonCells: TableCell[] = isFirstRow ? [
                      // Área
                      createCell(tabla.areaCodigo || tabla.areaNombre || '', { width: 1500, fill, bold: true }),
                      createCellWithBullets(tabla.competenciaNombre, tabla.capacidades || [], { width: 2000, fill }),
                      createCell(tabla.estandar || '', { width: 1500, fill }),
                      createCell((tabla.desempenos || []).join('\n'), { width: 1500, fill })
                    ] : [];
                    
                    // Si es la primera fila, agregar rowSpan a las celdas comunes
                    if (isFirstRow && numTemas > 1) {
                      // Celda Área con rowSpan
                      commonCells[0] = new TableCell({
                        width: { size: 1500, type: WidthType.DXA },
                        borders: cellBorders,
                        shading: { fill, type: ShadingType.CLEAR },
                        verticalAlign: VerticalAlign.CENTER,
                        rowSpan: numTemas,
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 0, after: 0, line: SINGLE_LINE_SPACING, lineRule: 'auto' },
                            children: [new TextRun({ text: tabla.areaCodigo || tabla.areaNombre || '', bold: true, size: 20, font: 'Arial' })]
                          })
                        ]
                      });
                      
                      // Celda Competencia / Capacidades con rowSpan
                      commonCells[1] = new TableCell({
                        width: { size: 2000, type: WidthType.DXA },
                        borders: cellBorders,
                        shading: { fill, type: ShadingType.CLEAR },
                        verticalAlign: VerticalAlign.TOP,
                        rowSpan: numTemas,
                        children: [
                          new Paragraph({
                            spacing: { before: 0, after: 0, line: SINGLE_LINE_SPACING, lineRule: 'auto' },
                            children: [new TextRun({ text: tabla.competenciaNombre, bold: true, size: 20, font: 'Arial' })]
                          }),
                          new Paragraph({
                            spacing: { before: 0, after: 0, line: SINGLE_LINE_SPACING, lineRule: 'auto' },
                            children: [new TextRun({ text: 'Capacidades', bold: true, size: 18, font: 'Arial' })]
                          }),
                          ...(tabla.capacidades || []).map(cap => 
                            new Paragraph({
                              spacing: { before: 0, after: 0, line: SINGLE_LINE_SPACING, lineRule: 'auto' },
                              indent: { left: 200 },
                              children: [new TextRun({ text: `- ${cap}`, size: 18, font: 'Arial' })]
                            })
                          )
                        ]
                      });
                      
                      // Celda Estándar con rowSpan
                      commonCells[2] = new TableCell({
                        width: { size: 1500, type: WidthType.DXA },
                        borders: cellBorders,
                        shading: { fill, type: ShadingType.CLEAR },
                        verticalAlign: VerticalAlign.TOP,
                        rowSpan: numTemas,
                        children: [new Paragraph({ 
                          spacing: { before: 0, after: 0, line: SINGLE_LINE_SPACING, lineRule: 'auto' },
                          children: [new TextRun({ text: tabla.estandar || '', size: 18, font: 'Arial' })] 
                        })]
                      });
                      
                      // Celda Desempeños con rowSpan
                      commonCells[3] = new TableCell({
                        width: { size: 1500, type: WidthType.DXA },
                        borders: cellBorders,
                        shading: { fill, type: ShadingType.CLEAR },
                        verticalAlign: VerticalAlign.TOP,
                        rowSpan: numTemas,
                        children: (tabla.desempenos || []).map(des => 
                          new Paragraph({ 
                            spacing: { before: 0, after: 0, line: SINGLE_LINE_SPACING, lineRule: 'auto' },
                            children: [new TextRun({ text: des, size: 18, font: 'Arial' })] 
                          })
                        )
                      });
                    }
                    
                    // Celdas del tema (siempre presentes)
                    const temaCells: TableCell[] = [
                      createCell(tema.tema || '', { width: 1200, fill }),
                      createCell((tema.criteriosEvaluacion || []).join('\n'), { width: 1500, fill }),
                      createCell(tema.evidencia || '', { width: 1200, fill }),
                      createCell(tema.instrumento || '', { width: 1000, fill })
                    ];
                    
                    return new TableRow({
                      children: isFirstRow ? [...commonCells, ...temaCells] : temaCells
                    });
                  });
                })
              ]
            })
          ] : []),
          
          // TUTORÍA
          ...(body.tablasTutoria?.length > 0 ? [
            new Paragraph({
              spacing: { before: 300, after: 150 },
              children: [new TextRun({ text: 'TUTORIA Y ORIENTACION EDUCATIVA', bold: true, size: 22, color: COLORS.headerOrange })]
            }),
            new Table({
              columnWidths: [2000, 2500, 2000, 2860],
              margins: { top: 0, bottom: 0, left: 40, right: 40 },
              rows: [
                new TableRow({
                  tableHeader: true,
                  children: [
                    createHeaderCell('Tema', 2000, COLORS.headerOrange),
                    createHeaderCell('Eje de Tutoria', 2500, COLORS.headerOrange),
                    createHeaderCell('Aspecto', 2000, COLORS.headerOrange),
                    createHeaderCell('Que Buscamos', 2860, COLORS.headerOrange)
                  ]
                }),
                ...body.tablasTutoria.map((row, i) => 
                  new TableRow({
                    children: [
                      createCell(row.tema, { width: 2000, fill: i % 2 === 0 ? COLORS.white : COLORS.lightOrange }),
                      createCell(row.eje, { width: 2500, fill: i % 2 === 0 ? COLORS.white : COLORS.lightOrange }),
                      createCell(row.aspecto, { width: 2000, fill: i % 2 === 0 ? COLORS.white : COLORS.lightOrange }),
                      createCell(row.queBuscamos, { width: 2860, fill: i % 2 === 0 ? COLORS.white : COLORS.lightOrange })
                    ]
                  })
                )
              ]
            })
          ] : []),
          
          // IV. COMPETENCIAS TRANSVERSALES
          ...(body.tablasCompTransv?.length > 0 ? [
            new Paragraph({
              spacing: { before: 300, after: 150 },
              children: [new TextRun({ text: 'IV. COMPETENCIAS TRANSVERSALES', bold: true, size: 22, color: COLORS.headerCyan })]
            }),
            new Table({
              columnWidths: [4680, 4680],
              margins: { top: 0, bottom: 0, left: 60, right: 60 },
              rows: [
                new TableRow({
                  tableHeader: true,
                  children: [
                    createHeaderCell('Competencia Transversal', 4680, COLORS.headerCyan),
                    createHeaderCell('Capacidades', 4680, COLORS.headerCyan)
                  ]
                }),
                ...body.tablasCompTransv.map((row, i) => 
                  new TableRow({
                    children: [
                      createCell(row.competenciaNombre, { width: 4680, fill: i % 2 === 0 ? COLORS.white : COLORS.lightCyan }),
                      createCellWithBullets('', row.capacidades || [], { width: 4680, fill: i % 2 === 0 ? COLORS.white : COLORS.lightCyan })
                    ]
                  })
                )
              ]
            })
          ] : []),
          
          // V. ENFOQUES TRANSVERSALES
          new Paragraph({
            spacing: { before: 300, after: 150 },
            children: [new TextRun({ text: 'V. ENFOQUES TRANSVERSALES', bold: true, size: 22, color: COLORS.headerGreen })]
          }),
          
          ...(body.tablasEnfoques?.length > 0 ? [
            new Table({
              columnWidths: [3000, 2500, 3860],
              margins: { top: 0, bottom: 0, left: 60, right: 60 },
              rows: [
                new TableRow({
                  tableHeader: true,
                  children: [
                    createHeaderCell('Enfoque Transversal', 3000, COLORS.headerGreen),
                    createHeaderCell('Valores y Actitudes', 2500, COLORS.headerGreen),
                    createHeaderCell('Acciones Observables', 3860, COLORS.headerGreen)
                  ]
                }),
                ...body.tablasEnfoques.map((tabla, i) => 
                  new TableRow({
                    children: [
                      createCell(tabla.enfoqueNombre, { width: 3000, fill: i % 2 === 0 ? COLORS.white : COLORS.lightGreen }),
                      createCellWithBullets('', tabla.valores || [], { width: 2500, fill: i % 2 === 0 ? COLORS.white : COLORS.lightGreen }),
                      createCellWithBullets('', tabla.accionesObservables || [], { width: 3860, fill: i % 2 === 0 ? COLORS.white : COLORS.lightGreen })
                    ]
                  })
                )
              ]
            })
          ] : []),
          
          // VI. PLANIFICADOR Y CRONOGRAMA DE SESIONES (Formato Semanal)
          new Paragraph({
            spacing: { before: 300, after: 150 },
            children: [new TextRun({ text: 'VI. PLANIFICADOR Y CRONOGRAMA DE SESIONES', bold: true, size: 22, color: COLORS.headerPurple })]
          }),
          
          ...(body.planificadorSemanal && body.planificadorSemanal.length > 0 ? 
            body.planificadorSemanal.flatMap((semana, semanaIndex) => [
              // Título de la semana
              new Paragraph({
                spacing: { before: 200, after: 100 },
                children: [new TextRun({ text: `SEMANA ${semana.numero || semanaIndex + 1}`, bold: true, size: 22, color: COLORS.headerPurple })]
              }),
              // Tabla de la semana
              new Table({
                columnWidths: [1872, 1872, 1872, 1872, 1872], // 5 columnas para 5 días
                margins: { top: 0, bottom: 0, left: 40, right: 40 },
                rows: [
                  // Header con días y fechas
                  new TableRow({
                    tableHeader: true,
                    children: (semana.dias || []).map(dia => 
                      createHeaderCell(`${dia.dia?.toUpperCase() || ''} ${dia.fecha || ''}`, 1872, COLORS.headerPurple)
                    )
                  }),
                  // Fila Área 1
                  new TableRow({
                    children: (semana.dias || []).map(dia => {
                      const area1 = dia.areas?.[0];
                      return createCell(
                        area1 ? `${area1.areaCodigo || ''}\n${area1.tema || ''}` : '',
                        { width: 1872, fill: COLORS.white }
                      );
                    })
                  }),
                  // Fila Área 2
                  new TableRow({
                    children: (semana.dias || []).map(dia => {
                      const area2 = dia.areas?.[1];
                      return createCell(
                        area2 ? `${area2.areaCodigo || ''}\n${area2.tema || ''}` : '',
                        { width: 1872, fill: 'F3E5F5' }
                      );
                    })
                  })
                ]
              })
            ])
          : body.sesiones?.length > 0 ? [
            // Formato antiguo si no hay planificador semanal
            new Table({
              columnWidths: [800, 2000, 2500, 4060],
              margins: { top: 0, bottom: 0, left: 60, right: 60 },
              rows: [
                new TableRow({
                  tableHeader: true,
                  children: [
                    createHeaderCell('Sesión N°', 800, COLORS.headerPurple),
                    createHeaderCell('Título', 2000, COLORS.headerPurple),
                    createHeaderCell('Propósito', 2500, COLORS.headerPurple),
                    createHeaderCell('Descripción', 4060, COLORS.headerPurple)
                  ]
                }),
                ...body.sesiones.map((sesion, i) => 
                  new TableRow({
                    children: [
                      createCell(String(sesion.numero || i + 1), { width: 800, align: AlignmentType.CENTER, fill: i % 2 === 0 ? COLORS.white : 'F3E5F5' }),
                      createCell(sesion.titulo, { width: 2000, fill: i % 2 === 0 ? COLORS.white : 'F3E5F5' }),
                      createCell(sesion.proposito, { width: 2500, fill: i % 2 === 0 ? COLORS.white : 'F3E5F5' }),
                      createCell(sesion.descripcion, { width: 4060, fill: i % 2 === 0 ? COLORS.white : 'F3E5F5' })
                    ]
                  })
                )
              ]
            })
          ] : [new Paragraph({ children: [new TextRun({ text: 'No hay sesiones definidas', size: 20 })] })]),
          
          // VII. RECURSOS Y REFLEXIÓN
          new Paragraph({
            spacing: { before: 300, after: 150 },
            children: [new TextRun({ text: 'VII. RECURSOS Y REFLEXIÓN', bold: true, size: 22, color: COLORS.headerTeal })]
          }),
          
          new Table({
            columnWidths: [4680, 4680],
            margins: { top: 0, bottom: 0, left: 60, right: 60 },
            rows: [
              new TableRow({
                tableHeader: true,
                children: [
                  createHeaderCell('Materiales (MINEDU)', 4680, COLORS.headerTeal),
                  createHeaderCell('Recursos Tecnológicos', 4680, COLORS.headerTeal)
                ]
              }),
              new TableRow({
                children: [
                  createCell(body.recursos?.materiales || '', { width: 4680 }),
                  createCell(body.recursos?.recursosTecnologicos || '', { width: 4680 })
                ]
              })
            ]
          }),
          
          // Preguntas de reflexión
          ...(body.recursos?.preguntasReflexion?.filter(p => p.trim()).length > 0 ? [
            new Paragraph({
              spacing: { before: 200, after: 100 },
              children: [new TextRun({ text: 'Preguntas de Reflexión para el Docente:', bold: true, size: 22 })]
            }),
            ...(body.recursos?.preguntasReflexion?.filter(p => p.trim()).map((pregunta, i) => 
              new Paragraph({
                spacing: { after: 80 },
                children: [new TextRun({ text: `${i + 1}. ${pregunta}`, size: 22 })]
              })
            ) || [])
          ] : []),
          
          // FECHA Y FIRMA
          new Paragraph({
            spacing: { before: 600, after: 100 },
            alignment: AlignmentType.RIGHT,
            children: [new TextRun({ text: `${fechaFormateada}`, size: 22 })]
          }),
          
          new Paragraph({
            spacing: { before: 400, after: 50 },
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: '________________________________', size: 22 })]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: 'Firma del Docente', size: 20 })]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
            children: [new TextRun({ text: body.docentes || '', size: 20, bold: true })]
          })
        ]
      }]
    });

    const buffer = await Packer.toBuffer(doc);
    
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="Unidad_Aprendizaje_${body.numero || '00'}_${body.grado || 'X'}Grado.docx"`
      }
    });
    
  } catch (error) {
    console.error('Error exporting document:', error);
    return NextResponse.json({ error: 'Error exporting document' }, { status: 500 });
  }
}
