import type { LlamadaTaller } from '../hook/useLLamada';
import type { EntradaConEdicion } from '../components/ModalNuevaEntrada';

type RegistroExportable = EntradaConEdicion | LlamadaTaller;

function obtenerFechaArchivo(): string {
  return new Date().toISOString().slice(0, 10);
}

function esLlamada(item: RegistroExportable): item is LlamadaTaller {
  return 'telefono' in item && 'motivo' in item;
}

function formatearUltimaEdicion(item: RegistroExportable): string {
  if (!item.ultimaEdicion) return '—';
  return `${item.ultimaEdicion.tecnico} (${item.ultimaEdicion.fecha})`;
}

type DocxModule = typeof import('docx');

function crearCelda(docx: DocxModule, texto: string, esCabecera = false) {
  const { TableCell, Paragraph, TextRun, WidthType } = docx;
  return new TableCell({
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text: texto || '—',
            bold: esCabecera,
            size: esCabecera ? 18 : 17,
          }),
        ],
      }),
    ],
    width: { size: 0, type: WidthType.AUTO },
  });
}

function descargarBlob(blob: Blob, nombre: string): void {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  URL.revokeObjectURL(url);
}

export async function exportarWord(
  registros: RegistroExportable[],
  titulo: string,
  nombreBase: string
): Promise<void> {
  if (registros.length === 0) return;

  const docx = await import('docx');
  const {
    Document,
    Packer,
    Paragraph,
    Table,
    TableRow,
    TextRun,
    WidthType,
    HeadingLevel,
    PageOrientation,
  } = docx;

  const fecha = obtenerFechaArchivo();
  const esLlamadaVista = esLlamada(registros[0]);

  const cabeceras = esLlamadaVista
    ? [
        'ID',
        'Fecha',
        'Cliente',
        'Teléfono',
        'Empresa',
        'Prioridad',
        'Técnico',
        'Estado',
        'Motivo',
        'Última edición',
      ]
    : [
        'ID',
        'Fecha Alta',
        'Cliente',
        'Dispositivo',
        'Falla',
        'Resolución',
        'Para',
        'Prioridad',
        'Técnico',
        'Estado',
        'Última edición',
      ];

  const filasTabla = registros.map((item) => {
    const valores = esLlamada(item)
      ? [
          item.id,
          item.fecha,
          item.cliente,
          item.telefono,
          item.empresa,
          item.prioridad,
          item.tecnicoAsignado || 'Sin asignar',
          item.estado,
          item.motivo,
          formatearUltimaEdicion(item),
        ]
      : [
          item.id,
          item.fechaAlta,
          item.cliente,
          item.dispositivo,
          item.diagnostico || '—',
          item.mantenimiento || '—',
          item.para,
          item.prioridad,
          item.tecnicoAsignado || 'Sin asignar',
          item.estado,
          formatearUltimaEdicion(item),
        ];

    return new TableRow({
      children: valores.map((v) => crearCelda(docx, String(v))),
    });
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { orientation: PageOrientation.LANDSCAPE },
          },
        },
        children: [
          new Paragraph({
            text: `Centro de Control y Gestión IT — ${titulo}`,
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Fecha de exportación: ${fecha}  ·  Total de registros: ${registros.length}`,
                color: '666666',
                size: 20,
              }),
            ],
            spacing: { after: 200 },
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                tableHeader: true,
                children: cabeceras.map((c) => crearCelda(docx, c, true)),
              }),
              ...filasTabla,
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  descargarBlob(blob, `${nombreBase}-${fecha}.docx`);
}

export async function exportarPDF(
  registros: RegistroExportable[],
  titulo: string,
  nombreBase: string
): Promise<void> {
  if (registros.length === 0) return;

  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const fecha = obtenerFechaArchivo();

  doc.setFontSize(16);
  doc.text(`Centro de Control y Gestión IT — ${titulo}`, 14, 16);

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Fecha de exportación: ${fecha} · Total registros: ${registros.length}`, 14, 23);
  doc.setTextColor(0);

  const esLlamadaVista = esLlamada(registros[0]);

  const columnas = esLlamadaVista
    ? [
        'ID',
        'Fecha',
        'Cliente',
        'Teléfono',
        'Empresa',
        'Prioridad',
        'Técnico',
        'Estado',
        'Motivo',
        'Última edición',
      ]
    : [
        'ID',
        'Fecha Alta',
        'Cliente',
        'Dispositivo',
        'Falla',
        'Resolución',
        'Para',
        'Prioridad',
        'Técnico',
        'Estado',
        'Última edición',
      ];

  const filas = registros.map((item) => {
    if (esLlamada(item)) {
      return [
        item.id,
        item.fecha,
        item.cliente,
        item.telefono,
        item.empresa,
        item.prioridad,
        item.tecnicoAsignado || 'Sin asignar',
        item.estado,
        item.motivo,
        formatearUltimaEdicion(item),
      ];
    }

    return [
      item.id,
      item.fechaAlta,
      item.cliente,
      item.dispositivo,
      item.diagnostico || '—',
      item.mantenimiento || '—',
      item.para,
      item.prioridad,
      item.tecnicoAsignado || 'Sin asignar',
      item.estado,
      formatearUltimaEdicion(item),
    ];
  });

  autoTable(doc, {
    head: [columnas],
    body: filas,
    startY: 28,
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [30, 41, 59] },
  });

  doc.save(`${nombreBase}-${fecha}.pdf`);
}