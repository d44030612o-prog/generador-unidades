import { NextRequest, NextResponse } from 'next/server';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, 
         AlignmentType, BorderStyle, WidthType, ShadingType, VerticalAlign,
         ImageRun } from 'docx';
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
  lightPurple: 'F3E5F5',
  white: 'FFFFFF',
  black: '000000',
  gray: '666666'
};

const tableBorder = { style: BorderStyle.SINGLE, size: 1, color: '000000' };
const cellBorders = { top: tableBorder, bottom: tableBorder, left: tableBorder, right: tableBorder };
const SINGLE_LINE_SPACING = 240;

function createCell(text: string, options: {
  width?: number;
  bold?: boolean;
  fill?: string;
  align?: typeof AlignmentType[keyof typeof AlignmentType];
  rowSpan?: number;
  fontSize?: number;
  columnSpan?: number;
} = {}) {
  return new TableCell({
    width: { size: options.width || 1500, type: WidthType.DXA },
    borders: cellBorders,
    shading: { fill: options.fill || COLORS.white, type: ShadingType.CLEAR },
    verticalAlign: VerticalAlign.CENTER,
    rowSpan: options.rowSpan,
    columnSpan: options.columnSpan,
    children: [
      new Paragraph({
        alignment: options.align || AlignmentType.LEFT,
        spacing: { before: 0, after: 0, line: SINGLE_LINE_SPACING, lineRule: 'auto' },
        children: [
          new TextRun({
            text: text || '',
            bold: options.bold || false,
            size: options.fontSize || 20,
            font: 'Arial'
          })
        ]
      })
    ]
  });
}

function createHeaderCell(text: string, width: number, fillColor: string = COLORS.headerBlue, columnSpan?: number) {
  return createCell(text, { width, bold: true, fill: fillColor, align: AlignmentType.CENTER, columnSpan });
}

function createMultiLineCell(lines: string[], options: {
  width?: number;
  bold?: boolean;
  fill?: string;
} = {}) {
  return new TableCell({
    width: { size: options.width || 2000, type: WidthType.DXA },
    borders: cellBorders,
    shading: { fill: options.fill || COLORS.white, type: ShadingType.CLEAR },
    verticalAlign: VerticalAlign.TOP,
    children: lines.map(line => 
      new Paragraph({
        spacing: { before: 0, after: 0, line: SINGLE_LINE_SPACING, lineRule: 'auto' },
        children: [
          new TextRun({
            text: line,
            bold: options.bold || false,
            size: 18,
            font: 'Arial'
          })
        ]
      })
    )
  });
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
    inicio: { 
      momento: string; 
      elementos?: string[];
      actividades: string; 
      recursos: string;
      tiempo?: string;
    };
    desarrollo: { 
      momento: string; 
      procesosDidacticos?: string[];
      actividades: string; 
      recursos: string;
      tiempo?: string;
    };
    cierre: { 
      momento: string; 
      actividades: string; 
      recursos: string;
      tiempo?: string;
    };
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
  anexos?: Array<{
    tipo: string;
    titulo: string;
    contenido?: string;
    enunciado?: string;
    solucion?: string;
    respuesta?: string;
    preguntasComprension?: string[];
    vocabulario?: string[];
    ejercicios?: Array<{ numero: number; consigna: string; contenido: string }>;
    estructura?: { conceptoCentral: string; subconceptos: Array<{ nombre: string; detalles: string[] }> };
    [key: string]: unknown;
  }>;
}

