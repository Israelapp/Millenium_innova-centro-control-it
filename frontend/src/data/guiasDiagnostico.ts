// Guías de diagnóstico del Asistente (gratuito, sin IA de pago).
//
// Son orientativas: las causas son PROBABLES, nunca un diagnóstico confirmado.
// Los enlaces se comprobaron uno a uno (respuesta 200 y título de la página
// acorde al tema) el 16/12/2026. Si se añade uno nuevo, comprobarlo igual.

export type Probabilidad = 'Alta' | 'Media' | 'Baja';

export interface CausaProbable {
  texto: string;
  probabilidad: Probabilidad;
}

export interface SolucionGuia {
  titulo: string;
  pasos: string[];
}

export interface EnlaceDoc {
  titulo: string;
  fuente: string;
  utilidad: string;
  url: string;
}

export interface GuiaDiagnostico {
  id: string;
  titulo: string;
  tipo: string;
  afecta: string;
  /** Palabras o frases (sin tildes, en minúscula) que activan la guía. */
  palabrasClave: string[];
  causas: CausaProbable[];
  comprobaciones: string[];
  soluciones: SolucionGuia[];
  preguntas: string[];
  escalar: string;
  documentacion: EnlaceDoc[];
}

const DOC = {
  wifi: {
    titulo: 'Solucionar problemas de conexión Wi-Fi en Windows',
    fuente: 'Microsoft Support',
    utilidad: 'Pasos oficiales para recuperar la conexión de red en Windows.',
    url: 'https://support.microsoft.com/es-es/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows',
  },
  ipconfig: {
    titulo: 'ipconfig',
    fuente: 'Microsoft Learn',
    utilidad: 'Ver la IP, puerta de enlace y DNS; renovar IP (/renew) y vaciar DNS (/flushdns).',
    url: 'https://learn.microsoft.com/es-es/windows-server/administration/windows-commands/ipconfig',
  },
  ping: {
    titulo: 'ping',
    fuente: 'Microsoft Learn',
    utilidad: 'Comprobar si un equipo o servidor responde en la red.',
    url: 'https://learn.microsoft.com/es-es/windows-server/administration/windows-commands/ping',
  },
  testNet: {
    titulo: 'Test-NetConnection',
    fuente: 'Microsoft Learn',
    utilidad: 'Probar desde PowerShell si un puerto concreto de un servidor está accesible.',
    url: 'https://learn.microsoft.com/es-es/powershell/module/nettcpip/test-netconnection',
  },
  nslookup: {
    titulo: 'nslookup',
    fuente: 'Microsoft Learn',
    utilidad: 'Comprobar si los nombres (DNS) se resuelven correctamente.',
    url: 'https://learn.microsoft.com/es-es/windows-server/administration/windows-commands/nslookup',
  },
  firewall: {
    titulo: 'Firewall de Windows',
    fuente: 'Microsoft Learn',
    utilidad: 'Cómo funcionan las reglas del firewall y por qué puede bloquear una conexión.',
    url: 'https://learn.microsoft.com/es-es/windows/security/operating-system-security/network-security/windows-firewall/',
  },
  impresora: {
    titulo: 'Solucionar problemas de conexión con la impresora e impresión en Windows',
    fuente: 'Microsoft Support',
    utilidad: 'Cola de impresión, controladores e impresora sin conexión.',
    url: 'https://support.microsoft.com/es-es/windows/hardware/printer/fix-printer-connection-and-printing-problems-in-windows',
  },
  hp: {
    titulo: 'Soporte de impresoras HP',
    fuente: 'HP',
    utilidad: 'Controladores, firmware y guías del fabricante para impresoras HP.',
    url: 'https://support.hp.com/es-es/printer',
  },
  update: {
    titulo: 'Solucionar problemas de actualización de Windows',
    fuente: 'Microsoft Support',
    utilidad: 'Pasos oficiales cuando Windows Update falla o se queda bloqueado.',
    url: 'https://support.microsoft.com/es-es/windows/deployment/updates-lifecycle/troubleshoot-problems-updating-windows',
  },
  bsod: {
    titulo: 'Solución de problemas de reinicios inesperados y errores de código de detención',
    fuente: 'Microsoft Support',
    utilidad: 'Guía oficial para pantallas azules y reinicios inesperados.',
    url: 'https://support.microsoft.com/es-es/windows/experience/performance-optimization/troubleshooting-windows-unexpected-restarts-and-stop-code-errors',
  },
  bugcheck: {
    titulo: 'Referencia de códigos de comprobación de errores (Bug Check)',
    fuente: 'Microsoft Learn',
    utilidad: 'Significado de cada código de pantalla azul (p. ej. 0x0000007E).',
    url: 'https://learn.microsoft.com/es-es/windows-hardware/drivers/debugger/bug-check-code-reference2',
  },
  sfc: {
    titulo: 'Herramienta Comprobador de archivos de sistema (SFC)',
    fuente: 'Microsoft Support',
    utilidad: 'Reparar archivos de Windows dañados con sfc /scannow y DISM.',
    url: 'https://support.microsoft.com/es-es/windows/experience/backup-recovery/use-the-system-file-checker-tool-to-repair-missing-or-corrupted-system-files',
  },
  dism: {
    titulo: 'Reparación de una imagen de Windows (DISM)',
    fuente: 'Microsoft Learn',
    utilidad: 'Reparar la imagen de Windows cuando SFC no basta.',
    url: 'https://learn.microsoft.com/es-es/windows-hardware/manufacture/desktop/repair-a-windows-image',
  },
  rendimiento: {
    titulo: 'Sugerencias para mejorar el rendimiento del PC en Windows',
    fuente: 'Microsoft Support',
    utilidad: 'Programas de inicio, espacio en disco, actualizaciones y otros ajustes.',
    url: 'https://support.microsoft.com/es-es/windows/experience/performance-optimization/tips-to-improve-pc-performance-in-windows',
  },
  chkdsk: {
    titulo: 'chkdsk',
    fuente: 'Microsoft Learn',
    utilidad: 'Comprobar y reparar errores del sistema de archivos y sectores del disco.',
    url: 'https://learn.microsoft.com/es-es/windows-server/administration/windows-commands/chkdsk',
  },
  memtest: {
    titulo: 'Memtest86+',
    fuente: 'memtest.org',
    utilidad: 'Herramienta gratuita y de código abierto para probar la memoria RAM.',
    url: 'https://www.memtest.org/',
  },
  sonido: {
    titulo: 'Solucionar problemas de sonido o audio en Windows',
    fuente: 'Microsoft Support',
    utilidad: 'Dispositivo de salida, controladores y servicios de audio.',
    url: 'https://support.microsoft.com/es-es/windows/hardware/audio/fix-sound-or-audio-problems-in-windows',
  },
  seguridad: {
    titulo: 'Mantente protegido con la aplicación Seguridad de Windows',
    fuente: 'Microsoft Support',
    utilidad: 'Análisis antivirus, examen sin conexión y protección en tiempo real.',
    url: 'https://support.microsoft.com/es-es/windows/security/windows-security/stay-protected-with-the-windows-security-app',
  },
} satisfies Record<string, EnlaceDoc>;

