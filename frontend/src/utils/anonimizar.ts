// Quita datos personales y secretos antes de enviar una consulta a una IA web.
// Se aplica SIEMPRE al texto del botón "Consultar IA web".

const REGLAS: { patron: RegExp; reemplazo: string }[] = [
  // Contraseñas, claves, PIN y tokens escritos como "contraseña: xxx" o "password=xxx".
  {
    patron: /\b(contrase(?:ñ|n)a|clave|password|passwd|pass|pwd|pin|token|api[ _-]?key|usuario|user)\b\s*[:=]?\s*\S+/gi,
    reemplazo: '$1: [OCULTO]',
  },
  // Correos electrónicos.
  { patron: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, reemplazo: '[EMAIL]' },
  // IBAN (ES + 22 dígitos, admite espacios).
  { patron: /\b[A-Z]{2}\d{2}(?:\s?\d{4}){5}\b/gi, reemplazo: '[IBAN]' },
  // Tarjetas bancarias (13-19 dígitos con o sin separadores).
  { patron: /\b(?:\d[ -]?){13,19}\b/g, reemplazo: '[TARJETA]' },
  // DNI / NIE españoles.
  { patron: /\b[XYZ]?\d{7,8}[A-Z]\b/gi, reemplazo: '[DOCUMENTO]' },
  // Teléfonos (9 dígitos españoles o internacionales con +).
  { patron: /(?:\+\d{1,3}[\s.-]?)?\b[6789]\d{2}[\s.-]?\d{3}[\s.-]?\d{3}\b/g, reemplazo: '[TELÉFONO]' },
  // Enlaces con parámetros (pueden llevar tokens de sesión).
  { patron: /https?:\/\/\S+\?\S+/gi, reemplazo: '[ENLACE]' },
];

/** IPs privadas: útiles para diagnosticar la red y no identifican a nadie. */
function esIpPrivada(ip: string): boolean {
  const [a, b] = ip.split('.').map(Number);
  return (
    a === 10 ||
    a === 127 ||
    (a === 192 && b === 168) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 169 && b === 254)
  );
}

export function anonimizar(texto: string): string {
  let resultado = REGLAS.reduce((t, { patron, reemplazo }) => t.replace(patron, reemplazo), texto);
  // IPs públicas fuera; las privadas se mantienen.
  resultado = resultado.replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, (ip) =>
    esIpPrivada(ip) ? ip : '[IP PÚBLICA]',
  );
  return resultado;
}

/** Monta la consulta para la IA web: solo la avería, sin datos del cliente. */
export function construirConsultaIA(descripcion: string, equipo: string): string {
  const lineas = [
    'Soy técnico informático. Necesito ayuda para diagnosticar esta avería.',
    '',
    equipo.trim() ? `Equipo / sistema: ${anonimizar(equipo.trim())}` : '',
    `Síntomas: ${anonimizar(descripcion.trim())}`,
    '',
    'Responde en español con:',
    '1. Causas probables ordenadas de más a menos probable (indica que son hipótesis, no un diagnóstico confirmado).',
    '2. Comprobaciones para confirmar cada causa.',
    '3. Soluciones paso a paso.',
    '4. Cuándo conviene escalar o derivar.',
    '5. Solo enlaces de documentación oficial (Microsoft o el fabricante) que existan de verdad; si no conoces uno fiable, dilo en lugar de inventarlo.',
  ];
  return lineas.filter((l, i) => l !== '' || lineas[i - 1] !== '').join('\n').trim();
}
