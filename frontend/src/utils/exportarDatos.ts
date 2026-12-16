import type { LlamadaTaller } from '../hook/useLLamada';
import type { EntradaConEdicion } from '../components/ModalNuevaEntrada';
import type { PedidoTaller } from '../type/control-it';

type RegistroExportable = EntradaConEdicion | LlamadaTaller | PedidoTaller;

type TipoRegistro = 'entrada' | 'llamada' | 'pedido';

function obtenerFechaArchivo(): string {
  return new Date().toISOString().slice(0, 10);
}

function esLlamada(item: RegistroExportable): item is LlamadaTaller {
  return 'telefono' in item && 'motivo' in item;
}

function esPedido(item: RegistroExportable): item is PedidoTaller {
  return 'items' in item;
}

function tipoRegistro(item: RegistroExportable): TipoRegistro {
  if (esPedido(item)) return 'pedido';
  if (esLlamada(item)) return 'llamada';
  return 'entrada';
}

function formatearUltimaEdicion(item: RegistroExportable): string {
  if (!item.ultimaEdicion) return '—';
  return `${item.ultimaEdicion.tecnico} (${item.ultimaEdicion.fecha})`;
}

function cabecerasExportacion(tipo: TipoRegistro): string[] {
  if (tipo === 'pedido') {
    return [
      'ID',
      'Fecha',
      'Cliente',
      'Teléfono',
      'Categoría',
      'Artículo',
      'Cantidad',
      'Estado',
      'Última edición',
    ];
  }

  if (tipo === 'llamada') {
    return [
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
    ];
  }

  return [
    'ID',
    'Fecha Alta',
    'Cliente',
    'Teléfono',
    'Dispositivo',
    'Falla',
    'Resolución',
    'Para',
    'Prioridad',
    'Técnico',
    'Estado',
    'Última edición',
  ];
}

function filasExportacion(item: RegistroExportable): string[][] {
  if (esPedido(item)) {
    const items = item.items ?? [];

    if (items.length === 0) {
      return [
        [
          item.id,
          item.fecha,
          item.cliente,
          item.telefono,
          '—',
          '—',
          '0',
          '—',
          formatearUltimaEdicion(item),
        ],
      ];
    }

    return items.map((detalle) => [
      item.id,
      item.fecha,
      item.cliente,
      item.telefono,
      detalle.categoria,
      detalle.articulo,
      String(detalle.cantidad),
      detalle.estado,
      formatearUltimaEdicion(item),
    ]);
  }

  if (esLlamada(item)) {
    return [
      [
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
      ],
    ];
  }

  return [
    [
      item.id,
      item.fechaAlta,
      item.cliente,
      item.telefono || '—',
      item.dispositivo,
      item.diagnostico || '—',
      item.mantenimiento || '—',
      item.para,
      item.prioridad,
      item.tecnicoAsignado || 'Sin asignar',
      item.estado,
      formatearUltimaEdicion(item),
    ],
  ];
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
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  // En la app de escritorio la descarga espera al diálogo "Guardar como":
  // si la URL se revoca enseguida, el archivo se pierde.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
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
  const tipo = tipoRegistro(registros[0]);
  const cabeceras = cabecerasExportacion(tipo);

  const filas = registros.flatMap(filasExportacion);
  const filasTabla = filas.map(
    (fila) =>
      new TableRow({
        children: fila.map((valor) => crearCelda(docx, String(valor))),
      })
  );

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

  const tipo = tipoRegistro(registros[0]);
  const columnas = cabecerasExportacion(tipo);
  const filas = registros.flatMap(filasExportacion);

  autoTable(doc, {
    head: [columnas],
    body: filas,
    startY: 28,
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [30, 41, 59] },
  });

  doc.save(`${nombreBase}-${fecha}.pdf`);
}