export async function POST(request: NextRequest) {
  try {
    const body: SesionData = await request.json();
    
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
    
    // Función para crear tabla de momentos SOLO CON 3 COLUMNAS
    // MOMENTOS | ACTIVIDADES Y/O ESTRATEGIAS DE APRENDIZAJE | RECURSOS
    function createMomentoTable() {
      const rows: TableRow[] = [];
      
      // Header row - SOLO 3 COLUMNAS
      rows.push(new TableRow({
        tableHeader: true,
        children: [
          createHeaderCell('MOMENTOS', 2000, COLORS.headerPurple),
          createHeaderCell('ACTIVIDADES Y/O ESTRATEGIAS DE APRENDIZAJE', 6180, COLORS.headerPurple),
          createHeaderCell('RECURSOS', 2000, COLORS.headerPurple)
        ]
      }));
      
      // INICIO
      const inicioActividades = body.procesosSesion?.inicio?.actividades || '';
      const inicioRecursos = body.procesosSesion?.inicio?.recursos || '';
      
      rows.push(new TableRow({
        children: [
          new TableCell({
            width: { size: 2000, type: WidthType.DXA },
            borders: cellBorders,
            shading: { fill: COLORS.lightPurple, type: ShadingType.CLEAR },
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: body.procesosSesion?.inicio?.momento || 'I. INICIO', bold: true, size: 20 })]
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: body.procesosSesion?.inicio?.tiempo || '(10-15 min)', size: 18, italics: true })]
              })
            ]
          }),
          createMultiLineCell(inicioActividades.split('\n'), { width: 6180 }),
          createCell(inicioRecursos, { width: 2000 })
        ]
      }));
      
      // DESARROLLO
      const desarrolloActividades = body.procesosSesion?.desarrollo?.actividades || '';
      const desarrolloRecursos = body.procesosSesion?.desarrollo?.recursos || '';
      
      rows.push(new TableRow({
        children: [
          new TableCell({
            width: { size: 2000, type: WidthType.DXA },
            borders: cellBorders,
            shading: { fill: COLORS.lightGreen, type: ShadingType.CLEAR },
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: body.procesosSesion?.desarrollo?.momento || 'II. DESARROLLO', bold: true, size: 20 })]
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: body.procesosSesion?.desarrollo?.tiempo || '(60-70 min)', size: 18, italics: true })]
              })
            ]
          }),
          createMultiLineCell(desarrolloActividades.split('\n'), { width: 6180 }),
          createCell(desarrolloRecursos, { width: 2000 })
        ]
      }));
      
      // CIERRE
      const cierreActividades = body.procesosSesion?.cierre?.actividades || '';
      const cierreRecursos = body.procesosSesion?.cierre?.recursos || '';
      
      rows.push(new TableRow({
        children: [
          new TableCell({
            width: { size: 2000, type: WidthType.DXA },
            borders: cellBorders,
            shading: { fill: COLORS.lightOrange, type: ShadingType.CLEAR },
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: body.procesosSesion?.cierre?.momento || 'III. CIERRE', bold: true, size: 20 })]
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: body.procesosSesion?.cierre?.tiempo || '(10 min)', size: 18, italics: true })]
              })
            ]
          }),
          createMultiLineCell(cierreActividades.split('\n'), { width: 6180 }),
          createCell(cierreRecursos, { width: 2000 })
        ]
      }));
      
      return new Table({
        columnWidths: [2000, 6180, 2000],
        margins: { top: 0, bottom: 0, left: 40, right: 40 },
        rows
      });
    }
    
    // Función para crear LISTA DE COTEJO con columnas C, B, A, AD por cada criterio
    function createListaCotejoTable() {
      const criterios = body.listaCotejo?.criterios || ['Criterio 1', 'Criterio 2', 'Criterio 3'];
      const numCriterios = criterios.length;
      
      // Cada criterio tiene 4 columnas (C, B, A, AD)
      // Ancho disponible: 9680 - 600 (N°) - 3000 (Nombres) = 6080 para criterios
      // Cada grupo de criterio: 6080 / numCriterios
      const criterioGrupoWidth = Math.floor(6080 / numCriterios);
      const columnaNivelWidth = Math.floor(criterioGrupoWidth / 4);
      
      const rows: TableRow[] = [];
      
      // Header row 1: N°, Nombres, y cada criterio con columnSpan=4
      const headerCells: TableCell[] = [
        createHeaderCell('N°', 600, COLORS.headerOrange),
        createHeaderCell('Nombres y Apellidos', 3000, COLORS.headerOrange)
      ];
      
      criterios.forEach((criterio) => {
        const textoCriterio = criterio.length > 25 ? criterio.substring(0, 25) + '...' : criterio;
        headerCells.push(
          new TableCell({
            width: { size: criterioGrupoWidth, type: WidthType.DXA },
            borders: cellBorders,
            shading: { fill: COLORS.headerOrange, type: ShadingType.CLEAR },
            verticalAlign: VerticalAlign.CENTER,
            columnSpan: 4,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 0, line: SINGLE_LINE_SPACING, lineRule: 'auto' },
                children: [
                  new TextRun({
                    text: textoCriterio,
                    bold: true,
                    size: 16,
                    font: 'Arial',
                    color: COLORS.white
                  })
                ]
              })
            ]
          })
        );
      });
      
      rows.push(new TableRow({ tableHeader: true, children: headerCells }));
      
      // Header row 2: Niveles C, B, A, AD para cada criterio
      const headerRow2Cells: TableCell[] = [
        new TableCell({
          width: { size: 600, type: WidthType.DXA },
          borders: cellBorders,
          shading: { fill: COLORS.lightOrange, type: ShadingType.CLEAR },
          children: [new Paragraph({ children: [] })]
        }),
        new TableCell({
          width: { size: 3000, type: WidthType.DXA },
          borders: cellBorders,
          shading: { fill: COLORS.lightOrange, type: ShadingType.CLEAR },
          children: [new Paragraph({ children: [] })]
        })
      ];
      
      criterios.forEach(() => {
        ['C', 'B', 'A', 'AD'].forEach((nivel) => {
          headerRow2Cells.push(
            new TableCell({
              width: { size: columnaNivelWidth, type: WidthType.DXA },
              borders: cellBorders,
              shading: { fill: COLORS.lightOrange, type: ShadingType.CLEAR },
              verticalAlign: VerticalAlign.CENTER,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: nivel, bold: true, size: 16, font: 'Arial' })]
                })
              ]
            })
          );
        });
      });
      
      rows.push(new TableRow({ children: headerRow2Cells }));
      
      // Filas para estudiantes (32 filas vacías)
      for (let i = 1; i <= 32; i++) {
        const estudianteCells: TableCell[] = [
          createCell(String(i), { width: 600, align: AlignmentType.CENTER }),
          createCell('', { width: 3000 })
        ];
        
        criterios.forEach(() => {
          ['C', 'B', 'A', 'AD'].forEach(() => {
            estudianteCells.push(
              createCell('', { width: columnaNivelWidth, align: AlignmentType.CENTER })
            );
          });
        });
        
        rows.push(new TableRow({ children: estudianteCells }));
      }
      
      return new Table({
        columnWidths: [600, 3000, ...criterios.flatMap(() => [columnaNivelWidth, columnaNivelWidth, columnaNivelWidth, columnaNivelWidth])],
        margins: { top: 0, bottom: 0, left: 40, right: 40 },
        rows
      });
    }
    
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
            margin: { top: 720, right: 720, bottom: 720, left: 720 }
          }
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
                    width: 600,
                    height: 56
                  },
                  type: 'png'
                })
              ]
            })
          ] : []),
          // ENCABEZADO
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
            children: [
              new TextRun({ text: '"Año de la Esperanza y el Fortalecimiento de la Democracia"', bold: true, size: 22 })
            ]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
            children: [
              new TextRun({ text: `SESIÓN DE APRENDIZAJE DIFERENCIADA N° ${body.numeroSesion || 1}`, bold: true, size: 28, color: COLORS.headerBlue })
            ]
          }),
          
          // I. DATOS INFORMATIVOS
          new Paragraph({
            spacing: { before: 200, after: 100 },
            children: [new TextRun({ text: 'I. DATOS INFORMATIVOS', bold: true, size: 24 })]
          }),
          
          new Table({
            columnWidths: [3500, 6180],
            margins: { top: 0, bottom: 0, left: 60, right: 60 },
            rows: [
              new TableRow({
                children: [
                  createCell('1. INSTITUCIÓN EDUCATIVA', { bold: true, width: 3500, fill: COLORS.lightBlue }),
                  createCell(body.datosInformativos?.institucionEducativa || '', { width: 6180 })
                ]
              }),
              new TableRow({
                children: [
                  createCell('2. NOMBRE DE LA UNIDAD', { bold: true, width: 3500 }),
                  createCell(body.datosInformativos?.nombreUnidad || '', { width: 6180 })
                ]
              }),
              new TableRow({
                children: [
                  createCell('3. NOMBRE DE LA SESIÓN', { bold: true, width: 3500, fill: COLORS.lightBlue }),
                  createCell(body.datosInformativos?.nombreSesion || body.titulo || '', { width: 6180 })
                ]
              }),
              new TableRow({
                children: [
                  createCell('4. DOCENTE', { bold: true, width: 3500 }),
                  createCell(body.datosInformativos?.docente || '', { width: 6180 })
                ]
              }),
              new TableRow({
                children: [
                  createCell('5. SUBDIRECTOR', { bold: true, width: 3500, fill: COLORS.lightBlue }),
                  createCell(body.datosInformativos?.subdirector || '', { width: 6180 })
                ]
              }),
              new TableRow({
                children: [
                  createCell('6. FECHA', { bold: true, width: 3500 }),
                  createCell(body.datosInformativos?.fecha || '', { width: 6180 })
                ]
              }),
              new TableRow({
                children: [
                  createCell('7. GRADO Y SECCIÓN', { bold: true, width: 3500, fill: COLORS.lightBlue }),
                  createCell(body.datosInformativos?.gradoSeccion || '', { width: 6180 })
                ]
              }),
              ...(body.datosInformativos?.area ? [
                new TableRow({
                  children: [
                    createCell('8. ÁREA', { bold: true, width: 3500 }),
                    createCell(body.datosInformativos.area, { width: 6180 })
                  ]
                }),
                new TableRow({
                  children: [
                    createCell('9. COMPETENCIA', { bold: true, width: 3500, fill: COLORS.lightBlue }),
                    createCell(body.datosInformativos.competencia || '', { width: 6180 })
                  ]
                })
              ] : [])
            ]
          }),
          
          // II. PROPÓSITOS Y EVIDENCIAS DE APRENDIZAJE
          new Paragraph({
            spacing: { before: 300, after: 100 },
            children: [new TextRun({ text: 'II. PROPÓSITOS Y EVIDENCIAS DE APRENDIZAJE', bold: true, size: 24 })]
          }),
          
          new Table({
            columnWidths: [1500, 2000, 2000, 1500, 1500, 1180],
            margins: { top: 0, bottom: 0, left: 40, right: 40 },
            rows: [
              new TableRow({
                tableHeader: true,
                children: [
                  createHeaderCell('ÁREA', 1500, COLORS.headerGreen),
                  createHeaderCell('COMPETENCIAS Y CAPACIDADES', 2000, COLORS.headerGreen),
                  createHeaderCell('DESEMPEÑOS', 2000, COLORS.headerGreen),
                  createHeaderCell('CRITERIOS', 1500, COLORS.headerGreen),
                  createHeaderCell('EVIDENCIAS', 1500, COLORS.headerGreen),
                  createHeaderCell('INSTRUMENTOS', 1180, COLORS.headerGreen)
                ]
              }),
              new TableRow({
                children: [
                  createCell(body.propositosEvidencias?.area || '', { width: 1500, bold: true }),
                  createCell(body.propositosEvidencias?.competenciasCapacidades || '', { width: 2000 }),
                  createCell(body.propositosEvidencias?.desempenos || '', { width: 2000 }),
                  createCell(body.propositosEvidencias?.criterios || '', { width: 1500 }),
                  createCell(body.propositosEvidencias?.evidencias || '', { width: 1500 }),
                  createCell(body.propositosEvidencias?.instrumentos || '', { width: 1180 })
                ]
              })
            ]
          }),
          
          // III. COMPETENCIAS TRANSVERSALES Y ENFOQUES TRANSVERSALES
          new Paragraph({
            spacing: { before: 300, after: 100 },
            children: [new TextRun({ text: 'III. COMPETENCIAS TRANSVERSALES Y ENFOQUES TRANSVERSALES', bold: true, size: 24 })]
          }),
          
          new Table({
            columnWidths: [2000, 2000, 2000, 1700, 2000],
            margins: { top: 0, bottom: 0, left: 40, right: 40 },
            rows: [
              new TableRow({
                tableHeader: true,
                children: [
                  createHeaderCell('COMPETENCIA TRANSVERSAL', 2000, COLORS.headerCyan),
                  createHeaderCell('CAPACIDADES', 2000, COLORS.headerCyan),
                  createHeaderCell('ENFOQUE TRANSVERSAL', 2000, COLORS.headerCyan),
                  createHeaderCell('VALORES', 1700, COLORS.headerCyan),
                  createHeaderCell('ACTITUDES', 2000, COLORS.headerCyan)
                ]
              }),
              ...(body.competenciasTransversales?.length > 0 
                ? body.competenciasTransversales.map((ct, i) => 
                    new TableRow({
                      children: [
                        createCell(`"${ct.competenciaTransversal}"`, { width: 2000, fill: i % 2 === 0 ? COLORS.white : COLORS.lightCyan }),
                        createCell(ct.capacidades || '', { width: 2000, fill: i % 2 === 0 ? COLORS.white : COLORS.lightCyan }),
                        createCell(`"${ct.enfoqueTransversal}"`, { width: 2000, fill: i % 2 === 0 ? COLORS.white : COLORS.lightCyan }),
                        createCell(`"${ct.valores}"`, { width: 1700, fill: i % 2 === 0 ? COLORS.white : COLORS.lightCyan }),
                        createCell(ct.actitudes || '', { width: 2000, fill: i % 2 === 0 ? COLORS.white : COLORS.lightCyan })
                      ]
                    })
                  )
                : [new TableRow({
                    children: [
                      createCell('No especificado', { width: 2000 }),
                      createCell('No especificado', { width: 2000 }),
                      createCell('No especificado', { width: 2000 }),
                      createCell('No especificado', { width: 1700 }),
                      createCell('No especificado', { width: 2000 })
                    ]
                  })]
              )
            ]
          }),
          
          // IV. PROCESOS DE LA SESIÓN DE APRENDIZAJE
          new Paragraph({
            spacing: { before: 300, after: 100 },
            children: [new TextRun({ text: 'IV. PROCESOS DE LA SESIÓN DE APRENDIZAJE', bold: true, size: 24 })]
          }),
          
          createMomentoTable(),
          
          // VI. REFLEXIÓN DOCENTE
          new Paragraph({
            spacing: { before: 300, after: 100 },
            children: [new TextRun({ text: 'VI. REFLEXIÓN DOCENTE', bold: true, size: 24 })]
          }),
          
          new Table({
            columnWidths: [5000, 4680],
            margins: { top: 0, bottom: 0, left: 40, right: 40 },
            rows: [
              new TableRow({
                tableHeader: true,
                children: [
                  createHeaderCell('PREGUNTA GUÍA', 5000, COLORS.headerTeal),
                  createHeaderCell('REFLEXIÓN', 4680, COLORS.headerTeal)
                ]
              }),
              new TableRow({
                children: [
                  createCell('¿Qué avances tuvieron mis estudiantes en el desarrollo de la competencia?', { width: 5000, bold: true }),
                  createCell(body.reflexionDocente?.avances || '', { width: 4680 })
                ]
              }),
              new TableRow({
                children: [
                  createCell('¿Qué dificultades se observaron durante el desarrollo de la sesión?', { width: 5000, bold: true }),
                  createCell(body.reflexionDocente?.dificultades || '', { width: 4680 })
                ]
              }),
              new TableRow({
                children: [
                  createCell('¿Qué aprendizajes debo reforzar en las próximas sesiones?', { width: 5000, bold: true }),
                  createCell(body.reflexionDocente?.refuerzo || '', { width: 4680 })
                ]
              })
            ]
          }),
          
          // VII. FIRMAS
          new Paragraph({
            spacing: { before: 400, after: 200 },
            children: [new TextRun({ text: 'VII. FIRMAS', bold: true, size: 24 })]
          }),
          
          new Paragraph({
            spacing: { before: 400 },
            children: []
          }),
          
          new Table({
            columnWidths: [4840, 4840],
            margins: { top: 0, bottom: 0, left: 40, right: 40 },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 4840, type: WidthType.DXA },
                    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 0, after: 0 },
                        children: [new TextRun({ text: '_______________________', size: 22 })]
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 100, after: 0 },
                        children: [new TextRun({ text: 'SUBDIRECTOR', bold: true, size: 20 })]
                      })
                    ]
                  }),
                  new TableCell({
                    width: { size: 4840, type: WidthType.DXA },
                    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 0, after: 0 },
                        children: [new TextRun({ text: '_______________________', size: 22 })]
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 100, after: 0 },
                        children: [new TextRun({ text: 'DOCENTE', bold: true, size: 20 })]
                      })
                    ]
                  })
                ]
              })
            ]
          }),
          
          // VIII. LISTA DE COTEJO
          new Paragraph({
            spacing: { before: 400, after: 100 },
            children: [new TextRun({ text: 'VIII. LISTA DE COTEJO', bold: true, size: 24 })]
          }),
          
          new Table({
            columnWidths: [2000, 7680],
            margins: { top: 0, bottom: 0, left: 40, right: 40 },
            rows: [
              new TableRow({
                children: [
                  createCell('Área', { bold: true, width: 2000, fill: COLORS.lightOrange }),
                  createCell(body.listaCotejo?.area || '', { width: 7680 })
                ]
              }),
              new TableRow({
                children: [
                  createCell('Competencia', { bold: true, width: 2000 }),
                  createCell(`"${body.listaCotejo?.competencia || ''}"`, { width: 7680 })
                ]
              }),
              new TableRow({
                children: [
                  createCell('Capacidad:', { bold: true, width: 2000, fill: COLORS.lightOrange }),
                  createCell((body.listaCotejo?.capacidades || []).join(' | '), { width: 7680 })
                ]
              })
            ]
          }),
          
          // Tabla de lista de cotejo con estudiantes - CON COLUMNAS C, B, A, AD POR CRITERIO
          new Paragraph({
            spacing: { before: 200, after: 100 },
            children: []
          }),
          
          createListaCotejoTable(),
          
          // Leyenda
          new Paragraph({
            spacing: { before: 100, after: 0 },
            children: [
              new TextRun({ text: 'Leyenda: ', bold: true, size: 18 }),
              new TextRun({ text: 'AD = Logro destacado | A = Logro esperado | B = En proceso | C = En inicio', size: 18 })
            ]
          }),
          
          // IX. ANEXOS (si existen)
          ...(body.anexos && body.anexos.length > 0 ? [
            // Salto de página para anexos
            new Paragraph({
              spacing: { before: 600, after: 0 },
              children: [new TextRun({ text: '', size: 22 })]
            }),
            
            new Paragraph({
              spacing: { before: 300, after: 100 },
              children: [new TextRun({ text: 'IX. ANEXOS', bold: true, size: 24 })]
            }),
            
            // Generar cada anexo
            ...body.anexos.flatMap((anexo, idx) => {
              const anexoElements: (Paragraph | Table)[] = [];
              
              // Título del anexo
              anexoElements.push(
                new Paragraph({
                  spacing: { before: 200, after: 100 },
                  children: [
                    new TextRun({ 
                      text: `ANEXO ${idx + 1}: ${anexo.titulo || `Material de apoyo ${idx + 1}`}`, 
                      bold: true, 
                      size: 22,
                      color: COLORS.headerPurple
                    })
                  ]
                })
              );
              
              // Tipo de anexo
              anexoElements.push(
                new Paragraph({
                  spacing: { after: 100 },
                  children: [
                    new TextRun({ text: `Tipo: ${anexo.tipo || 'Material'}`, italics: true, size: 18 })
                  ]
                })
              );
              
              // Contenido según tipo
              if (anexo.contenido) {
                // Dividir contenido en párrafos
                const parrafos = anexo.contenido.split('\n').filter(p => p.trim());
                parrafos.forEach(parrafo => {
                  anexoElements.push(
                    new Paragraph({
                      spacing: { before: 60, after: 60 },
                      children: [new TextRun({ text: parrafo, size: 20 })]
                    })
                  );
                });
              }
              
              // Para problemas matemáticos
              if (anexo.enunciado) {
                anexoElements.push(
                  new Paragraph({
                    spacing: { before: 100, after: 50 },
                    children: [new TextRun({ text: 'ENUNCIADO:', bold: true, size: 20 })]
                  })
                );
                anexoElements.push(
                  new Paragraph({
                    spacing: { after: 100 },
                    children: [new TextRun({ text: anexo.enunciado, size: 20 })]
                  })
                );
              }
              
              if (anexo.solucion) {
                anexoElements.push(
                  new Paragraph({
                    spacing: { before: 100, after: 50 },
                    children: [new TextRun({ text: 'SOLUCIÓN:', bold: true, size: 20 })]
                  })
                );
                const pasosSolucion = anexo.solucion.split('\n').filter(p => p.trim());
                pasosSolucion.forEach(paso => {
                  anexoElements.push(
                    new Paragraph({
                      spacing: { after: 40 },
                      children: [new TextRun({ text: paso, size: 20 })]
                    })
                  );
                });
              }
              
              if (anexo.respuesta) {
                anexoElements.push(
                  new Paragraph({
                    spacing: { before: 100, after: 50 },
                    children: [new TextRun({ text: 'RESPUESTA: ', bold: true, size: 20 }), new TextRun({ text: anexo.respuesta, size: 20 })]
                  })
                );
              }
              
              // Preguntas de comprensión
              if (anexo.preguntasComprension && anexo.preguntasComprension.length > 0) {
                anexoElements.push(
                  new Paragraph({
                    spacing: { before: 150, after: 50 },
                    children: [new TextRun({ text: 'PREGUNTAS DE COMPRENSIÓN:', bold: true, size: 20 })]
                  })
                );
                anexo.preguntasComprension.forEach((preg, i) => {
                  anexoElements.push(
                    new Paragraph({
                      spacing: { after: 40 },
                      children: [new TextRun({ text: `${i + 1}. ${preg}`, size: 20 })]
                    })
                  );
                });
              }
              
              // Vocabulario
              if (anexo.vocabulario && anexo.vocabulario.length > 0) {
                anexoElements.push(
                  new Paragraph({
                    spacing: { before: 150, after: 50 },
                    children: [new TextRun({ text: 'VOCABULARIO:', bold: true, size: 20 })]
                  })
                );
                anexo.vocabulario.forEach(voc => {
                  anexoElements.push(
                    new Paragraph({
                      spacing: { after: 40 },
                      children: [new TextRun({ text: `• ${voc}`, size: 20 })]
                    })
                  );
                });
              }
              
              // Ejercicios de ficha
              if (anexo.ejercicios && anexo.ejercicios.length > 0) {
                anexoElements.push(
                  new Paragraph({
                    spacing: { before: 150, after: 50 },
                    children: [new TextRun({ text: 'EJERCICIOS:', bold: true, size: 20 })]
                  })
                );
                anexo.ejercicios.forEach((ej) => {
                  anexoElements.push(
                    new Paragraph({
                      spacing: { before: 80, after: 40 },
                      children: [new TextRun({ text: `${ej.numero}. ${ej.consigna}`, bold: true, size: 20 })]
                    })
                  );
                  anexoElements.push(
                    new Paragraph({
                      spacing: { after: 60 },
                      children: [new TextRun({ text: ej.contenido, size: 20 })]
                    })
                  );
                });
              }
              
              // Organizador visual
              if (anexo.estructura) {
                anexoElements.push(
                  new Paragraph({
                    spacing: { before: 100, after: 50 },
                    children: [new TextRun({ text: 'CONCEPTO CENTRAL:', bold: true, size: 20 })]
                  })
                );
                anexoElements.push(
                  new Paragraph({
                    spacing: { after: 100 },
                    children: [new TextRun({ text: anexo.estructura.conceptoCentral, size: 22, bold: true })]
                  })
                );
                
                if (anexo.estructura.subconceptos && anexo.estructura.subconceptos.length > 0) {
                  anexoElements.push(
                    new Paragraph({
                      spacing: { before: 50, after: 50 },
                      children: [new TextRun({ text: 'SUBCONCEPTOS:', bold: true, size: 20 })]
                    })
                  );
                  anexo.estructura.subconceptos.forEach((sub) => {
                    anexoElements.push(
                      new Paragraph({
                        spacing: { after: 40 },
                        children: [new TextRun({ text: `• ${sub.nombre}: ${sub.detalles?.join(', ') || ''}`, size: 20 })]
                      })
                    );
                  });
                }
              }
              
              // Línea separadora
              anexoElements.push(
                new Paragraph({
                  spacing: { before: 200, after: 100 },
                  children: [new TextRun({ text: '_______________________________________________', size: 18, color: COLORS.gray })]
                })
              );
              
              return anexoElements;
            })
          ] : [])
        ]
      }]
    });

    const buffer = await Packer.toBuffer(doc);
    
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-offprocessingml.document',
        'Content-Disposition': `attachment; filename="Sesion_${body.numeroSesion || 1}_${(body.titulo || 'Aprendizaje').substring(0, 30).replace(/[^a-zA-Z0-9]/g, '_')}.docx"`
      }
    });
    
  } catch (error) {
    console.error('Error exporting session document:', error);
    return NextResponse.json({ error: 'Error al exportar sesión' }, { status: 500 });
  }
}