export const GUIAS_DIAGNOSTICO: GuiaDiagnostico[] = [
  {
    id: 'red',
    titulo: 'Sin conexión a la red, internet o un servidor',
    tipo: 'Conectividad de red',
    afecta: 'Tarjeta de red / Wi-Fi, cable, router o switch, DNS, servidor o servicio remoto',
    palabrasClave: [
      'red', 'internet', 'wifi', 'wi-fi', 'conexion', 'conectar', 'conecta', 'ethernet', 'cable de red',
      'dns', 'router', 'sin acceso', 'servidor', 'ip', 'navegar', 'no carga', 'desconecta', 'switch',
    ],
    causas: [
      { texto: 'El equipo no tiene conexión física o Wi-Fi (cable suelto, Wi-Fi desconectado).', probabilidad: 'Alta' },
      { texto: 'El servidor está apagado o su servicio/aplicación está detenido.', probabilidad: 'Alta' },
      { texto: 'Dirección o nombre del servidor incorrecto, o la IP del servidor ha cambiado.', probabilidad: 'Media' },
      { texto: 'Problema de DNS: los nombres no se resuelven aunque haya red.', probabilidad: 'Media' },
      { texto: 'Bloqueo del firewall o de permisos en el servidor o en la red.', probabilidad: 'Media' },
      { texto: 'Configuración de red del equipo errónea (IP manual, puerta de enlace, proxy).', probabilidad: 'Baja' },
    ],
    comprobaciones: [
      'Mirar el icono de red de la barra de tareas y las luces del puerto de red.',
      'Ejecutar "ipconfig": ¿tiene IP válida (no 169.254.x.x) y puerta de enlace?',
      'Hacer "ping" a la puerta de enlace, a 8.8.8.8 y al servidor.',
      'Probar el puerto del servicio con Test-NetConnection <servidor> -Port <puerto>.',
      'Comprobar si otros equipos de la oficina tienen el mismo problema.',
    ],
    soluciones: [
      {
        titulo: 'Restablecer la conexión del equipo',
        pasos: [
          'Reconectar el cable o el Wi-Fi y reiniciar el adaptador de red.',
          'Ejecutar "ipconfig /release" y después "ipconfig /renew".',
          'Ejecutar "ipconfig /flushdns" para vaciar la caché DNS.',
          'Reiniciar el equipo si sigue sin IP válida.',
        ],
      },
      {
        titulo: 'Comprobar el servidor',
        pasos: [
          'Verificar que el servidor está encendido y la aplicación o servicio abierto.',
          'Desde el cliente: Test-NetConnection <servidor> -Port <puerto>.',
          'Si el ping responde pero el puerto no: revisar el firewall del servidor (en Centro de Control IT, "Reparar conexion de red").',
        ],
      },
      {
        titulo: 'Si afecta a toda la oficina',
        pasos: [
          'Reiniciar el router/switch (avisando antes a los usuarios).',
          'Comprobar si hay incidencia del proveedor de internet.',
        ],
      },
    ],
    preguntas: [
      '¿Le pasa solo a este equipo o a varios?',
      '¿Hay red para navegar por internet pero no llega al servidor?',
      '¿Qué mensaje de error exacto aparece?',
    ],
    escalar: 'Escalar si falla en toda la oficina, si el router/servidor no responde tras reiniciar o si hay que cambiar configuración del router o del firewall corporativo.',
    documentacion: [DOC.wifi, DOC.ipconfig, DOC.ping, DOC.testNet, DOC.nslookup, DOC.firewall],
  },
  {
    id: 'impresora',
    titulo: 'La impresora no imprime o no aparece',
    tipo: 'Impresión',
    afecta: 'Impresora (local o en red), controlador, cola de impresión, red',
    palabrasClave: [
      'impresora', 'imprimir', 'imprime', 'impresion', 'cola de impresion', 'atasco', 'papel',
      'toner', 'cartucho', 'escaner', 'escanear', 'hp', 'epson', 'brother', 'canon', 'ricoh', 'kyocera', 'spooler',
    ],
    causas: [
      { texto: 'Trabajos atascados en la cola de impresión.', probabilidad: 'Alta' },
      { texto: 'Impresora apagada, sin conexión, sin papel/tóner o con atasco.', probabilidad: 'Alta' },
      { texto: 'La impresora de red ha cambiado de IP o está desconectada de la red.', probabilidad: 'Media' },
      { texto: 'Controlador dañado o incorrecto tras una actualización de Windows.', probabilidad: 'Media' },
      { texto: 'Servicio "Cola de impresión" (Spooler) detenido.', probabilidad: 'Baja' },
    ],
    comprobaciones: [
      'Mirar la pantalla y luces de la impresora (errores, atasco, tóner).',
      'Abrir la cola de impresión del equipo y ver si hay trabajos atascados.',
      'Imprimir una página de configuración desde la propia impresora (muestra su IP).',
      'Hacer ping a la IP de la impresora si es de red.',
      'Comprobar si imprime desde otro equipo.',
    ],
    soluciones: [
      {
        titulo: 'Vaciar la cola y reiniciar el servicio',
        pasos: [
          'Cancelar todos los trabajos de la cola.',
          'Abrir "Servicios", reiniciar "Cola de impresión".',
          'Apagar y encender la impresora y volver a imprimir.',
        ],
      },
      {
        titulo: 'Reconectar una impresora de red',
        pasos: [
          'Obtener su IP actual desde la página de configuración.',
          'En Configuración > Impresoras, quitarla y volver a agregarla con esa IP.',
          'Pedir que se reserve esa IP en el router para que no cambie.',
        ],
      },
      {
        titulo: 'Reinstalar el controlador',
        pasos: [
          'Descargar el controlador desde la web del fabricante.',
          'Quitar la impresora, instalar el controlador y volver a agregarla.',
        ],
      },
    ],
    preguntas: [
      '¿Marca y modelo de la impresora?',
      '¿Es USB o de red? ¿Falla en todos los equipos o solo en uno?',
      '¿Muestra algún código de error en su pantalla?',
    ],
    escalar: 'Escalar si hay un fallo mecánico (ruidos, atascos repetidos, piezas rotas) o un código de error de servicio técnico del fabricante.',
    documentacion: [DOC.impresora, DOC.hp, DOC.ping],
  },
  {
    id: 'windows-update',
    titulo: 'Windows Update falla o no termina',
    tipo: 'Sistema operativo – actualizaciones',
    afecta: 'Windows Update, espacio en disco, archivos de sistema',
    palabrasClave: [
      'actualizacion', 'actualizaciones', 'update', 'windows update', 'actualizar', '0x8', 'no se instala',
      'se queda en', 'revirtiendo cambios', 'deshaciendo cambios',
    ],
    causas: [
      { texto: 'Falta de espacio libre en el disco del sistema.', probabilidad: 'Alta' },
      { texto: 'Descarga de la actualización dañada o interrumpida.', probabilidad: 'Media' },
      { texto: 'Archivos de sistema dañados.', probabilidad: 'Media' },
      { texto: 'Conflicto con antivirus de terceros o controladores.', probabilidad: 'Baja' },
    ],
    comprobaciones: [
      'Anotar el código de error exacto (p. ej. 0x800f0922).',
      'Comprobar el espacio libre en C: (recomendable más de 20 GB).',
      'Ver el historial de actualizaciones para saber cuál falla.',
    ],
    soluciones: [
      {
        titulo: 'Pasos básicos',
        pasos: [
          'Liberar espacio en disco y reiniciar el equipo.',
          'Ejecutar el solucionador de problemas de Windows Update.',
          'Volver a buscar actualizaciones.',
        ],
      },
      {
        titulo: 'Reparar archivos de sistema',
        pasos: [
          'Abrir el Símbolo del sistema como administrador.',
          'Ejecutar "DISM /Online /Cleanup-Image /RestoreHealth".',
          'Ejecutar "sfc /scannow" y reiniciar.',
        ],
      },
    ],
    preguntas: ['¿Qué código de error muestra?', '¿Cuánto espacio libre queda en C:?'],
    escalar: 'Escalar si tras DISM y SFC sigue fallando la misma actualización, o si el equipo no arranca después de actualizar.',
    documentacion: [DOC.update, DOC.sfc, DOC.dism],
  },
  {
    id: 'pantalla-azul',
    titulo: 'Pantalla azul o reinicios inesperados',
    tipo: 'Estabilidad del sistema',
    afecta: 'Controladores, memoria RAM, disco, temperatura, archivos de sistema',
    palabrasClave: [
      'pantalla azul', 'bsod', 'se reinicia', 'reinicio', 'reinicia solo', 'stop code', 'codigo de detencion',
      'se cuelga', 'se bloquea', 'pantallazo', 'error critico',
    ],
    causas: [
      { texto: 'Controlador defectuoso o recién actualizado (gráfica, red, almacenamiento).', probabilidad: 'Alta' },
      { texto: 'Memoria RAM defectuosa.', probabilidad: 'Media' },
      { texto: 'Disco con errores o a punto de fallar.', probabilidad: 'Media' },
      { texto: 'Sobrecalentamiento (polvo, ventiladores).', probabilidad: 'Media' },
      { texto: 'Archivos de sistema dañados.', probabilidad: 'Baja' },
    ],
    comprobaciones: [
      'Anotar el código de detención que aparece (p. ej. MEMORY_MANAGEMENT).',
      'Revisar qué se instaló o actualizó justo antes de que empezara.',
      'Revisar el Visor de eventos (registros del sistema) a la hora del fallo.',
      'Comprobar temperaturas y limpieza de ventiladores.',
    ],
    soluciones: [
      {
        titulo: 'Controladores',
        pasos: [
          'Revertir o actualizar el controlador del dispositivo sospechoso.',
          'Desinstalar el software instalado justo antes del problema.',
        ],
      },
      {
        titulo: 'Hardware',
        pasos: [
          'Probar la memoria RAM (Memtest86+ o Diagnóstico de memoria de Windows).',
          'Ejecutar "chkdsk C: /f" y revisar el estado del disco.',
          'Limpiar el polvo y comprobar ventiladores.',
        ],
      },
      {
        titulo: 'Sistema',
        pasos: ['Ejecutar DISM /RestoreHealth y después sfc /scannow.'],
      },
    ],
    preguntas: ['¿Qué código de detención aparece?', '¿Desde cuándo pasa y qué cambió ese día?'],
    escalar: 'Escalar si la prueba de RAM o de disco da errores (sustitución de pieza) o si el equipo deja de arrancar.',
    documentacion: [DOC.bsod, DOC.bugcheck, DOC.memtest, DOC.chkdsk, DOC.sfc],
  },
  {
    id: 'lentitud',
    titulo: 'El equipo va lento o se congela',
    tipo: 'Rendimiento',
    afecta: 'CPU, memoria, disco, programas de inicio, malware',
    palabrasClave: [
      'lento', 'lentitud', 'tarda', 'rendimiento', 'se congela', 'congelado', 'disco al 100', '100%',
      'cpu', 'va mal', 'no responde', 'tarda en arrancar', 'arranque lento',
    ],
    causas: [
      { texto: 'Demasiados programas al inicio o en segundo plano.', probabilidad: 'Alta' },
      { texto: 'Disco duro mecánico lento o casi lleno.', probabilidad: 'Alta' },
      { texto: 'Poca memoria RAM para el uso actual.', probabilidad: 'Media' },
      { texto: 'Malware o software no deseado.', probabilidad: 'Media' },
      { texto: 'Disco con fallos o sobrecalentamiento.', probabilidad: 'Baja' },
    ],
    comprobaciones: [
      'Abrir el Administrador de tareas y ver qué consume CPU, memoria y disco.',
      'Revisar la pestaña "Inicio" del Administrador de tareas.',
      'Comprobar espacio libre y tipo de disco (HDD o SSD).',
      'Hacer un análisis completo con Seguridad de Windows.',
    ],
    soluciones: [
      {
        titulo: 'Optimización básica',
        pasos: [
          'Desactivar programas de inicio innecesarios.',
          'Liberar espacio en disco y desinstalar programas que no se usen.',
          'Instalar las actualizaciones pendientes y reiniciar.',
        ],
      },
      {
        titulo: 'Mejora de hardware (si procede)',
        pasos: [
          'Proponer cambio de HDD a SSD si el disco es mecánico.',
          'Ampliar RAM si el uso de memoria está siempre cerca del 100 %.',
        ],
      },
    ],
    preguntas: ['¿Es lento siempre o solo con un programa?', '¿Qué componente aparece al 100 % en el Administrador de tareas?'],
    escalar: 'Escalar si se detecta malware que no se elimina o si se requiere compra de componentes.',
    documentacion: [DOC.rendimiento, DOC.seguridad, DOC.chkdsk],
  },
  {
    id: 'no-enciende',
    titulo: 'El equipo no enciende o no da imagen',
    tipo: 'Hardware – arranque',
    afecta: 'Fuente de alimentación, placa base, RAM, gráfica, monitor, cables',
    palabrasClave: [
      'no enciende', 'no arranca', 'no prende', 'fuente', 'alimentacion', 'pitidos', 'pitido', 'sin imagen',
      'pantalla negra', 'no da imagen', 'ventilador', 'apagado', 'se apaga', 'corriente',
    ],
    causas: [
      { texto: 'Cable de corriente, regleta o enchufe sin alimentación.', probabilidad: 'Alta' },
      { texto: 'Fuente de alimentación averiada.', probabilidad: 'Media' },
      { texto: 'Monitor o cable de vídeo desconectado o averiado (enciende pero sin imagen).', probabilidad: 'Media' },
      { texto: 'Memoria RAM mal colocada o defectuosa (pitidos al arrancar).', probabilidad: 'Media' },
      { texto: 'Placa base o gráfica averiada.', probabilidad: 'Baja' },
    ],
    comprobaciones: [
      'Probar otro enchufe y otro cable de corriente.',
      '¿Se encienden luces o ventiladores al pulsar el botón?',
      '¿Emite pitidos? Anotar la secuencia (indica el fallo según el fabricante).',
      'Probar otro monitor y otro cable de vídeo.',
    ],
    soluciones: [
      {
        titulo: 'Comprobaciones rápidas',
        pasos: [
          'Desconectar todo, mantener pulsado el botón de encendido 30 s y volver a conectar.',
          'Probar con otro cable de corriente y de vídeo.',
        ],
      },
      {
        titulo: 'Dentro del equipo (con el equipo desenchufado)',
        pasos: [
          'Recolocar los módulos de RAM; probar arrancando con uno solo.',
          'Probar con otra fuente de alimentación si se dispone de una.',
        ],
      },
    ],
    preguntas: ['¿Hace algo al pulsar el botón (luces, ventiladores, pitidos)?', '¿Ha habido un corte de luz o tormenta?'],
    escalar: 'Escalar si se confirma avería de fuente, placa o gráfica, o si el equipo está en garantía (no abrirlo).',
    documentacion: [DOC.memtest],
  },
  {
    id: 'disco',
    titulo: 'Disco duro o SSD con fallos',
    tipo: 'Hardware – almacenamiento',
    afecta: 'Disco duro / SSD, sistema de archivos, datos del usuario',
    palabrasClave: [
      'disco', 'disco duro', 'ssd', 'hdd', 'no detecta el disco', 'archivos danados', 'chkdsk',
      'ruido', 'clic', 'sectores', 'smart', 'unidad', 'datos perdidos', 'no reconoce',
    ],
    causas: [
      { texto: 'Errores en el sistema de archivos (apagados bruscos).', probabilidad: 'Alta' },
      { texto: 'Disco con sectores dañados o al final de su vida útil.', probabilidad: 'Media' },
      { texto: 'Cable SATA o conexión defectuosa.', probabilidad: 'Baja' },
    ],
    comprobaciones: [
      '¿El disco hace ruidos (clics) o va muy lento?',
      'Revisar el estado del disco (S.M.A.R.T.) con la herramienta del fabricante.',
      'Comprobar si aparece en la BIOS/UEFI y en Administración de discos.',
    ],
    soluciones: [
      {
        titulo: 'Primero, proteger los datos',
        pasos: [
          'Si hay ruidos o errores, hacer copia de seguridad ANTES de reparar.',
          'Ejecutar "chkdsk <unidad>: /f" (y /r si hay sectores dañados).',
          'Sustituir el disco si el estado S.M.A.R.T. indica fallo.',
        ],
      },
    ],
    preguntas: ['¿Hay datos importantes sin copia de seguridad?', '¿El disco hace ruidos?'],
    escalar: 'Escalar de inmediato si hay datos importantes sin copia y el disco hace ruidos: no seguir usándolo (recuperación de datos).',
    documentacion: [DOC.chkdsk],
  },
  {
    id: 'sonido',
    titulo: 'No hay sonido o no funciona el micrófono',
    tipo: 'Audio',
    afecta: 'Dispositivo de salida/entrada, controlador de audio, servicio de audio',
    palabrasClave: ['sonido', 'audio', 'altavoz', 'altavoces', 'auriculares', 'microfono', 'no se oye', 'cascos', 'volumen'],
    causas: [
      { texto: 'Dispositivo de salida/entrada equivocado seleccionado en Windows.', probabilidad: 'Alta' },
      { texto: 'Volumen silenciado o cable mal conectado.', probabilidad: 'Alta' },
      { texto: 'Controlador de audio dañado.', probabilidad: 'Media' },
      { texto: 'Permisos de micrófono desactivados para la aplicación.', probabilidad: 'Media' },
    ],
    comprobaciones: [
      'Revisar el dispositivo seleccionado en el icono de volumen.',
      'Probar otros auriculares/altavoces u otro puerto.',
      'Comprobar Configuración > Privacidad > Micrófono.',
    ],
    soluciones: [
      {
        titulo: 'Pasos habituales',
        pasos: [
          'Elegir el dispositivo correcto y subir el volumen.',
          'Ejecutar el solucionador de problemas de audio.',
          'Reinstalar el controlador de audio y reiniciar.',
        ],
      },
    ],
    preguntas: ['¿Falla en todas las aplicaciones o solo en una (Teams, navegador...)?'],
    escalar: 'Escalar si el puerto o el dispositivo está físicamente dañado.',
    documentacion: [DOC.sonido],
  },
  {
    id: 'malware',
    titulo: 'Posible virus o software malicioso',
    tipo: 'Seguridad',
    afecta: 'Equipo, datos y cuentas del usuario, red de la oficina',
    palabrasClave: [
      'virus', 'malware', 'ransomware', 'publicidad', 'ventanas emergentes', 'popup', 'hackeado',
      'cifrado', 'archivos cifrados', 'antivirus', 'troyano', 'phishing', 'correo sospechoso',
    ],
    causas: [
      { texto: 'Programa no deseado instalado junto a otro software.', probabilidad: 'Alta' },
      { texto: 'Extensión maliciosa en el navegador.', probabilidad: 'Media' },
      { texto: 'Infección por correo o descarga (phishing).', probabilidad: 'Media' },
    ],
    comprobaciones: [
      '¿Hay archivos renombrados o cifrados? (posible ransomware: actuar ya).',
      'Revisar programas instalados recientemente y extensiones del navegador.',
      'Hacer un análisis completo con Seguridad de Windows.',
    ],
    soluciones: [
      {
        titulo: 'Contener y limpiar',
        pasos: [
          'Si hay archivos cifrados: DESCONECTAR el equipo de la red inmediatamente.',
          'Ejecutar un análisis completo y el "Examen de Microsoft Defender sin conexión".',
          'Desinstalar programas y extensiones sospechosos.',
          'Cambiar las contraseñas desde otro equipo limpio.',
        ],
      },
    ],
    preguntas: ['¿Hay archivos que no se abren o con extensiones extrañas?', '¿Se abrió algún correo o descarga sospechosa?'],
    escalar: 'Escalar SIEMPRE ante sospecha de ransomware o robo de cuentas: puede afectar a toda la oficina.',
    documentacion: [DOC.seguridad],
  },
];

/** Quita tildes y pasa a minúsculas para comparar texto. */
export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

export interface ResultadoGuia {
  guia: GuiaDiagnostico;
  puntuacion: number;
  coincidencias: string[];
}

/** Devuelve las guías que encajan con la descripción, de más a menos relevante. */
export function buscarGuias(descripcion: string, maximo = 3): ResultadoGuia[] {
  const texto = ` ${normalizar(descripcion).replace(/[^a-z0-9%.\-\s]/g, ' ')} `;
  return GUIAS_DIAGNOSTICO.map((guia) => {
    const coincidencias = guia.palabrasClave.filter((clave) => {
      const k = normalizar(clave);
      // Palabra completa para claves cortas ("ip", "red") y frase para el resto.
      return k.length <= 3 ? new RegExp(`[^a-z0-9]${k}[^a-z0-9]`).test(texto) : texto.includes(k);
    });
    const puntuacion = coincidencias.reduce((t, c) => t + (c.includes(' ') ? 2 : 1), 0);
    return { guia, puntuacion, coincidencias };
  })
    .filter((r) => r.puntuacion > 0)
    .sort((a, b) => b.puntuacion - a.puntuacion)
    .slice(0, maximo);
}
