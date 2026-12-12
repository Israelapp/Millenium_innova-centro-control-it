const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Genera un identificador legible y con muy baja probabilidad de colisión.
 * El alfabeto tiene 32 caracteres, por lo que el reparto de bytes es uniforme.
 */
export function generarId(prefijo: string): string {
  const bytes = new Uint8Array(7);
  crypto.getRandomValues(bytes);
  const sufijo = Array.from(bytes, (byte) => ALFABETO[byte % ALFABETO.length]).join('');
  return `#${prefijo}-${sufijo}`;
}
